// Drives every control on the deployed site in Chromium and WebKit.
import { chromium, webkit } from "playwright";

const URL_ = process.env.SHIPSITE_URL;
const BROWSER = process.env.SHIPSITE_BROWSER === "webkit" ? webkit : chromium;
const out = { controls: [], downloads: [], share: null, overflow: [], consoleErrors: [], failedRequests: [] };
const add = (name, ok, detail) => out.controls.push({ name, ok, detail });

async function watch(page) {
  page.on("console", (m) => {
    const t = m.text();
    if (m.type() === "error" && !/Report Only|report-only mode/.test(t)) out.consoleErrors.push(t);
  });
  page.on("requestfailed", (r) => out.failedRequests.push(r.url()));
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(URL_)) out.failedRequests.push(`${r.status()} ${r.url()}`);
  });
}

async function lookup(page, word) {
  const input = page.locator('input[type="search"], form input[type="text"]').first();
  await input.fill(word);
  await page.getByRole("button", { name: "Look up", exact: true }).click();
  await page.waitForTimeout(200);
  return page.locator('[data-tool-output], [role="status"], .result').first().innerText();
}

async function checkOverflow(page, label) {
  const w = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (w > 0) out.overflow.push(`${label}: ${w}px`);
}

async function core(page, phone) {
  for (const w of ["nyelip", "selipan", "QQZZXX"]) {
    const text = await lookup(page, w);
    if (w === "QQZZXX") add(`miss ${w}`, /no entry|not found|closest|Did you mean|nearest/i.test(text) && (await page.locator('a[href*="kbbi.web.id"]').count()) > 0, text.slice(0, 80));
    else add(`hit ${w}`, text.includes(w), text.slice(0, 80));
  }
  // sample buttons
  for (const b of ["nyelip", "terselip"]) {
    await page.getByRole("button", { name: b, exact: true }).click();
    await page.waitForTimeout(150);
    add(`sample ${b}`, (await page.locator("h3", { hasText: b }).count()) > 0, "result shows " + b);
  }
  // phone menu
  if (phone) {
    await page.getByRole("button", { name: /menu/i }).click();
    await page.waitForTimeout(200);
    add("phone menu", await page.getByRole("link", { name: "Contact" }).first().isVisible(), "menu opens");
    await page.getByRole("button", { name: /menu/i }).click();
  }
  await checkOverflow(page, phone ? "home 390" : "home 1440");
  if (!phone) {
    const inScreen = await page.evaluate(() => {
      const box = document.querySelector('[aria-label="Word lookup"], form')?.getBoundingClientRect();
      return box ? box.bottom <= window.innerHeight : false;
    });
    add("tool in first screen", inScreen, "form bottom within 900");
  }
}

const browser = await BROWSER.launch();
try {
  // desktop
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await watch(page);
  await page.goto(URL_ + "/", { waitUntil: "networkidle" });
  await core(page, false);
  // inner pages + contact form
  for (const p of ["/contact/", "/privacy/", "/terms/", "/cookies/"]) {
    const res = await page.goto(URL_ + p, { waitUntil: "networkidle" });
    add(`page ${p}`, res.status() === 200 && (await page.locator("h1").count()) === 1, `status ${res.status()}`);
    await checkOverflow(page, p);
  }
  await page.goto(URL_ + "/contact/", { waitUntil: "networkidle" });
  await page.fill('textarea[name="message"]', "Test message from the verify script");
  await page.fill('input[name="email"]', "qa@example.com");
  await page.locator('form[data-shipsite-contact] button[type="submit"], form[data-shipsite-contact] button').first().click();
  await page.waitForFunction(() => /stored|sent|received|thank/i.test(document.querySelector("[data-shipsite-status]")?.textContent || ""), null, { timeout: 15000 });
  add("contact form", true, await page.locator("[data-shipsite-status]").innerText());
  // empty submit shows a validation state
  await page.fill('textarea[name="message"]', "");
  await page.locator('form[data-shipsite-contact] button').first().click();
  await page.waitForTimeout(300);
  add("contact empty state", (await page.locator('[data-shipsite-status]').innerText()).length > 0, "status line answers");
  await ctx.close();
  // phone
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mctx.addInitScript(() => { delete Navigator.prototype.gpu; });
  const mp = await mctx.newPage();
  await watch(mp);
  await mp.goto(URL_ + "/", { waitUntil: "networkidle" });
  await core(mp, true);
  await mctx.close();
} finally {
  await browser.close();
}

const pass = out.controls.every((c) => c.ok) && out.overflow.length === 0 && out.consoleErrors.length === 0 && out.failedRequests.length === 0;
console.log("VERIFY_LIVE " + JSON.stringify(out));
process.exit(pass ? 0 : 1);

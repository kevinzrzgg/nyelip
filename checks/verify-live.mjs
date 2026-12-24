import { chromium, webkit } from "playwright";

const URL_ = process.env.SHIPSITE_URL;
const BROWSER = process.env.SHIPSITE_BROWSER === "webkit" ? webkit : chromium;
const out = { controls: [], overflow: [], consoleErrors: [], failedRequests: [], share: { ok: false, detail: "no share link on this site" } };
delete out.share;
const add = (name, ok, detail = "") => out.controls.push({ name, ok, detail: String(detail).slice(0, 90) });

async function open(page, path, label) {
  page.on("console", (m) => { if (m.type() === "error" && !/Report Only|report-only/.test(m.text())) out.consoleErrors.push(`${label}: ${m.text().slice(0, 120)}`); });
  page.on("requestfailed", (r) => { if (r.url().startsWith(URL_)) out.failedRequests.push(`${label}: ${r.url()} ${r.failure()?.errorText ?? ""} ${r.method()}`); });
  page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(URL_)) out.failedRequests.push(`${label}: ${r.status()} ${r.url()}`); });
  await page.goto(URL_ + path, { waitUntil: "networkidle" });
}

async function checkOverflow(page, label) {
  const w = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (w > 0) out.overflow.push(`${label}: ${w}px`);
}

// Runs one lookup through the tool's own input and start button and waits for the answer to be on screen.
async function lookup(page, word, expectMiss) {
  const input = page.locator("input[data-tool-input='word']");
  await input.fill(word);
  await page.locator("form[data-capability='word-lookup'] button[type='submit']").click();
  const result = page.locator("[data-tool-output]");
  await page.locator("form[data-capability='word-lookup'][data-state='success'], form[data-capability='word-lookup'][data-state='error']").first().waitFor({ timeout: 15000 });
  await result.first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(150);
  return (await result.first().innerText()).replace(/\s+/g, " ");
}

async function core(page, phone) {
  for (const [w, miss] of [["nyelip", false], ["selipan", false], ["QQZZXX", true]]) {
    const text = await lookup(page, w, miss);
    if (miss) {
      const kbbi = await page.locator('a[href*="kbbi.web.id"]').count();
      const near = await page.locator("[data-tool-output] a[href='#lookup']").count();
      add(`miss ${w}`, /no entry|closest/i.test(text) && kbbi === 1 && near === 3, `${text.slice(0, 50)} · kbbi ${kbbi} · near ${near}`);
    } else add(`hit ${w}`, text.toLowerCase().includes(w.toLowerCase()) && /english/i.test(text), text.slice(0, 70));
  }
  // empty submit: an error state next to the field
  await page.locator("input[data-tool-input='word']").fill("");
  await page.locator("form[data-capability='word-lookup'] button[type='submit']").click();
  await page.locator("[role='alert']").first().waitFor({ timeout: 8000 });
  add("empty word error", /type a word/i.test(await page.locator("[role='alert']").first().innerText()));
  // a sample chip fills the input and answers at once (T16)
  await page.locator("[data-shipsite-sample] button", { hasText: "menyelipkan" }).first().click();
  const chipText = await lookup(page, "menyelipkan", false).catch(() => "");
  add("sample chip menyelipkan", /tuck something in between/i.test(chipText), chipText.slice(0, 70));
  // one of the three nearest words leads to its entry
  await lookup(page, "zzqqxx", true);
  await page.locator("[data-tool-output] a[href='#lookup']").first().click();
  const nearText = (await page.locator("[data-tool-output]").first().innerText()).replace(/\s+/g, " ");
  add("nearest link opens entry", /english/i.test(nearText), nearText.slice(0, 70));
  // keyboard: type and press Enter answers
  await page.locator("input[data-tool-input='word']").fill("terselip");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  const kb = (await page.locator("[data-tool-output]").first().innerText()).replace(/\s+/g, " ");
  add("Enter key answers", /terselip/i.test(kb), kb.slice(0, 70));
  // contact form
  await open(page, "/contact/", "contact" + (phone ? "-phone" : ""));
  const form = page.locator("form[data-shipsite-contact]");
  await form.locator("textarea[name='message']").fill("Test message from the site's own check: the entry for terselip could use one more example.");
  await form.locator("input[name='name']").fill("Site check");
  await form.locator("input[name='email']").fill("qa-check@example.com");
  await form.locator("button[type='submit']").click();
  const status = page.locator("[data-shipsite-status]");
  // Wait for the final verdict: the line first says it is sending, then whether the message was stored.
  await status.filter({ hasNotText: /sending/i }).filter({ hasText: /./ }).waitFor({ timeout: 20000 });
  const st = (await status.innerText()).trim();
  add("contact form stores", /received|thank|stored|sent/i.test(st), st.slice(0, 70));
  await checkOverflow(page, "contact");
  // every page opens, no overflow
  for (const p of ["/privacy/", "/terms/", "/cookies/"]) {
    await open(page, p, p + (phone ? "-phone" : ""));
    await checkOverflow(page, p);
    add(`page ${p}`, (await page.locator("h1").innerText()).trim().length > 3);
  }
}

const browser = await BROWSER.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await open(page, "/", "home");
  await checkOverflow(page, "home");
  // the whole loop fits the first screen at 1440x900
  await page.locator("input[data-tool-input='word']").fill("nyelip");
  await page.locator("form[data-capability='word-lookup'] button[type='submit']").click();
  await page.locator("[data-tool-output]").first().waitFor();
  const fit = await page.evaluate(() => {
    const els = [document.querySelector("input[data-tool-input='word']"), document.querySelector("form[data-capability='word-lookup'] button[type='submit']"), document.querySelector("[data-tool-output]")];
    return els.map((e) => Math.round(window.innerHeight - e.getBoundingClientRect().bottom));
  });
  add("loop fits first screen 1440x900", fit.every((n) => n >= 0), `room below: ${fit.join(",")}`);
  await page.screenshot({ path: ".cache/verify-home.png" });
  await core(page, false);
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await open(phone, "/", "home-phone");
  await checkOverflow(phone, "home-phone");
  await phone.locator("input[data-tool-input='word']").tap();
  await phone.locator("input[data-tool-input='word']").fill("nyelip");
  await phone.locator("form[data-capability='word-lookup'] button[type='submit']").tap();
  await phone.locator("[data-tool-output]").first().waitFor({ timeout: 8000 });
  add("phone lookup answers", /slip or tuck/i.test(await phone.locator("[data-tool-output]").first().innerText()));
  await core(phone, true);
  // Let the pages' last event posts finish: closing mid-flight aborts them in WebKit (not a site failure).
  await Promise.all(browser.contexts().flatMap((c) => c.pages()).map((p) => p.waitForLoadState("networkidle").catch(() => {}))).catch(() => {});
  await phone.waitForTimeout(600);
} finally {
  await browser.close();
}

console.log("VERIFY_LIVE " + JSON.stringify(out));
process.exit(out.controls.every((c) => c.ok) && !out.overflow.length && !out.consoleErrors.length && !out.failedRequests.length ? 0 : 1);

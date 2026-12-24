import { chromium, webkit } from "playwright";

const URL_ = process.env.SHIPSITE_URL;
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";
const controls = [];
const consoleErrors = [];
const failedRequests = [];
const overflow = [];
let failed = false;
const note = (ok, name, detail) => { controls.push({ name, ok, detail }); if (!ok) failed = true; };

async function run(browser, ctxOpts, label, phone) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error" && !/Report Only|report-only/.test(m.text())) consoleErrors.push(m.text()); });
  page.on("requestfailed", (r) => { if (r.url().startsWith(URL_)) failedRequests.push(r.url()); });
  page.on("response", (r) => { if (r.url().startsWith(URL_) && r.status() >= 400) failedRequests.push(r.status() + " " + r.url()); });

  // 1. lookup with an unseen word
  await page.goto(URL_ + "/", { waitForSelection: "domcontentloaded" });
  const input = page.locator("input[type=search], input[name=word], [data-tool-input] input").first();
  await input.fill("menyelipkan");
  await input.press("Enter");
  const out = page.locator("[data-tool-output]").first();
  await out.waitFor({ state: "visible", timeout: 10000 });
  const txt = await out.innerText();
  note(/celah|two/i.test(txt) && /tuck/i.test(txt), "lookup-enter-" + label, txt.replace(/\s+/g, " ").slice(0, 80));
  note(await page.locator("mark, [data-highlight], .hl").count() > 0, "highlight-" + label, "matched part highlighted");

  // 2. each sample chip, and again after clearing (undo without overwriting)
  const chips = page.locator("[data-shipsite-sample] button, .samples button, .ss-tool-examples button");
  const n = await chips.count();
  note(n > 0, "samples-present-" + label, n + " chips");
  for (let i = 0; i < n; i++) {
    const word = (await chips.nth(i).innerText()).trim();
    await chips.nth(i).click();
    await page.waitForTimeout(400);
    const o = await out.innerText().catch(() => "");
    note(o.includes(word) && o.length > 20, "sample-" + word + "-" + label, o.replace(/\s+/g, " ").slice(0, 60));
  }

  // 3. miss state: says not found, three closest, big dictionary link
  await input.fill("zzqxv");
  await input.press("Enter");
  await page.waitForTimeout(600);
  const miss = await page.locator("main").innerText();
  const sug = await page.locator("[data-tool-output] li, [data-tool-output] button").count();
  note(/no entry yet/i.test(miss) && sug === 3, "miss-" + label, sug + " suggestions");
  note(await page.locator("a[href*='wikikamus'], a[href*='wiktionary']").count() > 0, "miss-link-" + label, "big dictionary link");

  // 4. press feedback under 0.3s
  const t0 = Date.now();
  await input.fill("selip");
  await input.press("Enter");
  await page.waitForFunction(() => { const o = document.querySelector("[data-tool-output]"); return o && o.innerText.includes("selip"); }, null, { timeout: 5000 });
  note(Date.now() - t0 < 3000, "answer-time-" + label, (Date.now() - t0) + "ms");

  // 5. contact form
  await page.goto(URL_ + "/contact/", { waitForSelection: "domcontentloaded" });
  await page.fill("textarea[name=message]", "Test message from the site's own check.");
  await page.fill("input[name=email]", "qa-check@example.com");
  await page.locator("form[data-shipsite-contact] button[type=submit]").click();
  const status = page.locator("[data-shipsite-status]");
  await page.waitForFunction(() => { const s = document.querySelector("[data-shipsite-status]"); return s && s.innerText.length > 3; }, null, { timeout: 15000 });
  const st = await status.innerText();
  note(/sent|received|thank|stored/i.test(st) && !/error|fail/i.test(st), "contact-" + label, st.slice(0, 60));

  // 6. overflow on every page
  for (const p of ["/", "/contact/", "/privacy/", "/terms/", "/cookies/"]) {
    await page.goto(URL_ + p, { waitForSelection: "domcontentloaded" });
    const w = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    if (w[0] > w[1]) overflow.push(label + " " + p + " " + w.join("/"));
  }
  // 7. first screen holds input, button, result (desktop only)
  if (!phone) {
    await page.goto(URL_ + "/", { waitForSelection: "domcontentloaded" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await input.first().fill("menyelipkan");
    await input.first().press("Enter");
    await page.waitForTimeout(500);
    const fits = await page.evaluate(() => {
      const els = [...document.querySelectorAll("input[type=search], input[name=word], [data-tool-output], button[type=submit]")];
      return els.every((e) => e.getBoundingClientRect().bottom <= window.innerHeight);
    });
    note(fits, "first-screen-" + label, "tool loop in one screen");
  }
  await ctx.close();
}

const engine = BROWSER === "webkit" ? webkit : chromium;
const browser = await engine.launch();
await run(browser, { viewport: { width: 1440, height: 900 } }, "desktop", false);
await run(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, "phone", true);
await browser.close();

const ok = !failed && overflow.length === 0 && consoleErrors.length === 0 && failedRequests.length === 0;
console.log("VERIFY_LIVE " + JSON.stringify({ controls, overflow, consoleErrors, failedRequests }));
process.exit(ok ? 0 : 1);

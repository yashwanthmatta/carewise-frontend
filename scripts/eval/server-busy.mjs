// When the API's host answers 429/502/503/504 (busy, waking up or restarting, as on 17-19 Dec 2026),
// people are told the server is busy instead of being asked to check their own connection.
// Synthetic data only; the API is stubbed in the browser, nothing is sent anywhere.
// Usage: serve the site on :4173, then node scripts/eval/server-busy.mjs
const { chromium } = await import("playwright").catch(() => import("/opt/node22/lib/node_modules/playwright/index.mjs"));
const base = process.env.CAREWISE_EVAL_URL || "http://localhost:4173/";
let failed = 0;
const check = (ok, label) => { if (!ok) failed += 1; console.log(`${ok ? "ok  " : "FAIL"} ${label}`); };

const browser = await chromium.launch();
const context = await browser.newContext({ serviceWorkers: "block" });
await context.route(/fonts\.|jsdelivr/, (route) => route.abort());
const page = await context.newPage();
await context.route(/onrender\.com/, (route) => route.abort());
await page.goto(base, { waitUntil: "load" });
await page.waitForFunction(() => typeof serverBusy === "function");

const busy = await page.evaluate(() => ["Backend returned 429", "Backend returned 503", "Backend returned 502", "Backend returned 504", "Backend returned 500", "Backend returned 401", "Failed to fetch"].map((m) => serverBusy(new Error(m))));
check(JSON.stringify(busy) === JSON.stringify([true, true, true, true, false, false, false]), `429/502/503/504 count as busy; 500, 401 and no connection do not (${busy})`);

// End to end: a password reset while the host answers 503 with a web page instead of the API's JSON.
const answer = async (status) => {
  await context.unroute(/onrender\.com/).catch(() => {});
  await context.route(/onrender\.com/, (route) => route.fulfill({ status, contentType: "text/html", body: "<!DOCTYPE html><title>Just a moment...</title>" }));
  await page.evaluate(() => { document.querySelector("#auth-email").value = "test@example.com"; });
  await page.evaluate(() => requestPasswordReset());
  await page.waitForTimeout(300);
  return page.evaluate(() => document.querySelector("#auth-status").textContent);
};
let text = await answer(503);
check(/server is busy or waking up/.test(text) && !/couldn't send the reset email/.test(text), "a 503 says the server is busy");
text = await answer(500);
check(/couldn't send the reset email/.test(text), "a 500 keeps the existing message");

await browser.close();
if (failed) { console.log(`${failed} server-busy check(s) failed`); process.exit(1); }
console.log("All server-busy checks passed");

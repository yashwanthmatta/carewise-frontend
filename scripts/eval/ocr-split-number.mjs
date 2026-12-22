// A number split by a stray space in photo or PDF text ("Hemoglobin 1 3.5" for 13.5) is asked about,
// never read as 1 g/dL and called urgent without a question (4 Dec 2026). The person picks the number
// printed on their report; nothing is assumed. Ordinary and truly abnormal values are not asked about.
// Synthetic reports only. Usage: serve the site on :4173, then node scripts/eval/ocr-split-number.mjs
const { chromium } = await import("playwright").catch(() => import("/opt/node22/lib/node_modules/playwright/index.mjs"));
const base = process.env.CAREWISE_EVAL_URL || "http://localhost:4173/";
let failed = 0;
const check = (ok, label) => { if (!ok) failed += 1; console.log(`${ok ? "ok  " : "FAIL"} ${label}`); };

const browser = await chromium.launch();
const context = await browser.newContext({ serviceWorkers: "block" });
await context.route(/fonts\.|jsdelivr|onrender/, (route) => route.abort());
const page = await context.newPage();
await page.goto(`${base}#report-title`, { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => typeof checkOcrNumbers === "function" && typeof showOcrResult === "function");

const asks = (text) => page.evaluate((t) => checkOcrNumbers(t).checks.map((c) => `${c.name}: ${c.read} or ${c.other || "-"}`), text);
let got = await asks("Sample Lab\nHemoglobin 1 3.5 g/dL 12.0-15.5");
check(got.length === 1 && /1 or 13\.5/.test(got[0]), `"Hemoglobin 1 3.5" asks 1 or 13.5 (${got.join("; ")})`);
got = await asks("Sample Lab\nSodium 1 38 mmol/L 135-145");
check(got.length === 1 && /1 or 138/.test(got[0]), `"Sodium 1 38" asks 1 or 138 (${got.join("; ")})`);
// 15 Dec 2026: also when the value alone is impossible and the joined value is possible, even if the
// joined value is far from the range ("Glucose 4 50" was read as 4, low; the report says 450, high).
got = await asks("Sample Lab\nGlucose 4 50 mg/dL 70-99");
check(got.length === 1 && /4 or 450/.test(got[0]), `"Glucose 4 50" asks 4 or 450 (${got.join("; ")})`);
got = await asks("Sample Lab\nSed Rate 1 1 03/2026 mm/hr 0-30\nGlucose 98 102 mg/dL 70-99");
check(got.length === 0, `a result next to an earlier result is not asked about (${got.join("; ") || "none"})`);
// 17 Dec 2026: a single trailing digit right before the unit is asked about when the joined value is
// possible, even if the first part looks plausible ("Glucose 45 0 mg/dL": 45 or 450?). An earlier result
// followed by its date (a cumulative layout) is not.
got = await asks("Sample Lab\nGlucose 45 0 mg/dL 70-99");
check(got.length === 1 && /45 or 450/.test(got[0]), `"Glucose 45 0 mg/dL" asks 45 or 450 (${got.join("; ")})`);
got = await asks("Sample Lab\nESR 12 9 03/2026 mm/hr 0-30\nHemoglobin 9 8 g/dL 12.0-15.5\nGlucose 98 95 01/2026 mg/dL 70-99");
check(got.length === 0, `earlier results with dates, and impossible joins, are not asked about (${got.join("; ") || "none"})`);
// 18 Dec 2026: the lost-colon question ("Haemoglobin : 9.6" read as "Haemoglobin 19.6") stays for reports
// whose results are printed with colons, and no longer fires when only header lines have colons.
got = await asks("Sample Lab\nSodium : 140 mmol/L\nPotassium : 4.1 mmol/L\nHaemoglobin 19.6 g/dL");
check(got.some((g) => /19\.6 or 9\.6/.test(g)), `a results-with-colons report still asks 19.6 or 9.6 (${got.join("; ")})`);
got = await asks("Sample Lab\nPatient: Jane Example\nDOB: 01/02/1960\nCollected: 2026-10-01\nSodium 140 mmol/L 136-145\nChloride 103 mmol/L 98-107");
check(!got.some((g) => /140 or 40|103 or 03/.test(g)), `headers with colons alone do not make results questions (${got.join("; ") || "none"})`);
// 21 Dec 2026: two tests on one photo line. The first test's check reads only its own column, so the
// second test's result is never "fixed" (urate 319 had become 31.9) and no "or undefined" question appears.
const fixedText = (text) => page.evaluate((t) => checkOcrNumbers(t).text, text);
let side = await fixedText("Sample Lab\nHematocrit  25.7 % L  37.5-51.0  Urate  319 umol/L  200-430");
check(/Urate  319 umol\/L/.test(side), `the second test's value is left as printed (${side.split("\n")[1]})`);
got = await asks("Sample Lab\nHematocrit  25.7 % L  37.5-51.0  Urate  319 umol/L  200-430\nHemoglobin A1c  3.4 %  <5.7  Lymphs  11 % Low  14-46");
check(!got.some((g) => /undefined|Hematocrit: 319|HbA1c: 11/.test(g)), `no question built from the neighbouring test (${got.join("; ") || "none"})`);
got = await asks("Sample Lab\nFree T4  1.4 ng/dL  0.8-1.8");
check(got.length === 0, `the 4 of "Free T4" is not taken for the result (${got.join("; ") || "none"})`);
side = await fixedText("Sample Lab\nCreatinine: 68  (Ref: 59-104)");
check(/Creatinine: 68 /.test(side), `a value inside its printed range is never changed (${side.split("\n")[1]})`);
got = await asks("Sample Lab\nPlatelets  814 High  x10^3/uL  150-400\nVitamin B12  1254 pmol/L H  145-569");
check(got.length === 0, `no decimal question when the lab's own High flag agrees (${got.join("; ") || "none"})`);
// Still asked or fixed: a real lost decimal point, and a flag that contradicts the value as read.
side = await fixedText("Sample Lab\nHemoglobin 136 g/dL 12.0-15.5");
check(/Hemoglobin 13\.6 g\/dL/.test(side), `an impossible hemoglobin of 136 is still read as 13.6 (${side.split("\n")[1]})`);
side = await fixedText("Sample Lab\nFree T4  14 ng/dL  0.8-1.8");
check(/Free T4  1\.4 ng\/dL/.test(side), `an impossible Free T4 of 14 is still read as 1.4, its own number not the name's 4 (${side.split("\n")[1]})`);
side = await fixedText("Sample Lab\nPotassium 64 L mmol/L 3.5-5.1");
check(/Potassium 6\.4 L/.test(side), `an impossible potassium of 64 is still read as 6.4 (${side.split("\n")[1]})`);
// 22 Dec 2026: HbA1c printed second on a line no longer makes the first test an A1C line (glucose's
// range "70-99" had been "fixed" to 7.0-9.9 and "98 or 9.8?" asked).
side = await fixedText("Sample Lab\nGlucose  98 mg/dL  70-99  Hemoglobin A1c  6.1 %  <5.7");
check(/Glucose  98 mg\/dL  70-99/.test(side), `glucose's range is left as printed beside an A1C (${side.split("\n")[1]})`);
got = await asks("Sample Lab\nGlucose  98 mg/dL  70-99  HbA1c  61 %  4.0-5.6");
check(!got.some((g) => /Glucose/.test(g)) && got.some((g) => /61 or 6\.1/.test(g)), `only the A1C is asked about (${got.join("; ") || "none"})`);
for (const line of ["HbA1c  61 %  4.0-5.6", "HbA1c  61 %  4.0-5.6  Glucose  98 mg/dL  70-99"]) {
  side = await fixedText(`Sample Lab\n${line}`);
  check(/HbA1c  6\.1 %/.test(side) && !/7\.0-9\.9/.test(side), `an impossible A1C of 61 first on its line is still read as 6.1, glucose untouched: "${line}" (${side.split("\n")[1]})`);
}
const others = (text) => page.evaluate((t) => checkOcrNumbers(t).checks.map((c) => String(c.other || "")), text);
for (const [line, joined] of [["Glucose 98 mg/dL 70-99", ""], ["Platelets 12 x10^3/uL 150-450", ""], ["Hemoglobin 6.2 g/dL 12.0-15.5", ""], ["White blood cells 2 4.0-11.0", "24.0"], ["Potassium 7 3.5-5.1", "73.5"]]) {
  const list = await others(`Sample Lab\n${line}`);
  check(!joined || !list.includes(joined), `no split-number question for "${line}" (${list.filter(Boolean).join("; ") || "none"})`);
}

// End to end through the photo flow: the question is shown, and the person's choice is used.
await page.evaluate((text) => showOcrResult(text, "photo"), "Sample Lab\nHemoglobin 1 3.5 g/dL 12.0-15.5\nSodium 140 mmol/L 135-145");
await page.waitForSelector("#report-results .report-summary");
const before = (await page.innerText("#report-results")).replace(/\s+/g, " ");
check(/Check this number/.test(before), "the split hemoglobin is marked \"Check this number\"");
// 15 Dec 2026: the "contact your doctor" step names the test being checked, not "blood pressure".
const step = before.match(/needs prompt attention: ([^.]*)\./)?.[1] || "";
check(/Hemoglobin/i.test(step) && !/blood pressure/i.test(before), `the next step names hemoglobin, not blood pressure ("${step}")`);
check(await page.locator('#ocr-checks [data-ocr-choice="13.5"]').count() === 1, "13.5 is offered as a choice");
await page.click('#ocr-checks [data-ocr-choice="13.5"]');
await page.waitForTimeout(400);
const after = (await page.innerText("#report-results")).replace(/\s+/g, " ");
check(/within the lab's ranges/.test(after) && !/prompt attention/.test(after), `after choosing 13.5 the report is read as in range (${after.slice(0, 160)})`);

await browser.close();
if (failed) { console.log(`${failed} split-number check(s) failed`); process.exit(1); }
console.log("All split-number checks passed");

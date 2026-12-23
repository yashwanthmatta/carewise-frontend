// Report formats seen on real lab printouts that were not covered by another eval (16 Nov). Each one
// was checked by hand and read correctly; this keeps it that way. It only checks that the value, unit
// and printed range are read as printed and land on the right side of the lab's own range. It does
// not test or change any medical rule. All reports are made up.
// Usage: serve the site on :4173, then node scripts/eval/report-edge-formats.mjs
const { chromium } = await import("playwright").catch(() => import("/opt/node22/lib/node_modules/playwright/index.mjs"));
const base = process.env.CAREWISE_EVAL_URL || "http://localhost:4173/";

// [name, report text, expected rows: [name pattern, value, range, status]]
const CASES = [
  ["decimal commas", "Sample Lab\nHemoglobin 13,5 g/dL 12,0-15,5\nPotassium 4,9 mmol/L 3,5-5,1",
    [[/^Hemoglobin/, "13.5 g/dL", "12.0-15.5", "within"], [/^Potassium/, "4.9 mmol/L", "3.5-5.1", "within"]]],
  ["values below the detection limit", "Sample Lab\nCRP <0.5 mg/L 0.0-5.0\nTroponin <0.01 ng/mL <0.04",
    [[/^CRP/, "<0.5 mg/L", "0.0-5.0", "within"], [/^Troponin/, "<0.01 ng/mL", "<0.04", "within"]]],
  ["flag glued to the number", "Sample Lab\nSodium 128L mmol/L 135-145\nGlucose 210H mg/dL 70-99",
    [[/^Sodium/, "128 mmol/L", "135-145", "below"], [/^Glucose/, "210 mg/dL", "70-99", "above"]]],
  ["thousands separator", "Sample Lab\nPlatelets 1,250 x10^3/uL 150-400\nWBC 12.3 x10^3/uL 4.0-11.0",
    [[/^Platelets/, "1250 x10^3/uL", "150-400", "above"], [/^White blood cells/, "12.3 x10^3/uL", "4.0-11.0", "above"]]],
  ["a previous-result column is not the result", "Sample Lab\nTest Result Previous Range\nCreatinine 1.4 1.1 0.6-1.3 mg/dL",
    [[/^Creatinine/, "1.4 mg/dL", "0.6-1.3", "above"]]],
  // Added 2 Dec 2026 from a probe of common printout layouts; all read correctly on the first try.
  ["tab-separated columns with a flag column", "TEST\tRESULT\tFLAG\tUNITS\tREFERENCE\nSodium\t131\tL\tmmol/L\t136-145\nPotassium\t5.6\tH\tmmol/L\t3.5-5.1",
    [[/^Sodium/, "131 mmol/L", "136-145", "below"], [/^Potassium/, "5.6 mmol/L", "3.5-5.1", "above"]]],
  ["a page break with a repeated header and a patient line", "Test Name Result Units Reference Range\nHemoglobin 10.9 g/dL 13.0 - 17.0 Low\nPage 1 of 2\nPatient: Jane Example DOB 01/02/1960\nTest Name Result Units Reference Range\nPlatelets 455 x10^3/uL 150 - 400 High",
    [[/^Hemoglobin/, "10.9 g/dL", "13.0 - 17.0", "below"], [/^Platelets/, "455 x10^3/uL", "150 - 400", "above"]]],
  ["range and flag written as labels", "Sample Lab\nGlucose: 102 mg/dL (Ref: 70-99) Flag: H",
    [[/^Glucose/, "102 mg/dL", "70-99", "above"]]],
  ["dotted leaders", "Sample Lab\nHemoglobin A1c..........7.1 %.........(4.0-5.6)",
    [[/^A1C/, "7.1 %", "4.0-5.6", "above"]]],
  ["a range in square brackets", "Sample Lab\nTSH 3.2 uIU/mL [0.4 - 4.0]",
    [[/^TSH/, "3.2 uIU/mL", "0.4 - 4.0", "within"]]],
  ["SI units for creatinine", "Sample Lab\nCreatinine 88 umol/L 62-106\neGFR 85 mL/min/1.73m2 >59",
    [[/^Creatinine/, "88 umol/L", "62-106", "within"], [/^eGFR/, "85 mL/min/1.73m2", ">59", "within"]]],
  // 5 Dec 2026: an ordinal in the test name was read as the result (TSH 0.03 shown as 3).
  ["an ordinal in the test name", "Sample Lab\nTSH, 3rd gen 0.03 mIU/L 0.40-4.50 L",
    [[/^TSH/, "0.03 mIU/L", "0.40-4.50", "below"]]],
  ["units and range in brackets", "Sample Lab\nHemoglobin 13.1 (g/dL) [12.0-15.5]",
    [[/^Hemoglobin/, "13.1 g/dL", "12.0-15.5", "within"]]],
  ["the flag before a bracketed range", "Sample Lab\nPotassium 6.2 H (3.5-5.1) mmol/L",
    [[/^Potassium/, "6.2 mmol/L", "3.5-5.1", "above"]]],
  ["two tests side by side", "Sample Lab\nSodium 141 mmol/L 136-145      Potassium 6.2 mmol/L 3.5-5.1 H",
    [[/^Sodium/, "141 mmol/L", "136-145", "within"], [/^Potassium/, "6.2 mmol/L", "3.5-5.1", "above"]]],
  // 6 Dec 2026: a timing note after the name was read as the result (glucose 210 shown as 1).
  ["a timing note after the test name", "Sample Lab\nGlucose 1 hour post 210 mg/dL <140\nSodium 2 hr 128 mmol/L 135-145",
    [[/^Glucose/, "210 mg/dL", "<140", "above"], [/^Sodium/, "128 mmol/L", "135-145", "below"]]],
  ["a high flag is not a time", "Sample Lab\nBUN 32 H mg/dL 7-25",
    [[/^BUN/, "32 mg/dL", "7-25", "above"]]],
  // 8 Dec 2026: a qualifier line between the name and the value lost the result.
  ["a qualifier line between the name and the value", "Sample Lab\nGlucose\n  Fasting\n  245 mg/dL   70-99   H\nPatient Name\nJane Example\n01/02/1960\nSodium 140 mmol/L 135-145",
    [[/^Glucose/, "245 mg/dL", "70-99", "above"], [/^Sodium/, "140 mmol/L", "135-145", "within"]]],
  // 9 Dec 2026: the lab's range on the line below the result was missed (a general guide was used).
  ["the range on the next line", "Sample Lab\nPotassium 6.4 mmol/L\nReference: 3.5-5.1\nHemoglobin 9.1 g/dL\n12.0-\n15.5\nCreatinine 2.1 mg/dL 0.6-\n1.2 H",
    [[/^Potassium/, "6.4 mmol/L", "3.5-5.1", "above"], [/^Hemoglobin/, "9.1 g/dL", "12.0-15.5", "below"], [/^Creatinine/, "2.1 mg/dL", "0.6-1.2", "above"]]],
  // A column heading is never a qualifier: names, then results, then ranges, must not pair "Potassium" with 140.
  ["a column layout never pairs a name with the wrong number", "Sample Lab\nTest\nSodium\nPotassium\nResult\n140\n6.4\nRange\n135-145\n3.5-5.1",
    [[/^Potassium/, null]]],
  // 23 Dec 2026: with "(Ref ...)" after each value, the second test was dropped and its H flag
  // was put on the first ("glucose 98 High", no potassium).
  ["two tests side by side with Ref labels", "Sample Lab\nGlucose 98 mg/dL (Ref 70-99) | Potassium 5.9 mmol/L (Ref 3.5-5.1) H",
    [[/^Glucose/, "98 mg/dL", "70-99", "within"], [/^Potassium/, "5.9 mmol/L", "3.5-5.1", "above"]]],
  ["two tests side by side with Reference range labels", "Sample Lab\nHemoglobin 9.1 g/dL (Reference range 13.5-17.5) L    Sodium 140 mmol/L (Reference range 136-145)",
    [[/^Hemoglobin/, "9.1 g/dL", "13.5-17.5", "below"], [/^Sodium/, "140 mmol/L", "136-145", "within"]]],
  // A test name that labels a reference note ("Potassium ref 3.5-5.1") is still not a second test.
  ["a test name in a reference note", "Sample Lab\nPotassium 5.9 mmol/L H   Potassium ref 3.5-5.1",
    [[/^Potassium/, "5.9 mmol/L", "3.5-5.1", "above"]]],
];

let failed = 0;
const browser = await chromium.launch();
for (const [name, text, expected] of CASES) {
  const context = await browser.newContext({ serviceWorkers: "block" });
  await context.route(/onrender|fonts\.|jsdelivr/, (route) => route.abort());
  const page = await context.newPage();
  await page.goto(`${base}#report-title`, { waitUntil: "load" });
  await page.fill("#report-text", text);
  await page.click("#analyze-report");
  await page.waitForSelector("#report-results .v1-result-card", { state: "attached", timeout: 15000 });
  await page.waitForTimeout(200);
  const rows = await page.evaluate(() => JSON.parse(localStorage.getItem("carewiseReports") || "[]")[0]?.results || []);
  const problems = expected.flatMap(([pattern, value, range, status]) => {
    const row = rows.find((r) => pattern.test(r.name));
    if (value === null) return row ? [`${row.name}: read as ${row.value}, but this layout must not be read`] : [];
    if (!row) return [`${pattern} not read`];
    const got = `${row.value} [${row.range}] ${row.status}`;
    return got === `${value} [${range}] ${status}` ? [] : [`${row.name}: got ${got}, expected ${value} [${range}] ${status}`];
  });
  if (problems.length) failed += 1;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${name}${problems.length ? `: ${problems.join("; ")}` : ""}`);
  await context.close();
}
await browser.close();
if (failed) { console.log(`${failed} report format case(s) failed`); process.exit(1); }
console.log(`All ${CASES.length} report format cases passed`);

// A line FollowThrough Health does not read is never hidden behind "your results are in range"
// (1 Dec 2026). Found: "Hepatitis C Antibody Reactive (Nonreactive)" next to a normal potassium was
// dropped and the page said every result was within the lab's ranges. Lines on tests it does not
// know that print "Reactive", "Positive", "Detected" or "Abnormal" are now shown word for word above
// the summary, and so (3 Dec) are result-shaped lines on unknown tests, such as a Spanish printout,
// and (10 Dec) result-shaped lines on known tests that still could not be read, and (11 Dec) known
// tests printed with a range but no result that is read, and (13 Dec) photo misreads such as "45O".
// Nothing is interpreted, scored or counted. Synthetic reports only.
// Usage: serve the site on :4173, then node scripts/eval/unread-lines.mjs
import fs from "node:fs";
const { chromium } = await import("playwright").catch(() => import("/opt/node22/lib/node_modules/playwright/index.mjs"));
const base = process.env.CAREWISE_EVAL_URL || "http://localhost:4173/";
let failed = 0;
const check = (ok, label) => { if (!ok) failed += 1; console.log(`${ok ? "ok  " : "FAIL"} ${label}`); };

const browser = await chromium.launch();
const context = await browser.newContext({ serviceWorkers: "block" });
await context.route(/fonts\.|jsdelivr|onrender/, (route) => route.abort());
const page = await context.newPage();
await page.goto(`${base}#report-title`, { waitUntil: "load" });
await page.waitForFunction(() => typeof unreadFlaggedLines === "function");

const flagged = (text) => page.evaluate((t) => unreadFlaggedLines(t), text);
check((await flagged("Hepatitis C Antibody Reactive (Nonreactive)")).length === 1, "a reactive hepatitis C antibody is listed");
check((await flagged("HIV 1/2 Antibody Reactive Nonreactive")).length === 1, "a reactive HIV antibody is listed");
check((await flagged("COVID-19 PCR Detected Not detected")).length === 1, "a detected PCR is listed");
for (const line of ["Hepatitis C Antibody Nonreactive (Nonreactive)", "HIV 1/2 Antibody Non-reactive", "COVID-19 PCR Not detected", "Strep A Negative", "No abnormal cells seen"]) {
  check((await flagged(line)).length === 0, `a negative line is not listed: "${line}"`);
}
for (const line of ["C-Reactive Protein 12 mg/L <3.0", "Urine protein Positive (2+) Negative", "Urine blood Trace Negative"]) {
  check((await flagged(line)).length === 0, `a test FollowThrough Health reads is not listed: "${line}"`);
}

// 3 Dec 2026: a result-shaped line on a test it does not know (a Spanish printout) is listed too.
for (const line of ["Potasio 6,9 mmol/L 3,5-5,1 CRITICO", "Glucosa 126 mg/dL 70-100 Alto", "Plaquetas 95 x10^3/uL 150-450", "Custom marker 4.2 U/L <3.0"]) {
  check((await flagged(line)).length === 1, `a result line on an unknown test is listed: "${line}"`);
}
for (const line of ["Page 1 of 2", "Collected 2026-10-01 08:30", "Patient: Jane Example DOB 01/02/1960", "Patient ID 123456", "Fasting: 12 hours", "Ref range updated 01/02/2026", "Phone 555-0100", "Report date: 2026-11-30"]) {
  check((await flagged(line)).length === 0, `a header or footer is not listed: "${line}"`);
}

// 12 Dec 2026: a one-letter name ("K" for potassium) is listed too. It is not read as potassium:
// one letter is not enough to be sure which test it is.
for (const line of ["K 6.4 mmol/L 3.5-5.1", "K: 6.4 mmol/L 3.5-5.1 H", "P 1.2 mg/dL 2.5-4.5 L"]) {
  check((await flagged(line)).length === 1, `a result line with a one-letter name is listed: "${line}"`);
}
for (const line of ["A 1 of 2", "X 2026-10-01", "B 12", "Page 2 of 3", "K 6.4"]) {
  check((await flagged(line)).length === 0, `a short line without a range or flag is not listed: "${line}"`);
}

// 7 Dec 2026: a known test printed with no result is listed in its own notice.
const noResult = (text) => page.evaluate((t) => noResultLines(t), text);
for (const line of ["Potassium PENDING mmol/L 3.5-5.1", "Potassium N/A mmol/L 3.5-5.1", "Glucose Hemolyzed, unable to report 70-99", "Platelets see note 150-450", "TSH to follow"]) {
  check((await noResult(line)).length === 1, `a test with no result is listed: "${line}"`);
}
for (const line of ["Hemoglobin 9.8 g/dL 12.0-15.5 Comment: specimen clotted", "Potassium 4.1 mmol/L 3.5-5.1 see note", "LDL 130 mg/dL <100 see comment", "Repeat pending", "Results pending review by Dr. Example"]) {
  check((await noResult(line)).length === 0, `not listed: "${line}"`);
}

// 10 Dec 2026: a known test on a result-shaped line that still is not read (the range printed before
// the result) is listed, instead of being dropped behind "within the lab's ranges".
const known = (text) => page.evaluate((t) => unreadKnownLines(t), text);
for (const line of ["Potassium 3.5-5.1 mmol/L 6.4 H", "Potassium (3.5-5.1) 6.4 H", "Potassium 3.5 - 5.1 6.4 mmol/L H", "Sodium 136-145 mmol/L 128 L"]) {
  check((await known(line)).length === 1, `a known test that is not read is listed: "${line}"`);
}
for (const line of ["Potassium 6.4 mmol/L 3.5-5.1 H", "Potassium 4.1 6.4 mmol/L 3.5-5.1", "Hemoglobin 9,1 g/dL 12,0-15,5", "Potassium: 6.4 mmol/L (ref 3.5 - 5.1)", "Vitamin B12 450 pg/mL 200-900", "Potassium 6.4 mmol/L 3.5-5.1 Collected 12/01/2026 08:30", "Potassium PENDING mmol/L 3.5-5.1", "Sodium 140"]) {
  check((await known(line)).length === 0, `a line that is read (or has a no-result word) is not listed here: "${line}"`);
}

// 25 Dec 2026: a range-first test printed beside a test that is read was dropped with no notice
// ("Potassium 3.5-5.1 6.9    Sodium 140 136-145" showed only sodium). Each side-by-side part is checked.
for (const line of ["Potassium 3.5-5.1 6.9    Sodium 140 136-145", "Sodium 140 136-145    Potassium 3.5-5.1 6.9", "Glucose 70-99 245    Potassium 5.9", "Glucose 70-99 245 | Potassium 5.9 mmol/L 3.5-5.1 H"]) {
  check((await known(line)).length === 1, `a range-first test beside a read test is listed: "${line}"`);
}
for (const line of ["Sodium 140 mmol/L 136-145    Potassium 5.9 mmol/L 3.5-5.1 H", "Glucose 98 mg/dL 70-99 | Potassium 5.9 H", "Glucose 98 mg/dL (Ref 70-99) | Potassium 5.9 mmol/L (Ref 3.5-5.1) H", "Potassium 5.9 mmol/L H   Potassium ref 3.5-5.1", "WBC 5.2 4.0-11.0    Hemoglobin 9.1"]) {
  check((await known(line)).length === 0, `two tests that are both read are not listed: "${line}"`);
}

// 11 Dec 2026: a known test with a range but no result on its line is listed, unless that test was
// read elsewhere on the report (a separate reference-range section) or has a no-result word.
for (const text of ["Sodium 140 mmol/L 136-145\nPotassium mmol/L 3.5-5.1", "Sodium 140 mmol/L 136-145\nPotassium            3.5-5.1", "Sodium 140 mmol/L 136-145\nPotassium mmol/L 3.5-5.1\n6.4 H", "Sodium 140 mmol/L 136-145\nWBC x10^3/uL 4.0-11.0"]) {
  check((await known(text)).length === 1, `a known test with no result read is listed: "${text.replace(/\n/g, " / ")}"`);
}
for (const text of ["Sodium 140 mmol/L 136-145\nPotassium 4.1 mmol/L\nReference ranges: Sodium 136-145, Potassium 3.5-5.1", "Potassium 4.1 mmol/L\nPotassium (serum) reference interval 3.5-5.1 mmol/L", "Potassium PENDING mmol/L 3.5-5.1", "Sodium 140 mmol/L 136-145\nPotassium mmol/L\n6.4 3.5-5.1", "Test\nSodium\nPotassium\nResult\n140\n6.4\nRange\n136-145\n3.5-5.1"]) {
  check((await known(text)).length === 0, `not listed (read elsewhere, no-result word, or no range on the line): "${text.replace(/\n/g, " / ")}"`);
}

// 13 Dec 2026 (photo text): a letter misread for a digit is never read as a value or range. Before,
// "Glucose 45O" read as 45 (low; the report says 450, high), "Creatinine 3.2 … O.6-1.2" as far below
// a range of 6-1.2, and "Hemoglobin 6.9 … l2.0-15.5" as in range. Each line is quoted instead.
const panel = (text) => page.evaluate((t) => readLabPanel(t).map((r) => `${r.key}=${r.value}`), text);
for (const [line, key] of [["Glucose 45O mg/dL 70-99", "glucose"], ["Creatinine 3.2 mg/dL O.6-1.2", "creatinine"], ["Hemoglobin 6.9 g/dL l2.0-15.5", "hemoglobin"], ["Potassium 6.4 mmol/L 3.5-5.l", "potassium"], ["Potassium 6. 4 mmol/L 3.5-5.1", "potassium"], ["Potassium 6 . 4 mmol/L 3.5-5.1", "potassium"]]) {
  const read = await panel(`Sodium 140 mmol/L 136-145\n${line}`);
  check(!read.some((r) => r.startsWith(`${key}=`)), `a photo misread is not read: "${line}" (${read.join(", ")})`);
  check((await known(`Sodium 140 mmol/L 136-145\n${line}`)).length === 1, `and it is listed: "${line}"`);
}
check((await flagged("P0tassium 6.4 mmol/L 3.5-5.1")).length === 1, "a name with a misread digit (\"P0tassium\") is listed");
for (const line of ["Potassium 6.4 mmo1/L 3.5-5.1", "Potassium 6.4 mmol/L 3.5 - 5.1", "WBC 12.5 x10^3/uL 4.0-11.0", "TSH 2.1 uIU/mL 0.4-4.0", "Glucose 98 mg/dL 70-99 Collected 12/01/2026", "Vitamin B12 450 pg/mL 200-900", "eGFR 85 mL/min/1.73m2 >60"]) {
  check((await panel(line)).length === 1, `an ordinary line is still read: "${line}"`);
}

// 16 Dec 2026: a known test's name, a blank line, then its result line was dropped silently. Both lines
// are listed (with a short label such as "Fasting" between them), unless the same value was read.
const na = "Sodium 140 mmol/L 136-145\n";
for (const [text, want] of [
  [`${na}Potassium\n\n6.4 mmol/L 3.5-5.1`, ["Potassium", "6.4 mmol/L 3.5-5.1"]],
  [`${na}Glucose\n\nFasting\n245 mg/dL 70-99`, ["Glucose", "Fasting", "245 mg/dL 70-99"]],
  [`${na}Potassium 4.1 mmol/L 3.5-5.1\nPotassium\n\n6.4 mmol/L 3.5-5.1`, ["Potassium", "6.4 mmol/L 3.5-5.1"]],
]) {
  const got = await known(text);
  check(want.every((line) => got.includes(line)), `listed across a blank line: "${text.replace(/\n/g, " / ")}" (${got.join(" | ")})`);
}
for (const text of [`${na}Potassium 4.1 mmol/L 3.5-5.1\nPotassium\n\n4.1 mmol/L 3.5-5.1`, "Test\nSodium\nPotassium\n\nResult\n140\n6.4\n\nRange\n136-145\n3.5-5.1", "Sodium\n\n140", `${na}Potassium\n\nComment: repeat 3.5-5.1`]) {
  check((await known(text)).length === 0, `not listed (same value, column table, or no result line): "${text.replace(/\n/g, " / ")}"`);
}

// No false alarms on the clinician pack's synthetic reports, which are all read by the usual rules.
const csv = fs.readFileSync(new URL("../../docs/clinical-validation-2026-10-20.8/validation-cases.csv", import.meta.url), "utf8");
const rows = [];
{ let row = [], cell = "", quoted = false;
  for (let i = 0; i < csv.length; i += 1) {
    const ch = csv[i];
    if (quoted) { if (ch === '"' && csv[i + 1] === '"') { cell += '"'; i += 1; } else if (ch === '"') quoted = false; else cell += ch; }
    else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); } }
const textAt = rows[0].indexOf("report_text");
const texts = rows.slice(1).map((r) => r[textAt]).filter(Boolean);
const noisy = [];
for (const text of texts) { const hits = [...await flagged(text), ...await known(text)]; if (hits.length) noisy.push(hits[0]); }
check(texts.length > 100 && noisy.length === 0, `no notice on the ${texts.length} pack reports (${noisy.slice(0, 3).join(" | ")})`);

// End to end: the notice sits above the summary and quotes the line exactly.
const explain = async (text) => {
  await page.fill("#report-text", text);
  await page.click("#analyze-report");
  await page.waitForSelector("#report-results .v1-result-card", { state: "attached", timeout: 15000 });
  await page.waitForTimeout(300);
};
await explain("Sample Lab\nHepatitis C Antibody Reactive (Nonreactive)\nPotassium 4.2 mmol/L 3.5-5.1");
let state = await page.evaluate(() => {
  const note = document.querySelector("#report-results .report-unread");
  const summary = document.querySelector("#report-results .report-summary");
  return {
    note: note?.innerText.replace(/\s+/g, " ") || "",
    above: Boolean(note && summary && note.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING),
  };
});
check(/One line on your report was not read/.test(state.note) && /Hepatitis C Antibody Reactive \(Nonreactive\)/.test(state.note), `the notice quotes the line (${state.note.slice(0, 160)})`);
check(state.above, "the notice is above the summary");

await explain("Sample Lab\nHIV 1/2 Antibody Reactive Nonreactive");
state = await page.locator("#report-results .report-unread").innerText().catch(() => "");
check(/HIV 1\/2 Antibody Reactive Nonreactive/.test(state), "the notice shows when nothing else on the report was read");

await explain("Sample Lab\nPotasio 6,9 mmol/L 3,5-5,1 CRITICO\nTSH 2.0 uIU/mL 0.4-4.0");
state = await page.locator("#report-results .report-unread").innerText().catch(() => "");
check(/Potasio 6,9 mmol\/L 3,5-5,1 CRITICO/.test(state), "a critical value printed in Spanish is shown, not hidden behind the in-range summary");

await explain("Sample Lab\nPotassium PENDING mmol/L 3.5-5.1\nSodium 140 mmol/L 135-145");
state = await page.evaluate(() => [...document.querySelectorAll("#report-results .report-unread")].map((n) => n.innerText.replace(/\s+/g, " ")).join(" | "));
check(/One test on your report has no result/.test(state) && /Potassium PENDING/.test(state), `a pending potassium is listed above the summary (${state.slice(0, 140)})`);

await explain("Sample Lab\nSodium 140 mmol/L 136-145\nPotassium 3.5-5.1 mmol/L 6.4 H");
state = await page.evaluate(() => {
  const note = [...document.querySelectorAll("#report-results .report-unread")].find((n) => /could not be read/.test(n.innerText));
  const summary = document.querySelector("#report-results .report-summary");
  return { text: note?.innerText.replace(/\s+/g, " ") || "", above: Boolean(note && summary && note.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING) };
});
check(/The result on one line could not be read/.test(state.text) && /Potassium 3\.5-5\.1 mmol\/L 6\.4 H/.test(state.text) && state.above, `a range-first potassium is quoted above the summary (${state.text.slice(0, 140)})`);

// 14 Dec 2026: a letter where a digit is expected is highlighted, with one sentence saying why;
// the quoted text stays exactly as printed.
await explain("Sample Lab\nSodium 140 mmol/L 136-145\nGlucose 45O mg/dL 70-99\nP0tassium 6.4 mmol/L 3.5-5.1");
state = await page.evaluate(() => ({
  marks: [...document.querySelectorAll("#report-results .report-unread mark.report-misread")].map((m) => m.textContent),
  quotes: [...document.querySelectorAll("#report-results .report-unread code")].map((c) => c.textContent),
  notes: document.querySelectorAll("#report-results .report-misread-note").length,
}));
check(state.marks.includes("O") && state.marks.includes("0"), `the misread O in "45O" and the 0 in "P0tassium" are highlighted (${state.marks.join(",")})`);
check(state.quotes.includes("Glucose 45O mg/dL 70-99") && state.quotes.includes("P0tassium 6.4 mmol/L 3.5-5.1"), `the quoted lines are unchanged (${state.quotes.join(" | ")})`);
check(state.notes === 2, `each notice with a highlight says why (${state.notes})`);
await explain("Sample Lab\nPotasio 6,9 mmol/L 3,5-5,1 CRITICO\nTSH 2.0 uIU/mL 0.4-4.0");
check(!(await page.locator("#report-results .report-unread mark, #report-results .report-misread-note").count()), "no highlight or note on a line without a misread");
const quote = await page.evaluate(() => quoteReportLine('Custom <b>x</b> 4O "q"'));
check(quote.html === 'Custom &lt;b&gt;x&lt;/b&gt; 4<mark class="report-misread">O</mark> &quot;q&quot;' && quote.marked, `quoted pieces are escaped (${quote.html})`);

await explain("Sample Lab\nPotassium 4.2 mmol/L 3.5-5.1");
check(!(await page.locator("#report-results .report-unread").count()), "no notice on an ordinary report");

// Text from the report is shown as text, never as markup.
await explain('Sample Lab\nCustom panel <img src=x onerror="window.__xss=1"> Positive');
check(!(await page.evaluate(() => window.__xss)) && /<img src=x/.test(await page.locator("#report-results .report-unread").innerText()), "report text is escaped");

await page.selectOption("[data-report-language]", "es").catch(() => {});
await explain("Sample Lab\nHepatitis C Antibody Reactive (Nonreactive)\nPotassium 4.2 mmol/L 3.5-5.1");
state = await page.locator("#report-results .report-unread").innerText().catch(() => "");
check(/Una línea de su informe no se leyó/.test(state), "the notice is in Spanish when the report language is Spanish");
await explain("Sample Lab\nSodium 140 mmol/L 136-145\nPotassium 3.5-5.1 mmol/L 6.4 H");
state = await page.locator("#report-results .report-unread").innerText().catch(() => "");
check(/No se pudo leer el resultado de una línea/.test(state), "the could-not-read notice is in Spanish too");

await browser.close();
if (failed) { console.log(`${failed} unread-line check(s) failed`); process.exit(1); }
console.log("All unread-line checks passed");

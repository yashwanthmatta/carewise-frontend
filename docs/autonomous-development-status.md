# Development status (read this first on every run)

Last verified run: 2026-12-26, daily run at 04:23 UTC.

## Repository state

| Repo | main | Working branch | Open PRs from this work |
|---|---|---|---|
| carewise-frontend | `01ec0ec` (#163 merged) | `claude/carewise-api-project-jmxg7f` | #164: "Welcome back" on paper, the older-report fix, the shared, info and legal pages restyled, the error tracker and the report-format test. Cache version 233. Green, mergeable. |
| carewise-mobile-app | `69c49fb` (#53 merged) | `claude/carewise-api-project-jmxg7f` | #52: Expo tooling advisories (lockfile only). Green, mergeable. Provider sign-in and the mobile restyle wait for #52. |
| carewise-production-backend | `b9b5f3c` (#58 merged, live on Render) | `claude/carewise-api-project-jmxg7f` (at main) | None. #56 and #58 merged. |

**Other open PRs:**
- frontend #155 (the owner's revert of #154) is now closed.
- Agent and Dependabot PRs: frontend #132 and #112; backend #51 and #57; mobile #48, #41 and #42.
- **Owner:** merge cache-version PRs one at a time. The dashboard PR uses 233.

## Automation that actually exists

| What | Where | Schedule |
|---|---|---|
| Frontend CI (tests, safety cases, accuracy, CSP, a11y-related checks) | `.github/workflows/frontend-ci.yml` | Every PR and push; Ubuntu 24.04 pinned |
| Live browser check, Audio QA | GitHub Actions | Daily |
| Production monitor | GitHub Actions | Several times a day |
| Weekly readiness report (issue) | GitHub Actions | Weekly |
| Backend CI, live backend smoke | Backend repo Actions | Every PR; daily |
| Read-only health check by Claude (no code changes, by the owner's rule) | Scheduled task "FollowThrough Health checks (read-only)" | Every 6 hours |

**Missing:**
- Backend has a weekly pip-audit job (`dependency-audit.yml`). Nightly accessibility scan: `accessibility-scan.yml` (from 9 Nov, once merged).

## Blockers needing the owner

0. **Help chat AI key is rejected** (every `/assistant/chat` since 11 Nov returns 502 `AuthenticationError`). Create a new Anthropic key and replace it in Render → carewise-api → Environment.
0a. **Encryption backfill:** rows saved before 2 Nov may still be plaintext. Run the count-only report (`PYTHONPATH=. python scripts/security/encrypt_fields.py`), then back up and backfill if needed (`docs/security-hardening/encryption-migration.md`).
0b. **Privacy policy wording (counsel):** it says reminder times are stored encrypted; they are not. Proposed text is in `docs/human-quality-product-review.md`.
1. **Render database** still allows `0.0.0.0/0`. Steps: `carewise-production-backend/docs/security-hardening/render-network-lockdown.md`.
2. **Backend #55:** independent review, then approval for the production backfill (back up the database first).
3. **Usability test with 5 people:** protocol and sheet in `docs/mobile-ux-testing.md`, status NOT RUN.
4. **Physical iPhone and Android checks.**

## Clinical gates (unchanged)

- No thresholds, urgency rules or medical wording changed in any open PR.
- Real-patient evaluation stays blocked.

## Next tasks: use the backlog in `docs/90-day-validation-roadmap.md` (from 22 Nov)

The founder's 22 Nov turnaround directive replaces the list below. Work only from the roadmap's backlog
(B1–B12), in order, and apply its five-shark questions before starting anything new. Paused: lab
integrations, new tiers, social sign-in, health scores, dashboard extras, AI animations and homepage
redesigns. See `docs/core-product-strategy.md`.

## Previous next tasks (refreshed 18 Nov from the owner's latest priorities), kept for reference

1. **Owner:**
   - merge frontend #170, backend #60 and mobile #52;
   - set the Anthropic key in Render (E-001);
   - supply or approve a way to produce the homepage photos (`docs/photography-briefs.md`).
1a. **Owner:** merge backend #61. The nightly smoke will then fail until the key is replaced; that is intended.
2. **Results dashboard (owner priority 2):**
   - ~~One button style and a summary card in the homepage style~~ Done on 18 Nov.
   - ~~Next: put the grouped summary (count, in/out bars) at the top of every report.~~ Done on 20 Nov.
   - ~~Make the result rows read as one list on phones.~~ Done on 22 Nov (see the run below).
3. ~~**Lab testing pages (priority 3)**~~ Done on 18 Nov (#173).
4. ~~**AI Health Guide (priority 4)**~~ Done on 20 Nov (PR #174). The chat is a card, the mark is a small state icon, and "It can / It won't" is said beside it.
5. **Mobile app (priority 5):** apply the same tokens in the Expo app after #52.
6. **Trust (priority 6):** a privacy and security page whose claims are each checked against the code.

Earlier list, kept for reference:

### Earlier next tasks

1. Keep #138, #55 and #51 green; resolve the #134 cache-version collision when it happens.
2. ~~**Backend, after #55 merges:** checkout price conversion~~ Checked on 11 Nov: today's prices are whole dollars ($0, $7, $12) and the API schema types them as `int`, so `int(price) * 100` charges exactly the listed price. No billing code was changed. A new test, `test_checkout_charges_exactly_the_listed_monthly_price` (backend #56, commit 161ad7b), fails if a non-whole price such as 6.99 is ever added; this was confirmed by setting 6.99 temporarily, which the test failed, and then restoring the file. **If prices ever need cents:** switch to `Decimal` with rounding to cents first. That needs owner approval, because it changes billing.
3. ~~**Website:** a "Care team" screen (add, list and revoke clinicians) using the API from #55.~~ Built on 3 Nov in PR #140: Account → Care team (`#clinician-access`). It shows only when signed in, with a saved profile, and when the server has the API, so nothing appears until #55 is deployed. Eval `care-team.mjs` runs in CI. ~~Your Data page~~ built on 3 Nov (Account → Your data: device and account counts, downloads that leave out sign-in tokens, recorded activity only, clear this device, delete account). Eval `your-data.mjs` runs in CI.
4. ~~Website: the page view for photos~~ Done on 2 Nov: "See it on your photo" (PR #138).
5. **Backend:** staff two-step sign-in enforcement, staged behind a setting.
5a. ~~Website sign-in buttons and Sign-in methods~~ Built on 3 Nov (frontend PR from this branch): "Continue with Google / Apple / Microsoft" and Account → Sign-in methods. Both are hidden until the server lists a configured provider (backend #55). Eval `provider-sign-in.mjs` runs in CI. **Before switching on:** replace the text-only buttons with each provider's official button artwork (Google, Apple and Microsoft brand kits), and run a real sign-in in staging.
6. **CI:** ~~dependency audit~~ Partly done on 4 Nov:
   - **Backend:** pip-audit found 7 advisories in pypdf 6.21.2, which reads uploaded PDFs. The minimum is now 6.21.4, and a weekly `dependency-audit.yml` job runs pip-audit. Both are in backend #55.
   - **Mobile:** npm audit found 13 advisories (3 high) in Expo tooling. A lockfile-only update leaves 5 moderate (mobile #52).
   - **Secret scan (5 Nov):** a full-history scan of all three repos found no credentials. `scripts/security/secret_scan.py` now runs in Backend CI (backend #56).
   - ~~Nightly axe scan~~ Built on 9 Nov: `scripts/eval/a11y-scan.mjs` scans 21 screens and pages at phone and desktop size (axe-core 4.14.0, WCAG A/AA). It runs in Frontend CI on every PR and nightly in `accessibility-scan.yml`. The first scan found one serious issue, now fixed: the desktop "Need help?" button's accessible name did not contain its visible text (WCAG 2.5.3).
5b. **Staff two-step sign-in requirement:** built, off by default (`CAREWISE_STAFF_TWO_FACTOR_REQUIRED`, backend #56). ~~Website banner~~ Built on 8 Nov: Account shows "Turn on two-step sign-in to use your clinic tools" when `/auth/me` reports `staff_two_factor_needed`, links to Two-step sign-in, and hides once it is on. Shows nothing until #56 is merged, deployed and the setting is on. Eval `staff-two-factor.mjs` (14 checks) runs in CI.
5c. **Main red on 5 Nov:** #116 merged after #142 with the same cache version, 208. Frontend #143 bumps it to 209. **Owner:** merge cache-version PRs one at a time.

## Run on 20 Nov (daily, 04:23 UTC)

**Open PRs:** backend #61 (the smoke check alerts on a broken helper) is green and waits for the owner. E-001 (the Anthropic key) is still open; read-only checks on all mains are green.

**Done (owner priority 2, results dashboard):** frontend PR, this branch.
- **Counts at the top of every report:** the top summary used to show a row of unlabelled dots. It now shows the number of tests, a within/outside bar with labelled counts, and the body areas with how many are outside in each.
- **Same counting rules:** the counts use the same rules as "All tests on your report", so the two always agree.
- **Wording:** no medical wording or labels changed. The old dot CSS was deleted from `ui.css` and `site.css`.

**Tests:**
- `results-groups.mjs` checks that the counts match the list, the body areas, and that the dot row is gone.
- All 37 evals pass, the 18-page crawl is clean, and the claims audit passes.
- Cache version 242.

## Run on 19 Nov (daily, 04:23 UTC)

**Merged and live since the last run (owner):**
- frontend #170, #171, #172 and #173 (homepage, dashboard twice, lab pages);
- backend #60 (chat reliability, lab testing stage 1);
- mobile #52.

**Outage still open: E-001.**
- Every chat request fails with `provider_auth_rejected`. The Anthropic key in Render is rejected.
- Only the owner can replace it.
- The nightly smoke recorded that failure and still passed, so nothing alerted.

**Done:** backend PR #61.
- The live smoke now fails, with the reason, when the helper is switched on but not answering.
- 4 new tests; the full suite passes (279).

**Read-only checks today:** all mains green.
- frontend accuracy 100% on 68 reports;
- 34 safety cases pass;
- backend 275 tests pass;
- mobile CI check passes.

## Run on 18 Nov (daily, 04:23 UTC)

**Open PRs:** all green.
- frontend #170 is green and mergeable;
- backend #60 is green;
- mobile #52 is green.

**Done (frontend, on #170's branch):**
- **Results screen buttons:** they now match the homepage. Primary buttons are terracotta; secondary buttons have a terracotta outline with 10 px corners. This was changed in `site.css`'s own rules, not as an extra override layer.
- **Shared terracotta:** the homepage now takes its terracotta from the app's `--fh-accent`, so the site and the app use exactly one value.
- **Report summary:** it is a card in the homepage panel style.
- **Bug fixed:** the numbers on "Questions for your doctor" were clipped at the left edge. The list indent is now 2.4em.

**Tests:**
- `design-quality.mjs` checks the indent and the button colour at 1440, 390 and 320 px.
- All 37 evals pass, including axe colour contrast, and the 18-page crawl is clean.
- No medical wording, labels or thresholds changed.

## Run on 17 Nov (daily, 04:23 UTC)

- **Open PRs:** frontend #164 is green and mergeable, with no review comments.
- **Task (UX and a cache bug):** the legal pages, the last pages still in the old style. The commit is added to #164, which shares the branch.
  - The pages loaded `styles.css` at cache version 20, many releases old, so they could show stale styles (E-005 in `docs/application-error-remediation.md`).
  - They now use `share.css` at the current version, with the site's fonts and the info pages' header.
  - Wording unchanged: a script checked each page's visible text, word for word.
- **Next:** wait for the owner on E-001 (the Anthropic API key in Render), on merging #164, and on whether doctors should see the score on the shared summary. Then E-004 (the mobile web preview, after mobile #52).

## Run on 16 Nov (daily, 04:23 UTC)

- **Open PRs:** frontend #163 (the opened report) is green and mergeable, with no comments.
- **Task (UX):** DocBridge's clinician workspace, in the same style. The commit is added to #163, which shares the branch. CSS only:
  - the six stats are on one ruled row (the orphaned sixth tile is fixed);
  - pricing is set as ruled columns;
  - notices have a left rule;
  - blocks are ruled;
  - the teal file picker is gone.
- **Next:** the printed doctor brief and the patient share page (`share.css`), then the info pages (about, FAQ, safety, support).

## 16 Nov (owner: "next")

- **Merged since the last run:** #162 (the app screens). Post-merge Frontend CI and the Live Browser Check are green.
- **Task:** the opened report in the homepage's style (CSS only).
  - Ruled parts replace the boxes.
  - Results are ruled rows.
  - Fixed: the step numbers were drawn twice, and one was cut off at the page edge.
- **Next:**
  - DocBridge's clinician workspace;
  - then the doctor brief print page, and the patient share page (`share.css`).

## Run on 15 Nov (daily, 04:23 UTC)

- **Open PRs:** none of ours. #161 was merged on 15 Nov at 01:24, and its post-merge Frontend CI and Live Browser Check are green. Mobile #52 is unchanged.
- **Task (UX):** brought the app screens (Upload, History, Record, Account) into the homepage's style. This is CSS only:
  - ruled sections instead of rounded panels with shadows;
  - 6 px corners;
  - small cards as ruled columns;
  - notes with a left rule;
  - "+ Add" as a link;
  - tabs with an underline;
  - the doubled header line removed.

  Before/after screenshots are in `docs/human-quality-review/`.
- **Next task:**
  - The opened report itself: the results cards and the doctor brief. It is the screen people spend the most time on, and it was last restyled in pass 3.
  - Then DocBridge's clinician workspace.

## Run on 14 Nov (daily, 04:23 UTC)

- **Open PRs:** frontend #161 ("Welcome back" summary rebuild) is green and mergeable, with no comments. Mobile #52 is unchanged. Since the last run, #158 and #159 (the homepage rebuild) were merged and are live; post-merge CI and the Live Browser Check were green.
- **Task:** two leftover audit items. Both fixes are added to #161, because it shares the branch.
  - The empty lab tracker on History said "nothing saved" twice. It now says it once.
  - The empty Record timeline pointed to a "sample 20-year history" button hidden in a closed section. It now has its own visible button.
  - `history-empty.mjs` has new checks for both. They failed on the old page (2 failures) and pass now.
- **Next task:** restyle the app screens (Upload, History, Record, Account) in the homepage's language: ruled sections instead of rounded panels and cards, and the same buttons. Most panels still use the older card style.

## Run on 13 Nov (daily, 04:23 UTC)

- **Open PRs:** frontend #158 is green and mergeable with no review comments. Mobile #52 is unchanged. Backend #58 was merged and is live (deploy `b9b5f3c`). The backend branch was fast-forwarded to main.
- **Task (privacy):** I checked the "stored encrypted" claim against the live backend code.
  - Only the listed health columns are app-encrypted. Dates, risk level and reminder times, days and time zone are plain on purpose.
  - The Your data card now says exactly that.
  - A new claims-audit rule, `blanket-encryption`, fails on the old sentence and passes on the new one.
  - The privacy policy has the same overstatement for reminder times. It goes to counsel, because legal pages wait for counsel; the proposed text is in the review doc.
  - The production backfill is not recorded as run; that is an owner action.
- **Also this session (13 Nov):**
  - The audit and craft pass. Tracker: `docs/human-quality-product-review.md`.
  - The help bot's clinician-style prompt (backend #58, merged).
- **Next task:** the remaining audit items:
  - History's duplicate empty-state lines.
  - The hidden "sample 20-year history" reference on Record.
  - The DocBridge video's first frame.

  After that, the homepage shortening, once the owner agrees.

## Run on 12 Nov (daily, 04:23 UTC)
- **Open PRs:** frontend #156, backend #56 and mobile #52 are green, with no conflicts and no review comments.
- **Nightly accessibility scan, failed on 11 Nov:**
  - **Cause:** the runner could not resolve the Ubuntu package mirror while installing the browser's font packages (`Temporary failure resolving 'azure.archive.ubuntu.com'`, for about 10 minutes). The scan step never ran.
  - **The site was not at fault:** the same commit on main passed the night before and has passed every local run.
  - **Fix (in #156):** the scheduled browser installs (accessibility scan, live browser check, Audio QA) now retry up to 3 times, 30 seconds apart, and their time limits were raised to fit. The loop was checked under `bash -e`: it succeeds on attempt 1, 2 or 3 and fails after three failures.
  - Frontend CI is unchanged, because a person sees and re-runs it.
- **Since 11 Nov (in #156):**
  - phone header shows the brand only; tablet margins are wider
  - the DocBridge clinician workspace, the patient page and the info pages are in the new design
  - the homepage doctor demo video was re-recorded with `scripts/record-docbridge-demo.mjs`
- **Unblocked work left:** none that doesn't need the owner. Waiting on merges of #52, #56 and #156, and on the owner items above.

## Run on 11 Nov (daily, 04:23 UTC)
- **Open PRs:** frontend #156, mobile #52 and backend #56 are all green with no merge conflicts and no review comments.
- **Next task 2, price conversion:** checked; there is no bug at today's prices. A guard test was added to backend #56. Backend tests: 237 passed, and ruff and readiness pass.
- **Since the 9 Nov run (in #156):** the Function-style homepage rebuild, and a styling-only pass on every reachable app screen:
  - Results, Upload, the original-report evidence and the doctor brief
  - History, Record, Reminders, DocBridge and the signed-in Account view

  Values, wording, prices and clinical rules are unchanged; the evals check this. The write-up is `docs/function-style-complete-redesign.md`. The hidden legacy tools (meal planner and others) were audited and left alone.
- **Read-only checks** on 10 to 11 Nov: all green every 6 hours. The nightly accessibility scan ran on 9 Nov and passed.
- **Unblocked work left:** none that doesn't need the owner. The next code tasks wait on merges (#52 for mobile provider sign-in, #56 for staff two-step sign-in) or on owner assets (official provider button artwork).

## Run on 9 Nov (daily, 04:23 UTC)

- Main was green after #147 (cache 211, fixing the #145/#146 collision) and the later #148 to #150. Backend #56 and mobile #52 unchanged and green.
- Built the accessibility scan (task 6). Before: 6 serious findings (the help button, on every desktop app screen). After: 0 serious or critical, 0 moderate or minor, across 42 screen and size combinations.
- **Next task:** checkout price conversion with `Decimal` (backend; billing, so the owner approves before merging). Then mobile sign-in.

## Run on 8 Nov (daily, 04:23 UTC)

- Open PRs checked first: backend #56 and mobile #52 are green with no review comments; nothing to fix. The frontend branch had no unmerged work after #143, so it was restarted from main.
- Built the staff two-step sign-in notice (task 5b). Before: the eval's "notice shows" check fails on main. After: all 14 checks pass.
- Verified locally on this branch: smoke, claims audit, cache version (210), CSP meta and csp-check (with and without headers), run-eval (68 reports, 200 tests, 100% values and flags), safety cases (34), stress seeds 101 and 202, speech cases, and every eval in Frontend CI.
- **Next task:** nightly axe accessibility scan in CI (task 6). After that: checkout price conversion with `Decimal` (billing, needs the owner's go-ahead before merging) and mobile sign-in.

## Found and fixed on 3 Nov

- **"Your data" (PR #140) showed on every screen, not only under Account.** The view system shows a panel only when it is registered with its screen, and it wasn't registered. Your data and Care team are now registered with Account, and links straight to them open Account. The `your-data` eval now checks Home, Upload and History.
- **Name clash:** an old, hidden "care team contacts" panel still uses `care-team-*` ids. The new screen uses `clinician-access-*`.
- **Upload test race on CI:** the photo was read before Cancel landed. The test now holds the reader back for 4 s.
- **Main red after #134** (cache version collision with #138). PR #140 carries the 207 bump that fixes it.

## Automation now in place

- The scheduled task **"FollowThrough Health daily development"** runs every day at 04:23 UTC in this session. It keeps the open PRs healthy, then works this list. It never merges, deploys or changes production.

## Run on 22 Nov (daily, 04:23 UTC)

**Open PRs:** none of ours. Backend #62 and #63, mobile #54, #55 and #56, and frontend #175, #176 and #177 were merged on 20 Nov. Read-only checks on every main are green. The nightly live backend smoke is red on purpose: the Anthropic key is still rejected (E-001), and the startup log still warns that `CAREWISE_JWT_SECRET` is shorter than 32 bytes.

**Done (owner priority 2, results):** "All tests on your report" now reads as one list on phones. This is a frontend PR from this branch.
- **Before:** at 760px and below, the column headers are hidden. Each test stacked its name, description, value, range and label on separate lines, about 150px per test at 390px. The range showed as a bare "0-99" with nothing saying what it was.
- **After:** each test is one row. The name and what it measures sit on the left, with the label ("High", "In range") on the right. The exact value and the range, named "Lab range" (Spanish: "Rango del laboratorio", the existing header text), sit on the line below. The panel is about 12% shorter.
- **Unchanged:** the text, values, ranges and labels are the same strings. Desktop and tablet are unchanged, and no medical wording or rule was changed.

**Tests:**
- `report-journey.mjs` has 2 new checks at 390 and 320 px: the label is beside the name with the value and range below, and the range is named. Both fail on the old layout and pass now.
- All 38 evals pass, including accuracy (68 reports, 100%), the 34 safety cases and axe.
- The cache version is 245.

**Owner (unchanged):**
- Replace `ANTHROPIC_API_KEY` and `CAREWISE_JWT_SECRET` in Render.
- Decide whether `carewise-api` should leave Render's free plan. It sleeps when idle, so the first visitor after a quiet spell waits about a minute.
- Approve the database network lockdown and the encryption backfill.

**Next task:** owner priority 5 (mobile): apply the website's design tokens (colours, type and spacing) in the Expo app.

## Run on 23 Nov (daily, 04:23 UTC)

**Open PRs:** frontend #179 is green and waits for the owner. Backend #64 (funnel counts, founder metrics, plan copy) was merged on 22 Nov. Read-only checks on every main are green. E-001 (the Anthropic key) and the short `CAREWISE_JWT_SECRET` are still open.

**Done (roadmap B4, engineering part, patient safety):**
- **The gap:** the clinician validation pack was frozen at rules `.2` and copied at `.5`. The site runs `.8`, and the script that built the pack was never committed.
- **New exporter:** `scripts/clinical/export-validation-cases.mjs` runs the same 160 synthetic cases through the live rules in a browser. It writes the reviewer CSV and a change list against an earlier pack. It reproduces the `.5` pack field for field, which shows it matches the original.
- **Result:**
  - Rules `.8` give **identical output to `.5` on all 160 cases**.
  - Against the `.2` pack, 97 cases changed wording or result labels. **No urgency level changed.**
  - New pack: `docs/clinical-validation-2026-10-20.8/`, with `changes-since-2026-10-20.2.md` and `changes-since-2026-10-20.5.md`.
- **CI guard:** `scripts/eval/validation-pack-current.mjs` fails if the live rules version has no pack, or if its output differs from the pack. I checked that a version bump without a pack fails.
- **Still open:** a named clinician's review (owner). No rule or wording was changed.

**Next task:** B5. Each result card gets an explicit "check this value against your report" step, and a mismatch is counted in aggregate.

## Run on 24 Nov (daily, 04:24 UTC)

**Open PRs:** none before this run. Frontend #179 (turnaround: docs, funnel, founder page, `.8` pack) was merged on 23 Nov. Read-only checks on every main are green. The live backend smoke ran 4 hours late on 23 Nov and failed on `provider_auth_rejected`. The Anthropic key (E-001) is still rejected, now for 3 days.

**Done (roadmap B5, the "verify" step of the core workflow):**
- **The question:** every result card asks "Does this match your report? Yes / No".
  - **Yes:** confirms the check.
  - **No:** explains the fix and offers "Show me the line", which selects that exact line in the report text. Nothing is changed for the person.
- **Counting:** each answer sends one anonymous count, once per card and answer: `value_confirmed` or `value_mismatch`. The backend PR accepts both names, and the founder page shows "match / do not". No value, test name or text is sent.
- **Other details:**
  - Spanish wording is included.
  - The question is hidden when printing.
  - No medical wording, rule or value changed.

**Tests:** new `scripts/eval/value-check.mjs`, also in CI: 25 checks at 1280 and 320 px plus Spanish. `usage-events.mjs` covers the new names. Full suite below.

**Next task:** B7 (move "Lab testing" and "For clinics" out of the top navigation) needs the owner's yes first. Until then, the next engineering task is the history comparison checks from the owner's priority 2: "identify when comparisons are not valid", for different units or ranges.

## Run on 25 Nov (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are both green and waiting for the owner. Read-only checks on every main are green. The live smoke failed again on 24 Nov (`provider_auth_rejected`, day 4).

**Fixed (patient safety, the owner's priority 2: "identify when comparisons are not valid"):**
- **Bug 1, wrong verdict:** "What changed since your last report" compared numbers without checking units. A synthetic glucose of 126 mg/dL followed by 7.2 mmol/L was shown as "improving". 7.2 mmol/L is about 130 mg/dL, so the value had risen.
- **Bug 2, wrong unit:** the line printed only the new unit ("126 → 7.2 mmol/L"), so the old value looked like 126 mmol/L.
- **The fix:**
  - Units are compared as printed, ignoring case and spaces. Nothing is converted.
  - When units differ, the row says "different units, so the numbers are not compared", and the count line adds "N not compared".
  - Each value keeps its own unit: "126 mg/dL → 7.2 mmol/L".
  - "Back in range" and "now outside" still show across units, because each uses its own report's lab range.
  - A missing unit on one side is not assumed to match.
- **Unchanged:** no rule, threshold or urgency. The History trend chart already refused to draw mixed units. The mobile app has no comparison.
- **Tests:** new `scripts/eval/compare-units.mjs`, in CI. It checks the function directly and then two real reports explained in sequence. 6 of its checks fail on the old code.

**Next task:** B7 still waits for the owner's yes. Engineering next: "Compare the same laboratory test over time" in History should also flag a change of lab range between reports (owner priority 2).

## Run on 26 Nov (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are both green and still waiting for the owner, with no review comments. Every main is unchanged and green.

**Done (owner priority 2, "see dates, units and reference ranges; identify when comparisons are not valid"):**
- **Gap:** History → "Results over time" showed each report's lab range on its own row. When two labs printed different ranges for the same test, nothing said so, and the chart could suggest the values sat on one scale.
- **Fix:** the trend card now says: "These reports printed different lab ranges. Compare each result with the range on its own row."
  - The note appears only on the test whose ranges differ.
  - Values and ranges are shown unchanged.
- **Tests:** `history-trends.mjs` has 2 new checks at desktop and phone sizes. They fail on the old code.

**Next task:** B7 still waits for the owner. Engineering next: check the doctor brief and the share packet for the same cross-unit or cross-range comparisons.


## Run on 27 Nov (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are green and still waiting for the owner, with no review comments. Every main is unchanged and green. The live backend smoke is still red only because the AI key is rejected (`provider_auth_rejected`, B1).

**Done (owner priority 2, continued from 26 Nov): what goes to the doctor now keeps each report's unit.**
- **Gap:** "What changed" was fixed on screen on 25 Nov, but four other places still printed "126 → 7.2 mmol/L", giving the earlier mg/dL value the newer report's unit:
  - the printable doctor summary;
  - the share-packet PDF;
  - the "Share with my doctor" link (the snapshot did not carry the earlier unit);
  - the clinic visit summary (backend `/clinics/{id}/patients/{ref}/summary`).
  The label already said "different units, so the numbers are not compared"; only the numbers were wrong.
- **Fix:** one formatter (`changeValues`) shows "126 mg/dL → 7.2 mmol/L" when the units differ and "4.2 → 4.4 mmol/L" when they match. Nothing is converted or rounded. The share snapshot and the backend clinic summary now carry `before_unit`; older shared links without it still read as before.
- **Tests:** `compare-units.mjs` has 9 new checks covering the summary, the PDF, the snapshot, the shared-link viewer (including an old link) and the clinic view. 6 of them fail on the old code. Backend: `test_visit_summary_keeps_each_reports_unit` is new; 291 passed, ruff clean. Frontend: all 42 CI checks pass locally.
- **PRs:** frontend #181 (cache stays at 247); backend #65.

**Next task:** B7 still waits for the owner. Engineering next: the clinic visit summary (backend) lists a change whenever the value text differs, even when the units differ. Check whether its "status" wording ever implies a direction across units.

## Run on 28 Nov (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 were green before this run, with no review comments. Every main is unchanged and green. The live backend smoke is still red only because the AI key is rejected (`provider_auth_rejected`, B1), for the fourth day running.

**Done: the clinic visit summary no longer counts a change between two units as "changed".**
- **Gap:** the backend listed a change whenever the value text differed. As a result:
  - 162 mg/dL then 4.2 mmol/L LDL was counted in the agenda's "N changed since last time", although nothing was compared;
  - 5.5 mg/dL then 5.5 mmol/L was left out as "no change", because the numbers matched.
- **Fix:**
  - **Backend:** compares units as printed, ignoring case and spaces. A row is kept when either the units or the value differ, and is marked `units_differ`.
  - **Clinic view:** shows "different units, so the numbers are not compared" on that row, and leaves it out of the agenda count. When an older server sends no flag, the view also compares the units itself.
  - Nothing is converted; the status shown is still the latest lab's own.
- **Tests:**
  - Backend: a new `test_visit_summary_marks_different_units_even_when_the_numbers_match`; 292 passed, ruff and readiness clean. Three docbridge tests fail on the old code.
  - Frontend: a new `clinic-visit-units.mjs` (5 checks, in CI) drives the real clinic view with a simulated signed-in clinic and synthetic labs. 3 of its checks fail on the old code. All 43 CI checks pass locally.
- **PRs:** frontend #181 and backend #65, which should still be merged first.

**Next task:** B7 still waits for the owner. Engineering next: the patient packet page (`packet.html`, what a clinic's patient opens) shows values from one lab only. Check whether it repeats any comparison text from the clinic side.

## Run on 29 Nov (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are green and still waiting for the owner, with no review comments. Every main is unchanged and green. The live backend smoke has been red for five days, only because the AI key is rejected (`provider_auth_rejected`, B1).

**Done: the cross-unit audit is complete. No code change was needed today.** Every place that compares one lab with another was checked:
- The patient packet page (`packet.html` / `packet-view.js`) shows one lab's numbers only and makes no comparison.
- The mobile app lists saved lab values, each with its own unit and date, and computes no direction or change.
- The backend computes no direction (improving or worsening) anywhere. Its only comparison is the clinic visit summary, fixed on 28 Nov.
- Fixed in #181 and #65 (25–28 Nov): the on-screen "What changed", History trends (different ranges), the doctor summary, the PDF, the shared link and the clinic view.

**Next task:** every engineering item in the roadmap backlog is done or waits on the owner:
- B1, the AI key;
- B2, the sign-in key;
- B3, database lockdown, backfill and backups;
- B4, a clinician reviewer;
- B7, the navigation decision;
- B8, research materials;
- B11, the free plan;
- B12, device testing.

Until one of these moves, daily runs keep the PRs green and look for patient-safety defects in the core flow (upload → verify → understand → compare → doctor visit) using synthetic reports.

## Run on 30 Nov (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are green and still waiting for the owner. Every main is unchanged and green. The live backend smoke is still red only because of the AI key (B1), six days running.

**Probe of the core flow with 12 hard synthetic reports.** Every value, unit, range and flag was read correctly, including:
- `>60` and `<0.01` values;
- decimal commas;
- `HH` flags;
- two tests on one line;
- a "(previous 2.4)" note.

The urgent cases (glucose 45, platelets 12, potassium 6.8) all showed "Some results need prompt attention".

**Found (wording, so it needs owner approval; not changed):** the summary headline says "Several results need attention" whenever more than half the results are outside the range. So one result out of one, or one out of two, reads "Several results need attention". The body under it gives the correct count ("1 of your 1 lab results…"), and urgency is not affected.
- No case in the clinician pack hits this: all 15 "Several" cases have 3 or more results outside.
- **Proposed fix (owner approval needed, because it is patient-facing wording):** use "One result needs attention" (Spanish: "Un resultado necesita atención") when exactly one result is outside, and leave every other headline as it is. This would change pack cases where one result of several is outside (today "A few results need attention"), so the pack would be regenerated for the clinician to review.

**Next task:** if the owner approves the wording, make the change, regenerate the pack and add an eval. Otherwise keep probing the core flow with synthetic reports.

## Run on 1 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 were green and clean, with no review comments. Every main is unchanged. The live backend smoke has been red for seven days, only because of the AI key (B1).

**Patient-safety fix: a line that was not read is no longer hidden behind "in range".**
- **Found (second probe, 12 hard synthetic reports):** FollowThrough Health only reads tests it knows. A line for any other test was dropped silently. "Hepatitis C Antibody Reactive (Nonreactive)" next to a normal potassium gave "Your lab results are within the lab's ranges … Nothing urgent stands out". An HIV or COVID line alone gave only "No results found".
- **Fix (a reading notice; no rule, threshold, urgency or existing wording changed):** when a line prints "Reactive", "Positive", "Detected" or "Abnormal" on a test it does not know, the page shows the line word for word above the summary. It says the line was not read, is not in the summary, and should be checked on the original report with a doctor. Spanish included.
  - Negatives are not listed: "Nonreactive", "Non-reactive", "Not detected", "No abnormal".
  - Tests it reads are not listed (CRP, urine dipstick).
  - Text is escaped.
- **Bug caught before pushing:** the first version tested the shared global name patterns, which moved their position and changed one pack case (H-37). The pack guard and both 5,000-report stress runs caught it. The detector now uses its own copies, and the pack is unchanged.
- **Tests:** new `unread-lines.mjs` (in CI, 19 checks, including no notice on any of the 160 pack reports). All 44 CI checks pass locally. Evidence: `docs/evidence/2026-12-01-unread-line-before.png` and `-after.png`.

**Owner decision (proposed, not done):** the summary headline still says "Your lab results are within the lab's ranges" above such a report, with the notice shown first. Proposal: when a notice is shown, do not use the all-clear headline. This changes summary logic, so it needs owner and clinician approval. The same applies to the doctor summary, PDF and shared link, which do not yet list unread lines.

**Next task:** if approved, the headline change, plus unread lines in the doctor summary, PDF and shared link. Otherwise more synthetic probes (qualitative results, multi-page formats).

## Run on 2 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no review comments. Every main is unchanged. GitHub skipped several scheduled jobs on 1 Dec (the live backend smoke and the live browser check), so the last smoke result is still 30 Nov: red, only because of the AI key (B1).

**Probe of 10 common printout layouts (synthetic).** All were read correctly:
- tab-separated columns with a flag column;
- a page break with a repeated header and a patient line;
- "(Ref: …) Flag: H";
- dotted leaders;
- bracketed ranges;
- duplicate lines;
- µmol/L creatinine;
- a full cholesterol panel;
- the ALT (SGPT) name.

Six of these were added to `report-edge-formats.mjs` (now 11 cases, already in CI) so they stay read correctly. This is a test-only change.

**Evidence for the pending owner decision on the headline count:** one slightly high result on its own (glucose 102, ALT 45) gets "Several results need attention". This is common, not an edge case.

**Next task:** waiting on the owner for the two summary-headline decisions (single-result count; no all-clear when a line was not read). Meanwhile, keep probing with synthetic reports: scanned-PDF text quirks and Spanish-language printouts.

## Run on 3 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged. The live smoke is red only because of the AI key (B1).

**Patient-safety fix (extends 1 Dec): result lines on tests FollowThrough Health does not know are listed.**
- **Found (probe of Spanish and scanned-PDF text):**
  - Spanish printouts are not read at all ("Glucosa", "Hemoglobina", "Potasio", "Plaquetas").
  - "Potasio 6,9 mmol/L 3,5-5,1 CRITICO" next to a normal TSH gave "Your lab results are within the lab's ranges … Nothing urgent stands out".
- **Fix:** the 1 Dec notice now also lists lines shaped like a lab result on a test it does not know: a name, a number, then a printed range or a high, low or critical word (English or Spanish). The line is quoted word for word above the summary. Dates, page numbers, IDs and phone numbers are not listed. No rule, threshold, urgency or existing wording changed; the pack is unchanged.
- **Tests:**
  - `unread-lines.mjs` has 13 new checks (32 in total).
  - No notice on any of the 160 pack reports, nor on the 10,000 stress-run reports (seeds 101 and 202 --hard). A control with a planted line hit 300 of 300.
  - All 44 CI checks pass locally.
  - Evidence: `docs/evidence/2026-12-03-spanish-critical-after.png`.

**More urgent now (owner):** under the notice, the summary still says "Nothing urgent stands out", directly below a line the lab marked CRITICO. Proposal: when any line was not read, drop the all-clear headline and the "Nothing urgent stands out" sentence. This needs owner and clinician approval, because it changes summary logic.

**Also found (not changed yet):** in OCR-style text, "Hemoglobin 1 3.5 g/dL" (a stray space inside the number) is read as 1 g/dL and called urgent. That is a false alarm, not false reassurance. Next: route a number followed by a lone digit group to the existing "check this number" step rather than reading it.

**Next task:** the split-number misread above. Then Spanish test names, if the owner wants Spanish printouts read rather than only flagged.

## Run on 4 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged.
- GitHub is still skipping scheduled jobs.
- The last live smoke (3 Dec, 08:21) failed with a connection timeout, likely a free-plan cold start. The production monitor at 11:28 showed the API healthy.

**Fix (from the 3 Dec probe): a number split by a stray space is asked about, not read wrongly.**
- **Before:** photo or PDF text "Hemoglobin 1 3.5 g/dL 12.0-15.5" (13.5 with a stray space) was read as 1 g/dL and called urgent.
- **Now:** when the value alone is far outside the printed range, but the value joined to the next digits is near it, the existing "Check this number" step asks: 1 or 13.5. The person's choice is used, and nothing is assumed. While unconfirmed, the existing rule still keeps a possibly critical value urgent.
- Ordinary and truly abnormal values are not asked about: glucose 98, platelets 12, hemoglobin 6.2, WBC 2, potassium 7.
- This applies only to text read from a photo or PDF, as the existing number check does. No rule, threshold or wording changed.
- **Tests:** new `ocr-split-number.mjs` (10 checks, in CI), which fails on the old code. All 45 CI checks pass locally, including both 5,000-report stress runs and the pack check.

**Next task:** the owner decisions are unchanged (two headlines, the AI key, the sign-in key, B7, an uptime monitor). Engineering next: Spanish test names, if the owner wants Spanish printouts read; otherwise more synthetic probes (PDF two-column text, units in brackets).

## Run on 5 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged. The live smoke on 4 Dec was red only because of the AI key (B1).

**Fix: an ordinal in a test's name is no longer read as the result.**
- **Found (probe of 10 printout layouts):** "TSH, 3rd gen 0.03 mIU/L 0.40-4.50 L" was read as TSH 3. It was labelled Low only because of the lab's own L flag, but the value shown was wrong and looked normal. TSH 0.03 is very low.
- **Fix:** ordinals such as "3rd", "2nd" and "4th" after a test name are blanked before the value is read, and every other position on the line is kept. TSH now reads 0.03, "Far below the lab's range". No rule, threshold or wording changed.
- **Also checked and correct:** units in brackets, a flag before a bracketed range, two tests side by side, LDL in mmol/L, an A1C with three printed ranges, and eGFR "(>=60)".
- **Tests:** `report-edge-formats.mjs` has 4 more cases (15 in total, already in CI). The ordinal case fails on the old code. All 45 CI checks pass locally, including the pack check and both stress runs.

**Next task:** owner decisions are unchanged. Engineering: keep probing (lines with two numbers before the range, "Result: N/A", "see note"), or Spanish test names if the owner wants Spanish printouts read.

## Run on 6 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged. The live smoke on 5 Dec was red only because of the AI key (B1).

**Fix: a timing note after a test name is no longer read as the result.**
- **Found (probe of 10 more formats):**
  - "Glucose 1 hour post 210 mg/dL <140" was read as glucose **1**. The real high value, 210, was lost, and a false urgent warning was shown.
  - "Sodium 2 hr 128" was read as sodium **2**.
- **Fix:** like the 5 Dec ordinal fix, timing notes after a test name ("2 hr", "1 hour", "30 min") are blanked before the value is read. A lone "H" is a flag, never a time, so "BUN 32 H" still reads 32. No rule, threshold or wording changed.
- **Also checked:** a previous value in brackets, "(repeat)", a trailing comment and "25-OH Total" all read correctly. "N/A", "see note", "PENDING" and "Hemolyzed, unable to report" read nothing, which is correct because there is no result to read.
- **Tests:** `report-edge-formats.mjs` has 2 more cases (17 in total, in CI). The timing case fails on the old code. All 45 CI checks pass locally.

**Next task:** owner decisions are unchanged. Engineering: when a known test is printed with no result ("Potassium N/A", "PENDING"), consider listing it in the not-read notice, so a report with a pending potassium does not read as complete. This is a reading notice, not a rule; check the pack and stress runs for noise first.

## Run on 7 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged. The live smoke on 6 Dec was red only because of the AI key (B1).

**Fix: a test printed with no result is listed instead of silently dropped.**
- **Before:** "Potassium PENDING mmol/L 3.5-5.1" next to a normal sodium read "Your lab results are within the lab's ranges", as if the report were complete.
- **Now:** a known test printed with a no-result word gets its own notice above the summary, which quotes the line: "One test on your report has no result … Ask the lab or your doctor when the result will be ready." Spanish is included.
  - No-result words: pending, N/A, not reported, unable to report, see note, cancelled, hemolyzed, insufficient, QNS, to follow.
  - The line is listed only when no number stands between the test name and that word. So "Potassium 4.1 … see note" and "LDL 130 … see comment" are not listed.
- **Not changed:** this is a reading notice. No rule, threshold, urgency or existing wording changed, and the pack is unchanged.
- **Tests:**
  - `unread-lines.mjs` has 11 new checks (43 in total).
  - No notice appears on any of the 160 pack reports or the 10,000 stress reports.
  - All 45 CI checks pass locally.

**Next task:** owner decisions are unchanged. Engineering: keep probing with synthetic reports (reference ranges split across lines, results in a separate column from names).

## Run on 8 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged. The live smoke on 7 Dec was red only because of the AI key (B1).

**Fix: a qualifier line between a test name and its value no longer loses the result.**
- **Found (probe of split layouts):** "Glucose" / "Fasting" / "245 mg/dL 70-99 H" on three lines was not read. With a normal sodium on the same report, the page said "Your lab results are within the lab's ranges … Nothing urgent stands out".
- **Fix:** the existing join of a wrapped name with the value on the next line now also handles one short qualifier line in between. It applies only when the first line names a test FollowThrough Health knows, so "Patient Name" / "Jane Example" / "01/02/1960" is not joined. No rule or wording changed.
- **Also probed:**
  - A range printed on the line after the value is not picked up, so the common general guide is used and labelled as such. The values are still correct; this is a known limitation, not fixed today.
  - Tables printed as separate columns (all names, then all results, then all ranges) read nothing and say "No results found". There is no false all-clear in that case.
- **Tests:** `report-edge-formats.mjs` has 1 more case (18 in total). It fails on the old code. All 45 CI checks pass locally.

**Next task:** owner decisions are unchanged. Engineering: pick up a range printed on the line after the value ("Reference: 3.5-5.1") so the lab's own range is used instead of the general guide.

## Run on 9 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged. The live smoke on 8 Dec was red only because of the AI key (B1).

**Fix: the lab's range printed on the line below the result is now used.**
- **Before:** "Potassium 6.4 mmol/L" then "Reference: 3.5-5.1", "Hemoglobin 9.1 g/dL" then "12.0-" then "15.5", and "Creatinine 2.1 mg/dL 0.6-" then "1.2 H" all used a common general guide instead of the lab's range.
- **Now:** the range line is joined to its result. This happens only when the result line names a known test, has a number and no range of its own, and the next lines hold nothing but a range. No rule or wording changed.

**Regression caught and fixed (introduced on this branch on 8 Dec; never on main or live):**
- The 8 Dec qualifier join treated the column heading "Result" as a qualifier, so a column layout ("Potassium" / "Result" / "140") read **potassium as 140** and showed a false urgent warning.
- Column headings (Result, Value, Units, Range, Flag, Reference and others) are now never qualifiers, and that layout reads nothing again.
- A new test case asserts that potassium is not read from it.

**Tests:** `report-edge-formats.mjs` has 2 more cases (20 in total) and a "must not be read" check. Both new cases fail on the previous branch code. All 45 CI checks pass locally.

**Next task:** owner decisions are unchanged. Engineering: keep probing synthetic layouts, especially any change that joins lines, against column-style tables.

## Run on 10 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged. The live smoke on 9 Dec was red only because of the AI key (B1).

**Fix: a known test printed with its range before the result is listed instead of silently dropped.**
- **Found (probe of 18 synthetic layouts):** "Potassium 3.5-5.1 mmol/L 6.4 H" was not read. With a normal sodium on the same report, the page said "Your lab results are within the lab's ranges … Nothing urgent stands out". The same happened for "Potassium (3.5-5.1) 6.4 H" and "Potassium 3.5 - 5.1 6.4 mmol/L H".
- **Fix:** such a line gets its own notice above the summary, quoted word for word: "The result on one line could not be read … ask your doctor what it means" (Spanish included). Nothing is guessed: the value is not read from it. A line is listed only when it names a known test, shows a printed range and another number after the name, and the usual reader reads nothing from it. No rule, threshold, urgency or existing wording changed; the pack is unchanged.
- **Still open (owner decision, unchanged):** the summary headline still says "within the lab's ranges" when a line was not read.
- **Other layouts probed and read correctly:** two tests side by side, current then previous columns, decimal commas, ">500", "(H)" and "[range]", dot leaders, tabs, "x10^3/uL", "(ref 3.5 - 5.1)", collection dates after the range, repeats.
- **Tests:** `unread-lines.mjs` has 14 new checks (57 in total); they fail on the previous code. No notice on any of the 160 pack reports or the 10,000 stress reports; a planted line is caught (control). All 45 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-10-range-first-before.png` and `-after.png`.

**Next task:** owner decisions are unchanged. Engineering: a known test with a blank result ("Potassium   mmol/L 3.5-5.1") is still dropped silently; list it the same way, checked against column-style tables.

## Run on 11 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments. Mains are unchanged. The live smoke on 10 Dec (23:36) was red only because of the AI key (B1).

**Fix: a known test printed with a range but no result that is read is listed instead of silently dropped.**
- **Before:** "Potassium mmol/L 3.5-5.1" (blank result), and "Potassium mmol/L 3.5-5.1" followed by "6.4 H" on the next line, both dropped potassium. With a normal sodium the page said "Your lab results are within the lab's ranges … Nothing urgent stands out".
- **Now:** the line is quoted in the 10 Dec notice "The result on one line could not be read" (English and Spanish). It is listed only when that test was not read anywhere else on the report (so a separate reference-range section is not listed), and not when the line has a no-result word (those have their own notice). Nothing is guessed; no rule, threshold, urgency or wording changed; the pack is unchanged.
- **Test changed on purpose:** the 10 Dec check that "Potassium mmol/L 3.5-5.1" alone is not listed was that day's scope; it is now a "listed" case.
- **Tests:** `unread-lines.mjs` has 8 new checks (65 in total); the 4 "listed" ones fail on the 10 Dec code. No notice on any of the 160 pack reports or the 10,000 stress reports; a planted line is caught (control). All 45 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-11-blank-result-before.png` and `-after.png`.

**Next task:** owner decisions are unchanged. Engineering: probe a result on the line after "name, unit, range" to see if it can be read safely (today it is listed, not read); keep checking column-style tables.

## Run on 12 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. The live smoke on 11 Dec (23:57) was red only because of the AI key (B1).

**Fix: a result line whose test name is one letter ("K 6.4 mmol/L 3.5-5.1") is listed instead of silently dropped.**
- **Found (probe of 18 short-name and flag layouts):** "K 6.4 mmol/L 3.5-5.1" (potassium at a level labs often treat as urgent) was neither read nor listed. With a normal sodium the page said "Your lab results are within the lab's ranges … Nothing urgent stands out". "K+", "Cr" and "Glu" were already listed; only one-letter names were missed.
- **Fix:** the unknown-test notice ("One line on your report was not read") now also accepts a one-letter name. "K" is not read as potassium: one letter is not enough to be sure which test it is. No rule, threshold, urgency or wording changed; the pack is unchanged.
- **Also probed and read correctly:** Hgb, Plt, "↑", "3.5 to 5.1", upper case, mEq/L, "A" flag, "(range) HIGH", troponin "<0.04", INR, calcium, magnesium, "Sodium (Na)".
- **Decided not to do (from the 11 Dec next task):** reading a result printed on the line after "name, unit, range". In column-style tables a value-only line can belong to a different test, so joining it could put a wrong value on a test. It stays listed in the "could not be read" notice, which is safe.
- **Tests:** `unread-lines.mjs` has 8 new checks (73 in total); 2 fail on the previous code. No notice on any of the 160 pack reports or the 10,000 stress reports; a planted line is caught (control). All 45 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-12-one-letter-name-before.png` and `-after.png`.

**Next task:** owner decisions are unchanged (above all the headline that still says "within the lab's ranges" when a line was not read). Engineering: probe photo/OCR text of the same layouts (spacing and misread letters), since most real reports arrive as photos.

## Run on 13 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. The live smoke on 12 Dec (22:46) was red only because of the AI key (B1).

**Fix (photo text): a letter misread for a digit is never read as a value or range.**
- **Found (probe of 19 photo-style layouts, through the same number check and reader the page uses):**
  - "Glucose 45O mg/dL 70-99" (letter O for zero) was read as **45, low and urgent**; the report says 450, high.
  - "Creatinine 3.2 mg/dL O.6-1.2" took the range as 6-1.2 and said 3.2 was **far below** it; it is far above.
  - "Hemoglobin 6.9 g/dL l2.0-15.5" (letter l for one) took the range as 2.0-15.5 and labelled 6.9 **"In range"**.
  - "Potassium 6. 4" was read as 6; "3.5-5.l" gave a range of 3.5-5; "P0tassium" (zero for o) was dropped and the page said everything was in range.
- **Fix:** such lines are not read. They are quoted in the 10 Dec "could not be read" notice ("P0tassium" in the unknown-line notice). Ordinary units and words ("mmol", "IU", "mL/min/1.73m2", "x10^3/uL") are not affected. Read rate on the 10,000 stress reports is unchanged (100%). No rule, threshold, urgency or wording changed; the pack is unchanged.
- **Read correctly already:** "mmo1/L", long dashes, "|" table borders, decimal commas, glued units and flags, dot leaders, "35-51" (asked about by the existing photo check).
- **Note:** the quoted line uses a code font in which a capital O looks much like a zero; the text itself is exactly as printed.
- **Tests:** `unread-lines.mjs` has 18 new checks (91 in total); 11 fail on the previous code, including that 7 ordinary lines are still read. No notice on the 160 pack reports or the 10,000 stress reports; a planted line is caught (control). All 45 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-13-photo-misread-before.png` (glucose shown as 45, low) and `-after.png`.

**Next task:** owner decisions are unchanged. Engineering: show the quoted line in a font where O and 0 look different, and keep probing photo text (split names like "Potas sium" are listed as unknown, not read).

## Run on 14 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. The live smoke on 13 Dec (22:21) was red only because of the AI key (B1).

**Fix: a letter misread for a digit is highlighted in the quoted line.**
- **Problem (from 13 Dec):** the quoted line uses the device's default monospace font, where a capital O and a zero often look the same, so "Glucose 45O" appeared as "Glucose 450" and the person could not see why it was not read. Changing the font would not fix this on every device.
- **Fix:** the suspicious characters ("45**O**", "**O**.6", "**l**2.0", "P**0**tassium") are highlighted and underlined, and one sentence is added only when a highlight is shown: "Highlighted letters may be numbers misread from a photo." (Spanish included). The text itself is unchanged and still escaped. No rule, threshold, urgency or existing wording changed; the pack is unchanged.
- **Tests:** `unread-lines.mjs` has 5 new checks (96 in total): highlights, exact text, the note only when needed, and escaping. All 45 CI checks pass locally, including the accessibility scan.
- **Evidence:** `docs/evidence/2026-12-14-misread-highlight-before.png` and `-after.png`.

**Next task:** owner decisions are unchanged. Engineering: keep probing photo text (split names like "Potas sium" are listed as unknown, not read; a name split across two OCR lines).

## Run on 15 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. The live smoke on 13 Dec (22:21) was red only because of the AI key (B1). GitHub's scheduled live checks are enabled but had not run for 17–26 hours at 00:38 today.

**Fixes (photo text, probe of 15 split-name and split-number layouts):**
1. **"Glucose 4 50 mg/dL 70-99"** (450 split by a stray space) was read as **4, low and urgent**; the report says 450, high. The 4 Dec split-number question only fired when the joined number was near the printed range. It now also fires when the number alone is outside what is physically possible and the joined one is not, so the photo flow asks "Check this number: 4 or 450?". Nothing is assumed.
2. **"Potassium 6 . 4"** was read as 6. It is now not read and is quoted in the "could not be read" notice (like "6. 4" since 13 Dec).
3. **Found while checking (on this branch since 4 Dec, never on main or live):** while an urgent number waited for "Check this number", the "Contact your doctor today" step said "needs prompt attention: **blood pressure**", which was not on the report. It now names the test being checked (e.g. hemoglobin, glucose). A real blood pressure still says blood pressure.
- **Tried and dropped:** refusing to read every number split by a space. It broke LabCorp layouts that print the current result, the previous result and its date ("Sed Rate 1 1 03/2026"), changed one clinical-pack case and dropped the hard stress read rate to 99.54%, so it was reverted before commit.
- **Still open:** "Glucose 45 0" (45 is possible, so it is read as 45 and not asked); a test name followed by a blank line and then its result is dropped silently. Names split across lines or by spaces ("Potas-" / "sium", "Gluc ose") are listed as unknown, never read wrongly.
- No rule, threshold, urgency or existing wording changed; the pack is unchanged; stress read rate 100% on both sets.
- **Tests:** `ocr-split-number.mjs` +3 checks, `unread-lines.mjs` +2 (98 in total). The new ones fail on the previous code. All 45 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-15-split-number-before.png` (glucose shown as 4 with no question) and `-after.png` ("Check this number").

**Next task:** owner decisions are unchanged. Engineering: list a known test name followed by a blank line and a result line; look at "45 0"-style splits against LabCorp layouts.

## Run on 16 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. The live smoke on 15 Dec (02:52) was red only because of the AI key (B1). GitHub's live checks then did not run for about 20–22 hours (00:38 today).

**Fix: a known test's name, a blank line, then its result was dropped silently.**
- **Before:** "Potassium" / (blank) / "6.4 mmol/L 3.5-5.1" read nothing for potassium; with a normal sodium the page said "within the lab's ranges … Nothing urgent stands out". The same happened with a short label in between ("Glucose" / blank / "Fasting" / "245 mg/dL 70-99"), and when an earlier, normal potassium had been read (the second, different potassium vanished).
- **Now:** the lines are quoted in the "could not be read" notice. Nothing is read from them. A repeat with the same value as one already read is not listed. Column-style tables (names, then results, then ranges) are not listed, and a line after the name with no leading result is not listed.
- No rule, threshold, urgency or wording changed; the pack is unchanged; stress read rate 100% on both sets.
- **Tests:** `unread-lines.mjs` has 7 new checks (105 in total); the 3 "listed" ones fail on the previous code. No notice on the 160 pack reports or the 10,000 stress reports; a planted case is caught (control). All 45 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-16-blank-line-before.png` and `-after.png`.

**Next task:** owner decisions are unchanged (the headline still says "within the lab's ranges" when a line was not read, as the screenshot shows). Engineering: "Glucose 45 0"-style splits where both parts are possible; keep checking every change against LabCorp and column layouts.

## Run on 17 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. The live smoke on 16 Dec (17:37) was red only because of the AI key (B1); the production monitor passed at 21:41.

**Fix (photo text): "Glucose 45 0 mg/dL 70-99" is asked about instead of read as 45.**
- **Before:** a photo that split 450 as "45 0" was read as 45 (low and urgent); the report says 450 (high). The split-number question did not fire because 45 alone looks close to the range.
- **Now:** a single trailing digit that sits right before the unit (or at the end of the line) triggers "Check this number: 45 or 450?" when 450 is physically possible. Nothing is assumed.
- **Cumulative layouts are safe:** an earlier result followed by its date ("ESR 12 9 03/2026 mm/hr", "Glucose 98 95 01/2026") is not asked about, nor is a join that is impossible ("Hemoglobin 9 8" → 98).
- **Noise:** the photo questions raised on the 160 pack reports are identical before and after (58, all from older checks). Stress read rate 100% on both sets; the pack is unchanged. No rule, threshold, urgency or wording changed.
- **Tests:** `ocr-split-number.mjs` +2 checks; the "asks" one fails on the previous code. All 45 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-17-lone-digit-before.png` (glucose shown as 45, no question) and `-after.png` ("Check this number").

**Next task:** owner decisions are unchanged. Engineering: the existing photo checks raise 58 questions on the 160 pack reports (for example "Sodium 140 or 40?"); look at whether any are needless, without removing a question that guards a real misread.

## Run on 18 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. The live smoke on 17 Dec (13:50) was red only because of the AI key (B1).

**Found (owner decision, no code change): medicine reminders can be silently skipped.**
- The backend's reminder job (`scheduled-jobs.yml`, meant to run every 5 minutes) only creates reminders whose time fell in the last 15 minutes (`DUE_WINDOW`, `app/api/routes/reminders.py`). GitHub runs it every 3–6 hours, so most reminder times would fall between runs and never be sent, with no call and no missed-dose alert.
- **Impact today:** none seen. The hourly reminder-health check reports `skipped_times: 0` and `missed_last_24h: 0`, most likely because no one has an active reminder yet. It will turn red once reminders are used.
- **Not changed:** widening the window would call people hours late to take a medicine, a clinical and product decision. **Owner:** run the job from something punctual (a Render cron job, paid, or an outside scheduler calling the same endpoint every 5 minutes).

**Fix (photo text): header lines no longer turn normal results into questions.**
- **Before:** a photo report with two header lines like "DOB: 01/02/1960" and "Collected: 2026-10-01" made every result starting with 1 a "Check this number" question ("Sodium 140 or 40?", "Chloride 103 or 03?"). The summary then said "0 of your 2 lab results are outside the lab's ranges, not counting 2 numbers still to confirm".
- **Now:** the lost-colon check ("Haemoglobin : 9.6" read as "Haemoglobin 19.6") only switches on when result lines themselves are printed with colons. On the 160 pack reports, photo questions drop from 58 to 24; the remaining 24 come from the decimal-point checks and were left alone.
- No rule, threshold, urgency or wording changed; the pack is unchanged.
- **Tests:** `ocr-split-number.mjs` +2 checks: results-with-colons still asks 19.6 or 9.6 (passes before and after), and headers alone do not (fails on the previous code). All 45 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-18-header-colons-before.png` (sodium and chloride marked "Check this number") and `-after.png`.

**Next task:** owner decisions above. Engineering: look at the 24 remaining pack questions (for example Free T4 "4 or 0.4?") one by one; keep any that guard a real misread.

## Run on 19 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged.

**Outage (18 Dec, not a code fault):** the live API answered 503 to every call from about 18:51 to 23:32 UTC. Render's logs show no server running in that window; a fresh server started at 23:32 when the reminder job called it. The production monitor opened alert issue #185 (still open; the owner can close it). Since then the free-plan server restarts roughly every one to two hours (00:42, 02:34, 03:34), and at 02:04 Render's front end answered 429 with a "Just a moment..." browser-check page instead of passing the monitor's call to the app. The 429 on the reminder job on 17 Dec looks like the same thing. **Owner:** the Render plan decision (a paid instance stays running).

**Fix: the production monitor no longer pastes a raw web page into the alert issue.**
- **Before:** the alert read "`/ready -> <!DOCTYPE html><html lang="en-US"><head><title>Just a moment...`" (300 characters of HTML).
- **Now:** it reports the status code and the API's own JSON when there is JSON; otherwise "429 (not the API's reply: a web page from in front of it, a browser check)" or "(no reply)", plus one line saying a 429/502/503/504 before the app usually means the free-plan server was asleep, restarting or held back by Render. What counts as a failure is unchanged.
- **Tests:** the new shell lines were run on three sample replies (API JSON, the browser-check page, no reply) with the same pass/fail as before; the workflow file parses; all 45 CI checks pass locally.

**Next task:** owner decisions (Render plan, reminder scheduling, AI key). Engineering: the 24 remaining pack photo questions, one by one.

## Run on 20 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. Render again held back outside calls with 429 and a "Just a moment..." page around 21:45–22:04 UTC on 19 Dec (alert #186); the reminder job got through at 00:08.

**Fix: a busy or waking server is named, not blamed on the visitor's connection.**
- **Before:** when the API's host answered 429/502/503/504 (as on 17–19 Dec), people were told "Saving the report failed. Check your connection and try again.", "We couldn't send the reset email. Check your connection…", or "Report analysis failed. Check backend status." (a patient cannot check that).
- **Now:** in those cases they see "FollowThrough Health's server is busy or waking up. Please try again in a minute.", plus "Your report was not saved yet." or "Your account has not been deleted yet." where that matters. Other errors (401, 404, 500, no connection) keep their existing messages, except that "Check backend status" now reads "Please try again in a minute."
- Covers saving a report, report analysis, password reset, email confirmation and account deletion. No medical wording, rule or threshold changed.
- **Tests:** new `scripts/eval/server-busy.mjs` (in CI): the detection (429/502/503/504 yes; 500, 401, no connection no), and an end-to-end password reset with the API stubbed in the browser to answer 503 with an HTML page (busy message) and 500 (existing message). It fails on the previous code. All 46 CI checks pass locally.

**Next task:** owner decisions (Render plan, AI key, reminder scheduling). Engineering: the 24 remaining pack photo questions, one by one.

## Run on 21 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. Render again answered 429 to the reminder job and keep-warm ping around 19:42 UTC on 20 Dec; both got through later.

**Fix (photo text): the number check no longer rewrites or asks about the wrong test.** Going through the 24 photo questions left on the 160 pack reports showed real bugs:
- **Two tests on one line changed the second test's value.** "Hematocrit 25.7 % L 37.5-51.0  Urate 319 umol/L 200-430" became urate **31.9** (shown far below its range, "Some results are well outside the lab's range"), and a question read "Hematocrit: 319 or undefined". The same happened to alkaline phosphatase 105 → 10.5, neutrophils 49 → 4.9, MCV 81 → 8.1 and triglycerides 125 → 12.5. Now the first pass reads and fixes only the test's own column; the rest of the line stays as printed.
- **"Free T4 1.4" asked "4 or 0.4?"**: the 4 came from the name. The value is now looked for after the test's name.
- **"Creatinine: 68 (Ref: 59-104)" was silently changed to 6.8**: a value inside its printed range is never changed now.
- **No decimal question when the lab's own High/Low flag agrees** with the value as read ("Platelets 814 High", "Vitamin B12 1254 H").
- **Result:** photo questions on the 160 pack reports drop from 24 to 1 ("AST 84 or 8.4?", no flag printed, kept). Still fixed or asked: an impossible hemoglobin of 136 (→ 13.6), Free T4 14 (→ 1.4, its own number), potassium 64 with a contradicting L flag (→ 6.4).
- No rule, threshold, urgency or wording changed; the pack is unchanged.
- **Tests:** `ocr-split-number.mjs` +8 checks; 6 fail on the previous code. All 46 CI checks pass locally, including the tests built from real photos.
- **Evidence:** `docs/evidence/2026-12-21-side-by-side-before.png` (uric acid 31.9, "Check this number") and `-after.png`.

**Next task:** owner decisions (Render plan, AI key, reminder scheduling). Engineering: check the other photo-text helpers for the same whole-line assumption (two tests on one line).

## Run on 22 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. Render again answered 429 to the reminder job at 23:49 UTC on 21 Dec.

**Fix (photo text): HbA1c printed second on a line no longer rewrites the first test's range.**
- **Found (probe of nine two-test photo lines):** "Glucose 98 mg/dL 70-99  Hemoglobin A1c 6.1 % <5.7" was taken as an A1C line because "A1c" appeared anywhere on it. A1C's limits were applied to glucose's range, which became **7.0-9.9**; the page showed glucose 98 against that range with "Check this number" and "Some results are well outside the lab's range".
- **Now:** the first pass finds its test in the line's first column only (as the 21 Dec fix already did for the value). The A1C is still checked on its own ("61 or 6.1?"), and an impossible A1C of 61 printed first on its line is still read as 6.1.
- The other eight two-test layouts probed were already handled correctly.
- No rule, threshold, urgency or wording changed; the pack is unchanged (pack photo questions stay at 1).
- **Tests:** `ocr-split-number.mjs` +4 checks; 2 fail on the previous code. All 46 CI checks pass locally.
- **Evidence:** `docs/evidence/2026-12-22-a1c-second-before.png` (glucose range 7.0-9.9) and `-after.png`.

**Next task:** owner decisions (Render plan, AI key, reminder scheduling). Engineering: probe pasted (non-photo) text with two tests on one line for the same issue in `readLabPanel`'s range and flag reading.

## Run on 23 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. Render answered 429 to the reminder job (11:59 UTC) and reminders health check (16:58 UTC) on 22 Dec; later runs got through. The live smoke still fails on the help assistant key.

**Fix (pasted text): a "Ref" label no longer hides the second test on a line.**
- **Found (probe of 31 pasted two-test lines):** "Glucose 98 mg/dL (Ref 70-99) | Potassium 5.9 mmol/L (Ref 3.5-5.1) H" was read as one test. Potassium 5.9 was **dropped with no notice**, its H flag was put on glucose ("Glucose 98 High"), and the headline said "Several results need attention" about the wrong test. The same happened with "Ref:", "Ref" without brackets and "Reference range", with any separator (`|`, spaces or none). With an in-range second test (sodium 140) it was silently dropped.
- **Cause:** the side-by-side split refused to cut before any test name with "ref" in the next 25 characters. That rule is meant for a name that labels a reference note ("Potassium ref 3.5-5.1"); it now applies only when "ref" comes before the name's own number.
- The other 28 layouts (tabs, `|`, `;`, commas, brackets, flags before or after the range, A1C first or second, "Normal 13.5-17.5") were already read correctly. A name inside a reference note still reads as before.
- No rule, threshold, urgency or wording changed; the 160-case pack is unchanged.
- **Tests:** `report-edge-formats.mjs` +3 cases; 2 fail on the previous code. All 46 CI checks pass locally; claims audit passes. Cache version 248.
- **Evidence:** `docs/evidence/2026-12-23-ref-labels-before.png` (glucose 98 "High", no potassium) and `-after.png`.
- **Not fixed yet:** the mobile app's copy of the reader (`carewise-mobile-app/src/labPanel.ts`, `splitSideBySide`) has the same rule. The mobile app is not released.

**Next task:** owner decisions (Render plan, AI key, reminder scheduling). Engineering: port this fix to the mobile reader with a check in `report_cases_check.js`, then probe other pasted-text labels between a value and its range ("Normal", "Expected", "Desirable").

## Run on 24 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65 and frontend #181 are clean and green, with no comments or reviews. Mains are unchanged. On 23 Dec Render answered 429 to the reminder job at 03:41, 10:57 and 22:18 UTC, and a keep-warm ping at 20:24 UTC got no reply in 90 seconds (Render logged no failure or restart; later pings got through). The live smoke (14:26 UTC) still fails on the help assistant key.

**Fix (mobile app): the "Ref" label fix ported to the app's report reader.** New PR: [mobile #57](https://github.com/yashwanthmatta/carewise-mobile-app/pull/57).
- The app's `src/labPanel.ts` had the same rule as the website: "Glucose 98 mg/dL (Ref 70-99) | Potassium 5.9 mmol/L (Ref 3.5-5.1) H" dropped potassium 5.9 and marked glucose 98 above range.
- Same one-line change as frontend #181; no other copy of the rule exists in the app.
- No rule, threshold, urgency or wording changed.
- **Tests:** `report_cases_check.js` +3 cases; 2 fail on the old code. All 43 pass; `ci_check` passes; `tsc --noEmit` clean. Not checked on a phone (reading only, no screen change).

**Probe (website, no change needed):** 12 more two-test lines with other labels between the value and its range ("Normal", "Normal:", "Expected", "Desirable", "Range", "Interval", "Std", "Biological ref. interval", "[Ref. range: ...]", "Flag: H", a flag before the unit) all read the right value, range and flag for both tests.

**Next task:** owner decisions (Render plan, AI key, reminder scheduling; merges: backend #65, then frontend #181, then mobile #57). Engineering: probe pasted reports where the second test on a line has no range of its own ("Glucose 98 mg/dL 70-99 | Potassium 5.9 H"), to make sure it never takes the first test's range.

## Run on 25 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65, frontend #181 and mobile #57 are clean and green, with no comments or reviews. Mains are unchanged. On 24 Dec Render answered 429 to the reminder job at 02:47, 09:30, 16:48 and 21:41 UTC (one success at 14:53); the live smoke (14:27 UTC) still fails on the help assistant key. This run started in a new cloud container; scratch scripts were recreated.

**Fix (pasted text): a range-first test printed beside a read test is no longer dropped silently.**
- **Found (probe of 28 two-test lines where one test has no range or a range-first layout):** "Potassium 3.5-5.1 6.9    Sodium 140 136-145" showed only sodium, and the page said "Your lab results are within the lab's ranges … Nothing urgent stands out" while a potassium of 6.9 was hidden. Same with glucose 245 range-first beside potassium. A range-first line on its own was already quoted ("The result on one line could not be read", 10 Dec).
- **Cause:** the unread-line check looked only at the text after the last test name on the line, which belonged to the test that was read.
- **Now:** each side-by-side part of the line is checked on its own, and the whole line is quoted when any part was not read.
- **Also checked, no change needed:** a second test with no range never takes the first test's range. It uses the lab's flag, a general guide, or "No range printed" (24 lines).
- No rule, threshold, urgency or wording changed; the 160-case pack is unchanged and still shows no notice.
- **Tests:** `unread-lines.mjs` +9 checks; 4 fail on the previous code. All 48 frontend CI checks pass locally (including both 5,000-report stress runs and the accessibility scan). Cache version 249.
- **Evidence:** `docs/evidence/2026-12-25-range-first-beside-before.png` ("within the lab's ranges", potassium missing) and `-after.png`.
- **Mobile app:** has no unread-line notice at all (`src/` has no equivalent), so a line it cannot read is dropped silently there. The app is not released.

**Next task:** owner decisions (Render plan, AI key, reminder scheduling; merges: backend #65, frontend #181, mobile #57). Engineering: bring the website's unread-line notice to the mobile app's report screen (patient safety before any app release), with report cases and before/after screenshots.

## Run on 26 Dec (daily, 04:23 UTC)

**Open PRs:** backend #65, frontend #181 and mobile #57 were clean and green, with no comments or reviews, before this run. Mains are unchanged. On 25 Dec Render answered 429 to the reminder job at 14:51 and 15:56 UTC (successes at 01:52, 08:29 and 21:11); at 23:55 UTC the production monitor got a Render 429 and a "Just a moment..." page from the API and opened alert frontend #188 (site fine, no Render failure or restart). The live smoke (14:20 UTC) still fails on the help assistant key.

**Fix (mobile app): lines the app could not read are listed above the summary.** Pushed to [mobile #57](https://github.com/yashwanthmatta/carewise-mobile-app/pull/57) (title and description updated).
- **Before:** the app had no unread-line notice. "Potassium 3.5-5.1 6.9    Sodium 140 136-145" dropped potassium 6.9 and the screen said "Your lab results are within the lab's ranges … Nothing urgent stands out".
- **Now:** new `src/unreadLines.ts` ports the website's three checks (known tests it could not read, results on tests it does not explain, tests with no result) with the website's English and Spanish wording unchanged. `App.tsx` shows them above the summary, as the website does. Lines are quoted as printed; nothing is read, scored or counted.
- **Also ported:** three photo-misread guards from the website (13-15 Dec) that the app's reader lacked. "Glucose 45O" was read as 45, "Potassium 6. 4" as 6, and "Hemoglobin 9.1 g/dL l2.0-15.5" as within a range of 2.0-15.5. These are now not read, and listed.
- No rule, threshold, urgency or medical wording changed.
- **Parity:** the app's and the website's unread-line results match on all 158 synthetic report texts in the website's evals (one differed, "Glucose 45O", until the misread guards were ported).
- **Tests:** `report_cases_check.js` +12 cases (55 total); 11 fail on the old code. `ci_check` passes; `tsc --noEmit` clean. `guide_check.js` and `speech_cases_check.js` now load the new module.
- **Evidence:** mobile `docs/evidence/2026-12-26-unread-notice-{before,after,before-misread,after-misread}.png`, from a web build of the app (`expo export --platform web`) at phone width with the backend's `/features` answer stubbed. Not checked on a phone.
- **Found, not fixed:** comparing the two readers over the same 158 texts, the app still differs from the website on 3 layouts: "TSH, 3rd gen 0.03" is read as 3; "Glucose 1 hour post 210 mg/dL <140" as 1, within range (and "Sodium 2 hr 128" as 2); and a name, an indented "Fasting" label line, then "245 mg/dL 70-99 H" drops glucose. The app is not released.

**Next task:** owner decisions (Render plan, AI key, reminder scheduling; merges: backend #65, frontend #181, mobile #57). Engineering: port the website's reader fixes for those 3 layouts to the app's `src/labPanel.ts`, then rerun the reader comparison until all 158 texts match.

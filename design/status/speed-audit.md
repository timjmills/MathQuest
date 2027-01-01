# Speed audit — is the new process faster? (2026-10-23, round 1)

Independent speed auditor, session_01T7zzpeR4bhG52jVYftrgTw, for the lead (session_01HVwpAE3g6EZH8idgErP6LP).
Owner's ask: "audit the speed to make sure we have indeed sped up on both our skill making and on our worksheet making and
anything else. Intervene if we have not." Targets and triggers: `design/IMPROVEMENT_PLAN.md` §1.4 "Expected effect",
§1.6.7 "Expected effect", §4.4.

Measured at 10:30–11:00 UTC on 2026-10-23. The four lanes started 10:04–10:28 UTC, so they are 10–60 minutes old.
Scripts and raw logs: `tests/audit-runs/speed/` (git-ignored folder; the timing script and its JSON are force-added).

## Verdict

| Area | Verdict | Numbers | Why |
|---|---|---|---|
| Skill making (rounds to PASS, skills per lane-week) | **Not yet measurable** | baseline: median 3 rounds to PASS (mean 4.4, range 1–15, 36 passed runs); ≈ 1.5 h a round on skill and screen lanes; target 2 rounds | no skill has gone through the new process; `ws-precritic` is not built yet (W0-A phase 2, queued) |
| Worksheet making (one sheet for a teacher) | **Already fast; not the bottleneck** | `buildSheet` with its key: 0.3–2.8 s a document (60 cases: 5 skills × 4 roles × S/M/L, 3 runs each) | nothing to speed up for teachers; the cost of *making a worksheet type* is the critic loop, which is the skill-making row |
| Worksheet checking (`ws-print-lint --source kit`) | **Same as before (no tool change yet)** | full `redone` sweep, 225 documents: **20.1 min, 5.4 s a document** (plan says 3–4 s); 458 findings in 33 documents once 17 rows that failed for a missing `pymupdf` are removed, which is exactly the pinned baseline | E1 `--affected` and the coverage matrix are not built yet |
| Deploy gates | **Not yet measurable** | baseline ≈ 80 min one after another (§1.1); `ws-screen-slots` alone 23.1 min here (22 in the log); target ≤ 30 min | `ws-deploy-gates.sh` and the `--category` / `--shard` flags are still being built (W0-A, running) |
| The lanes themselves | **On plan so far** | 4 lanes, 10–60 min old; every builder and critic call so far on `mq-opus-medium` (Q-S7 met); W0-B has built 5 of its 5 tools in ≈ 25 min and is in critic r1 | too early for rounds; see "Lanes" |
| New tools already built | **Fast, as the plan asks** | `ws-node-lint` 0.4 s for one skill, 46 s for every live skill (target: seconds — met); `ws-backtest` 3.9 s (5 PASS, 5 PENDING); `ws-envelope --self-test` 2.4 s, `--engine all` 1.4 s; `ws-spec-card` checks 0.06–0.6 s; `ws-status-index --self-test` 0.8 s; `ws-integrate --self-test` 10.2 s; stack spec card 39 KB (≈ 10 k tokens) vs ≈ 600 KB of standards | the brief-size target (≈ 185 k → ≈ 10 k tokens) is met by the one card that exists |

**Plainly:** nothing has yet gone through the new process, so there is no measured speed-up in skill making and no measured
slowdown. The plan's own trigger (§4.4) cannot fire until the first family made as data runs; the pilot below is how to get
that number early instead of waiting for E3.

## 1. Baseline (before Wave 0)

W0-B's `design/status/metrics.md` is not pushed yet; these are derived from git history (full history, 1,793 commits) and
W0-B's `design/status/defect-reports.csv` (219 report rounds, 69 runs). When `metrics.md` lands, the next round of this
audit reconciles the two.

### 1.1 Critic rounds to PASS

| Measure | Value | Note |
|---|---|---|
| Runs with a recorded PASS | 36 of 69 | 33 never passed in the record (paused lanes, one-off regrades) |
| Rounds to first PASS | **median 3, mean 4.4**, range 1–15 | the plan's §1.1 says "median ≈ 5"; over every run in the tally the median is 3. The mean (4.4) is closer to 5 because of the long WRM tagging runs (12, 12, 15) |
| Skill / print / screen lanes only (not WRM tagging) | median 3.5 (number line 7, small fixes 7, wave1-C2 8, search terms 6, answer-key options 5, div-facts 4, the 5 new CCSS skills 3–4) | |
| Findings open per round | falls slowly: e.g. number line 9 → 7 → 6 → 4 → 3 → 3 → 5 → 4; WRM Y2–Y3 11 → 19 → 22 → … → 9; small fixes 6 → 7 → 7 → 5 → 6 → 7 → 5 | rounds that do not shrink the list are the cost the precritic must remove |

**Consequence for the target:** "median 5 → 2" overstates the gain. Measured against the real median of 3, the target of 2
is a one-third cut in rounds, not 60 %. The ≥ 5× throughput claim cannot rest on fewer rounds; it rests on making skills as
data (E3) and certifying drawings once.

### 1.2 Hours per round

Time between consecutive critic reports of one run, from the commits that added them (gaps over 12 h dropped as pauses):

| Lane kind | Median hours a round | Examples |
|---|---|---|
| All runs (107 gaps) | 0.7 h (mean 1.8 h) | |
| WRM tagging (data, text) | 0.3–0.8 h | R-Y1 0.3, Y4 0.3, MAP 0.2 |
| Skill, print and screen lanes | **≈ 1.5 h** (0.3–10 h) | new CCSS skills 0.3–1.2; div-facts 1.5–2.0; small fixes 1.1–2.1; number line 3.9–8.3; answer-key options 4.7–10.3 |

This matches the plan's "1–2 h a round" for the work that matters.

### 1.3 Skills per lane-week

Live skills (not retired) on the main line, counted by importing `data.js` at each date:

| Date | Live skills | Change |
|---|---|---|
| 2026-09-19 | 573 | |
| 2026-09-26 | 601 | +28 (new skills, several lanes) |
| 2026-10-03 / 10-10 | 601 | 0 new ids (lanes redid existing skills: count-by, place value, number line support, answer keys …) |
| 2026-10-17 | 715 | +114 presets, made in two builder runs |
| 2026-10-23 | 715 | |

Proxy rate before Wave 0, 2026-09-24 → 2026-10-17 (12 working days with commits, ≈ 3 lanes at a time ≈ 7 lane-weeks):
**new non-preset skills ≈ 28 / 7 ≈ 4 a lane-week; presets ≈ 57 a builder run; runs reaching PASS ≈ 36 / 7 ≈ 5 a lane-week**
(a run is a lane's piece of work, usually 1–10 skills or one screen). This is a proxy; W0-B's metrics.md should replace it with
skills passed per lane-week counted from STATUS. The plan's pace target is "well above" this rate.

### 1.4 Time to make a worksheet (measured today, this container, Chromium headless)

`window.buildSheet(req)` with `key: true`, one skill, one section, default count, seeds 1000–1002, app already booted
(boot 5.9 s). Script: `tests/audit-runs/speed/time-buildsheet.cjs`; data: `buildsheet-times.json`.

| Role | S | M | L | (mean ms over 5 skills) |
|---|---|---|---|---|
| independent | 1,917 | 1,392 | 1,368 | |
| guided | 2,090 | 2,144 | 2,100 | |
| review | 2,082 | 2,179 | 2,050 | |
| test | 800 | 678 | 617 | |

Skills: addition:add_20_regroup, multiplication:multiply, fractions:equiv_frac_visual, placevalue:identify,
multiplication:count_by_tables. Slowest single case: count_by_tables guided L, 2.8 s; fastest: equiv_frac_visual test, 0.3 s.
Every document printed 1 or 2 pupil pages plus its key.

**A teacher waits 1–3 s for any sheet. Worksheet *making* for teachers is not slow.** The speed problem is entirely in
building and approving a new skill or page type.

### 1.5 Checking worksheets: `ws-print-lint --source kit`

`node tests/scripts/ws-print-lint.cjs --source kit` (default family `redone`, 225 skills, independent role, size L, key on),
run alone in one browser slot: **20 min 6 s wall, 5.4 s a document** (boot included). The plan's §1.6.1 figure of "≈ 3–4 s a
document" is about 40 % low for the full sweep in a cloud container. The verdict was FAIL, 475 findings in 50 documents; 17
documents failed with `ModuleNotFoundError: pymupdf` before it was installed mid-run (one finding each), so the real result
is **458 findings in 33 documents, exactly the pinned baseline** (§1.1). The tool is unchanged; the speed-up the plan expects
here comes from linting only the rows a change reaches (`--affected`, E1), not from a faster linter.

### 1.6 Deploy gates

Baseline from the last deploy log (§1.1): ≈ 80 min one after another; screen-slots 22, chromebook-fit 17.4, teacher-wrm
12 + 12. Re-measured here: `ws-screen-slots` full sweep (723 skills, 2,892 host renders), run alone
in the second slot while print-lint ran in the first: **23 min 9 s**, FAIL on the one known item (`reading_ruler_hard` doubled
answer area, S9 is queued to fix it). So the 80-minute baseline still holds; I did not re-run chromebook-fit or teacher-wrm
(≈ 41 min more) because the two figures above already agree with the log within 5 %. The ≤ 30 min target needs W0-A's
sharding (S5); nothing faster exists to time yet.

## 2. Running lanes

| Lane | Session | Age at audit | Builder profile (from the transcript) | Rounds | Tools built / timed | On plan? |
|---|---|---|---|---|---|---|
| W0-A checks and gates | session_016Gxj2ZzYbcQ9N3c7cKK3cq | ≈ 35 min | `mq-opus-medium` on every Agent call (first builds, Q-S7 ✓); S9 fix planned at `mq-opus-low` (a fix with a known defect: correct by §1.7) | 0 | `ws-envelope` merged (self-test 2.4 s, `--engine all` 1.4 s, re-timed here); `ws-node-lint`, `ws-deploy-gates.sh`, golden renders running; **`ws-precritic` queued (phase 2)** | yes; phase 1 is four parallel builders |
| W0-B process | session_012ezCBagXXDUEGLRrqYHnqz | ≈ 35 min | `mq-opus-medium` on every call | critic r1 running | S6 `ws-status-index` (0.8 s), S3 `ws-spec-card` (checks 0.06–0.6 s; stack card 39 KB, unsigned), S7 rules, S8 tally (7,878 findings / 219 rounds), E5 `ws-integrate` (self-test 10.2 s; dry run rebuilt 150 skills from manifests with no diff) | yes, ahead: all five items built in ≈ 25 min; `metrics.md` not yet pushed |
| T1 teacher mock-up | session_016hL18AgyxsUYPBST63Xeki | ≈ 35 min | `mq-opus-medium` on every call | 0 (critic next) | branch not pushed yet | yes |
| M1 mixed pages | session_01RuYxwfvfX8VUGCMUV6TTs2 | ≈ 10 min | `mq-opus-medium` on every call | 0 | branch not pushed yet | yes |

Note on cost: W0-B has spent the most (≈ $55 by the session's own counter at 10:37, vs ≈ $26 W0-A, $9 T1, $3.5 M1). The
defect-tally reading is a counting job that §1.7 puts at `mq-opus-low` ("explorers and small one-off checks"); running it at
medium cost money, not wall time. Not an intervention, a note for the next tally refresh.

## 3. Pilot plan (for the lead to start; I do not build it)

**When — the exact readiness condition** (all five true on the W0 branches; checked by the commands given):

1. **`ws-precritic` exists and runs on a pilot skill.** `tests/scripts/ws-precritic.cjs` is committed on
   `claude/sweet-newton-c8wrv1-wip-wave0-gates`, and `node tests/scripts/ws-precritic.cjs --skill subtraction:sub_100_no_regroup`
   prints its PASS / FAIL table and exits 0 on that tip. Its `--skill` row runs at least `ws-node-lint`,
   `ws-providers-unit --skill`, `ws-content-audit --skill`, `ws-print-lint --source kit --baseline` at S / M / L, `ws-screen-slots
   --baseline`, `ws-chromebook-fit --skills`, `ws-code-snapshot` and `ws-boot-smoke`, with the pinned baselines
   (`design/audit/baselines/print-lint.json`, `screen-slots.json`) committed. (`ws-coverage-matrix` rows are not required:
   E1 is not a pilot dependency.)
2. **Every S2 check is proved.** `node tests/scripts/ws-backtest.mjs` prints `OK` with **0 PENDING** — all 10 rows of
   `tests/fixtures/precritic/backtests.json`, including the five browser commit-pair rows (lone item, text ≠ generator × 2,
   Chromebook viewport, repeats). At 11:05 UTC today: 5 PASS (the node fixtures), 0 FAIL, 5 PENDING.
3. **A signed SU-C card.** `node tests/scripts/ws-spec-card.mjs --family subtraction` (scoped to the six skills) writes the
   card on `claude/sweet-newton-c8wrv1-wip-wave0-process`; `--check-coverage <card>` OK and `--check-signed <card>` OK
   (the owner has signed it).
4. **One base.** The pilot branches from a merge of both W0 branches into `claude/sweet-newton-c8wrv1`, so precritic and the
   card run against the same tree.
5. **No open S9 red** on the pilot's own skills: `ws-screen-slots --skills <the six>` is green (the standing red,
   `reading_ruler_hard`, is not in the family, so this should already hold).

Not required: S4 golden renders, S5 deploy runner, E1 coverage matrix, M4, or a critic PASS on the W0 tools (a false green in
precritic is what condition 2 guards against). The pilot measures the *process* (card → one builder run → precritic → one
critic), which is what the §4.4 trigger is about.

**Family: SU-C, column subtraction without regrouping, six skills on the `stack` template** —
`subtraction:sub_50_no_regroup`, `sub_100_no_regroup`, `sub_1k_no_regroup`, `sub_10k_no_regroup`, `sub_100k_no_regroup`,
`sub_1m_no_regroup` (`design/catalogue/subtraction.md` rows 145–160: all six "fix", same defect list).

Why this family:
- **Existing template with the only spec card that exists** (`design/cards/stack/stack.md`); `stack` × Single skill is the
  first pair the plan certifies, so the pilot's card is reused, not thrown away.
- **Pure data ladder:** the six skills differ only in range (one delta per step, P-1), with one shared defect list
  (wording "borrow"/colour, `minVal = maxVal/10` hides the ragged 2d − 1d and 3d − 2d cases, no place-value letters above
  3 digits, 6 digits tight at 2 columns). That is exactly "a family as data on an approved drawing".
- **Small and bounded:** 6 skills, one generator path (`generateSubPair`), no new answer type, no screen-host novelty.
- **No collision:** not touched by the four running lanes; Lane B answer boxes (held branch, addition/subtraction `ansBox`)
  overlaps the family's answer boxes — rebase the pilot on main and tell whoever revives Lane B.
- Avoid the regrouping skills for the pilot: `sub_100_regroup` has the known `100 − n` generator bug (worst problem 1),
  which would turn a process pilot into a bug hunt.

**Steps and what to time** (each start/end time written to `design/status/pilot-su-c.md` by the pilot lane):

| # | Step | Profile | Target | Measure |
|---|---|---|---|---|
| 1 | `ws-spec-card --family subtraction` scoped to SU-C, open questions answered, owner signs | — | owner time ≤ 15 min | wall time card → signed |
| 2 | One builder run for all six skills, from the card only (no 740 KB of standards) | `mq-opus-low` (copies on an existing drawing; the drawing is not new) | **1 run** | builder wall time, tokens; tokens read by the builder |
| 3 | `ws-precritic --skill` × 6 until green | — | ≈ 5–6 min a skill (§S1) | wall time per skill and total; red rows per pass |
| 4 | Critic: batch reading of the six + full grade of 1 in 5 pages (Q-S4) | `mq-opus-medium` | **≤ 2 rounds** | rounds, findings per round, findings a machine check should have caught |
| 5 | Fix rounds, if any | `mq-opus-medium` after a failed round (Q-S1) | 0–1 | as above |

**Compared with the baseline:** rounds (median 3, ≈ 1.5 h each) and builder runs for a comparable lane — the five new CCSS
skills of 2026-10-17 took 3–4 rounds each, 0.6–2.4 h of critic time each, one lane per skill.
**Pass:** ≤ 2 critic rounds, 1 builder run, total wall time ≤ 4 h for six skills (≈ 1.5 skill-hours against ≈ 2–5 today).
**Fail (§4.4 trigger):** > 2 rounds or > 1 builder run → the next audit names the cause from the round's findings (a missing
machine check, a card gap, or a weak builder) and the plan changes before the next family.

## 4. Interventions

None needed yet: every lane is on plan and on the right profile. Ranked by expected impact on speed, things to fix now so the
measurements are real when they come:

1. **Fix the baseline before using it (high).** §1.1's "median ≈ 5 rounds" is 3 over every run in W0-B's tally (mean 4.4).
   W0-B's `metrics.md` should state median *and* mean and use 3 as the round baseline; otherwise "5 → 2" will report a
   60 % gain where the real one is a third. Owner: W0-B (S8), a two-line change.
2. **Re-time S5 session 3 with the measured 5.4 s a document (high).** The plan sizes session 3 at "≤ 500 documents,
   ≈ 15 min", which assumes ≈ 1.8 s a document. At the 5.4 s measured here, 500 documents take ≈ 45 min in one slot and
   ≈ 23 min in two, plus ≈ 8 min of digests: the 30-minute deploy target is missed unless session 3 uses both slots and
   keeps the affected rows near 300, or `ws-print-lint` gets cheaper per document (one browser and one PDF pass per batch
   rather than per document). Owner: W0-A (S5 and the E1 coverage matrix) — measure a 500-row run before promising 30 min.
3. **Pull `ws-precritic` forward in W0-A (high).** It is queued in phase 2 behind four phase-1 builders; the pilot, every
   §4.4 measurement and the orchestrator's "refuse a report without the table" rule all wait on it. Start it as soon as
   `ws-node-lint` merges, before the golden renders (S4) finish.
4. **Install `pymupdf` in the environment's setup script (medium).** A fresh container runs `ws-print-lint --source kit`
   without it and every document's PDF check fails (seen here; STATUS §7 already notes it). Each lane rediscovers it.
5. **Start the SU-C pilot the moment `ws-precritic` lands (medium).** It gives the §4.4 number weeks before E3.
6. **Record times in the lane files (low).** Lane files have no start/end times for builder runs and critic rounds; add a
   `Times:` line per run (start, end, profile) so the next audit reads them instead of inferring them from commits.

## Round 1b — check-ins, 11:56 → 14:00 UTC

| Item | Then | Now |
|---|---|---|
| Rounds baseline (intervention 1) | plan said median ≈ 5 | done: `metrics.md` reports per lane median 4 / mean 4.8, per run 3 / 4.4 |
| `ws-precritic` (intervention 3) | queued in W0-A | done: brought forward, then queued 1 h 48 min for a browser slot (three builders sharing two slots); the lead moved it to its own branch `-wip-wave0-precritic` (5ebe5d24, 13:34) |
| Times in lane files (intervention 6) | none | done: W0-A and W0-B lane files carry a Times table |
| W0-B | building | critic r2 PASS (2 rounds; tool work, not a skill measurement) |
| W0-A build times (its Times table) | — | E1 envelope 19 min, S4 golden 29, S2 part 1 31, **S5 deploy runner 185**, **S2 part 2 145** (one S5 shard starved 90 min by the slot queue, fixed in bfdbd901), S9 fix 13 (low effort) |

**Measured on a scratch merge of main + `-wip-wave0-gates` 88d27e72 + `-wip-wave0-precritic` 5ebe5d24 (one container, two
browser slots):**

| Tool | Target | Measured |
|---|---|---|
| `ws-precritic --skill`, one skill (sub_100_no_regroup) | ≈ 5–6 min a skill | **208 s**, green on 12 of 13 gates (coverage matrix SKIPPED-NOT-BUILT) |
| `ws-precritic --skill`, the six SU-C skills | ≈ 30–36 min | **604 s (≈ 1.7 min a skill)**; chromebook-fit 376 s of it |
| `ws-backtest` (all S2 checks) | backtests green | **10 PASS, 0 PENDING**, 387 s |
| `ws-node-lint` | seconds | 0.4 s a skill, 46 s for every live skill |

**Pilot readiness (§3) at 14:00:** 1 partial · 2 yes · 3 yes (signed f0df0a00) · 4 **no** · 5 yes.
- **Blocker A (condition 4):** `-wip-wave0-gates` and `-wip-wave0-precritic` both add `design/audit/baselines/screen-slots.json`
  in two different formats (S5: `standing` / `dark-student:card:contrast`; S1: `<host>:doubled`). One format, read by both tools,
  then merge both into the main line.
- **Blocker B (condition 1):** `ws-options-verify` FAILS on 5 of the 6 pilot skills (72 NEW: the inert number-line options
  `nlOn` / `nlFrom` / `nlTo` / `nlStep` … "change nothing" in generation — pre-existing on main). It reads as NEW because
  `design/audit/baselines/options-verify.json` pins only 21 skills (the role sample + sub_100_no_regroup). **Any lane touching
  an unpinned skill starts red for a reason outside its scope**, which buys back the round the precritic is meant to save.
  Fix: pin options-verify for every live skill (per-skill batches; the full sweep hangs), as print-lint is pinned for 721
  documents — or fix the inert nl* options.

**Verdict change:** the tools already timed are fast enough. `ws-precritic` comes in at about a third of its time budget per
skill. Skill making is still **not yet measurable**; the pilot starts once A and B are fixed.

## Round 1c — the two pilot blockers fixed (owner request, 2026-10-23 ~14:40–16:30 UTC)

The owner asked the auditor to fix both blockers. Branch `claude/sweet-newton-c8wrv1-wip-speed-audit` now carries
`-wip-wave0-precritic` 5f632ba (which already merges `-wip-wave0-gates`) + the main line + the fix below, so it merges in one step.

- **Blocker A (screen-slots baseline format): fixed by the lead's lane before I started.** 0392cc7 merged the gates
  branch into the precritic branch and kept the S5 file. Both readers use `skills{"cat:skill": ["host:kind"]}`, and the S1
  file's only pin (`reading_ruler_hard card:doubled`) was fixed by S9 (d62a9dde). Nothing more was needed. `ws-precritic.cjs`
  was left alone at the lead's request (its round-2 fixer owns it).
- **Blocker B (options-verify red on the pilot skills): fixed at the cause** in `tests/scripts/ws-options-verify.cjs`
  (+15 lines). The page number line's seven controls (group `nline`) were tested as generation options, and the six that
  shape the line were tried with the line off. They are now render-time tries (items unchanged, printed sheet must differ),
  the six run with `{nlOn: true}`, and a value equal to what Auto chose for that page is a warning. `nlOn` still fails if no
  line is drawn. Results: the six SU-C skills pass **181 / 181** (was 108 failing). The same fix clears the 36 nl* pins on
  each of the 7 role-sample skills that carried them (196 values, all pass). Every nl* pin is now gone from
  `design/audit/baselines/options-verify.json`.

**`ws-precritic` on the six SU-C skills (b4114cdc + the fix): 12 of 13 gates PASS, wall 2,343 s (6.5 min a skill).**
`ws-options-verify` PASS (181 checked, 0 pinned). Node-lint, content-audit, print-lint at S/M/L, screen-slots,
screen-answer, chromebook-fit, code-snapshot and boot-smoke PASS; providers-unit N/A.

**One new red gate, not a pilot fault: `ws-coverage-matrix`** (W0-A's E1 tool, in fix round 1 after its critic FAIL).
- 201 rows, 93 run, 48 RED, 2,335 s (8.4 s a document; 673 s of it waiting for the other browser slot).
- It is red because these rows (Sections, Mixed, fact-rows layout, more-practice options) are being run **for the first
  time and have no per-row baseline**, so every finding counts as new (e.g. `L-OVERFLOW PG-12: 0 -> 8`, `L-SIZE TY-11: 0 -> 20`).
- The Sections rows show the **same counts on all six skills** (`sections/defaults` 10 / 10 / 17 at S / M / L), which points at
  the Sections composer (engine), not the subtraction family.
- So the pilot would start red on rows it cannot fix as a data copy. The plan already says the matrix's first run writes
  its per-row baseline (§1.6.7 E1). **Recommended:** W0-A pins the matrix baseline for the live skills (or at least these
  six) and gives the Sections / Mixed findings to the mixed-pages lane; then the pilot starts.
- Speed: the matrix alone is ≈ 6.5 min a skill here. It is the only gate over the ≈ 5–6 min target, and the S5 deploy
  budget has to allow for 8.4 s a document (intervention 2 of round 1).

**Also found:** `ws-options-verify` needs more than its default 60 s per skill for `add_facts`, `sub_facts` and `f_to_d` in a
cloud container (timeouts with the old and new script alike; 210 s for the three with `--deadline 600000`). ws-precritic
calls it with the default, so a lane touching those skills gets a false FAIL. For W0-A: pass a larger `--deadline` from
precritic.

---

# Reflections (process rule 00), 2026-10-23

One dated section per closed lane: measure → causes → fixes (each with an owner) → record. Times come from each lane's
`Times:` lines and critic reports; hours are wall time from the lane's first build to its PASS, on 2026-10-23. Targets
(§4.4): ≤ 2 critic rounds, 1 builder run per family or tool, and the time budget. Baseline (`metrics.md`): rounds to PASS
median 3 per run / 4 per lane (mean 4.4 / 4.8), ≈ 1.5 h a round on skill and screen lanes.

## 2026-10-23 · Summary table

| Lane | Kind | Wall time | Builder runs (profile) | Critic rounds | Min score at PASS | Against target |
|---|---|---|---|---|---|---|
| W0-B process tools (S3, S6, S7, S8, E5) | tools | **1 h** (10:04–11:03) | 8 parallel builders (medium for new tools, low for the tally readers and rules) + 2 fixers | **2** | 8 / 8 / 8 | **met** |
| `ws-precritic` (S1) | tool | ≈ 4 h (11:03 – about 15:00; 1 h 48 min of it queued for a browser slot) | 1 builder + 1 fixer (medium) | **2** | 8 / 8 / 8 | **met** on rounds; tool speed met (256 s a skill without the six-skill matrix) |
| W0-defects (4 real defects found by the new checks) | fixes | **3 h 35 min** (13:18–16:53) | 6 (A–C low, D–E medium after a failed round, F low) | **3** | ≥ 8 | over by 1 round |
| W0-A checks and gates (S2, S4, S5, S9, E1) | tools | **≈ 10 h** (10:08–19:56) | 9 first builds (medium) + 1 low fix + 6 fix rounds (medium) | **5** | 9 / 9 / 8 | **over by 3 rounds** |
| Mixed pages M1 (interleave, arrangement) | engine | **8 h** (10:27–18:28) | 1 first build + 5 fix rounds (medium; r6 low), 1 escalation to a fresh builder | **6** | ≥ 8 on 16/16 pages | **over by 4 rounds** |
| SU-C pilot (six skills + one preset) | skills as data | open (16:41 –) | 2 so far (low, then medium) | 1 so far, FAIL | — | **trigger fired** (> 1 builder run); section below when it ends |
| T1 teacher mock-up | screen | open | — | — | — | reflection when it closes |

**Reading:** the two lanes whose work was a list of independent tools with a clear spec (W0-B, precritic) met the 2-round
target on the first day of the new rules. The three lanes that lost rounds lost them the same way: **one defect that survived
several rounds before anyone turned it into a machine check or named its root cause** (W0-A baseline invariants, M1 repeats and
size ladder), or **gate gaps the critic found by hand** (W0-defects). No lane lost a round to a wrong builder strength except the
pilot.

## 2026-10-23 · W0-B process tools — PASS in 2 rounds, 1 h

- **Measure.** 10:04 start; eight builders in parallel 10:07–10:33 (S6 6 min, S7 1 min, S3 14 min, E5 20 min, tally readers
  ×7 16 min, metrics 6 min); critic r1 10:33–10:42 FAIL 7/7/8 (D1–D9); two fixers 10:43–10:54; critic r2 10:55–11:03 PASS
  8/8/8. Cost ≈ $55 (the highest of the morning) for the least wall time.
- **Causes.** r1's defects were in the tally's rule-id reading and the `--check-signed` gate (a gate that did not check the
  card body) — both caught by the critic, neither by a test the builder ran.
- **Fixes.** `--check-signed` now checks date, body sha, coverage and regeneration (done, f0eca7b9). Rule for tool lanes: each
  tool ships a `--self-test` with a seeded failure case (W0-B's tools all have one now). **Owner: done.**
- **Lesson worth copying:** split a tool lane into small independent builders run in parallel, each with its own self-test.

## 2026-10-23 · `ws-precritic` — PASS in 2 rounds, ≈ 4 h

- **Measure.** Built in W0-A 11:03–12:51 (108 min) while **queued 1 h 48 min for a browser slot** behind S5 and S2 part 2;
  moved to its own session (the auditor's intervention); critic r1 13:35–13:53 FAIL; fixer 53 min; critic r2 11 min PASS 8/8/8.
  Tool speed: 256 s for one skill with the matrix on two slots (target 5–6 min: met); 1,593 s for the six pilot skills with the
  matrix on one slot (4.4 min a skill).
- **Causes.** The wait, not the build: three browser-using builders shared two slots in one container, and the slot queue was
  unfair (one shard starved 90 min; fixed in bfdbd901).
- **Fixes.** (1) A lane runs at most two browser-using builders at once; a third browser job goes to its own session (its own
  container and two slots). **Owner: lead — add to LESSONS_LEARNED process rules, before the next tool wave.** (2) Fair slot
  queue (done, bfdbd901). (3) ws-precritic passes a longer `--deadline` to ws-options-verify (three skills need > 60 s in a cloud
  container). **Owner: W0-A, next change to ws-precritic.**

## 2026-10-23 · W0-defects — PASS in 3 rounds, 3 h 35 min

- **Measure.** Four real defects found by the new checks (sticky header over the question, dark-mode contrast, big-board zoom
  scrolling, a null page error). Builders A–C (low) 13:18–14:32; critic r1 14:33–15:06 passed defects 1, 2, 4 and failed 3
  (board, C3 7); builder D (medium, rebuild after failure) 15:07–15:28; critic r2 15:28–15:52 found the 1280×720 nested clip and a
  dark answered dot; builder E (medium) 15:54–16:22; critic r3 16:23–16:53 PASS; builder F (low, owner ruling) 4 min.
- **Causes.** Rounds 2 and 3 were spent on things the gates did not measure: the dark scan read only `.qt-question-card`, and
  `--bigboard` covered neither 1280×720 nor clipping inside nested scroll boxes. The critic's own probe script found them.
- **Fixes.** Both gaps closed in the gates (W0-A "sweep gaps", 17:09–18:08: board 1280×720 + nested clip, dark scan of the whole
  host). **Owner: done.** Rule: when a critic writes a probe script to find a defect, that script becomes the check (or is merged
  into the gate) in the same fix round. **Owner: lead — add to LESSONS_LEARNED.**

## 2026-10-23 · W0-A checks and gates — PASS in 5 rounds, ≈ 10 h

- **Measure.** Nine first builds on medium, 10:08–13:41 (envelope 19 min, golden renders 29, node-lint 31, coverage matrix 36,
  S2 part 2 145, **S5 deploy runner 185**). Critic r1 13:43–14:11 FAIL 6/8/6 (D1–D8); three fixers; r2 15:47–17:07 FAIL 7/8/8 (one
  blocking); r3 18:09–18:44 FAIL 7/8/8 (one blocking); r4 19:05–19:19 FAIL 7/8/8; **r5 ≈ 19:56 PASS 9/9/8**.
- **Causes.** (1) **One root cause failed three rounds**: the matrix baseline's invariants (r1 D4 → r2 D1 → r3 D1: nightly red rows
  could vanish). The §1.7 stop rule ("same defect survives two rounds at medium → stop, root-cause, machine check") was applied
  only at r3, one round late. (2) r4 failed on an integration miss: deploy session 1 ran the whole options pin (≈ 1 h 52 min)
  because a branch was merged without its read-only mode. (3) The S5 builder took 3 h, including 90 min starved of a browser slot.
  (4) Deploy speed is **not yet proven**: session 1 takes 26–28 min, session 2 had no clean timed run at the time of writing,
  and session 3 took 9 s because it rendered nothing (no nightly yet).
- **Fixes.** (a) The stop rule is counted per **defect id across rounds**, not per round: the lead checks each FAIL's blocking
  defect against the previous round's list and stops the loop on the second repeat. **Owner: lead — LESSONS_LEARNED, now.**
  (b) Baseline invariants now have a self-test (25,200 row-night checks) and a backtest. **Done.** (c) A merge into a gate lane
  runs `ws-deploy-gates.sh --self-test` before the critic. **Owner: W0-A.** (d) The ≤ 30 min deploy target stays open until three
  timed runs of all three sessions, with session 3 rendering a real affected-row set. **Owner: W0-A; the auditor re-times it.**

## 2026-10-23 · Mixed pages M1 — PASS in 6 rounds, 8 h

- **Measure.** First build of `interleave()` and the mixed arrangement (medium); critic r1 FAIL (S page = L page, legacy sub_facts
  misaligned, repeats in a share); r2 FAIL (I Can doubled letters); r3 FAIL (exact repeats on the 2-skill S page, M = S on the size
  ladder); **escalation**: loop stopped, root causes named, machine check `sheet/mixed-page.check.cjs`, fresh builder; r4 14 / 16
  pages; r5 the three changed pages pass; r6 (low) **PASS on all 16 pages**. Four owner rulings landed mid-lane (13:58–15:00).
- **Causes.** (1) Repeats and the size ladder were judgement-found in r1–r3 although both are measurable; the machine check came
  at round 4. (2) Owner design rulings arrived during fix rounds and were folded in, so rounds 4–5 also re-built behaviour.
- **Fixes.** (a) `mixed-page.check.cjs` (repeats, size ladder, fill) is in the lane; it should become a `ws-precritic --role
  mixed-practice` gate so any later lane gets it. **Owner: W0-A, with the mixed-pages lane, before M2.** (b) Owner ideas during a
  build go on the lane's design list and are built in one batch after PASS — **done: process rule 0**. (c) First builds of an
  engine should ship with their own page check from the start (repeats, size ladder, fill), not after round 3. **Owner: lead —
  brief template for M2–M5.**

## 2026-10-23 · SU-C pilot — interim verdict after critic r2: FAIL against §4.4 (r3 to come)

**Measure** (`design/status/pilot-su-c.md`, `design/audit/runs/pilot-su-c/critic-r1.md`, `critic-r2.md`):

| Step | Time (UTC) | Minutes | Profile | Result |
|---|---|--:|---|---|
| Card gate (`--check-signed`) | 16:43–16:44 | 1 | — | OK (card re-signed by the owner) |
| Builder run 1, six skills + `sub_2d_1d` preset | 16:46–18:28 | 102 | mq-opus-low | 320 k tokens, 139 tool uses; its own precritic pass 1 FAIL (matrix 62 RED) |
| Orchestrator fix pass | 18:28–18:37 | 9 | — | fact-probe column choice, worked steps ≤ 4 |
| Precritic pass 2 | 18:38–19:01 | 23 | — | 12 PASS, matrix 60 RED |
| Critic r1 (started before the pins were checked) | 19:06–19:41 | 35 | mq-opus-medium | **FAIL min 4 / 4 / 6 / 5**, D1–D12; also failed by the lead's ruling |
| Fix run 1 | 19:44–20:55 | 71 | mq-opus-medium | 406 k tokens, 198 tool uses; D1–D11 fixed |
| Precritic pass 3, re-pin 38 rows (lead ruling), pass 4 | 20:56–21:47 | 51 | — | pass 4 GREEN: 13 PASS, matrix 0 RED (rule 0b met) |
| Critic r2 | 21:48–22:20 | 32 | mq-opus-medium | **FAIL min 4 / 7 / 6 / 7**: N4 Across option (H2), N2 lesson Warm-up H13, N3 untrue option help, N1 dealer skew; N5–N8 minor |
| **Total so far** | 16:41–22:20 | **337 (5 h 37 m)** | | 2 rounds, both FAIL; ≈ 1.44 M agent tokens |

**Against target:** rounds 2 (both FAIL, a third coming) vs ≤ 2 to PASS → **missed**; builder runs 2 (+ an orchestrator pass) vs 1
→ **missed**; time 5 h 37 m vs 4 h → **missed**. Time per skill so far 0.8 h; projected 1.0–1.1 h if r3 passes. Fair baseline:
the five single-skill CCSS lanes of 2026-10-17, ≈ 0.6–2.4 h of critic span each (median ≈ 1.3 h), 3–4 rounds each. So the
per-skill gain is ≈ 1.2–2×, almost entirely from batching seven skills into one lane and one critic read; **rounds to PASS did
not improve** (3 if r3 passes = the old median per run). The ≥ 5× claim is not shown.

**Deviations recorded:**
- **The auditor's own error.** My pilot plan (§3, step 2) put the build on `mq-opus-low` as "copies on an existing drawing".
  §1.7 allows low only on a *certified* pair, and `stack` × Single skill has no certificate. Critic r1's minimum of 4 is the
  §1.1 pattern of low-effort first builds. Now rule 0a.
- **The critic started before the gates were clean** (r1 at 19:06, pins unconfirmed). The lead ruled r1 counts only if the
  sibling comparison confirms engine debt; it did not. Now rule 0b.
- **A miscount in the sibling comparison**: the first script read a log that prints at most 6 counts a row; the true pre-fix
  figure was **124** counts above the approved siblings, not the 236 first reported (also by me, 20:00). After fix r1: 84 above the
  paired sibling, 38 above any approved stack skill, re-pinned by the lead's ruling.
- **One wrong pin**: class (a) was pinned at size L where the siblings show 0 (r2 N5); the rate table measured S only.

**Causes, in order of cost:**
1. **The card was silent on what the critic graded.** r1: heads by default, lesson data, the legacy band option, the comma
   screen path. r2: the inherited Across appearance, the option help text, the lesson Warm-up form. A builder cannot decide what
   the card does not list.
2. **Precritic did not reach those surfaces.** About 8 of 12 r1 defects and 6 of 8 r2 defects were machine-measurable; the gates ran
   on Independent pages with default options, not on every offered option value, the lesson roles or the 390 card.
3. **Wrong builder strength on an uncertified pair** (rule 0a now).
4. **Fix r1 opened new surfaces** (lesson data, wide tracks, heads on screen) that nothing checked before r2.
5. **Engine debt the plan assumed was already pinned** (≈ 1 h of sibling comparisons and pins), which the next family should not pay.

**Fixes (owner, state):**

| # | Fix | Owner | State |
|---|---|---|---|
| F1 | Card section generated from the repo: every offered option value (inherited too), every role with its data source, every screen host — each needs a decision; `--check-signed` fails while any is undecided | new tool lane "W0-B2" (W0-B archived), mq-opus-medium | **assigned; must exist before the next family** |
| F2 | Nine checks from the pilot's lists, all generic except head overlap (stack / pv): zero-case rate as card-ruling predicates; digit skew and fixed position; L-ANSAREA ≥ 4.4 mm; L-OVERLAP ≥ 1 mm; lesson-data presence; option-help truth (named values are offered); options-verify render check (every offered appearance through print-lint at S/L); H13 on lesson roles; presets-unit item check. Plus wrongAnswer fits its slot, and an operator at a wrapped line end | W0-A, mq-opus-medium, three parallel builders (≈ 2.5 h wall); backtests from the pilot's commits (27577cf fail / ff471fd pass; the pilot tip for N1–N4) | **assigned; must exist before the next family** |
| F3 | Precritic `--rows-from <red list>` (re-run only red rows after a fix) and `ws-coverage-matrix --compare-with <skills>` (the sibling comparison as a mode, reading the run file, not the log) | W0-A | assigned |
| F4 | Precritic on a fix round runs `--role lesson` and every offered option value of the touched skills | W0-A (precritic) | assigned |
| F5 | Rate tables measure every size they pin | W0-A (matrix) | assigned |
| F6 | Rules 0a (low only on certified pairs) and 0b (clean, incl. sibling comparison, before the critic) | lead | **done** (LESSONS_LEARNED) |
| F7 | If the next family also misses: certify `stack` × Single skill before any further family on it | lead | conditional |

**Per-round findings audit (owner rule):** pilot r1 + r2 listed **18 automatic checks and 10 speed-ups**. Built so far: **3**
(rules 0a, 0b and the per-round findings rule). Real checks built with a backtest: **0**. Every other item has an owner (W0-A for
the checks, W0-B2 for the card, lead for rules). The count is re-taken at each reflection.

**Next test:** the next family runs with F1, F2, rules 0a/0b and F3 in place. Its bar is unchanged: ≤ 2 critic rounds, 1 builder run,
≤ 4 h for six or seven skills.

**Routing (lead, 22:23 UTC):** F1 "W0-B2 card hosts and roles" runs in the pilot session after critic r3 (mq-opus-medium; the owner
caps sessions), folding in W0-B's held 02c5308e. F2 (nine checks + two extras) goes to W0-A after its r7, as three parallel
medium builders with the pilot's backtests and one critic. **The next family does not start until F1 and F2 are merged and the
SU-C card is re-signed under the new gate.** Its bar: ≤ 2 rounds, ≤ 4 h for 6–7 skills; if missed, F7 (certify `stack` × Single
skill) is next.

### Acted-on count (per-round findings → real checks / speed-ups)

| Date | Listed (checks / speed-ups) | Built with backtest | Built (rule / tool, no backtest needed) | Assigned with owner | Dropped |
|---|--:|--:|--:|--:|--:|
| 2026-10-23 22:25 | 18 / 10 (pilot r1 + r2) | 0 | 3 (rules 0a, 0b, per-round findings rule) | 25 (W0-A: checks + F3–F5; pilot session: F1) | 0 |

## 2026-10-24 · Wind-down (owner: "stop after this work, don't try anything new")

### W0-A, second phase (the five pilot-lesson checks, after the r5 PASS) — stopped at critic r7 FAIL

- **Measure.** Pilot-lesson checks built after r5 (sibling comparison, SLOT/CLIP on every matrix row, 390 card, card rulings,
  not-offered options; started 20:01, medium). Critic r6 FAIL 6 / 8 / 7; fix r6 merged 23:05; **critic r7 FAIL 7 / 9 / 7**
  (r6 D1–D3 fixed; 8/8 pilot backtests pass). Stopped on the owner's instruction; no fix round 8 without the lead's go.
  Lane total: 7 critic rounds in about 13.5 h (5 to PASS the gates, then 2 failing rounds on the pilot-lesson checks).
- **Causes.** Two blocking defects, both in how a check decides what it is comparing: (D1) the sibling and slot-clip comparisons
  count findings on multi-skill rows (mixed, sections) without tying them to a skill, so a partner skill's cell can fail the
  lane or hide its defect; (D2) `ws-spec-card --rulings-only` refreshes the body hash, so a ruling on a signed card can be
  weakened unnoticed, and precritic never runs `--check-signed`.
- **Fixes (recorded for later; not started, per the owner):** tie every multi-skill finding to its skill before comparing; never
  refresh a signed card's hash outside `--resign`; make `--strict` part of rule 0b so INCOMPLETE / SKIPPED never end
  precritic OK. **Owner: W0-A, when work resumes.** The 11 generic checks from the pilot verdict and check 12 (CL-4b) stay
  queued, not started.
- **Lesson.** A check that compares counts must first say exactly which skill each count belongs to; that is the same root as the
  pilot's 236 → 124 miscount. Recorded as one class: COMPARE_SCOPE.

### SU-C pilot — FINAL: stopped by the stop rule before critic r3; FAIL against §4.4

- **Measure.** After the interim verdict: fix r2 (N1–N8) 22:24–23:40 on mq-opus-medium (76 min); base merged 00:18;
  precritic pass 5 red only on the side-anchor class (5 matrix rows), so rule 0b blocked critic r3; **stop at 00:56** under
  §1.7 / process rule 7: D12 (r1) → N5 (r2) survived two medium fix rounds. Totals: **16:41–00:56 = 8 h 15 min; 3 builder runs
  (1 low, 2 medium) + 1 orchestrator pass; 2 critic rounds, both FAIL; 5 precritic passes; not passed.** Against §4.4: rounds
  missed (no PASS), builder runs 3 vs 1, time 8 h 15 min vs 4 h.
- **Causes of the stop.** The surviving class is engine debt outside the lane's files: in side-anchor mode the anchor pair is
  laid out 50/50 (`sheet/anchors.js:260`, `print-sheet.js:2150-2153`), so a narrow stack sits in a half-page cell with ≥ 30 %
  empty, and the approved `sub_100_regroup` and `add_50_no_regroup` show the same 6 × 32 %. **The machine check existed** (the
  coverage matrix's ex-each and sections rows at L caught it from r1); the loop failed because nobody routed the fix to the
  owning lane (mixed pages) when it was first seen at 19:41. The lane spent two fix rounds working round a file it could not
  change. N2 (lesson Warm-up at L) has the same shape: it needs the lesson composer.
- **Fixes.**
  - **Rule (lead, when work resumes): a finding whose fix lies outside the lane's files is routed to the owning lane at
    the round it is first seen, with the proposed patch.** The lane pins it as engine debt with that lane's owner and date, and
    its critic does not count it against the lane. One round is lost, not three.
  - F7 now applies: **certify `stack` × Single skill**, which means fixing the side-anchor sizing (the pilot's proposed patch:
    size the pair's columns from content) and the lesson Warm-up cell size in the engine, before any further family on `stack`.
    **Owner: mixed-pages lane (anchors.js, print-sheet.js), when work resumes.**
  - F1 (card section generated from the repo) and F2 (the nine checks + two extras) stay the conditions for the next family.
    They are recorded, not started, per the owner's stop.
- **What the pilot did prove.** The new tools work: precritic caught every regression before r2 and blocked r3 correctly; the
  sibling comparison, once fixed, separated engine debt from lane defects; the stop rule fired as designed. The family's default
  Practice pages and every screen host reached ≥ 8 by r2. What is not shown is the speed: per skill ≈ 1.2 h (8 h 15 min ÷ 7) with
  no PASS, against ≈ 1.3 h a skill and 3–4 rounds before Wave 0.

**Acted-on count, final for 2026-10-23:** listed 18 checks + 10 speed-ups (pilot) + W0-A r6/r7 items. Built and in use: rules
0a, 0b, the per-round findings rule, and W0-A's five pilot-lesson checks (sibling comparison, SLOT/CLIP on matrix rows, 390 card,
card rulings, not-offered options), backtested 8/8 but not yet passed by their critic (r7 FAIL). Assigned and held by the owner's
stop: F1, F2 (11 checks), F3–F5, F7, the routing rule above, and W0-A r7's D1/D2. Dropped: 0.

### T1 teacher mock-up — stopped at critic r6 FAIL (A 7 · B 9 · C 7 · D 8)

- **Measure** (`design/status/teacher-t1.md`). 10:04 → 02:08: **about 16 h, 6 critic rounds, all FAIL**, 6 fix rounds on
  mq-opus-medium, fresh builders from r2 under the stop rule. Lowest scores per round: r1 7, r2 6, r3 7, r4 6, r5 6, r6 7. The
  owner pre-approved the build ("I have seen enough"), so a PASS would have gone straight to a build brief; it stops here instead.
- **Causes, by cost.**
  1. **Thumbnails cost four rounds (r2–r5).** They went from hand-drawn stand-ins, to pictures, to captured DOM, to live
     rendering. Each step fixed the last round's defect and introduced a new one: decoys, drawings that contradicted their names,
     garbled SVG fonts, then crops that hide the drawing on about 1 in 5. The root was copying the app's drawing into a mock-up
     format instead of rendering it with the app's own modules from the start.
  2. **Owner design changes arrived mid-round in r2–r4** (palette, grade badge, page colour, a 40–100-skill tray, popups, weights,
     views, "Each page") and reopened screens the critic had already graded. This led to the batch rule (process rule 0), applied
     from r4.
  3. **r1 lost a round to widths.** The builder checked 1366 and 390; the critic found breaks at 1024 and 820.
  4. **The stop rule was applied at the second repeat, not the first** (chip truncation, r1 → r2).
- **Fixes (recorded; held by the owner's stop).**
  - Mock-up briefs name all five §2.9 widths and require page and in-panel overflow checks from the first build. **Owner: lead,
    brief template.**
  - Mock-ups render real content with the app's own modules (read-only import), or use neutral placeholders. Never hand-drawn
    stand-ins of real content. **Owner: lead, LESSONS_LEARNED.**
  - When a critic finding is measurable, the fix commit includes its check: the stop rule acts at the first repeat. **Owner: lead.**
  - Keep the critics' probe scripts in the lane folder (`design/mockups/teacher-2/critic-tools/`), and builders run them before
    reporting. **Owner: the T1 lane, done for r6.**
  - The r6 defects stay open: about 1 in 5 crops hide the drawing; the held % shows as "Equal" and is released silently; Single
    skill + lock drops a skill; phone headers are tall. The T1 lane lists each with its check. **Owner: T1, when work resumes.**
- **Lesson.** The lane met none of the targets, and nothing about its speed can be judged yet. Every lost round has a named cause
  and a recorded check, and the lane wrote its own per-round findings as the owner rule asks.

### Mixed pages — pilot patches and anchors round 2

- **Measure.** The pilot's engine patches (fact rows drop columns for 5–6 digit facts; preset band heading on Mixed practice):
  **critic PASS, but held**, because they break `ws-layout-unit` VA-2 on main. Anchors round 2 (no-example pages plan as off,
  tall pairs fall back, four-column side layout, twins match their problem): **critic FAIL**, with 28 anchor fails open. Stopped
  per the owner. Lane total since 10:27 yesterday: M1 PASS in 6 rounds, then two follow-on pieces, one passed-and-held and one failed.
- **Cause.** A patch passed its critic while a unit gate on main was red against it. The critic graded pages, and nobody ran the
  unit gates on the merged result before the critic. That is rule 0b's intent, but the rule names precritic and the matrix, not
  the unit gates.
- **Fix (recorded).** Rule 0b's "clean" includes the unit gates on the branch **merged with main**. **Owner: lead, LESSONS_LEARNED,
  when work resumes.**

---

## 2026-10-24 · FINAL SUMMARY (for the owner)

**Numbers (2026-10-23 10:04 → 2026-10-24 03:15 UTC):**

| Lane | Hours | Critic rounds | Result |
|---|--:|--:|---|
| W0-B process tools | 1 | 2 | **PASS**, on target |
| ws-precritic | ≈ 4 | 2 | **PASS**, on target |
| W0-defects | 3.6 | 3 | **PASS**, one over |
| W0-A checks and gates | ≈ 10 + 3.5 | 5 + 2 | gates **PASS** at r5; the pilot-lesson checks FAIL at r7, stopped |
| Mixed pages M1 | 8 | 6 | **PASS**; follow-ons: one PASS but held, one FAIL |
| T1 teacher mock-up | ≈ 16 | 6 | FAIL, stopped |
| SU-C pilot (6 skills + preset, the real speed test) | 8.2 | 2 (no r3) | FAIL; stopped by the stop rule; not merged; ≈ 1.81 M tokens |

Rounds to PASS across the lanes that passed: 2, 2, 3, 5, 6, a median of 3. That is the same as before Wave 0 (median 3 a run,
4 a lane). The target of 2 is not met yet.

**What is really faster (measured):**
- **Checking a skill.** `ws-precritic` checks one skill in 4–6 min, inside its target, and `ws-node-lint` a skill in 0.4 s. It
  caught every regression before the pilot's second round and correctly blocked a third.
- **Builder briefs.** A signed spec card is ≈ 10 k tokens, against ≈ 185 k of standards.
- **Small tool lanes** split into parallel builders with self-tests passed in 2 rounds (W0-B in 1 h).
- **Worksheets for teachers were never slow:** 0.3–2.8 s a sheet.

**What is not faster yet:**
- **Making skills.** The pilot took ≈ 1.2 h a skill with no PASS, against ≈ 1.3 h a skill and 3–4 rounds before. The ≥ 5× claim
  is not shown.
- **Rounds to PASS** are unchanged (median 3).
- **Deploy gates** are not proven to fit 30 min: session 1 takes 26–28 min, and session 2 has no clean timed run.

**Why** (the same three causes in every lane that lost rounds):
1. **The spec card did not decide what the critic graded:** inherited options, lesson data, appearances, help text.
2. **One defect survived several rounds** before anyone made it a machine check or sent it to the lane that owns the file
   (W0-A baselines, M1 repeats, T1 thumbnails, the pilot's side anchors).
3. **Work went to the critic before the merged result was clean** (the pilot's r1; the mixed patch that breaks a unit gate on main).

**Top 3 changes before the next family:**
1. **Generate the card's "hosts and roles" section from the code.** It lists every option the panel offers (inherited ones
   too), every page type with its data source, and every screen. `--check-signed` fails while any line is undecided (F1).
2. **Route cross-lane defects at first sight, and certify `stack` × Single skill first.** A finding whose fix is in another lane's
   files goes to that lane in the same round, with the patch. The side-anchor sizing and the lesson Warm-up cell are fixed in the
   engine and the pair certified before another family builds on it (F7 and the routing rule).
3. **Build the 11 generic checks, with "clean" meaning merged-with-main.** Zero-case and digit-skew predicates, answer box ≥ 4.4 mm,
   head overlap, lesson-data presence, option-help truth, an options render check, H13 on lesson roles, the presets item check,
   wrongAnswer fits its slot, and operator at a line end. Precritic, the matrix and the unit gates must all be green on the branch
   merged with main before any critic.

**The loop (owner rule):** today's per-round lists named about 30 automatic checks and speed-ups. Seven are built and in use: rules
0, 0a and 0b, the per-round findings rule, the fair browser-slot queue, the gate-sweep gaps, and baseline invariants with a self-test.
W0-A's five pilot-lesson checks are built and backtested 8 / 8 but have not passed their critic. Everything else has an owner and
is held by the stop.

**One deviation to note:** tonight's lead-side changes (HD-5a strand tab removed, CL-11a number tabs only, CL-4b top-of-box with
an L-TOPSTART lint) were made by in-session builders **without a critic**. Under the owner's rule that everything passes at ≥ 8
by an independent critic, they need a critic round when work resumes, before any deploy.
## Per-round findings
### Mixed practice M1 — rounds r1–r6 (lane `mixed-m1`, 2026-10-23)

Result: PASS at r6 (16 pages, all ≥ 8). Target was ≤ 2 rounds; it took 6 (r1–r3 FAIL, r4 14/16, r5 and r6 PASS on the changed pages).

**Automatic checks** (finding → proposed check; did an existing check exist that should have caught it?)

| Round | Finding | Proposed check (backtest) | Existing check? |
|---|---|---|---|
| r1 | Size S printed the L page (20 problems, the same as L, fewer than M) — LESSONS L1 | Problems S > M > L per look, on every multi-size render — **built**: `sheet/mixed-page.check.cjs` (size ladder) | No. L1 is known but has no general machine check; `ws-print-lint` does not compare sizes. Should become a print-lint rule for every role |
| r1 | Two templates (legacy `sub_facts` and kit `fact`) in one band; rule 3.7 mm lower, ones off by 2.4 mm | One template per mixed band; rule y and right digit edge equal within 0.3 mm across a shelf — **built** (mixed-page check; `mixedClass` refuses legacy) | No |
| r1 | Repeated answers and turnarounds in one skill's share (L10) | `pageRepeats(items)` (exact / turnaround / related) — **built** (pure, in `sheet/interleave.js`, used by the mixed-page check) | No; L10 has no machine check outside this lane — should be a print-lint rule for every page |
| r2 | Doubled quiet letters `aa.`…`pp.` past 26 items (CL-13) | Label regex `/^([a-z])\1+\.$/` fails — **built** (mixed-page check). Belongs in `ws-print-lint` for every role | No |
| r2 | Related facts give each other away (13−6 / 13−7; 8×10 / 80÷10) | Family keys in `pageRepeats` — **built** | No |
| r3 | Exact repeats on the 2-skill S page: the deal's last pass dropped every uniqueness rule silently | `pageRepeats` on every mixed render + per-rung counts (`dealtAs`) — **built** | No — the r2 fix was checked on 20 seeds of the *critic set* only, not on a small-supply page; the check scenarios now include a small pool |
| r3 | I Can M printed the S page (k chosen with no digit floor) | Digit pt ≥ the size's working digits (TY-30 floor) — **built** | No |
| r3 | I Can L 3 across, fill 0.46 (TY-31) | Fill within 55–75 % or a note — **built** | No |
| r3 | Track count from the probe, not the dealt items | Tracks = widest number on the page — **built** | No |
| r3 | Tabs 4 mm / 8 pt at 20 pt digits (CL-31) | Tab size from the ladder digit size — **built** | No |
| r4 | Fill-on repeats clustered (one fact 4 times, twins on one shelf) | Per-skill fact-pair counts differ by ≤ 1; no identical fact twice on a shelf — **built** | No |
| r4 | Empty bordered cell on a short page (PG-15) | Every bordered cell holds a problem; trailing area unruled, inside a rectangular frame — **built**. L-CELL (PG-15) exists in `ws-print-lint` but did not flag it: **it should have** — check why L-CELL missed a bordered empty `ws-cell` | Yes (L-CELL / PG-15), missed it |
| r4 | Daily M 5 across vs I Can M 6 across (least-overfill rule) | Same k across looks when the lattice allows; rule gap ≥ 6 mm — **built** (gap) | No |
| r5 | Note wording / fill figure disagreed between meta, table and drawing | Note figures equal the drawn measurement within 0.5 % — **built** (`drawnFill`) | No |
| r5 | A page moved by a rule change (weighted 1:3 M) after it had passed | Re-render every page whose plan hash changed since the last critic; the critic sees only fresh renders — **process**: hash plans per page, list "changed since last grade" | No |
| r6 | CL-32: tab width varies with the label's digits within a section (pre-existing, every page) | Equal tab widths per section — proposed for `ws-print-lint` (checks owner) | No |

**Speed-ups** (what cost time → smallest change)

| Round | Cost | Smallest change |
|---|---|---|
| r1 | Critic could not run `ws-grade-render` (auto-mode denied it: the script deletes temp PDFs; no `--help`, so `--help` ran a real render) | Give `ws-grade-render` a `--help` that exits, and keep temp files in the scratchpad; critics grade builder renders by default (done from r2) |
| r1–r3 | Three rounds on the same defect classes (repeats, size ladder) because each fix was verified on the critic set only | Brief every first build with the scenario matrix up front (small supply, both looks, all sizes); the lane now has `mixed-page.check.cjs` — it should exist *before* the first critic, written from §3.4 |
| r1 | The critic set was not available (only the four operations share a size class; one was legacy) — found by the builder measuring ~180 skills | The plan's critic case assumed four families share a class; record per-template size classes in the catalogue so a lane can pick a critic set in one lookup |
| r3→r4 | The §1.7 stop came one round late (repeats survived r1→r3) | Count defect *classes* per round in the status file as they come in; stop at the second survival automatically |
| r4 | `mixed-page.check.cjs` takes ≈ 1 h serially | Run it in 3 parallel parts (done); give it `--quick` (5 seeds, one look) for fix rounds and the full run before the critic |
| r4–r5 | Owner rulings arrived mid-round (fill, families, PG-15) and were applied mid-round | Process rule 0 (batch design decisions) — now in force |
| r5 | One page changed after its pass and was not re-rendered, costing a follow-up spot-check | Plan-hash diff before each critic (above) |
| r6 | Fixer edited note wording after its last full check; the lead re-ran the fill scenarios (≈ 50 min) | A fixer's last commit must be followed by the quick check; the report states the commit the check ran on |

### Anchor engine fixes (pilot E1–E3) — critic round 1, 2026-10-23: FAIL

Side pages of add_10k / add_1k 8 on every criterion (E1, E2, E3 fixed there); 6 of 16 pages ≤ 7, all defects pre-existing
on anchor-mode pages. Rebuild at Opus medium (failed round).

**Automatic checks**

| Finding | Proposed check (backtest) | Existing check? |
|---|---|---|
| Sections-anchor problems centred down the cell (CL-4) | E5 top start and E3 bands in sections mode too | E5 existed but ran on side only — scoping gap |
| A skill with no workedSteps changes the page in anchor mode (sub_1k: forced 2 columns, 4 columns for 6 items) | plan(anchors, no examples) == plan(off) | No — `anchors.check` skipped these pages (`if (!r.n) continue`) |
| mult_chart_easy side pair overflows the page by 80–90 mm | Any overflow > 0.5 mm FAILS; no `KNOWN_E2_SIDE` allow-list | E2 existed but its allow-list downgraded it to WARN — allow-lists must not hold overflows |
| The key's bold leaks onto the anchor (not a facsimile) | Computed weight / colour of `.mq-anchor` glyphs equal on pupil and key | No (L-ANCHOR checks markup, not computed style) |
| Step lines wrap before "=" | No rendered step line starts with "=" (Range line boxes) | No |
| Empty grid area in a section with fewer items than columns × rows | Grid-hole check | No |
| Kit-wide: stack cells centre content vertically on every page type (CL-4, owner ruling) | A kit-wide top-start rule in `ws-print-lint` | No — raised with the lead (not this lane's to change) |

**Speed-ups**

| Cost | Smallest change |
|---|---|
| Only M rendered; S and L could not be graded (rubric grades S and L in full) | Render S, M and L in the same run, every time (now in the r2 brief) |
| Scope proof by eye | Hand the critic a before/after pixel-diff box per page and the per-cell band numbers (`bands.py`) |
| No anchors-off baseline to compare a no-example skill against | Render an anchors='off' baseline per skill |
| The round-1 fixer built at low on an uncertified pair (anchors side layout) | Rule 0a: first builds on an uncertified pair run at medium |

### Anchor engine fixes + pilot patches — critic round 2 (on the merged tree, 6640347), 2026-10-24: FAIL — lane stopped (owner)

Pilot patches PASS: fact-rows sub_100k / sub_1m at S and L (5 × 6 at 18 / 16 pt, 3 × 5 at 28 pt, all keys correct) and the
preset band heading ("Multiplying"). Anchor spec items hold (step numbers ≥ 8 pt, no "=" line starts, key does not bold the
anchor, twins match the problem, grey newest marks, no-example and over-tall fallbacks pixel-identical to anchors-off, the
four-column layout on add_50). Failing pages: add_10k side L (C3 4: 6 pages, one pair a page), add_10k sections S (C3 5: the
lone block takes 1 row of 4, 2 problems spill), add_50 side M (C3 5: E4 real — a second page), add_50 side S and add_10k
sections L (C3/C4 7: the grid's bottom frame does not print). Open low items: "Thousands: 3 = 3." bring-down wording, Say-line
orphan at L, sections band shows headings the problems lack (owner: does ruling B cover the band?), restating band state,
Mixed key leaves × carry boxes empty, a carry box on add_50_no_regroup (pre-existing), exchange-mark room on 5–6-digit fact rows
under CL-4b (owner), band instruction for presets.

**Automatic checks**

| Finding | Proposed check (backtest) | Existing check? |
|---|---|---|
| add_50 M: a second page from the pair-height estimate | E4 caught it — keep it a FAIL, never waive as drift; plan from the print-media measurement | Yes (E4), reported as "drift" by the builder — should have blocked |
| add_10k side L: one pair a page, 46 % empty twin | Items per page vs what the measured pair heights allow; H13 on side twins at L | No |
| add_10k sections S: lone block not filling the page | blockPlan assertion: one block fits → rows = min(fit, ceil(6 / cols)); warn when pages > anchors-off pages + 1 or a page < 50 % used | No |
| Bottom frame not printed (4 page pairs) | Raster check on the PDF: the outer frame closes at its lowest point (~20 lines of Python) | No — L-OVERFLOW and the DOM say the border exists |
| Anchor content 0.1 mm past its cell | Content bottom ≤ cell bottom − 2 mm pad | Partly (E2 at 0.5 mm) — tighten to the pad |
| "N = N." step lines; orphaned last word on the Say line | String / line-box checks in the anchors check | No |
| E5 (CL-4b) noisy on add_50 S | Fix E5's write-above classifier | E5 exists (WARN), misclassifies |

**Speed-ups**

| Cost | Smallest change |
|---|---|
| The critic measured by hand what a driver could table | One driver: render + measure (bands, overflow, page fill, frame closed) + anchors-off diff, writing a table |
| Page-count regressions found only by the critic | Page-count table (anchors vs off) in every render run; > 2× off is an instant flag |
| A builder labelled a real E4 failure as "drift" | A FAIL line in a gate is never re-labelled in a report; the report lists every FAIL verbatim |
## Per-round findings

### pilot-su-c · critic r1 (2026-10-23, FAIL)

**Automatic checks** (critic r1 findings a machine could measure):

| Finding | Class | Rule | Proposed check | Backtest | Existing check that should have caught it |
|---|---|---|---|---|---|
| D1 zero cases flood 2-digit pages (66/120 on sub_50) | CONTENT | card §9.4, P-1 | ws-content-audit: per-skill rate of zero-case items (a column leaving 0, n − 0, answer shorter than minuend) ≤ a declared cap unless `zeros:on` | pilot commit 27577cf FAILs, ff471fd passes | none |
| D2 place heads off at the default level | SCAFFOLD | WDS VA-30/32 | print-lint L-SUPPORT: a stack whose skill declares `heads` structural must print `.head` at the default level | 27577cf FAIL / ff471fd pass | none |
| D3 answer box 4.06 mm (< 4.4 mm) | SIZE | TY-21 | print-lint L-ANSAREA: every answer-strip segment ≥ 4.4 mm wide | 27577cf FAIL / ff471fd pass; also flags addition:add_three stacked (a true positive) | none |
| D4 lesson uses the fallback (regroup warm-up, steps ≠ items) | LESSON | H3, L6 | ws-node-lint: every skill reachable as a Lesson has a prereqs.js entry, or the lesson role is refused for it | 27577cf FAIL / ff471fd pass | none |
| D5 screen focus not on the ones box, 390 card clips (comma text) | SCREEN | SP-20, H6 | ws-screen-slots: first focused slot is the ones slot on every stack item; ws-chromebook-fit at 390 on 5-6 digit stacks | 27577cf FAIL / ff471fd pass | ws-screen-slots / ws-chromebook-fit SHOULD have (they passed: the 390 card is not in their sample, focus order not checked) |
| D6 legacy `band` option offered (routes to the legacy cell) | OPTIONS | H4, H3 | ws-options-verify: every option value of a kit skill renders a kit cell (no legacy fallback) and stays in the skill's band | 27577cf FAIL / ff471fd pass | ws-options-verify SHOULD have (checks the promise, not the cell kind) |
| D7 heads collide at 5-6 digits | INK | H2 | print-lint L-OVERLAP: bounding boxes of neighbouring `.ws-stack .head` text never intersect | 27577cf FAIL / ff471fd pass | none |
| D8 preset instruction / narrow band | CONTENT | P-29 | ws-presets-unit: a preset's items carry the preset's instruction key; its operands span the preset's declared band | 27577cf FAIL / ff471fd pass | ws-presets-unit SHOULD have (it checks opening, not the dealt items) |
| D9 wrong answer longer than the strip | KEY | AK-1 | ws-providers-unit: wrongAnswer fits the item's answer slot | unit fixture | none |
| D11 option label promises items never dealt | OPTIONS | P-31 | ws-options-verify: the label's example items are dealt within N seeds | fixture | none |

**Speed-ups** (what cost time in r1, and the smallest change):

1. **The critic started before the pins were checked** (orchestrator error; the lead ruled r1 a failed round). Fix: rule 0b, now written. Owner: done.
2. **My first sibling comparison was wrong** (236 vs a true 124): the matrix LOG prints at most 6 counts a row. Fix: the matrix gets a documented `--out` run file as the only comparison input, plus a `ws-coverage-matrix --compare-with <skills>` mode that does the sibling comparison itself. Owner: W0-A (checks).
3. **The card was silent** on heads-on-by-default vs the support level, lesson data (prereqs.js), the legacy `band` option, and the screen comma path. Most r1 points were lost here. Fix: the spec-card generator adds a "Hosts and roles" section (lesson data present? options inherited from a legacy P11 loop? screen path for comma text?) from the repo. Owner: W0-process (card tool).
4. **Builder strength**: low effort on an uncertified pair (stack × single had no certificate). Fix: rule 0a, now written. Owner: done.
5. **Browser-slot waits**: precritic 22 min a pass, of which the coverage matrix is 21 min; three passes ran. Fix: precritic `--rows-from <red list>` to re-run only the red rows after a fix. Owner: W0-A.
6. **check-signed fails after a correct build** (card §7 lists live options). Owner: W0-process (routed by the lead).

### pilot-su-c · critic r2 (2026-10-23, FAIL)

**Automatic checks:**

| Finding | Class | Rule | Proposed check | Backtest | Existing check that should have caught it |
|---|---|---|---|---|---|
| N1 2-digit dealer skewed (top ones 9 on 39/120; 49 ×4 on one page; the zero item always at index 7) | PATTERN | L10, P-10 | ws-content-audit: per-digit and per-value frequency within ±2σ of uniform over the valid set; no value > 2 a page; position of a seeded case not periodic | pilot tip FAILs | ws-content-audit's repeat/cycle rule SHOULD have (it checks answers repeating, not digit skew or a fixed position) |
| N2 lesson Warm-up fact cell 43-59 % empty | SPACE | H13 | print-lint H13 applied to lesson Warm-up cells | pilot tip FAILs; sub_100_regroup 38 % passes | print-lint H13 SHOULD have (does not reach lesson Warm-up cells) |
| N3 option panel help false (level 2 named, not offered) | UNTRUE_TEXT | P-31 | ws-options-verify: every level / value named in a help string is offered, and its described effect is visible (heads on/off) | pilot tip FAILs | none |
| N4 "Across" breaks the page (equation wraps, key digits over the subtrahend) | CLIP_OVERLAP | H2 | ws-options-verify renders every offered appearance value through print-lint (not only the promise) | pilot tip FAILs | ws-options-verify SHOULD have (checks the promise, not the render) |
| N5 side anchors at L, empty band 32 % (D12 class moved) | SPACE | H13 | already caught: the matrix single/ex-each L row; it was pinned as class (a) | — | the coverage matrix DID catch it; the pin (my class (a) at L) was wrong: (a) is confirmed at S only |
| N6 "line up" vocab picture wraps with a dangling minus | VISUAL_DESIGN | TY rules | print-lint: a line that ends in an operator glyph | fixture | none |
| N7 a line break inside an equation in step 3 | STEPS_LAYOUT | C1 | print-lint: a wrapped line ending in "−"/"+"/"=" inside a step | fixture | none |
| N8 HTh / TTh heads 0.74 mm apart at S | CLIP_OVERLAP | H2 | print-lint L-OVERLAP with a 1 mm minimum gap between head labels | fixture | none |

**Speed-ups:**

1. **Fix round 1 added new surfaces (lesson data, wide tracks, heads on screen) and nothing checked them before the critic.** N2, N4 and N6 came from fix-r1 changes or surfaces it newly exposed. Smallest change: precritic `--role lesson` plus every offered option value at S and L on the touched skills, run in the fix round's own report.
2. **One wrong pin**: class (a) was pinned at L, where the siblings show 0 (N5). The rate table measured S only. Smallest change: the rate table measures every size it pins.
3. **The dealer was rewritten in the fix round without a distribution check** (N1). Smallest change: the content-audit predicate above, run by the builder.
4. **Critic wall time 32 min, ≈ 360k tokens a round**: fine. The cost is the round count. Two rounds of the same family each found 4+ card-level gaps (the across appearance, the option help, lesson Warm-up form), so the card is the cause: the card needs a section listing every option and appearance the panel offers, inherited ones included (`_ap4*` patches), with the decision for each.

---

## Per-round findings

### Wave 0 part A (gates lane) — critic rounds r1–r5 (2026-10-23)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| r1 | FAIL 6 / 8 / 6 (D1–D8) | **A1 "checked nothing" self-check in every gate**: unknown `--skills` / `--category` / `--rows` and 0 checked items must FAIL (D3, four gates printed OK on nothing) — a shared helper in `tests/lib` so new tools get it free. **A2 verdict lint for runners**: SKIPPED / NOT YET never ends a run OK (D2). **A3 baseline-grain check**: a baseline pins findings by key, never a count (D5); a test that a swapped finding fails, for every tool with a baseline. **A4 per-skill pins only** (D6). **A5 plan-flag coverage**: grep the plan's named flags (§1.4, §1.6.7) against each tool's usage text (D7 missed: H8 multiple choice). | Brief every new tool with the cross-cutting contract up front (exit codes 0/1/2/3, INCOMPLETE, unknown-id FAIL, key-based baselines, run-file fields): r1–r4 found the same contract gaps tool by tool. Give interface contracts between tools in the brief (matrix ↔ deploy runner) — done from r1 on, it removed merge rework. |
| r2 | FAIL 7 / 8 / 8 (D1) | **A6 state-fold property test** for any tool that reads run history (newest-only reads let red rows vanish). | A defect in shared state logic needs the invariants written first; fixing symptoms took r2→r4 (three rounds, one area). Rule: on the 2nd defect in the same area, brief the root cause and a property test (done at r3). |
| r3 | FAIL 7 / 8 / 8 (D1) | **A7 baseline invariants I1–I5 as a reusable property test** (pin-new-only, verdict before pin, no re-pin by a nightly) — applies to node-lint, options-pin and matrix baselines alike. | Same as r2: escalate to "root cause + invariants" one round earlier. |
| r4 | FAIL 7 / 8 / 8 (D1, D2) | **A8 deploy-list time budget**: `ws-deploy-gates --list` sums each gate's last measured seconds per session and FAILS when a session exceeds 30 min (would have caught the options pin auto-joining session 1, and session 2's 33.6-min floor). **A9 fold-order mutation in the property test** (sort by name vs `finished`). | Lead integration rule: a "switch on when the tool exists" line must be reviewed at merge (D1 was the lead's merge). Time each gate once and keep the table in the runner so rebalancing is arithmetic, not a 90-min timed run. |
| r5 | **PASS 9 / 9 / 8** | Nits → checks: **A10** reject run files with a future `finished` (clock skew); **A11** legacy run files (no `baseline` field) clear nothing after a cut-off; **A12** options-pin `--resume` keyed by commit. | Run critics on the narrowest scope (r5 scoped to "r4 defects + regressions" took 10 min vs 29 min for r1). Timed deploy runs in parallel child sessions: three sessions × 3 runs in ≈ 1.5 h wall instead of ≈ 4.5 h serial. |
| r6 | FAIL 6 / 8 / 7 | **A13** every rule-0b tool must judge unpinned rows too (a "status filter" test: a fixture with only PENDING(no-baseline) rows must still be compared); **A14** every new screen probe is run on the approved siblings before it gates (a "siblings clean" self-check: an approved skill failing a new probe means the probe is wrong, not the skill); **A15** partial-scope = INCOMPLETE for any scoped check. | Run a new check on approved siblings in the builder's own loop (would have caught D2 before the critic); slot-clip costs ≈ 19 min of a precritic — batch its print-lint jobs with the matrix's own render (one render, two lints). |
| r7 | FAIL 7 / 9 / 7 (D1, D2) | **A16** multi-skill rows: a finding is attributed to the skill whose cell carries it (`data-ws-cell` + page/cell), partner findings never block a lane; **A17** a signed card's rulings are hashed under its signature (weakening a ruling or emptying `notOffered` voids the signature), checked by precritic. | Brief rule 0b tools with the multi-skill case up front (partners seeded per row differ by skill); have precritic run `ws-spec-card --check-signed` on the lane's cards. |

### Lane S1 (card gate + 11 generic checks) — critic rounds r1–r2 (2026-10-24)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| r1 | FAIL 7 / 8 / 7 (D1–D3) | **ws-precritic-plan** (built): every backtested check must be planned by `ws-precritic --skill <its skills>` (D2); run each new per-skill gate on one skill of every kit family before the critic (D1); a fixture backtest only where no real commit pair exists (D3) | three parallel builders on disjoint files; union backtests.json by row id at merge |
| r2 | **PASS 9 / 9 / 8** | stale-pin report for pinned findings (N-r2-3); precritic-plan coverage for gates whose rows name no skill (N-r2-1) | narrow r2 scope (fixes + regressions) in 21 min; one real precritic run of an approved sibling and `--role lesson` on the merged tree before the critic caught 4 of the lane's 5 setup traps |

Details and the reflection: design/status/s1-checks.md.

## 2026-10-30 · lessons-phase0 r1 (FAIL, min 3) — per-round findings
Automatic checks and speed-ups: `design/status/lessons-phase0.md` "Per-round findings". Headline: 5 of 13 content defects
(D2 D3 D5 D7 D8) are prerequisite-item choices no gate deals and reads; 2 (D6 AK-4, D9 H13) were measured by existing tools
that are not blocking on the lesson path. Lane paused by the owner after r1; fixes assigned to the r2 builder when resumed.

### Lane lessons-6-7 (detailed lessons 6 + 7) — builder rounds before critic r3 / r1 (2026-10-30)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| L6 fix-r4 + L7 build-r2 (parallel worktrees, 17:45–19:20Z) | gates green on both lessons (L6 49/49 incl. new E41; L7 all E rows); precritic --role lesson red only on main's `placevalue:more_less_10` L-OVERLAP | **E41** (built, backtest `e41-relation`): every relation a teacher page states is true of its numbers. **Proposed:** `ws-detailed-lesson` deals `checkQuestion.ref` and FAILS when the online choice count ≠ the board's A–D count (r2 D2 and the same gap in L7, both found by hand); E30-style scan for bare 4+ digit numbers on teacher pages (n3/n9). | **Gate drift after an owner ruling**: the 2026-10-23 kit rulings (CL-4b top cells, CL-11a number tabs) turned E9b/E11/E29 red in all 5 PASSED lessons and nobody saw it for 7 days. Rule: the change that lands a kit ruling runs `ws-detailed-lesson --check` on every passed lesson (proposed: add them to `ws-deploy-gates`). Parallel builders on disjoint file sets merged with 3 trivial conflicts (codes pinned in disjoint ranges ZA–ZE / Y7–Y9 by instruction) — keep doing it. Precritic `--role lesson --size S` waits on the 2-slot browser runner (796 s, 370 s queued): run it alone, not under a 580 s wall. |
| Critic L6 r3 + L7 r1 (one critic, both lessons, 16 min) | **L6 PASS 8/8/8/8; L7 FAIL 8/7/7/7 (D1 chart zoom fallback, D2 family repeats, D3 script vs P5)** | chart-sizing FAIL when `chartPage` falls back (D1); E24 keyed on the unordered × / ÷ family + story frame, backtest `e24-family` (D2); "no X" script line vs page text (D3); T1 Flow word = Chunked when chunks; every pool place printed somewhere; bank grammatical number; Say frame without the operation word | L7's builder self-review missed all three blockers: each is a silent fallback or a gate whose rule text is wider than its key. Rule: a gate that names a rule gets a backtest row that fails on that rule; a layout fallback reports itself. One critic for two lessons cost one critic's wall time (16 min) — keep pairing. Owner paused the lane after this round: L7 fix round is the hand-over's first item. |

### Lane pdf-preview (fast full print preview) — build-1, critic r1, fix r1 (2026-10-31)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| build-1 (60 min) | gate green; 4 self-found defects (cold page 1 slow, PDF count 0, 150 px frame, page-1 swap) | each became a `ws-pdf-preview` step (timing, pymupdf count, layout backtested, firstSame) | Building it in the lane session (no hand-off brief) saved a builder round; the lead's screenshot query cost 10 min — gate a whole-page side-by-side up front |
| critic r1 (18 min) | FAIL 8 / 6 / 5 / 6 (D1 Esc regression, D2 focus/inert, D3 cold speed, D5 count, D6 DOM-only parity) | Esc before/after; Tab trap + inert; wall-clock CDP press; pupil pages by Name line; pixel parity with backtest; print-time font read | D1/D2 were "the dialog in context" defects the builder never exercised: every new overlay gets the screen's own Esc/Tab steps in its gate from the start. Gate-building traps (screenshot/clip/captureBeyondViewport/A4 px) cost ~25 min: now in LESSONS_LEARNED |
| fix r1 (70 min) | gate green incl. pixel parity 0.000–0.002 %; cold whole set 4.1 s at 4× (waiver asked) | — | page-1 reuse cut one engine call from every Print (−1 s at 4×) |
| critic r2 (13 min) | FAIL 9 / 7 / 8 / 8 (D1 page 1 slow when pressed during the background build) | presses at +300/+900/+1500/+2500 ms after page 1, wall clock, mouse move first | A gate that samples only "at once" and "after it finished" misses the middle: time every async screen at several offsets inside its busy window |
| fix r2 (25 min) | gate green; page 1 0.15–0.28 s in the busy window | — | quiet-before-background rule (1.5 s / 1 s) for any background engine work on a teacher screen |

### Lane visual-quality — build, critic r1 (2026-10-31)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| build (library + 2 fixes, checks, fixer) | gates green; precritic red only on sibling-compare (new template) and the unsigned card | ws-visual-quality VQ-REP / ONEANSWER / LIVE / TITLE / NOLEGACY built, 10 backtests PASS | Checks were built in a parallel worktree while the library was built: no file overlap, one clean merge — keep doing it |
| critic r1 (19 min) | **FAIL**, min 5 (C1 card-390 target, C3 story lessons, C3 L side examples) | F1 L-DENSITY H13 on precritic's `--skill` path at S/M/L; F2 `ws-columns --sizes` incl. tests; F3 `smallTargets > 0` on card-390/820 fails precritic; F4 lesson `check.problems` fails precritic; F5 L-LEAK singular unit beside an empty slot; F6 no "key word" in word-skill lesson strings unless `wpCues`; F9 repeats keyed on the sorted triple; F12 L10 cycle check extended to the story schema (full table in critic-r1.md) | **Precritic was not clean in substance:** F1/F3/F4 were measured by the renderer but did not fail precritic — the fix round must make them fail it (backtested), so the next critic cannot start on them. Lesson content was not in the lane brief although lessons are a pass-bar page: name the lesson packet in every skill lane's scope. Render time ~20 min per critic: a pass-bar `--roles` preset and an `emptyBand` in meta.json would halve it. The bar ruling (F13) was a card gap — settle drawing choices on the spec card before the build |
| fix r2 (Opus medium, 15:40–17:57) | every blocking finding fixed; precritic green except sibling-compare + unsigned card | **Built:** print-lint H13 now measures in-place cells to the drawn edge (backtest `vq-r2-inplace-h13`); `ws-grade-render --gate` turns measured overflow and small targets into a verdict and runs on every precritic `--skill` scope (backtest `vq-r2-render-gate`) — the two misses that let r1 start | Layout changes kept opt-in (`footprint.inPlace`, only the two new cells) so approved skills need no regression run. Two 30-min precritic runs per fix round: run precritic once at the end, focused unit gates while fixing |
| critic r2 (24 min) | **FAIL**, min C1 4 (fact_family_sort lesson with familyChart on overflows); all 11 r1 blockers fixed; every default practice page / test / host ≥ 8 | N1 the render gate WAS red on the option-on lesson — option values are not on precritic's path: run `--gate` for every offered option value of the skill; N3 options a card proposes to hide should be graded as hidden or fail precritic until ruled; N4 a True-or-False / Reason-It key check: the drawn value equals the role's shown value | Option builds must render every role (incl. lesson) with the option ON before handing back; budget cap forced a narrow fix round (N1–N4 only) |
| fix r3 (Opus medium, 16 min, budget-capped) | N1–N4 fixed; gates green | — | One narrow brief + one precritic run at the end: 16 min, the cheapest round of the lane |
| critic r3 (final, narrow) | **FAIL** on one page: Reason-It at L (C3 5, C2 7: one item per page after N4 stacked B under A, story printed twice — N12); N1–N4 fixed, 56 key items right, regression spot-checks ≥ 8 | A role-capacity check: a fix that changes a role's item drawing must re-run that role's page fill at S/M/L (`ws-print-lint` L-DENSITY H5 on reason-it) before hand-back | The fixer rendered Reason-It at S only; render every size of a role you change |
| fix r4 (N12, 5 min) + critic r4 (5 min) | **PASS**, lowest 8 | VQ-ONCE built (Reason It prints its story once; backtest `vq-once-reason-it-story`); proposed: a gate failure when a page holds 1 item where 2 fit | `ws-grade-render --help` starts a full render (no help branch) — add one. Lane total: 4 critic rounds (target ≤ 2): r1 lost to precritic not failing measured defects (fixed, backtested), r2 to an option never rendered on the lesson, r3 to a fix that changed a role's fill at L unrendered |

### Lessons 6-7 merge follow-up: teacher share link (fixer, 2026-10-31)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| post-merge ws-teacher-wrm red | detailed lessons 6 and 7 Practice links de-duplicated skills (lesson 6: 7 of 14 uses, 11 option sets lost) | **ws-teacher-wrm on `ws-precritic --role lesson`** (added; the miss: the lessons lane ran only its own gates); gate now compares the link use by use; backtest row `detailed-link-every-use` (commit-pair, `--grade 4`; ws-teacher-wrm honours MQ_ROOT) | scope the backtest with `--grade` (the full sweep takes ~15 min); a gate that reads a lane's data file belongs on that lane's path (LESSONS_LEARNED process rule 9) |
| pupil side of the link (builder, medium: core option store) | the link carried all 14 uses, but a pupil opening it played lesson 6's `placevalue:value` with its first use's options only (7 of 14 uses never dealt; lesson 7: 5 of 15) — the queue and option store key by `category:skill` | **ws-lesson-link-uses** (new, ~5 s a lesson): a pupil opens every detailed-lesson link that repeats a skill, presses Start Playing, deals 3 rounds; every item must match one of its skill's uses and every use must deal. On `ws-precritic --role lesson` and `--teacher`; backtest row `pupil-link-every-use` (39ecfb28 FAIL, c072216d OK) | the previous round checked only the encoder ("decodes to skills.used"), not what a pupil is dealt: a share-code fix is done when the RECEIVING side is gated too (round trip to items, not to codes). A focused 5-s gate backtests in 16 s, against ~15 min for the ws-teacher-wrm sweep |
| checker r1 on the pupil-side fix: **FAIL** (correctness 6, coverage 7) | D1 a repeated skill's default use encoded with the other use's options (encoder fell back to the store); D2 stale `uses` replayed by "Play with last settings" after the pupil removed a skill / edited options; D3 `generateQuestionFor` custom_mixed overwrote the use's options with the pool's and the deck ignored the seed; D4 identical repeats (XX2-XX4-YY) played from the deck | `ws-lesson-link-uses --stage codec / stale / seeded / weights` (one stage per defect), backtest rows `link-default-use`, `link-stale-uses`, `link-seeded-uses`, `link-identical-repeats` (7666cb47 FAIL, 8a31e1e8 OK); `ws-teacher-wrm` now compares default uses against {} | the builder tested only the happy path of its own new state (the link, start, play). Rule: a fix that adds state carried beside the queue tests its LIFECYCLE — the encoder's other branch (no opts), the state after the set changes, the seeded/page entry point, and the inputs that must NOT take the new path. Writing the 4 checks first and watching them fail took 10 min; each backtests in 3–13 s |
| Lane D restart r1 (port + ÷ 10 cols + merge + critic, 2026-10-30/31, ~9 h wall, ~$164) | **FAIL all four fact skills** (bracket arc R1-1, lesson regression R1-6, shared-role defects R1-3/5/7/8/9–14) | L-OVERLAP ARC-INK (R1-1); L-DENSITY GRID-EVEN (R1-2); L-KEY "Answer Key" header (R1-3); L-STEPS-ITEM (R1-5/14); golden diff of lesson packets after any port + L-OVERLAP SECTION (R1-6); ws-columns --sizes on mixed-practice (R1-7); pre-skill-check fill floor + prerequisite check (R1-8); H13 counting grey cues as hints (R1-13); ws-screen-slots one digit size per worksheet (R1-16); precritic plan adds `--opts divForm` × role × S/L (R1-15) and `--supports all --size S` (R1-4) | **Critic ran with precritic red** (owner deadline: one round before the pause) — 9 of 16 findings were already red in gates; rule 0b would have saved the round. **Shallow clone hid the merge base** (the first conflict count was wrong): unshallow before mining a branch. **Parallel builders on disjoint files** (port vs ÷ layout) merged with 2 trivial conflicts — keep. **The port broke a sibling builder's code** (B moved `rowTrack`, A's side still called it): run ws-layout-unit right after every merge of two builders. Precritic waits on 2 browser slots shared across sessions: run gates directly when slots are busy. |
| Lane D restart r2 (2 parallel fix builders + 2 closing builders + critic, 2026-10-31, ~7 h wall, ~$118 ≈ 4.2 %) | **FAIL all five** (R2-1 arc crowds the divisor at 10 cols; R2-2 mixed page 56 of 70 on some seeds; R2-3 probe last row widened; R2-4 think box overflow; R2-5 add Review M H13) | ARC-INK both sides + 96-dpi raster separation (R2-1); L-DENSITY COUNT-FITS over seeds 1–24 (R2-2); GRID-EVEN on every grid + fact-probe × divForm on precritic (R2-3); L-OVERLAP TEXT-FRAME (R2-4); precritic `--role all` S/M/L for family rounds (R2-5) | **Checks written for the instance, not the class** (3 of 5 findings slipped through the lane's own new checks). **Precritic took two extra closing builders** (~$40) because the fix builders ran only their own gates; brief fix builders with the full precritic command they must leave green. **Stop-loop:** the arc defect survived two medium rounds (dividend side, then divisor side) — next builder gets the root-cause brief (place the arc from both neighbours' ink, measured at 96 dpi raster) and the check first. |
| Lane D restart r3 (1 fix builder + 1 closing builder + critic, 2026-10-31, ~3.5 h wall, ~$30 ≈ 1.1 %) | **PASS 4 of 5** (add/sub/mult_facts, div_facts_long); div_facts FAIL on R3-1 (supports-all answer zone shifts between rows) | precritic print-lint --supports all on More practice / Test / Review, not Independent only (R3-1; SCC-T10 already fires) | **A short, check-first round on a hard cap works**: one builder, five fixes, each with its check, then one critic. **Owner reversal mid-build** (bracket 8 → 10 columns) cost one revert and a card re-sign: show the owner the measured picture BEFORE building a ruling change. **A "known red" assumed shared was ours** (R2-5): the page-types lane proved it on main in minutes — cross-lane checks before pinning. **A gate scoped to one role again missed a defect** (R3-1): role coverage of new gates should default to every role the skill prints on. |
| Lane D restart R3-1 fix (1 builder, 2026-10-31, ~45 min, ~$12) | R3-1 fixed (SCC-T10 0 everywhere); critic NOT run: widened supports rows red on pre-existing findings | the widened rows themselves (every role × every single support) — they found RP-1/GRID-EVEN/H13/CL40-INK that were on the page since before r3 | **A gate that finally covers a surface finds its old debt** — budget a fix slot when widening a gate, or widen gates at the START of a family (before the first critic), not after the third. |

### Lane chromebook-speed — build (2026-11-02)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| build (lane session, ~2 h 40 m) | startup 269 -> 185 modules, 2.90 -> 1.73 MB gzip; pupil first visit 10.85 -> 6.82 s (-37 %), later 2.00 -> 1.49 s; play-through restyle storms fixed (ink 21.6 s -> 4.4 s CPU / 50 questions; longest task 4.8 -> ~1 s); two follow-ups pinned (F1 skip-count rows, F2 100-skill print preview) | **Built:** `ws-chromebook-perf` (load / play / stress / teacher scenarios, static byte + module budgets, deferred-before-Start check, --why forced-layout callers, --profile inclusive CPU), `ws-ink-parity` (colours + --geometry vs another checkout); deploy-gates session 3 | Lost time: (a) a baseline run served the live working tree while it was being edited (fix: baselines always from a `git worktree` of the base); (b) unseeded play-throughs could not be compared run to run (fix: the gate seeds Math.random); (c) the first profile was self-time only and blamed the wrong function (fix: inclusive time is printed too); (d) the 100-skill teacher scenario first added only 87 skills (fix: keys come from the tray's own catalogue) |


### Lane simple-print (2026-11-03)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| build | simple print + ws-simple-print (FILL / DENSITY / FACTS / NOT3), backtest fails the old dialog plan (fill 22–46 %) | L16 (the dialog plans the page, not the engine) | Probing buildSheet request shapes in one scratch script before writing the screen found the fact-rows count rule and the clamp collapse in minutes |
| critic r1 FAIL (min 4) | summary not the built page, Auto under the max, targets, focus | TARGETS, SUMMARY built and backtested | gates and the critic shared the CPU: ws-teacher-preview flaked and chromebook-perf timings failed — never run timed gates while a critic renders |
| critic r2 FAIL (min 6) | Mixed fallback summary, fact card summary; page-1 fill is engine pagination | SUMMARY over Mixed + fact card (backtest FAIL on r2 code) | a probe (one row more on each part) separated lane vs engine faults in one run — do it before a fix round |
| critic r3 PASS (lane part) | footer ids fixed; per-type summary added after | FOOTER gate (backtest FAIL on the r2 head) | 9 owner additions arrived DURING r3: queuing them (process rule 0) kept the round valid; resuming the same critic for r2/r3 cost 144k → 162k → 192k tokens (its context grows): a fresh narrow critic with a short brief is cheaper after r2 |
| simple-print-2 critic r1 FAIL (C2 6, C3 7) | Aim = Exactly; Tables-to band shown as Highest number; × 6–8 column cycle; footer label; "Facts" for column work; key PNG captured the app | EXACT (differs), WITHIN 12-admitted, FACTPATTERN (backtest: old gen FAILs whole columns at M), FOOTER options, SUMMARY Facts naming, evidence asserts Answer Key | the builder's own render pass looked at page 1 only: read every PNG incl. the key, and run each mode pair through a "plans differ" check before the critic |


### Lane lf-vocab (2026-11-07)

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| precritic r1 (build 1) | 7 FAIL: letter boxes kept digits on screen, the skills' own lesson packet overflowed (full-width cell in half-width chart panels), grade-4 cells 6 a page, LESSON-DATA | ws-vocab-unit V1-V7 (new; backtest row vocab-sets-split), data-mq-kind word slots (ws-screen-answer caught) | render the skill's own lesson role and every option value (ws-options-verify --render) on the first local render; decide role:lesson on the card before building lesson data |
| precritic r2 | 3 FAIL, then 1 (sibling-compare: no approved sibling for a new family) | min-height cells give H13 bands in rebalanced rows: a cell fills its row (height:100%); DN-10 counts a browser-shrunk drawing as not fitting: size the drawing to the room it has | measure every grade band x size x paper in one loop before precritic (16 renders, 3 min) |
| critic r1 FAIL (min 1; 4 without EA) | pick3 declined error analysis (choice slot); Match 3 EA drew the key as the wrong work; bank words not delimited; answer place moves; screen picture text 6-9 px; look-alike pairs; 4 pictures at 6 | V-EA (every role the card offers renders, shown work differs from the key on a Fix item); V-BANK (no bank line holds two words without a divider); L-SLOTPOS (slot position and width equal across a section); a screen picture floor (picture text >= 14 px); V-CLASH (pictures sharing a mark are notWith) | render pictures at the smallest real host widths; run precritic against the card's offered roles; one seed across grade and lesson renders so rounds diff |
| r3 rebuild (fresh builder, rule 5) | 5 survivors each got a check that FAILed on r2 code and passes (V8-V11, + V12 / V13); precritic r5 3 FAIL: 2 from master's fact-rows.js opEm TDZ (facts lane), 1 sibling-compare (first family); my critic render found Match 3 guided at S overflowing - not on precritic's path | render-gate on every offered role (see LESSONS_LEARNED lf-vocab last row) | **The next lesson's vocabulary page must check first:** (1) ws-vocab-unit (V1-V13) on its word set; (2) ws-grade-render --gate --roles independent,more-practice,test,guided,error-analysis at S, M and L for both picture skills with that set's vocabSet; (3) the lesson part vocab-page rendered at the lesson's grade, its footer naming the set's grade |
| r4 small round + critic r3 FAIL (min 6) | Guided overflow fixed with a static hMm, which turned it into H13 emptiness at S/L. Also: error-analysis 2 a page with 35-40 % bands; worksheet-1280 tile layout (3rd round); guided Score not per word; grow/sequence (a deliberate notWith omission); grade 4 lines short; base-ten scales; ambiguous hint; pilot frame on the other sets' lesson renders. Precritic was green apart from sibling-compare and one card-ruled S-not-more pin. | An H13 row-ink empty-band scan per cell on every offered role and host; drawn height vs footprint hMm (±10 %); V11 on every role; a look-alike list that FAILs on removal; line length vs the widest bank word; hint uniqueness; base-ten unit equality; guided row equality at S/M/L; worksheet tile structure equal | **Check first next time:** (1) the empty-band scan and the drawn-vs-footprint check on guided, error-analysis and worksheet-1280 BEFORE spending a critic; (2) a fix for overflow is checked for emptiness in the same run; (3) render each lesson set in its own lesson. Rule 5: worksheet tile layout and guided row equality survived 3 rounds, so stop and hand over the root cause |
| r5 fresh builder + critic r4 FAIL (min 6) | All 10 r3 defects were checked first. 8 of 10 are fixed (r3 #3 partly, #6 persists). ws-empty-band and precritic --strict were green (only sibling-compare), yet the critic found an H13 hit of 30.1 % on pick3 error analysis at S and pick3 guided rows unequal at L (4th round), plus 3 new findings (EA S height, a number-name/hundred look-alike, the left picture) | ws-empty-band and V18 must measure what the critic measures (the same ink set, rendered row boxes at every size); S <= 0.9 x L height; a bank word never in the picture's text; picture referent marks | **Check first:** (1) align ws-empty-band's ink set with the critic's scan, and backtest it on 31bee0fb pick3 EA S; (2) V18 on rendered rows at S/M/L; (3) OQ-1 (base-ten unit size) answered BEFORE the rebuild. Rule 5: pick3 guided row equality survived 4 rounds, so stop |
| r6 fresh builder + critic r5 PASS (min 8) | Every critic r4 finding got a check first (it FAILed on 90e2eee4). ws-empty-band was aligned to the critic's scan (--slot-ink off) and V18 to the rendered rows. The critic then found only 8 nits | row-spread 10 % on every guided template; VQ-7 answer-place height; letter anchor; 390 box alignment; distinct names; caption size; provider-comment lint | **Check first, for the next lesson's vocabulary page:** ws-vocab-unit (V1-V21) and --browser on its set; ws-empty-band with and without --slot-ink off on every offered role and host; render each set inside its own lesson. Speed-up: a check passes only once it measures what the critic measures, so backtest each new check on the last critic-failed render |
| r7 owner R-1 / R-2 + narrow critic FAIL (min 7, near-miss) | Built with 4 checks (V22-V25) and 4 backtests, gates green; the critic failed Match 3 C2: the wrong line names the word, not the letter the pupil writes. 6 minor findings | V25+ (letter in the Match 3 line, glow count); V26 ladder vs explanation; V27 equal blocks; V22+ no halo on glyphs; V24+ word list | **Check first:** the feedback names the pupil's own response kind (a letter on Match 3, a word on pick3); render answered states full-page on every host, the quiz included |
### lf-placevalue critic r1 (2026-11-07): FAIL on all five pv skills (lesson #1)
**Automatic checks** (critic findings a machine could have measured; owner of each below):
- F1 H13 absolute band: print-lint H13 compares a cell with its row only; proposed H13-ABS (band under the lowest ink ≥ 30 % of the cell, less Hw) — backtest value independent L 34 %. Owner: checks lane (shared print-lint).
- F2 / F18 opener and lesson overflow / fill: ws-grade-render --gate and print-lint PAGEFILL run only on lesson / test / independent in precritic --skill; extend to every §7a-offered role. Owner: precritic --skill rows (lf-placevalue holds the R2 parser; extension asked of the lead).
- F3 wrongAnswer one string in every slot: node-lint WRONG-FITS checks one slot; make it per slot. Owner: checks lane.
- F4 owner ruling with no assert (identify writeValue): card rulings todo T-5.1 → a ws-card-rulings assert (graded value slot). Owner: lf-placevalue (reader is ours).
- F5 / F6 paper ≠ screen heads / answer kind: proposed host-parity check. Owner: checks lane.
- F7 screen numeral size: proposed SCREEN-DIGIT in ws-screen-slots. Owner: checks lane.
- F8 Size S ignored: ws-columns --sizes exists but is not on precritic's --skill path. Owner: precritic --skill rows.
- F9 two cell geometries in one section: GRID-EVEN scoped to fact grids; widen to every kit section. Owner: checks lane.
- F10 slot width tells the answer: proposed SLOT-W-EQUAL in ws-slot-clip. Owner: checks lane.
- F11 "1 hundreds": proposed providers-unit PLURAL rule. Owner: lf-placevalue (pv provider tests).
- F12 × on grade-2 steps; F13 model item on the ones place; F14 step k draws the first k answers: providers-unit rules. Owner: lf-placevalue.
- F15 draw zone too small: proposed DRAW-CAP in ws-slot-clip. Owner: checks lane.
- F16 offered role that cannot render (stretch): ws-card-rulings --check offered should render each offered role. Owner: lead ruling first.
- F19 / F20 band values and wraps on option renders: options-verify --render covers appearance values only; add band + WRAP. Owner: checks lane.
- F22 dealer per page: ws-dealer-uniform per page for case mix. Owner: checks lane.

**Speed-ups:**
- The pv card's §7a offered every role and host, but the precritic --skill path renders only 3 roles: 12 of 23 findings were on roles no gate rendered. Fix: precritic --skill renders every §7a-offered role (one change, saves a critic round per family).
- First family on a template had no siblings: 90 rows went to the critic by hand (lead R1); the critic ran 47 min. Fix: the first family's critic gets the rows sampled by the brief (done) — keep.
- Builder strength right (medium); waits: browser slots shared with precritic (~2 min a gate). No owner-question delays (lead answered within 10-20 min).

### lf-placevalue critic r2 (2026-11-07): FAIL on all five pv skills; rule 7 stop (N7, N8 survived two medium rounds)
**Which earlier check would have caught each finding, or why none did:**
- N1 (identify T/F key wrong): node-lint WRONG-FILL ran the real roles but only for multi-slot WRITE-IN cells; identify's ring + value line was
  not in its set, and providers-unit's distractor test compared joined strings. Now WRONG-DIFFERS per slot (L27).
- N2 (instruction): no check read the item-less print path; providers-unit tested q.printText only. Now PRINTED-INSTRUCTION (L28).
- N3 (combine band 99 one-part): ws-dealer-uniform and content-audit ran the default band only. Now COMBINE-PARTS on every band (L29).
- N4 ("hundreds" on 2-digit): VQ-LIVE ran at the default band 999 only — proposed at every band.
- N5 / N6 (band pages with 43–57 % bands): H13-ABS ran on default pages; options-render --bands judged rises against the default page,
  which shared the finding — proposed per page, absolute.
- N7 (two layouts in review): GRID-EVEN-ALL was wired to independent pages only — proposed on every offered role.
- N8 (2 columns ignored): the matrix more-cols2 rows were PENDING(no-baseline), so nothing judged them — proposed judged rows.
**Speed-ups:**
- The single biggest loss of the lane: cells were tuned on default pages for two rounds before the plan-from-card gate showed 548 option
  OVERFLOWs (L26). Next family: run `ws-cell-checks --card --card-opts` on every skill BEFORE the first critic.
- A 2-round loss on N7 / N8 because the gates that would show them (GRID-EVEN-ALL on review, more-cols2 rows) were opt-in on the wrong roles
  or PENDING: wire a lane's opt-in rules on EVERY §7a-offered role, not the three default ones.
- Builder / critic strength right (medium); critic r2 35 min; one builder round 63 min; precritic 50 min (the plan-from-card gates add ~20).
### lf-checks · critic r1 (2026-11-07, FAIL 7 / 7 / 8 / 8: the lesson precritic checks)

Full report: design/status/lf-checks/critic-r1.md.

**Automatic checks** (what would have caught each finding):

| Finding | Check | State |
|---|---|---|
| D1 LP-GIVEAWAY counted `data-ws-level` as a hint, so Guided = Independent passed; the row stayed green on other defects | backtest rows name each cited defect (a `failNames` substring list); a FAIL that lacks one fails the row | proposed (ws-backtest) |
| D2 LP-NUMBERS flagged "(7000 or 7,000)", a deliberate accepted-answers quote | the checks run on every PASSED lesson's packet (known-true corpus); a new FAIL there is ruled real or false before it is accepted | done by hand this round; proposed as a self-test |
| D3 seeded LP-PREREQ fixture seeded a trace, the real D8 is an exchange box | seed the DOM, not the packet (`--packet-html`), so the extractor is in the proof | proposed |
| D4 hand-edited pass fixtures not reachable states (story vs pool) | fixture-consistency lint: story numbers match the pool item | proposed |
| D5 an empty read passed 7 of 8 checks | `lpChecks` fails "nothing read" on 0 pupil pages / 0 cells / no pool; self-test case | built (self-test 30 cases) |
| n8 PDF pages vs packet pages | lpRaster asserts the counts are equal | built |

**Speed-ups:** a tool critic grades from the builder's saved packets (`--packet-out`, 0.2 s re-checks) and renders only a
sample; `ws-backtest --kind fixture` spends 21 min in older browser fixture rows: a `--fast` filter (rows without
`browser: true`) gives the lesson rows' proof in under 5 s; other lanes' browser runs held both slots for ~4 of 9 minutes
of the critic's live runs.

### lf-checks · critic r2 (2026-11-07, FAIL 7 / 7 / 8 / 8; lane stopped by rule 7)

Full report: design/status/lf-checks/critic-r2.md.

**Automatic checks:** one backtest row per rule a tool header names, FAILing on that rule alone (ws-precritic-plan parses the
header) - PC-CLIP had none and could not see its D10; a fixture-consistency lint over every `*.pass.json` (story = pool, key
working = story, place-value digit present, one right answer) - the surviving defect; a new blocking gate is run once on head
before commit and its red rows recorded (R-n) in the status file; a known-true corpus self-test for PC-NAME / PC-RANGE; a
"read nothing" guard in ws-lesson-samples (built).

**Speed-ups:** save fail-side packets of the phase-0 rows so a critic re-judges offline; run the content seeds of
ws-lesson-samples --check in parallel pages (about 1 min, not 3.5); freeze or tag the graded head before the critic starts
(two pushes landed mid-round).

**Root cause of the stop:** hand-edited pass fixtures. Rule for every checks lane: a pass state is a commit (or a fixture
re-rendered from a commit), never a packet edited by hand; where no fix commit exists yet, the row's pass side is pending.

### lf-placevalue critic r3 / r3b (2026-11-08): expand PASS; identify, value, combine, unit_form FAIL (one or two pv findings each)
**Which earlier check missed each finding, or why none did:** F3 / G1 (lesson vocabulary data) — LESSON-DATA checks only that the
entry exists and its refs are live, never the pictures or meanings: proposed rules in LESSONS_LEARNED. F4 — the N2 instruction check
covered pages, not lesson section headings. F1 / F2 — ws-empty-band EB-SIDE caught them in precritic r5 but the lane sent the red
[pv] rows to the critic as "owned elsewhere": process fix, a [pv] row is never owned elsewhere. G2 — option variants rendered at L only.
**Speed-ups:** the first r3 critic timed out (50 min) on the full matrix; splitting the batch by skill across two critics finished it.
Next family: one critic per 2-3 skills, rendered in parallel slots. The detailed lessons are not deterministic across runs of the same
code (hash check impossible): give buildDetailedLesson a seeded, deterministic path (lf-engine).

### lf-placevalue deploy hold (2026-11-08): lesson 1 regressed on the lane's pv changes
**Which check missed it:** none on the lane's path built a detailed lesson; the lead's deploy gate (`ws-detailed-lesson --check`)
was the first. **Lost:** one deploy cycle and a stopped targeted critic (r3c, killed when the hold arrived). **Fix:** the five passed
detailed lessons that deal a pv skill are opt-in precritic rows (opt-in-rules.json), backtest `pv-detailed-lesson-1`.
**Speed-ups:** bisect by copying one changed file at a time into a clean master worktree with a 40 s probe (the lesson sheet's item
count) instead of the 2 min full gate: the CSS file was found in four probes. A probe that `git stash`es while a background gate runs
is unsafe: use a second worktree.
### Lane lf-engine (lessons phase 0 fix round, compiler E4) — 2026-11-07

| Round | Result | (1) Automatic checks the findings point to | (2) Speed-ups |
|---|---|---|---|
| P1 fix round (06:41-08:18) | D1-D18, D20, L7 D1 fixed; 8 backtests; precritic red only on other families' pins + lesson 2 (master too) | check-page H13 blocking in precritic; measured-vs-drawn height probe; LR-5 keyed by picture; precritic lesson scope runs ws-lesson-unit / coverage (lf-checks did it, 84bcf080) | single-part render harness (~45 s a layout loop); deal every prereq ref before choosing; maximum timeout on background gates |
| P2 compiler (06:33-06:58, parallel, node only) | 7 proof cards compile; node gates green | script-vs-page "no X" refusal built; reseed drift check; NEEDS per lane; wrongAnswers ids declared | seed cards from passed lessons; readers per template |
| critic r2 (≈14 min, PNG + code, no browser) | FAIL min 6: N1 sub L sheet lost its Independent row (the D10 fix regressed it); N2 one-item check questions; N3 no miss threshold; add / round sheets PASS | lesson sheet ≥ 1 Independent row + Score, foot ≤ 20 %; plan() item floor unit test; routing threshold; LR-6 on the check | r1/r2 side by side per "fixed" finding; scoped fixes list every changed sheet before/after; critic grades PNGs while the builder holds the browser |

| P1d live round (17:22-18:52, owner rulings) | 3a ruling DONE (Practice 1 full width, arrays to 6 × 6, every family once: LP-FAMILY-REPEAT 25/25, was 7 FAIL); lesson 2 E24b only part (P0 twins gone; Practice 1 7+4 / 8+5 left - rule 7 stop) | pool-capacity in ws-lesson-unit (built, backtest pool-capacity-3a); a dealer unit test that Practice's non-edge places are dealt first under `reserve`; E27 / E12 read the 6 × 6 ruling (lf-checks); --sweep needs protocolTimeout 0 to sweep lesson 2; every dealt ref keeps ≥ 1 spare family (from minNum / maxNum) | a 30-line solver over the pool says feasible / infeasible in seconds, before any render - run it before every pool change; root cause of lesson 2 is the greedy deal ORDER (a valid whole-pack assignment exists over parts 2-9), so a capacity check alone does not catch it; pre-change hash baseline on the -live tree first makes "only the two lessons changed" one check; sweep with --jobs 1 (3 jobs ran out of memory) |
| 3a live narrow critic r1 → fix → r2 (19:00-19:50) | r1 FAIL min 6 (T5 named a non-existent Practice 3: {p4.last} counted pages not sheets; P4-2 41 % band from top-anchored content in stretched cells); r2 PASS min 8 | {p4.last} truth (built: ws-lesson-unit practice-units + backtest); H13 band re-run on equalPages-stretched cells; star ramp per sheet; pack-wide family census as hard LR-5 | a multi-page Practice-sheet fixture would have caught every one-page assumption ({p4.last}, edgeLast, stars) at unit time; a pixel-band probe in ws-detailed-lesson --check; a narrow critic on changed pages only costs ≈ 5 min a round — use it for every post-pass fix |
| Lesson 2 E24b attempt 2 (2026-11-07, ≈ 1 h 40) | PASS on E24b: Practice 1 at 4242 deals 4 + 9, 8 + 6 / 9 + 3, 5 + 6 / 9 + 9, 8 + 12 (was 7 + 4 / 8 + 5); E9 / E35 as on live; lessons 1, 3a, 4, 5, 6, 7 and the 3 samples byte-identical; NOT done for every seed: at seeds 1-3 NO valid Practice 1 exists once the chart, Guided, the slip and the Check Question have dealt (exhaustive search: 0 sets), so the solver returns null and those seeds deal as before (E24b fails there, as on master) | solve-story in ws-lesson-unit (built, backtest solve-story-e24b); a timing guard in the dealer (a place that spends all its tries on a hard filter names itself, instead of a 180 s protocol timeout); a hash-before/after script in tests/scripts (built ad hoc in the scratchpad this round) | attempt 1 lost its round to filtering a random generator to exact facts (≈ 0.5 % a try) - pin the generator instead; a probe of the generator's distribution (one evaluate, 720 draws, 30 s) found it at once; a pin limited to the page the set was solved for (a probe deals past it) took the build from 378 s to 98 s; the pre-change hash baseline made byte-identity one diff; the next step is option (b), solve Practice FIRST - before the reserve and the chart - and reserve its set in `used`; a node feasibility count over each seed's pre-Practice keys (30 lines, seconds) proves it before any render |
| Lesson 2 E24b solve-first (2026-11-08, ≈ 1 h 10, STOPPED rule 7) | FAIL: Practice 1 solved first (before the reserve and the chart, its set in `used` and a hard bound on every other ref) clears Practice 1 at seeds 1, 2, 5, 4242 (node: 22 valid pages at every seed 1-25 + 4242), but the shortage moved: P0 near twins at 1, 2, 5; Guided repeat / twin at 4242 (and a Guided fit broken by "no two cells add the same number" - fixed in the patch); seeds 3-4 timed out (180 s protocol). Nothing committed to code; patches in design/lessons/proof/live-2026-11-08/ | a WHOLE-PACK node feasibility count (every place of the pack, its case wants and page rules, per seed) - not built; ws-detailed-lesson with protocolTimeout 0 (seeds 3-4 lost to the 180 s timeout) | the node count checked Practice 1 alone, so it passed while the pack was infeasible: count every place that draws from the pool, not the page being fixed; one seed's build (3.5 min) per probe - a console probe of pickWeDo found the Guided cause in one build |
| Lesson 2 E24b P0 ruling (2026-11-08 evening, ≈ 1 h 10, STOPPED at budget) | PART: owner ruling applied (P0 + facts a teen and ones, 12 + 5; never the crossing-ten pool) and the whole-pack check built (`ws-lesson-unit --only pack-feasible`, lessons/pack-solve.js: 14 places, a solution at seeds 1-25 + 4242). With solve-first + Practice 1 taken from the whole-pack solution (-live, not committed): E24b PASS at seeds 1, 3, 4, 4242 (was FAIL at 1 on master: P0 4 + 8 / 5 + 8, P4-1 7 + 9 / 6 + 8); FAIL at 2 (P0 count 18 / 19; E31: the chart's add-to and equal-parts examples missing) and 5 (P0 bonds 9 / 10) | pack-feasible (built; backtest pack-feasible-p0); P0's OTHER questions as a pool: count 17-20 and bonds 6-10 for 2 items each hold 1-3 non-near pairs - a capacity check per P0 ref (proposed); E31 at seed 2: the chart's other examples are picked from the lesson's dealt main pool, which the solve-first hard bound thins - give `second` / `third` their own case pools (`ref`) carrying the pack's avoid keys, or pin them from the whole-pack solution (proposed) | the whole-pack count said the pack was feasible even BEFORE the ruling (18 places, 26/26 seeds with restarts): the shortage was never capacity but the deal ORDER and each place's own generator pool; a check-first count must model each place's own candidate source (the chart's main-pool examples, P0's tiny ranges), not only the fact pool |
| Lesson 2 E24b at every seed (2026-11-08 night, ≈ 1 h 30, STOPPED at budget) | PART: -live PASS on E24b + E31 at seeds 1-5 and 4242 (E9 / E35 as on master; 22 of 334 hashes differ, all lesson 2); lane E31 PASS everywhere but E24b FAIL at 1, 2, 4, 5, 4242 (P0 twin answers: the widened count range 11-20 meets the + facts' 13-19, and the lane engine's P0 deal does not dodge them) | pack-feasible models each place's OWN source (pack-solve.js placeSources; backtest pack-feasible-sources FAIL 00ca4b10 / PASS ceb557b5); proposed: a P0 answer-overlap check (a one-number range sharing answers with a + question) and a lane-vs-master P0 deal diff in node | lost time: ws-backtest started by `--help` (no such flag; stopped), one seed loop without `--check`, edits made while a lane gate was running (restarted twice), and a guessed cause (spare deals) built and gated before it was shown in a dump. Rules: read a script's usage header before a flag; a seed loop passes `--check --debug`; never edit a tree a gate is running on; dump the deal before building a fix for it |
| Lesson 2 P0 drift lane vs master (2026-11-09, ≈ 1 h 0) | PASS on the lane: lane P0 == master P0 at seeds 1, 2, 4242 (ws-lesson-deal-diff); E24b + E31 PASS at seeds 1-5 + 4242; E9 / E35 unchanged (deferred by the lead); g3-oa8 E35 pre-existing (same on dcdb50d4); 12 of 378 baseline hashes changed, lesson 2 and g3-oa8 only | Findings and checks: (1) P0 drift - the lane's print-sheet.js pageLr6 covered Mixed pages only, master's (lf-placevalue 2026-11-08) also a perQuestion pre-skill-check -> `ws-lesson-unit --only p0-overlap` (backtest p0-overlap FAIL dcdb50d4 / PASS b1e30155), would have saved 2 rounds (11-08 night + the guessed spare-deals fix); (2) P0 answer overlap (count 11-20 meets + facts 13-19; also g2-nbt3 unit_form / value and g3-oa5 mult_facts / arrays on the lane) -> same check, saved 1 round; deal dump `ws-lesson-deal-diff.cjs` (P0 per seed, twins, first difference vs another tree) | lost time: monitors stacked while one browser build ran (use one `tail --pid` wait); the first dump read `q.ans` the pool JSON does not keep (answers are read from the item keys now). Rules: diff the engine hunks since the merge base BEFORE building a dump; a dump script reads one known page first |

### lf-placevalue round 5 (2026-11-09): 3 fixes + 3 new checks in one critic round
**Rounds saved by the new checks:** G5 (open r3b -> r4) and E-r4-1 (r4 -> r5) would each have been caught before a critic by
ws-fixit-words / --page-fill; N-r4-1 by --margin. **Speed-ups:** the r4 fix of G2 was invisible to its own measure because the bonus was
added BEFORE a max() with the skill's fixed width (0.8 mm moved): measure the change's effect right after the edit (lowered-threshold probe).
**Lost:** none; one backtest caught a tool bug (detached-DOM innerText) before commit.

### lf-engine landing (2026-11-09)
**Lost:** the landing stops at the proof (findings L1, L2 in LESSONS_LEARNED): the lane's refactor-guard baseline covered 3 samples +
the detailed lessons at one seed, so drift on 20 other live packets went unseen for a week of lane rounds. **Fix (tool):**
`ws-lesson-baseline --all-lessons --seeds --sizes --per-lesson` (every key of prereqs.js + samples + detailed); a lane that touches
lesson-pages/* runs it against master before it reports. **Kept time:** node deep-compare of every prereqs.js record (master vs land)
before any browser run caught 10 record differences (writeValue false on identify refs, 5 missing pv lessons) in seconds.

### lf-engine landing round 2 (2026-11-09): L1 / L2 opt-in, proof 0 of 1,556
**Lost:** ~12 min - the first proof run was started without `--all-lessons --sizes L,S --seeds 4242,1` (the default sample run
compared a different set) and was stopped. **Fix (rule):** the full command is now written into LESSONS_LEARNED process rule 0c
and the backtest row `lesson-baseline-phase0-optin`, so it is copied, never retyped. **Kept time:** L2 traced in two commands
(an HTML page diff of the round packet master vs land, then `git log -S roundOne`): 8e285251 -> 08ee129e. A synthetic
`independentBand` test (18 measured rounding cells, no browser) proves flag off = 6 rows, on = 12 rows in milliseconds, and an
84-hash subset baseline makes the commit-pair backtest 49 s instead of 2 x 12 min.
**Lost (round 2, cont.):** ~2 h 30 on ws-backtest: the full run kept every commit-pair checkout (~600 MB) to the end, filled the disk, and
79 rows read ERROR(checkout); the rerun was too slow to finish in budget (10 of the 79 rows re-run, all PASS). **Fix (tool):**
ws-backtest removes each checkout as soon as its state has run (c3245504). **Rule:** a full backtest needs ~3 min a commit-pair row:
start it first, alone, detached, and re-run only the failed rows by `--row`.- 2026-11-12 lf-ops facts-roles critic r1 (FAIL, lowest 6): the cell-band fix moved the white from the cells to the page (Guided 38-69 %, Model 23-42 % used) - the same class as div_facts r6; the lane did not run a page-used measure before the critic. Checks: EB-PAGE (page used), EB-EDGE (ink at a divider / frame), MOD-MARKS / MOD-LINES (Scripted Model states differ, step text <= 2 lines). Speed-up: when a ruling moves space, ask the page-fill question before the build.

### lf-checks · ws-empty-band critic r1 (2026-11-08, FAIL 5 / 6 / 7 / 7)

Full report: design/status/lf-checks/critic-eb-r1.md. Backtests held (all four critic-failed heads FAIL); the defects were coverage and pin.

**Automatic checks:** a host that reads 0 cells is an EB-READ FAILURE, not a note (the practice card was silently unmeasured: its cell is `.mq-scell`); a synthetic `--html` fixture per band position (under / above / between) in the backtest table; an offered-but-not-composed role FAILs (EB-ROLE); the pin is generated from `redesign-passed.js` (every passed skill), not a hand list; a tool header's numeric claim ("separates the classes") is backed by a recorded measurement or removed.

**Speed-ups:** freeze the branch while a critic runs (two commits landed mid-round; the critic graded a `git archive`); pin runs (~2.5 min a skill) go to the background the moment the rule is fixed; one shared measure (`measureCells`) for print and host keeps a fix in one place.

### lf-checks · ws-empty-band critic r2 (2026-11-08, FAIL 6 / 4 / 7 / 6; loop stopped by rule 7)

Full report: design/status/lf-checks/critic-eb-r2.md. r1 D2-D6 confirmed fixed; the four failing-head backtests FAIL (4, 112, 12, 16).
New: D7 the r1 fix's colour test read rgb(0, 0, 0) as transparent (black SVG invisible: false "above the ink" bands, an inflated
pin - add_wp_10 238 pinned vs 40 true); D8 ws-card-plan (lf-ops) drops an "on" list after "(PROPOSED)" and ignores "out of scope"
(false EB-ROLE on fact_family_sort word-problems); D9 = r1 D1 left half-open (a host that does not render was a note).

**Automatic checks:** a colour-classifier fixture with black SVG fill and stroke (built: eb-fixture-svg-black, FAILs the r1
code's pass state); host coverage: every host renders and reads a cell or EB-READ (built); a ws-card-plan self-test with
"(PROPOSED) on" and "out of scope" lines (lf-ops' file - sent to lf-ops); before a re-pin, sampled crops and a refusal when a
count is over 3x the last raw count (proposed).

**Speed-ups:** reuse tests/lib/ws-ink.cjs (pixels) instead of a DOM colour classifier; dump every cell's bands in --json, not
only findings; a no-browser --self-test; the branch freeze worked (no re-run).

**Stop (rule 7):** host coverage (r1 D1 -> r2 D9) survived two rounds. Root cause: the host loop treated "nothing to measure" as
a note in two places; the machine check is the EB-READ rule now applied to both (a host that does not render, a host with no
cell). Fixed after r2 with D7 and re-pinned; NOT re-graded.

### Lane lf-vocab rounds 9-10 (2026-11-12 to 13)
| Round | What was lost | Cause | Fix before the next lane |
|---|---|---|---|
| r9 critic FAIL min 7 | 1 round | Word swaps were checked for look-alikes but not for lesson fit; the critic's band render was blank because the lead render step used the wrong lesson file | V-FIT / V-FIT6; ws-lesson-render with title and body checks |
| r10 critic FAIL min 7 | 1 round | The look-alike class was closed rule by rule after each critic (r6, r7, r9, r10); the swap in "grow" was not run against every picture of its set in the same change | Rule 5 stop: replace the derived rules with a feature model (V-FEAT) and a referent lint (V-REF); render every changed set on both skills automatically |

### lf-placevalue week 2 (2026-11-12): number_word_form r1 FAIL
**Lost:** the critic found 9 pv-owned findings no lane check covered (provider wrong answers / steps for 2-digit names, model states,
chant vs slots, word breaks). **Speed-up next time:** before the critic, render scripted-model / guided / opener / true-false for a NEW
skill and read its provider outputs per band (the 5 earlier pv skills had been through those roles; this one never had).

### lf-placevalue number_word_form (2026-11-12/13): 3 critic rounds to pass
**Lost:** r1 found 9 provider / cell findings no check covered (a new skill never rendered on scripted-model / guided / true-false
before its critic); r2 found the N4 class again (N10) because the r1 fix keyed on one name's length. **Kept:** a builder (Opus medium)
fixed 6 findings + 7 checks in one pass; the r3 narrow critic took 9 minutes. **Next skill:** run ws-cell-checks --words-rules and
ws-words-checks style provider checks for compare / more_less BEFORE the first critic.
### lf-engine backtest re-run (2026-11-12/13): full table on master d34311d5, 163 rows, 10,628 s

| Finding | Check that catches it | Backtest row | On precritic / ws-detailed-lesson path | Rounds saved |
|---|---|---|---|---|
| A full ws-backtest run hung 7,000 s with no output (leftover checkout pv-expand-card-kit-fail). The row itself passes in 263 s; cause: mq-browser-run.sh passed its slot flock fd to the command, so a child that outlived it (puppeteer's detached Chrome of a killed gate) held the slot for ever; with both slots held every browser row waited without end, and spawnSync with no timeout printed nothing | `ws-backtest --runner-orphan <runner>` (also in `--self-test`); ws-backtest `--timeout` / `--browser-timeout` (kills the tree, TIMEOUT + 20-line tail) and `--lock-warn` (prints the slot holders); runner now runs `"$@" {fd}>&-`; ws-precritic / ws-backtest refresh a stale /tmp runner | runner-orphan-slot (fixture: master runner FAIL / fixed runner OK) | ws-backtest (deploy gates); runner used by every browser gate | 1 full run (~2 h) per hang |
| Rows whose pass commit was a placeholder (TBD-lf-ops-fix4, 8 cc-* / pl-* rows) ran their whole fail state and then ERRORed | ws-backtest: a non-hex commit reports PENDING at once | (tool rule; seen on cc-card-overflow etc.) | ws-backtest | ~15 min a run |
| 12 commit-pair rows FAIL on their PASS commit because today's check grew past them: ws-simple-print (8 rows: later ORDER / COLNOTE / BRKINK / QROOM / SETSHAPE checks, and `lastSimpleRequests` not on the old tree), ws-providers-unit --pv-r2 (4 rows: PT-MOD-1 now fails 419 checks on 4a57b5c2), ws-empty-band (eb-fact-roles: EB-GDPCAP) | a row must name the check ids it backtests (the tool runs only those), or pin the check's own version; until then these rows are not proof | the 12 rows (listed in the log) | ws-backtest | owner of each check: re-scope the row |
| ws-precritic-plan: 21 of 111 rows not on the lane's path (cc-* placeholder rows, ws-empty-band lesson / guided / scripted-model rows, opt-in lf-placevalue) | ws-precritic-plan (already) | - | ws-backtest end-of-run | - |
| r11 critic FAIL min 7 | 1 round | V-FEAT word definitions were written from the pictures, not from each set's standard text (4.OA.B.4 names product/multiple); NB9 probed card 1 only | V-STD (standard-text pairs); NB9 on every card and host |
| r12 critic FAIL min 7 | 1 round | pick3 banks are drawn from the whole set, so new pairs appear each deal; hand links fixed one picture of a twin pair; the numbers a picture rings were not features | Enumerate the dealable pairs (or deal pick3 only from vetted trios); V-NUM; V-TWIN |
| r13 critic FAIL min 7 | 1 round | V-NUM had an untested boundary (1 marked number); place and tower-step features were not modelled | V-NUM single mark; V-PLACE; V-TWIN over all run pictures; the enumerated banks make the next review complete |

### lf-engine live-fix (2026-11-13): critic lf-engine-pc r3 F5-F7 were LIVE on master, on pages the round never gated

Process rule (from this round): **critic-ready means every page of the packet is gated, not only the pages that changed.**
F5-F7 sat on Practice / Mixed pages the Prerequisite Check lane did not touch, so its gates never read them; the same
three defects were live on master's short-lesson packets. A lane's precritic now runs PM-H13 and LIVE-PART on every
Practice and Mixed page of the three pinned samples (ws-lesson-samples --check, gate lesson-samples-check).

| Finding | Check that catches it | Backtest row | On precritic / ws-detailed-lesson path | Rounds saved |
|---|---|---|---|---|
| F5 add L Mixed: the Addition row's vertical facts on a 52-55 % band (row sized for the bond row below); the same check then found a 30 % band on add S Practice and the L count row | ws-lesson-samples PM-H13 (new, blocking: no cell band >= 30 % on any Practice / Mixed page) | lesson-pm-h13 (cf1e5abe FAIL 4 → ce1d96f5 OK) | precritic lesson-samples-check | 1 round |
| F6 sub / round Mixed, add_100_regroup partner: a hundreds carry box over sums < 100 the key never fills (H15 dead part) | ws-lesson-samples LIVE-PART (new: every carry / regroup box a key draws is filled by >= 1 stack of its section) | lesson-live-carry (cf1e5abe FAIL 4 → ce1d96f5 OK) | precritic lesson-samples-check | 1 round |
| F7 round L / S Practice: 49 % band in all 15 rounding cells | PM-H13 (as F5) | lesson-pm-h13 | precritic lesson-samples-check | 1 round |

### lf-ops-props (2026-11-07 .. 11-13): rounds r1, r2, r3b and the r4 probe - the empty-band class stopped under rule 7

Process rule (from this lane): **never wrap ws-backtest or ws-precritic in mq-browser-run.sh** - they take the browser slots
themselves; wrapped, the outer call holds a slot while its rows queue for one, and the queue deadlocks (LESSONS_LEARNED 8a).

| Lost round / hour | Cause | Rule, check or tool that prevents it |
|---|---|---|
| r2 attempts 1-2 (`dealtFloor`) changed no number | WIP that could not reach the code path: the page count was set by the column probe, not the floor the attempts changed; nobody traced the path first | trace the call path in node before editing (status "Step 1 - the call path"); a 40-line buildSheet probe (scratchpad tools/probe.cjs) settles a WIP in one run |
| r3: every grid page failed L-TOPSTART after the band fix | centring the cells (lead ruling (b)) contradicted owner rule CL-4b (top start); print-lint was not run after a cell-alignment CSS change | run ws-print-lint kit after any cell-alignment change; a design that moves ink is checked against the signed CL rules before it is built |
| r3b: EB-BAND rose after the centring was dropped | the bands were only HIDDEN by centring; their cause (rows taller than their content) was never measured | measure the row: per cell needed height vs row height (scratchpad tools/rowprobe.cjs + rows.js) before choosing a fix |
| r4: ruling (a) (group by height) proved by a node model to move nothing (16 -> 16 cells >= 30 %) | the root cause was taken as "mixed-height rows"; the larger cause is the practice SPREAD stretching rows of one height (1.28-1.47 x their tallest), which skips the footprint's `noStretch` | model a proposed fix on measured rows before a ruling (scratchpad tools/model.js: A now / B regrouped / C, D row cap) - one probe run, ~10 min |
| r3b / r4: EB-FOOT findings on every grid page of arrays_groups | ws-empty-band pairs cells with buildSheet's items in DEAL order; groupByHeight prints them in another order (the drawn heights are a permutation of the footprints) | pair by the plan's printed order (or return items in printed order); until then EB-FOOT on a height-grouped page is not evidence |

### lf-algebra critic r2 (2026-11-13): precritic's "clean" list was not an evidence list
**Lost:** critic r2 failed every skill on pages precritic r9 had listed "clean for the critic". Three of its five failure classes sat
there: (1) pages with an OPEN critic finding - F2, the npr / fgr screen count-row train, was known and handed to lf-ops, yet the npr /
fgr card and worksheet were listed clean (G1); (2) roles no page-fill lint ever ran on - reason-it, error-analysis, test, true-false
and more-practice were listed clean because ws-grade-render --gate rendered them without overflow, but print-lint (LONE / PAGEFILL /
H13) ran on independent and lesson only, so G4 (Reason It one item a page, three skills) and G7 (growing lesson PAGEFILL 43 %, 54 %
warm-up band - a page print-lint DID run on and passed, so that lint needs a backtest at lf-engine) reached the critic; (3) the r1
critic's proposed panel gate (F8) was never built and the blank sample spread to a second skill (G11).
**Rule (made a check, lf-algebra r10):** a lane's "Clean for the critic" list names only pages with no open finding of the latest
critic round (a finding closes only by a `- <ID> fixed` line under `## Fixes after critic rN`) and only print roles that a print-lint
row of the same precritic run linted. `node tests/scripts/ws-precritic-clean.mjs` reads the lane status file; precritic runs it on
every --skill plan (gate precritic-clean); backtest row precritic-clean-list FAILS on d20c8a003 (r9: npr worksheet clean while F2
open, 43 claims) and PASSES on the r10 status.
**Speed-ups next time:** run `ws-print-lint --roles reason-it,error-analysis,true-false,test --skills <family>` once (about a minute)
before writing any clean list; when a critic proposes a check, building it is part of the fix round's done (F8 / G11);
`ws-patterns-cells` (node, 1 s) now holds the cell-vs-page contracts G5 / G6 / G8 (LABEL-REF, TILE-CARD, ROW2-S).
### lf-engine live-pm2 (2026-11-13): critic lf-engine-live-pm findings 1-5 + lead items 6-7, all LIVE on master

Rule (from this round): **a page rule is gated on every cell kind and every lesson, not on the cell kinds the last fix
touched.** PM-H13 measured every cell but only on the three samples, so the equation, missing-factor and word-problem
cells of the critic's spot lessons were never read; the rounding fix reached Practice and not Mixed. ws-lesson-samples
--check now carries the four spot lessons, and precritic runs PM-CONT / SHEET-2PG over every library lesson.

| Finding | Check that catches it | Backtest row | On precritic / ws-detailed-lesson path | Rounds saved |
|---|---|---|---|---|
| 1 div_facts Mixed equation / missing-factor cells top-anchored: 53 % (L), 54 % and 40 % (S) bands | ws-lesson-samples PM-H13 on the spot lessons (every cell kind) | lesson-pm-h13-spot (9135190b FAIL 6 → 709605bb OK) | precritic lesson-samples-check | 1 round |
| 2 sub_wp_10 / add_wp_20 S Mixed word problem 37 % band | PM-H13 (as 1) | lesson-pm-h13-spot | precritic lesson-samples-check | 1 round |
| 3 fact_family_sort L Mixed: one 6-cell row alone on a continuation page 72 % blank | ws-lesson-samples PM-CONT (new: no Practice / Mixed continuation page >= 50 % blank) | lesson-pm-cont (9135190b FAIL → 709605bb OK) | precritic lesson-samples-check + lesson-samples-all | 1 round |
| 4 nearest_10 L Mixed rounding cells not centred, item number on the "T" head | PM-H13 + ws-lesson-samples TAB-CLEAR (new: tab >= 2 mm from ink; 1 mm for an across fact, CL-40) | lesson-tab-clear (9135190b FAIL 2 → 709605bb OK) | precritic lesson-samples-check | 1 round |
| 5 div_facts S Practice fact over its line 47 % band | PM-H13 (as 1) | lesson-pm-h13-spot | precritic lesson-samples-check | 1 round |
| 6 (lead) Y4.B1.S14 L lesson sheet on 2 pages, each ~38 % empty | ws-lesson-samples SHEET-2PG (new: a 2+ page lesson sheet has a page >= 70 % used) | lesson-sheet-2pg (9135190b FAIL → 709605bb OK) | precritic lesson-samples-all (every lesson) | 1 round |
| 7 (lead) add_wp_10 L Mixed ends on a page ~72 % empty | PM-CONT over every lesson (--all-lessons) | lesson-pm-cont | precritic lesson-samples-all | 1 round |

### Lane lf-vocab r14 (2026-11-13)
| Round | What was lost | Cause | Fix |
|---|---|---|---|
| r14 critic PASS min 8 | - | Medium rebuild closed the complete defect list from r13 in one round; master merge brought ws-screen-ink-size (2 real screen size defects fixed, 4 SIZE-REF coverage findings ruled known) | Keep the dealt-banks table; the 3 minors are follow-ups |

- 2026-11-13 lf-placevalue compare: a defect fixed in ONE string recurs in its siblings (the wrap: the "differ" step joined, the "Write" step not), and a check built on the default option misses the wide bands. Rule: fix the class at one helper, and run every layout check on the widest offered option value.
## Per-round findings: lf-hosts (2026-11-13)
- r1 (FAIL): automatic checks added - WS-REFLOW/WS-DIGIT (worksheet reflow ratchet), ws-conflict-markers, FOCUS-RING, TOUCH-UNIQUE; existing SCREEN-DIGIT judged digit size only, so it passed a reflow. Speed-ups: never commit a merge without `git diff --name-only --diff-filter=U` empty and ws-conflict-markers OK (the lane's own merge cost a finding); probes wait on DOM, not sleeps.
- r2 (FAIL): TOUCH-HIT (real clicks; elementFromPoint missed a covering wrapper), ws-screen-widths-plan (tablet checks never ran on precritic's path), CELL-READ needs a mark/slot and card kind = quiz kind. Speed-up: a real-tap probe found the regression in 2 min - fold probes the critic writes into the tool the same round.
- r3 (PASS): TOUCH-HIT timing flake on untouched cells handed to lf-checks (re-tap after 2 rAF, 3-run backtest). Speed-up: owner scope changes (no 390, M/L) mid-lane cost one re-scope message per agent; brief agents to read the width/size table, not hard-coded widths.
- 2026-11-13 lf-placevalue compare: a defect fixed in ONE string recurs in its siblings (the wrap: the "differ" step joined, the "Write" step not), and a check built on the default option misses the wide bands. Rule: fix the class at one helper, and run every layout check on the widest offered option value.

### lf-placevalue HINT-NO-BLANK critic r1 FAIL -> r2 (2026-11-20)
| Finding | What would have caught it before the critic | Rule / tool fix |
|---|---|---|
| F1, F2 worked gap left on screen | a backtest of the gate's OWN exemption on the state it exempts (the rawSteps clause passed a gap S8 then hides) | WORKED-GAP reads shown steps only. Rule: every exemption in a gate gets a backtest row that shows it does not pass the defect it exempts |
| F3 hints state the answer | S8 run on EVERY help path (STEPS, Say, hint, Show Solution), not the one the change touched | HINT-LEAK / SAY-LEAK; 168 pre-existing skills pinned shrink-only by lane |
| F4, F13, F14 list / word / sort answers leak | answer tokens read by the GATE, not borrowed from the code under test (answerTokens skipped tokens over 12 chars and never split a list) | STEPS-LEAK with gate-owned tokens. Rule: a leak check never reuses the fix's tokenizer |
| F7 one-word unit cut | a unit test of the cutter on the real unit strings ("square units", "cubic cm") before the pin was written | UNIT-CUT; a pin entry must say why it cannot be fixed - a cutter bug is not "nothing to teach" (EMPTY_PIN 28 -> 25) |
| F8 status line points at a hidden box | asserting the whole card (box AND message) when a box is hidden | HELP-EMPTY-HIDDEN checks the status line |
| F5, F6, F9-F11 help that does not teach | content lints of the shown text: bare expression, repeat, last step has an instruction, Say numbers are whole given tokens, Say gap is not given, box has Listen | BARE-STEP, HELP-THIN, SAY-FILL, SAY-GAP-GIVEN, LISTEN |
- Speed-up: --only <CHECK> on ws-hint-no-blank lets one backtest row prove one check on the same skill list in ~15 s.
- Lost time this round: a "given value" rule widened to the picture's numbers made every clock hour "given" (ws-support-ladder
  time_quarter caught it); a widening of what counts as given needs the time and money skills in its first run.

### lf-placevalue HINT-NO-BLANK critic r2 FAIL -> r3 (2026-11-20; round after the root-cause stop)
| Finding | What would have caught it before the critic | Rule / tool fix |
|---|---|---|
| R2-1 a list answer's element hidden by the given-value exemption | a leak check that knows an element can equal a given value and still be the pupil's to write | STEPS-LEAK / HINT-LEAK read given-equal list elements written as operands |
| R2-2, R2-6, R2-8 remains of a cut (lone heading, orphan number, "So 10 − 7.") | content lints of the SHOWN text that do not trust the cutter | DANGLING-HEAD, ORPHAN, BARE-STEP with So / Then / Now |
| R2-3 one term of an expression answer | answer tokens split into terms by the gate | STEPS-LEAK / HINT-LEAK term by term |
| R2-7 help that is the same on every item | a per-skill comparison across its dealt items | HELP-GENERIC |
| R2-4 a graded skill passing through its pin | running the graded list with no pins | --strict-pins |
| R2-9 PNG and text of different items | dealing the item from the seed, not from the page's RNG state | ws-hint-shots deals with generateQuestionFor and dumps every width |
- Root cause, closed by design rather than by another token rule: help is CHOSEN whole (own steps minus only a final answer sentence
  that adds nothing new, else screenHelp, else the clean hint, else no box). The cutter's token rules no longer decide what a pupil sees;
  they only decide which choice is clean.
- Lost time this round: (1) ORPHAN as first specified flagged rule constants and line labels on most skills - a number given by "is" /
  "=" from known numbers, digits of a seen number, and the item's own number fields had to be admitted; write an orphan rule against
  20 sampled helps BEFORE the sweep. (2) ws-support-ladder required a worked box on every item, which the ruling's step 4 (no box)
  contradicts; a ruling that removes an output needs a grep for every gate that asserts that output (time_quarter, compare_groups).
  (3) the strict choice rule moved our own skills to a generic hint (HELP-GENERIC): the family's screenHelp had to be written for 20
  skills, not the 8 the brief named - a rule change that degrades help should be swept over the lane's own categories first.
- Speed-up: ws-hint-no-blank runs every skill in ~17 s; `--lists` re-cuts every pin in one run.

## Weekly reflection 2026-11-20 (week 2026-11-19 → 2026-11-20; independent auditor, Opus medium)

Sources: design/STATUS.md deploy entries 2026-11-19/20; design/status/lf-*.md on master 4d7c09f63; CHECKS_FROM_CRITICS.md rows
dated 2026-11-19/20; the parked branches -lf-ops-sizes (c180eacc6), -lf-algebra-mixed (6bc11d096), -lf-algebra-mult3
(20ee0eeac), -lf-roles-qreview (d4fd40db1), -lf-tools-lessons (2db6cd1b4), -lf-builds (399dca204). Spend is quoted only where a
lane file states it ($28 ≈ 1 % of the weekly limit). Every fix below is due **week of 2026-11-26**.

### Week in one line
17 deploys in two days, 11 of them after an independent PASS. Seven lanes reached the round cap. Six work items are parked
(sizes, mixed, mult3, qreview, lessons browser, chart blanks). Most lost rounds were not caused by builder effort. They came
from checks written only after a critic found the defect, from lead rulings that clashed with existing caps, and from reds
put in the wrong class.

### Per lane

| Lane / item | Rounds (critic) | Result | Spend (stated) | Causes of lost rounds | Fix (owner, due week of 2026-11-26) |
|---|---|---|---|---|---|
| lf-checks ws-merge-master | r1-r4 FAIL, r5 PASS 9/9/9/8 | deployed 11-19 | not stated | a different hole each round: same-id rows lost (r1), CRLF (r2), a backtest row ran newer cases against the older tool (r3), `--only` matching nothing passed (r4) | Rule 18 (the merge procedure is now the standard). For a merge tool, plant line endings, empty filters and stale cases in the first self-test, before r1 (lf-checks) |
| lf-checks EB-LASTPAGE / CAP-PARITY | r1-r4 FAIL, r5 PASS 9/8/9/8 | deployed 11-20 | not stated | root cause at r2: the rule INFERRED capacity from white space instead of reading each role's declared ceiling; r4: the pin / capacity checks were on no gate path and failed open | a new rule reads declared design data first, never inference (now role-capacity.js). Every new check lands on the precritic path in the same commit (ws-precritic-plan; lf-checks) |
| lf-checks key-json / tof-stem retry | 1, PASS 9/8/9/8 | deployed | - | - | - |
| lf-checks lessons browser (lf-tools-lessons) | r1 FAIL D1-D10, r2 FAIL D11, HELD | not deployed; THUMB-NO-FREEZE still fails (6.4 s task at CPU ×4) | about $170 of the $180 allowance | D11: the first-page thumbnail build ran on the main thread (84 s freeze). The freeze check was written only after the critic found it. D8: the gate never ran 1280 / 820 | Rule 15; next week: CPU profile first, name the function, then fix (lf-checks) |
| lf-checks content-audit / lesson-pages checks | no critic (bug fix, checks) | deployed | - | content-audit crash masked a real red (grade_4_mixed P-29) for a day | content-audit --self-test loads skill-options.js and its imports (done); bisect grade_4_mixed (lf-checks) |
| lf-engine rowcap + vocabfix | round-cap critic r1 PASS | deployed | not stated | the deploy broke lf-partopts FILL-BT / ROWFIT-BT. Found only after the deploy (lesson 7) | Rule 17 (lf-engine + lf-checks: add the dependent suites to ws-deploy-gates.sh) |
| lf-engine lessonfirst | shared narrow critic 1, PASS | deployed | not stated | layout-unit crashed at :918 on master, so the lane could not read it | rule 11 makes the crash visible at deploy (lf-engine) |
| lf-engine fillfix | no critic (bug fix) | deployed | - | regression of rowcap, see above | FILL-PRINT (built) |
| lf-roles Guided r13-r18 + W2 mask | 6 fix rounds against narrow critics r13-r15 + lead items; PASS | deployed | not stated | r13: a lead item (identify L page-1 fill) conflicted with ruling R13 and PSC-2PG-BALANCE and was reverted. A ruling that ignored an existing rule cost one round. r17→r18: the W2 mask overmasked given numbers (a check written only after the lead saw it) | Rule 13 (lead) |
| lf-roles PSC fill | narrow critic 1, PASS 9/8/8/8 | deployed | not stated | PT-PRE-3 still expected the old ceiling after 1c; PT-PRE-1 fixture tagged every pool with the host skill (lesson 6) | Rule 16 (lf-roles, lf-checks) |
| lf-roles d2d5 | r1 FAIL 6/8/6/6, r2 PASS 8/8/8/8 | deployed | not stated | layout-unit was claimed OK on the deploy head and was failing 33 (31 known + PT-PRE-1 + PT-PRE-3); the lead caught it (lesson 1) | Rule 11 (every lane) |
| lf-roles qreview (PSC + Quick review) | built, no critic | PARKED (red on purpose) | not stated | EB-PAGE reds that need a ruling (A24); "capped A" conflicts with EB-STRETCH | KEYLABEL-CLEAR + grade-window checks first (A24 item 5) (lf-roles) |
| lf-ops count_by_tables | r4 PASS 8/8/8/8 | deployed, redesign-passed 33 | not stated | re-grade of the L PSC queued after the 1c ruling moved it | - |
| lf-ops-sizes (6 multiplication sizes) | sharded precritic + fix round, critic r1 FAIL (15 findings, 7 critical) | PARKED at budget (≈ $58 left at the $1,618.37 stop) | builder cap $35, checker cap $12 | F1: a new* page-type red (Model step marks blank) was classed as master's and never fixed (lesson 2). F5: a capacity ruling (A9) was treated as clearing an overflow | Rule 12; Rule 19; STEPS-PANEL-EMPTY check first (lf-ops) |
| lf-placevalue HINT-NO-BLANK | r1 FAIL, r2 FAIL (root-cause stop), r3 FAIL on change 1 | r3 deployed as a strict improvement (A14); round cap reached | stopped at budget stop | token rules patched one by one until r2, when help was chosen whole instead. The ruling removed an output and broke ws-support-ladder: no grep for gates that assert that output | Rule 20 (lf-placevalue) |
| lf-placevalue expand-2col, sol-fix | 1, PASS 9/9/8/9; sol-fix no critic | deployed | - | - | start the 2-column rule at ~1000 px (lf-placevalue) |
| lf-algebra two-step GUIDED-NO-MID | r1 FAIL F1, r2 PASS 8/8/8/8 | deployed | not stated | F1 story numbers did not match the work: no check existed until the critic | STORY-WORK (built) |
| lf-algebra patterns | r3 FAIL (57 / 85 versions), r4 PASS | deployed, cards re-signed | not stated | instructions that name no slot kind on 22 versions: one general check (INSTR-SLOTS) closed them all at once | INSTR-SLOTS app-wide after slot tagging (lf-algebra) |
| lf-algebra mult3 | low build hit the round cap, medium rebuild (EB 116 → 19), still red | PARKED | not stated | built at low on a new (template, kind) pair, against rule 0a | Rule 0a holds as written: the first build on an uncertified pair is medium (lead, when briefing) |
| lf-algebra mixed numbers | no critic (precritic 13 FAIL) | PARKED | not stated | share code ZM also claimed by mult3 (lesson 4); POOL-MIN at L conflicts with the card | Rule 14; CODE-TAIL (lf-checks); POOL-MIN ruling (lead) |
| lf-hosts Skip | r1 FAIL F1-F6, r2 PASS | deployed | not stated | r2 F1: wall-clock waits flapped under load | ws-skip waits on state (done) |
| lf-hosts lesson player slice 1 | r1 FAIL F1-F9, r2 FAIL (stage 44-47 % empty), r3 FAIL (A26 hops), narrow 820 r4 PASS | deployed | not stated | at 820 portrait, A22 (stage < 30 % empty), A26 (hops below the drawing) and the 35 % allowance of PT-MOD-3 could not all hold. A26b (≤ 47 %) was added only after r3 (lesson 3) | Rule 13 (lead) |
| lf-hosts digit floor | no critic (bug fix) | deployed | - | - | FIT-FLOOR / FIT-RESET (built) |
| lf-partopts student options | r1 FAIL F1-F7, r2 PASS 8 (round cap) | deployed | not stated | F1 the gate checked a hand list rather than every skill (43-100 skills per width) | sweep every skill from r1 (STUDENT-OPTS-SWEEP, built) |
| lf-partopts My Worksheets | r1 FAIL F1-F10, r2 PASS (round cap) | deployed | not stated | 10 screen findings in r1. Keyboard trap, reach and box checks were not in the first gate | first build of a screen carries KEYS / MENU-REACH / CARD-BOX by default (lf-partopts) |
| lf-builds chart blanks | r2 FAIL, r3 precritic regressions, r4 FAIL, r5 FAIL (G1), r6 partial, r7 FAIL (H4), r8 checks only | PARKED at $705 of the $775.37 stop (≈ $79 this week ≈ 2.8 %) | ≈ $79 | the answer-repetition class came back in r2, r4, r5 and r7. Each patch fixed one page. The proof that no 4-window layout meets floor + edge share came only at r8. Three lead rulings (A11, A13, A23) were needed mid-loop. r5-r6 were built at low | before a deal redesign, run a layout search that proves a layout exists (or not) under every check together. Escalate at once after a regression (lf-builds) |

### Q9: round caps, and would a medium builder at r1 have saved rounds?
Round cap reached: lf-checks merge-master and eblast, lf-placevalue HINT-NO-BLANK, lf-builds chart blanks, lf-algebra mult3,
lf-partopts student options and My Worksheets.

- **Medium at r1 would have saved about one round in two cases:**
  - mult3 was built at low. The medium rebuild cut EB 116 → 19 in one pass.
  - chart blanks r5-r6 were built at low after the un-park. The r7 medium escalation went green on H1-H3.
- **The other five were already medium from r1.** Their rounds were lost to:
  - checks the critic had to invent (D11 freeze, KEYS, `--only` empty, CRLF);
  - capacity inferred instead of declared;
  - rulings that collided with existing caps.

  More effort would not have fixed these. Writing the checks first and reading the ruling against the caps would have.

### Checks proposed but not yet on master
Verified by grep on tests/scripts at master 4d7c09f63: 0 hits unless noted.

| check | owner | where specified |
|---|---|---|
| STEPS-PANEL-EMPTY (lesson Steps panel draws step text) + Model state ink (step marks on every Model state) | lf-ops | -lf-ops-sizes: design/status/lf-ops-sizes.md "F1 master check" (backtest on master f8164ca5d FAIL) |
| KEYLABEL-CLEAR (review key label box clear of the cell's ink) + review grade window | lf-roles | -lf-roles-qreview: design/status/lf-roles.md "Quick review A24" item 5 |
| NEAR-TWIN-smaller (measured against the smaller window; row c120b-near-twin-small) | lf-builds | -lf-builds: lf-builds.md A11 (2). NEAR-TWIN itself is only on the lf-builds branch |
| EDGE-SHARE / PAGE-COL-RUN / SKELETON-TWIN | lf-builds | -lf-builds 67cf59870 (no backtest rows; no pass commit) |
| SOL leftovers: sub_facts Show Solution method = card (R3-6); nearest_10000 box wording (R3-5). (The pinned count is live: SOL-DROPPED) | lf-ops (R3-6), lf-placevalue (R3-5) | design/status/lf-placevalue.md "HINT-NO-BLANK r3 critic" |
| PSC-REVIEW-DOMAINS / PSC-SCORES / EB-PAGE on every PSC page / EB-PSCCAP | lf-roles | -lf-roles-qreview / -psc2 branches only (red on purpose) |
| PSC-QUADRANT-16 (declared 16-item quadrant exception read by EB-PSCCAP) | lf-roles | lf-roles.md (qreview branch) "item 2, option iii" |
| Model-state change step by step, wrong work coherent, screen clipping (area_model_4by1), PSC tests the size below | lf-ops | lf-ops-sizes.md critic r1 next-week list F1, F2/F12, F6, F9 |
| ws-chart-offer (exists on -lf-builds only; not on master or its precritic path) | lf-builds | CHECKS_FROM_CRITICS 2026-11-20 c120b-gaps-row-hidden |

Taken off 2026-12-31 (lf-checks): CODE-TAIL, GATE-LINE, DEPLOY-BT, LESSON-OPENER-SAME signature, nested runner guard, NON-LIVE-ID,
LINE-ORPHAN, GUIDED-TAB, STATE-PROGRESS-MODEL, MIN-PT, SAVE-LATE (N2), the online top bar height (N1), STUDENT-OPTS-WORDS over
`members` and SOL-DROPPED are live; THUMB-NO-FREEZE was already on master (owner waiver 2026-11-21). Known findings they pin,
shrink-only, for their lanes: LINE-ORPHAN 60 pages (lf-roles), GUIDED-TAB 83 pages (lf-engine), STATE-PROGRESS-MODEL / STEP-CASE on
vocab_grade_pictures (lf-vocab), MIN-PT 43 documents (owner ruling 2026-12-31, TY-11a: 10 pt everywhere on Error Analysis; each lane enlarges its pages when it next works on the skill), SOL-DROPPED 25 skills
(lf-placevalue), LESSON-OPENER-SAME Y4.B14.S4 / S5 (lf-builds).

### Top speed-ups for the week of 2026-11-26
1. **Checks before builds, and they cover the whole surface.** The critic should never be the first to find a class: the freeze, keyboard traps, every width, every skill. Most round-cap lanes lost their rounds this way.
2. **Rulings and codes are checked against what already exists.** A layout ruling states its cap allowance. A share code is taken from the live tail at merge. A ruling that removes an output greps for the gates that assert it.
3. **Deploy claims are pasted, never asserted.** Each claim is the gate's last line on the exact head. A shared-engine deploy runs the dependent lanes' backtests first. A new* red is the branch's own.

### Quick review on the Pre-skill check, critic rounds r2 to r4 (lane `lf-roles`, 2026-12-31)
- Seven automatic checks came out of three rounds; all are built and on precritic's path (REVIEW-BANK, -GIVEAWAY, -PLURAL, -PROMPT-TOP,
  -VARIES, -FORM, KEYLABEL-FOOT), plus REVIEW-REPEAT.
- Lost rounds: r3 and r4 each found ONE odd item among sampled sheets. A band that draws from the whole catalogue is checked over the
  whole pool from the first round; REVIEW-FORM does so in about 10 seconds and found 17 prompts where the critics had found one.
- Speed-up: critics split by two or three skills came back in minutes, and the re-check covered only the failed skills plus a sample.

### lf-builds chart lessons "+ mixed", critic r1 FAIL -> r2 (2026-12-31)
- Lost time: the parked work had never been built outside the default chart, so the short charts (practice page empty) and the build time (up to 49 s) were found by hand.
- Checks that would have caught it, now landed: LESSON-BANDS, BUILD-TIME, LESSON-L-SCORE, NOT-COMPOSED (a run of 0 pages printed OK).
- Speed-up: time the sheet build in the same run that judges it; run every value of the skill's own size option before the first critic.
- r2 left the short charts open: PARTNER-RANGE and BAND-REASK come before that fix.

## Per-round findings: review-speed (2026-12-31)
- r1, r2, r3 (FAIL, lowest 4, 5, 6): details in `design/status/review-speed.md`. A verdict tool is derived from the plan, tied to the picture graded, and tested with a table of harms before its first critic. Three rounds went to routes to a false OK that one harm table lists at once.

### Multiplication sizes, critic rounds r3 to r5 (lane `lf-ops-sizes`, 2026-12-31)
- 28 checks came out of r3 to r5 and are on precritic's path (`sizes-c-*`, `sizes-r3a-*`, `sizes-p-*`, `sizes-r4-side-gap`, `sizes-r5-psc-foot`).
- Lost rounds: a fix of one host moved another (the quiz's 820 px fix put the side number on the worksheet's grid line). A geometry fix
  is measured on all three screen hosts before it goes back to a critic.
- Speed-up: a merge that brings a new shared band (Quick review) is looked at on the lane's own pages at once: it showed the "+53" footer.

### lf-placevalue Compare Numbers levels, critic r1 .. r11 PASS (2026-12-31)
- Lost time: eleven rounds, most of them for one 7 on one page type. The critics measured white, edge room and strip clearance in millimetres; the gates did not, on lesson Guided rows and band strips.
- Checks that would have caught it, now landed: CIRCLE-LEVEL, LENGTHS-LIVE, EDGE-ROOM, ROW-PULLED, ROW-LOOSE, RULE-MID, STRIP-CLEAR, EQ-EARLY.
- Speed-up: RULE-MID and STRIP-CLEAR faults sit on every lesson page, so one shared rule clears them for the lessons that follow. Rendering the sample in two halves took about 95 s; a narrow critic took 2 to 4 minutes.

### Between-rounds checks, `ws-precritic --between` (2026-12-31)
- Measured on Compare Numbers and its 10-million partner: full run 52 min, between run 30 min 29 s; a Guided fault put back on
  purpose was caught and no other verdict differed. A shared-drawing fix that changes every page still runs nearly everything.
- Largest rows left between rounds: ws-sibling-compare 703 s and ws-slot-clip 382 s (both only when a row is red), ws-fit-floor 360 s.
- Lost time: the first version compared default pages only, so two real fixes (code drawn only under an option value or with worked
  examples) looked like "no page changed". Now the option values are dealt and code that no page ran makes the checks run.

### lf-algebra, multiply three numbers and partition a mixed number, r4 .. go-live (2026-12-31)
- Lost time: the example layouts (a print option) were first pictured after the main critic had passed, so two layouts at 7 and three more at one
  problem a page came up at the very end. A full strict run (102 gates, over an hour) was started twice on a tree that then changed.
- Checks landed: EXAMPLE-SHOWN, EXAMPLE-ONE, MT-ASK, STRETCH-KEY. EXAMPLE-ONE runs in seconds and found three faults no critic had been shown.
- Speed-up: picture every print option (examples above, beside, four skills, 2 columns) in the FIRST critic's sample; start the full run only when no
  fix is open; ws-print-lint takes `--skills`, and with `--skill` it sweeps the whole library and holds a browser slot for minutes.

### Cheap checks first: maths, one-page sheets, widest numbers, affected old faults (2026-12-31)
- Maths first: 740 skills, 453,744 problems, 112,814 keys worked out again in 70 s; no wrong key. It found 91 smaller faults on live skills (pinned),
  among them "Tap every multiple of 11" on charts that hold none. Two skills take 2 s. Stories and pictures are not judged.
- `ws-backtest --affected` picked 10 of 986 rows on this branch (86 s). `ws-build-sheet --widest`: 26 page sets of Compare Numbers in 2.5 min.
- Found on the way: a full `ws-precritic-plan` takes over 9 minutes and is red on master at `sizes-area4-L-overflow`.

### lf-builds chart lessons to 20-50, critic short r1 to r3 (2026-12-31)
- Lost rounds: r1 failed the chart page, which the fix had not looked at: a page the packet prints is graded whether or not the change touched it. r2 failed on a chart printed twice in one packet: the rules read one page at a time.
- Checks landed: PARTNER-RANGE, BAND-REASK (also across pages), BAND-SOLVE, BAND-FOOT, each proved on the state the critic failed.
- Speed-up: two critics side by side took about 3 minutes a round; a rule about repeats is written for the whole packet from the start.

### lf-times-lessons, 17 times-table lessons on one routine, r1 to r3 (2027-01-01)
- Lost rounds: r1 failed on the second lesson of a table being the first one again (seen in seconds by comparing the pages' text, before any critic); r2 on
  2 mm dots, a size no check read. r3 found a row lost at L on the one lesson the check did not cover.
- Checks landed: TIMES-LESSON (own lesson, array = table, ring = answer, dot size, ring gap, empty side, answer edge, no repeat, second lesson differs).
- Speed-up: reviewers got pictures already made and needed no browser, so a round over 136 pages took about 3 minutes. Do not edit the tree while
  `ws-lesson-baseline` runs: it reads the files live; run it in a second worktree.

### Opening a printed page without the app behind it (2027-01-01)
- "Draw once, measure many times" was the plan. Timing each step showed that drawing was not the cost: every page a check opened first loaded the
  whole app (372 requests here) and then waited for it to go quiet, about 1.6 s a page; reading the page takes 0.05 s. The checks
  also use different problems on purpose, so sharing one drawing would have checked fewer pages. Pages now open on an empty page (`tests/lib/ws-sheet-page.cjs`).
- print-lint, empty-band and raster-fit on two skills x 6 page types at L: 144 s before, 50 s now; findings and all 37 saved files identical.
- Full `ws-precritic --strict` on Compare Numbers and its 10-million partner: 52 min before (2026-12-31), 32 min now. The 31 rows that open pages this way: 2,013 s the old way,
  800 s now, every result the same.
- No lesson page moved: 3,088 page hashes the same as master's.
- Found on the way, in the app: the first print of every session waited 4 s for a stylesheet link that has no address yet. Fixed in print-sheet.js.
- Lost round: the first review found `ws-slot-clip --doc-fixture` broken (the new import sat inside one function). The gate `ws-sheet-page` now checks it.
- A race the old slowness hid: switching a page to print starts its fonts over, so one lesson check (E2) read the page without Andika. Comparing
  31 rows old against new found it; the opener now waits after the switch, and the gate fails without that wait.
- Largest rows left: ws-phone-card 433 s, ws-sibling-compare 311 s, ws-fit-floor 305 s.

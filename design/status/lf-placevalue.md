Lane: lf-placevalue
Title: Lessons-first wave 1 — place value and decimals skills of the overdue BUILD lessons to 8/10
Session: session_013pHDnMCXcY6kXV15KHf4Yp
Branch: claude/lf-placevalue
Owner of files: gen-pv.js, sheet/cells/{pv,value-line,line-labels,gattegno}.js, pv-support-cell.js, sheet/providers/pv.js, panes/{place,extras,pv-exchange}.js, design/cards/pv/
State: fix
Updated: 2026-11-08
Builder profile: mq-opus-medium
Critic rounds: 2, FAIL (r2: identify C2 3, value C3 6, expand C3 5, combine C2 4, unit_form C3 5)

## Now
- 2026-11-14 live2 r3 (ROUND CAP, fresh builder Opus medium, branch claude/lf-placevalue-live2): root cause of the one-kind class
  (critic live1 r2 N3 / N6) - the kind rule lived in the Opener only (opener.js oneKindFirst) and `wordsKind` lumped 11 / 12 with
  13-19. Fixed once: compose.js `stepsKindOf` / `oneKindFirst` shared by the opener, the guided page, the lesson's We Do and its
  example (chart.js pickExample: a well-dealt kind); 11 / 12 their own kind, 0-10 one kind; the lesson Rule / Remember from the dealt
  kind (`ruleFromItems`, roles/lesson.js fitLessonData). N7: the to_words line never leaves its cell. Checks first: GUIDED-ONE-KIND on
  every role, LESSON-RULE-FITS (new), the to_words opener gate on the lane path; backtests pv-words-one-kind-roles,
  pv-words-lesson-rule-fits, pv-words-opener-to-words-overflow. Next: one narrow critic round on number_word_form.
- HAND-OVER 2026-11-07 ~13:30 UTC (budget: week at ~60 %, no new work after 14:10). Branch claude/lf-placevalue @ a2c0e635, PR #35.
- Critic r1 FAIL (all five lesson #1 skills); r1 fix round done; precritic r3 (design/audit/runs/lf-placevalue/precritic-r3.md) is
  18 FAIL / 21 PASS — mostly NEW reds from the plan-from-card gates (every offered role × option value). Critic r2 NOT run (rule 0b).
- The pv card needs ONE re-sign (a2c0e635: body changed only by rule-index hashes from the integration merge).
- Next round (lane, medium): the "What remains" list below, then precritic r4 and critic r2 (brief ready: critic-r2-brief.md).

## Hand-over (2026-11-07)
**Cost:** $93.49 session cost_usd (≈ 4.7 % of the weekly limit, 37 % of the $250 cap), sub-agents included.
**Times:** start 06:53; precritic r0 07:00-07:45; fixes + r1 08:20-09:05; r2 08:37-09:15; critic r1 09:36-10:24 (47 min);
builder r1 10:13-12:07 + checks builder 10:24-11:20 (parallel); r3 12:24-13:12.
**Critic verdicts:** r1 FAIL (design/audit/runs/lf-placevalue/critic-r1.md): identify / value / expand / combine / unit_form, core
pages 4-6. No skill passed; redesign-passed.js unchanged.
**Precritic r3 reds (what remains):**
1. cell-checks / render-gate OVERFLOW on option values × roles (plan-from-card, new): value form=unit and identify band=99999
   (and higher bands) on lesson / test / review pages; combine lesson S/M; expand lesson + test (all sizes); unit_form test / review.
   Cause: pv cells sized for the default band / form; the fit must hold for every offered option value (lane files).
2. ws-screen-slots --screen-digit: 27 misses (identify / expand screen numerals < 56 / 48 / 40 px or not bold) — r1 F7, host side
   (screen-cell.js / question-render.js: not lane files; needs an owner).
3. print-lint lesson L / S: identify#lesson DN-2 / H13 (writeValue taller cells; lesson.js pagination, lf-engine).
4. print-lint sections pages 2 S / L (new two-skill sheet gate): PAGEFILL / PG-23 — the engine's sections pagination (r1 F21, shared roles).
5. options-render --bands: combine band=999999 at L.
6. sibling-compare (first family, lead R1: rows go to the critic) and spec-card-signed (re-sign) — process, not defects.
**Fixed this session (all pushed):** r0 → r2: dealer, CL-40, WRAP-OP, lesson data, expand kit card, chart heads, practiceShapes;
r1 fix round: F1, F3, F4 (paper + key), F5, F8, F9, F10, F11, F12, F13, F19, F20, F22; D4 / D5; writeValue share code 4L.
**Checks built (each with a backtest):** pv-combine-dealer, pv-equation-row-cl40, pv-lesson-data, pv-expand-card-kit,
card-rulings-value-reader, precritic-offered-na, pv-r1-* (4), optin-* (8: H13-ABS 35 %, GRID-EVEN-ALL, WRONG-FITS-SLOTS, WRONG-FILL,
SLOT-W-EQUAL, DRAW-CAP, SCREEN-DIGIT, options-render bands).
**Not built / not started:** #6 build entry value_ten_times (presets exist; closes with an 8/10 pass), #9, #10 thousandths_pv and
#14 / #15 decimals (fractions lane; sized: a full family lane for wave 2), #12 pv10_exponents.
**Owner / lead questions open:** none blocking; the card re-sign (a2c0e635).

## Owner go

## Open questions
- Q1 Accept every PROPOSED decision in the pv card §7a (all options offered; word-problems and fact-rows out of scope; boss / race / map / bigboard / dark offered as on the facts card)? Suggested: yes, all as proposed.
- Q2 Keep identify's write-the-value line (owner 2026-10-10, `writeValue`, default on)? Suggested: yes, as ruled.
- Q3 Does the pv card also cover the decimal place value builds `thousandths_pv` (#10) and `pv10_exponents` (#12)? Suggested: yes, the same pv cell with a decimal-point track; × ÷ of decimals by decimals (#14, #15) get a decimals card.
- Q4 Capacity pins (ws-options-verify --render: an option value may print fewer items a page only by an owner ruling). Each value below writes a longer answer, so fewer columns fit:
  `expand form=notation` (S 10 vs 20, L 4 vs 12), `value form=unit` (S 12 vs 30, L 6 vs 12), `value form=notation` (S 16 vs 30, L 10 vs 12),
  `identify response=bank` (L 8 vs 10, the bank is a drawn box of words). Suggested: pin all four as owner-ruled (the answer is the
  longer form being taught; the page stays full at its own column count).
- Lead: (a) `composing:number_word_form` is lf-algebra's file (gen-algebraic.js): fixes routed there; (b) decimals generators are in gen-fractions.js (fractions lane, idle in wave 1): sized only, not edited without the lead's OK; (c) #13 Count on to 120 is k2-lane: out of scope unless reassigned; (d) lessons/prereqs.js entries for this lane's skills appended in their own block unless lf-engine claims the file.

## Scope (teach-week order, with reasons)
| # | Lesson | In scope | Why |
|---|---|---|---|
| 1 | Read and write numbers to 1,000 (2.NBT.A.3) | identify, value, expand, combine, unit_form | pv kit skills (gen-pv.js); number_word_form → lf-algebra |
| 6 | 10 times and one tenth (4.NBT.A.1, 5.NBT.A.1) | ten_times_value, one_tenth_value, ten_times_story, place_value_10x, more_less_100, compare; build `value_ten_times` | pv kit |
| 9 | Compare digit values (5.NBT.A.1) | value; `value_ten_times` | pv kit |
| 10 | Decimals to thousandths, word / expanded form (5.NBT.A.3.A) | build `thousandths_pv` | pv kit + decimal track (card Q3) |
| 12 | × ÷ by powers of 10 with exponents (5.NBT.A.2) | place_value_10x; build `pv10_exponents` | pv kit |
| 13 | Count on to 120 (1.NBT.A.1) | out | k2 lane's skills and build |
| 14, 15 | × decimals by decimals; ÷ by a decimal (5.NBT.B.7) | sizing only | gen-fractions.js (fractions lane) |

## Process rules recorded here
- First family on a template (lead ruling R1, 2026-11-07): ws-sibling-compare cannot prove rule 0b when no approved sibling exists;
  the NO-SIBLING matrix rows go to the critic as named pages to grade (listed in the brief), and the family's passing skills are added
  to tests/fixtures/precritic/siblings.json as approved siblings in the same change as redesign-passed.js. Sent to lf-checks for LESSONS_LEARNED.
- A card with no hidden option (R2): ws-card-rulings --check offered SKIPPED "every §7a option offered; no notOffered" is green.

## Log
- 2026-11-13 **placevalue:compare PASSED** (critic compare r4 PASS; r1 FAIL F1-F6, r2 FAIL N1-N3, r3 FAIL N9 only -> round cap 2
  root cause: every relation a step writes is one no-break unit, WRAP-SIGN runs the wide bands). redesign-passed.js PVC. Rounds: 4 critic
  (r4 narrow), 5 builder passes (r1, r2, r3, checks pass, r4) + 2 merges. Every finding is in CHECKS_FROM_CRITICS with a backtest row
  (or a reasoned exemption); the lane's ledger rows sweep clean. Open minors: N10 (box grazes its digit 0.3 mm), N11 (lesson Guided pad
  3.2 mm). Engine items with their owners: opener / scripted-model / review / mixed bands, PG-23 / DN-2 (lf-engine), error-analysis
  PUPILTAG / Reason It panel (lf-roles), worksheet 29 px (hosts). PNGs design/status/lf-placevalue/compare-pass/.

| Finding (compare) | Check | Backtest | On path | Would have saved |
|---|---|---|---|---|
| r1 F1 reason-it overflow at band 999,999 | ws-cell-checks thinking roles x every band (opt-in) | pv-compare-thinking-bands | precritic | 1 round |
| r1 F2-F6 teaching / deal | ws-pv-compare-deal / -pages, ws-lesson-unit chant-fit | pv-compare-* (10 rows) | precritic | 1-2 rounds |
| r2 N1-N4, N6-N8, F9 | TOF-SHARE, MARK-CLEAR, SIGN-PARITY, MODEL-M6, remember-fit, EQ-SHARE(-PAGE), WRAP-SIGN, SIDE-PAD, --quiz-builder | pv-compare-* (11 rows) | precritic | 1 round |
| r3 N9 wrap (2nd round) | WRAP-SIGN on band 9999 / 999999 / close | pv-compare-wrap-sign-bands | precritic | 1 round (and the round-cap stop) |
- 2026-11-13 **compare critic r1 FAIL** (`design/audit/runs/lf-placevalue/critic-compare1.md`, head 16748cd8). Holding: F1 reason-it at
  band=999999 overflows the A/B boxes at S and L (H2; ws-cell-checks --card-opts passed it: the thinking roles are not rendered under
  every band); F2 the chant / worked steps do not teach the deciding place (chant decides 8 of 33 items); F3 M6 never the shown error
  (lengths=mixed deals shared leading digits, gen-pv.js:851); F4 live play pins '=' to item 1 (blockOrder with run 0); F5 close
  6-digit pairs always decided at the 2nd digit; F6 lengths=mixed is 16 / 30 one-digit-vs-three-digit pairs. Minor F7 / F9 / F10;
  engine F8 (D3). Proposed checks: LESSON-CHANT-FIT, WORKED-STEP-DOES, M6-SHOWN, dealer-uniform on symbol answers (+ no '=' model),
  CLOSE-DEPTH, MIXED-1DIGIT, thinking roles x every offered band in ws-cell-checks --card-opts.
- 2026-11-13 **pv debt PASSED** (narrow critic pvdebt, Opus medium, `design/audit/runs/lf-placevalue/critic-pvdebt.md`): fixes 668f6a8c
  (combine) + 1f18505d (unit_form), footprint flag `tightRows`. combine / unit_form / expand x independent / more-practice / test /
  review at S (M / L for combine and unit_form, L for expand), rename=more S, and the combine lesson M / L: all >= 8, keys match.
  Master merged at cbbbdade (redesign-passed 27). Open: F1 (C3 8, not held): combine Test S / Review S / Review M leave 34-45 % white
  under the grid; proposed check "a one-page Test / Review leaves at most one row's height under the grid, or uses no more columns than
  the Independent page at that size". O1 (item text): combine "+" spacing differs between pages. Backtest rows pv-combine-side-band /
  pv-unit-form-rename-side / -margin keep their old pointers until lf-checks' pixel tool (1c64a449) is on master; then fail 16014137,
  pass 668f6a8c / 1f18505d.

| Finding | Check (proposed / existing) | Backtest | On path | Would have saved |
|---|---|---|---|---|
| F1 white under the grid on a tight one-page Test / Review | proposed: ws-empty-band EB-PAGE "<= one row under the grid on a single page, else column count <= Independent's" | to add (fail 5ae74b97 combine Test S) | precritic via ws-empty-band | a re-grade |
- 2026-11-13 **composing:number_word_form PASSED** (critic nwf r3, 0fe802c4; r1 / r2 FAIL). redesign-passed.js PVW; PNGs
  design/status/lf-placevalue/nwf-pass/ (53) plus the r2 / r3 renders listed in critic-nwf3.md. Lesson 1 changed pages (number-name cells,
  14 of 30 at each seed) re-graded >= 8; ws-detailed-lesson --check / --repeats OK. Open, minor: N12 ("1 ones" steps). pv debt next
  (lead 11-13, lf-checks' pixel measure): combine S 38 %, unit_form rename=more side + margin, unit_form S EB-BAND 32.5 % (302).

### number_word_form rounds 2-3: findings -> checks
| Finding | Check (new / extended) | Backtest row (FAIL old -> PASS fix) | Path | Saved |
|---|---|---|---|---|
| N1 2-digit names: no named wrong answer | ws-words-checks WORDS-WRONG-RATE (new; reads the real provider) | pv-words-provider (2ccd5b21 -> 1e3b128e) | precritic opt-in | 1 round |
| N3 false hundreds steps under 100 | ws-words-checks WORDS-STEPS-TRUE (new) | pv-words-provider | precritic opt-in | 1 round |
| N2 TF claim not printed with H T O | ws-cell-checks --words-rules CLAIM-INK (new) | pv-words-claim | precritic opt-in | 1 round |
| N4 / N10 / N10b row answer places out of line | ws-cell-checks --words-rules ROW-SLOT-Y (new; lesson + guided rows; band 1,000 + zeroPlace always row) | pv-words-rowy, pv-words-rowy-1000 (706d940a -> 5a4ca828) | precritic opt-in (2 rows) | 2 rounds (N4 class came back as N10) |
| N5 model never shows its answer | ws-cell-checks --words-rules MODEL-ANSWER (new) | pv-words-model | precritic opt-in | 1 round |
| N6 chant vs slots; lesson ignored its practice opts | ws-lesson-unit chant-box (new, always on) | pv-words-chant | ws-lesson-unit (gate) | 1 round |
| N7 dropped space at the highlight split | ws-cell-checks --words-rules WORDS-TEXT (new) | pv-words-text | precritic opt-in | 1 round |
| N8 "seven / hundred eight" breaks | ws-cell-checks --words-rules WORDS-BREAK (new) | pv-words-break | precritic opt-in | 1 round |
| N9 card drew the legacy visual (2 answer places) | ws-empty-band --screen-parity EB-PARITY (new, lead ruling) | pv-words-parity | precritic opt-in | 1 round |
| N11 numeral-to-words one across at S | ws-empty-band EB-SIDE on the to_words option (exists; backtest added) | pv-words-towords-side (706d940a -> 5a4ca828) | precritic options variants | 1 round |
| band 20 S stretched rows | ws-empty-band EB-BAND (exists) | (builder r2 row) | precritic | 1 round |
| N12 "1 ones" step plural (minor, open) | PROPOSED: step-string lint \b1 (ones|tens|hundreds)\b | none | - | - |
| guided Model tab row 2.5-3.2 mm (guided.js, D3) | ROW-SLOT-Y records, does not judge the Model row | none | - | 0 - engine |
| card EB-SIDE 36-42 % (host width, D3) | ws-empty-band EB-SIDE (exists) | none | - | 0 - hosts |
- 2026-11-12 WEEK 2 (cap $45; branch claude/lf-placevalue-w2 from master d34311d5): pv card extended to number_word_form, compare,
  more_less_10, more_less_100 and signed by the owner (lead f448883f). number_word_form: words cell in place (EB-BAND 364 -> 47; the rest
  test.js / review.js), its lesson (lessons/families/placevalue.js), lesson 1 opted out of the new rows (cellPayload inPlace false); lesson
  baseline 1,556 hashes identical; detailed lessons OK except the known g1-oa1 / g3-oa8 E9 / E35. Critic nwf r1: FAIL (N1-N9, critic-nwf1.md).
  Fixed after it (not re-graded): N1, N3, N4, N8. Open: N2, N5, N6, N7, N9 (lead ruling), band=20 S, to_words capacity. Budget spent.

### Week 2 findings -> checks (owner 2026-11-09)
| Finding (critic nwf r1) | Fixed this round | Check | Backtest | On path | Saved |
|---|---|---|---|---|---|
| N1 2-digit names had no named wrong answer (TF all True, Reason It 1 item) | yes: providers/pv.js wrongAnswer M-V9 401 / M-L3 swap / M-Z1 for 2-digit | ws-words-checks WORDS-WRONG-RATE (DRAFT: getProvider reads every candidate as a nudge on both commits) | pending | not wired (draft) | 1 round once wired |
| N2 TF claim never prints with answerSlot hto | no | PROPOSED ws-cell-checks CLAIM-INK | none | - | - |
| N3 "thirty-five hundred: 0 in the hundreds" steps under 100 | yes: workedSteps 2-digit branch | ws-words-checks WORDS-STEPS-TRUE (DRAFT, same reason) | pending | not wired | 1 round once wired |
| N4 "one hundred" in a 2-digit row 5 mm lower | yes: two-line box only for names >= 15 chars over 100 | PROPOSED ws-cell-checks ROW-SLOT-Y | none | - | - |
| N5 model never shows its answer (scripted-model / guided / opener) | no | PROPOSED ws-empty-band --model-states MODEL-ANSWER | none | - | - |
| N6 chant "Three boxes" over 2-digit items; lesson role ignores practice opts | no | PROPOSED lesson-unit chant-box assertion | none | - | - |
| N7 "one hundredthirteen" in the guided model | no (source not found this round) | PROPOSED ws-cell-checks WORDS-TEXT | none | - | - |
| N8 "seven / hundred eight" breaks | yes: "n hundred" kept together (no-break space) | PROPOSED ws-cell-checks WORDS-BREAK | none | - | - |
| N9 card host draws legacy q.visual (two answer places) | no: lead ruling needed (D3 names worksheet / quiz, not card) | PROPOSED ws-empty-band SCREEN-PARITY | none | - | - |
| band=20 S 45 %, to_words capacity | no | ws-empty-band EB-BAND / options-render (exist) | none | precritic | - |
- 2026-11-09 ROUND 5 (lead, cap $20; branch claude/lf-placevalue-r5 from master 2fe21f2b): critic r5 (critic-r5.md) PASS for identify and
  unit_form on every changed page. N-r4-1 margin (rename line +3 digits after the fixed width: 27 %), G5 (Fix-it words from the pv frame),
  E-r4-1 (identify Guided two across, lesson data guidedCols: L 4 -> 3 pages) fixed. The unit_form worksheet host band (legacy cell) NOT
  fixed: hosts-lane code. PNGs: design/status/lf-placevalue/r5-pass/. Lesson 1 --check / --repeats OK; boot-smoke, providers-unit OK.

### Round 5 findings -> checks (owner 2026-11-09: every finding a check)
| Finding | Check that now catches it | Backtest row (FAIL old -> PASS fix) | On precritic / detailed-lesson path | Would have saved |
|---|---|---|---|---|
| N-r4-1 unit_form rename=more S side band passed at 29.9 % (fragile) | ws-empty-band `--margin N` (EB-SIDE / EB-BAND at 30 - N %) | pv-unit-form-rename-margin (2fe21f2b FAIL -> a1c8d595 OK) | backtest only: `--margin` not default on precritic (it would flag every near-limit cell of every lane; proposed as a lane opt-in once pinned) | 1 round (r5) |
| G5 error-analysis Fix-it singular word gives the answer | ws-fixit-words FIX-WORDS (new) | pv-unit-form-fixit-words (2fe21f2b FAIL -> a1c8d595 OK) | precritic (opt-in lf-placevalue newRow) | 2 rounds (r3b found it, open through r4) |
| E-r4-1 identify lesson L page 2 43 % empty (page 3 never moved up) | ws-empty-band `--page-fill` EB-PAGE (new) | pv-identify-lesson-page-fill (2fe21f2b FAIL -> 07634a75 OK) | precritic (opt-in lf-placevalue empty-band args) | 1 round (r4 -> r5) |
| unit_form worksheet host 32 % bottom band (legacy cell, rename=more) | ws-empty-band EB-BAND (exists; run with `--opts {"rename":"more"} --hosts worksheet`) | none yet: NOT FIXED (the cell is drawn by the legacy screen path, hosts lane) | precritic runs hosts with default opts only: option variants on hosts are not rendered | 0 (unfixed) - reason: hosts-lane code |
| N-r5-1 identify lesson L warm-up cells EB-SIDE 31 % (lesson.js two across) | ws-empty-band EB-SIDE `--roles lesson` (exists) | none: ENGINE-ROLES (lead D3), not fixed by pv | precritic empty-band row renders lesson for the lane skills | 0 - reason: engine finding, lf-engine |
| N-r5-2 S/M vocabulary cell grew into freed height (capIfEmpty 0.3), ~43 % empty split above and below | PROPOSED: EB-BAND on the vocab band (`.mq-lvocabcell` is not a kit cell today) | none | not on path | 0 - reason: grade unchanged (24 % by EB rule); engine |
- 2026-11-08 critic r4 (critic-r4.md, 98fb4236): **placevalue:identify and placevalue:unit_form PASSED** (redesign-passed.js PV4, pv approved
  siblings; PNGs design/status/lf-placevalue/{identify-pass,unit_form-pass}/). All five lesson #1 skills now pass. Open: G2 margin 0.1 point
  (N-r4-1), G5 error-analysis Fix-it singular word (out of bar), E-r4-1 lesson.js page split, the unit_form worksheet host band (legacy, 32 %).
- 2026-11-08 OWNER RULINGS (via the lead, "yes to your recommendations"): (1) fact-probe is OUT OF SCOPE for pv - card re-signed
  (lead 1e2422e7, merged into r4). (2) combine band 99 at S: the side space is ACCEPTED, the line is not widened - an OWNER-RULED
  PIN on that cell geometry (combine band=99, size S, the two-part frame cells): a side-band finding there is not a pv defect.
- 2026-11-08 ROUND 4 (lead, cap $35; branch claude/lf-placevalue-r4 from master 8573c66a): identify E-A1 (lead ruling: pv-owned) - the
  "ones" vocabulary picture drawn compact (lesson.js `blocks` opt-in `compact`); unit_form G2 - rename frames' write line +2 digits at S.
  Checks first: ws-empty-band --vocab-ink (EB-VOCAB) on precritic's path, `--only`; backtests pv-identify-vocab-ink, pv-unit-form-rename-side.
- 2026-11-08 critic r3c (critic-r3c.md, on ce9a2fc4): expand still PASSES on the new deal; **placevalue:value and placevalue:combine
  PASSED** (redesign-passed.js, pv approved siblings; PNGs design/status/lf-placevalue/{value-pass,combine-pass,expand-r3c}/).
  identify PASSES if the lead rules E-A1 (lesson.js blocks picture height) engine; else its lesson p2 is C3 7. unit_form not graded (G2 open).
- 2026-11-08 DEPLOY HOLD (lead): lesson 1 (g2-nbt3) `ws-detailed-lesson --check` FAILED on 9b0972f7 (E9c, E11, E24, E24b; master OK).
  Fixed 8d80d13b + the zero-cap follow-up: E24 zero place drawn in the fresh deal (not dealIndex), E24b the Prerequisite Check dealt as
  one page (print-sheet pageLr6), E11 / E9c / E9b the pack's refs `cellPayload {noTabSpacer, inPlace: false}`. Lesson 1 --check and
  --repeats OK; lessons 3, 5a, 5b, 6 --check OK; g1-oa1 and g3-oa8 FAIL identically on master (E9 / E35: not pv). The five passed
  lessons are opt-in precritic rows; backtest pv-detailed-lesson-1 PASS. ws-dealer-uniform combine some / always OK; combine
  zeroPlace=none FAIL (21) is pre-existing (same at 9b0972f7). Expand / combine pages now DEAL different numbers (zero position
  spread by the fresh deal's cap, not by index): layout unchanged, but the graded expand pages are not byte-identical any more.
  Targeted critic r3c (identify / value lessons, combine changed pages) was stopped when the hold came: waits for the lead.
- 2026-11-08 critic r3 (critic-r3.md) + r3b (critic-r3b.md): **placevalue:expand PASSED** (redesign-passed.js 4db17849, pv approved
  sibling; 41 expand pages byte-identical HEAD vs the graded aacae5ea). identify (F3 vocab fixed aacae5ea, F4 heading fixed in
  lesson.js 70e35893 - other short lessons byte-identical), value (G1 vocab fixed 94de4e16 / 671014c0), combine (F1 fixed, F2 S fixed
  deb9e426; band 99 M EB-BAND and test L EB-SIDE are layout / test.js), unit_form (G2 rename=more S side bands open) - each needs a
  re-grade of only those pages. Evidence PNGs: design/status/lf-placevalue/expand-pass/. Deploy gates on 4db17849: ws-redesign-passed,
  code-snapshot, standards, search-terms, providers-unit, boot-smoke OK; ws-stamp-assets --check stale (integrator stamps).
- 2026-11-08 SMALL FIX PASS before critic r3 (builder, mq-opus-medium), 064e243e: (2) combine band=99 S: two-part frames held to
  3 across at S (footprint hardCap 3) and, 3+ across, "= ____" on its own line: 3x10 one-line cells at 35 % -> 3x9 two-line cells
  as tall as their ink; (3) expand band=99 S: the 2-place row may stand 3 across at S, the number over "= [ ] + [ ]" (S only: two
  across, TWO_COL_ROWS 8 rows stretched M to 45 %). options-verify --band-h13 combine,expand FAIL (2) -> OK; backtest pv-r3-band99-s
  PASS (fail ce2d4c96). (1) EB-FOOT on mixed-practice NOT a pv footprint: ws-empty-band pairs each cell with measured[fits[0].cols],
  but mixed-practice's fits[0].cols is the LATTICE N (4 / 6), not the count across (identify L 2 across, measured[2] 45.0 = drawn
  45.4; expand M 1 across, measured[1] 18.0 vs drawn 19.6) - the check's pairing (tests/scripts/ws-empty-band.cjs, lf-checks).
  Left at the 30 % rules (band=99, independent / test / review): combine S EB-SIDE 32 % (two-line ink 26 mm in a 61.5 mm cell),
  combine M independent EB-BAND 30.0 % and expand M EB-SIDE 33 % (pre-existing: TWO_COL_ROWS / full-width row), combine test L
  EB-SIDE 30 % (pre-existing).
- 2026-11-08 FRESH BUILDER r3 (rule 7, mq-opus-medium), commits 4a57b5c2..HEAD. N1-N4 FIXED (providers/pv.js, gen-pv.js): checks
  --pv-r2 N1..N4 FAIL on b28a0867 (23/2400, 120/160, 180/1800, 96/480) -> OK; backtests pv-r2-wrong-differs / printed-instruction /
  combine-parts / place-word-live armed (pass 4a57b5c2), PASS. N5-N8 checks BUILT (opt-in via opt-in-rules.json; default runs unchanged):
  N5 options-render --band-h13, N6 ws-cell-checks --h13-abs (30 % of the full cell, lead ruling 2026-11-08), N7 precritic `newRow`
  review rows + lesson rows with --rules H13-ABS,GRID-EVEN-ALL, N8 ws-coverage-matrix --red-no-baseline PAGEFILL,H5. Backtests
  pv-r2-band-h13 / cell-h13-abs / review-one-layout PASS (fail 5aadc52d, pass dca16b12); pv-r2-red-no-baseline PENDING. Cell fixes:
  N5 comma track on the digits' line height (value band 9,999 L 12 -> 18 items); N6 rename frames one full-width row (`rowOnly`) with
  a 5-digit write line (S 16 in 2x8 at 44 % bands -> 15 in 1x15); N7 3-across combine frames ghost-backed (unit_form review S 0 findings).
  NOT FIXED (owner elsewhere): N8 the 2-column request - sheet/layout.js resolveSectionLayout gives Auto and an explicit N the same item
  cap (itemCap / fp.maxCols / hardCap); a footprint cannot say "1 column on Auto, 2 when asked" (proposed: an `autoMaxCols` footprint
  field read in the Auto `top` and the dense `colOpts`); allowing 2 columns in the cell made Auto pick 3x9 wrapped expand rows at S.
  Remaining at the 30 % rule: combine band=99 S/M independent (3x10 rows held by DENSE_CEILING S 30, one-line 2-part frames in 22.8 mm
  cells) and expand band=99 S (2-place row in a full-width cell, 34 % side bands) - pv, not started (time); review / lesson / guided
  H13-ABS rows (review.js R-c, lesson.js warm-up rows, guided.js R-e) - roles.
- 2026-11-07 ~20:00 FINAL HAND-OVER of the resumed round. Checks from critic r2 (62b1bdcd): ws-providers-unit `--pv-r2 N1,N2,N3,N4`
  (WRONG-DIFFERS per slot 23/2400, PRINTED-INSTRUCTION 120/160, COMBINE-PARTS 180/1800, PLACE-WORD-LIVE 96/480 — all FAIL on HEAD),
  wired via opt-in-rules.json `providers`; default run unchanged (105431 OK); four PENDING backtest rows (arm with the fix commit).
  PROPOSED (not built): N5 options-verify --bands no H13 exemption; N6 H13-ABS in ws-cell-checks; N7 opt-in rules on lesson / review rows;
  N8 lane-own PENDING(no-baseline) rows with PAGEFILL / H5 count RED. NEXT ROUND (fresh builder, rule 7): fix N1-N4 in providers/pv.js
  and gen-pv.js (per-slot wrong answers; option-aware instruction for the item-less path; combine >= 2 parts on band 99; place words
  only up to the number's highest place), then N5-N8 cells, precritic, critic r3.
- 2026-11-07 resumed round (lead, $80): merged integration; builder r2 (9f483f78, 9b67cd84): every pv cell fits every offered option on
  its own pages (cell-checks combine 196→0, value 48→0, expand 32→24 lesson.js, unit_form 22→10 reason-it.js); precritic r4 12 FAIL, all
  owned elsewhere or process; fact-rows opEm crash = master hotfix 1000d1ad9 cherry-picked (38be3ad1). Critic r2 (critic-r2.md): FAIL all
  five — N1 identify T/F key wrong (C2 3), N2 instruction, N3 combine band 99 one-part (C2 4), N4 'hundreds' on 2-digit, N5 / N6 band
  pages' empty bands, N7 review mixes two layouts (r1 F9 again), N8 2-column request ignored (r1 F21 again). RULE 7: N7 / N8 survived two
  medium rounds -> build loop stopped; checks for N1-N3 built, N4-N8 proposed; LESSONS_LEARNED L25-L28 + the r2 section; speed-audit.
  Shared-role findings filed by the critic: R-a true-false.js:43 answer line by digit count; R-b guided.js:606 three hint lines; R-c review
  rows grow to the fill limit; R-d true-false 4 items at S like L.
- 2026-11-07 lead D4 / D5: (D4) writeValue: false added to the identify Warm-up / mixWith refs OUTSIDE the lane block in
  js/modules/lessons/prereqs.js — the addition no-regroup lessons (the `pv` ref ~line 91 and the three mixWith refs ~96 / 101 / 107)
  and number_sense:nearest_10 (skills ~373, mixWith ~409); they practise the place, not the value. MERGE TRAIN: lf-engine moves
  prereqs.js records to lessons/families/*.js — port these six opts and the lf-placevalue block. (D5) sheet/contract.js
  INSTRUCTION_LIBRARY + 'place-circle-value' (lead's text) and 'place-write-value' (the bank form, same pattern); identify uses
  them when writeValue is on (gen-pv printText, provider instructionKey).
- 2026-11-07 lead rulings T1 / T2 on the opt-in checks: H13-ABS limit 35 % of (cell − Hw), not 30 % (evidence: approved
  sub_50_no_regroup / sub_2d_1d L 27 % raw, add_facts L 30 % fire at 30 %; pv value L 34 %, the critic's pv bands 34–55 %; backtest
  optin-h13-abs still FAIL 14.6 mm ≥ 14.5 mm limit / OK); SCREEN-DIGIT keeps the size floor for every skill, weight ≥ 700 only for
  placevalue:* (paper bold); backtest optin-screen-digit PASS. Sibling: H13-ANY (band anywhere) stays in lf-ops' ws-cell-checks.
- 2026-11-07 lead rulings after r1: D1 lane owns the additive checks H13-ABS, WRONG-FITS per slot, GRID-EVEN all sections,
  SLOT-W-EQUAL, DRAW-CAP, SCREEN-DIGIT, options-verify bands (opt-in, precritic --skill only); precritic plan-from-card is lf-ops'
  (fix4 branch, merge when it lands). D2 stretch: owner asked; carried "offered, not graded" (RUBRIC scope note), no re-sign.
  D3 engine findings (F2 opener, F17 reason-it, F21 pagination: shared-roles lane, wave 2; F18 lesson half: lf-engine) are graded
  in critic r2 but do not hold the pv skills. Two builders running: pv fixes (gen-pv / cells / provider) and the checks.
- 2026-11-07 critic r1 (design/audit/runs/lf-placevalue/critic-r1.md): FAIL on identify, value, expand, combine, unit_form; 23 findings
  (F1 H13 empty bands, F3 wrongAnswer per slot, F4 writeValue missing, F5-F7 paper / screen parity and screen digits, F8 Size S on
  unit_form, F9 two geometries, F10 slot width, F11-F14 worked-step text, F2 / F17 / F18 / F21 engine roles). Rule-00 lists in
  design/status/speed-audit.md "lf-placevalue critic r1".
- 2026-11-07 precritic r2 (9888bad1 = integration tip + lane): 25 PASS, 2 FAIL (sibling-compare, options-render combine zeroPlace=none L),
  1 SKIPPED (card-not-offered); lead rulings R1-R3 (owner pin "Yes, accept 10"); critic r1 launched.
- 2026-11-07 r0 → fixes (4193f4b, a73304fd): combine dealer (dealIndex + freshDeal), CL-40 spacer for pv / pv-support equation rows
  (page + measuring cell), WRAP-OP (no-break expression; numeric frames never break), lesson data for 5 skills (chartWide / chartRow /
  tailLast), combine's worked steps write one digit a step. Backtests pv-combine-dealer, pv-lesson-data, pv-equation-row-cl40: PASS.
  Handed over: lesson Independent page PAGEFILL (lf-engine, roles/lesson.js); ws-card-rulings has no pv reader (lf-checks).
  Found next: expand's practice card is the legacy 'expanded' interactive (no kit cell, no Check button; ws-chromebook-fit FAIL);
  the chart support's heads are 5.8 pt at S (TY-11, pv-support-cell.js placeChartHTML).
- 2026-11-07 Decimals sizing: decimals:mult_decimal / div_decimal (gen-fractions.js, fractions lane) are legacy (emoji, colour, printFormat
  HTML, no kit cell, provider or options); decimal_models needs the unbuilt hundred-square template and the stack's dp track. A full
  family lane (spec card, two templates, migration): not started here.
- 2026-11-07 Lane started from 9398c3a; brief `design/lessons-first/briefs/w1-placevalue.md` written; pv card drafted and generated; owner questions sent to the lead.
- 2026-11-20 HINT-NO-BLANK every-skill sweep (builder, medium: first build of a new check tool). New gate
  tests/scripts/ws-hint-no-blank.cjs (every live skill x 4 seeds, generateQuestionFor; workedStepsFor, sayFor, q.hint,
  generateSolutionSteps): master 65c28ccdf 675 / 734 skills print a blank in their screen help; fix 2b2a03c0b 0.
  Fixes: support-ladder.js leaves the answer SENTENCE out instead of blanking it (keeps S8, ws-support-ladder OK; a sum ending
  in the answer stops before it; a value the question gives is no leak), Say line = provider sayFill with ONE gap (the answer)
  or not shown; '= ?' hints rewritten (word-work.js workHint, gen-operations, gen-algebraic, gen-fractions); solution-display
  factors_identify threw. Exemptions, each named: SOL "Problem:" line (the question as asked), a worked gap filled by a later
  step, the Say line's one answer gap. HELP-EMPTY pinned (28 legacy skills with no provider steps whose every step states the
  answer; shrink-only). Backtest `hint-no-blank-every-skill` PASS; on precritic --skill (gate hint-no-blank); ledger row.
  Print unchanged: ws-role-sweep 512/512 identical vs master, ws-lesson-baseline --check 2590 identical, ws-capacity-pin OK.
  RULING ASKED: owner S8 (no answer in the ladder) vs the unit-form "help filled" precedent - kept S8; 100 skills lose the
  Say line (frames of given-value gaps without sayValues) until their providers add sayValues.

### HINT-NO-BLANK hand-off (lead ruling option 3, 2026-11-20): provider work owed by the family lanes

Both lists live in tests/scripts/ws-hint-no-blank.cjs and may only shrink (a new skill joining either FAILs). A lane removes
its skills from the pin in the change that fixes them.

**EMPTY_PIN - write provider `workedSteps` (every current step states the answer, so the "Here is how" box is hidden):**

| Lane | Skills (workedSteps) |
|---|---|
| fractions lane | `conversions:find_whole_from_pct`, `conversions:mixed_conversions`, `fraction_operations:div_unit_frac_nv`, `fraction_operations:estimate_frac_ops`, `fraction_operations:frac_10_100_nv`, `fraction_operations:frac_mult_word`, `fraction_operations:frac_mult_word_plain`, `fraction_operations:frac_word_mixed_plain`, `fraction_operations:mult_frac_whole_nv`, `fraction_operations:unit_frac_div_whole`, `fraction_operations:whole_div_unit_frac`, `fractions:compose_target_frac`, `fractions:equiv_frac_nv` |
| geometry lane | `angles_lines:identify_angles`, `angles_lines:mixed_angles_lines`, `area_perimeter:area_distributive_visual`, `area_perimeter:area_polygon_decompose`, `area_perimeter:area_triangle`, `area_perimeter:area_unit_squares`, `area_perimeter:mixed_area_perimeter`, `coordinates:net_surface_area`, `geo_mixed:geo_meas_all`, `shapes_classify:classify_triangles`, `shapes_classify:cross_section_3d`, `shapes_classify:mixed_shapes`, `shapes_classify:net_identify` |
| lf-algebra | `algebra:build_expr_multdiv` |
| time-money / measurement lane | `measurement:capacity` |

**SAYLESS_PIN - add provider `sayValues` (the frame has gaps for values the question does not show, so no Say line):**

| Lane | Skills (sayValues) |
|---|---|
| fractions lane | `decimals:decimal_nl_drag`, `fraction_operations:add_frac_unlike`, `fraction_operations:add_fractions_like`, `fraction_operations:add_mixed_like`, `fraction_operations:add_mixed_unlike`, `fraction_operations:div_unit_fraction`, `fraction_operations:mult_frac_frac`, `fraction_operations:mult_frac_whole`, `fraction_operations:sub_frac_unlike`, `fraction_operations:sub_fractions_like`, `fraction_operations:sub_mixed_like`, `fraction_operations:sub_mixed_unlike`, `fractions:compare`, `fractions:compare_fractions_nl`, `fractions:compare_to_half`, `fractions:equiv_frac_visual`, `fractions:fraction_nl_drag`, `fractions:identify`, `fractions:identify_fraction_nl`, `fractions:mixed_nl_drag`, `fractions:write_fraction`, `fractions:write_fraction_nl` |
| k2 (counting) lane | `comparing:compare_groups`, `composing:base10_build`, `composing:base10_build_hundreds`, `composing:chart_to_120`, `composing:compose_whole`, `composing:fraction_number_line`, `composing:hundreds_chart_fill`, `composing:odd_even`, `composing:ten_frame_build_teen`, `composing:whole_as_fraction` |
| lf-algebra | `algebra:function_table_easy`, `algebra:function_table_find_inputs`, `algebra:function_table_find_rule`, `algebra:function_table_hard`, `algebra:two_step_estimate_check`, `algebra:two_step_letter_equation`, `patterns:follow_given_rule`, `patterns:notice_patterns`, `patterns:number_patterns_rule`, `patterns:skip_count_grid`, `patterns:skip_count_line` |
| lf-ops | `addition:add_sub_fact_family`, `addition:cloze_addition`, `addition:fact_family_sort`, `addition:nl_add`, `division:div_remainders`, `integers:integer_nl_drag`, `multiplication:arrays_groups`, `multiplication:count_by_10s`, `multiplication:count_by_11s`, `multiplication:count_by_12s`, `multiplication:count_by_2s`, `multiplication:count_by_3s`, `multiplication:count_by_4s`, `multiplication:count_by_5s`, `multiplication:count_by_6s`, `multiplication:count_by_7s`, `multiplication:count_by_8s`, `multiplication:count_by_9s`, `multiplication:count_by_tables`, `multiplication:dot_array_mult`, `multiplication:mult_arrays`, `multiplication:mult_chart`, `multiplication:mult_chart_easy`, `multiplication:mult_chart_headers`, `multiplication:mult_chart_pattern`, `multiplication:mult_chart_shade`, `multiplication:mult_comparison`, `multiplication:mult_comparison_plain`, `multiplication:mult_equal_groups`, `multiplication:mult_properties`, `number_ops_mixed:word_problems_mixed`, `number_ops_mixed:word_problems_mixed_plain`, `subtraction:sub_5_pictures` |
| lf-placevalue | `number_sense:between_tens`, `number_sense:estimate_diff`, `number_sense:estimate_products`, `number_sense:estimate_quotient`, `number_sense:estimate_sum`, `number_sense:estimate_sums_diffs`, `number_sense:nearest_10`, `number_sense:nearest_100`, `number_sense:nearest_1000`, `number_sense:nearest_10000`, `number_sense:nearest_100000`, `number_sense:nearest_million`, `number_sense:reasonable_quotients`, `number_sense:round_nl_hundred_thousands`, `number_sense:round_nl_ten_thousands`, `number_sense:round_nl_thousands`, `number_sense:round_sort_10`, `number_sense:round_sort_100`, `number_sense:round_sort_1000`, `number_sense:round_sort_10000`, `number_sense:round_sort_100000`, `number_sense:round_sort_hundredths`, `number_sense:round_sort_million`, `number_sense:round_sort_tenths`, `number_sense:rounding_table`, `number_sense:rounding_visual`, `placevalue:combine`, `placevalue:expanded_notation`, `placevalue:identify`, `placevalue:one_tenth_value`, `placevalue:place_value_10x`, `placevalue:place_value_disks`, `placevalue:pv_digit_drag`, `placevalue:ten_times_story`, `placevalue:ten_times_value` |
| lf-vocab | `vocabulary:vocab_grade_pictures` |
| time-money / measurement lane | `measurement:clock_parts`, `measurement:coin_value`, `measurement:count_notes_and_coins`, `measurement:elapsed_15min`, `measurement:elapsed_30min`, `measurement:elapsed_find_duration`, `measurement:elapsed_find_start`, `measurement:elapsed_hour`, `measurement:elapsed_mixed`, `measurement:elapsed_visual_easy`, `measurement:elapsed_visual_hard`, `measurement:elapsed_visual_medium`, `measurement:enough_money`, `measurement:minutes_by_fives_all`, `measurement:money`, `measurement:money_change`, `measurement:money_compare`, `measurement:time_fives_ring`, `measurement:time_sense` |

- 2026-11-20 option 3 (lead ruling on the S8 conflict) built, 990d37c13: the Say line fills the numbers the question SHOWS
  (operands, q.pv.n, the text's numbers) and never the answer; no worked step -> no "Here is how" box (HELP-EMPTY-HIDDEN card
  assertion in ws-hint-no-blank). Counts: empty-box 28 skills, Say-less 131 skills (both pinned, shrink-only; table above).
  HELP-EMPTY-HIDDEN does not FAIL on ada1a1e73: no item there has no step AND a Say line (the 28 cards drew no box; a forced
  probe over every provider skill found none) - ledger row exempt, the assertion is a guard. unit_form help: hash-identical to
  master 65c28ccdf on the card (box DOM, hint, Say, steps; ws-unit-form-bank seeds 3, 7, 11, 19, 42, 77), no exception needed.

- 2026-11-20 HINT-NO-BLANK critic r1 FAIL -> r2 rebuild (fresh fixer, medium: rebuild after a failed critic; round 2 of cap 2).
  ONE root cause: ws-hint-no-blank passed every finding. Checks built FIRST, each FAILS on fafc417d1 (backtest rows
  hint-no-blank-r2-*, fix 16b11a6ef, all PASS): WORKED-GAP (fill must be in a SHOWN step: F1 F2), HINT-LEAK + SAY-LEAK
  (F3), STEPS-LEAK (list / long-word / sort answers, "Answer:" / "[object": F4 F13 F14), UNIT-CUT (unit test of the
  multi-word unit cut: F7), HELP-EMPTY-HIDDEN + status line (F8), BARE-STEP (F9), SAY-FILL + SAY-GAP-GIVEN (F10 F11),
  HELP-THIN + LISTEN (F5 F6), S8-EXCEPTION (lead: digit_value_unit_form is the ONE named exception, "owner request
  2026-11-15, fixed by lead"; a second entry or q.fullWorked on another skill FAILs; also in ws-support-ladder).
  `--only <CHECK>[,..]` judges one check. Old row hint-no-blank-every-skill now passes on 16b11a6ef with --only BLANK
  (its pass commit 2b2a03c0b only passed through the rawSteps hole).
  Fixes: support-ladder.js (gap facts asked in words "7 plus what number makes 10?"; bare step -> "Now work out 10 + 5."
  or dropped when it repeats; cut at "= 18 square units."; answer tokens for lists, sorts, long words, expressions;
  fallback "Answer:" lines dropped and "Hint:" stripped; a thinned help closes with the skill's Steps line, a clean hint
  or the sum; fractions are one given value; a 1-gap Say whose only question number is the answer is filled; Listen
  without a Say line; "Not yet. Try again." when no box); contract.js screenHelp member (screen only, never printed);
  pv.js identify screenHelp (steps end "Find the place name that starts with H.", Say "The 8 is in the ___ place."; no
  "write what it is worth" step: the practice card has no value box);
  hints: sub_facts / div_facts / area_triangle (gen-operations.js, gen-geometry.js).
  Pins (shrink-only, full sweep FAILS a stale entry): EMPTY_PIN 28 -> 25 (8 left; 5 joined that showed "Answer: ..."
  before and now hide the box), SAYLESS_PIN 131 -> 126 (identify + 5 fraction skills left; fractions:shade_fraction joined:
  its Say filled the 3 of "2/3"), new pins in tests/fixtures/hint-no-blank-pins.json: HINT-LEAK 168, STEPS-LEAK 12,
  BARE-STEP 1, HELP-THIN 5 (tables below). Print unchanged: ws-role-sweep 512/512 identical vs master e487f8f9a,
  ws-lesson-baseline --check 2590 identical (pinned all-lessons baseline) and 334 identical vs a master render, ws-capacity-pin OK;
  unit_form help md5-identical to master (ws-hint-shots --dump, 6 seeds). Renders: design/status/lf-placevalue/hint-no-blank/r2/.
  Out of scope, for the lead: F12 (44 px Listen / Hint / Read, 46 px boxes at 820) -> lf-hosts; expanded_notation's steps
  write every part of the answer ("The 7 is in the hundreds place: 7 × 100.") - pre-existing, ours, not flagged;
  ws-hint-shots deals its first item differently run to run (both trees).
  Gates: ws-hint-no-blank OK (734 skills), ws-support-ladder OK (default and --wide), ws-unit-form-bank OK, ws-boot-smoke OK,
  ws-code-snapshot OK (741), ws-redesign-passed OK, ws-precritic-plan OK, ws-backtest 9/9 PASS. ws-precritic --skill placevalue:identify
  --strict: stopped at 25 min by the run's timeout (34 PASS); its 7 FAILs are print / card gates (spec-card signature, coverage-matrix
  PAGEFILL, empty-band, cell-checks lesson OVERFLOW, two-step align, sibling-compare) - print is identical to master, and empty-band
  FAILs the same 69 on master e487f8f9a.
### HINT-NO-BLANK r2 hand-off (2026-11-20): pins by owner lane

Every list may only shrink: a skill joining FAILs, and on a full sweep a pinned skill that passes FAILs until it is taken off (tests/scripts/ws-hint-no-blank.cjs EMPTY_PIN / SAYLESS_PIN; tests/fixtures/hint-no-blank-pins.json). These replace the two tables above.

**EMPTY_PIN (25) - write provider workedSteps that teach without the answer (the box is hidden today):**

| Lane | Skills |
|---|---|
| fractions lane | `conversions:find_whole_from_pct`, `conversions:mixed_conversions`, `fraction_operations:div_unit_frac_nv`, `fraction_operations:estimate_frac_ops`, `fraction_operations:frac_mult_word`, `fraction_operations:frac_mult_word_plain`, `fraction_operations:frac_word_mixed_plain`, `fraction_operations:mixed_fraction_ops`, `fraction_operations:mult_frac_whole_nv`, `fraction_operations:unit_frac_div_whole`, `fraction_operations:whole_div_unit_frac`, `fractions:equiv_frac_nv`, `fractions:order_fractions` |
| geometry lane | `angles_lines:identify_angles`, `angles_lines:mixed_angles_lines`, `coordinates:net_surface_area`, `shapes_classify:classify_triangles`, `shapes_classify:cross_section_3d`, `shapes_classify:mixed_shapes`, `shapes_classify:net_identify`, `shapes_early:compose_rect_from_squares` |
| lf-algebra | `algebra:build_expr_multdiv` |
| lf-ops | `multiplication:mixed_multiplication`, `multiplication:mult_missing_digit` |
| time-money / measurement lane | `measurement:capacity` |

**SAYLESS_PIN (126) - add a screen Say line (provider screenHelp.say, or sayValues of given values only):**

| Lane | Skills |
|---|---|
| fractions lane | `decimals:decimal_nl_drag`, `fraction_operations:add_frac_unlike`, `fraction_operations:add_fractions_like`, `fraction_operations:add_mixed_like`, `fraction_operations:add_mixed_unlike`, `fraction_operations:sub_frac_unlike`, `fraction_operations:sub_fractions_like`, `fraction_operations:sub_mixed_like`, `fraction_operations:sub_mixed_unlike`, `fractions:compare_fractions_nl`, `fractions:equiv_frac_visual`, `fractions:fraction_nl_drag`, `fractions:identify`, `fractions:identify_fraction_nl`, `fractions:mixed_nl_drag`, `fractions:shade_fraction`, `fractions:write_fraction`, `fractions:write_fraction_nl` |
| k2 (counting) lane | `comparing:compare_groups`, `composing:base10_build`, `composing:base10_build_hundreds`, `composing:chart_to_120`, `composing:compose_whole`, `composing:fraction_number_line`, `composing:hundreds_chart_fill`, `composing:odd_even`, `composing:ten_frame_build_teen`, `composing:whole_as_fraction` |
| lf-algebra | `algebra:function_table_easy`, `algebra:function_table_find_inputs`, `algebra:function_table_find_rule`, `algebra:function_table_hard`, `algebra:two_step_estimate_check`, `algebra:two_step_letter_equation`, `patterns:follow_given_rule`, `patterns:notice_patterns`, `patterns:number_patterns_rule`, `patterns:skip_count_grid`, `patterns:skip_count_line` |
| lf-ops | `addition:add_sub_fact_family`, `addition:cloze_addition`, `addition:fact_family_sort`, `addition:nl_add`, `division:div_remainders`, `integers:integer_nl_drag`, `multiplication:arrays_groups`, `multiplication:count_by_10s`, `multiplication:count_by_11s`, `multiplication:count_by_12s`, `multiplication:count_by_2s`, `multiplication:count_by_3s`, `multiplication:count_by_4s`, `multiplication:count_by_5s`, `multiplication:count_by_6s`, `multiplication:count_by_7s`, `multiplication:count_by_8s`, `multiplication:count_by_9s`, `multiplication:count_by_tables`, `multiplication:dot_array_mult`, `multiplication:mult_arrays`, `multiplication:mult_chart`, `multiplication:mult_chart_easy`, `multiplication:mult_chart_headers`, `multiplication:mult_chart_pattern`, `multiplication:mult_chart_shade`, `multiplication:mult_comparison`, `multiplication:mult_comparison_plain`, `multiplication:mult_equal_groups`, `multiplication:mult_properties`, `number_ops_mixed:word_problems_mixed`, `number_ops_mixed:word_problems_mixed_plain`, `subtraction:sub_5_pictures` |
| lf-placevalue | `number_sense:between_tens`, `number_sense:estimate_diff`, `number_sense:estimate_products`, `number_sense:estimate_quotient`, `number_sense:estimate_sum`, `number_sense:estimate_sums_diffs`, `number_sense:nearest_10`, `number_sense:nearest_100`, `number_sense:nearest_1000`, `number_sense:nearest_10000`, `number_sense:nearest_100000`, `number_sense:nearest_million`, `number_sense:reasonable_quotients`, `number_sense:round_nl_hundred_thousands`, `number_sense:round_nl_ten_thousands`, `number_sense:round_nl_thousands`, `number_sense:round_sort_10`, `number_sense:round_sort_100`, `number_sense:round_sort_1000`, `number_sense:round_sort_10000`, `number_sense:round_sort_100000`, `number_sense:round_sort_hundredths`, `number_sense:round_sort_million`, `number_sense:round_sort_tenths`, `number_sense:rounding_table`, `number_sense:rounding_visual`, `placevalue:combine`, `placevalue:expanded_notation`, `placevalue:one_tenth_value`, `placevalue:place_value_10x`, `placevalue:place_value_disks`, `placevalue:pv_digit_drag`, `placevalue:ten_times_story`, `placevalue:ten_times_value` |
| lf-vocab | `vocabulary:vocab_grade_pictures` |
| time-money / measurement lane | `measurement:clock_parts`, `measurement:coin_value`, `measurement:count_notes_and_coins`, `measurement:elapsed_15min`, `measurement:elapsed_30min`, `measurement:elapsed_find_duration`, `measurement:elapsed_find_start`, `measurement:elapsed_hour`, `measurement:elapsed_mixed`, `measurement:elapsed_visual_easy`, `measurement:elapsed_visual_hard`, `measurement:elapsed_visual_medium`, `measurement:enough_money`, `measurement:minutes_by_fives_all`, `measurement:money`, `measurement:money_change`, `measurement:money_compare`, `measurement:time_fives_ring`, `measurement:time_sense` |

**HINT-LEAK (168) - rewrite q.hint to give the strategy without the result:**

| Lane | Skills |
|---|---|
| data lane | `data_analysis:mad`, `data_analysis:mixed_data_analysis`, `graphs:pictograph_how_many_more` |
| fractions lane | `conversions:d_to_p`, `conversions:f_to_d`, `conversions:find_whole_from_pct`, `conversions:mixed_conversions`, `conversions:p_to_d`, `conversions:percent_of_number`, `decimals:mixed_decimals`, `decimals:round_decimals`, `frac_dec_mixed:conversions_all`, `frac_dec_mixed:decimals_all`, `frac_dec_mixed:fdp_all`, `fraction_operations:add_frac_like_nv`, `fraction_operations:add_frac_unlike`, `fraction_operations:add_frac_unlike_nv`, `fraction_operations:add_fractions_like`, `fraction_operations:add_mixed_like_nv`, `fraction_operations:add_mixed_unlike_nv`, `fraction_operations:decompose_frac_nv`, `fraction_operations:decompose_fractions`, `fraction_operations:div_unit_frac_nv`, `fraction_operations:div_unit_fraction`, `fraction_operations:estimate_frac_ops`, `fraction_operations:frac_10_100`, `fraction_operations:frac_10_100_nv`, `fraction_operations:frac_as_div_nv`, `fraction_operations:frac_as_div_word`, `fraction_operations:frac_as_division`, `fraction_operations:frac_mult_word`, `fraction_operations:frac_mult_word_plain`, `fraction_operations:frac_word_mixed`, `fraction_operations:frac_word_mixed_plain`, `fraction_operations:frac_word_problems`, `fraction_operations:frac_word_problems_plain`, `fraction_operations:mixed_fraction_ops`, `fraction_operations:mult_frac_frac`, `fraction_operations:mult_frac_frac_nv`, `fraction_operations:mult_frac_whole_nv`, `fraction_operations:mult_scaling_nv`, `fraction_operations:sub_frac_like_nv`, `fraction_operations:sub_frac_unlike`, `fraction_operations:sub_frac_unlike_nv`, `fraction_operations:sub_mixed_like`, `fraction_operations:sub_mixed_like_nv`, `fraction_operations:unit_frac_div_whole`, `fraction_operations:whole_div_unit_frac`, `fractions:equiv_frac_nv`, `fractions:equiv_frac_visual`, `fractions:fraction_nl_drag`, `fractions:fraction_of_set`, `fractions:fraction_of_set_hard`, `fractions:fraction_of_set_hard_nv`, `fractions:fraction_of_set_nv`, `fractions:graph_fractions`, `fractions:identify_nv`, `fractions:mixed_fractions`, `fractions:order_fractions`, `fractions:shade_fraction` |
| geometry lane | `angles_lines:additive_angles`, `angles_lines:angles_around_point`, `angles_lines:angles_in_right_angle`, `angles_lines:angles_on_straight_line`, `angles_lines:identify_angles`, `angles_lines:identify_lines`, `angles_lines:measure_angles`, `angles_lines:mixed_angles_lines`, `area_perimeter:area`, `area_perimeter:area_distributive_visual`, `area_perimeter:area_missing_side`, `area_perimeter:area_polygon_decompose`, `area_perimeter:area_unit_squares`, `area_perimeter:composite_shapes`, `area_perimeter:mixed_area_perimeter`, `area_perimeter:perimeter`, `area_perimeter:perimeter_grid`, `area_perimeter:perimeter_missing_side`, `area_perimeter:volume`, `area_perimeter:volume_composite`, `area_perimeter:volume_missing_edge`, `coordinates:coord_distance_q1`, `coordinates:coord_polygon`, `coordinates:mixed_coordinates`, `coordinates:net_surface_area`, `geo_mixed:geo_meas_all`, `geo_mixed:geometry_all`, `shapes_classify:classify_triangles`, `shapes_classify:cross_section_3d`, `shapes_classify:mixed_shapes`, `shapes_early:compose_rect_from_squares`, `shapes_early:compose_shapes`, `shapes_early:measure_nonstandard`, `shapes_early:mixed_shapes_early`, `shapes_early:name_3d_shapes` |
| k2 (counting) lane | `composing:make_ten`, `composing:mixed_composing`, `composing:odd_even`, `composing:whole_as_fraction` |
| lead (mixed reviews) | `all_mixed:custom_mixed`, `all_mixed:grade_3_mixed`, `all_mixed:grade_4_mixed`, `all_mixed:grade_5_mixed`, `all_mixed:grade_6_mixed` |
| lf-algebra | `algebra:algebra_word_mixed_plain`, `algebra:build_expr_addsub`, `algebra:build_expr_multdiv`, `algebra:combine_like_terms`, `algebra:distributive_expr`, `algebra:factor_out_gcf`, `algebra:two_step_add_then_div`, `algebra:two_step_estimate_check`, `algebra:two_step_mult_div_first`, `algebra:write_equation`, `algebra:write_equation_story`, `algebra_mixed:algebraic_all`, `algebra_mixed:number_sense_all`, `algebra_mixed:placevalue_all`, `patterns:count_by_fill`, `patterns:notice_patterns` |
| lf-ops | `addition:add_10_regroup`, `addition:add_5_pictures`, `addition:add_sub_100s`, `addition:add_sub_10s`, `addition:add_three`, `addition:comparison_word`, `addition:number_families_add`, `division:div_2by1_long`, `division:div_3by1_long`, `division:div_3by2_long`, `division:div_4by1_long`, `division:div_fix_estimate`, `division:mixed_division`, `division:mixed_mult_div`, `integers:mixed_integers`, `integers:ordering_rationals`, `multiplication:equal_or_unequal_groups`, `multiplication:mixed_multiplication`, `multiplication:mult_break_apart`, `multiplication:mult_by_hundred`, `multiplication:mult_by_ten`, `multiplication:mult_facts`, `multiplication:mult_facts_15`, `multiplication:mult_missing_digit`, `multiplication:mult_multiples_of_ten`, `multiplication:mult_properties`, `multiplication:mult_zeros`, `multiplication:number_families_mult`, `number_ops_mixed:missing_factor_or_addend`, `number_ops_mixed:number_families_mixed`, `number_theory:missing_multiples`, `number_theory:multiples`, `number_theory:prime_composite`, `subtraction:sub_10_regroup`, `subtraction:sub_5_pictures`, `subtraction:unknown_start_wp` |
| lf-placevalue | `number_sense:compensation`, `number_sense:doubles_near_doubles`, `number_sense:make_a_ten`, `number_sense:near_doubles`, `number_sense:round_nl_hundred_thousands`, `number_sense:round_nl_ten_thousands`, `number_sense:round_nl_thousands`, `placevalue:ten_times_story` |
| lf-vocab | `vocabulary:vocab_pick3_words` |
| time-money / measurement lane | `measurement:capacity`, `measurement:pictograph_intro`, `measurement:unit_conversions` |

**STEPS-LEAK (12) - a shown worked step states the answer (or part of it):**

| Lane | Skills |
|---|---|
| fractions lane | `fraction_operations:add_fractions_like`, `fraction_operations:mult_frac_whole_nv`, `fraction_operations:mult_scaling_nv`, `fraction_operations:sub_frac_like_nv`, `fraction_operations:whole_div_unit_frac`, `fractions:fraction_of_set_hard`, `fractions:graph_fractions`, `fractions:identify`, `fractions:mixed_fractions`, `fractions:shade_fraction` |
| k2 (counting) lane | `composing:odd_even` |
| lf-algebra | `patterns:notice_patterns` |

**BARE-STEP (1) - a step repeats an earlier one:**

| Lane | Skills |
|---|---|
| lf-algebra | `patterns:notice_patterns` |

**HELP-THIN (5) - the steps left end on no instruction:**

| Lane | Skills |
|---|---|
| k2 (counting) lane | `composing:chart_to_120`, `composing:hundreds_chart_fill`, `composing:number_chart_fill`, `composing:whole_as_fraction` |
| lf-ops | `addition:add_sub_fact_family` |


- 2026-11-20 expand-2col (claude/lf-placevalue-expand-2col): expand online worksheet at 1024 back to 2 columns (boxes 101 -> 78 x 74 on #worksheetView at 960-1279 px, sentence one line, digit 29 px, input >= 48 x 48); 820 1 / 1280 2 / 1366 2 unchanged; ws-pv-screen-numeral WS-COLS (backtest pv-expand-ws-cols-1024 FAIL 9ae9ccd5d -> OK 72f61f850); reflow re-pinned for the 4 expand keys only; PNGs design/status/lf-placevalue/reflow-expand/2col/.

- 2026-11-20 HINT-NO-BLANK critic r2 FAIL -> r3 rebuild (fresh builder, medium: the one round after the root-cause stop, cap rule 4).
  Lead ruling r3, built narrow: the help is CHOSEN whole, never cut into shape (support-ladder.js workedStepsFor):
  (1) the skill's own steps, only when leaving the answer out drops nothing but the FINAL sentence, that sentence adds no number the
  pupil has not seen ("so add 3 back: 38 + 3 = 41" is a step, not an answer sentence), and what is left is whole (no gap, no bare or
  repeated step, no lone heading, no orphan number, no pronoun opening); (2) else the skill's screenHelp steps; (3) else the clean hint
  (hintFor: screenHelp.hint, else q.hint; also what the hint popup shows) when it states no answer and has no gap; (4) else no box.
  The Say fallback is unchanged. The one S8 exception (digit_value_unit_form, q.fullWorked) shows its steps as written: help
  md5-identical to master 9ae9ccd5d (ws-hint-shots --dump, seeds 3, 7, 11, 19, 42, 77).
  screenHelp (screen only, never printed) on our skills: expanded_notation / expand, compare, digit_value_notation, value,
  ten_times_story, round_nl_* (3), nearest_* (6), round_sort_* (8), estimate_* (compute), rounding_table, combine,
  number_word_names, order_* (2), place_value_10x; make_a_ten, doubles_near_doubles (and its preset near_doubles) and compensation
  are registered with screenHelp ONLY (no other member, so getProvider fills the rest from the default adapters as before).
  Checks first, each FAILS on master 9ae9ccd5d and passes on bffa4010a (ws-backtest 7/7 PASS, rows hint-no-blank-r3-*):
  R2-1 list operand, R2-2 DANGLING-HEAD, R2-3 expression terms, R2-6 ORPHAN, R2-7 HELP-GENERIC, R2-8 BARE-STEP So/Then/Now,
  --strict-pins. Then 74b85094f: a one-value answer equal to a given number is still stated as a result ("= 3 inches",
  volume_missing_edge's hint; same class as R2-1). ws-hint-shots deals the item from the seed (generateQuestionFor), so every width
  shows the same item, and dumps every width (R2-9). ws-support-ladder judges a hidden box as the ruling's step 4 (a worked rung
  with no help is "no box", never "missing worked steps"; a box with no help FAILs).
  Pins (lf-placevalue skills on none of them except the 18 pre-existing SAYLESS entries): HINT-LEAK 168 -> 159 (13 off: our 8 +
  5 via pools / the choice rule; 4 joined from the new operand / result reading), STEPS-LEAK 12 -> 0, BARE-STEP 1 -> 0,
  SAYLESS 133 -> 115, EMPTY_PIN 25 -> 132 and HELP-THIN 5 -> 18 (GREW: the ruling hides the box where no clean choice exists -
  107 other-lane skills that showed cut remains now show no box), new DANGLING-HEAD 0, ORPHAN 61, HELP-GENERIC 138.
  Print unchanged: ws-role-sweep 528/528 identical (redesign-passed) + 312/312 (the 20 touched skills) vs master 9ae9ccd5d,
  ws-capacity-pin --check OK, ws-lesson-baseline --all-lessons M,L seeds 4242,1: 2738/2738 hashes identical to a master 9ae9ccd5d render
  (--check against the pinned phase-0 file reports 84 MISSING size-S keys, because that file also pins S and this run is M,L).
  Gates: ws-hint-no-blank OK (734 skills), ws-support-ladder OK (default and --wide), ws-unit-form-bank OK, ws-boot-smoke OK,
  ws-code-snapshot OK (741), ws-redesign-passed OK (33), ws-precritic-plan OK (484 rows), ws-backtest 7/7 PASS.
  Renders: design/status/lf-placevalue/hint-no-blank/r3/ (1280 and 820, seed 3, card / hint / solution, dump.json).
### HINT-NO-BLANK r3 hand-off (2026-11-20): pins by owner lane

These replace the r2 tables. Every list is shrink-only from here (tests/scripts/ws-hint-no-blank.cjs EMPTY_PIN / SAYLESS_PIN; tests/fixtures/hint-no-blank-pins.json). STEPS-LEAK, BARE-STEP and DANGLING-HEAD pins are empty.

**HELP-EMPTY (EMPTY_PIN) (132) - no clean choice, so no box: write a screenHelp (or steps whose only answer sentence is the last):**

| Lane | Skills |
|---|---|
| data lane | `data_analysis:mad`, `data_analysis:mixed_data_analysis`, `graphs:pictograph_how_many_more` |
| fractions lane | `conversions:d_to_p`, `conversions:f_to_d`, `conversions:find_whole_from_pct`, `conversions:mixed_conversions`, `decimals:mixed_decimals`, `decimals:round_decimals`, `frac_dec_mixed:conversions_all`, `frac_dec_mixed:decimals_all`, `frac_dec_mixed:fdp_all`, `fraction_operations:add_frac_like_nv`, `fraction_operations:add_frac_unlike`, `fraction_operations:add_frac_unlike_nv`, `fraction_operations:add_fractions_like`, `fraction_operations:add_mixed_like_nv`, `fraction_operations:add_mixed_unlike_nv`, `fraction_operations:decompose_frac_nv`, `fraction_operations:decompose_fractions`, `fraction_operations:div_unit_frac_nv`, `fraction_operations:div_unit_fraction`, `fraction_operations:estimate_frac_ops`, `fraction_operations:frac_10_100`, `fraction_operations:frac_10_100_nv`, `fraction_operations:frac_as_div_nv`, `fraction_operations:frac_as_div_word`, `fraction_operations:frac_as_division`, `fraction_operations:frac_mult_word`, `fraction_operations:frac_mult_word_plain`, `fraction_operations:frac_word_mixed`, `fraction_operations:frac_word_mixed_plain`, `fraction_operations:frac_word_problems`, `fraction_operations:frac_word_problems_plain`, `fraction_operations:mixed_fraction_ops`, `fraction_operations:mult_frac_frac`, `fraction_operations:mult_frac_frac_nv`, `fraction_operations:mult_frac_whole_nv`, `fraction_operations:mult_scaling_nv`, `fraction_operations:sub_frac_like_nv`, `fraction_operations:sub_frac_unlike`, `fraction_operations:sub_mixed_like`, `fraction_operations:sub_mixed_like_nv`, `fraction_operations:unit_frac_div_whole`, `fraction_operations:whole_div_unit_frac`, `fractions:equiv_frac_nv`, `fractions:equiv_frac_visual`, `fractions:fraction_nl_drag`, `fractions:fraction_of_set`, `fractions:fraction_of_set_hard`, `fractions:fraction_of_set_hard_nv`, `fractions:fraction_of_set_nv`, `fractions:graph_fractions`, `fractions:mixed_fractions`, `fractions:order_fractions`, `fractions:shade_fraction` |
| geometry lane | `angles_lines:additive_angles`, `angles_lines:angles_around_point`, `angles_lines:angles_in_right_angle`, `angles_lines:angles_on_straight_line`, `angles_lines:identify_angles`, `angles_lines:identify_lines`, `angles_lines:measure_angles`, `angles_lines:mixed_angles_lines`, `area_perimeter:area`, `area_perimeter:area_distributive_visual`, `area_perimeter:area_missing_side`, `area_perimeter:area_polygon_decompose`, `area_perimeter:area_unit_squares`, `area_perimeter:mixed_area_perimeter`, `area_perimeter:perimeter_grid`, `area_perimeter:volume`, `area_perimeter:volume_composite`, `area_perimeter:volume_missing_edge`, `coordinates:coord_distance_q1`, `coordinates:coord_polygon`, `coordinates:mixed_coordinates`, `coordinates:net_surface_area`, `geo_mixed:geo_meas_all`, `geo_mixed:geometry_all`, `shapes_classify:classify_triangles`, `shapes_classify:cross_section_3d`, `shapes_classify:mixed_shapes`, `shapes_classify:net_identify`, `shapes_early:compose_rect_from_squares`, `shapes_early:mixed_shapes_early`, `shapes_early:name_3d_shapes` |
| k2 (counting) lane | `comparing:compare_groups`, `comparing:mixed_comparing`, `composing:mixed_composing`, `composing:odd_even`, `composing:whole_as_fraction` |
| lead (mixed reviews) | `all_mixed:grade_5_mixed`, `all_mixed:grade_k_mixed` |
| lf-algebra | `algebra:build_expr_multdiv`, `algebra:combine_like_terms`, `algebra:distributive_expr`, `algebra:factor_out_gcf`, `algebra:two_step_add_then_div`, `algebra:two_step_estimate_check`, `algebra:two_step_mult_div_first`, `algebra_mixed:number_theory_all`, `patterns:notice_patterns` |
| lf-ops | `addition:add_5_pictures`, `addition:comparison_word`, `addition:number_families_add`, `division:div_2by1_long`, `division:div_3by1_long`, `division:div_3by2_long`, `division:div_4by1_long`, `division:div_fix_estimate`, `division:mixed_division`, `multiplication:equal_or_unequal_groups`, `multiplication:mixed_multiplication`, `multiplication:mult_by_hundred`, `multiplication:mult_by_ten`, `multiplication:mult_chart_shade`, `multiplication:mult_facts`, `multiplication:mult_facts_15`, `multiplication:mult_missing_digit`, `multiplication:mult_zeros`, `multiplication:number_families_mult`, `number_theory:list_multiples`, `number_theory:missing_multiples`, `number_theory:multiples`, `subtraction:sub_5_pictures` |
| lf-vocab | `vocabulary:vocab_pick3_words` |
| time-money / measurement lane | `measurement:capacity`, `measurement:pictograph_intro`, `measurement:time_half_hour`, `measurement:time_hour`, `measurement:time_quarter` |

**SAYLESS (SAYLESS_PIN) (115) - add a screen Say line (screenHelp.say, or sayValues of given values):**

| Lane | Skills |
|---|---|
| fractions lane | `decimals:decimal_nl_drag`, `fraction_operations:add_frac_unlike`, `fraction_operations:add_fractions_like`, `fraction_operations:add_mixed_like`, `fraction_operations:add_mixed_unlike`, `fraction_operations:div_unit_fraction`, `fraction_operations:mult_frac_whole`, `fraction_operations:sub_frac_unlike`, `fraction_operations:sub_fractions_like`, `fraction_operations:sub_mixed_like`, `fraction_operations:sub_mixed_unlike`, `fractions:compare`, `fractions:compare_fractions_nl`, `fractions:compare_to_half`, `fractions:equiv_frac_visual`, `fractions:fraction_nl_drag`, `fractions:identify`, `fractions:identify_fraction_nl`, `fractions:mixed_nl_drag`, `fractions:shade_fraction`, `fractions:write_fraction`, `fractions:write_fraction_nl` |
| k2 (counting) lane | `comparing:compare_groups`, `composing:base10_build`, `composing:base10_build_hundreds`, `composing:chart_to_120`, `composing:compose_whole`, `composing:fraction_number_line`, `composing:hundreds_chart_fill`, `composing:odd_even`, `composing:ten_frame_build_teen`, `composing:whole_as_fraction` |
| lf-algebra | `algebra:function_table_easy`, `algebra:function_table_find_inputs`, `algebra:function_table_find_rule`, `algebra:function_table_hard`, `algebra:two_step_estimate_check`, `algebra:two_step_letter_equation`, `patterns:follow_given_rule`, `patterns:notice_patterns`, `patterns:number_patterns_rule`, `patterns:skip_count_grid`, `patterns:skip_count_line` |
| lf-ops | `addition:add_sub_fact_family`, `addition:cloze_addition`, `addition:fact_family_sort`, `addition:nl_add`, `division:div_remainders`, `integers:integer_nl_drag`, `multiplication:arrays_groups`, `multiplication:count_by_10s`, `multiplication:count_by_11s`, `multiplication:count_by_12s`, `multiplication:count_by_2s`, `multiplication:count_by_3s`, `multiplication:count_by_4s`, `multiplication:count_by_5s`, `multiplication:count_by_6s`, `multiplication:count_by_7s`, `multiplication:count_by_8s`, `multiplication:count_by_9s`, `multiplication:count_by_tables`, `multiplication:dot_array_mult`, `multiplication:mult_arrays`, `multiplication:mult_break_apart`, `multiplication:mult_chart`, `multiplication:mult_chart_easy`, `multiplication:mult_chart_headers`, `multiplication:mult_chart_pattern`, `multiplication:mult_chart_shade`, `multiplication:mult_comparison`, `multiplication:mult_comparison_plain`, `multiplication:mult_equal_groups`, `multiplication:mult_properties`, `number_ops_mixed:word_problems_mixed`, `number_ops_mixed:word_problems_mixed_plain`, `subtraction:sub_5_pictures` |
| lf-placevalue | `number_sense:between_tens`, `number_sense:estimate_products`, `number_sense:estimate_quotient`, `number_sense:reasonable_quotients`, `number_sense:round_sort_10`, `number_sense:round_sort_100`, `number_sense:round_sort_1000`, `number_sense:round_sort_10000`, `number_sense:round_sort_100000`, `number_sense:round_sort_hundredths`, `number_sense:round_sort_million`, `number_sense:round_sort_tenths`, `number_sense:rounding_table`, `number_sense:rounding_visual`, `placevalue:one_tenth_value`, `placevalue:place_value_disks`, `placevalue:pv_digit_drag`, `placevalue:ten_times_value` |
| lf-vocab | `vocabulary:vocab_grade_pictures` |
| time-money / measurement lane | `measurement:clock_parts`, `measurement:coin_value`, `measurement:count_notes_and_coins`, `measurement:elapsed_15min`, `measurement:elapsed_30min`, `measurement:elapsed_find_duration`, `measurement:elapsed_find_start`, `measurement:elapsed_hour`, `measurement:elapsed_mixed`, `measurement:elapsed_visual_easy`, `measurement:elapsed_visual_hard`, `measurement:elapsed_visual_medium`, `measurement:enough_money`, `measurement:minutes_by_fives_all`, `measurement:money`, `measurement:money_change`, `measurement:money_compare`, `measurement:time_fives_ring`, `measurement:time_sense` |

**HINT-LEAK (159) - rewrite the hint popup (or a screenHelp.hint) to give the route without the result:**

| Lane | Skills |
|---|---|
| data lane | `data_analysis:mad`, `data_analysis:mixed_data_analysis`, `graphs:pictograph_how_many_more` |
| fractions lane | `conversions:d_to_p`, `conversions:f_to_d`, `conversions:find_whole_from_pct`, `conversions:mixed_conversions`, `conversions:p_to_d`, `conversions:percent_of_number`, `decimals:mixed_decimals`, `decimals:round_decimals`, `frac_dec_mixed:conversions_all`, `frac_dec_mixed:decimals_all`, `frac_dec_mixed:fdp_all`, `fraction_operations:add_frac_like_nv`, `fraction_operations:add_frac_unlike`, `fraction_operations:add_frac_unlike_nv`, `fraction_operations:add_fractions_like`, `fraction_operations:add_mixed_like_nv`, `fraction_operations:add_mixed_unlike_nv`, `fraction_operations:decompose_frac_nv`, `fraction_operations:decompose_fractions`, `fraction_operations:div_unit_frac_nv`, `fraction_operations:div_unit_fraction`, `fraction_operations:estimate_frac_ops`, `fraction_operations:frac_10_100`, `fraction_operations:frac_10_100_nv`, `fraction_operations:frac_as_div_nv`, `fraction_operations:frac_as_div_word`, `fraction_operations:frac_as_division`, `fraction_operations:frac_mult_word`, `fraction_operations:frac_mult_word_plain`, `fraction_operations:frac_word_mixed`, `fraction_operations:frac_word_mixed_plain`, `fraction_operations:frac_word_problems`, `fraction_operations:frac_word_problems_plain`, `fraction_operations:mixed_fraction_ops`, `fraction_operations:mult_frac_frac`, `fraction_operations:mult_frac_frac_nv`, `fraction_operations:mult_frac_whole_nv`, `fraction_operations:mult_scaling_nv`, `fraction_operations:sub_frac_like_nv`, `fraction_operations:sub_frac_unlike`, `fraction_operations:sub_frac_unlike_nv`, `fraction_operations:sub_mixed_like`, `fraction_operations:sub_mixed_like_nv`, `fraction_operations:unit_frac_div_whole`, `fraction_operations:whole_div_unit_frac`, `fractions:equiv_frac_nv`, `fractions:equiv_frac_visual`, `fractions:fraction_nl_drag`, `fractions:fraction_of_set`, `fractions:fraction_of_set_hard`, `fractions:fraction_of_set_hard_nv`, `fractions:fraction_of_set_nv`, `fractions:graph_fractions`, `fractions:identify_nv`, `fractions:mixed_fractions`, `fractions:order_fractions`, `fractions:shade_fraction` |
| geometry lane | `angles_lines:additive_angles`, `angles_lines:angles_around_point`, `angles_lines:angles_in_right_angle`, `angles_lines:angles_on_straight_line`, `angles_lines:identify_angles`, `angles_lines:identify_lines`, `angles_lines:measure_angles`, `angles_lines:mixed_angles_lines`, `area_perimeter:area`, `area_perimeter:area_distributive_visual`, `area_perimeter:area_missing_side`, `area_perimeter:area_polygon_decompose`, `area_perimeter:area_unit_squares`, `area_perimeter:composite_shapes`, `area_perimeter:mixed_area_perimeter`, `area_perimeter:perimeter`, `area_perimeter:perimeter_grid`, `area_perimeter:perimeter_missing_side`, `area_perimeter:volume`, `area_perimeter:volume_composite`, `area_perimeter:volume_missing_edge`, `coordinates:coord_distance_q1`, `coordinates:coord_polygon`, `coordinates:mixed_coordinates`, `coordinates:net_surface_area`, `geo_mixed:geo_meas_all`, `geo_mixed:geometry_all`, `shapes_classify:classify_triangles`, `shapes_classify:cross_section_3d`, `shapes_classify:mixed_shapes`, `shapes_early:compose_rect_from_squares`, `shapes_early:compose_shapes`, `shapes_early:measure_nonstandard`, `shapes_early:mixed_shapes_early`, `shapes_early:name_3d_shapes` |
| k2 (counting) lane | `composing:make_ten`, `composing:mixed_composing`, `composing:odd_even`, `composing:whole_as_fraction` |
| lead (mixed reviews) | `all_mixed:custom_mixed`, `all_mixed:grade_3_mixed`, `all_mixed:grade_4_mixed`, `all_mixed:grade_5_mixed`, `all_mixed:grade_6_mixed` |
| lf-algebra | `algebra:algebra_word_mixed_plain`, `algebra:build_expr_addsub`, `algebra:build_expr_multdiv`, `algebra:combine_like_terms`, `algebra:distributive_expr`, `algebra:factor_out_gcf`, `algebra:two_step_add_then_div`, `algebra:two_step_estimate_check`, `algebra:two_step_mult_div_first`, `algebra:write_equation`, `algebra:write_equation_story`, `algebra_mixed:number_theory_all`, `patterns:count_by_fill`, `patterns:notice_patterns` |
| lf-ops | `addition:add_10_regroup`, `addition:add_5_pictures`, `addition:add_sub_100s`, `addition:add_sub_10s`, `addition:add_three`, `addition:comparison_word`, `addition:number_families_add`, `division:div_2by1_long`, `division:div_3by1_long`, `division:div_3by2_long`, `division:div_4by1_long`, `division:div_fix_estimate`, `division:mixed_division`, `division:mixed_mult_div`, `integers:abs_value`, `integers:mixed_integers`, `integers:ordering_rationals`, `multiplication:equal_or_unequal_groups`, `multiplication:mixed_multiplication`, `multiplication:mult_by_hundred`, `multiplication:mult_by_ten`, `multiplication:mult_div_fact_family`, `multiplication:mult_facts`, `multiplication:mult_facts_15`, `multiplication:mult_missing_digit`, `multiplication:mult_multiples_of_ten`, `multiplication:mult_zeros`, `multiplication:number_families_mult`, `number_ops_mixed:missing_factor_or_addend`, `number_ops_mixed:number_families_mixed`, `number_theory:list_multiples`, `number_theory:missing_multiples`, `number_theory:multiples`, `number_theory:prime_composite`, `subtraction:sub_10_regroup`, `subtraction:sub_5_pictures`, `subtraction:unknown_start_wp` |
| lf-vocab | `vocabulary:vocab_pick3_words` |
| time-money / measurement lane | `measurement:capacity`, `measurement:pictograph_intro`, `measurement:unit_conversions` |

**HELP-THIN (18) - the shown help ends on no instruction:**

| Lane | Skills |
|---|---|
| data lane | `graphs:bar_graph`, `graphs:bar_graph_how_many_more` |
| fractions lane | `decimals:decimal_nl_drag`, `fractions:fraction_nl_drag`, `fractions:identify`, `fractions:mixed_nl_drag` |
| k2 (counting) lane | `composing:base10_build`, `composing:base10_build_hundreds`, `composing:chart_to_120`, `composing:hundreds_chart_fill`, `composing:number_chart_fill` |
| lf-algebra | `patterns:growing_shape_patterns` |
| lf-ops | `addition:add_sub_fact_family`, `addition:cloze_addition`, `division:div_facts_15`, `multiplication:mult_chart_shade` |
| time-money / measurement lane | `measurement:clock_hands`, `measurement:money_notation` |

**ORPHAN (61) - a shown step names a number the pupil has not seen, or opens with a pronoun:**

| Lane | Skills |
|---|---|
| data lane | `data_analysis:box_plot_quartiles`, `data_analysis:mean` |
| fractions lane | `conversions:p_to_f`, `conversions:percent_visual`, `conversions:ratio_intro`, `frac_dec_mixed:fractions_all`, `fraction_operations:add_frac_like_nv`, `fraction_operations:add_frac_unlike_nv`, `fraction_operations:add_mixed_unlike`, `fraction_operations:add_mixed_unlike_nv`, `fraction_operations:frac_as_div_nv`, `fraction_operations:mult_frac_frac_nv`, `fraction_operations:mult_frac_whole`, `fraction_operations:sub_frac_like_nv`, `fraction_operations:sub_frac_unlike_nv`, `fraction_operations:sub_fractions_like`, `fraction_operations:sub_mixed_like`, `fraction_operations:sub_mixed_unlike`, `fraction_operations:sub_mixed_unlike_nv`, `fractions:benchmark_fractions`, `fractions:compare`, `fractions:compare_frac_lcd`, `fractions:equiv_frac_nv`, `fractions:equiv_frac_visual`, `fractions:equivalent_or_not`, `fractions:identify_nv`, `fractions:mixed_fractions`, `fractions:order_fractions`, `fractions:round_fractions`, `fractions:select_equiv_frac`, `fractions:simplify` |
| geometry lane | `angles_lines:identify_angles`, `angles_lines:identify_lines`, `coordinates:geo_rotate`, `coordinates:mixed_coordinates`, `coordinates:rotate_half_turn`, `coordinates:rotate_three_quarter_turn`, `geo_mixed:geometry_all`, `shapes_classify:classify_triangles`, `shapes_classify:net_identify`, `shapes_early:compose_hexagon`, `shapes_early:mixed_shapes_early`, `shapes_early:name_2d_shapes`, `shapes_early:shape_attributes` |
| k2 (counting) lane | `composing:base10_regroup` |
| lead (mixed reviews) | `all_mixed:grade_5_mixed` |
| lf-algebra | `algebra_mixed:patterns_all`, `order_of_operations:compare_expressions`, `order_of_operations:exponents_simple`, `order_of_operations:mixed_order_ops`, `patterns:seq_5` |
| lf-ops | `addition:add_sub_fact_family`, `division:div_remainders`, `integers:order_negatives`, `multiplication:arrays_groups`, `multiplication:mult_arrays`, `multiplication:mult_chart_shade`, `multiplication:mult_facts`, `multiplication:mult_facts_15`, `number_theory:divisibility_sort`, `number_theory:factor_tchart_hard` |

**HELP-GENERIC (138) - every item shows the same help word for word:**

| Lane | Skills |
|---|---|
| data lane | `data_analysis:histogram_read`, `data_analysis:statistical_question`, `graphs:bar_graph`, `graphs:bar_graph_how_many_more`, `graphs:build_bar_graph`, `graphs:build_pictograph`, `graphs:line_plot`, `graphs:line_plot_fractions`, `graphs:line_plot_g2`, `graphs:pictograph_how_many_more`, `graphs:pie_chart`, `graphs:tally_chart`, `graphs:tally_how_many_more` |
| fractions lane | `conversions:order_fdp`, `conversions:p_to_d`, `conversions:ratio_equivalent_or_not`, `conversions:ratio_tables`, `decimals:add_decimal`, `decimals:compare_decimal`, `decimals:compare_thousandths`, `decimals:div_by_decimal`, `decimals:div_decimal`, `decimals:div_decimal_by_whole`, `decimals:round_to_hundredth`, `decimals:round_to_tenth`, `decimals:sub_decimal`, `fraction_operations:sub_frac_unlike`, `fractions:compare_fractions_nl`, `fractions:simplify_with_gcf` |
| geometry lane | `angles_lines:place_symmetry_lines`, `area_perimeter:composite_area_perimeter`, `area_perimeter:composite_shapes`, `area_perimeter:perimeter_intro`, `coordinates:coordinates_plot_all`, `coordinates:coordinates_plot_q1`, `coordinates:coordinates_read_all`, `coordinates:coordinates_read_q1`, `coordinates:reflect_x_axis`, `coordinates:reflect_y_axis`, `coordinates:rotate_half_turn`, `coordinates:rotate_quarter_turn`, `coordinates:rotate_three_quarter_turn`, `shapes_classify:hotspot_quads`, `shapes_early:compose_hexagon`, `shapes_early:compose_shapes`, `shapes_early:order_objects_length`, `shapes_early:shape_corners_count` |
| k2 (counting) lane | `composing:chart_to_120`, `composing:hundreds_chart_fill`, `composing:make_ten`, `composing:number_chart_fill`, `composing:tens_foundation_visual`, `counting:count_objects` |
| lf-algebra | `algebra:combine_like_terms`, `algebra:function_table_easy`, `algebra:function_table_find_inputs`, `algebra:write_expression`, `order_of_operations:cube_numbers`, `order_of_operations:square_numbers`, `patterns:count_by_powers_of_10` |
| lf-ops | `addition:add`, `addition:add_10_mixed`, `addition:add_10_no_regroup`, `addition:add_10_regroup`, `addition:add_20_mixed`, `addition:add_20_regroup`, `addition:add_sub_fact_family`, `integers:abs_value`, `integers:add_int`, `integers:number_line_int`, `integers:order_negatives`, `integers:ordering_rationals`, `multiplication:count_by_10s`, `multiplication:count_by_11s`, `multiplication:count_by_12s`, `multiplication:count_by_2s`, `multiplication:count_by_3s`, `multiplication:count_by_4s`, `multiplication:count_by_5s`, `multiplication:count_by_6s`, `multiplication:count_by_7s`, `multiplication:count_by_8s`, `multiplication:count_by_9s`, `multiplication:mult_chart`, `multiplication:mult_chart_easy`, `multiplication:mult_chart_headers`, `multiplication:mult_div_fact_family`, `number_ops_mixed:which_sign`, `number_theory:sort_prime_composite`, `subtraction:mixed_subtraction`, `subtraction:sub_100_no_regroup`, `subtraction:sub_100k_mixed`, `subtraction:sub_100k_regroup`, `subtraction:sub_10_no_regroup`, `subtraction:sub_10_regroup`, `subtraction:sub_10k_mixed`, `subtraction:sub_10k_regroup`, `subtraction:sub_1k_mixed`, `subtraction:sub_1k_regroup`, `subtraction:sub_1m_mixed`, `subtraction:sub_1m_regroup`, `subtraction:sub_20_regroup`, `subtraction:sub_2d_1d`, `subtraction:sub_50_mixed`, `subtraction:sub_50_no_regroup`, `subtraction:sub_across_zeros`, `subtraction:sub_check_by_adding`, `subtraction:sub_missing_digit`, `subtraction:subtract` |
| lf-vocab | `vocabulary:vocab_grade_3_fractions`, `vocabulary:vocab_grade_6_data`, `vocabulary:vocab_grade_6_measurement` |
| time-money / measurement lane | `measurement:bar_graph_intro`, `measurement:clock_hands`, `measurement:count_notes`, `measurement:count_notes_and_coins`, `measurement:elapsed_find_start`, `measurement:elapsed_mixed`, `measurement:elapsed_visual_easy`, `measurement:elapsed_visual_hard`, `measurement:elapsed_visual_medium`, `measurement:make_change_least_coins`, `measurement:money`, `measurement:money_change`, `measurement:money_compare`, `measurement:money_count`, `measurement:order_clocks_analog_asc`, `measurement:order_clocks_analog_desc`, `measurement:order_notes`, `measurement:pictograph_intro`, `measurement:reading_ruler`, `measurement:temperature`, `measurement:time_1min`, `measurement:time_5min`, `measurement:time_analog_digital`, `measurement:time_half_hour`, `measurement:time_hour`, `measurement:time_quarter` |

### 2026-11-20 — HINT-NO-BLANK r3 + lead ruling A12 (guard)

Head `claude/lf-placevalue-hint-r3` (r3 b5e2205e6 + guard df3899387). The r3 choice rule (own steps if only the final answer
sentence is cut, else screenHelp, else a clean hint, else no box) applies only to skills WITH screenHelp and to placevalue;
every other skill keeps master's r2 help (`workedStepsR2`, verbatim). Pins: EMPTY 25, HELP-THIN 5, HINT-LEAK 159, SAYLESS 115;
the r3 checks on the kept r2 help are pinned as their baseline (STEPS-LEAK 43, BARE-STEP 4, DANGLING-HEAD 6, ORPHAN 145,
HELP-GENERIC 82), shrink-only. Check R2-KEEP (`hint-no-blank-a12-r2-keep`, FAIL b5e2205e6 -> OK df3899387).

**Routed next week (owner: each family lane, lead A12): write `screenHelp` for these 107 skills** - under the r3 rule
they would show no box; once a family has screenHelp the r3 rule covers it (and the skill drops off the pins).

- `addition` (3): add_5_pictures, comparison_word, number_families_add
- `algebra` (6): combine_like_terms, distributive_expr, factor_out_gcf, two_step_add_then_div, two_step_estimate_check, two_step_mult_div_first
- `algebra_mixed` (1): number_theory_all
- `all_mixed` (2): grade_5_mixed, grade_k_mixed
- `angles_lines` (6): additive_angles, angles_around_point, angles_in_right_angle, angles_on_straight_line, identify_lines, measure_angles
- `area_perimeter` (10): area, area_distributive_visual, area_missing_side, area_polygon_decompose, area_unit_squares, mixed_area_perimeter, perimeter_grid, volume, volume_composite, volume_missing_edge
- `comparing` (2): compare_groups, mixed_comparing
- `composing` (3): mixed_composing, odd_even, whole_as_fraction
- `conversions` (2): d_to_p, f_to_d
- `coordinates` (3): coord_distance_q1, coord_polygon, mixed_coordinates
- `data_analysis` (2): mad, mixed_data_analysis
- `decimals` (2): mixed_decimals, round_decimals
- `division` (6): div_2by1_long, div_3by1_long, div_3by2_long, div_4by1_long, div_fix_estimate, mixed_division
- `frac_dec_mixed` (3): conversions_all, decimals_all, fdp_all
- `fraction_operations` (24): add_frac_like_nv, add_frac_unlike, add_frac_unlike_nv, add_fractions_like, add_mixed_like_nv, add_mixed_unlike_nv, decompose_frac_nv, decompose_fractions, div_unit_fraction, frac_10_100, frac_10_100_nv, frac_as_div_nv, frac_as_div_word, frac_as_division, frac_word_mixed, frac_word_problems, frac_word_problems_plain, mult_frac_frac, mult_frac_frac_nv, mult_scaling_nv, sub_frac_like_nv, sub_frac_unlike, sub_mixed_like, sub_mixed_like_nv
- `fractions` (9): equiv_frac_visual, fraction_nl_drag, fraction_of_set, fraction_of_set_hard, fraction_of_set_hard_nv, fraction_of_set_nv, graph_fractions, mixed_fractions, shade_fraction
- `geo_mixed` (2): geo_meas_all, geometry_all
- `graphs` (1): pictograph_how_many_more
- `measurement` (4): pictograph_intro, time_half_hour, time_hour, time_quarter
- `multiplication` (8): equal_or_unequal_groups, mult_by_hundred, mult_by_ten, mult_chart_shade, mult_facts, mult_facts_15, mult_zeros, number_families_mult
- `number_theory` (3): list_multiples, missing_multiples, multiples
- `patterns` (1): notice_patterns
- `shapes_early` (2): mixed_shapes_early, name_3d_shapes
- `subtraction` (1): sub_5_pictures
- `vocabulary` (1): vocab_pick3_words

### 2026-11-20 — HINT-NO-BLANK r3 critic + stop (budget)

Critic r3 (`design/audit/runs/lf-placevalue/critic-hint-no-blank-r3.md`): change 2 expand-2col PASS (9/9/8/9 at 1024).
Change 1 FAIL. Lane skills on the choice rule now score >= 8 (expanded_notation 9/9/8/9; identify, expand, compare, make_a_ten,
round_nl 9s; add_facts 9s and sub_facts 8s keep their r2 steps). Findings:
- R3-2 compensation (cut own steps, no "Now add"): FIXED here, check PREFER-SH (`hint-no-blank-r3-prefer-sh`).
- R3-1 factors_identify "1 × 30 = 30" + lone "Factor pairs:" - number_theory (not ours), kept r2 under A12, same as master. Routed:
  its lane writes screenHelp (then the r3 rule hides the leak). Check: --strict-pins on a critic-named skill.
- R3-3 round_sort_* Show Solution "Answer: [object Object]" (OURS, pre-existing on master) - NEXT WEEK; check SOL-OBJECT.
- R3-4 expand / expanded_notation / round_nl_* Show Solution "Problem:" line garbled ("673 + ? + ___") from the generic
  fallback at solution-display.js:894 (OURS, pre-existing) - NEXT WEEK; check SOL-PROBLEM (drop the Problem-line exemption).
- Minor: R3-5 nearest_10000 box wording vs card scaffold ("Four or less: round down" / "4 or less -> keep it", "cut line");
  R3-6 sub_facts Show Solution uses column borrow (lf-ops). Expand-2col: start the rule at ~1000 px (960-1000 stays 1 column).
Stopped at the budget stop; the round cap is reached for HINT-NO-BLANK, so R3-3 / R3-4 start next week with their checks first.

## 2026-11-20 - Show Solution text fix (R3-3, R3-4; branch claude/lf-placevalue-sol-fix, no critic by lead ruling)
- NEW gate tests/scripts/ws-solution-text.cjs (SOL-OBJECT, SOL-PROBLEM; every live skill × 4 seeds; on precritic --skill).
- Master 2c42746aa: SOL-OBJECT 89 skills / 209 items, SOL-PROBLEM 54 skills / 172 items. After: 0 / 0, no pins.
- Fix (solution-display.js, shared): ansText() renders object answers (sort map "70: 73, 74 · 80: 78, 75", points "A (8, 5)");
  the fallback keeps the question as asked unless only a trailing "= ___" drops; generateSolutionSteps wraps the branches:
  a broken Problem line becomes the question text, any other "[object" / undefined / NaN line is left out.
- Backtests sol-object, sol-problem (FAIL 2c42746aa → OK a55a7aaaa): PASS. Ledger rows in CHECKS_FROM_CRITICS.md.
- Merged origin/master 688f755a6. Gates: ws-solution-text OK, boot-smoke OK, code-snapshot OK, redesign-passed OK, precritic-plan OK,
  support-ladder OK, role-sweep (print uses solutionSteps via sheet/adapters.js) 528 identical. ws-hint-no-blank: HINT-LEAK pin shrunk
  (mult_break_apart, mult_properties no longer fail); still FAIL on SAYLESS multiplication:mult_break_apart, the same on master
  2c42746aa and 688f755a6 before this change (lf-ops: its provider has a Say frame the screen does not show). Not pinned (pins only shrink).

### 2026-11-21 — compare-opts (A35/A35b/A35c) PARKED at budget: WIP 957537f77, untested beyond syntax
Done: generic level-set option (skill-options.js `type:'set'`, `levelSet:true`, `levelSetOption()`, levelsAt / levelIndexAt /
levelCombos / levelSetLabel / isLevelMix); codec (skill-option-codec.js: one tick = old enum token, several = "Y" + length-prefixed
tokens; key dp=6F, lengths some=B); compare "Numbers to" as a set, Decimals set, lengths 'some'; gen-pv deals one level per item
in turn, decimal traps; pv provider decimal steps/hints/errors. compare_decimal: see-also (its generator ignores these opts).
NOT done (resume in this order): checks first (options-verify per set, MIX-LEVELS, PRESET-SNAP for every SKILL_PRESETS entry,
SET-CODE round trip, content-audit within N) + backtests; default pages byte-identical (role-sweep / lesson-baseline / capacity-pin);
codec registry 2 FAILs (also on master: confirm); preset "Compare Numbers to 10,000,000" (data.js, appended code, 4.NBT.A.2 + EE,
SKILL_WRM, links, search terms); PRESET-SNAP in the options sheet (generic) + keep-one-ticked + See-also link; honest mixed-range
header; renders; 5.NBT.A.3b note for compare_decimal; merge master; narrow critic; DEPLOY. Note: the top level is 9,999,999 in
the WIP - check it reads "10,000,000" to the teacher and that "within N" holds.

### 2026-12-31 — Compare Numbers levels: BUILT, critic r11 PASS (both skills), evidence in js/modules/redesign-passed.js
"Numbers to" (100 .. 10,000,000) and "Decimals" (whole, 1, 2, 3 places) are tick-one-or-more; a page mixes every level ticked and its
foot names the mix. "Digit counts": same / different / mixed. One level ticked that has its own skill switches to that skill. New
preset `placevalue:compare_to_ten_million` (code ZK). Decimals alone link to `decimals:compare_decimal`; no duplicate.
Checks: ws-level-sets (deal, codes), ws-level-pages (printed pages). Critic record: design/audit/runs/lf-placevalue/critic-compare-levels.md.
Shared changes: lesson strips and the Rule box (lesson-css.js), layout.js spreadLevels / stallsLevels / crowdsLevels.

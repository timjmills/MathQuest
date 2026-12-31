Lane: lf-roles
Title: Lessons-first wave 2: the shared page roles (true-false, reason-it, error-analysis, review, pre-skill-check, scripted-model, guided, test) and their helpers
Session: session_013pHDnPLFmXnUHxE1xyq1rZ
Branch: claude/sweet-newton-c8wrv1-lf-roles
Owner of files: js/modules/sheet/roles/{true-false,reason-it,error-analysis,review,pre-skill-check,scripted-model,guided,test,compose}.js, sheet/adapters.js stamp(), tests/scripts/ws-roles-unit.mjs
State: fix (critic r1 FAIL; r2 fixes in, critic r2 waits on lead rulings)
Updated: 2026-11-13 (r9: two-step guided / opener / reason-it / one-row stretch)
Builder profile: lane session (no sub-agent builder)
Critic rounds: 4, r4 PASS (D6/N2/D7); 3, r3 FAIL (passed skills set a PASS, 0 worse; changes FAIL D1-D4 -> fixed 000f6eb5); 2 earlier: r2 FAIL (changes FAIL on N1 + R2; report scratchpad critic-r2.md); r1 FAIL (14 role findings, 8 caused by this lane; report scratchpad critic-r1.md, summary below)

## Now
- 5 fixes pushed, each with its check first (FAIL on master eef75f5, OK on the fix); 780 passed-skill pages (26 skills x 10 roles x
  S/M/L, pupil + key) byte-identical to master except 5 INTENDED Model L pages (fix 5, needs a lead decision + critic).
- Cleared on lf-algebra 2a7e74b9 + this branch: KEYJOIN 0 on 6 skills x true-false / reason-it / error-analysis / pre-skill-check;
  OVERFLOW 0 on review (growing L), pre-skill-check (pf, growing), true-false M (pf); EB-FOOT 5 -> 2; role empty bands 86 -> 72.
- Proofs: ws-lesson-baseline --all-lessons --sizes L,S --seeds 4242,1 --check vs master eef75f5: 1556/1556 identical;
  ws-boot-smoke OK; ws-cell-checks --self-test OK; the 3 backtest rows OK.
- Next: guided / EA / reason-it / pre-skill-check empty bands (72 left, list below); clean precritic on 3 skills a role; critic.

## Round 9 (2026-11-13; lead order 1-5)
- Critic r5b D2 (PT-MOD-1, P-LC-9) fixed in 88032a8a: each Model state names its own new marks (`traceNew`); function-table and
  count-row draw only those in trace grey and the earlier marks black; a last "fill in every row" re-mark adds only the new answer;
  the lesson chart's F5 count-row states the same. Check ws-roles-unit MOD-MARKS-INK (FAIL on 3b324bcc, OK on 88032a8a; backtest
  row model-marks-ink PASS).
- Lead order 5 (PUPILTAG offsets on table / count-row work): function-table's inline-block wrapper is vertical-align:top (it sat
  3.6 mm under the cell top on the line strut, so the label floated 5.5 mm over the table at L); error-analysis TAG_LIFT lifts the
  label 0.5 mm over count-row / function-table work (ink flush with the box: 1.8 mm before). PUPILTAG counts a bordered box's top
  edge as ink. ws-cell-checks PUPILTAG + OVERFLOW: 0 on function_table_easy / number_patterns_rule / function_table EA S/M/L.
- Proofs: passed skills 810/810 role pages (27 skills x 10 roles x S/M/L, pupil + key) identical vs 3b324bcc; lesson baseline
  --all-lessons vs master 8a7c5d43: see below.
- R13 (lead ruling (a)): a Pre-skill Check that runs to 2 pages splits as evenly as its bands allow (2 + 2), never a page of
  one item, every prerequisite kept, the FULL header on every page; check ws-roles-unit PSC-2PG-BALANCE (b7110b89). 36 of 81
  passed PSC pages change - all 2-page checks; one-page checks byte-identical.
- Critic r5c (design/status/lf-roles/r5c/critic-r5c.md): PASS, 0 counted defects; every changed set 8+ and better than before.
  Nits N1 (fte step 5 text says "every row" while one mark is new), N2 (npr Model steps 1-2 add no mark; pre-existing).
- Lesson baseline --all-lessons vs master 8a7c5d43: 1560/1596 identical; the 36 are g3-oa9-input-output-rule (the function
  table's vertical-align attribute) and its 23 pages are pixel-identical.
- Deploy-3: PR #43 (claude/sweet-newton-c8wrv1-lf-roles-deploy @ b25479c5), gates green on the deploy tree.
- r10 (244a84b6): Reason It A over B for any template whose true work width passes half the room; a column story prints once
  over A and B (word-work storyOnly / noStory, lf-builds' file); RI-DISTINCT; ws-precritic never pins an overflow; 3 ruled
  capacity pins. Backtest ri-overflow-stack PASS (34 OVERFLOW on b25479c5 -> 0). Passed RI pages: only the 3 that overflowed
  change. Compare at band 999999 stacks once pv supplies footprint.inkWMm (its wMm carries slack, so it is not trusted).
  F7 (an added answer under -): not reproducible on master (the sentence-layout change_unknown stories are on the
  lf-builds-stories branch; here add_wp_change_unknown deals a column sum). SIGNMATCH (RI + EA) 0 on the 5 story skills here;
  True or False? is not in SIGNMATCH's roles (a false statement may be any false sum) - lf-builds' wrongAnswer slots fix it at
  the source. F8 waits on a PT-RSN-4 ruling.
- r10 guided (8307219c): a Guided page of tightRows items keeps rows at their measured height (compare precritic r2 item 1).
  compare guided EB-BAND 46 -> 22 (rest: pv's measured height + its one-line hint row); expand / unit_form / combine guided
  EB-BAND 2 -> 0 (9 passed pages change). Backtest guided-tight-rows PASS. compare EA S: 0 now. compare Model EB-SIDE 5 = its
  beside step-text cells, which PT-MOD-5 excuses but ws-empty-band does not yet skip (lf-checks). Opener is not this lane's.

## Round 9b - r9 (2026-11-13; lf-algebra precritic two-step r11 items 1-4, at M / L; mq-opus-medium, rebuild after a failed precritic)
Test trees: lf-algebra 2d03850fc + this lane (scratch alg), then (lead) lf-algebra 71d4e8ac7 (master a6883082c merged) + this lane
(scratch alg2; before = 71d4e8ac7 + bc32eecc9). The role files are edited here only. Each item: check first
(FAIL bc32eecc9 -> OK on the fix), backtest row, CHECKS_FROM_CRITICS row.
- Item 4 (lead ruling R1 / R4a, single-row stretch). Root cause: practice.js spreadRows grew a lone ONE-row grid to 1.7 x its
  measure (independent / more-practice 214 mm for a 125 mm story, 41 % at M), test.js kept the layout's fill cellH (184 mm, 32 %).
  Fix: layout.js capRowsToInk / oneRowCapOf (a row stops at its ink, measure less CELL_PAD_MM, / 0.72), applied in practice.js and
  test.js to a lone one-row page (any skill) and to every row of a lone page of column stories (two_step_estimate_check L: 2 x 83 mm
  stories in 114 mm rows, 31 %); top-aligned; a one-row page is marked mq-onerow and ws-print-lint PAGEFILL / ws-empty-band EB-PAGE
  accept its strip (a multi-row held page is mq-inkrows and still judged). Check ws-roles-unit ONE-ROW-CAP; ws-two-step --print
  CAP-BAND (lf-algebra) FAIL 10 -> OK. Backtest one-row-cap (FAIL bc32eecc9 -> OK 140e27245). lf-algebra may re-point
  two-step-visual-cap-band / two-step-letter-wpbar-L-band to a merge holding 140e27245.
- Item 1 (Guided 1 story a page). Root cause: Guided measures every item at the Model's level 3 (MEASURE_LEVEL 3); a two-step story
  draws both bars and the worked frames there (126-140 mm at M), a plain try draws 85-98 mm at level 1, so each page fitted one.
  Fix: print-sheet.js measureLo - a role's MEASURE_LO(item) asks for the item's height at lower levels (measured[c].atLevel;
  measurement only); guided.js asks it of word-work stories (not the sentence layout), DRAWN-FIT re-fits a one-column sheet whose
  continuation pages hold one story at the heights its cells draw (Model 3, hinted try 2, plain try 1), and holds each row of such a
  page to its ink (oneRowCapOf). Result (seed 7): plain / x÷-first / add-first / estimate M 1 + 1 + 2 (was 1 + 1 + 1); letter M 2 + 2,
  L 1 + 2 + 2. PROOF that the rest needs a page a story: the continuation page body is 211 mm at M, 184 at L; the hinted try
  draws 135 / 153 mm (level 2 = level 3: the bar and the middle question are its scaffold, card decision 6), so nothing shares its
  page; two plain tries need 2 x 94 = 188 mm at M (fit) but 2 x 106 = 212 mm at L (do not); multi_step_word (Visual) draws its bar at
  level 1 too: 2 x 126 = 252 mm at M, 2 x 143 = 286 mm at L - one a page (the R1 probe's capacity 1). Check ws-roles-unit
  GUIDED-DRAWN-FIT; backtest guided-drawn-fit.
- Item 2 (Opener OVERFLOW / EB-EDGE 38). Root cause: the two-step Model (107-132 mm wide) sat in the 93 mm Model zone and ran off the
  page's left edge; the Guided story ran under the footer (Model 135 + Guided 135 mm against a 236 mm budget at M). Fix: opener.js -
  a word-work Model the host measured over the half cell takes the full width (PT-OPN-4); when the Model and its Guided row cannot
  share the page (SPILL) page 1 holds What's New, Model, Steps, Say and page 2 the Guided row plus the Independent rows that fit at
  their level-1 height (plain M: Guided + 1 Independent; Visual L: Guided only). A spilled page takes the SHORTEST stories of its
  deal (3 spares; a stacked x / ÷ bar draws 181-196 mm at L and ran page 1 over by 27.5 mm) and prints its Steps in two columns.
  The r12 blank opener cell (EB-READ) was the Guided story pushed off the page: gone with the spill. Check ws-roles-unit OPENER-SPILL; backtest
  opener-spill. LEAD: the two-page Opener is a PAGE_TYPES amendment (proposed PT-OPN-10: "a Model too tall to share its page with
  a Guided row spills Guided and Independent to page 2 under the continuation header").
- Item 3 (Reason It OVERFLOW). Root cause: a two-step column story took the UNDER layout (A | B in half cells, 86 mm) - its step
  columns are 107-115 mm. Fix: reason-it.js - a two-step column story prints once with the response beside it and stands A over B
  at the full width; a one-row Reason It page is held to its ink (oneRowMm). Check ws-roles-unit RI-TWOSTEP; backtest ri-twostep.
  Not changed: two_step_letter_equation RI M holds 1 (its frames panels repeat the story; 114 mm measured, 2 need 229 of 206 mm).
- Byte identity: 638 passed-skill pages (29 skills x 11 roles incl. opener x M / L, pupil + key) identical before / after (rolehash).
- Review (lead, r12): multi_step_word (Visual) Review M / L kept 34 % under a one-story band - the same root cause: review.js holds a
  band of column stories to its ink (capRowsToInk). ONE-ROW-CAP review case; backtest one-row-cap pass commit 9e3059d18.
- Hash: 638 passed-skill pages (29 x 11 roles incl. opener x M / L, pupil + key): 636 identical; 2 changed ON PURPOSE by the review
  rule (their Mixed Review band of one-step column stories, same class): division:div_facts_long review M (EB-BAND 34.4 % -> pass) and
  subtraction:sub_2d_1d review L (stories band 5 mm shorter; its stack band 30.3 % is pre-existing, untouched). PNGs
  r9/passed-*-before-after.png. Subtraction / placevalue Guided pages: identical. ws-lesson-baseline --all-lessons: 1732 identical.
- Two-step pages changed (alg2, 58 of 98 pages of 7 skills x 7 roles x M / L): PNGs in r9/ (one per page, rolehash seeds).
- Gates (M / L): ws-roles-unit OK 98; ws-two-step --print OK (CAP-BAND CAP / BAND PASS); ws-two-step OK; ws-capacity-pin --check OK
  (36 rises, 0 drops); ws-boot-smoke OK; ws-precritic-plan OK; ws-lesson-baseline OK; ws-backtest 4 rows PASS. ws-empty-band on the
  7 skills x guided / opener / reason-it / independent / more-practice / test / review: EB-BAND, EB-EDGE, EB-READ, EB-PAGE PASS;
  EB-SIDE FAIL (two step columns 107 mm in a 185 mm one-column cell: the template's width, lf-algebra). ws-cell-checks: OVERFLOW
  only two_step_add_then_div guided L p2 (pre-existing on 71d4e8ac7 + bc32eecc9: a stacked ÷ bar story draws 188 mm at level 2,
  taller than the 184 mm continuation body - lf-algebra); RI-DISTINCT letter / estimate (frames panels draw the same work for A and B:
  the template ignores the shown wrong value - lf-algebra; pre-existing); LONE-PAGE 16 (Reason It 1 pair a page: a two-step pair
  A over B is 150-200 mm, two need more than the 206 / 230 mm body; multi_step_word test M / L is the R1-ruled capacity 1) - lead:
  a ruled capacity (RI two-step 1 a page) or an exemption in LONE-PAGE.
Times: r9, start 2026-11-13T21:00Z, end 2026-11-13T23:10Z, profile mq-opus-medium (rebuild after a failed precritic)

## Round 9d - critic r9 fixes (design/status/lf-roles/critic-r9.md; opener only, plus the one-row exemption)
- D2: in since 8d41853f1 (spill page 2 titled "Guided Practice" / "Guided Practice and Your turn"); ws-roles-unit OPENER-SPILL header.
- D1: the two-column Steps band under a full-width Model is content-sized (no stepLines estimate as its height). OPENER-SPILL fixed-
  height assertion FAIL on 8b7751c94 -> OK. Rendered: the band ends at its text (r9b/*-opener-L.png).
- D3: page 2 is fitted from the stories it DEALS (Guided row, then each Independent row at its level-1 height + the row's tab
  keep-out), never the spares. OPENER-SPILL SPILL-FILL FAIL on 8b7751c94 -> OK. Rendered at M (rolehash seeds): page 2 white under the
  Guided row 95-101 mm; the next dealt row needs 102-105 mm (level-1 story 86-93 mm + 1 + tab 3 + strip 7.5), so no Independent row
  fits on plain / Visual / x÷-first / add-first at M - the critic's 224 mm sum left out the band strip, the tab and the titled
  header (plain M with a row overflowed 6.2 mm, measured). estimate M and letter L do hold one.
- Exemption: PAGEFILL (ws-print-lint) and EB-PAGE (ws-empty-band) accept an mq-onerow strip only while it is shorter than the row;
  backtest onerow-strip-tight (fixture, --onerow-probe).
- Passed pages (30 skills x opener / review / independent / more-practice / test / guided x M / L) vs origin/master 88cc98b00: identical
  but the 2 accepted Review pages. ws-cell-checks opener (7 skills, M / L, alg2 = lf-algebra 201692a31 + lane): OK. Opener pages of the
  7 skills change (header, Steps band, row heights): PNGs r9b/.
- Noted, not changed: page 1 of a spilled M Opener now shows 60-69 mm white under Say (26-30 %) - the Steps band no longer hides it.

## Round 9c - lead rulings on r9 (2026-11-13, all four as recommended; logged in design/decisions/LEAD_DECISIONS.md)
- PT-OPN-10 (PAGE_TYPES.md, additive): the spill page's continuation header is titled with its part(s) - "Guided Practice" /
  "Guided Practice and Your turn"; its rows are sized to the stories PLACED (not the deal's tallest spare), top-aligned; it keeps
  7 mm + the strips' wrap in hand before placing an Independent row (rendered page 2 ran 2.2-6.2 mm over without it). Check:
  ws-roles-unit OPENER-SPILL header assertion (FAIL on 693d19dbd); backtest opener-spill re-pointed (pass 8d41853f1).
- Capacity 1 ruled: the 7 two-step Reason It pages and multi_step_word test, M / L (capacity.json `ruled`); ws-cell-checks LONE-PAGE
  reads `ruled` (a ruled page passes with a note; --lone-page-probe). Backtest lone-page-ruled (fixture: unruled FAIL, ruled OK).
- The 2 passed Review pages (div_facts_long review M, sub_2d_1d review L): accepted.
- Visual Opener L page 2: the story at the top under "Guided Practice", its cell its own height.
- Merged origin/master 88cc98b00 (lf-placevalue w2 636afcd84): guided.js hsOf keeps both (r9 drawn levels, then w2's inkHMm rows);
  the plan's ko term keeps `!inkRow(r)`, the fit's koFit (r8c) is unchanged - koMm is dropped once. Passed-skill pages (30 skills x
  11 roles x M / L) vs origin/master: 658 / 660 identical, the 2 accepted Review pages differ.

## Round 11 (2026-11-13; critic r6c FAIL -> fixes)
- Critic r6c (design/status/lf-roles/r6c/critic-r6c.md): Guided tightRows PASS; Reason It A over B FAIL - D1 one item a page
  (H5), D2 centred stack, D3 the stack fired on work that fits side by side. P1 (process): the pack's "before" (c8c81172)
  already held the change - every RI pair identical. Fix to the process: "before" is the parent of the lane's earliest commit
  in scope; a changed pair that is byte-identical stops the pack (r6d checked: 0 identical pairs).
- r11 (df83248e): A | B side by side over a full-width response row when the work fits half the cell; stacking (top start)
  only for wider work. F8 (lead ruling): "__ is correct." dropped, PT-RSN-4 amended. Word answers one 6-digit line (no
  length tell; "hundreds" fits). Checks RI-ONEANSWER, RI-LAYOUT, LINE-TELL (ws-roles-unit), KEYFIT (ws-cell-checks default);
  backtests ri-one-answer / ri-layout / line-tell / key-fit PASS. sub_1m RI M 2 (ruled; the pinned 3 overflowed), sub_100k /
  sub_1m L back to 2.
- F3 (lf-algebra r1, npr Model L 6 mm overrun): reproduced only in a PRINTED PDF at 47b1f2a86 (screen and emulated print media
  lay it out clean, so ws-cell-checks / ws-grade-render pass it); gone at this head (the Model is 2 pages, PDF checked). A
  check needs the PDF raster (as LP-RASTER does for lessons) - proposed to lf-checks via the lead.
- Critic r6d (design/status/lf-roles/r6d/critic-r6d.md): FAIL on one counted defect - sub_word_problems RI L one item a page
  (H5); D2 / D3 / F8 / word lines clean; 9 of 10 sets 8+. E1 (number line tell) and N1 (response row left) raised.
- r12 (c42f7504, faeb7759): a story's response stands BESIDE the story, the A | B panels under both - sub / add_word_problems
  RI 2 a page at S / M / L; the sentence stories (add / sub_wp_10 / _20 + plain, passed) take the same layout instead of the
  A-over-B stack (add_wp_10 RI 1 -> 2; 17 capacity rises, no drop). Number lines hold the longer of right / wrong (E1);
  the no-story response row centres (N1). Checks: LONE-PAGE (ws-cell-checks default: one item a page where the role holds
  2+; it found add_wp_10), LINE-TELL extended; backtests lone-page, line-tell-number PASS.
- Critic r6e: PASS (0 counted). r13: npr RI count-row trains stack (OVERFLOW 18 -> 0), a list's response column takes its
  own width; critic r6f FAIL (S band 33 %) -> the A / B tag in a left gutter at S / M -> npr RI 3 / 3 / 2; critic r6g PASS.
  ABTAG check (self-test pair). Backtests ri-countrow-overflow, ri-stack-band PASS.
- Deploy-4: PR #45 (claude/sweet-newton-c8wrv1-lf-roles-deploy @ 329273de); gates green; lessons 1596/1596 identical.
- Deploy-4 re-merged with master 89abfbb3 (lead: vocab conflicts): head e86ed3517 on -lf-roles-deploy / PR #45. guided.js:
  tightRows only where the host sets it, vocab evenRows otherwise; reason-it: vocab-match3 keeps its centred stack (legacy);
  backtests union. KEYFIT found the passed vocab_grade_pictures TF / RI M keys ("C, A, B" on a 2-digit line): a letter answer
  takes the word line. Gates: roles-unit 78, vocab-unit, boot, code-snapshot, redesign-passed 29, capacity 0 drops / 17
  rises, cell-checks 0 on 696 passed pages; vocab Guided 6/6 identical to master. Also in: inkWMm vs the panel's INNER
  width (ri-ink-inner; no passed page changes).
- Deploy-4 live on master e4d12d6a (PR #45 merged).
- r15: lf-algebra G2 (EA L copy train 60 px left of the original, seen on their tree): a widened REDO work was centred while
  its redraw zone starts at the left -> it starts at the left (EA-REDO-ALIGN, backtest ea-redo-align; 0 passed EA pages move).
  OPEN, pre-existing: npr EA S EA-ROWX (judgement at 69.5 vs 131.5 mm beside a 4- vs 8-term train; count rows plan one
  footprint so no page work width is set). Neither space-between, align-self:stretch nor margin-left:auto on the judgement
  moved it - the cause is in the redo flex flow, not found yet; next round.
- lf-algebra r2 queue: G4 fte RI 2 at every size here (npr fixed); G3 npr RI S 3; G2 not reproduced at the default seed
  (seed asked); G10 / pattern_features / growing / fgr not in this tree; F3 gone at head (print-raster check -> lf-checks).

## Round 7 (2026-11-13, +$40; owner: keep going)
- R4 / N4: RULED capacities in capacity.json ('ruled', with reasons); ws-capacity-pin measures them when the skill is in the tree.
- N9 FIX-MINIMAL (25d7bf2f): compose.wrongOf keeps a list's FIRST error only (later parts follow the correct rule); 0 passed pages
  change; ws-roles-unit FIX-MINIMAL; backtest roles-fix-minimal.
- PUPILTAG on ink (b0efa7ee): 2-4 mm +/- 0.5 from the label's foot to the work's first ink; the work's first element loses its top
  margin and the label box sits 0.5 mm (S 1 mm) over it. 132 findings on deploy-2 -> 0 on 14 passed skills.
- R15 EA-ROWX (2d958ba1): one work width a page where planned widths differ; judgement x per column within 4 mm. FAIL 8 before ->
  0 on every passed skill. Word forms (number_word_form) still drift ~3.5 mm (text width on equal footprints) - under the 4 mm bar.
- CORRECTION to 2d958ba1's message: ws-capacity-pin is NOT 0 drops - placevalue:combine Independent / More Practice S 28 -> 27.
  The same drop is on master fb6528a9 (another lane's change since the pin on 5947159d; roles this lane does not touch) - routed
  to the lead: a regression the check caught, or an intended change to re-pin.
- Open: PUPILTAG still fires on function_table_easy EA M/L and number_patterns_rule EA (count-row / table first ink, lf-algebra
  cells); R13 Pre-skill Check; lf-algebra r8 role items (F3/F4, marksFor function-table, F5 traceSlots, level 1 vs 0, F8).

## Deploy (PR #42, claude/sweet-newton-c8wrv1-lf-roles-deploy): 8823e9a9 (critic r3) + SIGNMATCH d54d2850 + D6/N2/D7 5a46c6ee (critic r4 PASS)

## Round 6 (2026-11-13, +$35) - after the deploy branch (PR #42, claude/sweet-newton-c8wrv1-lf-roles-deploy @ 8823e9a9)
- D6: the "<Name> wrote:" label's foot 2 mm over its work at every size; PUPILTAG asks 1.5-8 mm (fired 144x on the fixed offset).
- N2: True or False? one-column S takes a 5th row (unit_form / expand S 4 -> 5); ws-capacity-pin SIZE-ORDER (S >= M >= L) added.
- D7: True / False boxes 10 mm off the statement's own tick column (pattern_features L, still 4 items).
- mult_facts Review with supports (print-lint supports S, 12 x 32 % side band on Mixed Review stacks): looks like the supports
  engine's reserved support room inside the earlier skill's stacks, not the Review grid - to verify with the S2 supports owner.
- Queued (lead 2026-11-13): PUPILTAG measured on ink, 2-4 mm (critic r4 n1); R4 / N4 capacity pins (ruled by design); FIX-MINIMAL (N9 ruled: one error an item); lf-algebra r8 role items (F3, F4, PT-MOD-1 marksFor function-table, F5 traceSlots, measure level 1 vs test level 0, teacher-preview F8).
- Open: R4 (fte TF L 2 items: tall table, likely a capacity ruling), R13 (Pre-skill Check strips / page 2), R15 (EA judgement x per
  item), N4 (Review totals < 8 on tall items: ruling), N9 (fix-minimal: design), npr TF M 4 -> 3. These pages need critic r4.

## Round 5 (2026-11-13, +$40)
- N3 (435052b9): Error Analysis item + judgement centred in a stretched cell; "<Name> wrote:" rides on its work. EB-BAND 16 -> 0 on
  the passed skills' EA; PUPILTAG extended (label <= 8 mm over its work: fires 28x on the unanchored state).
- Critic r3 (mq-opus-medium, 182 pages vs BEFORE): passed skills (set a) PASS, every role page 8/8/8/8 and BETTER than BEFORE except
  two pre-existing groups (unit_form TF S, N2; subtraction Model L, skill S1 lf-ops). changes FAIL: D1 rule span out of the Reason It
  cell, D2 items fell on npr / fgr / fte, D3 2-part answer unlabelled, D4 bare "Review" at every size; D5 RI list wrapped a blank a
  line; D6 label 1 mm over H T O (nit); D7 TF boxes beside the statement tick column (pf L).
- Fixed in 000f6eb5: D1, D2 (Reason It: S/M/L counts back to BEFORE), D3, D4, D5 - Reason It list answers print no frame (the named
  panel holds it, H16) - NEEDS LEAD RATIFICATION (PT-TOF-4 extended to Reason It lists).
- Open: npr True or False? M 4 -> 3 (6-part frame wraps); D6, D7; R4, R13, R15, N2, N4, N9; mult_facts Review supports side band.

## Round 4 (2026-11-13, lead +$40): fixes, checks first
| Finding | Fix (commit) | Check |
|---|---|---|
| N10 ruling | PT-ERR-4: grey pupil work always under "<Name> wrote:" | ws-cell-checks PUPILTAG (default rule, self-test) |
| N1 | count-row rule part named: "Answer: [ ], ... Rule: add [ ] each time." (3df2b556) | ws-roles-unit LIST-HOMOGENEOUS; backtest roles-list-rule-named |
| R2 | sentence-answer True or False? at L: True/False boxes beside the statement; pf L 3 -> 4 (S 6, M 4 kept) (3df2b556) | counts tool (alg skills are not pinned: not on master) |
| R5 | a True statement's key leaves the frame empty (PT-TOF-2); 75 passed-skill TF KEY pages change, pupil pages identical (3df2b556) | ws-roles-unit KEY-TRUE-BLANK; backtest roles-key-true-blank |
| N5 | one Review title at every size, decided at L (3df2b556); passed-skill reviews unchanged | ws-roles-unit REVIEW-MIXED (S case) |
| R10, R11 | Reason It: frames packed under the A/B ring; A/B block centred in a stretched cell; every passed skill's RI page changes (layout) | ws-empty-band EB-BAND 4 (master) -> 0; backtest roles-ri-band-passed |
- Proof: ws-lesson-baseline --all-lessons L,S seeds 4242,1 vs master: 1556/1556 identical; ws-capacity-pin 0 drops; ws-roles-unit 63 OK.
- Left for the next round: R4 (fte TF L 2 items), R13 (Pre-skill Check strips / page 2), R15 (EA judgement x), N2 (S = M capacity), N3
  (EA bands unit_form S/M), N4 (Review totals < 8), N9 (fix-minimal), mult_facts Review supports side band (0b); critic r3.

## Critic r2 (2026-11-13, mq-opus-medium, 116 pages): FAIL - 14 role findings (4 new: R2, N1, N5, N6; 10 pre-existing)
- FIXED and confirmed: R1, R3, R6-R8 (pf EA n/a by ruling), R9, R12 (closed by PT-MOD-5); unit_form Reason It S/M/L PASS 8/8/8/8 (was off
  the sheet); the 5 subtraction Model L 2 + 2 layout passes as a layout (C2 7 is the subtraction skill's missing step marks, lf-ops).
- NEW, mine, next: N1 number_patterns_rule list frame = 6 unlabelled blanks, the 6th is the rule (H16; check LIST-HOMOGENEOUS: label
  mixed parts from the item's slot ids, as EA does); R2 pf True or False? L holds 3 where 4 fit (the "Tall problems" class rule was sized
  with the frame row; re-measure without it; ws-capacity-pin to gain a RISE row); N5 Review L title bare "Review" while S/M carry the
  topic (PT-FRM-6); N6 "1 tens" (nit, unscored; plural kept on purpose: FIX-WORDS).
- PRE-EXISTING role findings, mine, next: R5 key fills the True items' frame (now visible on unit_form), R4 fte TF L 2 items, R10/R11
  Reason It frame distance and S bands, R13 Pre-skill Check strips (page 2 85 % blank), R15 EA judgement x, N2 S = M capacity on TF/EA
  S, N3 EA bands unit_form S 32 % / M 33 %, N4 Review total < 8 (growing 7/5/5), N9 list fix rewrites every term; precritic: mult_facts
  Review with supports S, Mixed Review stack cells 32 % side band (master-red, role changed: 0b).
- Lead ruling asked: N10 the pupil's work on Error Analysis prints in trace grey on every page (role convention): design or defect?
- Precritic reds on roles this lane did not touch, confirmed IDENTICAL on master 5947159d: dealer-uniform (mult_facts), spec-card
  (facts / subtraction cards), node-lint s1 (1), print-lint sections S 6 / L 4, print-lint lesson S ratchet (unit_form H13-ABS),
  coverage-matrix 6 unit_form single rows. print-lint supports S: 12, all on mult_facts Review (mine, above).

## Critic r1 (2026-11-13, mq-opus-medium, 82 pages before/after): FAIL
| Finding | What | Status | Check |
|---|---|---|---|
| R1 | pf True or False? said "Finish the sentence." with no frame | FIXED 300d0656 (true-false-judge line) | ws-roles-unit INSTR-FOLLOWS (new) |
| R2 | pf True or False? L 3 items, 20-26 % band | NOT CHANGED: 3 is the measured capacity before and after (Tall problems: 3 rows) - lead / critic to re-read | proposed CAPACITY-REPLAN |
| R3 | fgr True or False? L 4 -> 3 (list frame wrapped) | FIXED 300d0656 ("Answer:" stem; 4 again) | proposed CAPACITY-NO-DROP (counts per role x size vs the pinned BEFORE) |
| R6-R8 | EA sentence fix redrew the item (half the page, "write" verbs, copy geometry) | FIXED 300d0656: a sentence answer is fixed by checking a choice (q.options / word-choice payload); no choices -> item skipped; pf EA is "not available" until lf-algebra lists its choices | ws-roles-unit KEYJOIN-ROLE (EA cases) |
| R9 | growing Review L lost Mixed Review | FIXED 300d0656: "Review: <topic>" only when it measures one line, else "Review" (5 items with Mixed again) | ws-roles-unit REVIEW-MIXED (new) |
| R12 | fte Model L still the 2-page beside layout | OPEN: needs a lead ruling (below) | proposed MODEL-NO-HALF |
| R4, R5, R10, R11, R13, R15 | pre-existing role defects (TF L capacity, key fills True frames, RI frame distance / S bands, PSC strips, EA row x) | next round | named in critic-r1.md |
| S1-S7 | skill defects | routed by the lead | - |

## Precritic r1 (--skill sub_100_no_regroup,unit_form,mult_facts --strict; /tmp/mq-precritic/20261113-023539-22714)
- Red on a role this lane changed, FIXED: unit_form Reason It key overflow (render-gate 10, cell-checks 10; red on master too) -> 0
  (a unit-form answer a number a line, plural words; 120c00c6).
- Red on a role this lane changed, OPEN: ws-empty-band scripted-model (S 7, M 6, L 2) / guided S 7 on the passed skills: the
  beside layout's step-text column is mostly white by construction (master-red: 59 findings on sub_100 + value). Rule 0b blocks
  the critic here -> lead ruling below.
- Red on roles this lane did not touch (to be confirmed against a master run): coverage-matrix unit_form single rows, print-lint
  sections --pages 2 S/L, supports S, lesson S (unit_form H13-ABS 0 -> 2: lesson role, lf-engine), dealer-uniform, spec-card,
  node-lint LESSON-DATA, card-rulings INCOMPLETE.

## Fixes (commit: what, check)
| # | Commit | Fix | Check (backtest row) | Passed-skill pages |
|---|---|---|---|---|
| 1 | aa200514 | true-false / reason-it frame: a list answer one line a part (wraps), no frame for a sentence answer; EA: a sentence answer's fix is the item again (redo), never parts or a line | ws-roles-unit KEYJOIN-ROLE (roles-keyjoin-frame: FAIL 24 -> OK); ws-cell-checks KEYJOIN skips open zones (+ self-test) | 0 changed |
| 2 | 2a3ecb9c | review geometry budgets the printed "Review: <topic>" title, measured by the bridge (input.titleLinesOf); topicOf "draw and count" -> "drawing and counting" | ws-roles-unit REVIEW-TITLE (roles-review-title: FAIL 2 -> OK) | 0 changed |
| 3 | a55f373c | adapters.js legacy Answer line > 12 characters keeps to its cell (278 mm joined list off the sheet on Pre-skill Checks) | ws-cell-checks OVERFLOW on lf-algebra (no master fixture: needs the algebra skills) | 0 changed |
| 4 | 4e8eca14 (REVERTED: lf-checks ported it, fdf3af0f on their branch; measure with their tool until master has it) | ws-empty-band EB-FOOT pairs each cell with its own grid's column measure (gridCols / measuredAll) | lf-algebra pf independent M 5 -> 2 | tool only |
| 5 | 35c881b6 | scripted-model: a tall state whose beside layout needs 2 pages lays 2 + 2 on one page (the facts "across" layout) | ws-roles-unit MOD-ACROSS (roles-model-across: FAIL -> OK) | 5 INTENDED: sub_50/100/1k/10k no_regroup + sub_2d_1d Model L, two half-empty pages -> one 2 + 2 page |

## Red left, by owner
- **lf-roles (next)**: guided EB-BAND (notice 10, fte 6, growing 5, pf 2), error-analysis EB-BAND (fte 6, pf 3), reason-it EB-BAND
  (notice 2, fte 2, growing 1), pre-skill-check EB-SIDE (fte 4), scripted-model one-page models (notice 20, pf 4, fte 6).
- **lf-algebra**: notice cell's 2-column measure (61.2 / 55.7 mm vs 49.2 drawn: EB-FOOT 2); function-table Model states 1-3 draw
  the same blank table (no traced mark per state, PT-MOD-1 / MOD-MARKS class); the pattern_features skill's sentence choices are
  not in q.options (EA cannot offer them as a choice fix, so it redraws the item).
- **lf-ops**: count-row train in Reason It panels (npr / fgr reason-it OVERFLOW, unchanged by this lane).
- **lf-checks (tool owner)**: please review the EB-FOOT pairing change (fix 4) and the KEYJOIN open-zone rule (fix 1).

## Owner go

## Open questions
- Lead (0b): the Scripted Model BESIDE layout's text column fails EB-BAND / EB-SIDE on every passed skill (master-red). Options: (a) a
  PT-MOD-3-style ruling that the step-text cell of a beside Model is judged by its text, not by the band; (b) move every beside Model to
  text-over-state (changes every passed skill's Model page, a design change). Suggested: (a) for one-page Models, (b) only where the model
  spills to a second page (what fix 5 does).
- Lead (R12): function_table_easy Model L cannot fit 2 + 2 on one page. Options: keep beside over 2 pages (text column white), or 2 + 2
  split over 2 pages (one row a page, ~50 % fill). Suggested: keep beside and excuse under (a).
- Lead: fix 5 changes 5 passed skills' Model L pages (two half-empty pages -> one 2 + 2 page, the facts "across" layout). Suggested:
  accept as the fix (delegated approval 3a), critic on those 5 pages with the lane's critic round.
- Lead: PAGE_TYPES 6.1 / 6.2 amendment (proposed PT-TOF-4): a sentence answer prints no "The answer is ____" frame (the judgement is
  the answer; on Reason It "__ is correct" names it); a list answer writes one line a part. Suggested: accept.

## Times
Times: r6 (deploy branch, D6, N2, D7), start 2026-11-13T09:45Z, end 2026-11-13T10:50Z, profile lane session
Times: r5 (N3, critic r3, D1-D5), start 2026-11-13T08:15Z, end 2026-11-13T09:40Z, profile lane session
Times: critic r3, start 2026-11-13T09:05Z, end 2026-11-13T09:13Z, profile mq-opus-medium
Times: r4 (N10, N1, R2, R5, N5, R10, R11), start 2026-11-13T06:45Z, end 2026-11-13T08:10Z, profile lane session
Times: r3 (ws-capacity-pin, unit-form RI row, PT-MOD-5, critic r2, master comparison), start 2026-11-13T05:25Z, end 2026-11-13T06:40Z, profile lane session
Times: critic r2, start 2026-11-13T06:05Z, end 2026-11-13T06:13Z, profile mq-opus-medium
Times: fix r2 + r2b (critic r1 findings, precritic triage), start 2026-11-13T03:45Z, end 2026-11-13T05:20Z, profile lane session
Times: critic r1, start 2026-11-13T03:50Z, end 2026-11-13T04:00Z, profile mq-opus-medium
Times: fix 1-5 (checks first, hash proof), start 2026-11-13T01:35Z, end 2026-11-13T03:40Z, profile lane session

## Log
- 2026-11-13: fixes 1-5, 3 backtest rows, ws-roles-unit (new, node, 40 checks, ~1 s).

- 2026-11-13 deploy-5 hold: duplicate per-role precritic gates removed (747acce99); deploy head 3e3cfff70 merged with master, ws-precritic-plan OK (model-*-facts rows pass), roles-unit 80 OK. Awaiting the Guided SIZE-ORDER ruling.

- 2026-11-13 r8a (lead: Guided SIZE-ORDER ruling (e); guided-tight-rows re-point; capacity-pin timeout). Used (e), not (c):
  the two-cell Model draws cleanly for column stacks once its working is written beside it (sideLinesOf: "Ones: 8 − 3 = 5."
  "Tens: 4 − 2 = 2." "Check: 25 + 23 = 48."), so S prints Model + 10 (11 >= M 9) on sub_50 / sub_100 / sub_1k / sub_10k /
  sub_100k / sub_1m no regroup and sub_2d_1d. General rule (sheetFit): any one-page, one-Model Guided grid the ceiling trims,
  where a two-cell Model completes the last row at exactly the ceiling; fact pages (ruled option b) and Mix pages excluded.
  On those pages every cell sits centred in its row (the Model's row band was 35.7 %, now < 30 %). Tight rows: the try rows
  drop the measure's label keep-out (koMm) and sit centred - expand / unit_form / combine Guided tries 37.4 % -> 26.4 % max.
  ws-capacity-pin builds one skill an evaluate (full --check 182 s + ProtocolError -> 195 s, complete; output identical).
  Checks: ws-roles-unit GUIDED-MODEL-SPAN; backtests guided-model-span, guided-size-order-s, guided-tight-rows (re-pointed),
  all PASS. Debt seen, not changed: these stack Guided pages keep EB-SIDE 32.4 % at S / 31.7 % at M (stack in a 4- / 3-column
  cell; 5 columns at S would hold 27.7 %) and EB-BAND 34.8 % at L - pre-existing on base, untouched pages.
Times: r8a, start 2026-11-13T13:45Z, end 2026-11-13T15:10Z, profile mq-opus-medium (rebuild after a failed check)

- 2026-11-13 r8b (lead: the pages r8a changed pass their own band checks; (a) chart_to_120 Guided bands; (b) skipped by the lead's
  priority order). Stack Guided pages of the 7 no-regroup subtraction skills: ws-empty-band OK at S/M/L (was EB-SIDE 57, EB-BAND 30).
  How: a measured column stack whose every offered grid leaves >= 30 % beside it (measured slack) takes one column more (S 5, M 4);
  the Model spans the fewest cells (2 .. the whole row) that complete the grid at the ceiling - on a full row the drawing and its
  working each in the middle of one half; every stack cell centred in its row. Capacity: S 11, M 9, L 7 (L rose from 6); no drop.
  (a) GUIDED-MODEL-ROW: the Model's row is held to what the try beside it fills (0.8), never under the Model's need, only where the
  try would fill under 70 % and holding it passes - chart_to_120 Guided M/L pass (worktree of lf-builds e1389d1f3); the 8 add_wp /
  sub_wp Guided S pages' first try (40-42 %) now passes; number_word_form row 1 57/50 % -> 47/37 % (its other rows pre-existing).
  Checks: ws-roles-unit GUIDED-STACK-SIDE, GUIDED-MODEL-ROW; backtests guided-stack-side(-unit), guided-model-row(-wp): PASS.
  Hash vs r8a: 29 of 87 passed guided pages changed (the 7 subtraction skills' 17 pages; 8 word-problem S, vocab_pick3_words S,
  number_word_form S/M/L by the model-row rule); ws-lesson-baseline --all-lessons 1732 identical.
Times: r8b, start 2026-11-13T15:20Z, end 2026-11-13T19:30Z, profile mq-opus-medium (rebuild after a failed check)

- 2026-11-13 r8c (critic r8b D1; round cap: check first). GUIDED-TIGHT-REFILL = ws-empty-band EB-REFILL: a one-page Guided page
  whose next whole row stays within the §12.1 ceiling fails when a drawn try row is white under its grid (FAIL 5 on e62f1da34:
  expand M/L, unit_form M/L, combine L; no other passed M/L Guided page). Root cause fixed in the fit (sheetFitWith): a tightRows
  page's plain try rows are counted at their drawn height (less koMm), as plan() draws them. expand / unit_form M 6 -> 8 tries,
  L 5 -> 6; combine L 5 -> 6 (ceiling kept, M >= L). Hash: only those 5 M/L pages changed; lesson baseline 1732 identical.
  Nits not taken (each would move a page the critic passed): n1 (working lines only on a spanning Model: sub_1k / sub_10k M) and
  n2 (3-line cap drops "Check:" on sub_1k / sub_10k L).
Times: r8c, start 2026-11-13T20:05Z, end 2026-11-13T21:00Z, profile mq-opus-medium

- 2026-11-13 lead: deploy-6 (c4bac87bf) deploying; SIZE-ORDER now M >= L only (S dropped; S stays pinned for CAPACITY-NO-DROP). EB-REFILL minors R1-R4 queued. R2 ruling: a part row is allowed when its cell is one the Model also draws as a part row; otherwise flag it (EB-REFILL-SLOT).

- 2026-11-14 QUEUED (next budget): chart_120 items (EB-GDPCAP answer count, guided try 32-33 %, PSC p1 42-55 %); EB-REFILL minors R1/R3/R4; counters EB-SIDE; Review Mixed fixes; Guided fit over-reserves the frame (stripExtraMm +5.7 mm on a one-line instruction, Steps band estimated 39.7 vs drawn 37.3 -> count_by_tables Guided M 4 rows where 5 fit, EB-REFILL; fix in guided.js fitRows / compose.js from drawn heights; the row and its check cover M AND L and every times option of count_by_tables (lead N1 2026-11-14); lf-ops ledger 3157e01f4).
- 2026-11-14 HOTFIX TOF-STEM: branch claude/sweet-newton-c8wrv1-lf-roles-tofstem (2703445a5, from master 1531d0728): true-false.js equation stem only when true of the answer (compose.js equationStemOf); ws-tof-stem on precritic --skill / --role true-false; master sweep 55 skills hit, 0 after; passed true-false pages 90/90 identical; backtest tof-stem PASS.
- 2026-11-14 QUEUED (lead, live deploy-7): algebra:two_step_add_then_div Guided p2 M seed 694812 - the lone story cell is ~25 % empty inside its frame (ink ends ~670 of 800 px) and the page ~30 % white below; size a one-story Guided cell to its drawn content + writing room; check EB-BAND / ONE-ROW-CAP cover a lone Guided cell (next budget, after TOF-STEM / EA-STEM).
- 2026-11-14 EA-STEM: ws-ea-stem swept master (727 skills): 0 live story sentences (storyWork never prints today); kept as a guard (fixture backtest ea-stem, precritic --role error-analysis); storyWork now uses equationStemOf; passed EA pages 90/90 identical.

## Round 10 (2026-11-14) - Guided fit to the drawn frame, lone story, mixed-score ceiling

- Item 1 GUIDED-FRAME-FIT (a64d0e285): `roles/guided.js` `drawnFrameMm` + one more one-column row when the page as drawn holds it
  (the reserve held count_by_tables' one-line instruction to two lines, Steps +2.4 mm, page-1 body +3 mm: 179 mm for rows where 196
  print). count_by_tables Guided M seed 7: Model + 3 -> Model + 4 (grid 193.7 mm, ends 2 mm above the body). One-column pages only:
  on a grid the extra room changed pageSet's column choice (two-step stories 1 x 6 on two pages -> 2 x 2 on one). Check
  ws-roles-unit GUIDED-FRAME-FIT, backtest `guided-frame-fit` PASS.
- Item 2 GUIDED-LONE-STORY (f8e338139): a one-column page of ONE word-work story takes the row it draws (no content / 0.7 stretch).
  two_step_add_then_div Guided M seed 694812 p1: 155.8 -> 119.6 mm cell (EB-BAND 30.8 % gone); on lf-algebra merged with this lane
  196.1 -> 155.6 mm at M, L lone pages 176 / 151 / 117 mm. EB-BAND sees only >= 30 % and ONE-ROW-CAP only independent / test, so
  ws-roles-unit GUIDED-LONE-STORY is the new check; backtest `guided-lone-story` PASS.
- Item 3 (a) GDPCAP-ANSWERS (72d4949bc): ceilFor walks the tries' answers on a page mixing 1-3 point cells. Backtest
  `gdpcap-answers` PASS. chart_to_120 on lf-builds merged with this lane: EB-GDPCAP PASS at M / L seed 7 (the 7 > 6 case did not
  reproduce at seed 7 on that tree; the unit check plants it). (b) and (c) NOT done.
- Byte identity (ROLES=guided, 30 passed skills x S/M/L = 90 pages): ONE page changed - vocabulary:vocab_grade_pictures guided L
  (item 1: a one-column page 2 cells -> 3, grid 161 -> 193.1 mm in 201.8 mm of drawn room).
- Open, not this round: count_by_tables Guided L p2 EB-BAND 33 % (4 count rows stretched to 45.8 mm at the L ceiling; same on
  66dcb77a0); two_step_add_then_div EB-SIDE on the master tree (passes on lf-algebra's branch).
- PNGs: design/status/lf-roles/r10/.
- 2026-11-14 r10 narrow critic: count_by_tables M + vocab_grade_pictures L PASS; QUEUED: X1 count_by_tables Guided L p2 EB-BAND 33% (pre-existing; hold count rows to ink on continuation pages); X2 two_step_add_then_div Guided M p1 Model alone (PAGE_TYPES 2.3; check GUIDED-MODEL-ALONE first); chart_120 (b)/(c). Stopped at budget ($319 of $345).
- 2026-11-14 r11 (X1, X2 of critic r10): X1 fixed - Guided continuation pages of count rows held to their measure (roles/guided.js 1337; GUIDED-COUNT-TIGHT, backtest guided-count-tight FAIL 448bc5e74 -> OK d3629b594); count_by_tables L p2 rows now ~36 mm, EB-BAND OK. X2 not fixable without overflow: two_step_add_then_div M needs 219.8 mm for Model + hinted try in 193.7 mm drawn room (L 237.8+ in 179.9); GUIDED-MODEL-ALONE guards the case where they fit (passes before and after). Passed Guided pages: 96 hashes identical. PNG: design/status/lf-roles/r11/.

## Round r13 (2026-11-20): Guided Model row EB-STRETCH (planner over-estimate)

- Finding: multiplication:mult_facts Guided L, Model row 69.4 mm over a 60.8 mm cell, 5.6 mm past drawn + 3 mm room (EB-STRETCH).
  The cause was not the think cue (THINK_CUE_MM applies only to division facts). It was `workLinesMm`: 0.5 em a character in 186/cols - 8 mm
  reckoned the worked line "Count by 6, 7 times: 6, 12, 18, 24, 30, 36, 42." as 3 lines, and it draws 2 (Andika 0.45 em, 111 mm, in a
  57.5 mm column).
- Fix (WORK-LINES-MEASURED, guided.js workLinesMm): Andika advance widths measured in the browser (ANDIKA_EM, 0.6 em for any other
  character), a greedy word wrap at spaces, the drawn column 186/cols - 4.5 mm, and a 2 % margin. EB-STRETCH FAIL -> OK, full ws-empty-band OK.
- Hash (ROLES=guided, passed skills): changed = add_wp_20_plain L, add_wp_10_plain L, add_wp_20 L, sub_wp_10 S/L, sub_wp_10_plain S/L.
  These are word-work Model rows that held the same over-estimate. Their rows shrink 6.6 mm and stay above their ink (EB-STRETCH 13.3 -> 6.6 mm over, the
  EB-BAND 31-33 % fails cleared). The remaining 6.6 mm is word-work, outside r13.
- Backtest `guided-worklines-measured` (FAIL 661965d43 -> OK 15b738cb3) PASS. PNG r13/mult_facts-guided-L.png.
- Pre-skill Check identify L (lead item): NOT changed. Page-1-fill means 3 + 1 bands (5 + 1 items). That conflicts with ruling R13 and
  ws-roles-unit PSC-2PG-BALANCE (2 + 2, never a one-item page), and moves 37 passed PSC pages. The change was reverted, and the conflict
  was returned to the lead.

## Round r14 (2026-11-20): Y1 word-work Guided Model row (critic r13)

- The cause was not the line count. WORK-LINES-COUNT was measured by hand on add_wp_20 L: workLinesMm predicts 4 lines and the Model draws 4 (26.5 mm).
  The row ADDED the tries' hint line (8.6 mm at L) to the Model's worked lines, but the two stand side by side in one row.
- Fix GUIDED-MODEL-HINT-ROW (guided.js `rowNeed`): row 0 needs max(Model + extra, try + hint). EB-STRETCH / full ws-empty-band OK on all
  5 skills at M,L, and on add_wp_10, sub_wp_20, sub_wp_20_plain, vocab_pick3_words and hundreds_chart_fill (20 findings -> 0, none new).
- Hash (ROLES=guided) changed: add_wp_20_plain S/L, add_wp_10 S/M, sub_wp_20 L, add_wp_10_plain S/M/L, add_wp_20 S/L, sub_wp_10 S/L,
  sub_wp_10_plain S/L, sub_wp_20_plain L, vocab_pick3_words S/M/L, hundreds_chart_fill M/L. Every one is a Model row that held the same sum.
- Backtest `guided-model-hint-row` (FAIL aad74cb32 -> OK 58c90c6fe) PASS. y2 (single-word last line) not done.

## Round r15 (2026-11-20): z1 vocab pick-3 Guided hint leak (critic r14)

- The cue (js/modules/sheet/providers/vocabulary.js, the vocab-pick3 workedSteps step 1) picked out ONE bank word on purpose (old V14),
  so it gave the answer. It now narrows the bank to two: the answer's first letter when another word shares it, else that
  letter and one other bank word's letter, in alphabetical order. Check: ws-vocab-unit V14 GUIDED-HINT-LEAK (bank).
- Hash (ROLES=guided): only vocab_pick3_words guided S/M/L changed. Backtest `vocab-hint-bank-leak` PASS. y2 deferred (lead).

## Round r16 (2026-11-20): F3 continuation-cell overflow; F4 returned to the lead

- F3: the two-step stories' Guided L page 2 hinted try overflowed its cell by 13 px. `hintRow` was set on page 1 only, so a
  continuation row never took the hint height. Fix GUIDED-CONT-HINT (guided.js, the `hintRow` / `hintedHere` lines): the row holding the
  hinted tries on any page takes the hint. New check ws-guided-cellfit CELL-FITS, now a precritic browser gate. Backtest
  `guided-cont-hint-cellfit` (FAIL ead49fcce -> OK dd4942463). Hash ROLES=guided: no passed page changed. No refill: pages 2 + 3 are
  116 + 104 mm, more than one L body. Unrelated, already on the base: EB-STRETCH 2-3 mm on the page-1 Model of the three two-step skills.
- F4: hintOf gives "Step 1: …" on every two-step preset. The hint is dropped by sheetFitPlain's round-4 rule ("the hint line never
  costs page 1 its only try") when Model + hinted try does not fit page 1 (add_then_div and mult_div_first at M seed 1). Not changed:
  it needs a lead ruling (keep the hint and move the try to page 2, against GUIDED-MODEL-ALONE, or keep the rule).
- 2026-11-20 QUEUED (lead, after F3/F4): PRE-SKILL-CHECK red on every passed skill under lf-checks rebuilt EB-LASTPAGE / CAP-PARITY (PT-PRE-1/2 underfill: add_facts / sub_facts 78 %, div_facts, placevalue:value L p2 45 %). Fix the role fill to reach its declared ceiling (role-capacity.js), checks first, keep R13 2+2 where 2 pages are needed. Park with notes if the week budget runs out.

## Round r17 (2026-11-20): HINT-UNIFORM guard, W2 hint box-number mask

- Checks (commit 8533a8b48, red before the fix): ws-guided-cellfit HINT-UNIFORM (one hint kind on the two-step presets' first tries;
  the ruled GUIDED-HINT-DROP-P1 drop is now a plan note) and GUIDED-HINT-LEAK box numbers (no hint prints a number a box of the same
  try expects; the circled sign may stay).
- Fix (174348717, guided.js hintOf): every box number is masked (answer, key slots, a story's step boxes); a hint left with only its
  label and gaps is dropped. lf-algebra's `st.hint` preference line is theirs to add; the mask applies to it as well.
- Hash: Guided 30 passed pages changed (add_wp_10 / add_wp_20 / add_wp_10_plain / add_wp_20_plain / sub_wp_10 / sub_wp_20 /
  sub_wp_10_plain / sub_wp_20_plain, placevalue identify / value, S/M/L each); Scripted Model 0 / 96, lesson 0 / 96 changed.
- Open: HINT-UNIFORM red on two_step_mult_div_first (Step 1 "5 x 2 = 10." masks to blanks and is dropped) until lf-algebra's
  provider hint lands. The precritic gate runs CELL-FITS,HINT-LEAK only. Passed sweep: placevalue:compare seed 2 "Every digit is the
  same: 932 and 932." flagged (probably the key repeating the given number); reported, not fixed.
- Pre-skill Check fill: EB-LASTPAGE / CAP-PARITY are not on origin/master, so stopped as briefed.

## Round r18 (2026-11-20): W2 mask keeps given numbers

- Check (1e2e51860, red before the fix): ws-guided-cellfit HINT-OVERMASK (a hint may not gap a number printed in its try's question:
  q.text, plus a place-value cell's drawn numeral and its digits; compared against hintOf(it, {raw: true}), the same pick unmasked).
  GUIDED-HINT-LEAK now exempts numbers printed in the try's own pupil cell (compare "932 and 932"); still red on 8533a8b48
  ("22 + 14 = 36."). HINT-OVERMASK is on the precritic guided-cellfit gate.
- Fix (2076d974a, guided.js hintOf): the box-number mask skips every number the question prints; the label-and-gaps drop stays.
- Backtest row guided-hint-overmask (FAIL 1e2e51860 → OK 2076d974a, a narrow sweep so the FAIL line is read) PASS; guided-hint-box-leak re-proved PASS (FAIL 8533a8b48 → OK 174348717). ws-guided-cellfit now flushes a long FAIL list before exit (the full sweep printed 333 findings and lost its last line). Hash proof: see the hand-over.
- Fix 2: outside a story, the own step W2 used masked is skipped when its kept text gives the answer (hintGivesAnswer), so
  placevalue identify / value print their pre-W2 first step again ("The letter above it is O."). HINT-UNIFORM is now green on all
  four presets (two_step_mult_div_first keeps "5 x 2" and gaps the 10).
- Hash proof (rolehash, guided + scripted-model 192 pages, lesson 96): HEAD vs HEAD with guided.js from 8533a8b48 (pre-W2; it is
  the only file W2 touched since) - 192 / 192 and 96 / 96 identical. origin/master is not a usable base: the branch's 42 unmerged
  commits change 172 of those pages (grid heights etc.) on their own.
- 2026-11-20 PSC fill (lead request): check 27ec319a3 adds 'pre-skill-check' to ws-empty-band EBLAST_BLOCKING_ROLES (FAIL on 50
  EB-LASTPAGE / CAP-PARITY findings, 32 PSC skills at M / L); fix ea36c4f61: counts() deals each prerequisite past its base 4 (up to
  2 x its share of the role-capacity.js ceiling), fillBands grows the band with the fewest rows on each page while the next row fits
  and the page stays <= the ceiling; items too wide for the band's columns are passed over; R13's band split (paginateBands) is
  untouched. After: EB-LASTPAGE / CAP-PARITY PASS on all 32; page counts unchanged on every page (no 1 -> 2 or 2 -> 1); only
  pre-skill-check pages changed (96 of 480 role pages); ws-lesson-baseline 334 identical; capacity pin 61 rises, 0 drops.
  Backtest `psc-fill-eblast` PASS. OPEN for the lead: more cells raise the pre-existing EB-BAND / EB-SIDE counts on the stack
  skills' PSC pages (sub_100k M EB-BAND 7 -> 14 etc.) and div_facts PSC M gains 2 EB-SIDE (30.8 %, equation cell in a 2-col band).
- 2026-11-20 PSC fill r2 (lead rulings 1c / 2): pre-skill-check ceilings lowered to 12 M / 8 L in role-capacity.js (a SHORT check:
  3 rows of 4 at M, 2 rows of 4 at L on a one-prerequisite fact page; WDS §12.1's 20 / 16 stays the outer bound). Check state
  35465ad9c (new ceilings, master role code: FAIL), fix 903f2d778: deal <= ceiling + one row's spare, whole rows only (a lone item
  drew a full-width cell, div_facts M), items narrower than the band's narrowest base item passed over (div_facts M "0 ÷ 8" EB-SIDE
  30.8 %). EB-LASTPAGE / CAP-PARITY PASS on all 32 PSC skills; no PSC page has an EB-BAND / EB-SIDE finding master lacks; page counts
  unchanged; 96 of 480 role pages changed, all pre-skill-check; ws-lesson-baseline 334 identical. Backtest psc-fill-eblast re-pointed,
  PASS.
- QUEUED for next week (lead ruling 2): the pre-existing stack-cell EB-BAND / EB-SIDE on the sub_*_no_regroup PSC pages (counts
  rise with the filled rows on pages already red on master); not fixed in this lane round.

### PSC fill: narrow critic PASS (2026-11-20, 2e01daf04)
Independent critic (medium): correctness 9, teaching 8, layout 8, contract 8. 52 page screenshots (div_facts, add_facts,
sub_wp_20, placevalue:identify, sub_1k; M/L; seeds 1, 7); other roles hash-identical to master. Minor defects, all pre-existing
on master, queued for next week's PSC layout pass (with the trim to the ceiling and the stack-cell EB-BAND / EB-SIDE, lead 2026-11-20):
- D1 sub_wp_20 L p1 48 % empty with a 2nd page of 6: check = EB-PAGE blocking for pre-skill-check, or "total fits under ceiling + 1 row -> one page".
- D2 sub_1k PSC title "Pre-skill check: subtracting sub 1k" (skill id leaks): check = PSC title lint for id fragments.
- D3 sub_wp_20 M p1: two adjacent bands with the same "Subtract." instruction, ragged 8 / 4: check = adjacent-band identical-instruction lint.
- D4 add_facts M seed 7: three items answer 12, a turnaround pair in one band: check = deal-diversity (<= 2 share an answer, no turnaround pair per band).
- 2026-11-20 PSC layout round (branch claude/sweet-newton-c8wrv1-lf-roles-psc2). DO NOT DEPLOY THIS BRANCH before next week's
  build: its checks are red on purpose until then - item 1 EB-PAGE on every PSC page (6e130f36f, 9 master findings), item 2
  EB-PSCCAP (1f11f3c1e, 10 master findings; its ws-empty-band self-test rule coverage stays red until its backtest row lands),
  PSC-REVIEW-DOMAINS / PSC-SCORES (ws-psc-review, 12 master findings). Card design/cards/psc-review/PSC_REVIEW_CARD.md (signed
  by the lead) committed. A / B layout measurements: see the round report (A capped at fillLimit: 20 % / 45 % white with
  37 % EB-BAND; B rows of 3: 38 % / 63 %); the owner's ruling fills the white with a Quick review band instead.
- NEXT WEEK'S QUEUE (lead ruling on item 2, option iii, 2026-11-20): a QUADRANT page (one 2 x 2 block per prerequisite, 4
  prerequisites) may hold 16 items on one page - a declared exception in role-capacity.js that EB-PSCCAP reads; every other PSC
  page is trimmed to its ceiling (12 M / 8 L). Folds into the Quick review build.
- NEXT WEEK'S QUEUE (lead, via lf-algebra patterns r3, 2026-11-20; not built now):
  - R3-4: pattern_features Opener M deals 0 independent items - roles/opener.js geometry() estimates "taller than the page" for
    135 mm of a 239 mm body. Check first: PAGEFILL --roles opener must FAIL; fix the geometry estimate.
  - R3-6: growing_shape_patterns' Pre-skill Check prints doubled answer areas (PSC cells from the prerequisites' legacy print via
    print-generate.js + the adapters.js legacy stamp). Folds into the Quick review build, check first.

## For lf-ops: stack-cell EB-BAND on PSC

Ruling (lead, 2026-11-20, item 3): the stack template's footprint and measure (`js/modules/sheet/cells/stack.js`) belong to
lf-ops. The 3-column Pre-skill Check choice (`measureCols` 3) goes into next week's lf-roles build.

Measured on the PSC, seed 7, master 9ae9ccd5d, ws-empty-band --only EB-BAND,EB-SIDE. "Ink" = cell height minus the band.
Drawn height vs hMinAt: the stacked bands (L, and M page 2) draw every cell AT its measured minimum height (`hMinAt`, no growth),
so drawn = hMinAt and the band lies inside the measure itself: the measure asks about 34-40 % more height than the stack draws.
The M page-1 quadrant cells (45.8-53.8 mm) are also grown by the quadrant layout ((quadH - strip) / 2), which is role-side.
EB-SIDE at 92.3 mm is the 2-column band (no 3-column choice yet): role-side, next week.

| Page | Rule | Cells | Cell mm | Ink mm (EB-BAND) | Band / side % |
|---|---|---|---|---|---|
| subtraction:sub_100_no_regroup M p1 | EB-BAND | 6 | 53.8 | 33.9-34.0 | 36.8-37 % |
| subtraction:sub_100_no_regroup M p1 | EB-SIDE | 8 | 45.8 | - | 31.5-31.8 % |
| subtraction:sub_100_no_regroup L p1 | EB-SIDE | 4 | 92.3 | - | 34.6-34.6 % |
| subtraction:sub_100_no_regroup L p2 | EB-BAND | 5 | 62.6 | 40.8-41.0 | 34.6-34.9 % |
| subtraction:sub_100_no_regroup L p2 | EB-SIDE | 6 | 92.3 | - | 38.3-38.3 % |
| subtraction:sub_1k_no_regroup M p1 | EB-BAND | 7 | 53.8 | 33.8-34.0 | 36.8-37.1 % |
| subtraction:sub_1k_no_regroup M p1 | EB-SIDE | 12 | 45.8 | - | 31.5-31.8 % |
| subtraction:sub_1k_no_regroup L p1 | EB-BAND | 2 | 62.6 | 40.8-40.9 | 34.7-34.8 % |
| subtraction:sub_1k_no_regroup L p1 | EB-SIDE | 6 | 92.3 | - | 34.6-38.3 % |
| subtraction:sub_1k_no_regroup L p2 | EB-BAND | 5 | 62.6 | 40.8-41.0 | 34.6-34.9 % |
| subtraction:sub_1k_no_regroup L p2 | EB-SIDE | 6 | 92.3 | - | 38.3-38.3 % |
| subtraction:sub_10k_no_regroup M p1 | EB-SIDE | 4 | 45.8 | - | 31.5-31.7 % |
| subtraction:sub_10k_no_regroup M p1 | EB-BAND | 8 | 53.8 | 33.9-34.0 | 36.8-37 % |
| subtraction:sub_10k_no_regroup L p1 | EB-SIDE | 4 | 92.3 | - | 38.3-38.3 % |
| subtraction:sub_10k_no_regroup L p1 | EB-BAND | 1 | 62.6 | 40.8-40.8 | 34.8-34.8 % |
| subtraction:sub_10k_no_regroup L p2 | EB-BAND | 5 | 62.6 | 40.8-41.0 | 34.6-34.9 % |
| subtraction:sub_10k_no_regroup L p2 | EB-SIDE | 6 | 92.3 | - | 34.6-34.6 % |
| subtraction:sub_100k_no_regroup M p1 | EB-BAND | 6 | 52.6 | 34.0-34.1 | 35.2-35.3 % |
| subtraction:sub_100k_no_regroup M p2 | EB-BAND | 8 | 52.6 | 33.9-34.1 | 35.2-35.6 % |
| subtraction:sub_100k_no_regroup M p2 | EB-SIDE | 8 | 92.3 | - | 34.9-34.9 % |
| subtraction:sub_100k_no_regroup L p1 | EB-BAND | 3 | 62.6 | 40.8-40.9 | 34.7-34.8 % |
| subtraction:sub_100k_no_regroup L p1 | EB-SIDE | 4 | 92.3 | - | 34.6-34.6 % |
| subtraction:sub_100k_no_regroup L p2 | EB-BAND | 6 | 62.6 | 40.8-41.0 | 34.6-34.9 % |
| subtraction:sub_100k_no_regroup L p2 | EB-SIDE | 6 | 92.3 | - | 30.6-30.6 % |
| subtraction:sub_1m_no_regroup M p1 | EB-BAND | 3 | 52.6 | 34.0-34.1 | 35.2-35.3 % |
| subtraction:sub_1m_no_regroup M p1 | EB-SIDE | 4 | 92.3 | - | 34.9-34.9 % |
| subtraction:sub_1m_no_regroup M p2 | EB-BAND | 6 | 52.6 | 33.9-34.0 | 35.4-35.5 % |
| subtraction:sub_1m_no_regroup M p2 | EB-SIDE | 6 | 92.3 | - | 31.7-31.7 % |
| subtraction:sub_1m_no_regroup L p1 | EB-BAND | 3 | 62.6 | 40.7-40.9 | 34.7-34.9 % |
| subtraction:sub_1m_no_regroup L p1 | EB-SIDE | 4 | 92.3 | - | 30.6-30.6 % |
| subtraction:sub_1m_no_regroup L p2 | EB-BAND | 6 | 62.6 | 40.7-41.1 | 34.4-34.9 % |

### d2d5 (D3 / D4 / twin pools / Opener GROWCAP): narrow critic r2 PASS (2026-11-20, efe036cd5)
Critic r1 FAIL (C1 6, C2 8, C3 6, C4 6: label-built instructions, lesson footer overprint, Form B sign floor, twin variety);
r2 (fresh builder at medium) PASS 8 / 8 / 8 / 8, all four r1 findings closed; lesson baseline identical to master; hashes: only
Pre-skill Check pages + count_by_tables / follow_given_rule Opener count rows. Capacity pin: 2 drops ruled by the twin merge
(sub_2d_1d PSC M 6 -> 5, L 6 -> 4, 2 -> 1 page) - for the lead's --allow.
Noted by the critic (not this lane, queued):
- H16 doubled answer area in division:div_equation_parts' cell (inside div_facts_long's check; identical on master): division family.
- D2's "subtracting sub 1k / sub 50" title comes from a NON-LIVE skill id (subtraction:sub_50): buildSheet builds it anyway. Check:
  buildSheet / PSC title judge refuse an id not in SKILLS (next week, with the Quick review build).

### qreview: Pre-skill Check + Quick review build (card design/cards/psc-review, 2026-11-20, edfa8cd7a)
Built at medium (first build of a new page section). `roles/pre-skill-check.js` `sources` adds one-item review pools from the
bridge's `reviewCandidates` (print-sheet.js: SKILL_STANDARDS primary-code domain CC/OA/NBT/NF/MD-m/MD-d/G, grade <= the
pupil's, NF from grade 3, 8/10-passed first, kit cells only, never the lesson skill / a prerequisite / a prerequisite host's
preset); `reviewRows` lays at most one item per domain in whole rows of 4 or 2 like-height cells (spread 1.25, ink >= 72 % of
the cell, +1 mm room), on the LAST page only. Scores "Check __/n" (one-strip checks) and "Review __/m"; header Score = n + m;
key labels `[data-review-label]` "<domain> · <skill>" in grey. EB-PSCCAP counts check cells only ([data-psc-review]).
- ws-psc-review FAIL e4b28d588 -> OK edfa8cd7a (row psc-review-band); EB-PAGE (row psc-review-ebpage) OK on add/sub/mult/div_facts M
  and add/sub_facts L.
- Still red, for a ruling: EB-PAGE mult/div_facts L 31 / 33 % (no second like-height pair among the grade-3 kit cells at L) and
  sub_wp_20 L p1 51 % (an R13 2 + 2 split's first page: the card puts the review on the last page only). Capped A (check
  cells grown to the EB-BAND limit) is NOT built: it conflicts with EB-STRETCH (drawn + 3 mm).
- Passed over by rule (template defects, not this band): word-work at L (two-digit tab 1.6 mm, TAB-CLEAR; red on sub_wp_20's own
  L check on master) and composing:fraction_number_line (its line touches a two-digit tab at M).
- EB-PSCCAP (1f11f3c1e) stays red as briefed; ws-empty-band --self-test fails on its missing backtest row (as on psc2).

### Quick review: lead rulings A24 (2026-11-20) - next week's build, in this order
1. EB-PAGE reds (mult_facts L 31 %, div_facts L 33 %, sub_wp_20 L p1 51 %): first (a) the 3-column PSC choice (measureCols 3) for
   the L pages; then (b) for anything still > 30 % white, the review may fill page 1 of a 2-page check (the last page stays first choice).
   (c) blanket acceptance REFUSED.
2. Capped A DROPPED: EB-STRETCH (drawn + 3 mm) is a ruled engine cap and stays; white is filled with review items, not taller check rows.
3. Selection beyond the card ACCEPTED (like-height preference within a domain; one domain cycle). Skipped review skills are template
   defects routed by the lead: word-work tab labels at L -> lf-builds; composing:fraction_number_line TAB-CLEAR -> its family.
4. "Check __/n" only under a single strip; a multi-strip check keeps per-prerequisite scores: ACCEPTED.
5. Before the critic: check KEYLABEL-CLEAR (on every review answer, the key label's box does not intersect the cell's ink box);
   grade window: review items only from the pupil's grade down to 2 grades below; a domain with nothing in the window is skipped
   (a grade-3 page takes no K counting). Both check first.
Then: critic; then PSC-QUADRANT-16, the EB-PSCCAP trim, R3-6 (growing_shape_patterns doubled answer areas), the non-live-id guard.

### Quick review: lead rulings A24 items 1 and 5 built (2026-11-21, 352c8244a)
Built at medium (continuation of the first build of the Quick review section). Each check first (FAIL commit, fix, backtest row).
- Item 1 (EB-PAGE reds), row `psc-review-ebpage-l` FAIL 39cdc584e -> OK d8ff5a1c6: (a) `measureCols` [1, 2, 3, 4]; stacked check
  bands take 3 columns only when it needs fewer rows than 2 (`checkColsOf`: 4 items stay 2 + 2); review rows of 4, 3 or 2. 3 columns
  alone filled nothing (no three like-height grade-3 cells passed the 72 % ink rule), so the review's ink rule now reads EB-SIDE's own
  measure where the bridge has it: the wider empty side (cell width - ink - narrower side) < 27 % of the cell (`REVIEW_SIDE_MAX`); the
  72 % rule stays only for an item without a side reading. (b) page 1 of a two-page check takes review rows when it is > 30 % white,
  from the domains the last page did not take (one domain cycle over the sheet); numbering runs in page order; each band scores its
  own items and PSC-SCORES S2 sums them. White before -> after: mult_facts L 31 -> 5 %, div_facts L 33 -> 4 %, sub_wp_20 L p1 51 ->
  16 % (p2 23 %); add/sub_facts L 24 %, M pages 4-13 %. ws-empty-band prints every PSC page's white as a note.
  Template skip added: frac-wall (its "1 whole" bar sits 0.0 mm from a two-digit tab, TAB-CLEAR at L) - routed like the others.
- Item 5a KEYLABEL-CLEAR (ws-psc-review), row `psc-keylabel-clear` FAIL 4b78a07ef (8 overlaps, none planted) -> OK 8b520fd20: the
  bridge measures each cell's ink box (inkTop/Bot/Left/RightMm, blank and answered states); `keyTagPlace` lays the label in the foot,
  the top (right of the tab) or a column beside the ink, the fewest lines first, with measured tolerances (drawn cell 0.5 mm shorter,
  content 0.8 mm lower, key answers up to 2.3 mm wider a side); an item with no clear strip is passed over. Many labels are side
  columns (2-4 lines) - for the critic's eye.
- Item 5b PSC-REVIEW-GRADE (ws-psc-review), row `psc-review-grade` FAIL 87fb8dcf5 (div/mult_facts take K classify_count /
  count_objects) -> OK 352c8244a: `reviewCandidates` skips grade < pupil - 2; 12 candidates a domain (was 6) keeps the L pages full;
  a review row keeps every cell's band under the ink < 27 % of the row (EB-BAND 33.9 % on a 20.5 mm equation cell, mult_facts M).
- `psc-review-band` pinned to its own rules (`--only PSC-REVIEW-DOMAINS,PSC-SCORES`), so the new judges do not fail its
  older pass commit.
- Gates (352c8244a + rows): role hashes vs origin/master e0c90f8ad - only Pre-skill Check pages differ (29 of 99; every other role 0 of
  99); lesson baseline 2700 hashes identical; ws-layout-unit the same 31 failures as master; capacity pin OK (74 rises, 0 drops).
  Still red, same on master: word-work EB-STRETCH / TAB-CLEAR on sub_wp_20 and add_wp_20's own check cells (lf-builds); add_wp_20 M p1
  32 % (a 2-page check whose page 1 the plan reads under 30 %: not briefed, master 32 % too); ws-empty-band --self-test rule coverage
  (EB-PSCCAP has no backtest row - its trim is next).
- (lead A32-5, 2026-11-21) EB-PSCCAP PARKED before DEPLOY: out of ws-empty-band RULES and judged only with the opt-in
  `--psccap` flag (pscCapBad and its self-test rows kept). It returns, blocking, with the PSC-QUADRANT-16 trim next week.
- (lead A32) Review cells judged by EB-SIDE's wider-side < 27 % (review cells only); add_wp_20 M p1 32 % QUEUED (plan the review
  against the printed measure); frac-wall (compose_whole "1 whole" vs the tab at L) routed to the fractions family.

### Quick review: critic qreview r1 FAIL 7/7/7/7 - rebuild at medium (round 2 of 2, 2026-11-21)
Each finding check first: one check commit bd27ee70d (ws-psc-review gains five judges, each FAILS on 8b0d78056), then a fix
commit each; backtest rows PASS (FAIL bd27ee70d -> OK fix).
- KEYLABEL-GREY (`psc-keylabel-grey`, OK de58999de): tagKeyAnswers tagged the key-only label data-ws-key-ans (orange via the
  !important key ink); it now passes [data-review-label] over - an untagged sibling in the cell, grey. No CSS changed.
- KEYLABEL-WORDS (`psc-keylabel-words`, OK baedb54be; lead A32-2): one line in the foot (on the bottom edge) or the top strip
  right of the tab; full "<domain> · <skill>", else the domain name alone; else the item is passed over. No side columns; nowrap.
- REVIEW-TAG-ID (`psc-review-tag-id`, OK b8dc5c2e9): the tag cleans that category's own skill label (data.js cleanSkillLabel);
  fractions:identify read placevalue:identify's "Name the Place". The check reads every candidate's tag (meta.reviewFit.cands).
- PSC-REVIEW-ORDER (`psc-review-order`, OK e3db32ba6): review numbered after the whole check - sub_wp_20 L p1 review 9-10 -> 15-16,
  p2 check 11-16 -> 9-14. sub_wp_20 L joins the default fixtures.
- REVIEW-INSTR (`psc-review-instr`, OK 5d6597615): the role's prepare hook gives each review item its LIBRARY instruction as a
  prompt line at the top of its cell (measured into the cell; pure compute instructions rely on the band line); its words sit in a
  span so the bridge's ink reads the text width (EB-SIDE, follow-up commit).
- Review-cell acceptance also caps the cell's total horizontal white at 50 % (REVIEW_EMPTY_MAX).
- ws-psc-review's fixture judge accepts the ruled cases: a multi-strip check keeps per-prerequisite scores (no "Check __/n"); a page
  whose room is under the shortest whole review row (second-shortest candidate at one column count) + strip has no band.
- Gates (merged with origin/master ca8ab6adf): role hashes vs master - only Pre-skill Check pages differ (26 of 99), every other role
  0 of 99; lesson baseline 334 identical; ws-layout-unit the same 31 failures as master; ws-empty-band --page-fill on the PSC fact +
  word skills: EB-PAGE 1 (add_wp_20 M p1 32 %, QUEUED by A32; master 3), EB-STRETCH 4 / TAB-CLEAR 10 word-work (same on master,
  lf-builds), EB-SIDE / EB-BAND / EB-LASTPAGE PASS.
- Still red, by ruling: add_wp_20 M p1 32 % (queued). Fewer review items can be chosen now that a label needs one line in a strip.

### Quick review: critic rounds r2 to r4 and the root cause (2026-12-31)
- r2 FAIL (C1 7, C2 7, C3 6), r3 three critics: two PASS, one FAIL (C2 7), r4 FAIL (C1 6 at L). No wrong key in any round.
- Root cause of the repeats: the band deals ONE item of ANY live skill, and three things were written for a whole page of one skill: its
  page deal (item 0 is the edge case), its instruction (one string for every task form) and its spare-room layout. Fixed at the band:
  a seeded deal place (print-sheet dealPool), a prompt per task form (formPrompt), the prompt at the cell top (mq-revcell).
- REVIEW-FORM reads the WHOLE pool (134 skills, ten deals each), not the sampled sheets, so the next odd prompt is found by the gate.
- REVIEW-REPEAT: two items of one band never share a fact (pupil saw 14, 4, 10 and then 10 + __ = 14). It has no backtest row: no pinned
  seed reproduced the case; its self-test holds the critic's two items.
- Ruling kept: a page under 30 % white may stay without a band when no whole row fits (f_to_d, perimeter_intro, identify at L take a band
  only at some seeds). add_wp_20 M page 1 stays 32 % white, as on master (queued by A32).
- Queued, in the check part and not the band: add_decimal's title and doubled answer places; add_100_regroup's footer wraps onto the
  standard's line; story-item number ranges have no score; the fact-family non-example can pass 20 (16, 20, 23).
- r5 (fresh critic, abf8ebb1, 4 skills, M and L): PASS, M 8 / 9 / 8 / 9, L 8 / 9 / 8 / 9, no wrong key. Its F1 ("yes or / no" parted at a line end) is
  fixed with no-break spaces. Queued: the gap over the line of a one-number nl-place item (F2); RP-101's minute hand length against tmkit (F3).

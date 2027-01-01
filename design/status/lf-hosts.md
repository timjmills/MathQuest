Lane: lf-hosts
Title: Screen hosts: 0-cell guard, 390 touch targets, quiz label ink, two-step host parity, SIZE-REF / SIZE-WIDTH
Session: session_013pHDnQ4fgVajj5vZ6fwpwV
Branch: claude/sweet-newton-c8wrv1-lf-hosts (item 4: claude/sweet-newton-c8wrv1-lf-hosts-twostep, on lf-algebra 8438ca59d+)
Owner of files: screen host code (screen-cell / practice card / quiz host) for items 1-4; host checks for items 1-5 (ws-screen-ink-size SIZE-REF / SIZE-WIDTH)
State: passed
Updated: 2026-12-31
Builder profile: mq-opus-medium
Critic rounds: 3, PASS r3 (8/8/8/8 card, worksheet, quiz)

## Now
- 2027-01-01: lesson player slice 4: Warm-up, We do, board You do and Exit ticket play in all 58 library lessons. Items the number cell cannot take use the quiz's question cell (answer-cell.js, lesson-player/qcell.js). Closed-up Steps column before the chip row: rounding We do 44 -> 60-71 px at 1366x650.
- 2026-12-31: ON-SCREEN KEYPAD for pupil mode (A30's deferred piece), Warm-up and We do. 1-9 in counting order, 0 and Delete, white keys >= 64 px outside the cell: beside it, as tall as the cell, on a landscape screen; two rows under it on a tablet held upright. A key takes the same path as a keyboard key; the boxes carry inputmode none, so the device's keyboard never covers the question; Check stays in the bar. Board mode has none. Critic r1 FAIL (touch only: C1 6-7), r2 PASS, 8 on every criterion at 820 / 1024 / 1280 / 1366 x 768 / 1366 x 650; its two minor points fixed after. Checks: ws-lesson-player --keypad --keypad-touch (and --every-lesson now runs pupil mode too).
  Left (older, seen by the critics): rounding We do Y4.B1.S14 digits 44 px at 1366 x 650; Check stays yellow and Show me stays on after Right.
- 2026-12-31: lesson player SLICE 2 (Warm-up + We do, board and pupil) PASSED (branch claude/project-thread-kvipmp). The 7 fixes above were in; then board r2 FAIL (clicker keys, live Warm-up marks, short window), board r3 / pupil r1 FAIL (root cause: how an answer box takes typing), board r4 / pupil r2 FAIL (one point: a miss with no action; caret, bands at 820), narrow board PASS, narrow pupil r3 FAIL (two points), last narrow pupil PASS. Every finding has a check: ws-lesson-player --board-keys --warmup-live --short-window --every-lesson --retry --help-stays --screen-words.
  Rulings used: pupil mode draws at the board's size (card D5 amended and re-signed, owner 2026-12-31); the bond as measured; r1 F4 replaced (the last hint keeps the dot card).
  45 library lessons: Warm-up plays in 20, We do in 5; the others say "coming soon" (stacked sums, tables, drawn and choice answers need their own inputs: slice 4).
  Left: slice 3 (You do + Exit ticket); We do digits 92 px at 1366 x 650 and 140 px at 1920 (signed 104 / 156), minor; "New numbers" button of the card (D2); division lesson: rung 2 -> 1 changes nothing, wide bands at 820.
- 2026-11-21 PARKED (budget): lesson player SLICE 2 (Warm-up + We do, both modes) on claude/sweet-newton-c8wrv1-lf-hosts-player-s2 (build 0201f77b9; A30-5 fix c92602377 + 7c18dbafa: the part reached is stored only on an existing progress record). Lead rulings A30 1-6 recorded (keypad deferred: must land before pupil mode is promoted).
  Critic r1 FAIL (C2 7 everywhere; board C4 7; desktop C3 7). FIX LIST for the next round (each with its --hints / --render check first):
  1. MAJOR: pupil autofocus lands on the TENS box and a ones digit typed there is accepted (valueOf joins the boxes) -> autofocus the ones box (SP-32) and grade per column.
  2. MAJOR: board ink moves 69 px between hint rungs (side words change length) -> ink-still on the board run too; fix the words column width.
  3. "Show me" after 2 wrong Checks must land on rung 1 (P-ON-7), not one rung down.
  4. Rung 1 draws the dot card (step 2's mark) -> rung-1 marks = the chart's state-1 marks.
  5. Board Warm-up bond at 1366: 75 px vs signed 104 and part boxes flush on the cell border -> digits >= signed, bottom padding >= 0.25 digit (critic rejects deviation 3 for the bond).
  6. Feedback relies on colour ("The red box is wrong"; the empty tens box crossed) -> words + mark, no cross on an unused box.
  7. Critic on deviation 2: pupil card on desktop fills ~45 % of the screen -> scale up as A22b.
  Gate gap that let 1-3 through: --hints typed only the right digits in the right boxes and ran ink-still in pupil mode only.
- 2026-11-20: lesson player slice 1 LIVE (I do, board, add-within-10, D11 part bar; 4 critic rounds: r1 FAIL, r2 FAIL, cap root cause -> stage-fill check, r3 FAIL at 820 only, A26/A26b fix, narrow 820 PASS; all widths >= 8). Parked. NEXT WEEK: slice 2 (We do) at medium, then the remaining parts; D12 itemsFor(req) stays a clean public function for My Worksheets.
- 2026-11-20 STOPPED at the round cap: lesson player slice 1 (claude/sweet-newton-c8wrv1-lf-hosts-player-s1 @ 68b6ba366). Critic r3: board 1920, desktop 1280/1366 and tablet 1024 all >= 8; FAIL only at 820 (C2 7 / C4 7): in the stacked layout the count-on hops (5 6 7) sit directly above the sum and can read as a top row of the addition (paper puts them beside). Fix: hops below the answer row or beside the drawing at 820; check: --render asserts hops never above / overlapping the drawing in a stacked layout. Lead decides: fix next round, or ship without 820.
- Digit-floor fix (35f9fc8ae) with the lead for deploy.
- 2026-11-20 (resumed, +$50): host fit digit floor + fit reset (lf-algebra fitk2 ported) - deploy head 35f9fc8ae sent, lead deploying after lf-engine; new ws-fit-floor, rows fit-floor / twin-fit-reset. Lesson player card SIGNED with D11 (any part, any order) and D12 (any sheet -> interactive; itemsFor(req) stays a clean public function for My Worksheets) on claude/sweet-newton-c8wrv1-lf-hosts-player. Parked after the deploy.
- NEXT WEEK, first item: lesson player slice 1 (I do, board, add-within-10, part bar jumps) at medium, full critic.
- 2026-11-20: Skip button (every student mode), keyboard end-of-run fix, infinite-Finish count and card/add_wp_20 48 px touch targets are LIVE on master 398bb4902. Lane stopped for the week (lead).
- Next week (lead): (1) DIGIT FLOOR in the screen-cell.js host fit pass - never shrink a drawn twin's digits below the 29 px worksheet floor; wrap first, else one column (with lf-algebra, count-row twin to >= 29 px). (2) Interactive lesson player mock (card first).
- Routed, open: ws-worksheet-reflow FAILS on master (placevalue:expand 2 -> 1 columns at 1024; number_patterns_rule numerals 26.2 -> 22.9 px); not re-pinned; owners asked via the lead; proposed for deploy session 1.

## Hand-over to lf-checks
- r3 m1: ws-phone-card TOUCH-HIT timing flake on untouched cells (sub_100_no_regroup / expand bottom edges, add_facts quiz corner; 2-3 random misses a run). Proposed: re-tap a miss after 2 rAF, report repeats only; backtest = 3 runs on sub_100_no_regroup give the same result.
- r3 info: WS-REFLOW per-slot x tolerance 1.5 px (the r1 F4 gap moves boxes <= 1 px).
- Host reds master also has (lead: ours after the round, now lf-checks'): sub_word_problems first focus on the spare hundreds box (FOCUS x8); placevalue:expand quiz inputs 104x46; placevalue:unit_form worksheet boxes 50x46; add_wp_20 bottom-edge taps (fixed on this branch by r2 F1).
- Touch-target residue to re-check at 820/1024: box_division_hard, time_hour, money, vocab pictures, mult_chart*, long_div_2digit, order_negatives, fact families, arrays (r1 sample at 390).
- Speed-ups: tap3-style one-command master diff; `ws-backtest --help` runs every row (should print usage).

## Owner go

## Open questions
- none (worksheet digit floor ruled by the lead 15:35Z, see Log)

## To do after critic r1
- If the worksheet 40/48/56 raise passes r1 with no layout breakage: pin it as a no-regression ratchet (gate fails when a worksheet digit falls below what it prints after the raise); the contract floor stays 29 px.

## Times
Times: critic r3, start 2026-11-13T20:00Z, end 2026-11-13T21:05Z, profile mq-opus-medium (PASS)
Times: fixer r2, start 2026-11-13T19:15Z, end 2026-11-13T20:30Z, profile mq-opus-medium
Times: critic r2, start 2026-11-13T18:50Z, end 2026-11-13T19:10Z, profile mq-opus-medium (FAIL C1 7)
Times: fixer r1, start 2026-11-13T17:20Z, end 2026-11-13T18:45Z, profile mq-opus-medium
Times: critic r1, start 2026-11-13T15:30Z, end 2026-11-13T17:15Z (paused by the usage limit), profile mq-opus-medium (FAIL C3 5)
Times: (all three runs ended ~15:50Z by the usage limit)
Times: critic r1 hand-off 1, start 2026-11-13T15:34Z, end —, profile mq-opus-medium
Times: builder items 1-3 (stopped, superseded by lf-checks hand-off), start 2026-11-13T15:23Z, end —, profile mq-opus-medium
Times: builder item 4, start 2026-11-13T15:23Z, end —, profile mq-opus-medium

## Log
- 2027-01-01: lesson player slice 3 live (master c4d571187), full deploy list run once, only reds that master already had. Next: slice 4 (Present buttons, every library lesson). When PR 65 is in, drop the record fallback in youdo.js stopRun.
- 2026-12-31: lesson player slice 3 (You do = the practice card lent to the lesson; Exit ticket with one Check, one Lesson exit row). Critic r1 FAIL (8/5.5/6/7.5), r2 FAIL (8.5/7.8/4/8.8: practice dead after leaving from another part; root cause: the reset ran only on the return that moved the card), r3 PASS (8.5/8.2/8.7/8.8). Known, on master too: subtraction crosses part covered by digit boxes; area model gives no words after a wrong Check; a reload mid-run keeps nothing.
- 2026-11-20: Skip: build, narrow critic r1 FAIL (card C1 5: run ended under the intro; total off by one; timer; quiz count; blank = wrong; wrong try hidden), r2 PASS (8/8/8/8, MAP 9). r2 follow-ups: ws-skip waits on state (10 rows 3x PASS), pupil results read Skipped, skip-return re-pointed to 96f23a96c. Lead ruling: MAP still-skipped = incorrect for RIT. End-run bug (3 end modals on Enter) and touch targets fixed as bug fixes with checks (ws-end-run, TOUCH-TARGET tool buttons). Deployed 398bb4902.
- 2026-11-13: critic r3 PASS on 9a880edf1; master a8258e3f3 merged after (conflicts unions, 390 backtest rows, none dropped); deploy head sent with 8 before/after PNGs in design/status/lf-hosts/deploy/.
- 2026-11-13: critic r2 FAIL (C1 7): F1 real taps hit the neighbour box (overflow wrapper clipped the 48 px padding) -> TOUCH-HIT; F2 precritic screen gates at 390 -> ws-screen-widths-plan; F3 CELL-READ by construction; F4 quiz flake; F5 WS-REFLOW growth-only. All fixed with rows.
- 2026-11-13: critic r1 FAIL (worksheet C3 5): F1 worksheet digit raise reflowed passed skills -> raise removed, WS-REFLOW ratchet; F2 conflict markers committed by my merge -> ws-conflict-markers gate (landed via lf-checks); F3 yellow focus ring; F4 1 px overlapping hit areas -> TOUCH-UNIQUE; F5 fixed sleeps.
- 2026-11-13: owner plan: no phone width (820/1024/1280/1366), print sizes M/L; lane folds into lf-checks after this round.
- 2026-11-13: usage limit hit; builders and critic stopped. WIP saved and pushed (g9 9d6ef44a4, twostep 6449153cb). No critic verdict yet; nothing ready to deploy.
- 2026-11-13: lead ruling: worksheet contract floor = 29 px (SP table, TY-10b count rows); card/quiz 40/48/56; hand-off 1's worksheet raise kept + ratcheted if r1 passes. Hand-off 2 cherry-picked (not merged: -r2 under its own critic) on claude/sweet-newton-c8wrv1-lf-hosts-g9 with the G9 fix + ink-size CELL-READ (builder running).
- 2026-11-13: merged lf-checks hand-off 1 (0b862753) into 3c7b548a; backtests.json conflict resolved as a union (313 rows, none dropped). touch-target-sub-wp-390 read FAIL on its pass state once in a 6-row batch, PASS alone: flakiness under critic review.
- 2026-11-13: lane opened by the lead; branch cut from origin/master 77f0aca.

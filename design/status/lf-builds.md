Lane: lf-builds
Title: New skills for the next CCSS BUILD short lessons (chart_120, map_* bar-model stories, comparison_statements, partition_draw)
Session: session_013pHDnMSgfoUzyk67mk3yjW
Branch: claude/sweet-newton-c8wrv1-lf-builds
Owner of files: design/cards/chartwindow/*, the chart_120 band on composing:hundreds_chart_fill (gen-counting.js chart branch, skill-options.js band list, chartwindow.js widths), design/status/lf-builds.md
State: building (chart_120) / parked (word-stories)
Updated: 2026-11-13
Builder profile: mq-opus-medium (first card on the chartwindow template)
Critic rounds: chart_120 r1 FAIL, r2 FAIL, r3 PASS; word-stories r1 FAIL

## Now
- 2026-12-31: LESSON-MIXED fixed and H4 / F1 confirmed, on master-ready branch claude/project-thread-ndudph.
  - F1: hcf lesson seeds 1-40 M / L and c120 14 seeds M / L OK on the merged head.
  - Mixed page: four different windows and one earlier skill on one full page; no answer asked twice (charts to 100 and 120).
  - Build time of a chart lesson 9-49 s -> 1-3 s (chartFits rules out windows that cannot be dealt).
  - Critic r1 FAIL; r2 (independent, fresh seeds 5 / 11 / 4242): charts to 100 and 120, practice and Mixed pages, M / L, 24 of 24 PASS. Report: design/audit/runs/lf-builds/chart120/critic-mixed-r2.md.
  - DONE, short charts (band 20-50 option), critic r1 FAIL, r2 FAIL (Mixed page only), r3 PASS: every page and key at M and L >= 8 (design/audit/runs/lf-builds/chart120/critic-short-r1/r2/r3 files). The chart page works each Step in its own panel; the practice page prints the whole chart once and asks 1 more / 10 more / 10 less off it; the Mixed page keeps partners within the chart and never reprints a teaching chart. Rules PARTNER-RANGE, BAND-REASK, BAND-SOLVE, BAND-FOOT (ws-guided-echo). `gaps` = row / column / pattern on a short chart keeps its older pages: not reviewed. Minor, left: a Mixed chart can share its blanks with the practice page's (3 of 101 packets).
  - Routed: c120 Guided asks 95 / 105 / 115 on every seed and practice re-asks them (LR-5); Guided has no grey first step.
- 2026-11-21 09:10Z: STOPPED (lead: weekly budget nearly used; no new agents, no critic, no LESSON-MIXED this week). HEAD = F1 commits.
  - H4 PASSED critic r8 (9919a4b57).
  - F1 (SKELETON-TWIN row shift, check + dealer) is 150a92181, with its backtest proven in 8d56ea4ad. F1's lesson sweeps were not confirmed before the stop.
  - The H4 deploy head is NOT cut. Next: rerun F1's gates with --no-mixed, then cut deploy from 8d56ea4ad (or from 9919a4b57 + F1) merged with master. 084a1eba0 (LESSON-MIXED check, red by design) is in between: cherry-pick around it or ship it with the fix.
  - LESSON-MIXED fix WIP saved unapplied: design/audit/runs/lf-builds/chart120/lesson-mixed-WIP.patch.
- 2026-11-21: LESSON-MIXED (A11) step 1, the check: ws-guided-echo LESSON-MIXED (lesson rebuilt with mixed:true; Mixed page judged by SHEET-ANSWER-SET / NEAR-TWIN / LESSON-TWIN / ANSWER-REUSE / STEP-COVER / CROSS-GIVEAWAY / BLANK-COUNT / LEAD), default-on in the lesson role (precritic's guided-echo gate runs it; no new gate). FAILS at 4d363e7a4: c120 M/L s4242,1 33 each; hcf M s4242,1 1 LEAD each (0 of 5 Mixed items are hcf). Pass side pending: next, the fix builder.
- 2026-11-21: chart blanks r9 H4 GREEN at f051558d8 (A23). Root cause: r7's layout left only columns 1/10 fresh; and the r8 search ignored STEP-COVER and no layout existed for 28 of 49 Model places. Fix: HCF100_LAYOUT re-searched STEP-COVER-aware with a simulated practice deal (3 grids >= 5, edge <= 1/2, page column <= 4, no skeleton twin) for 21 Model places; the chart page keeps windows (so the Model) on those places (A23, seeded); bands read from the table on every grid's call (r6 bug: grids 2-3 ignored the chosen bands); practice caps with an uncapped retry; quiet throws (0 console errors in buildSheet). Checks 67cf59870 + MODEL-ROWS. Gates: guided-echo lesson M,L seeds 1-40 hcf OK (1100 pages; Model rows 0,2,3,4,5,7), c120 seeds 1,2,3,4,4242,777 OK; --variants hcf 380 / c120 236 OK; print-lint lesson M/L both OK; boot-smoke OK. Backtests c120b-edge-share / -page-col-run / -skeleton-twin new PASS; sheet-reask, grid-blank-floor, lesson-sections, answer-reuse-given PASS. 40-seed worst: seed 5 (15 blanks, 40 % edge, a column in 4 rows; tied). PNGs blanks-r14/ (s1, s2, s4242, s5).
- 2026-11-21 07:21Z: stop raised a further +$50 to $865.37 (lead; owner budget). After H4 deploys: LESSON-MIXED (A11) this week. The '+ mixed' page is LIVE and broken. Check first (lesson checks rerun with mixed:true), then the fix, a backtest, a narrow one-page re-grade, DEPLOY.
- 2026-11-21 06:06Z: UN-PARKED (lead: owner added budget; stop raised +$40 to $815.37; cost $705.44). Do A23 (dealer places the band-100 Model; >= 3 distinct Model rows over 40 seeds), plus the STEP-COVER-aware search and the quiet retry; then backtests, re-grade, DEPLOY. LESSON-MIXED only if money is left.
- 2026-11-20 18:30Z: PARKED (cost $705 of the $775.37 stop; round cap reached on the vertical-run class). Not for deploy; the deployed chart_120 (969306c1e) is unaffected.
  - Critic r7 (critic-blanks-r7.md): H1/H2/H3 closed; p2 and all keys pass.
  - H4 FAILS on hcf band-100 practice p3: an edge-column stripe.
  - The H4 checks EDGE-SHARE, PAGE-COL-RUN and SKELETON-TWIN are landed (67cf59870) and FAIL on 5ae71ee5b. No backtest rows yet (no pass commit).
  - The fix attempt is saved unapplied as design/audit/runs/lf-builds/chart120/r8-h4-WIP.patch. It also carries the N1 quiet-throw change, which is not landed.
  - Proof from the attempt: for 12 Model places (rows 11-40 / 61-90) no 4-window layout meets the 5-blank floor plus edge share <= 1/2. The search must also model STEP-COVER (a column-1 gap needs the square above it printed).
  - LEAD RULING A23 (2026-11-20): YES, the dealer may choose the band-100 Model place so a valid layout exists (off rows 11-40 / 61-90 when that is what makes H4 solvable). EDGE-SHARE is NOT relaxed.
    - Guard: the Model position still varies (>= 3 distinct Model rows over the 40-seed sweep). This is a sweep row.
  - NEXT (next week, in order): a STEP-COVER-aware layout search; land N1; backtests; re-grade p3 (+ p2) at seeds 1/2/4242 plus the worst of a 40-seed sweep; DEPLOY. Then LESSON-MIXED and NEAR-TWIN-smaller (A11).
- 2026-11-20: chart blanks r8 (H4) CHECKS ONLY, fix not landed (cap). ws-guided-echo EDGE-SHARE / PAGE-COL-RUN / SKELETON-TWIN (hcf lesson practice page) FAIL on 5ae71ee5b M: seed 1 (12/19 edge, col 10 in 8 rows, twin 4), seed 2 (11/19, col 10 in 8 rows; skeleton only 3 shared - under the critic's own bar of 4), seed 4242 (13/19, col 1 in 6 / col 10 in 7, twin 5). Fix attempt saved unlanded as chart120/r8-h4-WIP.patch (new HCF100_LAYOUT searched for page edge share <= 50 %, practice caps, quiet throw): probe gave 3 grids of 5 blanks at seeds 1-4,4242 but seed 777 lost grid 3. Root cause found: a Model on rows 11-40 or 61-90 leaves no 4-window layout meeting floor 5 + edge <= 50 % (12 of 49 Model places), and the offline search ignores STEP-COVER (a column-1 gap needs the square above printed), so its capacity overstates. Next: add STEP-COVER to the search, or a lead ruling to place the Model. Backtest rows not added (no passing fix yet).
- 2026-11-20: chart blanks r7 (escalated fix, medium) GREEN at 7e98cf48f. Root cause: the sheet dealt 10 teaching windows and the lesson role picks Guided by step kind (we-do.js pickWeDo), not deal order, so the planned layout was dealt but often not printed; and 5 disjoint 3x5 windows (Model + 4) print 75 squares, leaving >= 5 whole rows - some practice grid always bunched. Fix (gen-counting.js): the 4 teaching windows pinned per Model place (HCF100_LAYOUT, searched offline: overlap only in printed squares, each window's gaps in its own squares), pool held to those 4, practice bands by even row capacity. Gates OK: guided-echo lesson M,L seeds 1,2,3,4,4242,777 hcf (216 pages) and c120 (216); --seeds 4 --variants hcf (380) and c120 (236); print-lint lesson M/L both; boot-smoke. Backtests c120b-sheet-reask, -grid-blank-floor, -lesson-sections, -answer-reuse-given PASS (no row moved). Grids 5-9 blanks; worst seed 2 (5/9/5). Note for critic: pinned windows share printed squares (e.g. s2 Guided 2-26 / 15-39). PNGs blanks-r12/.
- 2026-11-20: chart blanks r6 fix PARTIAL (8b8d6ef74 checks SHEET-REASK / GRID-BLANK-FLOOR / COL-RUN; 24cc60ad9 + 4bf14d937 fix). H1 / H2 / H3 checks OK at hcf M seeds 1/3/4242; backtests c120b-sheet-reask, c120b-grid-blank-floor OK. OPEN: hcf lesson M sweep seeds 1-4,4242,777 FAILS 8 - BLANK-COUNT bunched 3/2/0 on rows-of-ten grids with a row the teaching sheet printed whole (seeds 1,3,4242,777) and LESSON-EMPTY-PAGE at seeds 2 and 4 (no band leaves 5 fresh blanks, the grid deal throws). Root cause: the dealer refuses the planned four-window teaching layout, so teaching windows still cover both halves of some rows. Not ready for critic. PNGs blanks-r11/.
- 2026-11-20: G1 per A13 BUILT (cbf9fa56f WIP slot list = fail state; 698337692 A13 fix; ef388f498 more slots). Band-100 lesson practice rows grids print the teaching gaps as given (chart-giveaway.js a13Given; gen-counting.js barred, not forced); ws-guided-echo CROSS-GIVEAWAY exempts only those packet squares; ANSWER-REUSE already counted real re-asks only. Gates OK: guided-echo lesson M/L seeds 1/4242/777, --seeds 4 --variants (616 pages), print-lint lesson M+L, boot-smoke, code-snapshot. Backtests c120b-lesson-sections, c120b-answer-reuse-given OK. PNGs blanks-r9/. Next: one-page re-grade, then DEPLOY.
- 2026-11-20 15:10Z: UN-PARKED (lead: owner added budget; stop raised +$60 to $775.37; cost $680.73). Order: (1) G1 per A13 + one-page re-grade, then DEPLOY; (2) LESSON-MIXED if money is left. Builders low, critic medium.
- 2026-11-20 15:00Z: PARKED (cost $680 of the $715.37 stop). Not for deploy; the deployed chart_120 (969306c1e) is unaffected.
  - Narrow critic r5 (critic-blanks-r5.md, b5a97830e): r4 F1 and F2 CLOSED. c120 teaching sheet and practice page, the hcf practice page and all keys pass.
  - G1 FAILS: the hcf band-100 teaching sheet at M lost its Independent section (Score /2, 22 % empty), a regression from f5bfb58dc pinning teaching windows to rows 41-70.
  - Check LESSON-SECTIONS is built (4ddf73b62, 239fac994): Guided >= 1, and Independent >= 2 at M only (L never fit one, r4 included). It FAILS on the current js/ for hcf M seeds 1 and 4242; c120 M passes. Backtest row not yet added (it needs a pass commit).
  - The fix attempt, a slot list (Guided 41-65, Independent 46-70 / 61-85), is saved uncommitted as design/audit/runs/lf-builds/chart120/g1-slots-WIP.patch. It passes LESSON-SECTIONS, but ANSWER-REUSE fails on hcf M p3 (seed 1: 7/18; seed 777: 7/17; limit 1/3).
  - Root cause: the three practice rows-of-ten grids cover 90 of the 100 squares, and teaching gaps are forced into them.
  - LEAD RULING NEEDED: (a) practice grids print the teaching gaps, which relaxes the sheet-consistency rule across lesson parts; (b) exempt rows-of-ten practice from ANSWER-REUSE, or loosen the limit; (c) accept 2 teaching windows and lower the Independent minimum.
- NEXT WEEK (lead ruling A11, 2026-11-20):
  1. ITEM 1: the "+ mixed" Mixed practice page (mixed:true) is broken.
     - Evidence: seed 4242; c120 at M and L, hcf at M; p4 (critic-blanks-r5.md; PNGs blanks-r8/*-mixedopt-*).
     - c120 deals 6 identical windows 95-119, each blanking 95/105/115. No step solves 95, and all 18 answers are re-asks.
     - hcf item 3 repeats p3 grid 1's gaps, and 28 of 30 answers are re-asks.
     - New check LESSON-MIXED: the lesson checks (SHEET-ANSWER-SET, NEAR-TWIN, ANSWER-REUSE, STEP-COVER, blank counts) also run with mixed:true on every chart lesson that offers "+ mixed". Owner: lf-builds.
  2. A11 (2): NEAR-TWIN is measured against the SMALLER window. A rows-of-ten grid containing the Guided window with the same gaps is a twin and fails. Tighten the check, make the deal refuse such a grid, add backtest row c120b-near-twin-small.
  3. G1, LEAD RULING A13 (2026-11-20): (a). On band 100 the practice rows-of-ten grids print the teaching sheet's gaps as GIVEN numbers, never as re-asks. ANSWER-REUSE stays at <= 1/3 and counts only real re-asks.
     - A given square looks exactly like every other printed number: no mark, no grey. The key shows it as given.
     - ANSWER-REUSE bookkeeping: printed-as-given is not a re-ask; blank-and-re-asked still counts. Backtest on seeds 1 and 777.
     - Start from design/audit/runs/lf-builds/chart120/g1-slots-WIP.patch. Then the one-page re-grade (hcf lesson M p2 and its key, seeds 1 and 4242), then DEPLOY with the head.
  - Not scored, still open: FOOTER-SEED, numeral baseline, step range wording, Independent 1-25 label ("Review numbers to 30") and window order, crossing asked thinly.
- 2026-11-20: band-100 lesson PAGEFILL + ANSWER-REUSE fixed (teaching windows fixed on rows 41-70; practice third rows grid always the least-reused band, 31-60). echo lesson + variants: hundreds_chart_fill clean; 3 ANSWER-VARIETY on chart_to_120 review/true-false seed 4242 are pre-existing at 6449ae672. print-lint lesson M/L OK, boot OK, backtest c120b-answer-reuse PASS.
- 2026-11-20: chart blanks r4 fix BUILT (lead ruling option 1), commit c29d324f8; cap reached, partly proven.
  - Band 120: both Independent windows review 1-25 in disjoint columns, and lesson deals refuse a repeated answer set or a near-twin. Guided and the practice grids keep the crossing of 100.
  - Band 100: teaching windows on rows 3-7 (r0 2-4). Practice prints rows of ten on the least-touched bands (1-30, 71-100, then one more).
  - Proven:
    - ws-guided-echo, every check, lesson role, M and L, seeds 1/4242/777, both skills: 0 findings except hcf M 777 ANSWER-REUSE 9/25 (run before the final band-choice tweak; not re-run).
    - backtests c120b-sheet-answer-set / -answer-reuse / -near-twin / -practice-fill: OK.
    - print-lint lesson L OK.
    - boot-smoke OK; code-snapshot OK.
  - Open:
    - print-lint lesson M: hcf p3 PAGEFILL at the lint seed (only 2 grids dealt; the third band 3-5 / 4-6 is crowded by the teaching windows; not re-run after the band-choice tweak).
    - Not run: --variants, empty-band, role-hidden.
    - The chartwindow card (§3 amended) is unsigned until the lead re-signs.
- 2026-11-20: chart blanks r4 fix STOPPED after step 1 (budget rule: the redesign is bigger than the ~$30 cap, and band 120 needs a lead ruling). Checks committed 9a065b833, fail on 1ab2801ef as the critic found. Rows added to CHECKS_FROM_CRITICS (pass pending); no backtests.json rows yet (no pass commit).
  - Band 120, proof that F1's "different free columns" cannot exist: the shown example prints cols 0-4 of rows 91-120, so every gap lies in cols 5-9. Every 3 x 5 window on those rows starts at col 1-5 and holds cols 5..s+4 of the free columns, so its gap count f(s) only grows with s. Two windows with 3 gaps each (BLANK-COUNT, lead ruling (a)) and consistent blanking (CROSS-GIVEAWAY) then hold the SAME 3 gaps. This holds for any row spread, and for "fewer windows" too: Guided + 1 Independent still match.
  - Ways through, each needs the lead: (i) Independent windows off rows 91-120 (rows 1-25: both Independent windows in that band, disjoint columns, so the practice grids 91-120 / 61-90 / 31-60 stay as passed; the card's "every band-120 item crosses 100" is relaxed for Independent only); (ii) Independent as ONE rows-of-ten grid of 91-120 (the brief's fallback; its gaps are G = Guided's 3 plus 3-6 more), with practice grids moving to 61-90 / 31-60 / 1-30 - needs teaching-sheet layout work for a full-width grid; (iii) Guided + Independent with N other than 3.
  - Band 100: 4 teaching windows + the anchor example leave about 20-40 untouched squares, so practice cannot deal 5-6 windows at <= 1/3 reuse. It needs a page that mixes 2-3 fresh 3 x 5 windows with a full-width rows-of-ten grid (a layout the kit does not have yet), or a deal that places the teaching windows to leave two free 3-row bands.
- 2026-11-20: chart blanks r4 fix, step 1: SHEET-ANSWER-SET, ANSWER-REUSE, NEAR-TWIN, PRACTICE-FILL in ws-guided-echo (ANSWER-VARIETY now half or more); all fail on 1ab2801ef as the critic found (c120 M seeds 1/4242/777 p2; hcf M 4242 p3 13/15, near-twins, 3 of 6). Log blanks-r6/logs/checks-before-1ab2801ef.log. Next: the lesson deal redesign.
- 2026-11-20 12:56Z: RESUMED (lead: the owner added budget; stop at cost_usd $715.37 = $665.37 + $50). Per the resume plan: checks SHEET-ANSWER-SET / ANSWER-REUSE / NEAR-TWIN / practice fill floor first, then the lesson deal redesign, then one narrow re-grade. Park at the stop.
- 2026-11-20 06:10Z: PARKED at the budget/round stop (lead: "Park at your stop"). Narrow critic r4 FAILED (critic-blanks-r4.md, 982fd7fc4). This was the one round after the round-cap stop.
  - Passed:
    - c120 lesson at L;
    - the new band-120 practice page (three rows-of-ten grids) at M and L;
    - all keys;
    - R2-1 (practice page), R2-2 and the crossing, now closed.
  - F1: on the c120 teaching sheet at M (C2 7), Guided and both Independent windows answer the same set (96/106/116), because the example prints columns 0-4.
  - F2: on the hcf band-100 lesson p3 (C2 6, C3 7), a near-twin of Guided window 1 appears, 13 of 15 answers repeat earlier ones, and the page is about 35 % empty.
  - Both are the R2-1 answer-repetition class again. They need a root-cause design (deal teaching and practice windows from disjoint columns or squares; fill short pages with rows-of-ten), not another patch. The checks to build first:
    - SHEET-ANSWER-SET (no two pupil windows on a lesson sheet share a sorted answer set; variety at half or more);
    - ANSWER-REUSE (at most 1/3 of a practice page's answers asked earlier);
    - NEAR-TWIN (60 % of squares or more shared with the same gaps);
    - a practice-page fill floor.
  - Still open, not scored: FOOTER-SEED (the practice page footer seed differs); n1 numeral baseline; n3 step wording "From 91 to 100" over a window starting at 95; chart order of the 61-90 / 31-60 grids; a one-line Steps strip on the c120 practice page.
  - Gate wiring: ws-chart-offer added to ws-precritic (for chart skills in scope).
  - NOT for deploy. The deployed chart_120 (969306c1e) is unaffected. Resume: build the 4 checks (FAIL on 1ab2801ef), redesign the lesson deal, then a narrow re-grade of the c120 teaching sheet at M (seeds 1, 4242, 777) and the hcf band-100 lesson (seeds 1, 4242).
  - Cost about $665 of the $776 stop.
- 2026-11-20 r4 fix (medium, round-cap rebuild): checks first - ws-guided-echo LESSON-TWIN, ANSWER-VARIETY, CROSSING-IN-PLAY, STEP-COVER (20 findings on 09c4c80fe, c120 lesson M/L seeds 1 and 4242). Fix = the ruled fallback (lead 2026-11-20, rows grid first): the band-120 lesson practice page prints three rows of ten - 91-120 (the crossing) then 61-90 and 31-60, 3 grids a page at M and L, dealt against the windows the packet prints (chart-giveaway chartPageGrid; an internal form, not the pupil's grid value - role-hidden OK). Lesson deals on every band are step-safe (no gap whose only printed neighbour is on its right) and twin-free (chartLesson), so no "Look right" step was needed. gaps="row" hidden on chart_to_120 with a help note (ruling (b), ws-chart-offer). Gates: guided-echo both skills --seeds 4 --variants OK (616 pages), lesson 1/4242/777 OK, role-hidden OK, options-verify (and --render c120) OK, print-lint lesson M/L OK, empty-band lesson 1 (the same L p2 cell 3 as 09c4c80fe), boot-smoke OK, code-snapshot OK. Backtests c120b-lesson-twin / -answer-variety / -crossing-in-play / -step-cover / -gaps-row-hidden PASS. PNGs chart120/blanks-r4/. Open: the practice page prints no Steps strip now; ws-chart-offer not on precritic's path. Next: narrow critic r4, lesson packet only.
- 2026-11-20 04:50Z: narrow critic r2 FAILED (critic-blanks-r2.md, d440b6fe3). The c120 lesson packet scores 6 on C2 at M and L; every other page and host scores 8 or more. B1, B2 and B4 are closed.
  - R2-1: practice windows copy earlier pupil items, and one answer column fills most windows (the no-giveaway rule plus the example's 5 columns).
  - R2-2: no step solves a blank left-edge column.
  - The round cap is reached. Root cause known; machine checks first (LESSON-TWIN, ANSWER-VARIETY, crossing-in-play, STEP-COVER), then the lead's pre-ruled fallback (2026-11-14: the rows grid if N=3 fails the critic), then one lesson-only re-run. Cost $657 of $776.
- 2026-11-20 r3 fix (Opus medium, rebuild after precritic regressions; commits 728f0c81f, 417177a60 + rows): chart_to_120 empty-band 16 -> 4 and hcf 20 -> 5 (all 9 left are master's own: lesson L p2, pre-skill-check); print-lint lesson M/L GRID-EVEN 2 -> 0 on both skills; options-verify --render chart_to_120 4 -> 2 (gaps="column" fixed; gaps="row" OPEN - band 120's six windows hold at most 3 consistent row runs under the never-give-away ruling, master passes only because it printed give-aways; needs a lead ruling: pin, hide row on band 120, or a narrower run). Fixes: chartwindow guidedTight (Guided rows at their measure), k2 chartSteps two-line steps (Scripted Model across), grid.js centerLast (a short last row of chart windows centred on the lattice, css additive), gen-counting same-rows five-column pattern on band 30 and runs dealt against the sheet. guided-echo (CROSS-GIVEAWAY) OK, role-hidden OK, boot-smoke OK, code-snapshot OK, providers-unit / options-verify OK on both. Backtests c120b-lesson-grid-even, c120b-lesson-side-band, c120b-guided-tight, c120b-model-steps-across, hcf-band30-pattern all PASS (logs logs/blanks/r3fix-*).
- 2026-11-20 01:30Z: gate runner r2 done. Content-audit OK on both skills; lesson baseline OK (2588 identical vs master). Precritic now runs 65 gates (35 at the deploy head) and FAILS: c120 9, hcf 6 (empty-band, role-cover, sibling-compare, screen-support-eq, worksheet-reflow, ...). screen-support-eq is a tool mismatch (the script prints N/A, precritic reads only OK/FAIL); worksheet-reflow fails on placevalue:expand (not ours). Merged master 65c28ccdf with ws-merge-master (03a646117). Running precritic on a master worktree vs the branch for both skills (r3-master-pc-*.log vs r3-pc-*.log) to split new findings from master's. Cost $641 of the $776 stop.
- 2026-11-19: chart blanks fix r2 (medium). B2 closed: the teaching sheet works the chart page's example (dealt first, SHOWN; print-sheet `_cwForceFirst`, pickExample pinned). Band-120 LESSON: lead ruling (a) N=3 SHIPPED (not the rows grid - a rows grid is one window, 1 item a page): pupil windows on the teaching sheet and practice page leave empty only the column either side of the example's five (`_cwEdge`, chart-giveaway `chartEdge`), so the practice page holds 5 windows at every seed (M and L). Packet CROSS-GIVEAWAY 0 on both skills, M/L, seeds 1-4, 4242, 777. Backtests c120b-* (FAIL 335e6cc2b -> OK f3cca806d) + ledger rows. Known weakness for the critic: band-120 practice answers repeat (one column a window: 4 windows share 94/104/114). PNGs chart120/blanks-r2/. Next: narrow critic r2.
- 2026-11-19 22:20Z: new week; chart blanks resumed from 4b55744ee (fix builder, medium). Then narrow critic r2, then the queue.
- 2026-11-14 22:15Z: WRAPPED UP for the week (owner). A short un-park was stopped. HEAD has the master 4df29a5b2 merge (f72ed8763) plus one WIP commit (B2 example registration + band-120 lesson N=3), UNTESTED. The builder's last note: band-120 lesson practice now deals 3 blanks but only 1–2 windows, because the example's 5 columns plus the teaching-sheet windows leave no more consistent squares, so ruling (a) alone may not fill the page; the rows-grid fallback may be needed. Next: run the packet CROSS-GIVEAWAY, then the backtest rows, gates, and narrow critic r2.
- 2026-11-14 21:05Z: chart blanks change (tiles default 5, Guided 3, overlap giveaway) PARKED at 9cb0b5ba6 on -lf-builds. NOT for deploy; the deploy branch 969306c1e (passed chart_120) is unaffected. Narrow critic r1 FAILED (critic-blanks.md, 50c756432).
  - Fixed after the critic: B3 (band-120 cap 6; OPTION-ITEMS, BLANK-COUNT min(N, cap)), B4 (GUIDED-TRY-COUNT), B1 empty page 3 (runs keyed by lesson part; LESSON-EMPTY-PAGE), the help text, helpShort visible on tablet.
  - OPEN, B2 (giveaway class again; round-cap root cause): the teaching sheet's worked example (pickExample, sheet/lesson-pages/chart.js:29) is picked after its pool is dealt and is not registered as shown, so the packet-wide CROSS-GIVEAWAY has 51 findings. Next fix: pick an example holding no gap of the pool's other windows, and register the teaching sheet's examples before the practice pages are dealt.
  - LEAD RULING 2026-11-14 (a): band-120 lesson practice pages use N=3, with the cap note visible; the rows grid is the fallback only if (a) fails the critic. B2 fix approved as described. Parked until the reset.
  - (was) RULING NEEDED: on band-120 lesson packets the practice page holds only 2 windows. The example covers 5 of the 10 columns, so at most 3 distinct consistent windows exist in the packet. Options: a lower N on band-120 lesson pages, or the rows grid.
  - Not done: the backtests.json and CHECKS_FROM_CRITICS rows for OPTION-ITEMS / BLANK-COUNT-cap / GUIDED-TRY-COUNT / LESSON-EMPTY-PAGE (FAIL on 335e6cc2b to prove), guided-echo --seeds 4 --variants, the lane backtests, and the lesson baseline. Then narrow critic r2 (the last under the round cap).
- POST-RESET priority 1 (lead 2026-11-14): chart_to_120 overlap giveaway (critic r3 n1 made a defect). Extend CROSS-GIVEAWAY to any value missing in one window and printed in another on a sheet (print + screen) → fix the deal (spread windows apart, or blank shared values consistently) → narrow critic. Repro: master 448bc5e74, independent M, seed 18144. Ledger row added.
- 2026-11-14: chart_120 PASSED (critic r3, chart120/critic-r3.md). Deploy branch for the lead's train: claude/sweet-newton-c8wrv1-lf-builds-deploy @ 62adcaa29 (merged master 369173bc2). redesign-passed: hundreds_chart_fill, chart_to_120.
- word-stories: PARKED at 16b5d8ccd (resume notes below).
- STOPPED at the budget stop (cost_usd ≈ $595 / $609.70). The lane folds into lf-algebra.

## chart_120 (done 2026-11-14) — open notes
- Next: one low/medium fixer for N1–N3 with backtests (FAIL 03c811eed → PASS), precritic on both skills, then critic r3 (narrow: N1–N3 + the screen hosts at 1366/820), then the deploy branch with PNGs.
- Routed reds (lf-engine / lf-roles / lf-checks) are listed in chart120/precritic-diff.md.

## Resume notes — word-stories (parked 2026-11-14)
- State: r3 at 16b5d8ccd. The last full precritic (ff819443c) showed 16 FAIL. Table: design/audit/runs/lf-builds/stories/precritic-diff.md "Fix round 3". Critic r1 report: critic-r1.md. Under round cap 2, critic r2 is the last round.
- Lead rulings 2026-11-14:
  (a) sections L PAGEFILL p6/p7 is routed to lf-engine (placeSections in roles/practice.js lays 4-item sub-sections as one-row grids over two pages).
  (b) SCREEN-DIGIT governs answer and working numerals only; numerals in story text follow the TEXT-SIZE text floor. TO DO: scope the check, with a backtest showing a 2-digit story-text number no longer hits while an answer numeral still does.
  (c) Preset forms 4/5 at 5 a page at L: accepted if measured fit (L may hold fewer than M). TO DO: pin it as ruled, with the measurement.
  (d) The Prerequisite Check / guided-band class goes to lf-roles' queue.
- TO DO at resume: merge current master, and re-pin empty-band against current master (not 76bc11c61). Fix the hosts' independent/test M band (2→3) and the host Model spreading to 2 pages. Re-run the full precritic --strict on the 7 skills, then ws-backtest (eb-guided pass state against master's new measure), lesson baseline (the 24 EA-PAD pages are intended), then critic r2 (M/L, 1366/1280/1024/820).
- Open minors with no check: F10 (model page fill, engine), F13, F14, F15 (see critic-r1.md).

## Budget
- Week from 2026-11-19: stop at cost_usd $776.22 (baseline $626.22 + $150, lead correction). Finish chart blanks, then stop.
- Week from 2026-11-13: allocation $200 above the session cost_usd baseline $369.70 (stop new agents at $569.70; lead, design/status/usage-week-2026-11-13.md).

## Open questions
- Lead: confirm the order above and the hand-off of patterns_notice / growing_shape_patterns / multi_step_four_ops to the algebra lane.

## Times
Times: critic word-stories r1, start 2026-11-13T06:40Z, end 2026-11-13T07:50Z, profile mq-opus-medium
Times: fix word-stories empty-band r3, start 2026-11-13T04:45Z, end 2026-11-13T05:50Z, profile mq-opus-low
Times: fix word-stories r2, start 2026-11-13T00:58Z, end 2026-11-13T04:05Z (one restart), profile mq-opus-medium
Times: builder word-stories, start 2026-11-12T23:15Z, end 2026-11-13T00:50Z (killed by restart), profile mq-opus-medium
Times: builder chart_120, start 2026-11-12T23:12Z, end 2026-11-13T00:50Z (killed by restart), profile mq-opus-low
Times: builder cards partition / times-as-many / word-stories (parallel), start 2026-11-12T22:20Z, end 2026-11-12T22:35Z, profile mq-opus-medium
Times: builder chartwindow card, start 2026-11-12T22:05Z, end 2026-11-12T22:12Z, profile mq-opus-medium

## Log
- 2026-11-13: word-stories critic r1 FAIL (F1 critical, new); findings → checks rows in CHECKS_FROM_CRITICS.md; paused at budget.
- 2026-11-13: word-stories fix r2 brought precritic to master level; a critic is blocked on a Reason It engine defect and on owner rulings.
- 2026-11-13: paused at budget (precritic red on both builds); two container restarts lost the final gate runs.
- 2026-11-12: owner approved all four cards as recommended; lead signed them (9f2d3ea5); cap raised to $80.
- 2026-11-12: four cards drafted and sent to the lead; lead confirmed the order and the algebra hand-off.
- 2026-11-12: lane started from master d34311d; scope check sent to the lead.

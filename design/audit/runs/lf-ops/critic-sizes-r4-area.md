# Narrow re-check r4: area_model_4by1 FAIL (one new defect), area_model_2by2 PASS, area_model_3by2 PASS

Independent critic. Graded on /tmp/s/g2 (aM, aL) and /tmp/s/scr2. Verdict uses the RUBRIC pass bar: lesson, mixed practice, test (quiz page), three screen hosts.
Independent and more-practice pages, reason-it, stretch and option-value variants were not in this render set and were not re-graded.

## Scores (C1 C2 C3 C4)
| Inside the bar | 4by1 M | 4by1 L | 2by2 M | 2by2 L | 3by2 M | 3by2 L |
|---|---|---|---|---|---|---|
| lesson | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| mixed-practice | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| test | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |

| Screen | 4by1 | 2by2 | 3by2 |
|---|---|---|---|
| worksheet 820 / 1024 / 1280 | 8 8 **7** 8 | 8 8 8 8 | 8 8 8 8 |
| quiz-820 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |

Other card and quiz widths: nothing below 8 on those opened (4by1 card-820, card-1366, quiz-1024, quiz-1280; 3by2 card-1024, quiz-1280; card-820 of 2by2 and 3by2). The rest were only measured for edge-label gaps, not opened.

## Earlier findings inside the bar
- F1 vocabulary: FIXED. Drawn model, one shaded part, shaded row, boxed product. One right answer each.
- F2 4by1 chart: FIXED. One picture per step, no equation cut after "=", part icons match the step.
- F3 blank lesson pages: FIXED. Largest blank share is now 26 % (4by1 M p3), limit 30 %.
- F9 4by1 mixed practice M: FIXED. 3 items, 3 % blank.
- F14 worksheet boxes against grid lines: FIXED. About 5-6 px of white all round.
- F15 4by1 quiz-820: FIXED. Model ends 15 px inside the cell. The fix caused N1.

## New finding
**N1 4by1 worksheet, 820 / 1024 / 1280, all six items. C3 7.** The side factor (3, 4, 5) now has 1-2 px of white before the grid line; the previous render had 7-8 px, and 2by2 / 3by2 were not changed.
Clearest on items 4 and 5 (the "4"). It reads as "4|". The cell has about 46 px free on the right at 1280 and more at 820, so nothing is gained here.
Cause: the SCREEN-BOX-GAP rule in js/modules/sheet/cells/area-model.js (about line 230) gives a four-part model 1 mm of side space on every screen host; only the narrow large-digit hosts need it.
Fix: on the worksheet host keep at least 6 px (the old side width); leave card and quiz as they are (4-5 px at 48-56 px digits).
Check: side label to grid line at least 4 px on every host.

## Sampled outside the pass bar
- F4, F5, F6, F7, F8: FIXED on the guided, opener, scripted-model and true-false pages opened.
- F10: 4by1 M and 3by2 L FIXED (12 px gap; pupil and key frame lines match). 2by2 L: C3 7, OPEN, SHARED: a third of the work space is empty under the adding rows and the answer box sits alone at the bottom of an empty right column.
- 3by2 M opener-p1: C3 7, SHARED: step circles 3 and 4 touch the rule under the Steps band. Fix: 2 mm bottom padding.
SHARED is judged from the page engine and the earlier report, not from the live site.

## Nits, not scored down
2by2 "Remember" line mentions hundreds. 3by2 row icons show a 2 x 2 grid. 2by2 lesson practice has x 11 twice in the first four. L 4by1 guided-p1 frame corner stops 2 px short. Scripted-model key says "Name". Chip cut off at 1024.

## Arithmetic and keys
65 products from the opened pages recomputed by script: 0 wrong. Partial products read by eye: none wrong. Frame lines of every pupil page and its key in the set match by script.

## How pages were read
Every lesson page (M and L) with its key at full size, side by side. Three of the six test pages at 83 %. Cards and some quizzes on contact sheets. Blank shares measured by script.

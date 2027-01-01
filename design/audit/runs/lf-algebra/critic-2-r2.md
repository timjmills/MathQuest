# lf-algebra critic 2, round 2: narrow re-check

181 pages graded against `tests/audit-runs/golden-diff/lf-algebra-r1-c2/grade-sheet.jsonl`; fix `b384a4895..241486ce2`.
Lines are in `critic-2-r2.jsonl`. Pupil and key were read side by side. No code was changed and no browser gate was run.

| Skill | Verdict | Lowest C1 / C2 / C3 / C4 | Pages below 8 |
|---|---|---|---|
| multiplication:mult_three_missing_factor (82) | **FAIL** | 8 / 8 / 7 / 9 | Stretch L, Lesson M page 2, Opener M (pupil + key: 6) |
| fractions:mixed_numbers_intro (99) | **FAIL** | 8 / 8 / 6 / 7 | Guided L page 1, Lesson M page 2 (pupil + key: 4) |

Every key answer read is correct. Both sampled pages (mixed number: Pre-skill check L, "name" practice card) pass, so no widening:
the 6 pages of `grade-sheet-rest.jsonl` were not graded.

**ROUND CAP: clipped** (MN1, Guided L page 1, failed in round 1 and again now).

## Old defects: three factors

| Defect | Result |
|---|---|
| MT1, MT11 bracket round the blank | FIXED: round the known pair on every page and screen; no bracket when the blank is in the middle |
| MT2 Scripted Model wastes the page | FIXED: four stacked rows, about 73 % (M) and 85 % (L) of the body |
| MT3 Stretch off the ladder, narrow table | FIXED: three numbers making 48, missing factor kept, full-width table; the 4 listed ways are all there are |
| MT4 band 30 repeats three sets | FIXED: 10 different sets |
| MT5 two unlabelled boxes | NOT FIXED (small, scored 8) |
| MT6 wider box; MT8 title | FIXED |
| MT9 white under the grid | unchanged, accepted at the ceiling |

## Old defects: mixed number

| Defect | Result |
|---|---|
| MN1 Guided L page 1 cut at the foot | **NOT FIXED**: still no bottom border and no line between the Model and the first item. The "Read the mixed number" frame (MN1b) is back: FIXED |
| MN2 Opener, MN3 Lesson page 1 without bars | FIXED: bars drawn, steps say count the full bars and look at the last bar; Lesson labels now 10.5 pt |
| MN4 repeated Warm-up | FIXED: 1/2 and 1/3 |
| MN5 "Fix it" answer already printed | FIXED: wholes box + fraction boxes |
| MN6 True or False? / Reason It answer line | FIXED: boxes, full-size digits |
| MN7 Stretch wrong key (H1), MN7b-d table | FIXED: 13 quarters split in two gives 6 ways, all 6 listed, none twice; two equal 52 mm columns, the same on the key |
| MN8 "ones" card, CHECK off the window | FIXED: CHECK ends about 820 px down |
| MN9 bars change place | FIXED for the side (bars always left); the left edge still differs between rows (small) |
| MN11 fraction digits larger on screen | NOT FIXED (small, 8 or above) |
| MN17 mostly 1/2 with 5 wholes | FIXED; but the "up to 5" page prints no 5 (small) |
| MN18 12 equations against 8 on the card | NOT FIXED (small, 8) |

## New defects

1. **MT-N1, C3 7, Stretch L, pupil and key.** The header "Check: product" wraps to two lines at 12 pt and the tail of the p touches
   the header rule. M is clear. Fix: taller header row at L, or a shorter label (`roles/stretch.js`, `mtOpen` in `providers/multiplication.js`).
2. **MT-N2 / MN-N2, C3 7, band headings at size M.** Letter tails stand on the rule under the band, 0 px clear at 150 dpi: Lesson M page 2
   (three factors: Rule, Warm-up, Guided Practice; mixed number: Warm-up) and three-factor Opener M (Guided, Independent Practice).
   **This is the shared kit, and it was the same in round 1, where it was not scored.** It is scored now because RUBRIC says cramped type is always
   scored, and by the same measure as MT-N1. Other M bands have only 1-2 px and stay at 8. Any skill whose heading has a p, y or g can show it.

Small (8 or above): Error analysis check boxes move about 3 mm between rows (three factors); the online worksheet's focused box has square corners;
filled boxes sit about 1 mm off their pupil place on the Error analysis, True or False? and Reason It keys (mixed number); the Stretch tables have exactly
as many empty rows as ways left; the Lesson page 1 rule box touches the line above it.

## Bar questions (RUBRIC 6.1)

| Question | Three factors | Mixed number |
|---|---|---|
| 1 Representation | Yes, bracket on the known pair | Yes, bars on every teaching page |
| 2 Live parts | Yes | Yes |
| 3 One answer place | Two unlabelled boxes, always in the same place | Yes |
| 4 Type and stroke | Sizes yes; headings touch the rule at M, Stretch header at L | Sizes yes; Warm-up heading touches the rule at M |
| 5 Paper = screen | Yes | Mostly; fraction digit size differs |
| 6 Title | Yes, says "three numbers" | Yes |
| 7 Own renders | Yes | Yes |

## Rule 00, list 1: automatic checks that would have caught each finding

- MN1: every grid frame has a bottom rule within 1 mm of its last cell, and a rule between stacked cells; run on Guided L with a bar model.
- MT-N1, N2: in every band and table header, letter ink is at least 2 px (0.35 mm) above the rule, at M and L. The pixel test takes seconds on renders that already exist.
- MN17b: an "up to N" option page deals N at least once.
- Key facsimile: answer boxes on the key are within 0.3 mm of the pupil page.

## Rule 00, list 2: speed-ups this round revealed

- Montages with pupil left and key right, built once for all pages, made the reading quick.
- Run the frame and clearance pixel checks on the renders before a critic is called: they find every page that failed here.
- A round 1 defect should be re-rendered at the size it failed on before hand-over; MN1 shows at a glance.

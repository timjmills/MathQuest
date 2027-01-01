# lf-algebra critic 2, round 3: narrow re-check

118 pages graded against `tests/audit-runs/golden-diff/lf-algebra-r1-c2/grade-sheet.jsonl`; fix `0bef867a4`, then master merged (`077775fd2`).
Lines are in `critic-2-r3.jsonl`. Pupil and key were read side by side. No code was changed, no browser gate was run, nothing was committed.

| Skill | Verdict | Lowest C1 / C2 / C3 / C4 | Pages below 8 |
|---|---|---|---|
| multiplication:mult_three_missing_factor (40) | **FAIL** | 8 / 8 / 6 / 9 | Guided M, pupil + key (2) |
| fractions:mixed_numbers_intro (78) | **PASS** | 8 / 8 / 8 / 9 | none |

Every key answer read is correct. All sampled pages pass, so nothing was widened (`grade-sheet-rest.jsonl` was not graded).
No ROUND CAP line: all of round 2's failing defects are fixed, and the one new failure is a class that did not fail in round 2.

## Old defects that failed in round 2

| Defect | Result |
|---|---|
| MT-N1 Stretch L header on the rule | FIXED: "Product" on one line; "Missing factor" on one line, about 2 mm from the cell sides |
| MT-N2 M band headings, 0 px clear | FIXED: Opener M 3 and 2 px; Lesson M page 2 Vocabulary 6, Rule 3, Warm-up 1, Independent 4 |
| MN1, MN1c Guided L page 1 without foot rule or row line | FIXED: foot rule full width at y 1486-1488 of 1754, line between Model and first item |
| MN-N2 Lesson M page 2 Warm-up band, 0 px clear | FIXED: 1 px clear (Rule 4, Vocabulary 6) |

The two Warm-up bands have only 1 px (0.17 mm). They pass by the measure round 2 used (0 px = 7, 1-2 px = 8) and by the lane's own HEAD-CLEAR limit,
but nothing is left to spare.

## New defect that fails

**MT-N5, C3 6 (H13), three factors, Guided M, pupil and key.** Model cell (row 1, left): 93 of 292 px are empty under the working line,
15.7 of 49.4 mm, **31.8 %** (32 % of the inside of the cell). The limit is 30 %.
- The row is sized to the neighbour with the grey hint line. That cell also has 17 % empty under its hint, so the row is taller than either cell needs.
- L is just inside the limit: 98 of 341 px, 28.7 %.
- In the stored earlier picture (bracket still round the blank, so from before round 2's fixes) the row was 272 px and the band 26.8 % (L 22.6 %).
  The row has grown about 3.4 mm since. I do not have the round 2 picture, so I cannot say which change did it or whether round 2 missed it.
- Likely place, not proven: `js/modules/sheet/roles/guided.js`, the `add` for the hinted first row; master's merge changed it (`hintTabMm`, `inkRow(0)` tab room).
- Fix: take about 4 mm off that row at M, and the same share at L.
- CL-4d does not excuse it (one-line cells only), and the twin-row ruling of 2026-12-31 is about stacked rows.

## Small (8 or above)

- MN-N4, new: on the mixed-number Guided keys the grey "Read the mixed number" line keeps its blanks empty.
- MN26 rule box on the line above it: FIXED, it stands mid-band.
- MT13: the Pre-skill check is now two clean sections, but still checks no missing-factor fact.
- Unchanged: MT5 unlabelled boxes; MT15 working line always names the pair; MT14 / MN25 table rows equal the ways left; MT-N3 check boxes shift 3 mm;
  MN9 left edge of the bars; MN11 fraction digit size on screen; MN17b "up to 5" page has no 5; MN18 12 equations; MN-N3 key boxes about 1 mm off;
  MN20 long instruction; MN21 split can be copied from the printed number; orange key ink and purple icons (whole kit).
- V1 (one whole repeated): the wholes vary on every page listed.
- Vertical facts on the Warm-up and Pre-skill check have 37-40 % free under the answer line. That is the writing room for the answer, so it is not counted as H13.

## Bar questions (RUBRIC 6.1)

| Question | Three factors | Mixed number |
|---|---|---|
| 1 Representation | Yes, bracket on the known pair | Yes, bars on every teaching page |
| 2 Live parts | Yes | Yes |
| 3 One answer place | Two unlabelled boxes, always in the same place | Yes |
| 4 Type and stroke | Yes; Warm-up heading at M only 1 px clear | Yes; same |
| 5 Paper = screen | Yes | Mostly; fraction digit size differs |
| 6 Title | Yes | Yes |
| 7 Own renders | Yes | Yes |

## Rule 00, list 1: automatic checks that would have caught each finding

- MT-N5: ws-empty-band EB-BAND should fail this cell. Find out why it did not (not run on Guided M after the merge, another seed, or pinned) and run it on the merged tree.
- 1 px bands: raise HEAD-CLEAR to 2 px, as round 2 asked.
- MN-N4: no empty grey blank is left on a key page.
- MN17b: an "up to N" page deals N at least once.

## Rule 00, list 2: speed-ups this round revealed

- A pixel scan that cuts each page along its ruled lines and measures the empty band of every cell takes seconds for all pages and found MT-N5 alone. Run it on the critic's own renders before the critic.
- Render after the master merge, then run the lane checks again: shared row heights can move in a merge.
- Keep the last round's pictures. The stored ones are older, so "did this change?" could not be answered.

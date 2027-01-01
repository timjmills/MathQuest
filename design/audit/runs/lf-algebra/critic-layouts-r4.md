# Critic, lane lf-algebra, spacing of the Independent layouts and the mixed number example, round 4 (narrow re-check)

**Verdict: FAIL on the rule "8 or more on every page", because of two sections of other skills on the four-skill sheet.**
**Every page or section that this change touched scores 8 or more: the three changes themselves pass.**
The two failing sections (`algebra:tape_diagram`, `area_perimeter:perimeter_intro`) were not changed here. They were on the sheets of
earlier rounds too, which did not score them.

Read: all 26 pictures in `/tmp/lay9` at full size, compared with `/tmp/lay`, `/tmp/lay3`, `/tmp/lay4`, `/tmp/lay7`. No browser job run, no code changed.
Measures are pixels of the 1032 px page (4.91 px = 1 mm). White at the foot = last frame line to the footer ink, as a share of grid top to footer ink.

| Pages (pupil, key) | Problems | Foot white, before / now | C1 | C2 | C3 | C4 | Verdict |
|---|---|---|---|---|---|---|---|
| `mult_three_missing_factor-M-single-sections-p1`, `-p2` | 6 + example | 26 / 20 % | 8 | 8 | 8 | 9 | PASS |
| `mult_three_missing_factor-L-single-sections-p1`, `-p2` | 6 + example | 13 / 13 % (identical) | 8 | 8 | 8 | 9 | PASS |
| `mult_three_missing_factor-M-foursk-sections-p1`, `-p4` | 2 + 4, two examples | not seen before / 13 % | 8 | 8 | 8 | 8 | PASS |
| `mult_three_missing_factor-M-foursk-sections-p2`, `-p5` (stories) | 4 | - / 6 % | 8 | **7** | 8 | 8 | **FAIL**, LY7, other skill |
| `mult_three_missing_factor-M-foursk-sections-p3`, `-p6` (perimeter) | 4 + example | - / 3 % | 8 | 8 | **6** | 8 | **FAIL**, LY8, H13, other skill |
| `mult_three_two_ways-M-single-off-p1`, `-p2` | 4 | 20 / 17 % | 9 | 8 | 8 | 9 | PASS |
| `mult_three_two_ways-M-single-off-pages3-p1`, `-p4` | 4 | 20 / 17 % | 9 | 8 | 8 | 9 | PASS |
| `mult_three_two_ways-M-single-off-pages3-p2`, `-p5` | 4 | 24 / 21 % | 9 | 8 | 8 | 9 | PASS |
| `mult_three_two_ways-M-single-off-pages3-p3`, `-p6` | 4 | 24 / 21 % | 9 | 8 | 8 | 9 | PASS |
| `mult_three_two_ways-M-single-sections-p1`, `-p2` | 3 + example | 17 / 15 % | 9 | 8 | 8 | 9 | PASS |
| `mixed_numbers_intro-M-single-sections-p1`, `-p2` | 2 + example | 5 / 5 % | 8 | 8 | 8 | 8 | PASS |
| `name_mixed_from_model-M-single-sections-p1`, `-p2` | 2 + example | 5 / 5 % | 8 | 8 | 8 | 8 | PASS |
| `write_mixed_from_parts-M-single-sections-p1`, `-p2` | 2 + example | not compared / 5 % | 8 | 8 | 8 | 8 | PASS |

Each score is for both pages of the pair. One hard cap applies: H13 on the perimeter pages.

## Maths, worked out (every key answer is right)

- Missing factor: 80 ÷ 40 = 2, 20 ÷ 4 = 5, 90 ÷ 10 = 9, 40 ÷ 10 = 4, 70 ÷ 10 = 7, 30 ÷ 10 = 3; second boxes 40, 4, 10, 10, 10, 10.
  Examples 2 × 6 × 5 = 60 and 2 × 5 × 3 = 30.
- Both ways, first box / second box = product: 1) 10 / 40 = 80. 2) 10 / 25 = 50. 3) 10 / 4 = 20. 4) 18 / 10 = 90. 5) 8 / 10 = 40. 6) 35 / 10 = 70.
  7) 6 / 10 = 30. 8) 30 / 10 = 60. 9) 15 / 30 = 90. 10) 12 / 20 = 60. 11) 20 / 16 = 80. 12) 20 / 25 = 100. Example 6 / 10 = 30.
- Mixed numbers: example 1 full bar and 3 of 4 parts = 1 3/4, in all three skills. Problems 2 1/2 and 3 1/4.
- Other sections: 9, 13, 14, 8 (example 4); 116, 46, 120, 160; perimeters 21, 22, 12, 19 (example 16).
- Score totals 6, 14 (2+4+4+4), 4, 12, 3 and 2 are right. Each key has the geometry of its pupil page within 2 px.

## The questions asked

- **Does a problem still read as one? Yes.**
  - Both ways: 28 to 34 px between the lines of a way, 72 px with a rule between the ways, about twice as much. Before: 25 to 30 and 66.
  - Missing factor at M: 63 px between the two lines (50 before), 73 px from the second line to the next problem, with a frame line between. The two
    lines are the only things in the cell and stay a pair. This is about the most it can take (LN13).
- **White in the cells of our skills: under the limit.** Missing factor at M: 28 % between the lines, 26 % under them (limit 30 %). Both ways: 7 % under the last line.
- **White at the foot.**
  - Missing factor "fills the page" is generous: 232 px (47 mm) stay empty. 6 problems is the ceiling of WDS 12.1, so I accept it, as round 1 did at 25 %.
  - Pages 2 and 3 of the longer both ways sheet keep 253 px (52 mm). A third row (482 px) cannot fit. ws-print-lint counts from the top of the footer box, not its ink;
    I estimate about 19.6 % there, just under its 20 % limit. Run it to be sure.
- **Mixed number example.** MX9 is closed: 3 shaded, 1 white, wholes 1, top number 3. MX1a is closed: "wholes" is 55 px wide in the example and in the problems.
- **Worse than before:** nothing that costs a point. LN12 and LN13 are the small price of the white.

## Blocking defects, both in other skills and not from this change

- **LY7, C2 (-3), major, class VISUAL, blocks the page.** `mult_three_missing_factor-M-foursk-sections-p2`, `-p5`, problems 7 to 10, `algebra:tape_diagram`.
  The two parts of the bar do not stand end to end: the second wraps to a line below. The "total" bracket (423 px) is then exactly as long as one part alone: "?" in 7, 8 and 10,
  and 96 in 9. The picture says 158 = ?, not 158 = 42 + ?. The bracket also has no left end, only a right one (17 px). Apart from the number tabs the grid is pixel-identical to `/tmp/lay3` page 2 (round 2).
  Fix: both parts on one line under the bracket, sharing its width, with both ends drawn.
  Check: in a part-whole bar all parts have the same top, their widths add up to the bracket's width within 2 px, and the bracket has two ends.
- **LY8, C3 (cap 6), critical, class SPACE, H13, blocks the page.** `mult_three_missing_factor-M-foursk-sections-p3`, `-p6`, `area_perimeter:perimeter_intro`.
  Under the answer box, problem 11 leaves 115 of 379 px (30.3 %) and problem 14 leaves 116 of 378 px (30.7 %); the limit is 30 %. It is just over, but the rule says measure.
  Cause seen: triangles are about 100 px tall in rows sized for the square (158 px). Apart from the number tabs, problems 11 to 14 are pixel-identical to `/tmp/lay4` page 3 (round 3).
  Fix: taller triangles or shorter rows, clear of the limit. Check: ws-empty-band EB-BAND on this four-skill sheet with `--margin 2`, not only on the single-skill page.

## Remaining nits, none blocks

- **LN12, C3, new.** Both ways at M without examples: the two ways of one problem stand 72 px apart, but the last line of a problem and the first line of the one below only 57 px (32 + 25).
  The frame line and number tab keep them apart. Check: white under a cell's last line plus the next cell's top pad is at least the gap between the ways.
- **LN13, C3, new.** Missing factor at M: the gap between the lines (63 px) is larger than the white under them (57 px). Check: gap inside a problem not larger than the white under it.
- **LN14, C2, older.** `mult_three_two_ways-M-single-off-pages3-p3`, problem 12: boxes and lines are 97 px wide, 69 px in all other problems, which hints at a three-digit product.
  Check: one slot width per page.
- **LN8 (known), C2.** The missing factor example has its box in the middle and no brackets; of the six problems only number 6 looks so. Check: the example's form is that of at least a third of the problems.
- **LN2 (known), C2.** The first box is 10 in problems 1 to 3 of both ways. Check: count distinct first-box answers on a page.
- **MX10 (open), C1.** Steps: lines inside a step are 20 to 24 px apart, steps 20 to 26 px, so only the circles show where a step starts. Check: smallest gap between steps larger than the largest inside one.
- **MX11 (open), C3.** 150 to 180 px white under the steps, right of the drawing. The drawing fills the height beside it, so it is not H13. Check: white under the steps at most half the Model height.
- **MX6, MX7 (open), C2 and C4.** Bars under the diagram in the example, left of it in the problems; black and grey answers in one picture. Checks as in the mixed round 2 report.
- **LN6 (known, shared), C4.** The two footer lines at the left of the four-skill pages touch. Check: footer line boxes must not overlap.

## Not rendered, so not passed here

L pages of both ways and of the mixed numbers, both ways and mixed numbers on a four-skill sheet after this change, our skill second or last on a sheet, other seeds.

## What would turn this into a PASS

Fix LY7 and LY8, or have the lead rule that other skills' sections are filed on those skills and do not hold up this lane. Nothing in the three changes needs more work.

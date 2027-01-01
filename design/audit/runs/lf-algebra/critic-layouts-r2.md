# Critic, lane lf-algebra, optional Independent layouts, round 2 (narrow re-check of LY4 and LY5)

**Verdict: FAIL.** The single-skill pages pass. The four-skill sheets fail C2 on one new defect (LY6).

Read: all 28 pictures in `/tmp/lay3` (commit 4b1c6eab5); 8 are byte-identical `side` / `sections` twins, so the twin was opened once.
The old pictures in `/tmp/lay` were used to compare. No browser gate run, no code changed. The code change was read only after scoring questions
came up (why "beside" prints a band). Measures are pixels of the 1032 px wide page (4.9 px = 1 mm).
White at the foot = last frame line to the first footer line, as a share of the body (title rule to footer), as in round 1.

| Pages (pupil and key) | Problems of our skill, r1 to r2 | Foot white, r1 to r2 | C1 | C2 | C3 | C4 | Verdict |
|---|---|---|---|---|---|---|---|
| `mult_three_two_ways-M-single-sections-p1`, `-p2` (= `M-single-side`) | 2 to 3 | 34 % to 17 % | 9 | 8 | 8 | 9 | **PASS** |
| `mult_three_two_ways-L-single-sections-p1`, `-p2` | 2 to 3 | 30 % to 10 % | 9 | 8 | 9 | 9 | **PASS** |
| `mult_three_two_ways-M-foursk-sections-p1`, `-p4` (first section) | 2 to **1** | 34 % to 11 % | 9 | **7** | 8 | 8 | **FAIL** |
| `mult_three_two_ways-L-foursk-sections-p1`, `-p4` (= `L-foursk-side`) | 2 to **1** | 30 % to 9 % | 9 | **7** | 8 | 8 | **FAIL** |
| `mult_three_missing_factor-M-single-side-p1`, `-p2` | 5 to 6 | 25 % | 8 | 8 | 8 | 9 | **PASS** |
| `mult_three_missing_factor-L-single-side-p1`, `-p2` | 6, unchanged | 12 % | 8 | 8 | 8 | 9 | **PASS** |

## Maths, worked out

- Two ways: 1) 10 × 8 = 80, 2 × 40 = 80. 2) 10 × 5 = 50, 2 × 25 = 50. 3) 10 × 2 = 20, 5 × 4 = 20. Examples: 6 × 5 = 3 × 10 = 30; 4 × 5 = 2 × 10 = 20. All right.
- Missing factor: 2 (40), 5 (4), 9 (10), 4 (10), 7 (10), 3 (10). Example 2 × 6 × 5 = 60. All right.
- Other sections of the four-skill sheets: 9, 13, 14, 8; 116, 46, 120, 160; 21, 22, 12, 19 (L: 21, 22). All right.
- Every key page has the geometry of its pupil page. No example uses the numbers of a problem on its page.

## Old findings

- **LY4, single-skill pages: closed.** Three problems a page. A fourth row needs 226 px (M) or 248 px (L); 201 px and 125 px are left.
  White under the drawing in a cell is 13 to 15 %.
- **LY4, four-skill sheets: the white is gone, but the fix halved the practice.** See LY6.
- **LY5: closed.** "Beside" now prints one example in a band, so nothing repeats. M is byte-identical to the `sections` page passed in
  round 1, L to its own round 1 page. The code adds a note telling the teacher why (not seen on screen here).

## Defect that fails a page

- **LY6, C2, BLOCKS.** `mult_three_two_ways-M-foursk-sections-p1`, `-p4`; `-L-foursk-sections-p1`, `-p4` (and the L `side` twins).
  Our skill gets **one** problem: one row, 225 px (M) or 236 px (L), under an example of 282 px or 287 px. The example is bigger than the practice.
  Round 1 had two problems. The other skills get 4, 4, 4 (M) and 4, 4, 2 (L). One problem straight after a model is copying the model, not
  practice, and the pupil sees the property in one case only. The sheet did not gain: 12 to 13 answers at M, 11 and 11 at L, 3 pages both times.
  - Cause, from the pictures: a row used to hold two problems and now holds one; the section still gets one row.
  - Fix: at least two rows for this section, three where the page allows. Three rows end at 1178 px (M) and 1254 px (L), as on the single
    page. Then Add and two (M) or three (L) stories go on page 2, as they did in round 1. By measure that is still 3 pages; not rendered.
  - No written rule sets a minimum per section (PAGE_TYPES, WDS and PEDAGOGY searched), so this is my judgement against RUBRIC C2, not a cap.
  - Check: fail a practice section that prints a Model and fewer than 2 problems while another section of the sheet has 4 or more;
    and fail a layout change that lowers a skill's problem count on a pinned four-skill request.

## Nits, no page below 8

- **LN9, C2.** Two ways: the example takes three panels (way 1, way 2 half done, way 2 done); the problems take two. The two ways of the example
  are therefore not one beside the other as in the problem. The steps are numbered, so it can be followed. Check: none simple.
- **LN2 (known), C2.** The first box is 10 in all three problems (pair 2 and 5). The second ways differ (40, 25, 4). Check: count distinct first-box answers.
- **LN8 (known), C2.** Missing factor: the example has the box in the middle and no brackets; only item 6 has that form. The line under
  each problem names the pair to multiply, so the method carries over. Check: example form equals the form of at least half the problems.
- **LN10, C3.** `mult_three_missing_factor-M-single-side`: 25 % (306 px) white at the foot, at the CL-2c limit. 6 is the ceiling of WDS 12.1. Accepted in round 1.
- **LN6 (known), C4.** Four-skill footer, left: the two lines touch. Shared footer, not caused here; it is why C4 is 8. Check: footer line boxes must not overlap.
- **LN1, LN4 (known).** No label on the boxes; signs heavier than digits.

## The side-by-side drawing itself

Good. One number tab per problem and a thin rule that stops short of the cell lines, so the two halves read as one problem and not as two cells.
The three lines of both ways stand level; `=` signs are in one column in each half; the tab is clear of the drawing (86 px M, 46 px L).
Digits have the same size as before; boxes are 69 × 41 px (14 × 8 mm) at M and 83 × 50 px (17 × 10 mm) at L. Title and instruction are right.

## Outside this re-check

- Page 3 at L is 30 % empty, as before. Not worse. Pages 2 and 5 are full with four stories; none is worse.
- Not rendered: the same layout when the teacher picks 2 columns. The code then keeps the ways stacked, so LY4 may still show there.

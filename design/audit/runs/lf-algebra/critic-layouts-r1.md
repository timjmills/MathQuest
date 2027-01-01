# Critic, lane lf-algebra, optional Independent layouts, round 1

Graded from the 76 pictures in `/tmp/lay`: the 38 pages that hold our three skills (19 pupil, 19 key). No browser gate run, no code changed.
White at the foot = last frame line to the first footer line, as a share of the body (title rule to footer). White in a cell = from the last ink down.

| Skill | Layout | Verdict | C1 | C2 | C3 | C4 | Caps |
|---|---|---|---|---|---|---|---|
| `multiply_three_numbers` | four skills, example beside, L | **PASS** | 9 | 8 | 8 | 9 | none |
| `multiply_three_numbers` | four skills, no examples, 2 pages, M | **FAIL** | 8 | 8 | 5 | 9 | H13, H5 |
| `mult_three_two_ways` | one skill, examples in blocks, M | **FAIL** | 9 | 8 | 7 | 9 | none |
| `mult_three_two_ways` | one skill, examples in blocks, L | **FAIL** | 9 | 8 | 7 | 9 | none |
| `mult_three_two_ways` | four skills, examples in blocks, M and L | **FAIL** | 9 | 8 | 7 | 9 | none |
| `mult_three_two_ways` | four skills, example beside, L (same picture as in blocks) | **FAIL** | 9 | 8 | 7 | 9 | none |
| `mult_three_two_ways` | one skill, no examples, 3 pages, M | **PASS** | 9 | 8 | 8 | 9 | none |
| `mult_three_two_ways` | four skills, no examples, 2 pages, M | **FAIL** | 9 | 8 | 5 | 9 | H5 |
| `mult_three_missing_factor` | one skill, example beside, M | **FAIL** | 8 | 7 | 8 | 9 | none |
| `mult_three_missing_factor` | one skill, example beside, L (prints as in blocks) | **PASS** | 8 | 8 | 8 | 9 | none |
| `mult_three_missing_factor` | one skill, examples in blocks, M and L | **PASS** | 8 | 8 | 8 | 9 | none |
| `mult_three_missing_factor` | four skills, no examples, 2 pages, M | **FAIL** | 8 | 8 | 5 | 9 | H13, H5 |

All three skills fail at least one layout. Every key answer of our items is right, and every key matches its pupil page.

## Defects that fail a page (pupil and key)

- **LY1, C3, H13 and H5.** `multiply_three_numbers-M-foursk-off-pages2-p1`, `-p7`; `mult_three_missing_factor-M-foursk-off-pages2-p1`, `-p7`.
  The one row of cells is stretched to 1130 px (230 mm). 78 % and 87 % of the cell is empty. Items 3 and 4 fit on this page but go to page 2.
- **LY2, C3, H5.** The same two sheets, `-p2`, `-p8`. 53 % and 60 % of the body is empty. The next Add row (221 px) fits but starts page 3.
- **LY3, C3, H5.** `mult_three_two_ways-M-foursk-off-pages2-p1`, `-p6`. 58 % (692 px) is empty. Items 3 and 4 need 460 px and fit, but start page 2.
- **LY4, C3.** `mult_three_two_ways-M-single-sections-p1`, `-p2`; `-M-foursk-sections-p1`, `-p4` (34 % empty); `-L-single-sections-p1`, `-p2`;
  `-L-foursk-sections-p1`, `-p4`; `-L-foursk-side-p1`, `-p4` (30 % empty). Two problems a page; without examples the skill holds four.
  The next row needs 460 px (M) or 499 px (L) and 358 to 418 px are free, so this is the height of the drawing, not the planner.
  CL-2c excuses 25 % for a layout the teacher chose. Fix: one column, the two ways beside each other in the cell, so 3 problems fit.
- **LY5, C2.** `mult_three_missing_factor-M-single-side-p1`, `-p2`. Two examples repeat down five rows (three times and twice). Both have the box in the
  middle and no brackets; all five problems have the box first or last, with a bracket. Fix: five different examples in the form of the problem beside them.

LY1, LY2 and LY3 look like one fault of the mixed-sheet page planner: it breaks after one row of the first skill. The other skills' pages of these
sheets show it too (`-p4` of the first two sheets is 52 % empty). It is not caused by our drawings. I did not trace it in the code.

## Judged and accepted

- `mult_three_missing_factor-M-single-sections`: 25 % (305 px) empty and a row of 195 px would fit, but 6 is the ceiling of WDS 12.1. It is at the limit.
- `mult_three_two_ways-M-single-off-pages3`: 20, 23 and 23 % empty; a third row does not fit.
- `mult_three_two_ways-M-foursk-off-pages2-p2`, `-p7`: 20 % empty.
- "Beside" prints a band above the problems for `mult_three_missing_factor` L and both skills' L four-skill sheets. The code gives the teacher a note.
- In-cell white on the accepted pages is 27 % at most (limit 30 %). Example bands: the thin Say strip is not a problem cell.

## Does our section make the four-skill sheet worse?

- Two ways, with examples: yes. It leaves 30 to 34 % of page 1 empty, because the next example and its row do not fit under it. Three numbers does not (12 %).
- No examples, 2 pages asked: the sheets print 5 (two ways) and 6 pages (the other two). The lead should check whether "2 pages" is meant per skill.

## Small defects, no page below 8

LN5 two ways item 12 has wider boxes, a hint at 100 (`-M-single-off-pages3-p3`, `-p6`). LN6 the four-skill footer's two lines touch.
LN7 step 4 of the three-numbers example repeats the Say line. LN8 the missing-factor example has the middle box; only item 6 has it. LN1, LN2, LN4 as in earlier rounds.

## Bar questions (RUBRIC 6.1)

Representation, live parts, answer place, type and title: as passed in round 4, the drawing is the same. Paper = screen: not in this review. Own renders: yes.

## Rule 00: checks that would have caught these

1. Run ws-empty-band on `pages: 2` four-skill requests (LY1).
2. Fail a page that is not the last when its foot is taller than the next row (LY2, LY3).
3. Foot white over 25 % on examples-in-blocks pages (LY4).
4. No example twice on a Beside page, and each example's box in the same place as its problem's (LY5).

Speed-up: `side` and `sections` were byte-identical on 8 pairs of pictures; send one of each.

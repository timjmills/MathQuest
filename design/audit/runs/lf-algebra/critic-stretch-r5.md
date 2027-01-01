# Critic, Stretch page of the three mixed-number skills, round 5

Graded from the 48 pictures (3 skills, M and L, 4 seeds, pupil and key), all opened. White was measured in the pixels. No gate was run, no code changed.
In the `.jsonl`, `render` is the first 8 characters of the picture's SHA-1: no grade sheet came with these pictures. The page id ends in the seed.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages at 8 or more | Caps |
|---|---|---|---|---|---|---|---|
| `fractions:mixed_numbers_intro` | **FAIL** | 7 | 8 | 8 | 8 | 2 of 16 | none |
| `fractions:write_mixed_from_parts` | **FAIL** | 7 | 8 | 8 | 8 | 2 of 16 | none |
| `fractions:name_mixed_from_model` | **FAIL** | 7 | 8 | 8 | 8 | 2 of 16 | none |

For one size and seed the three skills print the same page, pixel for pixel, but for the footer. So each finding holds for all three, and one fix clears all.

## The failing defect

- **ST1, C1 7 (major).** "How do you check one of your ways?" over one or two blank write lines asks for a written explanation, with no frame and no word bank.
  `PEDAGOGY_STANDARD.md` section 9 says pupils "do not write explanations"; P-TH-1 allows a box, a circle, a number or a sentence frame; P-TH-19: "There is no
  'explain' line." A grade 3 pupil learning English meets the hardest writing of the page here. The line was added to fill white space.
  Pages: all M pages (`*-M-s3`, `*-M-s11`, `*-M-s4242`, `*-M-s86631`) and `*-L-s3`, `*-L-s11`, `*-L-s4242`, pupil and key: 42 of 48.
  `*-L-s86631` has no such line and passes.
  Fix (`providers/fractions.js`, `mnOpen`): number slots, for example "Check one way: __ + __ = 3 1/4". It also gives back the check P-TH-18 asks for.

## Small defects (no page below 8 for these)

- **ST2, C2 (minor), the 21 keys with the line.** "I add the wholes. Then I add the parts.": both columns are headed "part", so "parts" has two meanings. It also leaves
  out 4 quarters = 1 whole, needed for 2 3/4 + 2/4, 2 2/4 + 3/4, 1 3/4 + 1 2/4 (s3, s4242) and 1 3/4 + 3/4 (s11).
- **ST3, C2 (minor), all 48.** Empty rows equal the ways left, which gives away "I found them all" (carried over). No check column (P-TH-18). Nothing says that a swapped
  pair is the same way, or that the grey example counts in "I found __ answers".
- **ST4, C3 (minor), all 48.** Blank block right of the table, 39 % of the cell width; height in the table below. It is not a full band, so H13 does not apply.
- **ST5, C4 (nit), all 48.** The closing lines sit low beside that block.
- **ST6, C1 (nit), `*-L-s86631`.** Four short sentences before the table.

## Measured

| Page | White above / below the work | Blank block beside the table, height |
|---|---|---|
| M s3, s4242 | 6 % / 6 % | 39 % |
| M s11 | 10 % / 10 % | 31 % |
| M s86631 | 2 % / 3 % | 46 % |
| L s3, s4242 | 2 % / 2 % | 48 % |
| L s11 | 3 % / 3 % | 39 % |
| L s86631 | 4 % / 4 % | 57 % |

Nothing overflows, overlaps or is cut. At L with six rows the last write line is about 22 px from the frame, clear of it.

## Keys: all 24 right

- 3 1/4 (s3, s4242): 6 ways, 6 listed, count 6, "I found them all". 2 2/4 (s11): 5, 5, 5, all. 3 3/4 (s86631): 7, 7, 7, all.
- Every row adds to the number; no way is listed twice, swapped pairs included. The bars show the number each time.

## Bar questions (RUBRIC 6.1)

1. Representation: the number's bars, right. 2. Live parts: yes. 3. One answer place: the table is clear; the write line is a second, unframed one (ST1).
4. Type and stroke: large Andika, stacked fractions. 5. Paper = screen: not in this set. 6. Title: the fixed "Stretch". 7. Own renders: yes.

## For the lead

`providers/multiplication.js` puts the same kind of question on its Stretch pages, and those passed round 4. P-TH-19 reads the same for them. I did not grade them.

## Rule 00

- Checks: no Stretch task has a free write line; `open()` keys use the column words with one meaning.
- Speed: the three skills print one page, so one skill's pictures plus a pixel comparison would do (16 instead of 48).

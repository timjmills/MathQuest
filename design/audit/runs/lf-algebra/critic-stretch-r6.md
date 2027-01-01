# Critic, Stretch page of the mixed-number and three-number skills, round 6

Graded from the 64 pictures (4 skills, M and L, 4 seeds, pupil and key), all opened. White was measured in the pixels; every key was checked
against a full list of the ways. No gate was run, no code changed. In the `.jsonl`, `render` is the first 8 characters of the picture's SHA-1.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages at 8 or more | Caps |
|---|---|---|---|---|---|---|---|
| `fractions:mixed_numbers_intro` (and its two presets, which print the same page) | **FAIL** | 8 | 7 | 8 | 9 | 13 of 16 | none |
| `multiplication:multiply_three_numbers` | **PASS** | 8 | 8 | 8 | 9 | 16 of 16 | none |
| `multiplication:mult_three_two_ways` | **PASS** | 8 | 8 | 8 | 9 | 16 of 16 | none |
| `multiplication:mult_three_missing_factor` | **PASS** | 8 | 8 | 8 | 9 | 16 of 16 | none |

I took it from the brief that the presets print the same page; no picture of them was in the set.

## Defects of round 5

| Defect | Result |
|---|---|
| ST1 written "How do you check" line | **FIXED.** No write line on any page; number columns and number frames instead. |
| ST2 "parts" with two meanings in the key's sentence | **FIXED.** The sentence is gone. |
| ST3 rows give the answer away, no check column, swaps, grey row counts | **NOT FIXED, better.** Check column added. Still open: swaps (SX2), rows equal ways (T1; not at L s3, s4242, s86631), and nothing says the grey row counts. |
| ST4 blank block beside the table | **FIXED.** The table fills the width. A small block is left beside the closing lines (nit). |
| ST5 closing lines low beside that block | **FIXED.** They stand under the table. |
| ST6 four sentences before the table | **FIXED** on the mixed page (two lines, three sentences). |

## The failing defect

- **SX1, C2 7 (major).** Pages: `mixed_numbers_intro-L-s3-key.png`, `-L-s4242-key.png`, `-L-s86631-key.png`. The key does not list all the ways.
  3 1/4 has 6 ways, 5 are listed: 1 3/4 + 1 2/4 is missing. 3 3/4 has 7, 5 are listed: 2 2/4 + 1 1/4 and 2 1/4 + 1 2/4 are missing. The key ticks
  "There are more" and does not say which. A teacher who marks a right answer does not find it on the key. `PEDAGOGY_STANDARD.md` P-TH-17: "The answer key
  lists all of them"; `PAGE_TYPES.md` PT-KEY-7 says the same. It is new: in round 5 these L keys listed 6 and 7 ways.
  No cap H1: every line that is printed is true and every slot is filled.
  Fix: print the ways left over on the key ("Also: 1 3/4 + 1 2/4"), or give L its rows back. The matching pupil pages have 4 empty rows for 5 or 6 ways left (nit).

## Small defects (no page below 8 for these)

- **SX2, C1 (minor), all 16 mixed pages.** Nothing says a swapped pair is the same way; the three multiplication skills say "A new order is not a new way."
- **T1, C2 (minor), all 48 multiplication pages, all M mixed pages and `mixed_numbers_intro-L-s11-*`.** Rows equal the ways left (carried over).
- **SX3, C1 (minor), all 48 multiplication pages.** 4, 5 and 6 short sentences in the box (three numbers, two ways, missing factor); P-TH-20 allows 2.
  All are plain and at most 9 words, and the grey row shows the task, so it stays at 8.
- **SX4, C1 (minor), all 16 `mult_three_missing_factor-*`.** "Pick two other numbers to make 48": three numbers make 48, not two, and the key uses 2 again.
- **SX5, C2 (nit), keys s3, s11, s86631 of `multiply_three_numbers` and `mult_three_two_ways`, M and L.** The first frame leaves a times-15 step.
- **SX6, C4 (nit), all 16 mixed pages.** Header "part" in lower case beside "Add to check".
- **SX7, C2 (nit), all 16 `mult_three_missing_factor-*`.** The check frames print the product, so they can be copied.
- **SX8, ST4, C3 (nits).** White, see the table. **SX9, C4 (nit), all 48.** Signs heavier than digits (N4, carried).

## Measured

| Page | White above / below the work, % of cell height | White right of the closing block, % of cell width |
|---|---|---|
| mixed M | 2.8 / 3.6 to 3.8 | 67 (over 19 % of the height) |
| mixed L | 1.8 / 2.6 | 63 (over 20 % of the height) |
| three numbers M / L | 1.9 / 12.5 and 1.8 / 6.8 | 31 / 21 |
| two ways M / L | 1.9 / 9.6 and 1.8 / 3.5 | 31 / 21 |
| missing factor M / L | 1.9 / 12.5 and 1.8 / 6.8 | 36 / 27 |

No empty band reaches 30 % of a cell's height; the block beside the mixed closing lines is not a full-height band, so H13 does not apply. Nothing overflows,
overlaps or is cut. The tightest header is "Missing factor" at L: about 13 px clear on each side.

## Keys

- Every row is right, no way is listed twice (swaps included), every count and every ticked box is true, every frame is right.
- Mixed: M lists 6 of 6 (3 1/4), 5 of 5 (2 2/4), 7 of 7 (3 3/4). L lists 5 of 6, 5 of 5, 5 of 7 (SX1). The bars show the number on every page.
- Multiplication, no 1s: 48, 60, 80 and 90 have 4 ways each; all 4 are listed on all 24 keys. First pair, last pair, "They make" and Product are right.

## Bar questions (RUBRIC 6.1)

1. Representation: bars for the mixed number; the bracketed product for three numbers. 2. Live parts: yes. 3. Answer places: clear; the frames under the
multiplication tables are a second, labelled task. 4. Type and stroke: large Andika, stacked fractions. 5. Paper = screen: not in this set.
6. Title: the fixed "Stretch". 7. Own renders: yes, except the two mixed presets. Grade 3: numbers and words fit; the times-15 and times-20 ways are the stretch.

## Rule 00

- Checks: ways on a Stretch key = `total` when it is 12 or less, at M and at L; a table where order does not matter says so; prompt box at most 2 sentences.
- Speed: seeds 3 and 11 print the same multiplication pages, and 3 and 4242 the same mixed page: pick seeds with different numbers.

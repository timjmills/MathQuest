# Critic, Stretch page of the mixed-number and missing-factor skills, round 7 (narrow re-check)

Graded from the 36 pictures in `/tmp/sv` (sizes M and L, seeds 3, 11 and 86631, pupil and key), all opened. White was measured in the pixels;
every key was read off and checked by script against a full list of the ways. No gate was run, no code changed. In the `.jsonl`, `render` is
the first 8 characters of the picture's SHA-1. "opt" is the option "denominators to 8".

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages at 8 or more | Caps |
|---|---|---|---|---|---|---|---|
| `fractions:mixed_numbers_intro` (default) | **PASS** | 8 | 8 | 8 | 9 | 12 of 12 | none |
| `fractions:mixed_numbers_intro` (opt) | **PASS** | 8 | 8 | 8 | 9 | 12 of 12 | none |
| `multiplication:mult_three_missing_factor` | **PASS** | 8 | 8 | 8 | 9 | 12 of 12 | none |

That the two presets print the same page is taken from the brief; no picture of them was in the set.

## Defects of round 6

| Defect | Result |
|---|---|
| SX1 L keys did not list all the ways (the failing defect) | **FIXED.** `mixed_numbers_intro-L-s3-key.png` adds 1 3/4 + 1 2/4; `-L-s86631-key.png` adds 2 2/4 + 1 1/4 and 2 1/4 + 1 2/4. The opt keys do the same. Seed 4242 was not in this set. |
| SX2 mixed pages did not say a swap is the same way | **FIXED.** "A new order is not a new way." is on all 24. |
| ST3 left over from round 5 | Swaps **FIXED** (SX2). **NOT FIXED** (nit): nothing says the grey row counts. All 24 mixed pages. |
| T1 empty rows equal the ways left | **NOT FIXED** (minor). Pages below. |
| SX3 more than 2 sentences in the box | **NOT FIXED** (minor). Missing factor 6; mixed now 3 (nit). |
| SX4 "Pick two other numbers to make 48" | **FIXED.** "Pick two other numbers. Find the missing factor that makes 48." is true and plain. A nit is left: "other" can be read as "do not use 2 again", and the key uses 2 again. |
| SX5 times-15 step in the first frame | **Not in this set** (it was on the two other multiplication skills). |
| SX6 "part" in lower case | **FIXED.** "Part". |
| SX7 check frames print the product | **NOT FIXED** (nit). |
| SX8, ST4 white | **NOT FIXED** (nits), measured below. |
| SX9 signs heavier than digits | **NOT FIXED** (nit). |

## Defects now (none takes a page below 8)

- **T1, C2 (minor).** A full table gives away "I found them all". Pages: the 6 `mixed_numbers_intro-M-*`, the 2 `mixed_numbers_intro-L-s11-*`,
  the 2 `mixed_numbers_intro-opt-M-s11-*`, all 12 `mult_three_missing_factor-*`. Fix: one spare row where P-TH-18 (3 to 6) allows it.
- **SX3, C1 (minor on all 12 `mult_three_missing_factor-*`, nit on the 24 mixed pages).** Six and three short sentences; P-TH-20 allows 2.
  None is over 9 words, and the grey row shows the task, so C1 stays at 8. Fix: drop the first line of the missing-factor box.
- **SY1, C3 (nit, new).** The numbers after "Also:" sit about 5 px (1 mm) above the word. Pages: keys `mixed_numbers_intro-L-s3`, `-L-s86631`,
  `-opt-L-s3`, `-opt-L-s11`, `-opt-L-s86631`, `-opt-M-s3`, `-opt-M-s86631`. On `-opt-L-s3`, `-opt-L-s86631` and `-opt-M-s86631` the second
  line starts under the word instead of under the first way.
- **SY2, C4 (nit), all 24 mixed pages.** The fraction in the box hangs low: about 12 px (2 mm) at M and 16 to 20 px at L above the next sentence.
- **ST3, SX4, SX7, SX8, ST4, SX9 (nits)** as in the table above.

## Measured

| Page | White above / below the work, % of cell height | White right of the closing block, % of cell width |
|---|---|---|
| mixed M | 2.7 / 3.4 to 3.6 | 66; keys with "Also:" 11 |
| mixed L | 1.6 / 2.5 | 62; keys with "Also:" 10 to 34 |
| missing factor M / L | 1.8 / 12.3 and 1.6 / 6.7 | 35 / 26 |

- The mixed closing lines take 11 to 14 % of the cell height, so the block beside them is not a full-height band and H13 does not apply.
- "Also:" starts 37 px (6.5 mm) under the table and ends at least 100 px inside the cell. Ways stand 32 px apart, against about 12 px inside a
  way, so they read as separate; its two lines are 13 to 15 px apart. Nothing overflows, overlaps or is cut.
- Tightest places: "Missing factor" header at L, 12 to 14 px clear each side; the long prompt line at L, about 60 px clear on the right.

## Keys

| Number | Ways | Listed at M (table + Also) | Listed at L (table + Also) |
|---|---|---|---|
| 2 2/4 (s11) | 5 | 5 | 5 |
| 3 1/4 (s3) | 6 | 6 | 5 + 1 |
| 3 3/4 (s86631) | 7 | 7 | 5 + 2 |
| 2 3/5 (opt s11) | 6 | 6 | 5 + 1 |
| 3 2/6 (opt s3) | 10 | 7 + 3 | 5 + 5 |
| 3 5/6 (opt s86631) | 11 | 7 + 4 | 5 + 6 |
| 48 (s3, s11) and 90 (s86631), three numbers, no 1s | 4 each | 4 | 4 |

Every row adds or multiplies to its number; no way is listed twice, swaps included; every count is the number of filled rows (grey row
included); "There are more" is ticked exactly when "Also:" has ways and "I found them all" exactly when it has none; the bars show the number.

## Bar questions (RUBRIC 6.1)

1. Representation: bars for the mixed number; "They make" then the missing factor for three numbers. 2. Live parts: yes. 3. Answer places: clear.
4. Type and stroke: large Andika, stacked fractions. 5. Paper = screen: not in this set. 6. Title: the fixed "Stretch".
7. Own renders: yes, except the two presets. Grade 3: most ways are plain; crossing a whole (1 5/6 + 1 3/6) and the times-15 way are the
stretch, and the bars and the grey row support them. No seed of the option drew eighths; 11 ways is the most seen.

## Rule 00

- Checks: ways in the table plus "Also:" = every way, at M and L, for every option value; ticked box agrees with "Also:"; prompt box at most 2 sentences.
- Speed: seeds 3 and 11 print the same missing-factor page; pick seeds with different numbers, and one that draws eighths.

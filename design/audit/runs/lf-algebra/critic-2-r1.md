# lf-algebra, critic 2, round 1 (full review)

Read from the finished renders in `design/audit/golden/lf-algebra-r1-c2/renders/` (187 pages, all viewed). No browser gate was run for this review. Line scores: `critic-2-r1.jsonl`.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages under 8 |
|---|---|---|---|---|---|---|
| `multiplication:mult_three_missing_factor` | **FAIL** | 8 | 7 | 5 | 8 | 64 of 82 |
| `fractions:mixed_numbers_intro` | **FAIL** | 6 | 3 | 6 | 6 | 29 of 105 |

## multiplication:mult_three_missing_factor

Every key answer read is correct.

1. **MT1, C2 7, most pages and screens.** The bracket is drawn round the blank, e.g. `5 × (2 × □) = 80`, while the helper line multiplies across it (`5 × 2 = □`). The signed card puts the bracket round the known pair. In `gen-operations.js` `_genMultiplyThree` the bracket side is drawn without looking at the blank's place. Fix: blank first, bracket the last two; blank last, bracket the first two; blank in the middle, no bracket.
2. **MT2, C3 5 (M, H5) and 6 (L), Scripted Model.** The four states are laid 2 x 2 and use about 45 % (M) and 56 % (L) of the page body. The card says four stacked rows; EB-PAGE wants 70 %.
3. **MT3, C2 7 and C3 7, Stretch M and L.** It asks for four numbers multiplying to 240 / 360, with no missing factor, past the band of 100 (`mtOpen` in `providers/multiplication.js`). The table is about 60 % of the cell width, with 35 % / 31 % blank beside it.
4. **MT4, C2 7, band 30 print page.** Ten items come from three factor sets; four cells all equal 20.

Small points (8, no fail): the two boxes in a cell have no labels (MT5); at "any pair" item 7 has a wider box (MT6); the title does not say "three numbers" (MT8).

## fractions:mixed_numbers_intro

Every key answer read is correct except Stretch M.

1. **MN7, C2 3 (H1), Stretch M: wrong key.** For 1 2/4 the key lists "4 quarters and 2 quarters", which is the printed example "1 and 2 quarters" again, then counts 4 answers and ticks "I found them all". There are 3 ways in quarters. If other names did count, 5 quarters + 1 quarter would be missing, so the tick is wrong either way. Cause: `open()` in `providers/fractions.js`, the `w === 1` loop starts at `a = d`.
2. **MN7b-d, Stretch M and L, C1 6, C3 7, C4 7 (L).** The second column is 28 / 29.5 mm wide for answers such as "2 and 3 quarters". At L that column is 47 mm on the key, so the key is not the same page as the pupil's. About 45 % of the width beside the table is blank.
3. **MN1, C3 6 and C4 6, Guided L page 1.** The content is cut at the foot: no bottom border, no line between the Model and the first item, and the "Read the mixed number" frame that M prints is missing.
4. **MN2, C2 7, Opener M and L; MN3, C2 7, Lesson page 1 M and L.** The teaching drawing has no bar model and the steps do not mention bars, so the pupil only copies the two parts. The card routine is "Count the whole bars... Look at the last bar". The code comment on the opener says its steps teach the bars; the rendered steps do not. Labels on Lesson page 1 are also small, about 8.6 pt.
5. **MN4, C2 7, Lesson page 2 M.** Both Warm-up items are the same picture, 1/2.
6. **MN5, C2 7, Error analysis M and L.** The "Fix it" answer is the mixed number already printed at the top of the cell. It should be the wholes box and the fraction box.
7. **MN6, C1 7, True or False? and Reason It, M and L.** "The answer is ____." asks for a whole plus a stacked fraction on a plain 20-25 mm line; the key prints the fraction at about 9 pt.
8. **MN8, C1 7 and C3 7, practice card with task "ones" at 1280.** The four bars are stacked under the diagram, so CHECK is about 1150 px down in a 900 px window. Paper puts the bars beside the diagram.

Small points (8, no fail): bars and diagram change place between rows (MN9); fraction digits are as large as the whole digit on screen but not on paper (MN11); with up to 5 wholes, four of five items use 1/2 (MN17); the equation page holds 12 items against 8 on the card (MN18).

## Bar questions (RUBRIC 6.1)

| Question | Three factors | Mixed number |
|---|---|---|
| 1 Representation | The bracketed equation is drawn, but round the wrong pair (MT1) | Bars beside the part-whole: yes on practice and Scripted Model; missing on the Opener and Lesson page 1 |
| 2 Live parts | Bracket is misleading when it holds the blank; the rest is live | All live |
| 3 One answer place | Two unlabelled boxes, same place in each cell | Yes on practice; no on Error analysis, True or False?, Reason It, Stretch |
| 4 Type and stroke | Yes | Yes, except small labels on Lesson page 1 and small key fractions |
| 5 Paper = screen | Yes | Mostly; task "ones" and fraction digit size differ |
| 6 Title | Written for the skill; add "three numbers" | Yes |
| 7 Own renders | Yes, graded on its own pages | Yes, graded on its own pages |

## Rule 00, list 1: automatic checks that would have caught each finding

- MT1: a generator unit check that no bracket encloses the blank, over many seeds.
- MT2: EB-PAGE applied to Scripted Model pages at M and L.
- MT3: Stretch numbers must stay in the skill's band and factor count; table width at least 90 % of the cell.
- MT4: no repeated factor set on a page, run at every band value.
- MN7: every Stretch key row has a different value pair, and "I found them all" only when a full count agrees.
- MN7c: compare column widths and cell boxes on the pupil page and the key.
- MN7d, MN6: the widest key answer at the item's writing size must fit its pupil slot.
- MN1: every grid has a bottom border, and a frame printed at M is also printed at L.
- MN2, MN3: a teaching page whose skill default is a picture model must draw it.
- MN4: no repeated item in a Warm-up.
- MN5: a "Fix it" answer must not equal a number printed in the same cell.
- MN8: CHECK is inside the window at 1280 x 900, run for every option value.

## Rule 00, list 2: speed-ups this round revealed

- Pupil and key side by side in one picture halves the reading.
- Check the Stretch, Opener and Lesson pages of a new skill first: most failures were there, not on practice pages.
- Run the option values through the same page checks as the default before a critic is called.

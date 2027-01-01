# Lane flexpart — partition a number in different ways (build-list `flex_partition`)

Round 1 of the queue, the group after the number line. Closes Y2.B1.S7, Y3.B1.S7 (gaps) and Y4.B1.S7 (partial), fills the missing part of
Y5.B1.S8, strengthens Y3.B1.S2. Full 8/10 bar on everything: the lighter white-space rule is the number line group's trial only.

**Read first:** `CLAUDE.md`; this folder's `README.md`; `design/audit/LESSONS_LEARNED.md` (PRE-FLIGHT, process rules 0a to 0e);
`design/audit/RUBRIC.md`; `design/cards/README.md`; `design/SKILL_CELL_CONTRACT.md`; `WORKSHEET_DESIGN_STANDARD.md` RP-30, RP-31, RP-60, §18.
Model the work on the two newest finished drawings: `fractions:mixed_numbers_intro` (a part-whole diagram: `cells/frac-model.js` task `partition`,
card `mixed-partition`) and `multiplication:multiply_three_numbers` with its two presets (card `multiply-three`).

## The six skills (one drawing, one host, five presets)

| Skill | Label | Grade | Opens with | White Rose |
|---|---|---|---|---|
| `placevalue:flexible_partition` (host) | Partition Numbers in Different Ways | 1 | to 99, blocks shown: 45 = 30 + [15] | Y2.B1.S7 |
| `flex_partition_1000` | Partition Numbers to 1,000 in Different Ways | 2 | 245 = 100 + [145], 240 + [5], 230 + [15] | Y3.B1.S7 |
| `flex_partition_10000` | Partition Numbers to 10,000 in Different Ways | 3 | 6,450 = 5,000 + [1,450] | Y4.B1.S7 |
| `flex_partition_million` | Partition Numbers to 1,000,000 in Different Ways | 4 | 250,000 = 150,000 + [100,000] | Y5.B1.S8 partial |
| `flex_partition_three` | Partition a Number into Three Parts | 2 | 625 = 500 + [110] + 15 | Y3.B1.S7, Y4.B1.S7 partial |
| `flex_partition_ways` | One Number, Many Ways | 1 | 45 = 40 + [ ], 30 + [ ], 20 + [ ] | Y2.B1.S7 |

## Decided by the lead (put these on the card; do not reopen)

1. **Drawing:** a new kit template `part-whole` in its own file `js/modules/sheet/cells/part-whole.js`; generator `js/modules/gen-flex-partition.js`;
   provider `js/modules/sheet/providers/part-whole.js`. Whole box above, part boxes below, 0.75 pt joins (RP-60), boxes as wide as the widest number of the
   chosen size, the same width whatever the answer. Same drawing on paper, key and screen. Shared files: append only, never restyle a shared rule.
2. **Tasks** (option "What to do", tick one or more; default the first only): *write the missing part* (two parts); *three parts* (one missing);
   *many ways* (the number once, then three number sentences under it, each with one part missing; the round part goes down one step a line, so the pupil
   sees a ten move). Each task keeps ONE graded answer area a cell.
3. **The sums are place value, never subtraction with exchange.** The round part is made of whole tens, hundreds, thousands (30; 200 or 240; 5,000; 150,000), and the
   rest is what is left. Standard partitions (40 + 5) are at most one in four; the point is the others. No part is ever 0, no part equals another
   item's on the page, and the same number does not come back on a page.
4. **One new thing a step:** numbers to (99, 999, 9,999, 99,999, 999,999) → how much moves (one ten / one or more) → which part is missing (the rest / the round
   part / either) → blocks fade. Names of options in plain words.
5. **Support, a hint that fades:** base-10 blocks of the whole with a ring round the part that is given, to 999 only (RP-30; quick-draw RP-31 if gridded does not fit);
   the count of the unringed blocks is the work, its number is never printed. Above 999 there is no picture: the panel hides the choice. Structural and always there: the diagram, its boxes, its joins.
6. **Look** (appearance): part-whole diagram / bar model (Y4 and Y5 steps ask for both).
7. **Widest first:** 999,999 in the whole and 6-digit parts at M and L, two and three parts, on every page type; digits stay at working size, nothing shrinks.
8. **Misconceptions** for error pages, True or False? and Reason It: splits into digits (45 = 4 + 5); only the standard partition is right (says 30 + 15 is wrong);
   keeps the ones and forgets the moved ten (45 = 30 + 5); moves the ten to the wrong place (245 = 100 + 45).
9. **Steps** (8 words or fewer each): Read the whole number. Look at the part you have. What is left? Write it. Check: do the parts make the whole?
   **Say frame:** "45 is 30 and 15." The pupil's blank in the help.
10. **Not in this build:** decimals (Y4.B9.S4). Keep `flex_partition` in the build list, cut down to that step; drop the steps that are closed.
11. `placevalue:expand`, `unit_form`, `combine` and `composing:number_bonds` stay as they are and are listed as related or before.

## Order of work

1. Card `design/cards/part-whole/` drafted from the above; the lead signs it. Then `ws-build-sheet --write --card part-whole`.
2. **Maths first:** generator and key, then `ws-maths-first` on all six (parts add up to the whole, worked out again from the drawing's own numbers).
3. **Widest numbers first** on every page type at M and L; look at the pictures before anything else.
4. **Host all the way** through `ws-precritic --strict`, then the presets. Look-alikes are reviewed together.
5. Between rounds `--between` only. The full set once at the end on the tree merged with master.
6. Every registry in the same change: data, grades, codes (`ws-code-tail --next`, taken again at merge: other lanes are also adding skills today), presets, options,
   SKILL_STANDARDS (1.NBT.B.2, 2.NBT.A.1, 2.NBT.A.3, 4.NBT.A.2 and their EEs, by size), SKILL_WRM, links (direct, pre, related), search terms, lesson data, build list.

Other lanes running today: number line (`scale-line`, code Z3, option keys 6L to 6N) and number theory (common multiples, squares). Do not touch their files.

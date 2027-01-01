# Lane numberline — numbers on a number line, any scale (build-list `nl_20`)

Round 1 of the queue. Closes the largest gap in it: 17 White Rose steps (Y1.B1.S15, Y1.B4.S8–S10, Y1.B6.S6–S7, Y1.B12.S4,
Y2.B1.S9–S11, Y3.B1.S3, S10, S11, Y4.B1.S3, S9, S10, Y5.B1.S9) plus part of Y6.B1.S5. This is the WHITE-SPACE TRIAL group
(`critic-white-space-trial.md`): spacing alone is list B, everything else blocks.

**Read first:** `CLAUDE.md`; this folder's `README.md`; `design/audit/LESSONS_LEARNED.md` (PRE-FLIGHT, process rules);
`design/audit/RUBRIC.md`; `design/cards/README.md`; `design/SKILL_CELL_CONTRACT.md`; `WORKSHEET_DESIGN_STANDARD.md` number-line rules (RP-1, RP-50, RP-51).
Model the work on a recent finished lane: `compare_to_ten_million` (a preset) and `patterns:growing_shape_patterns` (a new drawing).

## The six skills (one drawing, one host, five presets)

| Skill | Label | Grade | Opens with | White Rose steps |
|---|---|---|---|---|
| `number_sense:number_line_scales` (host) | Numbers on a Number Line | M | 0 to 100, tens labelled, a tick every 10 or every 1 | Y1.B6.S6, Y1.B12.S4, Y2.B1.S9, S10, Y3.B1.S3 |
| `number_line_to_20` | Number Line to 20 | K | 0 to 10 and 0 to 20, a tick every 1 | Y1.B1.S15, Y1.B4.S8, S9 |
| `number_line_to_1000` | Number Line to 1,000 | 2 | 0 to 1,000 by 100s; one hundred to the next by 10s | Y3.B1.S10, Y4.B1.S3 |
| `number_line_to_10000` | Number Line to 10,000 | 3 | by 1,000s; one thousand to the next by 100s | Y4.B1.S9 |
| `number_line_to_million` | Number Line to 1,000,000 | 4 | by 100,000s; one hundred thousand to the next by 10,000s; option to 10,000,000 | Y5.B1.S9, part of Y6.B1.S5 |
| `number_line_estimate` | Estimate on a Number Line | 2 | only the two ends labelled, no ticks; range option 10 to 1,000,000 | Y1.B4.S10, Y1.B6.S7, Y2.B1.S11, Y3.B1.S11, Y4.B1.S10 |

Check grades, CCSS and EE against `design/BUILD_LIST.md` `nl_20` and `data/curriculum/links/*.json`.

## Decided by the lead (put these on the card; do not reopen)

1. **Drawing:** a new kit template `scale-line` in its own file `js/modules/sheet/cells/scale-line.js`; generator `js/modules/gen-number-line.js`;
   provider `js/modules/sheet/providers/number-line.js`. Same drawing on paper, key and screen. Other lanes are editing `print-sheet.js`,
   the lesson player and progress code: touch shared files only by appending, and never restyle a shared rule.
2. **Tasks** (option "What to do", tick one or more; default the first only): *write the number at the arrow*; *write the missing numbers*
   (count along: two or three labels are empty boxes); *mark the number* (the number is given, the pupil draws the arrow). Estimating is a
   fourth task, used by the estimate skill.
3. **One new thing per step:** numbers to → what one space is worth → which ticks are labelled (all, some, ends only). The pupil's method is
   "find what one space is worth, then count the spaces". The arrow never points at a labelled tick, never at an end, and its number is never printed.
4. **Widest first:** the line must carry 1,000,000 and 10,000,000 labels at M and L without touching or shrinking under the label floor (10 pt on
   Error Analysis too). Thin out the labels; never shrink them.
5. **Estimates are accepted in a range:** the exact place plus or minus one tenth of the line. The key prints the exact place and the range
   ("about 70: 60 to 80 is right"). Every screen host accepts the same range. If the checkers have no range, add one small shared hook, off unless the
   item asks for it, with a unit test at both edges. The wrong answer used on error pages is always outside the range.
6. **Misconceptions:** counts ticks, not spaces (one off); takes every space as 1; reads from the wrong end; for estimates, ignores the halfway point.
7. **Supports:** the halfway mark and the "one space = __" strip are hints and fade; ticks and labels are structural.
8. **Say frame:** "Each space is __. The arrow is at __." Instruction strings come from the instruction library.
9. `number_sense:place_on_number_line` stays as it is and is listed as related.

## Order of work (the newer build steps)

1. Card `design/cards/scale-line/` drafted from the above; the lead signs it. Then `ws-build-sheet --write --card scale-line`.
2. **Maths first:** generator and key, then `ws-maths-first` on all six. The tool cannot judge a picture, so give it a judge for this template
   that reads the drawn line back (min, max, tick, arrow place), not the generator's own answer.
3. **Widest numbers first:** draw 10,000,000 and 1,000,000 on every page type at M and L and look at the pictures before anything else.
4. **One skill all the way:** the host alone through the whole precritic `--strict` and its critic. Only then the five presets.
5. Between rounds `--between` only. Full set once at the end on the tree merged with master.
6. Every registry in the same change: data, grades, codes (`ws-code-tail --next`, taken again from the live tail at merge), presets, options, standards,
   WRM, links (direct, pre, related), search terms, lesson data, and the `nl_20` entry and its audit verdicts once passed.

## Record

`design/status/numberline.md`: the trial table, one row per round, written as it happens.

## Lead rulings after the first build (2027-01-01)

- **The numbers under the marks are the problem, not labels.** Naming them `data-ws-label` on screen switched SCREEN-DIGIT and TEXT-SIZE off for them. That is undone: a check
  is never made green by hiding what it measures. RP-50: numerals are the working digit size when the line is itself the problem. So: working digit size
  (22 / 28 pt) wherever every wanted numeral fits with 1.5 mm between, which it does on lines to 10, 50 and 100. Longer numbers thin out first (every 2nd, every 5th), and
  only then step down, never under 13 / 15 pt. On screen they meet the host's digit floor where that fits; where it cannot fit, the red stays red and the
  status file gives the measured size, line by line, for the critic.

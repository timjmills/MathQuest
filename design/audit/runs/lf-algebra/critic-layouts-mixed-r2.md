# Critic, lane lf-algebra, worked examples on the mixed number practice pages, round 2 (narrow re-check)

**Verdict: PASS.** Every size M page scores 8 on every criterion. MX1 and MX2 no longer block. Nits remain, listed below; no score is above 8.

Read: commit 2ee6f011a, pictures in `/tmp/lay7`. All 12 M pages of ours (6 pupil, 6 key) at full size, plus pages 2 and 3 (intro sheet) and 5 and 6
(name sheet) of the four-skill sheets, and L page 1. The other pages 2, 3, 5 and 6 were compared by file only: all twelve are byte-identical to
`/tmp/lay6`, which round 1 read. The L pair is byte-identical too. No browser gate run, no code changed; code read only for causes.
Measures are pixels of the 1032 px page (4.91 px = 1 mm).

| Pages (pupil, key) | Problems | C1 | C2 | C3 | C4 | Verdict |
|---|---|---|---|---|---|---|
| `mixed_numbers_intro-M-single-sections-p1` | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `mixed_numbers_intro-M-single-sections-p2` (key) | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `name_mixed_from_model-M-single-sections-p1` | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `name_mixed_from_model-M-single-sections-p2` (key) | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `write_mixed_from_parts-M-single-side-p1` | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `write_mixed_from_parts-M-single-side-p2` (key) | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `mixed_numbers_intro-M-foursk-sections-p1` | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `mixed_numbers_intro-M-foursk-sections-p4` (key) | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `name_mixed_from_model-M-foursk-sections-p1` | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `name_mixed_from_model-M-foursk-sections-p4` (key) | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `write_mixed_from_parts-M-foursk-side-p1` | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `write_mixed_from_parts-M-foursk-side-p4` (key) | 2 + example | 8 | 8 | 8 | 8 | PASS |
| `mixed_numbers_intro-L-single-side-p1`, `-p2` | 2, no example | 9 | 8 | 8 | 9 | unchanged, round 1 score stands |

No hard cap applies.

## Maths, worked out

- Example, all three skills: one full bar of 4 parts, then 2 of 4 parts = 1 2/4. Number, boxes, every step and the Say line agree. It is not one of the problems.
- Problem 1: two full bars and 1 of 2 parts = 2 1/2 = 2 and 1/2. Problem 2: three full bars and 1 of 4 parts = 3 1/4 = 3 and 1/4. Every key box is right.
- Scores: 2 on the single sheets; 12 = 2+4+2+4 on the four-skill sheets.
- Other sections opened: 9, 13, 14, 8; 158 - 42 = 116, 55 - 9 = 46; perimeters 21, 22, 12, 19. Keys right.

## The two blocking defects

- **MX1: closed as a blocker, one nit left (MX1a).** The captions went from 81 px ("wholes") to 48 px, and are no longer the largest words in the example.
- **MX2: closed.** Steps are 3, not 4, and the "Say:" step is gone. Lines: 7 (`intro`, `name`) and 6 (`write`), from 12 and 13 on the first two. The step text has about 45 mm (682 to 901 px).
  No line holds only a number, no "1 and 2 quarters" is broken, and no step takes more than 3 lines.

## Earlier nits

- MX3 closed: both part boxes are 78 px tall, captions level, no outline covered.
- MX4 closed: bars to the line above "Say:" is 14 px (2.9 mm) on all three.
- MX5 closed as filed: wholes 1, top number 2. See MX9 for what the new number brings.
- MX6 open: bars under the diagram in the example, left of it in the problems. C2, does not block.
- MX7 open: in one picture some answers are black and some grey (`intro` and `write`: wholes black, fraction grey; `name`: top row black, parts grey). C4, does not block.
  Check: in an example of one picture, all pupil slots have one ink.
- MX8: the note's text in `print-sheet.js` now says "a worked example and two problems" and "Size M prints the example". Read in code only, not seen in the dialog.
- LN6 open (shared): on the four-skill pages the two footer lines on the left touch (underscores of line 1 run into line 2). C4, does not block. Check: footer line boxes must not overlap.

## Remaining and new nits, none blocks

- **MX1a, C4 (-1), class SIZE.** All 12 M pages, Model. Captions are 9 pt in the example and 10 pt in the problems ("wholes" 48 px against 53, "fraction" 55 against 62), so they
  are not "as in the problems", and round 1's check (within 0.5 pt) would still fail. Cause: `anchors.js` draws every example at the next smaller preset, whose zone label is 9 pt.
  Every skill's example does this (see "Perimeter =" on page 3), it is over the 8 pt minimum (TY-11), and it matches the 9.2 pt accepted for steps, so it is a nit and not a fault of this fix.
  I can read it easily at print size. Fix if wanted: 10 pt for `_example` in `pwLabPt`. Check: Model caption size equals problem caption size within 0.5 pt.
- **MX9, C2 (-1), new.** The example is 1 2/4: two parts shaded and two white, so the picture does not show whether the top number counts shaded or white parts. Step text says "2 of 4 parts are
  shaded", which settles it. It is also a fraction that could be 1/2, on a first example. 1 3/4 has the same height and has neither problem; the code comment even names it. The easy-first sort picks 1 2/4.
  Fix: in `anchorSet` `short()`, add 1 when `2 * p.n === p.d` as well. Check: in the example, wholes differ from the top number, and shaded parts differ from white parts.
- **MX10, C1 (-1), older, clearer now.** Steps, line spacing is uneven: lines inside one step are 19 to 25 px apart, and the gap between steps is 19 to 26 px. In `name`, step 1's own lines (23, 24 px)
  stand further apart than step 2 from step 3 (21 px). Only the numbered circles show where a step starts. Fix: one line height inside a step, and at least 1.5 mm more between steps; there is room.
  Check: in a steps list, the smallest gap between steps is larger than the largest gap between lines inside a step.
- **MX11, C3 (-1), new.** Shorter steps leave about 165 px (34 mm) white under them, right of the drawing, in a Model cell 395 px tall (370 px on `name` and `write`). The drawing fills the height beside it, so it
  is not an empty band across the cell (H13 not met); the perimeter example has the same corner. MX10's fix would use some of it. Check: white under the steps, beside a drawing, at most half the Model height.

## Nothing got worse elsewhere

Still two problems after the example. The grid ends at the same place (1325 px single, 1320 px four skills), the problem cells are as before, the Model tab is clear of the drawing, and every key
matches its pupil page within 2 px. The drawing has 105 px free on its left and 45 px to the steps.

## Not rendered, so not passed here

As in round 1: our skill second, third or last on a sheet; a 2-column choice; other settings (denominators to 8, three-part form, equation form); other seeds. The new choice of example
(wholes and top number differ) was seen with one result only, 1 2/4, seed 4242.

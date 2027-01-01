# Critic, lane lf-algebra, worked examples on the mixed number practice pages, round 1

**Verdict: FAIL.** Every size M page with an example fails, on the example itself (MX1, and MX2 on two skills). The maths, the keys, the two
problems after the example, the page fill and all size L pages are good.

Read: all 38 pictures in `/tmp/lay6` (commit ce8cf50b4), each opened at full size. The two `mixed_numbers_intro-M-single` pairs (`sections`, `side`) are
byte-identical. No browser gate run, no code changed. The code was read only to find causes and the text of the dialog's note.
Measures are pixels of the 1032 px wide page (4.91 px = 1 mm). Type sizes come from printed word widths against the Andika font file; the same
method gives 12.9 pt for the instruction line, which is 13 pt.

| Pages (pupil, key) | Problems | Foot white | C1 | C2 | C3 | C4 | Verdict |
|---|---|---|---|---|---|---|---|
| `mixed_numbers_intro-M-single-sections-p1`, `-p2` (= `M-single-side`) | 2 + example | 4 % | **7** | 8 | 8 | **7** | **FAIL** |
| `name_mixed_from_model-M-single-sections-p1`, `-p2` | 2 + example | 4 % | **7** | 8 | 8 | **7** | **FAIL** |
| `write_mixed_from_parts-M-single-side-p1`, `-p2` | 2 + example | 4 % | 8 | 8 | 8 | **7** | **FAIL** |
| `mixed_numbers_intro-M-foursk-sections-p1`, `-p4` | 2 + example | 4 % | **7** | 8 | 8 | **7** | **FAIL** |
| `name_mixed_from_model-M-foursk-side-p1`, `-p4` | 2 + example | 4 % | **7** | 8 | 8 | **7** | **FAIL** |
| `write_mixed_from_parts-M-foursk-sections-p1`, `-p4` | 2 + example | 4 % | 8 | 8 | 8 | **7** | **FAIL** |
| `mixed_numbers_intro-L-single-side-p1`, `-p2` | 2, no example | 16 % | 9 | 8 | 8 | 9 | PASS |
| `name_mixed_from_model-L-single-side-p1`, `-p2` | 2, no example | 14 % | 9 | 8 | 8 | 9 | PASS |
| `write_mixed_from_parts-L-single-sections-p1`, `-p2` | 2, no example | 14 % | 9 | 8 | 8 | 9 | PASS |
| `mixed_numbers_intro-L-foursk-side-p1`, `-p4` | 2, no example | 15 % | 9 | 8 | 8 | 8 | PASS |

No hard cap applies. Pages 2, 3, 5 and 6 of the four-skill sheets belong to other skills: looked at, not scored.

## Maths, worked out

- All three skills, M and L: 1) two full bars and 1 of 2 parts = 2 1/2 = 2 and 1/2. 2) three full bars and 1 of 4 parts = 3 1/4 = 3 and 1/4. Every key box is right.
- Example 1 1/2 = 1 and 1/2: bars, boxes, steps and Say line agree. It is not one of the problems.
- Other sections: 9, 13, 14, 8; 116, 46 (L also 120); perimeters 21, 22 (M also 12, 19). All right.
- Each key page has the geometry of its pupil page. Score totals are right: 2; 12 (2+4+2+4) at M; 11 (2+4+3+2) at L.

## Defects that fail pages

- **MX1, C4 (-2), class SIZE, TY-10 and WDS 3.2. BLOCKS.** All six M cases, pupil and key, Model cell. The words "wholes" and "fraction" print at **14.7 pt** in the
  example and at 9.6 pt under the same boxes in the problems (81 px against 53 px wide). The token is 10 pt. The captions are the largest words in the
  example: larger than the instruction (13 pt) and than its steps (9 pt).
  - Cause: `js/modules/sheet/cells/frac-model.js:619`, `pwLabPt` returns 15 when `_barsUnder` is set. That is meant for a lesson chart drawn at zoom 0.7.
    The practice example takes the same branch (line 943) but prints at full size.
  - Fix: 15 only on the lesson chart; `zonePt(ctx)` in the practice example.
  - Check: in a practice section, the caption size in the Model equals the caption size in the problems, within 0.5 pt.
- **MX2, C1 (-2), class CLIP_OVERLAP (cramped text). BLOCKS.** `mixed_numbers_intro` and `name_mixed_from_model` at M, single and four skills, pupil and key, right of the Model.
  The steps stand in a column about 155 px (32 mm) of text wide: 12 lines and 13 lines at 9 pt. "Count the full bars:" leaves its number alone on the next line ("1."),
  and "1 and 1 half" is broken in two places. The drawing to its left has 80 px free on its left side. A pupil who reads with effort has to put the number words together again.
  - One of the four steps is not needed. Step 4 prints "Say: 1 and 1 half is 1 whole and 1 half." and the Say line under it prints the same sentence again.
    `write_mixed_from_parts` repeats its sentence too, but has 9 lines and no lone number, so there it stays a nit.
  - Fix: leave out the "Say:" step when the Say line prints; start the drawing nearer the left edge, clear of the Model tab; give the steps at least 45 mm; keep "1 and 1 half" and
    "bars: 1" together with no-break spaces, as `keepEquals` in `anchors.js` does for "=". Sources: `providers/fractions.js` `mnSteps`, `sheet/anchors.js` `anchorHtml`.
  - Check: in a Model with a Say line, no step starts with "Say:"; no step line holds only a number; no step takes more than 3 lines.
  - The 9 pt size itself is not charged: `design/status/mixed-m1.md` records about 9.2 pt at M as accepted for example steps, and every skill shares it.

## Nits, no page below 8 for these alone

- **MX3, C3.** Model at M, `mixed_numbers_intro` and `name`: the two answer boxes are not the same height (68 px and 73 px), so the captions are 5 px off level. In the problems they are level.
  The hairline of the fraction box is partly covered above and below the digits. Same branch as MX1: `partH` is `2 * hw + 2` there, `+ 8` in the problems.
  Check: part boxes in one diagram have equal height and foot.
- **MX4, C3.** Bars to the line above "Say:": 6 px (1.2 mm) on `mixed_numbers_intro` and `write_mixed_from_parts`, 22 px on `name`. Aim for 2 mm. Check: drawing to rule at least 2 mm.
- **MX5, C2.** The example is 1 1/2, so the wholes, the top number and the shaded count are all "1". The pupil cannot see which 1 goes where. 1 3/4 has the same height and shows it.
  Both problems also have 1 on top. Check: in the example, wholes and top number differ.
- **MX6, C2.** In the example the bars lie under the diagram; in the problems they stand left of it. The parts and words are the same, so it can be followed. Check: none simple.
- **MX7, C4.** One picture shows all steps, but its answers are part black, part grey (wholes black, fraction grey in `mixed_numbers_intro`). With no earlier picture the change of
  ink has no meaning, and the black 1 looks printed. Check: in an example of one picture, all pupil slots have one ink.
- **LN6 (known, shared), C4.** The two footer lines touch on the left of the four-skill pages. Check: footer line boxes must not overlap.
- **MX8, wording of the note, not on paper.** It says "a worked example and its problem are too tall to share a page at size L". What does not fit is the example and **two** problems.
  Say that, and add that size M prints the example. I read the text in the code (`print-sheet.js`); I did not see the dialog.

## Size L without an example: acceptable

Yes. Two problems take 972 to 993 px of about 1160 px. The space left is 170 to 189 px, and the example is about 370 to 400 px tall even at M. One problem after an example was
failed in round 2 (LY6), and smaller type is not allowed. Two full-size problems are the better page, and the teacher is told. The cost is real: pupils who need large print get no
model, and on the four-skill sheet ours is the section without one beside Add and Perimeter, which have theirs. That is why C2 is 8 there and not higher.

## What is right

- Two problems after the example at M, so LY6 does not come back. A third (about 355 px) does not fit in the 53 px left.
- White inside the problem cells at M: 25 % above or below the bars in problem 2, about 21 % beside them in problem 1. Limit 30 %. At L the diagram fills the row.
- The Model tab and the number tabs are clear of every drawing. The frame, the heavy line under the example and the bar outlines match across the pages.
- Titles, instructions and Say lines are correct English, with "1 whole", not "1 wholes".

## Other sections, nothing broken

Page 3 of the four-skill sheet at L is about 29 % empty, as in earlier rounds. On page 2 at L the middle Answer line is 29 px higher than its neighbours (known). Neither is caused here.

## Not rendered, so not passed here

Our skill second, third or last on a sheet; a 2-column choice; other settings (denominators to 8, three-part form, equation form); other seeds.
After the fix, a narrow re-check of the six M cases is enough if the L pages stay byte-identical.

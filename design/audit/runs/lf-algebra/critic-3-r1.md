# lf-algebra, critic 3, round 1 (full review)

192 pages graded from the supplied renders (96 per skill). Lines: `critic-3-r1.jsonl`. No render or gate was run.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages with a score below 8 |
|---|---|---|---|---|---|---|
| `fractions:write_mixed_from_parts` (W) | **FAIL** | 5 | 3 | 6 | 7 | 70 of 96 |
| `fractions:name_mixed_from_model` (N) | **FAIL** | 5 | 3 | 5 | 7 | 76 of 96 |

All 24 screen pages pass (9 / 9 / 8 / 9). Outside Stretch, every answer in the keys is correct.
Caps used: H1 (Stretch keys), H5 (N Error Analysis L), H9 (Stretch; N True or False, N Reason It), H13 (Opener).

## Defects that failed a page

| No. | Skill and pages | Observed | Fix |
|---|---|---|---|
| D1 | Both: every print page with an unanswered mixed-number box | Only a 14 mm fraction bar is drawn; the wholes have about 20 mm of blank and no box. WDS 6 and the signed card ask for a whole box beside the bar, and the screen draws it. | `sheet/cells/frac-model.js` `writeTop`, compose and name: draw the whole box |
| D2 | Both: Guided L p1 | No divider after the Model; frame foot is a hairline (N) or almost invisible (W); grey step hint missing. M has all three. | `roles/guided.js`: size L rows to content |
| D3 | Both: Opener M, L | Steps zone empty under step 4: W 58 % / 47 %, N 58 % / 53 %. H13. | `roles/opener.js`: spread steps or use a full-width band |
| D5 | Both: True or False, Reason It, M and L | W: a mixed number on a 20-23 mm line. N: an equation such as 1 1/4 = 1 + 1/4 on a 23-47 mm line, needs about 60 mm (H9). Key shrinks the fraction digits to about 9 pt. | Use the boxed mixed slot (W) and the boxed equation slot (N) that Error Analysis draws |
| D6 | W: Reason It M | Item 1 keeps the answer frame on one line, item 2 wraps it; panel widths differ. | `roles/reason-it.js`: one layout per page |
| D7 | Both: Stretch keys. H1 | 1 2/4 (W L, N M, N L): "4 quarters, 2 quarters" repeats the example, so the key says 4 answers and "all"; there are 3. 3 3/4 (W M): all 7 ways are listed but "There are more" is ticked. | `providers/fractions.js` `open()`: dedupe by unordered value; `total` = distinct count |
| D8 | Both: Stretch. H9 | Second "part" column 28-30 mm against 60 mm; rows 11-13 mm, too low for a fraction. | Equal columns of 45 mm or more, taller rows |
| D9 | Both: Stretch | Parts are written in words, never as mixed numbers. | Use the notation |
| D10 | W: Mixed practice M | All three answers have 1/2. (Minor, 8: both items have 1/2 on W Mixed practice L and Test L, and on N More practice, Test and Review L.) | No repeated fraction until the pool is used |
| D11 | Both: Error Analysis M | "Sam wrote:" sits over the gap, about 145 px (0.8 scale) left of the pupil's box. | Put it above the pupil's work |
| D12 | N: Error Analysis L. H5 | One item; about 42 % of the page is empty; no correct work to compare. | Bars 2 x 2 as at M, so 2 items fit |
| D13 | N: Pre-skill check, Test, Review titles | "naming a mixed number from a model and split it" is wrong English. | Change both verbs, or give a noun phrase |

D4 (minor, 8): the W Opener says "___ is ___ wholes and ___", which is the splitting sentence; its lesson says "make". "Wholes" is also printed for 1.

D1 is scored 7 on C1 and C4 without a cap. If the lead reads the missing box as H16, C1 becomes 6 on those pages; the verdicts do not change.

## Rule 00, list 1: automatic checks that would have caught each finding

- D1: the number of answer slots drawn on paper equals the number of inputs on screen for the same item.
- D2: each frame has four borders of the token width, and a divider between items, at M and L.
- D3: apply the H13 empty-band measure to role panels (Steps), not only to cells.
- D5, D8: the answer at slot digit size fits its blank or table column; key digits are not smaller than the slot size; pupil and key boxes have equal width.
- D6: items on one page share panel widths and line count of the answer frame.
- D7: for each Stretch, enumerate distinct unordered splits; compare with rows, count and tick; refuse a row equal to the example.
- D9: a Stretch table for a fraction skill contains fraction notation.
- D10: no page has the same fraction in every item when the pool has more.
- D11: the "wrote:" label's centre falls inside the box of the pupil's work.
- D12: a page with one item and more than 30 % foot white fails.
- D13: a title that starts with an -ing verb has no bare verb after "and".

## Rule 00, list 2: speed-ups the round revealed

- D1, D5, D7, D8 and D9 come from shared code, so one fix clears both skills. Fix the template and provider before any re-render.
- `mnForm`, `mnWholes` 5 and `model` none do not change the look of these presets; leaving them out of the matrix saves 18 pages for the two skills.
- Check Stretch keys by a unit test without a browser; it needs only `open()`.
- Pair pupil and key side by side in the render tool; I had to build those sheets by hand.
- Round 2 can be narrow: the changed roles at M and L, plus one screen card per skill.

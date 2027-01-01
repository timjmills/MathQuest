# Critic 3, lane lf-algebra, round 2: narrow re-check

186 of 186 pages graded from the supplied renders, pupil beside key (`critic-3-r2.jsonl`). No render or gate was run and no code was changed. The one sampled page (W Pre-skill check M, pupil) still scores 8 / 8 / 8 / 8, so the check was not widened.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages below 8 | Caps |
|---|---|---|---|---|---|---|---|
| `fractions:write_mixed_from_parts` (W) | **FAIL** | 8 | 7 | 7 | 7 | 8 of 91 | none |
| `fractions:name_mixed_from_model` (N) | **FAIL** | 8 | 7 | 7 | 7 | 8 of 95 | none |

Lowest score per criterion. Every answer, count and tick in the keys is right. All 21 screen pages pass (9 / 9 / 8 / 9).

ROUND CAP: LAYOUT, missing frame rules on Guided L page 1 (D2, both skills, rounds 1 and 2)
ROUND CAP: CONTENT, item variety: one part of the answer identical in every item (D10 in round 1 was the fraction, V1 now is the wholes)

## Defects that fail a page

- **D2, not fixed** (C3 7, C4 7). W and N, Guided L p1, pupil and key: 4 pages.
  - There is no divider between the Model and the try, and the frame has no bottom border. The side rules stop in white space.
  - Measured: the last full-width rule is at y 508 (W) and 502 (N) of 1754 px. Page 2 has the divider and foot (W 925 and 1398; N 920 and 1392), and so does N Guided M p1 (906 and 1427).
  - The grey step hint, also missing in round 1, is now there.
  - Cause file: `js/modules/sheet/roles/guided.js`, page 1 at size L. The exact line was not traced; a frame clipped at its foot would look like this.
- **V1, new form of D10** (C2 7). Every whole on the page is the same, so the pupil can copy it without counting full bars. 12 pages, pupil and key:
  - W Mixed practice M: 3 1/4, 3 1/2, 3 2/4
  - W Independent M, option mnDenoms to-8: 2 2/4, 2 1/2, 2 2/8
  - W Independent M, option mnWholes 5: 2 1/2, 2 1/4, 2 3/4
  - N Guided M p1 and p2, Model and tries: 3 2/4, 3 1/2, 3 3/4, 3 1/4
  - N Independent M, option mnWholes 2 ("Most wholes", so 1 is allowed): 2 1/2, 2 1/4, 2 3/4
  - Cause: `js/modules/gen-fractions.js` `_mnItem`. The fraction is now dealt without repeats, but the whole is a plain `randInt(1, most)`.
  - Fix: deal the wholes as a shuffled block of 1..most. With mnWholes 1 all wholes are 1 by choice; that is not a fault.

## Round 1 defects

| Defect | Result |
|---|---|
| D1 no whole box in the mixed-number slot | FIXED (13.7 x 17.6 mm at M) |
| D2 Guided L p1 frame | NOT FIXED (hint added, rules still missing) |
| D3 Opener Steps empty | FIXED |
| D4 Opener Say frame | FIXED; "wholes" for 1 remains under the boxes (minor) |
| D5 True or False, Reason It answer space | FIXED (boxed slots, key digits at slot size) |
| D6 W Reason It M, two layouts | FIXED |
| D7 Stretch keys | FIXED: 3 3/4 has 7 ways, 2 2/4 has 5, 2 1/4 has 4; all listed, counted and ticked right |
| D8 Stretch columns and rows | FIXED (two equal 51 mm columns, rows 17 mm M / 21 mm L) |
| D9 Stretch in words | FIXED (stacked notation) |
| D10 same fraction in every item | Fraction FIXED; the class returns as V1 |
| D11 "Sam wrote:" position | FIXED |
| D12 N Error Analysis L, one item | FIXED (two items, one right and one wrong) |
| D13 N titles | FIXED (Test, Review, Pre-skill check) |

## Minor, scored 8 (not required for a pass)

- N Stretch M and L: the work sits in the middle, with about 18 % of the cell white above and again below.
- Guided M p2: about 23 % white foot. Guided M p1 stacks four bars, p2 draws them 2 x 2.
- Size L practice cells: bars are top-aligned, so the lower left stays empty.
- Stretch: the number of rows equals the number of ways, which answers "There are more".
- Lesson p1: the Rule box touches the rule above it. The inner whole box is about 1 mm from the outer box there and on the Error Analysis, True or False and Reason It pages at L.
- N at L: "Guided Practice" and its instruction each wrap to two tight lines.
- N online worksheet: frames 1 and 2 end about 45 px above frame 3.

## Rule 00, list 1: automatic checks that would have caught each finding

- D2: on every page of every role, at M and L, each frame has a full-width rule at its foot and one between rows. A pixel or DOM count is enough. Check page 1 and page 2 separately.
- V1: on a page (or Guided sheet) with 3 or more items, no part of the answer has the same value in all items when its band allows more. Run it over many seeds and every option value, not one seed.
- Stretch: rows, count and tick against an enumeration of the unordered splits (keep it as a unit test).

## Rule 00, list 2: speed-ups the round revealed

- Both failures can be tested without a critic: V1 in Node over seeds, D2 with one rule count on 4 pages.
- Both causes are in shared code, so one fix each clears both skills.
- The D10 fix changed only the part of the number the critic named. Fix the class: every dealt part of an item.
- The next round needs only Guided L p1, plus the pages whose numbers change. That will be many, because the deal changes; compare numbers by script and view only pages with a new layout.
- `mnForm` eq, `mnWholes` 5 and `model` none do not change the drawing of these presets, so they can leave the picture matrix.

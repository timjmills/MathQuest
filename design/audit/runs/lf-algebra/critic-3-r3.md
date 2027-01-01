# Critic 3, lane lf-algebra, round 3: narrow re-check

128 of 128 pages graded from the supplied renders, pupil beside key (`critic-3-r3.jsonl`). No render or gate was run and no code was changed. All 16 sampled pages still score 8 or above, so the check was not widened.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages below 8 | Caps |
|---|---|---|---|---|---|---|---|
| `fractions:write_mixed_from_parts` (W) | **PASS** | 8 | 8 | 8 | 8 | 0 of 70 | none |
| `fractions:name_mixed_from_model` (N) | **FAIL** | 8 | 8 | 7 | 8 | 2 of 58 | none |

Lowest score per criterion. Every answer, count and tick in the keys is right. The screen pages score 9 / 9 / 8 / 9.

## Old defects

| Defect | Result |
|---|---|
| D2 Guided L p1 rules missing | **FIXED**, both skills, pupil and key. Full-width rules (y of 1754 px): W 454, 506, divider 998, foot 1509; N 414, 500, 992, 1503. Page 2 still has them: W 925 and 1398, N 920 and 1392 |
| V1 every whole the same | **FIXED** on all 12 pages that failed. W Mixed practice M: 3 1/4, 1 1/2, 2 2/4. W Independent M to-8: 2 2/4, 1 1/2, 3 2/8. W Independent M wholes 5: 2 1/2, 3 1/4, 1 3/4. N Guided M: 3 2/4, 2 1/2, 1 3/4, 3 1/4. N Independent M wholes 2: 2 1/2, 1 1/4, 2 3/4 |

ROUND CAP: none for D2 or V1; neither came back.

**For the lead to rule on:** T1 below is the class critic 2 failed last round in this lane (MT-N1, MT-N2, MN-N2: a letter tail on the rule under it). It is the first time this skill is scored down for it, so I do not call the cap. The last fix reached size M headings only, so the class is not closed in the lane.

## New defect that fails a page

- **T1, C3 7. N Lesson L p1, pupil and key (2 pages).** The Say sentence wraps to two lines, "... 1 whole and 2 / quarters.", and the tail of the q stands on the rule below: 0 px clear at 150 dpi (tail ink to y 1516, rule from y 1517, x 187).
  - It was already there in round 2 and I did not report it then. It is scored now by the measure critic 2 used on the same class.
  - Cause: the HEAD-CLEAR rule in `css/sheet-kit.css` (line 207) lifts headings at size M only. A wrapped Say band (`sheet/frame.js`, `ws-strip--say`) at size L has no space under its last line.
  - Fix: at least 2 px (0.35 mm) under the last line of every band at M and L, or a Say sentence that fits one line at L.

## Minor, scored 8 (not required for a pass)

New this round:
- Lesson M p2, both skills, pupil and key: the p of "Warm-up:" no longer touches, but it is clear by 1 px only (0.17 mm). The gate accepts 1 px; 2 px would be safer.
- W Error Analysis M: both items have 3 wholes (3 1/2 and 3 2/4, equal in value). The deal of wholes does not reach this page.
- W Independent M and More practice M, N Review M and Mixed practice M: the wholes run 1, 2, 3 and so equal the item numbers.
- N Lesson p1, M and L: the fraction part is about 0.7 mm taller than the whole box, so the captions do not line up.

Carried over:
- Captions are the smallest text and say "wholes" for 1. Padding in the mixed-number box is uneven.
- Guided M: page 1 stacks four bars, page 2 draws them 2 x 2 with about 23 % white foot. Size L practice bars are top-aligned.
- N at L: "Guided Practice" and its instruction wrap to two tight lines. Lesson p1 step labels wrap, and step 4 repeats the Say band.
- Stretch: rows equal the number of ways. N Stretch M has about 18.5 % white above the work and again below.
- Pre-skill check: two sections with one instruction, number lines for a bar skill. Scripted Model keys say "Name", not "Answer Key".
- Screen: only the focus ring shows the entry order; online worksheet frames end about 45 px apart.

## Rule 00, list 1: automatic checks that would have caught each finding

- T1: `ws-page-rules` HEAD-CLEAR reads only the direct `b` and `span` of a strip, and for a wrapped Say band it must test the last line. Test the last text line of every band, chart and cell that has a rule under it, at M and L. A scan of the printed page needs no selector: any letter ink within 1 px above a full-width rule.
- Same whole in both items: run WHOLE-VARY on the two-item roles (Error Analysis, True or False, Reason It) too.
- Wholes equal to item numbers: fail a page whose answers' wholes are 1, 2, 3 in order.

## Rule 00, list 2: speed-ups the round revealed

- The page scan took seconds over all print pages and found T1; run it before any critic.
- A fix for a class must name every size and every band type it covers. The last one covered one size.
- The next round needs 2 pages (N Lesson L p1, pupil and key), plus the other pages with a wrapped Say band if the kit rule changes.

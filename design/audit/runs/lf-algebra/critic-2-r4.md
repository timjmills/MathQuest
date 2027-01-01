# lf-algebra critic 2, round 4: narrow re-check

65 pages graded against `tests/audit-runs/golden-diff/lf-algebra-r1-c2/grade-sheet.jsonl`; fix `1ab190cb2`. Lines are in `critic-2-r4.jsonl`.
Pupil and key were read side by side where both are listed. No code was changed, no browser gate was run, nothing was committed.

| Skill | Verdict | Lowest C1 / C2 / C3 / C4 | Pages below 8 |
|---|---|---|---|
| multiplication:mult_three_missing_factor (32) | **PASS** | 8 / 8 / 8 / 9 | none |
| fractions:mixed_numbers_intro (33) | **PASS** | 8 / 8 / 8 / 9 | none |

Every key answer read is correct. Every sampled page passes, so nothing was widened. No ROUND CAP line.

## Old defects

| Defect | Result |
|---|---|
| MT-N5 (failed, H13) Guided M, Model cell 31.8 % empty under the working line | FIXED: 73 of 269 px, 27.1 %, pupil and key. Row 49.4 -> 45.5 mm. L: 71 of 310 px, 22.9 % (was 28.7 %) |
| BAND headings close to the rule below | FIXED on the listed pages: the lowest tail is 2 px clear or more in every band; the Say bands have 5 px or more |
| MT5 unlabelled boxes; MT15 working line names the pair | NOT FIXED, minor (as in round 3) |
| INK orange key ink, purple lesson icons | NOT FIXED, minor (whole kit) |

The practice cards changed by the fix hold 2 and 5, or (products within 30 / other pairs) the pair their option allows. All are solvable.

## New, small (8 or above)

- **MT-N6, C3, three factors, Opener L, pupil and key.** The Steps panel is empty for 118 of 325 px (20 mm, 36 %) under step 3; M is 23.5 %.
  I did not apply H13: it is a panel whose height comes from the Model beside it (PT-OPN-3), not an item cell, and the item cells on the page are at most
  28 %. Critic 3 did apply H13 to a Steps panel in round 1 (D3, 47-58 %). If the lead reads H13 as covering panels, this page fails at C3 6
  and so do other Openers with a short step list. Not a change of this round. Cause: `js/modules/sheet/roles/opener.js`, `.mq-stepszone`.
- **SAY-BASE, C3, Opener M and L of both skills, pupil and key.** "Say:" stands about 7 px (1.2 mm) at M and 13 px (2.2 mm) at L above the line of its
  sentence when the sentence has blanks. PT-OPN-1 asks for one baseline. Cause: `css/sheet-kit.css`, `.ws-strip--say` (whole kit).
- **MN-LB, C3, mixed number, Lesson page 1.** The labels "wholes" and "fraction" are 4-5 px apart in height.
- **KEY-NAME, C4, Scripted Model keys of both skills.** The header says "Name", not "Answer Key", and the page equals the pupil page (Lesson keys do say it).
- MN20 on Pre-skill check L: the title wraps and leaves "fraction" alone on line 2.
- Guided L (three factors) is 28-29 % white under the grid. It is at its item ceiling (5 tries; one more row would make 7, the ceiling is 6), but nothing is to spare.
- Unchanged: MT13, MT14, MT-N3, MN9, MN11, MN17b, MN18, MN21, MN-N3, MN28.

## Bar questions (RUBRIC 6.1)

| Question | Three factors | Mixed number |
|---|---|---|
| 1 Representation | Yes, bracket on the known pair | Yes, bars and part-whole |
| 2 Live parts | Yes | Yes |
| 3 One answer place | Two unlabelled boxes, always in the same place | Yes |
| 4 Type and stroke | Yes | Yes |
| 5 Paper = screen | Yes | Mostly; fraction digit size differs |
| 6 Title | Yes | Yes |
| 7 Own renders | Yes | Yes |

## Rule 00, list 1: automatic checks that would have caught each finding

- MT-N6: measure the empty band of role panels (Steps) in ws-empty-band, with a limit the lead sets. Critic 3 asked for this in round 1.
- SAY-BASE: in every band, the label and its first line of text share one baseline (1 px).
- MN-LB: labels under sibling part boxes share one baseline.
- Pre-skill title: no title leaves one word alone on its last line.

## Rule 00, list 2: speed-ups this round revealed

- The pixel scan by ruled cells, run first, settled the one failed defect and every band clearance in seconds.
- Settle by a written ruling whether H13 covers panels; critics have read it both ways.

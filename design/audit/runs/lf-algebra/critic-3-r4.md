# Critic 3, lane lf-algebra, round 4: narrow re-check

65 of 65 pages graded from the supplied renders, pupil beside key (`critic-3-r4.jsonl`). No render or gate was run and no code was changed. All 32 sampled pages score 8 or above, so the check was not widened.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages below 8 | Caps |
|---|---|---|---|---|---|---|---|
| `fractions:write_mixed_from_parts` (W) | **PASS** | 8 | 8 | 8 | 8 | 0 of 36 | none |
| `fractions:name_mixed_from_model` (N) | **PASS** | 8 | 8 | 8 | 8 | 0 of 29 | none |

Lowest score per criterion. Every answer, count and tick in the keys seen is right. The screen pages score 9 / 9 / 8 / 9. A True item's "The answer is" boxes are blank in the key by rule (PT-TOF-2; ruling of 2026-11-14), so they are not a defect.

## Old defects

| Defect | Result |
|---|---|
| T1 tail of the q on the rule, N Lesson L p1, pupil and key | **FIXED.** 3 px (0.5 mm) clear at 150 dpi, was 0; the first line keeps 5 px (0.8 mm) under the rule above it |
| m7 step labels wrap, m8 step 4 repeats the Say band, m9 captions not level (minor, same two pages) | NOT FIXED. They were scored 8 and are still scored 8 |

ROUND CAP: none. I measured the letter ink above and below every full-width rule on all 56 print pages: nothing touches.

The changed pages (Opener, Scripted Model p2, Lesson p1, both skills): lifting the words 0.6 mm pushed none of them into the rule above. The smallest gap is 4 px, on Scripted Model M p2.

## New defect in the option panel, for the lead to rule on

- **O1. N offers a setting that does nothing.** "Write the answer in: A number sentence" (`mnForm` eq) is shown for N, but `gen-fractions.js` line 136 always draws the diagram for the task `name`. No listed page shows it, so no page score carries it and the page verdict above stands.
  - Checked by loading `offeredOptionsFor('fractions', 'name_mixed_from_model')`: `mnForm` applies = true. For W it is false, so W hides it correctly.
  - Cause: `js/modules/skill-options.js`, `mnForm.appliesTo` excludes only `compose`. Fix: exclude `name` too, as `model.appliesTo` in the same block does.
  - The critic reports of rounds 1 and 2 noted that `mnForm` does not change these pages, but treated it as a way to save renders, not as a defect.

## New defects on the pages, minor, scored 8

- **m24, C3. Opener M and L, both skills, pupil and key (8 pages).** "Say:" stands about 1.6 mm (M) or 2.4 mm (L) higher than the words of its sentence, because the blanks make the sentence taller. The fix moves both parts by the same amount, so it did not cause this. Cause: `.ws-strip--say` in `css/sheet-kit.css` centres the two parts; align them on the text baseline.
- **m23, C3. N Lesson L p1 (2 pages).** The Say sentence still wraps with one word on line 2. It is clear of both rules but tight.
- **m18, C4. Pre-skill check, both skills.** The section instructions start about 3 mm right of where the other strips start.

Carried over: "Warm-up:" on W Lesson M p2 is still clear of its rule by 1 px only; captions are the smallest text and say "wholes" for 1; uneven padding in the mixed-number box; W More practice M and N Review M answers run 1, 2, 3 wholes like the item numbers; Stretch rows equal the number of ways; Scripted Model keys say "Name"; short bar sets are top-aligned at L and on screen.

## Rule 00, list 1: automatic checks that would have caught each finding

- O1: for every preset, each shown option value must change the drawing or the deal; fail a control that applies and changes nothing.
- m24: on every strip, compare the text baseline of the label with the first line of its sentence; fail over 0.5 mm.
- "Warm-up:" at 1 px: HEAD-CLEAR should ask for 2 clear px. It now fails only when both rows above the rule hold ink.
- m22: fail a page whose answers' wholes are 1, 2, 3 in order.

## Rule 00, list 2: speed-ups the round revealed

- One pixel scan of all rules, above and below, took seconds and settled T1 and its side effects on every page. It could run inside `ws-page-rules`.
- A 0.6 mm lift re-opened 26 pages and screens as "looks different". Minor kit fixes are cheaper when they travel together in one round.

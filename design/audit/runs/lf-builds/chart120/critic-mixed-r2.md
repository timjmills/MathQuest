# Independent critic, round 2 (narrow): chart_to_120 and hundreds_chart_fill lesson packets

## Verdict
- **A. Page 4, charts to 120 and 100, M and L, seeds 5 / 11 / 4242: PASS** (12 of 12 pages, with keys).
- **B. Page 3, same set: PASS** (12 of 12 pages, with keys).
- **C. Shorter charts (20 / 30 / 40 / 50), pages 3 and 4: FAIL** (0 of 10). C2 fails on every page; C3 also fails on hcf20 page 3 at M and L.
- **D. Page 2 at M, c120 and hcf100, all three seeds: no new fault.** Not rescored.

## Method
Every pupil page was read beside its key. The windows and orange answers of all 34 page-3 and page-4 sheets were transcribed and checked by script (/tmp/crit3/_m/v.py). Page 2 was checked by eye.
Results over the 34 sheets:
- key answers wrong: 0
- a missing number printed in another window of the page: 0
- blanks with no printed left, upper or (top row) lower neighbour: 0
- Score different from the number of answer places: 0
- Score over 20 at L: 0 (highest 18)
- repeated answers on c120 / hcf100, pages 3 and 4: 0
- cut or colliding ink: none seen

Foot = below the frame, share of the 236 mm body (892 px, ending near y 1020), same measure as round 1. Score 7 for a foot over 20 %, 6 at a third or more.

## Scores (C1 / C2 / C3 / C4, pupil + key)
| Page | Score /N | Foot | C1 | C2 | C3 | C4 | Result |
|---|---|---|---|---|---|---|---|
| c120 p4 M, s5 s11 s4242 | 22 | 3 % | 8 | 9 | 9 | 8 | pass |
| c120 p4 L, s5 s11 s4242 | 18 | 5 % | 8 | 9 | 8 | 8 | pass |
| hcf100 p4 M, s5 s11 s4242 | 22 | 3 % | 8 | 8 | 9 | 8 | pass |
| hcf100 p4 L, s5 s11 s4242 | 18 | 3 % | 8 | 8 | 9 | 8 | pass |
| c120 p3 M, s5 s11 s4242 | 26, 23, 23 | 8 % | 8 | 8 | 8 | 8 | pass |
| c120 p3 L, s5 s11 s4242 | 18, 17, 17 | 4 % | 8 | 8 | 8 | 8 | pass |
| hcf100 p3 M, s5 s11 s4242 | 15 | 8 % | 8 | 8 | 8 | 8 | pass |
| hcf100 p3 L, s5 s11 s4242 | 17, 18, 17 | 4 % | 8 | 8 | 8 | 8 | pass |
| hcf20 p3 M s6 | 20 | 28 % | 8 | **7** | **7** | 8 | fail |
| hcf20 p4 M s6 | 18 | 14 % | 8 | **7** | 8 | 8 | fail |
| hcf30 p3 M s6 | 30 | 8 % | 8 | **7** | 8 | 8 | fail |
| hcf30 p4 M s6 | 22 | 3 % | 8 | **7** | 8 | 8 | fail |
| hcf50 p3 M s6 | 30 | 8 % | 8 | **6** | 8 | 8 | fail |
| hcf50 p4 M s6 | 22 | 3 % | 8 | **6** | 8 | 8 | fail |
| hcf20 p3 L s6 | 12 | 46 % | 8 | **7** | **6** | 8 | fail |
| hcf20 p4 L s6 | 18 | 17 % | 8 | **7** | 8 | 8 | fail |
| hcf40 p3 L s6 | 18 | 4 % | 8 | **7** | 8 | 8 | fail |
| hcf40 p4 L s6 | 18 | 3 % | 8 | **7** | 8 | 8 | fail |

Why A and B pass: all answers are distinct, every blank follows a printed Step, the round 1 foot and answer-count faults at L are gone, and the digits fit their cells.

## Findings that fail a page
**F1. The partner skill goes past the short chart (C2, major; round 1 C4, still there).**
hcf20-s6-M, hcf30-s6-M, hcf50-s6-M, hcf20-s6-L and hcf40-s6-L, pupil-4, items 5 and 6: 8 tens and 9 tens, so 80 and 90 in lessons that stop at 20 to 50. Rule: LR-8, "each partner's numbers fit the lesson". This alone holds hcf40 p4 L at 7.
Fix: cap rods at top / 10. A 20 chart then has only 1 and 2 tens, so another partner may suit it better.
Check: rods x 10 is at most the chart's top number, for every chart option.

**F2. The same few numbers asked again and again (C2; LR-6 "no two answers alike", RUBRIC C2 "not six near-identical items").** No two windows now have the same whole answer set, which is better than round 1.

| Page | Blanks | Different numbers | Worst case |
|---|---|---|---|
| hcf50 p3 M | 30 | 13 | 25 is blank in all six windows; items 4 and 6 share 4 of 5 |
| hcf50 p4 M | 20 | 11 | items 3 and 4 share 15, 17, 24, 26 |
| hcf40 p3 L | 18 | 8 | 15 and 27 four times each |
| hcf30 p3 M | 30 | 10 | 6 and 15 five times each; four pairs of windows share 4 of 5 |
| hcf30 p4 M | 20 | 10 | items 1 and 2 share 6, 9, 17, 28 |
| hcf20 p3 M | 20 | 8 | 6 and 14 four times each |
| hcf20 p3 L | 12 | 6 | 6 and 14 three times each |
| hcf20 p4 M and L | 16 | 8 | 5, 7 and 16 three times each |

- **40 and 50 charts: avoidable.** They have 12 and 18 different 5-wide windows, and two non-overlapping column bands (1-5, 6-10). On hcf50 p3 no number ending in 8, 9 or 0 is ever asked. hcf40 p4 L (11 different of 16) shows a better deal is possible; its overlap costs nothing.
- **20 and 30 charts: overlap between 5-wide windows is unavoidable, but the choice of many such windows is not sound.** One full-width chart, as on hcf100 p3, could ask about as many different numbers with no repeats.
- hcf50 scores 6: p3 for the scale of an avoidable fault, p4 because F1 is there too.

Fix: 50 and 40, deal windows from separate column bands first; 30 and 20, use one full-width chart plus another task or fewer windows.
Check: per page, no number blank more than twice and no two windows sharing more than 2 blanks for charts of 40 or more; for 20 and 30, blanks at most 1.5 x different numbers.

**F3. Part-empty page 3 on the 20 chart (C3; LR-13 "no page foot over 20 %").**
- hcf20-s6-L-pupil-3 and key: frame ends at y 609, about 46 % empty.
- hcf20-s6-M-pupil-3 and key: ends at y 768, about 28 % empty, with item 5 alone in a centred half-width cell.

More windows would worsen F2; this needs a different layout or a second task.
Check: rendered foot over 20 % fails, run on every chart option at M and L.

## Notes, no score lost
- **N1. Steps strip on page 4 at M.** It heads the mixed page at M but is absent at L. The ruling quoted in the brief ("one routine's steps do not head a mixed page") reads as size-neutral. Lead to confirm M is intended.
- **N2. c120 repeats across pages (LR-5).** Guided on page 2 at M asks 95, 105, 115 on all three seeds, and page 3 chart 1 asks them again on all three seeds. At seeds 11 and 4242 chart 1 is the same five blanks (91, 95, 105, 111, 115). Under 25 % of the page. Check: Guided answers are in page 3's avoid set.
- **N3. c120 Guided stacks its three blanks in one column** on all three seeds, so only "Look left" works until a cell is filled; "Look up" and "Look down" are not separately practised.
- **N4. hcf100 page 3 has fewer answers at M (15) than at L (17-18)**, and at M most charts keep their blanks in one half.
- **N5. Page 4 at 100 and 120 repeats 0 to 3 answers from page 3.**
- **N6. Key for "Draw tens and ones"** sits 2-3 px off the pupil page (already noted in round 1).

## D. Page 2 at M
c120 and hcf100, seeds 5, 11, 4242: answers right, every blank solvable, no giveaway, Score matches. The 100 running over its box on hcf100-s4242-M-key-2 is the known guided chart cell width, not new. N2 and N3 are the only additions.

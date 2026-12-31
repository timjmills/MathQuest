# Independent critic: chart_to_120 and hundreds_chart_fill lesson packets

## Verdict
- **A. Mixed practice (page 4): FAIL.** c120 at M passes on all three seeds; hcf100-s4242-M passes. Every L page fails C3 (7); hcf100-s1-M and hcf100-s7-M fail C2 (7).
- **B. Pages 2 and 3, sample: FAIL.** Page 3 passes at M; at L it passes only on hcf100-s1. Page 2 fails.
- **C. Shorter charts: FAIL**, every packet, mainly C2.

## Method and what was checked clean
Pupil and key PNGs read side by side; every window and key answer transcribed, then checked by script.
- Every key answer is right (+1 along a row, +10 down) and every Score total equals the scored answer places.
- No window prints another window's missing number on the same page. No window is repeated on a page.
- Every blank is solvable by a printed Step, except two (finding C1).
- Mixed-page answers already asked on pages 2-3: c120 M 3/20, 2/20, 3/20; hcf100 M 3/14, 3/17, 2/15 distinct; L 1-2 per page.
- Purple step marks and orange key ink are allowed (INK-30, INK-31).
- Empty foot = below the frame, as a share of the 236 mm body (PG-2), measured on the 794 x 1122 PNG.

Reading choices that move a score: repeated answers cost a point at 25 % or more of a page's chart answers; a foot over 20 % scores C3 7, about a third or more scores 6; more than 20 scored answers at L scores C3 7.

## Scores (pupil + key; C1 / C2 / C3 / C4)
### A. Page 4
| Page | C1 | C2 | C3 | C4 | Result |
|---|---|---|---|---|---|
| c120 s1, s7, s4242 - M | 8 | 9 | 9 | 8 | pass |
| c120 s1, s7, s4242 - L | 8 | 8 | **7** | 8 | fail |
| hcf100 s1 - M | 8 | **7** | 9 | 8 | fail |
| hcf100 s7 - M | 8 | **7** | 8 | 8 | fail |
| hcf100 s4242 - M | 8 | 8 | 9 | 8 | pass |
| hcf100 s1, s7, s4242 - L | 8 | 8 | **7** | 8 | fail |

### B. Pages 2 and 3
| Page | C1 | C2 | C3 | C4 | Result |
|---|---|---|---|---|---|
| c120 p2 M (s1, s7, s4242) | 8 | **7** | 8 | 8 | fail |
| c120 p2 L (s1, s7, s4242) | 8 | **7** | **7** | 8 | fail |
| c120 p3 M (s1, s7, s4242) | 8 | 8 | 8 | 8 | pass |
| c120 p3 L (s1, s7, s4242) | 8 | 8 | **7** | 8 | fail |
| hcf100 p2 M (s1, s7, s4242) | **7** | **7** | 8 | 8 | fail |
| hcf100 p2 L (s1) | **7** | **7** | **6** | 8 | fail |
| hcf100 p2 L (s4242) | **6** | **7** | **6** | **7** | fail |
| hcf100 p3 M (s1, s7, s4242) | 8 | 8 | 8 | 8 | pass |
| hcf100 p3 L (s1) | 8 | 8 | 8 | 8 | pass |
| hcf100 p3 L (s7, s4242) | 8 | 8 | **7** | 8 | fail |

hcf100-s7-L page 2 was not opened, so it has no score.

### C. Shorter charts
| Page | C1 | C2 | C3 | C4 | Result |
|---|---|---|---|---|---|
| hcf20-s1-M p2 | 8 | **6** | 8 | 8 | fail |
| hcf20-s1-M p3 | 8 | **6** | **6** | 8 | fail |
| hcf20-s1-M p4 | 8 | **7** | **6** | 8 | fail |
| hcf30-s1-M p2 | **7** | **6** | 8 | 8 | fail |
| hcf30-s1-M p3 | 8 | **6** | **6** | 8 | fail |
| hcf30-s1-M p4 | 8 | **6** | 9 | 8 | fail |
| hcf50-s1-M p2 | **7** | **6** | 8 | 8 | fail |
| hcf50-s1-M p3 | 8 | **6** | 8 | 8 | fail |
| hcf50-s1-M p4 | 8 | **7** | 9 | 8 | fail |
| hcf20-s4242-L p2 | **7** | **5** | 8 | 8 | fail |
| hcf20-s4242-L p3 | 8 | **6** | **6** | 8 | fail |
| hcf20-s4242-L p4 | 8 | **7** | 8 | 8 | fail |
| hcf40-s4242-L p2 | **7** | **7** | **6** | 8 | fail |
| hcf40-s4242-L p3 | 8 | **6** | **7** | 8 | fail |
| hcf40-s4242-L p4 | 8 | **7** | **7** | 8 | fail |

## Findings: page 4 and the shorter charts
**A1. Empty foot on every L Mixed page (C3, SPACE).** c120-*-L-pupil-4: frame ends at y 796, about 25 % of the body empty. hcf100-*-L-pupil-4 and hcf40-s4242-L-pupil-4: y 816, about 23 %. Rule: LR-13, "no page foot over 20 %". Another chart row (about 250 px) does not fit in the space left, so either share the spare height among the rows (PT-MIX-4) or use a shorter partner row. Check: rendered foot over 20 % of the body fails, on every lesson part at M and L.

**A2. The same answers asked twice on a Mixed page (C2, VARIETY).** hcf100-s1-M-pupil-4: 35, 47, 55, 58, 65, 74 each asked twice (20 blanks, 14 numbers). hcf100-s7-M-pupil-4: 47, 57, 66, 79, 88 twice. Below the 25 % line, noted only: hcf100-s4242-M (14, 25, 55), hcf100-s7-L (66, 75), hcf100-s4242-L (55). Rule: LR-6, "no two answers alike". c120 has none, so a chart to 100 has room. Check: when the chart is 100 or more, the blanks of a page are all distinct.

**C1. Two blanks no Step can solve (C2, critical).** hcf20-s4242-L-pupil-2, item 4 (window 4-8 / 14-18): 4 and 14 are both blank in the first column. Neither has a left neighbour, and each one's only up or down neighbour is the other. The pupil must count back from 5, which no Step says. Check: every blank has a printed left neighbour, or a printed one above, or (top row) a printed one below. This is the only case found on the pages opened.

**C2. Neighbouring items with identical answers (C2, VARIETY).**
- hcf20-s4242-L p2: 4, 6, 14, 16 in the guided chart, item 3 and item 4.
- hcf20-s1-M p2: items 3 and 4 both 7, 9, 17, 19. p3: items 2 and 3 both 4, 6, 13, 16; 16 blanks, 6 numbers.
- hcf20-s4242-L p3: items 2 and 4 both 4, 6, 13, 16.
- hcf30-s1-M p3: items 1 and 3 identical. p4: items 2 and 3 identical. p2: 20 blanks, 9 numbers.
- hcf50-s1-M p2: items 3 and 4 identical. p3: items 3 and 4 identical; 30 blanks, 13 numbers.
- hcf40-s4242-L p3: 30 blanks, 10 numbers.

A 20 chart has only six 5-wide windows, so some overlap was accepted there; two identical answer sets on one page were not. A 40 or 50 chart has enough separate windows. Rule: LR-6; RUBRIC C2 "not six near-identical items". Fix: fewer windows, or one full-width chart as on hcf100 p3. Check: no two windows on a page share the same blank set; set a floor for distinct answers per chart length.

**C3. Part-empty pages (C3, SPACE).** hcf20-s1-M p3 about 48 % of the body empty, hcf20-s4242-L p3 about 46 %, hcf30-s1-M p3 about 35 %, hcf20-s1-M p4 about 34 %. hcf20-s1-M p4 holds 2 charts at M while the L page of seed 4242 holds 4. Rule: LR-13. Fix together with C2, since adding more overlapping windows would make C2 worse. Check: as A1, plus M never holds fewer items than L.

**C4. Partner numbers beyond the short chart (C2).** Page 4 asks for 5 and 6 tens (hcf20, hcf30, hcf50, seed 1) and 7 and 8 tens (hcf20, hcf40, seed 4242), so 50 to 80 in lessons that stop at 20 to 50. Rule: LR-8, "each partner's numbers fit the lesson". Check: rods x 10 is at most the chart's top number.

**C5. Too many answers at L (C3).** hcf40-s4242-L p3 has 30 scored answers. Also c120 p3 L (23, 23, 24) and hcf100 p3 L s7 and s4242 (22, 22). Rule: DN-1, "no page exceeds 20 scored responses at L". Check: Score total at L is 20 or less outside fact layouts.

Notes, not costing a pass: "1 tens" is printed as the answer line when there is one rod (hcf100-s7-M/L p4; seed 4242 p2). hcf100-s7-M p4 deals 1, 2, 3 rods in order. Both page 4 bands read "Number Sense", which does not name the skill. "Hundreds chart" stays in the title when the chart stops at 20. The draw-tens cells sit 2-3 px lower on the key than on the pupil page.

## Findings: pages that look long-established
**B1. Guided charts too narrow (C1, C3).** Two guided charts side by side (hcf100, hcf30, hcf50, hcf40 page 2) have cells about 41 px, 10.9 mm wide. Rule: SL-1, "chart cells are at least 12 mm wide". On hcf100-s4242-L-key-2 the answer 100 runs over both side lines and touches 99, and the pupil has to fit 100 in that box. Check: measured chart cell width 12 mm or more, and no answer wider than its cell on the key.

**B2. No first-step hint in Guided Practice (C2).** Every guided cell seen is fully blank, so Guided looks the same as Independent. Rules: LR-4 (cell 1 has step 1 done in grey) and PT-OPN-6 (first answer digit in trace grey). This is most likely older engine behaviour, not something from this change; it is the only reason c120 page 2 at M falls below 8. Check: guided cell 1 holds at least one trace-grey answer.

**B3. Page 2 at L loses Independent Practice (C3).** c120, hcf100 and hcf40 at L stop after Guided with about 26 % of the body empty, and the Score reads /2 for the warm-up only. PT-OPN-7 allows dropping the rows when they do not fit; LR-13 does not allow the empty foot.

**B4. Anchor chart steps differ from the lesson's steps (not scored).** Page 1 says "count on by 1" for each row; pages 2-4 say "Look left. Add 1. / Look up. Add 10. / Top row? Look down." Rule: LR-3. On hcf20-s1-M-pupil-1 each step row is also about two thirds empty (H13).

**B5. c120 Independent Practice drops to 1-30 (not scored).** All three seeds use the same two windows, 1-25 and 6-30, straight after a guided chart at 92-118.

# Independent critic, round 1: hundreds_chart_fill lesson packet, "Empty squares" = column, charts to 20-50, M and L

**Verdict: FAIL.** C2 = 7 on page 2 (30 M, 30 L, 40 L, 50 L, 50 M) and on page 4 (30, 40, 50, both sizes). The option's help text also fails (7). Pages 1 and 3 pass everywhere; band 20 passes on every page.

## Seeds
- **Pictures:** pages 1-4, pupil, one seed per band and size: 20-M-3020, 20-L-4020, 30-M-3030, 30-L-3030, 40-M-3040, 40-L-4040, 50-M-4050, 50-L-3050. Keys seen: 20-M-3020 and 50-L-3050 (pages 1-2), 40-L-4040 and 50-M-4050 (pages 3-4). Four extra pairs seen for F2: 30-M-7301, 30-M-7304, 50-M-7505 (pages 1-2), 30-L-7303 (pages 1 and 4).
- **Script:** the 16 supplied packets plus 70 more as transcripts (30, 40, 50: seeds band x 10 + 7001 to 7010, each size; 20: 7201-7205, each size). That is 12 packets per band and size at 30-50 and 7 at 20.
- **Default setting, to compare:** transcripts of 18 packets (30, 40, 50, three seeds a size), and 20 packets at band 30 for F2.

## Scores (C1 / C2 / C3 / C4, pupil + key, lowest over the seeds)
| Band-size | Page 1 chart | Page 2 teaching | Page 3 practice | Page 4 Mixed |
|---|---|---|---|---|
| 20-M | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 |
| 20-L | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 |
| 30-M | 8/8/8/8 | 8/**7**/8/8 (F2) | 8/8/8/8 | 8/**7**/8/8 (F3) |
| 30-L | 8/8/8/8 | 8/**7**/8/8 (F1) | 8/8/8/8 | 8/**7**/8/8 (F2, F3) |
| 40-M | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 | 8/**7**/8/8 (F3) |
| 40-L | 8/8/8/8 | 8/**7**/8/8 (F1) | 8/8/8/8 | 8/**7**/8/8 (F3) |
| 50-M | 8/8/8/8 | 8/**7**/8/8 (F2) | 8/8/8/8 | 8/**7**/8/8 (F3) |
| 50-L | 8/8/8/8 | 8/**7**/8/8 (F1) | 8/8/8/8 | 8/**7**/8/8 (F3) |

Option help text: C1 = **7** (F4).

## Findings

**F1. Major, C2 = 7. Page 2 at size L does not show the setting (30, 40, 50).**
- All 108 page 2 charts in 36 packets have two rows, with one empty square in each column. No chart has a run. Example 40-L-4040: 36, 38, 40; 11, 13, 15; 31, 33, 35.
- It looks like "Every other square in a row", which is a different setting.
- Page 1 models a run of two (15, 25, 35) and page 3 asks runs of 2 to 4. Writing a number and then counting on from it is the one new thing here, and the pupil gets no Guided or Independent try at it before page 3.
- Cause: `SHORT_RUNS.column[30|40|50].two` has `R: 2` (js/modules/gen-counting.js, about line 413).
- For an 8: page 2 at L uses three-row charts with two-square runs, as M does. The page has 13.7 % free at the foot. Two more rows of L squares (one in Guided, one in Independent) need about 34 mm and the foot is about 33 mm, so it is tight: a little height must come from elsewhere, for example the Warm-up. If only one fits, make Guided the three-row chart.
- Check: at bands 30-50 every column-setting chart on pages 1-4 has at least one column with two or more blanks.

**F2. Major, C2 = 7. A pupil chart can be the page 1 worked chart again, answers and all.**
- Same window and same four blanks, seen in the pictures: 30-M-3030 item 4 (17, 20, 27, 30), 30-M-7301 item 4 (18, 20, 28, 30), 30-M-7304 item 4 (12, 15, 22, 25), 50-M-7505 item 4 (28, 30, 38, 40), and page 4 item 1 of 30-L-7303 (17, 20, 27, 30). By transcript also 30-M-7303 on page 2.
- Rate: 4 of 12 packets at 30-M, 1 of 12 at 50-M, 1 of 12 at 30-L (page 4). None at 40 in 24 or 50-L in 12. None in 20 default-setting packets at band 30.
- The answers are printed on page 1, so the item checks nothing. This is the same fault as N1 and R1 (LR-5).
- For an 8: the page 1 chart counts as a used chart, and no later chart repeats its window with the same blanks. Better, share at most half.
- Check: compare the blanks in page 1's "Say" line with every later chart, over a seed sweep.

**F3. Major, C2 = 7. A page 4 chart is often wholly answered on page 3 (30, 40, 50, M and L).**
- All four blanks of one page 4 chart are also blank on the page 3 chart in 27 of 72 packets (38 %):

| | M | L |
|---|---|---|
| 30 | 4 of 12 | 6 of 12 |
| 40 | 3 of 12 | 4 of 12 |
| 50 | 5 of 12 | 5 of 12 |

- Examples: 30-M-3030 (11, 14, 21, 24), 50-M-4050 (13, 15, 23, 25), 50-L-4050 (the same).
- The default setting did this in 3 of 101 packets (critic-short-r3-mixed, m1) and it was minor there because it was rare. Here it is half of the chart work on page 4 in more than a third of packets.
- For an 8: a page 4 chart shares at most one empty column with the page 3 chart (the half limit, applied to page 3 too).
- At L, 40 of 72 page 4 charts also take two of the three blanks of a page 2 chart (40-L-4040: 11 and 13 of 11, 13, 15). Check this again after F1 is fixed.

**F4. Help text of "Empty squares" (js/modules/skill-options.js, id `gaps`): not true everywhere and hard to follow. C1 = 7.**
- Not true: it says a run down a column needs three rows and only the chart to 20 loses it. Page 2 at L on charts to 30, 40 and 50 also has two rows and no run (F1).
- Contradicts itself: "a run stays one square in from the edge, so a printed number stands at each end", then "a run can reach the edge" in a lesson. At 30-50 the run always reaches the bottom row, with no number below it.
- "every empty square is read from the number to its left, or above it" is not true for the chart to 20 with this setting. It prints scattered squares and needs "Top row? Look down."
- Too much for a teacher: seven sentences covering four settings. "The whole chart with every other square varies from page to page" says nothing useful. "its windows all sit on the same three rows ... without one window giving another's answer away" is a builder's reason.
- For an 8, after F1 is fixed, short lines such as: "Row: count on by 1. Column: count on by 10. Every other square: one printed, one empty. The chart to 20 is too short for a column run, so it gets scattered squares. The chart to 120 gets scattered squares in place of a row run."

## Checked and clean
- Answers: 0 wrong in the 86 packets. The key's printed answers match the transcript in all 16 supplied packets. Page 1 number sentences are true on the eight packets seen.
- At 30-50 every empty square has the number 10 less in the square above, printed or just written. The Steps (look up, add 10, write) are the ones needed, and page 1 teaches the same move.
- No chart prints another chart's answer on the same page (pages 2, 3, 4). No "10 more than" answer is an empty square of the page 3 chart. No repeated sentence or ten-and-ones item on a page.
- No number is asked more than twice on a page; the six-times fault is gone.
- No half-empty page. Largest foot at 30-50: 15.8 % (page 3, 40-M). At 20-M: 20.6 % by my measure on page 4, the accepted default page.
- Band 20 prints the default scattered squares with the default Steps. That is the right choice: a run is impossible on two rows.
- Legibility: nothing new that is small, thin or faint against the accepted pages.

## Remarks (not blocking)
- **m1.** Page 2 at M asks all four Guided blanks again in Independent, in every packet (30-50), so 4 of the 8 Independent answers are already written above. The default does the same at 20 and 30 and was accepted. At 40 and 50 there are other rows to use, and the default at 40 repeats none.
- **m2.** Page 2 at 50-M stays on 1-30 in 7 of 12 packets (both supplied seeds), under the title "a chart to 50". Page 3 does reach 50.
- **m3.** All four page 1 panels carry the same caption, numbered 1 to 4. It is true (one move, four times), but the numbers read like four steps, while the Steps list has two.
- **m4.** Already recorded for the default and unchanged: "1 tens", no Steps strip on some page 4s, the page 1 charts out of line at 20.

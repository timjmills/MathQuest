# Independent critic, short charts round 2 (narrow re-check): hundreds_chart_fill lesson packet, band 40 and band 50

**Verdict: FAIL, on page 4 only (C2 = 7: it can reprint page 2's charts exactly). Pages 1, 2 and 3 PASS at both bands and sizes. Both round 1 failures (P1, P2) are fixed.**

## Method
| Band-size | Seeds rendered |
|---|---|
| 40-M | 301, 305, 307 |
| 40-L | 302, 306, 308 |
| 50-M | 303, 309, 311 |
| 50-L | 304, 310, 312 |

- Pages 1 and 3: all 12 pupil pages opened at 110 dpi. Page 3 keys read for all 12. Page 1 keys: 4 opened, all 12 compared by pixel (same as the pupil page, as every blank is worked).
- Pages 2 and 4 (sample): pupil pages at seeds 301-304; keys at seeds 301-304, 307 and 312.
- By script on all 12: page 1 number sentences, page 3 more/less key answers, empty bands. 0 wrong answers.
- Page 4 against page 2: item transcripts of the 12, plus 12 more packets read as transcripts only (40-M 401, 404, 407, 410; 40-L 402, 405, 408, 411; 50-M 403, 409; 50-L 406, 412).
- Fallback font and the wraps it causes are not counted.

## Scores (C1 / C2 / C3 / C4, pupil + key; lowest over the seeds)
| Band-size | Page 1 chart | Page 2 teaching (sample) | Page 3 practice | Page 4 Mixed (sample) |
|---|---|---|---|---|
| 40-M | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 | 8 / **7** / 8 / 8 (from transcripts 401, 404) |
| 40-L | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 | 8 / **7** / 8 / 8 |
| 50-M | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 | 8 / **7** / 8 / 8 (from transcript 311) |
| 50-L | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 | 8 / 8 / 8 / 8 |
| Minimum | 8 | 8 | 8 | **7** |

## Round 1 findings, checked again
| Finding | Now |
|---|---|
| P1 empty bands on page 1 at 40 (H13) | **Fixed.** Four panels. Largest empty band in any panel: 15 % of its height at 40, 11 % at 50 (limit 30 %). |
| P2 "count on" where nothing is printed to the left | **Fixed, 12 of 12.** Panel 1 is a first-column top-row blank solved by "Look down. Take away 10."; panels 2 and 3 look left; panel 4 looks up. Each source number is printed. The three moves use the same words as the Steps on pages 2-4. |
| N1 near twins between pages 2 and 4 | **Open, and worse than reported: exact copies.** See R1. |
| N2 rods in counting order | Open at 302, 307 (1, 2, 4) and 309 (1, 2, 3). |
| N3 "1 tens" | Open (301 and 312 page 2; page 4 of several). |
| N4 no Steps strip on page 4 at 50-L | Open. |
| N5 same instruction printed twice on page 3 at 50 | Open. |
| N6 only two sentences on page 3 at 50-L, both about 10 | Open. |
| N7 "1 less" not in the Steps | Closed: no "1 less" item in 12 packets. |
| N8 thin blanks on page 1 at 50 | Closed: heavy frames everywhere. |

## Finding that fails a page
**R1. Major, C2 = 7. Page 4 reprints charts from page 2: same window, same blanks, same answers.**
- 40-L-302, seen on the pages: page 4 item 3 is page 2 item 4 (2, 4, 11, 15), and page 4 item 4 is the Guided chart (7, 9, 18, 20). Half of the page's charts are copies.
- 40-L-306: item 2 is the Guided chart (7, 9, 18, 20).
- 50-M-311: item 2 is a page 2 chart (3, 5, 12, 14, 25).
- Transcripts only: 40-M-401 (28, 30, 37, 39), 40-M-404 (2, 4, 11, 13), 40-L-408 (28, 30, 36, 39).
- Total: 6 of 24 packets, 7 charts. None at 50-L in 5 packets.

The pupil can copy the answers from page 2, so those items check nothing. Round 1 scored partial overlap as minor; it saw 3 of 4 blanks shared, not whole copies. A shifted copy of a Guided window already failed C2 on this chart in critic-blanks-r4 (F2).

The brief did not list page 4 as changed, so this fault probably predates this fix; I did not check the older build.

For an 8: page 4 never deals a window with the same blank set as an earlier page, and shares at most half of its blanks with the page 2 chart of the same window. Check: compare page 4 with page 2 over a seed sweep at every band and size.

## New minor notes (no page brought below 8)
- **M1.** Page 1 teaches "Top row?" first; the Steps on pages 2-4 list it third. Same words, different order and numbers.
- **M2.** Page 1, top two panels: the charts sit about 28 px (at 110 dpi) out of line because caption 1 wraps to three lines. The fallback font may cause some of it; check in Andika.
- **M3.** Page 3 at L: "1 more than 1 is __." leaves 28 % of the row empty on each side, close to the 30 % limit. Check in Andika.
- **M4.** Page 3: a wide gap sits between the answer line and the full stop.

## Verdict
**FAIL** under the "one 7 anywhere" rule, for R1 on page 4. Pages 1, 2 and 3 pass and need no re-grade unless they change.

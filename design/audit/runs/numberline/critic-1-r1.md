# Lane numberline, round 1, critic 1: number_sense:number_line_scales

Start: Fri Jan 1 14:26:49 UTC 2027. End: Fri Jan  1 14:32:07 UTC 2027.
Graded from the pictures of golden set numberline-r1-c1 (130 pages and screens, every one looked at). No gate was run and nothing was rendered: this review says nothing about gate results.
Trial rule: critic-white-space-trial.md. Scores are given as if there were no trial.

## Verdict: FAIL

number_sense:number_line_scales: FAIL (list A is not empty). The full 8/10 rule would also have failed it: **yes**, because of D1 to D5 (list A) and D6 to D8 (list B).
If only list B were left, it would have been a TRIAL PASS.

| Criterion | Lowest | Where |
|---|---|---|
| C1 Ease | 7 | card and quiz with small numbers (D5) |
| C2 Educational value | 7 | D1, D2, D3, D4 |
| C3 Spacing | 6 | scripted model (D6) |
| C4 Standard | 7 | card and quiz under the digit floor (D5) |

No cap was applied. 46 of 130 pages have a score under 8; 40 still do if C3 is left out.

Every printed answer was worked out from the drawn line and compared with its key: all are right.

## List A (blocks)

| No. | Criterion | Pages | Seen against expected | Fix | Check that would have caught it |
|---|---|---|---|---|---|
| D1 | C2 | independent M, options ca1e4df2 (mark) and 2ed61dcc (all tasks), pupil and key; the same two on the card | The number to mark is always printed at the middle of the line. Item 1: "50" stands at x 620 px, its own mark at 616 px, 0.7 mm off, so the arrow drops straight down. Elsewhere the number stands over a wrong mark: 94 over 95, 78 over 75, 40 and 70 over 50, 89 over 85, and 30 and 40 over 50 on the cards. Expected: its place on the page says nothing about the answer | Print it at the left of the cell, clear of the line | For mark items: fail when the printed number overlaps the line's width |
| D2 | C2 | error analysis M (60 for 40) and L (30 for 70, its only wrong item); True or False M (10 for 90) and L (49 for 41, 40 for 60); Reason It L (22 for 28); with keys | The wrong answer is counted from the other end on a line numbered at every mark. The wrong number is already printed under a mark far away, so it is not a believable mistake there. Off by one (14 for 13, 86 for 85) and "each space is 1" (2 for 20) are real | Use wrong-end only when the line is numbered at some marks or at its ends | Wrong answer printed on the line, more than one mark from the arrow: FAIL |
| D3 | C2 | scripted model L, both pages, with keys | The worked line is 0 to 100 with the arrow one space from 0: "Count 1 space from 0: 10". Counting several spaces is never shown | Model items at 3 spaces or more | Model item with the place under 3: FAIL |
| D4 | C2 | pre-skill check M and L, with keys | Starts with hundreds, tens and ones of 3-digit numbers (116, 797, 906 ...), harder than lines to 100. At M row 5 "27 _ _ 30 31" is answered by row 7 "27 28 29 30 _"; at L rows 5 and 7 share 27 and 28 | Keep prerequisites inside "Numbers to"; no two rows sharing an asked number | Prerequisite numbers over the band; an asked number printed in another row |
| D5 | C1, C4 | card at 1280, 1366, 1024, 820 and quiz at the default choice; 13 of the 20 option cards at 1280 | See "Screen numbers" below | See below | SCREEN-DIGIT, which is already red on it |

Coverage gap, also to close before a pass: the card offers dark mode and big board, and both are "not rendered" in the set. They are ungraded.

## List B (white space only, recorded)

| No. | Pages | Measured | Cause | Fix | Check |
|---|---|---|---|---|---|
| D6 | scripted model M and L, pages 1 and 2, with keys | foot empty 44.6 / 47 % (M), 41.8 / 44.3 % (L); each panel 19 to 23 % empty | four short panels spread over two pages | close the panels to their content; all four on one page at M | foot over 25 % while the next page's content fits |
| D7 | error analysis L, with key | foot 34.1 % | 2 items; a third 74 mm row fits | 3 items | same |
| D8 | guided L page 2, with key | foot 29.2 % | 3 tries; a fourth fits | 4 tries | same |

Nits, score unchanged at 8: lesson page 1 panels 2 and 3 about 27 % empty (N2); opener M foot 20.7 %; lesson M page 2 20.9 %; pre-skill M 21 %. Not white space: the modelled arcs are solid grey where RP-52 asks for dotted (N1).

## The lead's questions

1. **Do two numbers read as one? No.** Tightest measured: "90 100" at L 29 px = 4.9 mm, 0.58 em (floor 0.4 em, 2 mm); card at 1280 20 px at 33.5 px type = 0.60 em; worksheet 21 px.
2. **Is an answer given away? Yes, twice:** D1 by the printed number, D4 by another row. The gap at the arrow tells nothing the arrow does not; on "mark" items several numbers are left out, so the gap is not the answer. Hints do not give answers.
3. **Is the estimate range fair and on the key? Yes.** The exact place plus or minus one tenth of the line, printed as "60" with "50 to 70 is right". It does accept halfway itself (50) for an arrow at 60.
4. **Do the steps match the task? Yes on every page in the set.** Those pages all use the "read" task. Lesson, guided and model pages of the other three tasks were not in the set; their steps were read in the code only.
5. **Screen numbers: refused.** See below.
6. **Do error pages use real mistakes? Partly.** See D2.

### Screen numbers (D5)

The default line, 0 to 100, shows 33.5 px numbers against 56 (1280, 1366) and 48 (1024, 820): 60 % and 70 % of the floor. Parts of 100 and lines to 20 and 50 show 39 px. Reasons for refusing:
- the numbers are what the pupil reads to do the task, and it is the default choice, not a rare one;
- at 1280 and 1366 the cell stops at 720 px inside a card about 1160 px wide, so there is room;
- the standard already widens the card for number charts for this very reason (SP-12a).
Sound: lines numbered at the ends or every 5th mark, estimates, four or five spaces to 100, 10,000 and 100,000 show about 57 px; 0 to 1,000,000 shows 53 px, just under, not counted against it here. The worksheet (34 to 42 px) passes its 29 px floor.
Fix: let the card and quiz widen for this drawing, then number every 2nd mark where 56 or 48 px still does not fit, on paper as well so both match. If the owner prefers a lower floor for number lines, that is a rule change for the owner, not a pass from a critic.

## Looked at and not scored as defects

- True or False: a True item's sentence stays blank on the key. Shared design (PT-TOF-2, lead ruling 2026-11-14).
- Scripted model key is identical to the pupil page. Shared design (PT-KEY-7).
- Process note: briefs/numberline.md holds only the lead's first ruling on number size; the signed card and the status file cite a second one.

## Rule 00 lists

**Automatic checks to add:** number over the line on mark items (D1); believable wrong answer on numbered lines (D2); model item at 3 spaces or more (D3); prerequisites inside the band and no shared asked numbers (D4); foot over 25 % while another item fits (D6 to D8); "not rendered" hosts that the card offers stop the review set.

**Speed-ups:** do not send a lane to a critic while SCREEN-DIGIT is red without a ruling: get the ruling first. Put lesson, guided and model pages of every task in the set, or the review cannot judge their steps. Run D1 to D4 as data checks in maths-first, before drawing.

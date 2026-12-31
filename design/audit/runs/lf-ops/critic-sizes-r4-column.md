# Narrow re-check: mult_4by1_column, mult_3by2_standard, mult_2by2_standard
Renders: /tmp/s/g2/{cM,cL} and /tmp/s/scr2 (31 Dec 05:36-05:38). Scores are C1/C2/C3/C4.

## Verdict
Own content and drawing: PASS on all three. Strict RUBRIC ("one 7 is a fail"): FAIL on all three, only from SHARED items S1-S3 below. The lead decides whether those hold these skills.

## Previous findings
| # | Status | Evidence / new scores |
|---|---|---|
| F1 missing carries on 4by1 keys | FIXED | all strips filled; review, mixed, lesson M 9/9/8/8; opener, guided 8/8/8/8 |
| F2 review title cut at "by" | FIXED | "Review: multiplying 3-digit by 2-digit numbers"; 8/8/8/8 M and L |
| F3 lesson Practice and review band | FIXED | empty under strip 11-13 % (was 32-34 %) |
| F4 test M, L side bands | FIXED | 3 columns, 6 items; left 26 % (2by2 M), 21 % (3by2 M), 20 % / 14 % (L); 8/9/8/8 |
| F5 guided L over 2 pages | FIXED | one page, 5 tries, foot 7.5 % |
| F5 lesson L p2, 3by2 | OPEN | 30.5 % empty (was 32.1 %): S3 |
| F6 model never regroups in tens row; grey marks | FIXED | 487 x 56 (tens carries 4, 3) and 49 x 78 (6); earlier marks black |
| F7 guided Model with a zero ones digit | FIXED | 59 x 36 |
| F8 no trace in Guided cell 1 | FIXED | lesson and opener, first partial traced |
| F9 vocabulary ambiguous | FIXED | 124 x 23, 372 + 2,480; the placeholder 0 is ringed |
| F10 first focus | FIXED | ones box of partial row 1 on card, quiz, worksheet (picture only; typing not tested) |
| F11 line repeats the problem | FIXED | "Multiply." on every host |
| F12 quiz 1024 strip under the bar | OPEN | S1 |
| F13 broken carry strip | FIXED | one outline at 1280, 1366 and quiz 1280 |
| F14 scripted-model key says Name / Form A | OPEN, SHARED, role outside the RUBRIC bar | C4 7 |
| F15 blank width follows the answer | OPEN, SHARED | word-problems 4by1 and 2by2 C2 7; true-false 2by2 C2 7 (outside the bar) |
| F16 stretch, F17 pre-skill-check | NOT RENDERED | outside the RUBRIC bar |
| F17 true-false L, 3by2 / 2by2 | OPEN, outside the bar | 45 % of the page empty |

## Findings below 8
S1. quiz-1024, 3by2 and 2by2: 8/8/7/8. SHARED host. The Previous / Next bar covers the bottom edge of the final answer strip and the cell border at rest (bar top y = 705). Scrolling should clear it (page is 867 px high); not tested.
  Why SHARED: css/play-compact.css:252 pins .qt-nav for every student quiz; any cell this tall meets it.
  Fix: at short tablet heights shrink the quiz header/gaps by about 20 px, or cap the cell height to the free space.
S2. lesson-p2 at L, 4by1, Warm-up cell 2 (5 x 11): NEW, 8/8/6/8 (H13). The small fact sits in a row sized for 777 x 4; 36 % of the cell is empty below the answer on the key (54 % on the pupil page, writing room included). At M it is 28.5 %, under the cap. The same cell was in the earlier render; the last round missed it.
  Why SHARED (inferred): the lesson composer puts two fact heights in one stretched row; LESSONS_LEARNED N-r5-1 records a similar warm-up finding as the engine's. No live sibling page was opened.
  Fix: centre the shorter item in its row, or deal warm-up items of one height.
S3. lesson-p2 at L, 3by2: 8/8/7/8. 30.5 % of the page is empty because Guided does not fit and moves to p3. Borderline: the repo's own lesson check (EB-LFIT) allows up to 35 %, so the lead may accept it.
  Fix: tighten the vocabulary and warm-up rows, or move the Guided band's first part up.
S4. word-problems, 4by1 M and L, 2by2 M and L: 8/7/8/8. SHARED (role composer, inferred). The number box is narrower for 966 than 3180, for 7064 than 18625, so its size hints the answer length. The RUBRIC scope note does not name this role; the signed card offers it.
  Fix: one box width per page, from the widest answer.

## All other rendered pages and hosts in the bar: 8 or better
- lesson: 4by1 M, 3by2 M, 2by2 M and L 8/8/8/8. test, review, mixed-practice: at least 8/8/8/8, all skills, M and L.
- card (4 widths), worksheet (3 widths), quiz 820 / 1280: at least 8/8/8/8.

## Arithmetic
135 worked items read off the keys and models (56 one-row, 79 two-row) were recomputed: products, both partial rows, every carry box. 0 mismatches. The unboxed test, story and true-false answers were also recomputed: 0 errors.

## Minor (8, not a fail)
- The ring round the placeholder 0 touches the 8 beside it.
- 4by1: the leftmost (TTh) carry box is never used, on any page.
- 3by2 opener Guided still deals x 11 and x 10; 3by2 lesson L Independent has two of three multipliers ending in 0.
- 2by2 review L has no Mixed Review band.

## Coverage
- Full size: M lesson keys (all 9 pages), 4by1 L lesson-key-p2, 3by2 L lesson-p2, screens 3by2 quiz-1024, 2by2 card-1366, 4by1 card-1280, worksheet-1280 of 4by1, 2by2 and 3by2 (the last slightly reduced).
- NOT at full size: M lesson pupil pages, the other L lesson pages, and all other roles, read on contact sheets at roughly 650 px a page. The brief's full-size rule was not fully met.
- worksheet 820 / 1024: rows 1-2 of the long-multiplication skills and all of 4by1 read at about 780 px wide. Touch targets read from meta.json: no answer box under 48 px, no control under 44 px.
- independent is not in g2: read from the earlier /tmp/s/col-M and col-L (04:43); clean there, and the 12 lesson/test key pages compared are byte-identical between the two sets. more-practice was not rendered in either.

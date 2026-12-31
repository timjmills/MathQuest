# Narrow re-look r5 (independent critic)
Scores are C1/C2/C3/C4. Pass = 8+ on each, inside the RUBRIC bar (practice, quiz, lesson, three screen hosts).

| Skill | Verdict | Lowest page / host in the bar | Scores |
|---|---|---|---|
| area_model_4by1 | PASS | worksheet 820 / 1024 / 1280 | 8/8/8/8 |
| area_model_2by2 | PASS (screens only) | worksheet | 8/8/8/8 |
| mult_3by2_standard | PASS | lesson p2 L | 8/8/8/8 (C3 borderline, S3) |
| mult_2by2_standard | PASS (screens only) | quiz-1024 | 8/8/8/8 |
| mult_4by1_column | FAIL, by a measured cap, 1.1 mm over | lesson p2 M, Guided Practice | 8/8/6/8 (H13) |

## The listed items
- N1 FIXED. Side number to model line is 8-9 px on all six items at 1280 (was 1-2); 820 and 1024 look the same.
- S1 FIXED. quiz-1024, 3by2 and 2by2: strip ends y 682, cell border 694, bar starts 705. Top is not cramped: 15 px above the digits, "Multiply." clear of the Skip button, nothing cut.
- S2 FIXED. L cell 2 is now 27 x 5, same height as 777 x 4: about 10 % empty under the key's answer. M: all four cells end on one line, about 15 % empty.
- S3 UNCHANGED (pixels match r4). 30.5 % by the r4 measure, under the repo's 35 % limit; Guided would not fit. C3 8, borderline. Not a fail.
- S4 does NOT put any of these skills below 8. (a) Word problems is not in the RUBRIC scope list. (b) On its merits I score it C2 8, not the 7 of r4: the width hints how many digits, not the answer. 3by2 and area 4by1 (M) show equal boxes anyway. Still worth fixing in the shared code.

## Findings below 8
R5-1. M/mult_4by1_column/lesson-p2.png and key, Guided Practice, both cells. C3 6 (H13, class SPACE). Severity: critical by rule, small to the eye.
  Wrong: 81 of 256 px empty under the answer strip = 31.6 %; the limit is 30 %. The five-step Steps column sets the row height. L is 28.8 %.
  Not new: r4 has the same line positions and scored it 8; that critic (and the brief) missed it.
  Fix: make the row at least 6 px (1.6 mm) shorter by tightening the gaps in the Steps column at M; 3 mm gives a margin.
  Check: EB-BAND on the Guided cells inside a lesson page, measured from under the band label to the cell foot. I did not run the gate, so I do not know why it did not flag this.

R5-2. M and L/area_model_4by1/pre-skill-check-p1.png and key, footer. OUTSIDE the bar. C4 7, minor.
  Wrong: the footer lists "+53" skills, "Grade 2-4" and "+18" standards over three lines, and the page number "1/1" prints on the copyright line. The page has only three skills.
  Likely cause (inferred): the footer counts the Quick review's candidate pool although no review band was printed.
  Fix: build the footer from the items printed, and keep it to one line.
  Check: footer skill count = skills on the page; no two footer text boxes overlap.

## Nits (8, not a fail)
- area 4by1 worksheet item 5 has a wider answer box (128 against 110 px) because its answer has five digits; same on its lesson pages. Same shared cause as S4.
- area 4by1 / 2by2 card says "Use the area model to find ..." and repeats the problem; quiz and worksheet say "Multiply."
- Pre-skill 4by1 M: digits in 1-4 are larger than in 5-10. L item 8 (fact family) has no instruction of its own.
- Only 4by1 column shows a Quick review band; 3by2 L has about 17 % of the page free without one.
- Quiz Q1 is 300 x 85 and 10 x 88: weak first items for regrouping.
- Lesson p1 model 4by1, step 1: 33 % empty, but later steps use that room (the PT-MOD-3 idea), so not scored.

## Arithmetic
54 products from the opened keys and word-problem keys recomputed by script: 0 wrong. Carry strips of the six 4by1 practice items by script: right. Partial rows, other carries, the clock and the perimeter by eye: none wrong.

## Coverage
- Opened at full size: the target pages, the pre-skill keys (all five) and three of the pre-skill pupil pages; most named screens. worksheet-820 of area 4by1 and worksheet-1280 of 3by2 were slightly reduced.
- Lesson keys side by side at full height; area 4by1 L p1, p2, p7 reduced. Other lesson pupil pages not opened.
- Remaining cards, quizzes and worksheets on contact sheets. Not opened: worksheet-820 of 3by2 and area 2by2, worksheet-1024 of the three column skills, card-1024 except 3by2, card-1366 of 2by2, 4by1 and area 4by1, card-820 of 3by2, 4by1 and area 2by2, quiz-1024 of area 2by2.
- No print of 2by2 or area 2by2, and no M print of 3by2, in the r5 set. Test, practice and mixed pages not re-graded.
- Touch sizes from meta.json (4by1, 3by2, area 4by1; 820 / 1024): nothing listed under 44 px. No sideways scroll on any host.

# Re-look r6: mult_4by1_column lesson, R5-1 (pictures /tmp/s/r6)
**PASS. Lesson M 8/8/8/8, L 8/8/8/8.** This replaces the FAIL in the table above; the skill now passes.
- R5-1 FIXED. Empty under the Guided strip: M 64 of 239 px = 26.8 % in both cells (was 31.6 %); L 71 of 281 px = 25.3 % (was 28.8 %). Limit 30 %. Same on the keys.
- p1: only the Rule text changed (pixel compare with r5, pupil and key, M and L). It sits centred on one line.
- p2 M: only the foot of the Guided / Steps band moved. p2 L: the freed height was shared out; Warm-up and Guided moved 4-11 px. Nothing cut, touching or cramped.
- p3: identical to r5, pupil and key, M and L. Problems and answers on p2 are unchanged, so the r5 arithmetic check stands.
- Wording: "Multiply, then add on!" uses the same "Add on" as steps 2-4. It no longer says WHAT is added; the p1 captions still do ("+ 1 regrouped"). Nit, C2 stays 8.
- Nit, not new: "on." stands alone on a line in step 2 (M) and step 4 (L, and p1).
Scope: the lesson packet only. Other pages that may print the chant (opener, guided, scripted model) were not in this set.

# Critic report: mult_4by1_column, mult_3by2_standard, mult_2by2_standard. VERDICT: FAIL

Scores are C1/C2/C3/C4. Signed capacity rulings were not scored. Paths are under /tmp/s/g/{cM,cL}/multiplication__<skill>/ and /tmp/s/scr/.
Arithmetic: every product, partial product and total read on the keys is right. The key fault is missing carries (F1).

## Scores
| Role | 4by1 M | 4by1 L | 3by2 M | 3by2 L | 2by2 M | 2by2 L |
|---|---|---|---|---|---|---|
| lesson | 8/6/8/8 | 8/6/8/8 | 8/7/6/8 | 8/7/7/8 | 8/7/6/8 | 8/7/6/8 |
| independent | 9/6/8/8 | 9/6/8/8 | 8/9/9/8 | 8/9/8/8 | 8/9/9/8 | 8/9/6/8 |
| more-practice | 9/6/8/8 | 9/6/8/8 | 8/9/9/8 | 8/9/8/8 | 8/9/9/8 | 8/9/6/8 |
| test | 8/8/8/8 | 8/8/8/8 | 8/8/6/8 | 8/8/8/8 | 8/8/6/8 | 8/8/6/8 |
| review | 9/6/8/8 | 9/6/8/8 | 8/7/8/6 | 8/7/6/6 | 8/7/8/6 | 8/8/8/6 |
| mixed-practice | 9/6/8/8 | 9/6/8/8 | 8/9/8/8 | 8/9/8/8 | 8/9/8/8 | 8/9/8/8 |
| guided | 8/6/8/8 | 8/6/8/8 | 8/8/8/8 | 8/8/6/8 | 8/7/8/8 | 8/7/6/8 |
| scripted-model | 8/8/8/7 | 8/8/8/7 | 8/8/8/7 | 8/8/8/7 | 8/8/8/7 | 8/8/8/7 |
| opener | 8/6/8/8 | 8/6/8/8 | 8/7/8/8 | 8/7/8/8 | 8/7/8/8 | 8/7/8/8 |
| pre-skill-check | 8/8/8/8 | 8/8/7/8 | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 |
| true-false | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 | 8/8/7/8 | 8/7/8/8 | 8/7/7/8 |
| reason-it | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 | 8/8/8/8 |
| word-problems | 8/7/8/8 | 8/7/8/8 | 8/8/8/8 | 8/8/8/8 | 8/7/8/8 | 8/7/8/8 |
| stretch | 7/6/6/8 | 7/6/6/8 | 7/7/6/8 | 7/7/6/8 | 8/8/6/8 | 8/8/6/8 |
Error analysis: out of the bar (RUBRIC scope note), looked at, not scored.

| Host | 4by1 | 3by2 | 2by2 |
|---|---|---|---|
| card 820 | 8/8/8/8 | 7/7/8/7 | 7/7/8/7 |
| card 1024 | 8/8/8/8 | 7/7/8/7 | 7/7/8/7 |
| card 1280, 1366 | 8/8/8/7 | 7/7/8/7 | 7/7/8/7 |
| worksheet 820, 1024, 1280 | 8/8/8/8 | 8/8/8/7 | 8/8/8/7 |
| quiz 820, 1280 | 8/8/8/8 (1280: C4 7) | 8/8/8/7 | 8/8/8/7 |
| quiz 1024 | 8/8/8/8 | 8/8/7/7 | 8/8/7/7 |

## Findings
F1 (C2, 4by1) Carries missing on keys. PNG: every 4by1 key with a carry strip (independent, more-practice, review, mixed-practice, guided, opener, lesson-key-p3; the Mixed Review rows and lesson warm-up of the other two skills too).
 - 4578 x 9 = 41202 is keyed with four empty carry boxes. The guided Model 6393 x 8 and opener Model 1223 x 4 also show no carry while the Steps say "Regroup to the next place". The lesson's own Guided key does fill them, so the packet disagrees with itself.
 - Rule: WDS AK-2, owner 2026-09-25 (carry digits on EVERY key), and card section 3. Pupil: the model omits the step this skill is about; the teacher cannot mark the working.
 - Fix: the stack cell writes multiplication carries in states `answered` and `traced`, as it does for add/subtract and as long-multiplication does. SHARED: same stack cell as mult_2by1 / mult_3by1 (inferred from their Mixed Review rows here).
 - Machine check: yes. On a key, any column with a carry must have a filled box.
F2 (C4, H17; 3by2 and 2by2 review M+L) Title "Review: multiplying 3-digit" / "Review: multiplying 2-digit": cut at "by", not a phrase, and it names the wrong thing.
 - Cause: reviewTitle() in js/modules/sheet/roles/review.js shortens at "by". Fix: drop the trailing "(...)" first, or never cut at "by". Check: a title may not end in "N-digit". SHARED engine.
F3 (C3, H13) lesson-p3 at M, 3by2 and 2by2: 32 % of each cell is empty under the answer strip. 3by2 review L row 1: 34 %.
 - Fix: cap the row at its measured height + 3 mm. Check: EB-BAND on these pages (long-multiplication is in ROW_STRETCH_EXEMPT).
F4 (C3, H13) test-p1 at M: 2by2 34 % empty left and 30 % right, 3by2 31 % left, with only 4 items where Independent fits 9 in 3 columns.
 - Fix: 3 columns, 6 items, at M. Check: EB-SIDE. 2by2 L independent, more-practice, test and lesson-p3 measure 30.3 % empty on the left: just over the line, so the H13 cap applies there too. Fix there: centre the whole drawing (30.3 % left, 25.4 % right) or widen the tracks.
F5 (C3) guided L, 3by2 and 2by2: 5 tries spread over 2 pages; page 1 is about 36 % empty and page 2 about half empty. No ruling covers it.
 - The second row misses page 1 by a few mm; the Model row is 413 px against 337 px on page 2. Fix: trim that row, or stop at one page. Check: EB-PAGE on guided. Lesson L p2 (3by2) is also about 31 % empty: 7.
F6 (C2, lesson 3by2 and 2by2) The model never regroups in the tens row: 982 x 16 and 53 x 18 multiply by 1 ten, so the tens carry boxes stay empty and unexplained. Practice then needs them (468 x 39, 46 x 76).
 - Fix: the model item needs tens digit >= 2 and a tens-row carry. Check: yes. Also step 2 keeps the finished ones row grey, so the new 0 does not stand out (PT-MOD-1: earlier marks black).
F7 (C2, guided 2by2) The only worked Model is 47 x 90: "Ones: 47 x 0 = 0", "Add: 0 + 4,230". It does not model two partial products. Fix: no zero ones digit in a Model item. Check: yes.
F8 (C2, opener and lesson Guided, 3by2 and 2by2) Guided cells are identical to Independent: no traced first digit or partial. PT-OPN-6 and card 7a require it; the 4by1 lesson has it, the 4by1 opener does not. Fix: trace the first partial in Guided cell 1. Check: yes.
F9 (C2, lesson 3by2) Vocabulary is ambiguous: 135 x 4 = 540 ends in 0 too, and 135 x 20 is also a partial product, so "placeholder 0" and "partial product" can be swapped. Fix: use a product not ending in 0 and ring the placeholder 0 (2by2 uses 684 but still does not ring it). Check: partly.
F10 (C1, C2; card, 3by2 and 2by2) First focus is the LEFTMOST box of the final total. WDS SP-20: multiply starts at the ones, partial rows first. 4by1 is right. A pupil who types at once puts the first digit in the highest place. The scratch inputs also have tabindex -1, so on a Chromebook the partial rows need the pointer.
 - Fix: focus the ones box of partial row 1, fill right to left. Check: yes, activeElement after render.
F11 (C4; all hosts, 3by2 and 2by2) The line above the cell is "642 x 63 = ?", repeating the problem, where paper and 4by1 say "Multiply." Fix: use the instruction string. Check: yes.
F12 (C3; quiz 1024, 3by2 and 2by2) The bottom of the answer strip and of the cell is under the sticky Previous/Next bar. Fix: bottom padding, or fit the cell height. Check: yes. Host layout, likely SHARED.
F13 (C4; 4by1 card 1280 and 1366, quiz 1280) The carry strip breaks into four boxes with 5 px gaps and open right sides; it is joined at 820, 1024 and on worksheets. SL-12: one outline with dividers. Fix: segment width = track width. Check: yes. Likely SHARED with other stacks.
F14 (C4; scripted-model key, all skills and sizes) The key prints "Name" and "Form A", not "Answer Key" and "Key" (AK-3). SHARED engine. Check: yes.
F15 (C2; word-problems 4by1 and 2by2, true-false 2by2) Blank width follows each answer: 966 has a narrower box than 3180 and 4320; 7,064 narrower than 18,625; "37 x 13 = ___" shorter than "99 x 43 = ___". SL-2: one width per section. Check: yes. SHARED engine, probably.
F16 (stretch, all) H13: about half the single cell is empty. 4by1 and 3by2 ask for factor pairs of 17248 and 11100, out of reach by hand for these pupils. The 4by1 key lists 7 x 2464 as a new pair beside the given 2464 x 7 and counts 7. Fix: smaller products, unordered pairs. SHARED template.
F17 (C3) true-false L, 3by2 and 2by2: 2 items, about 37 % of the page empty; the signed ruling covers area_model_4by1 only. Pre-skill-check L 4by1: about 31 % empty and another row fits.

## Minor notes (not below 8)
- 4by1 lesson p1: the Rule box touches the band line above (1 px) with 18 px spare below. SHARED.
- 4by1 lesson vocabulary draws "regroup" as 1 ten into 10 ones; multiplication regroups the other way. SHARED.
- 4by1 test drops the carry strip while the 3by2 and 2by2 tests keep it.
- True or False: "Finish the sentence" but True items stay blank on the key. PT-TOF-2 allows it.
- Pre-skill-check footers name mult_facts, Grade 3. SHARED.
- Titles wrap with a lone "algorithm)" at L and on lesson p1.
- Stories: "Each shop sells 3,532 leaves" and trucks of cups are odd contexts for ELL pupils.
- 2by2 review at L has no Mixed Review band (PT-REV-4 asks for one).
- Worksheet 1024 toolbar clips the skill name. SHARED.
- 3by2 opener Guided deals x 11 and x 10, two trivial items of three.

## Coverage
- SHARED marks are inferred from the engine code and sibling rows on these pages; the live site was not opened.
- No page of the two sizes was left unseen, but most were read on contact sheets, not at full size.
- Full size: 4by1 M lesson p1-p3, lesson-key-p1, guided-key; 3by2 M lesson p1-p3; 3by2 L guided-p1, review-key; screens 3by2 card 1366, quiz 1024, worksheet 1280; 4by1 card 1366 and the top of worksheet 1024; 2by2 quiz 1024, M lesson-p1, word-problems-key, test-key.
- Contact sheet only: all other pages and screens, including most 2by2 print pages and most keys. The brief's "lesson pages and one key per role at full size" was therefore NOT fully met.
- Page-empty percentages marked "about" were read off contact sheets; cell percentages were measured on the PNGs. Typing, focus movement and marking were not tested (no browser).

# Critic A: area_model_4by1, area_model_2by2, area_model_3by2 - FAIL

Independent critic, graded on the rendered PNGs in /tmp/s/g/aM, /tmp/s/g/aL, /tmp/s/scr. Paths below: M/4by1/x = /tmp/s/g/aM/multiplication__area_model_4by1/x.png.
"SHARED" = the cause sits in a page engine or host text that sibling skills use. Judged from the code path; the live site was not opened.

## Scores (C1 C2 C3 C4)

| Role | 4by1 M | 4by1 L | 2by2 M | 2by2 L | 3by2 M | 3by2 L |
|---|---|---|---|---|---|---|
| lesson | 7 6 7 8 | 7 6 8 8 | 8 6 7 8 | 8 6 7 8 | 8 6 7 8 | 8 6 7 8 |
| independent | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| more-practice | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| mixed-practice | 8 8 **7** 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| test | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| review | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| pre-skill-check | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| opener | 8 8 8 8 | 8 8 8 8 | 8 **7** 8 8 | 8 **7** 8 8 | 8 **7** 8 **7** | 8 **7** 8 **7** |
| guided | 8 8 8 8 | 8 8 **7 7** | **7 7 7** 8 | **7 7 5 7** | **7 7** 8 **7** | **7 7 5 7** |
| scripted-model | 8 8 8 8 | 8 8 8 8 | **7** 8 8 8 | 8 8 8 8 | 8 8 8 **7** | 8 8 8 **7** |
| reason-it | 8 8 8 **7** | 8 8 8 **7** | 8 8 8 8 | 8 8 **7** 8 | 8 8 **7** 8 (from PDF) | 8 8 8 8 |
| true-false | 8 8 8 8 | 8 8 8 8 (ruled) | 8 8 8 8 | 8 8 **7** 8 | 8 8 8 **7** | 8 8 **7 7** |
| word-problems | 8 8 **7** 8 | 8 8 **7 7** | 8 8 8 8 | 8 8 **6** 8 | NOT RENDERED | 8 8 **7 7** |
| stretch | 8 **6 6** 8 | 8 **6 6** 8 | 8 **6 6** 8 | 8 **6 6** 8 | NOT RENDERED | 8 **6 6** 8 |
| error-analysis (outside the pass bar) | 8 8 8 7 | 8 8 7 7 | 8 8 8 8 | 8 8 7 8 | 8 8 8 7 | 8 8 7 8 |

| Screen | 4by1 | 2by2 | 3by2 |
|---|---|---|---|
| card 820 / 1024 / 1280 / 1366 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| quiz 1024 / 1280 | 8 8 8 8 | 8 8 8 8 | 8 8 8 8 |
| quiz 820 | 8 8 **7** 8 | 8 8 8 8 | 8 8 8 8 |
| worksheet 820 / 1024 / 1280 | 8 8 8 8 | 8 8 8 **7** | 8 8 8 **7** |

RUBRIC.md's scope note keeps stand-alone Guided, Scripted model, Opener, Review, Pre-skill check, True or False, Reason It and Stretch out of the pass bar.
The brief asked for every page type, so they are scored. The verdict is FAIL on either reading: lessons, 4by1 mixed practice M and two screen hosts fail inside the narrow bar.

## Findings

**F1 Lesson vocabulary has two right answers. C2 6. All three skills, M and L.**
Where: M/4by1/lesson-p3, M/2by2/lesson-p4, M/3by2/lesson-p4 and the L twins.
4by1 matches "5 x 500 = 2,500" to "area model" and "4 x 3 = 12" to "product". 2by2 and 3by2 match "70 x 30 = 2,100" / "20 x 100 = 2,000" to "part" and "4 x 3 = 12" to "product".
Both are multiplication sentences with a product, so a correct pupil can be marked wrong, and an area model is shown as an equation instead of a rectangle.
Fix: in js/modules/lessons/families/multdiv.js (lines 386-388, 427-429, 633-635) draw "area model" as a small split rectangle, "part" as that rectangle with one box marked, and "product" as a fact with only the answer marked.
Machine check: yes. Fail a match band where two pictures are both "a x b = c" text. Not shared (lesson data of this lane).

**F2 4by1 lesson chart. C1 7.** M/4by1/lesson-p1, lesson-p2 (L the same).
(a) Steps 1, 2 and 3 are stacked over one picture, with two boxes already traced; steps 4, 5, 6 each get their own. A pupil cannot see what each of the first three steps did.
(b) lesson-p2 step 6 breaks the sum over three lines: "Add the parts: 5,000 / + 1,000 + 100 + 40 = / 6,140." An equation cut after "=" is hard for these readers.
(c) Icons mislead (part of C2): "Multiply the hundreds" has the ten-ones-make-a-ten regroup icon, "Multiply the tens" has the hops icon. Nothing is regrouped or hopped.
Fix: one picture for step 1 and one for 2-3 at most, no-break spaces inside equations or start the sum on its own line, neutral icons in the 'mult-area-1digit' steps.
Machine check: (b) yes, WRAP-OP on the chart text; (a) yes, more than one step per frame; (c) no.

**F3 Lesson pages with a third to a half of the page blank. C3 7.** Measured blank share of the body:
4by1 M p3 34 %. 2by2 M p1 41 %, p3 30 %; L p1 41 %, p3 30 %, p4 34 %. 3by2 M p1 47 %, p3 37 %, p4 31 %; L p1 47 %, p3 37 %.
On 2by2 / 3by2 the chart spends a page on step 1 alone, a page on 2-3 and a page on 4, so the pupil turns pages in the middle of one problem. The step cells also carry an empty foot.
Fix: trim the foot of each step cell and run steps 1-2 then 3-4 on two pages. For 4by1 M p3 put more Warm-up facts on the page (3by2 M already does). No ruling in section 5 covers lesson pages.
Machine check: yes, EB-PAGE / page fill at 30 % on lesson pages. SHARED (chart packing).

**F4 Guided, size L: lone items, frame left open. C3 5 on 2by2 and 3by2 (H5), 7 on 4by1; C4 7 on all three.**
Where: L/2by2/guided-p1..p3, L/3by2/guided-p1..p3 (one problem a page, 33-38 % blank, only two tries in three pages), L/4by1/guided-p1 (Model alone, 40 % blank).
The frame has no bottom line on guided-p1 of all three and on guided-p2 of 2by2 / 3by2: the side rules just stop. L/4by1/guided-p2 has no rule between its two tries, so the grey hint of the first sits right above the second problem.
Fix: close the frame on every page, draw the row rule after a hinted row, shorten the Steps band on pages 2+ so two tries fit (guided.js).
Machine check: yes. Last cell of a page has a bottom border; fewer than two items on a continuation page. SHARED.

**F5 Guided hint line is half filled and half gaps. C1 7, C2 7.** M/2by2/guided-p1, M/3by2/guided-p1, L/2by2/guided-p2, L/3by2/guided-p2.
"Split 21 into 20 + 1. Split 85 into ___ + ___." and "Split 128 into ___ + ___ + ___. Split 91 into 90 + 1." One factor is given, the other is blank, only because those digits also occur in the answer boxes.
The gaps look like answer lines but are about 4 mm high grey rules, the key leaves them empty, the numbers are already printed on the edges, and the line comes after the answer box. At 2by2 M it also wraps with the last gap alone on a line.
Fix: do not mask numbers printed on the model's edges (hintOf / maskBoxes in guided.js); print the hint whole as 4by1 does, or drop it.
Machine check: yes, a gap in a hint whose value is printed as an edge label, or a gap left blank on the key. SHARED.
M/2by2/guided-p1 is also 37 % blank with the next row on page 2 (C3 7).

**F6 The Steps never mention the side parts. C2 7.** Opener and guided, 2by2 and 3by2, M and L.
Step 1 says "Read the parts at the top: the number split by place." In these skills the new thing is that BOTH numbers are split, with the second factor down the side. The lesson says it correctly ("Split both numbers by place"), so two pages of the same skill disagree.
Fix: grid version in AREA_STRINGS (sheet/providers/multiplication.js): "Read the parts at the top and at the side." / "Multiply each top part by each side part."
Machine check: yes, a grid item whose step text has no "side", "both" or "row". SHARED with area_model_mult_hard.

**F7 Equations broken across lines on the 2by2 Scripted model. C1 7.** M/2by2/scripted-model-p1: "80 x 3 = / 240", "Split 33 into 30 / + 3", "+ 120 + / 12 = 2,772".
Fix: no-break spaces inside each equation, as shortMultSteps already does. Machine check: yes, WRAP-OP on step captions.

**F8 5-digit numbers printed without the comma beside the same number with it. C4 7.**
Where: M and L 4by1/reason-it-p1 ("11304" in the box, key "11,304"), 4by1/error-analysis; 3by2/opener-p1 ("21000", "23088"), guided-p1 ("13340"), scripted-model-p2 ("12060" under "= 12,060"), true-false ("18000", "20111", key "24,708"); M/3by2/error-analysis ("13395").
VA-42 says commas are printed for 5 or more digits, and SC-4 names the comma as the convention. The top labels on 4by1 read "3,000" over a box "9000".
Fix: format worked and traced values and keys of 5 or more digits with the comma in cells/area-model.js, or sign a ruling that box digits stay raw. Not scored on pages where it appears only on the key.
Machine check: yes, a 5-digit run without a comma in worked print. SHARED (kit boxes print raw digits by design).

**F9 Mixed practice M, 4by1: a third of the page unused. C3 7.** M/4by1/mixed-practice-p1: 2 items, 31 % blank, yet M/4by1/review-p1 has the same band header and fits 3 rows.
Fix: let the mixed planner use the review row height (76 mm). Machine check: yes, page fill plus "one more row fits".

**F10 Word problems.**
- M/4by1/word-problems-p1, C3 7: the model's right edge lies on the work-space border (x 544 against 545 px), so the fourth box shares a doubled line with the frame, while 40 mm on the right is empty. Fix: widen the work space by 4 mm. Check: model to frame gap at least 2 mm.
- L/4by1 and L/3by2, C3 7: about 45 % of the story box is empty under three lines and there is another blank band above the answer. C4 7: the key is not a facsimile. The story box ends 10-11 px higher and the work space 11 px lower than on the pupil page (4by1: 406 / 817 against 396 / 828). Fix: size the story box to its text and reserve the key's equation line on the pupil page. Check: compare frame lines of pupil page and key.
- L/2by2, C3 6 (H13): the lower half of the work space (about 53 %) is empty and the number box is at the far bottom right. Fix: shrink the work space to the model.
SHARED (word-problem role).

**F11 Stretch. C2 6, C3 6 (H13). All rendered sizes.** stretch-p1: "Two numbers multiply to make 5804 / 15180. Find different pairs."
There is no area model and no place-value split; the pupil has to divide 4- and 5-digit numbers by trial, which is a different and much harder skill. The bottom 43-50 % of the cell is empty. "5804" and "15180" have no comma. The key accepts 1 x 15180.
Fix: a stretch from this skill, such as a missing edge number or missing part in an area model. Check: page fill inside the cell yes, fit to the skill no. SHARED.

**F12 Reason It: a third of the cell empty. C3 7.** L/2by2/reason-it-p1 and M/3by2/reason-it (read from the PDF): the A / B choice sits alone at the top of a right-hand column that is empty for the rest of its height. The ruling allows space under the item, not beside it.
Fix: use the layout with the choice under the panels, as 4by1 and L/3by2 do. Check: yes, H13 on the response column.

**F13 True or False L, 2by2 and 3by2: one item, 39 % blank. C3 7.** A second item cannot fit, but section 5 rules this only for 4by1.
Fix: extend the signed ruling to 2by2 and 3by2. Read literally, H5 (a lone item) would cap these at 5. Error analysis L (36-46 % blank) has the same gap in the rulings.

**F14 Worksheet screen, 2by2 and 3by2: boxes jammed against the grid lines. C4 7.** worksheet-820, -1024, -1280 (clearest at 1024, item 6 of 3by2).
The input borders sit 1-2 px from the cell borders, above and below, so the middle rule looks like one thick triple line. On paper and on the card there is a clear gap. Box heights measure 48-50 px, so size is fine.
Fix: 5-6 px vertical padding in the grid rows on the worksheet host. Check: yes, input to cell border at least 4 px. SHARED with area_model_mult_hard.

**F15 Quiz at 820, 4by1: the model runs into the cell border. C3 7.** quiz-820: the fourth box's right edge lies on the cell's right border, with 20 px free on the left. The card at 820 has a margin.
Fix: narrow the part boxes a little or centre the row. Check: yes, model to cell gap at least 8 px on every host.

## Minor notes (not scored down)
1. Opener Steps text sits almost on the rule below it ("the model.").
2. Opener "Say" gaps are blank on the key. SHARED.
3. Scripted-model keys still say "Name", not "Answer Key". SHARED.
4. L pre-skill titles wrap to a lone "model)". 2by2's pre-skill footer names only mult_facts, 3.OA.7.
5. Total and part boxes change width with the answer, which hints at its number of digits.
6. 2by2 M word problems drop the adding rows that L prints; the screen hosts never show them.
7. L/3by2 lesson p5 has no "Independent Practice" heading over its second item; M has one.
8. "Remember: ... tens and ones (and hundreds)" on 2by2 mentions hundreds that never occur.
9. Work rows on 4by1 are staggered: the second row does not line up under the first.
10. The worksheet title chip is cut off at 1024 ("Multiply 4-Digi"). SHARED chrome.

## Coverage question for the lead (not scored)
The signed card's ladder has a zero-digit section (3,045 x 6) and misconception M-S5. The generator deals digits 1-9 only (gen-operations.js), so no rendered item has a zero part. The lesson data marks these cases as pending.

## Arithmetic
I read the products off the sheets by eye and recomputed them with a script: practice, models, keys, stories, pre-skill grids. No wrong product and no wrong key found. The wrong-work totals match their stated errors.

## Not opened, or opened only on a contact sheet
- Not rendered: 3by2 M word-problems and stretch (pupil and key). 3by2 M reason-it had only PDFs, which I converted. The output folder stopped changing at 04:16 and no renderer was running at 04:20. 3by2 cannot pass until these exist.
- Opened at original size: 4by1 M lesson-p1 and lesson-p3, 4by1 L guided-p2. Near-full-size crops: 4by1 M word-problems key, 4by1 L, 3by2 L and 2by2 M guided, quiz-820 and two worksheets.
- Everything else was read on contact sheets at 63-83 % scale. The brief's "one key per role and all lesson pages at full size" was therefore not met.
- Option values other than the defaults (edges blank / mixed) were not in the render set.

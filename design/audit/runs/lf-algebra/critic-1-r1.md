# Critic 1, lane lf-algebra, round 1: full review

Graded by picture only (172 of 172 pages, pupil and key). No browser gate was run and no code was changed.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages below 8 | Caps |
|---|---|---|---|---|---|---|---|
| `multiplication:multiply_three_numbers` | **FAIL** | 8 | 7 | 7 | 9 | 36 of 88 | none |
| `multiplication:mult_three_two_ways` | **FAIL** | 8 | 3 | 6 | 9 | 68 of 84 | H1 (Stretch keys M, L), H13 (Stretch M) |

Lowest score per criterion is shown. RUBRIC line 5 says stand-alone Guided, Opener, Review, Pre-skill check, Find the mistake, True or False?, Reason It and Stretch are not graded separately; the brief asks for every page, so they are scored. Both skills also fail on the in-scope pages alone (Practice, Test, Mixed, Lesson, options, screens): the first on D1, D3, D4, D5, D8, D9, D10; the second on D4, D8, D10, D13. The two caps are both on Stretch.

All arithmetic on the keys is right. The only wrong key mark is D14.

## Defects that fail a page

- **D1** (C2, major). Pair of 2 and 5 already side by side but the chain still turns the factors: 5 x 5 x 2 is rewritten (5 x 2) x 5, 2 x 2 x 5 is rewritten (2 x 5) x 2. Expected 5 x (5 x 2) and 2 x (2 x 5).
  - Fix: gen-operations.js _genMultiplyThree: f.indexOf(2) / f.indexOf(5) see only the first 2 or 5; test every adjacent pair (0-1, 1-2) for {2,5} before setting turn.
  - three numbers: independent|M|o:4d307af4|pupil|p1; independent|M|o:7004f595|pupil|p1; lesson|L|pupil|p3; mixed-practice|M|pupil|p1; more-practice|L|pupil|p1; opener|M|pupil|p1; screen|card|820; screen|worksheet|1280; scripted-model|M|pupil|p1; true-false|M|pupil|p1
  - two ways: review|M|pupil|p1
- **D3** (C2, major). Steps / rule say 'Multiply by the last one' and 'Easy pair first, then the last one', but the number left over in the worked model is printed first or in the middle; read literally the pupil multiplies by a pair factor again (M-MT3).
  - Fix: lessons/families/multdiv.js routine mult-three-easy-pair and mtSteps: 'Multiply by the number left.' / 'Easy pair first, then the number left.'
  - three numbers: guided|M|pupil|p1; lesson|M|pupil|p1; opener|M|pupil|p1
- **D4** (C2, major). Vocabulary keys the whole expression (2 x 5 x 7 / 2 x 3 x 4) to 'factor'. An expression is not a factor, and the bracketed picture shows the same factors, so 'factor' has two defensible matches.
  - Fix: multdiv.js vocab: ring or underline one number in the picture for 'factor'.
  - three numbers: lesson|L|pupil|p2; lesson|M|pupil|p2
  - two ways: lesson|L|pupil|p2; lesson|M|pupil|p2
- **D5** (C2, major). Warm-up items 2 and 4 are the same fact, 10 x 9, in a row of only four.
  - Fix: Dedupe warm-up facts by unordered factor pair.
  - three numbers: lesson|L|pupil|p2
- **D6** (C2, major). Every Mixed Review strip counts by 12 up to 144, so each strip's answers are printed in the strips beside it.
  - Fix: Vary the count-by number, or take mult_facts / mult_properties as the earlier skill.
  - three numbers: review|L|pupil|p1; review|M|pupil|p1
- **D7** (C3, major). 28.8 % of the page foot is empty and one more row of the add-three section (about 300 px in a 323 px gap) fits; only 2 of its 4 items print.
  - Fix: Pre-skill composer at L: fill whole rows while they fit.
  - three numbers: pre-skill-check|L|pupil|p1
- **D8** (C3, major). The two ways are not separated: the pitch from the last line of way 1 to the first line of way 2 is 53 px at M (79 px at L) against 50-51 px (73 px) inside a way, so they read as one six-line chain; a pupil can run '= 60' on into '5 x (2 x 6)'. The screen card separates them clearly.
  - Fix: sheet/cells/equation.js form 'both': gap between ways at least one full line at M and L, or a thin rule between them, or the two ways side by side; card Q8 capacity was M 4 / L 3.
  - three numbers: independent|M|o:aad1a96a|pupil|p1
  - two ways: guided|L|pupil|p1; guided|L|pupil|p2; guided|M|pupil|p1; independent|L|pupil|p1; independent|M|o:130784a1|pupil|p1; independent|M|o:4d307af4|pupil|p1; independent|M|o:7004f595|pupil|p1; independent|M|o:a1af228f|pupil|p1; independent|M|pupil|p1; lesson|L|pupil|p2; lesson|L|pupil|p3; lesson|M|pupil|p2; lesson|M|pupil|p3; mixed-practice|L|pupil|p1; mixed-practice|M|pupil|p1; more-practice|L|pupil|p1; more-practice|M|pupil|p1; opener|L|pupil|p1; opener|M|pupil|p1; review|L|pupil|p1; review|M|pupil|p1; test|L|pupil|p1; test|M|pupil|p1
- **D8t** (C3, major). The two ways are not separated: in this role the pitch between ways equals the pitch inside a way (53 against 51 px at M, 65-66 against 64 px at L), so they read as one six-line chain.
  - Fix: sheet/cells/equation.js form 'both': a full-line gap or a thin rule between ways in the compact variant too.
  - two ways: error-analysis|L|pupil|p1; error-analysis|M|pupil|p1; reason-it|L|pupil|p1; reason-it|M|pupil|p1; scripted-model|L|pupil|p1; scripted-model|M|pupil|p1; true-false|L|pupil|p1; true-false|M|pupil|p1
- **D9** (C2, major). mtPair any brackets the harder pair beside an easy one: (5 x 9) x 2 = 45 x 2, 5 x (2 x 8) = 5 x 16, 2 x (7 x 6) = 2 x 42; the second product is outside the known facts and contradicts 'easy pair first'.
  - Fix: Choose the grouping whose second product is a known fact.
  - three numbers: independent|M|o:a1af228f|pupil|p1
- **D10** (C2, major). Items repeat the same factors, against the card guard 'no two items with the same multiset of factors on a page'.
  - Fix: Dedupe by factor multiset; when the band is too small for the count, print fewer items or widen the sets.
  - three numbers: independent|M|o:4d307af4|pupil|p1; independent|M|o:7004f595|pupil|p1
  - two ways: independent|M|o:4d307af4|pupil|p1; independent|M|o:7004f595|pupil|p1
- **D13** (C2, major). First and last factor are equal, so both inner products are the same (for example 2 x 5 x 2: 10 and 10) and the second way repeats the first. The card guard says that on 'both' the two inner products differ.
  - Fix: _mtTriples for form 'both': reject triples whose first and last factor are equal.
  - two ways: error-analysis|L|pupil|p1; guided|L|pupil|p1; independent|M|o:7004f595|pupil|p1; independent|M|o:a1af228f|pupil|p1; lesson|M|pupil|p3; mixed-practice|L|pupil|p1; mixed-practice|M|pupil|p1; more-practice|M|pupil|p1; o:7004f595|screen|card|1280; opener|L|pupil|p1; opener|M|pupil|p1; reason-it|L|pupil|p1; review|M|pupil|p1; screen|card|1024; test|L|pupil|p1; test|M|pupil|p1
- **D14** (C2, critical). The key ticks 'I found them all', but the page never excludes 1: 1 x 2 x 9 x 10 = 180 and 1 x 5 x 8 x 10 = 400 are right answers that are not listed.
  - Fix: mtOpen: say 'four numbers from 2 up' in the prompt, or count the 1s and tick 'There are more.'
  - two ways: stretch|L|key|p1; stretch|M|key|p1
- **D14p** (C2, major). The page asks for all ways to make the product but does not say 1 is not allowed, while its key counts only factors of 2 or more. It also practises factor hunting past 100, not the two ways.
  - Fix: mtOpen: 'four numbers from 2 up', or a two-ways stretch.
  - two ways: stretch|L|pupil|p1; stretch|M|pupil|p1
- **D15** (C3, critical). 38.8 % of the cell's height is empty below the last check box, and the table leaves about 35 % of the width.
  - Fix: Stretch composer: size the table rows or add a second prompt; pick a k with 7 ways as on L.
  - two ways: stretch|M|pupil|p1
- **D16** (C3, major). Only 2 items; 47.3 % of the page foot is empty. A second row is 552 px tall and 532 px are free, so it misses by about 20 px.
  - Fix: Place the check boxes beside the chains (as Error analysis L does) so a second row fits.
  - two ways: true-false|L|pupil|p1
- **D17** (C3, major). 35.8 % of page 1 is empty (model and one item) and the rest goes to a second page.
  - Fix: Guided L: shorter steps strip, or the model beside the steps, so page 1 holds two rows.
  - two ways: guided|L|pupil|p1

D8t is D8 in the compact roles (one fix). Pages are the pupil pages and screens; each key takes the same grade.

## Notes that did not fail a page

- **D2** (C2, minor). Swap and bracket happen in one line, '= (5 x 2) x 4'; the signed card asks for a separate turn-it-round line '= 5 x 2 x 4' first. Fix: sheet/cells/equation.js chain drawing: print the turned factors, then the bracketed line.
- **D3n** (C2, minor). The steps say 'the last one'; it happens to fit the model here but not every item on the page. Fix: 'Multiply by the number left.'
- **D12** (C2, minor). The grey cue's blank stays empty on the key. Fix: Fill the cue blank on the key.
- **N1** (C1, nit). The working box and the answer line carry no label; the pupil must infer which is the final answer. Fix: Optional small label or heavier answer line.
- **N2** (C2, nit). By default every easy pair is 2 and 5, so the first product is always 10 and can be written without reading. Fix: Accept on step 1; vary on review pages.
- **N2b** (C2, nit). One of the two ways often ends in a 2-digit by 1-digit product (18 x 5, 2 x 45), harder than the known facts the card names. Fix: Prefer triples with both second products easy.
- **N3** (C3, nit). White space at the page foot or right of the cell content could be shared between the rows. Fix: Spread the slack into row height.
- **N4** (C4, nit). Signs (x, =) print heavier than the digits beside them. Fix: Match sign weight to the digits.
- **N5** (C2, nit). Every wrong answer is in the last line (the product plus the middle factor), so 'top is not bottom' settles it; M-MT1 to M-MT3 never appear. The key rewrites both products though one was right. Fix: mtWrong form 'both': rotate misconceptions and the way that is wrong.
- **N6** (C2, nit). With the brackets off both ways start with the same line and nothing says which pair each way takes until the next line. Fix: Label the ways, or underline the pair.
- **N7** (C1, nit). Captions such as '(2 x 2) x 5: 2 x 2 = 4.' use a colon between two expressions, hard to read for ELL pupils. Fix: 'First 2 x 2 = 4.'
- **N8** (C3, nit). Stretch cell: empty foot (27.5 % M / 18 % L) and about a third of the width right of the table. Fix: Widen the table to the cell.
- **N9** (C2, nit). No Mixed Review section at size L; only the skill's own four items print. Fix: One earlier-skill row if it fits.
- **N10** (C2, nit). mtPair any gives 14 x 7, 24 x 3 and 18 x 3 as second products. Fix: Cap the harder second product.
- **N11** (C3, nit). 'Guided Practice:' label wraps on two lines. Fix: Let the band label keep one line.
- Two ways is built at M 6 / L 4 a page; the signed card (Q8) proposed M 4 / L 3. That density is what removes the gap in D8.

## Bar questions (RUBRIC 6.1)

1. **Representation:** the relation is the associative property, drawn as a bracketed equation chain, the `equation` template the signed card names. I did not check it against the representation map itself.
2. **Live parts:** yes for the box, sign, line and bracket. Not live: the turn line on 5 x 5 x 2 and 2 x 2 x 5 (D1); the second way when first and last factor match (D13).
3. **One answer place:** three numbers, yes (box for the working, line for the answer). Two ways has two graded products by design.
4. **Type and stroke:** large Andika digits, no visible hairline; the signs look heavier than the digits (N4). Strokes were judged by eye, not measured.
5. **Paper = screen:** same drawing, except that the screen separates the two ways and paper does not (D8), and the answer is a box on screen and a line on paper.
6. **Title:** yes, both I Can titles read as sentences for the skill.
7. **Own renders:** yes, every page came from the skill's own renders at grade 3; bands 30 and 60 were seen at M and on the 1280 card only.

## Rule 00: automatic checks that would have caught these

1. D1: for every dealt triple with an adjacent {2,5}, assert no turn line.
2. D10, D13, D5: per page, assert unique factor multisets; for form 'both' assert the inner products differ; assert unique warm-up facts. Run on every band.
3. D8: measure the gap between ways against the line pitch inside a way; fail under 1.5 times, at M, L and the compact roles.
4. D14: recount the Stretch answers with 1 allowed unless the prompt excludes it; compare with the ticked box.
5. D7, D16, D17: fail when the page foot is over 25 % and another whole row fits, or misses by under 5 %. D15: H13 on the Stretch cell in precritic.
6. D3: when a step says 'the last one', assert that the left-over factor is printed last.
7. D4: a vocabulary picture must match one word only. D6: no answer of one item printed inside another item of the same page.
8. D9: assert that the second product of the chosen grouping is a known fact when another grouping has one.

## Rule 00: speed-ups

1. Render pupil and key side by side in one picture: half the reads.
2. Print each page's items as text beside the picture; D1, D5, D10, D13 are found faster from text.
3. Fix D8 in the one chain drawing and re-check two ways on that drawing first: it accounts for most of its failing pages.
4. Run the item-guard checks from the signed card before the critic; three of its guards were broken here.

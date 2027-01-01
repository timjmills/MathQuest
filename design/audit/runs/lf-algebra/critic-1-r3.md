# Critic 1, lane lf-algebra, round 3: narrow re-check

**Widened for `mult_three_two_ways`.** Its sampled card `o:130784a1|screen|card|1280` scored 7, so last round missed a fault and all 82 of its pages are graded.
`multiply_three_numbers` is graded on its 36 listed pages only: its failing page is in the "changed" list, not the sample.
Graded from the pictures, 118 pages in all. Foot space and text-to-rule contact were measured in the pixels of the 80 listed pages, foot space on the other 38. The cause of P1 was read in the code. No browser gate was run, no code was changed.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages below 8 | Caps |
|---|---|---|---|---|---|---|---|
| `multiplication:multiply_three_numbers` | **FAIL** | 9 | 7 | 8 | 9 | 1 of 36 (card 1024) | none |
| `multiplication:mult_three_two_ways` | **FAIL** | 9 | 7 | 8 | 9 | 7 of 82 (seven practice cards) | none |

Every paper page and key graded passes, and every printed answer is right. Both skills fail on one fault, P1, on the practice card.

ROUND CAP: NAME_CONTENT. By class id (`defect-classes.md`: an option's promise broken, out-of-range numbers) S1 failed last round and P1 fails now. They are two different faults: S1 is fixed; P1 is in another function and came in with the round 1 fix. The lead decides whether the cap applies.

## Last round's failing defects

| Defect | Result |
|---|---|
| S1 Stretch outside the band (three numbers) | **FIXED.** M asks for 60, L for 90, three numbers, "No 1s". Both have exactly 4 ways; both keys list them all. |
| S3 Pre-skill check L foot (two ways) | **FIXED.** 8 items, the ceiling at L. 275 px (19 %) are white; a chain row is 397 px and cannot fit. M: 12 items, 14 %. |

## Small defects of last round

| Defect | Result |
|---|---|
| S2 tails of p and y on the rule under a heading | FIXED on every listed page (the closest, Warm-up at M, is clear by 1 px). Key writing on the Stretch answer line still comes to 0-2 px (S2k, nit) |
| D12 cue blank empty on the key | NOT FIXED on three numbers Guided L key ("Turn it: 2 and 5 make ___", minor); fine on two ways |
| S4 wide boxes for 100, S5 x 1 items | NOT FIXED (nits) |
| N1, N2, N2b, N4, N5, N6, N9, N10, N11 | NOT FIXED (nits, no page below 8) |

## New failing defect

- **P1** (C2 7, major, NAME_CONTENT). **The practice card does not keep the setting "Easy pair: a pair that makes 10 (2 and 5)", which is the default.**
  - Seen: 7 x 3 x 3 (three numbers, card 1024). Two ways: 3 x 2 x 6 (1366x768), 8 x 4 x 2 (1280), 4 x 3 x 6 (820), 3 x 3 x 6 (1024), 7 x 1 x 3 (`o:4d307af4`), 2 x 2 x 6 (`o:7004f595`), 3 x 4 x 6 (`o:130784a1`). All 7 two-ways cards at this setting miss it. Paper and the online worksheet use up the 2-and-5 sets first.
  - Cause: `js/modules/page-deal.js` `dealTiered`, first line. With no page position it deals the whole list; 8 of 44 sets hold 2 and 5 (two ways 8 of 42; within 30, 3 of 31 and 3 of 29). Called from `gen-operations.js` `_genMultiplyThree`. Before commit 6e6dd2fce the 'ten' list held only sets with 2 and 5.
  - Reach beyond the graded pages: three numbers shows 2 x 4 x 6 on card 1366x768, 1 x 3 x 6 on `o:4d307af4`, 9 x 2 x 2 on `o:7004f595`, and 2 x 2 x 3 and 3 x ? x 3 on the two task options (read from the render records, not graded). From the code, a quiz a teacher builds should have it too: `quiz-builder.js` l.196 calls `generateQuestion()` with no page position. The quiz picture hides this because `ws-grade-render.cjs` l.714 passes an `itemIndex`.
  - Fix: in live play keep a cursor and use the first part up before the later parts, as a page does. If the wider live mix is wanted, it needs a ruling and the option's label and help must say so.
  - Coordinator ruling 2 does not cover it: it speaks of a page that has used every 2-and-5 set.
  - Rounds 1 and 2: round 1 saw the older dealer; round 2 scored these cards 8 and noted "almost every easy pair is 2 and 5", which is not true of the cards.

## New small defects (nits, no page below 8)

- **T1** Stretch, both skills: the table has as many rows as there are ways, so a full table answers "I found them all". Fix: one spare row.
- **N1 on Stretch**: the prompt asks for other ways, but the key's "I found 4" counts the grey example.
- **R1** Reason It L, two ways: A and B stand close; a ring round one nearly meets the other.

White space over 30 % that I accept: Scripted Model M of three numbers (40 %; its four states are complete) and Error Analysis M (38 %; four items is the ruled ceiling). Opener L of three numbers is at 30 %: an Independent band of about 460 px does not fit.

## Bar questions (RUBRIC 6.1), both skills

1. Representation: the bracketed equation chain the card names; not checked against the representation map.
2. Live parts: yes on every item seen.
3. One answer place: three numbers yes; two ways has two graded products by design.
4. Type and stroke: large Andika digits; signs heavier than digits (N4). By eye; "Sam wrote:" on Error Analysis M measures about 10 pt.
5. Paper = screen: same drawing, but not the same items (P1). The rule between the ways is on paper only.
6. Title: yes.
7. Own renders: yes.

## Rule 00: automatic checks that would have caught these

1. P1: for every option value, draw 20 items WITHOUT `itemIndex` as well as with it, and hold both to the option's promise. For `mtPair` ten: the first 8 live draws all hold 2 and 5 (7 for the missing factor; fewer in the smaller bands).
2. P1: `ws-grade-render` should build quiz items through the quiz builder's own path, so the picture shows what a teacher gets.
3. D12: no empty blank in a grey cue on any key.
4. T1: a Stretch table has more rows than ways, or the count is not asked.

## Rule 00: speed-ups

1. Print the item's numbers and options for each screen page in `recheck-brief.md`: P1 is visible in one column of text.
2. A dealer change should put every live host of the skill in the next round's "changed" list, whatever the picture hash says.
3. After the fix, only the practice cards (and the quiz) need a new grade if no paper page changes.

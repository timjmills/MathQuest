# Critic 1, lane lf-algebra, round 2: narrow re-check

170 of 170 pages graded from the pictures (pupil, key and screens). Foot space, line pitch and text-to-rule contact were measured in the pixels. No browser gate was run and no code was changed.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages below 8 | Caps |
|---|---|---|---|---|---|---|---|
| `multiplication:multiply_three_numbers` | **FAIL** | 8 | 7 | 8 | 9 | 4 of 88 (Stretch M and L, pupil and key) | none |
| `multiplication:mult_three_two_ways` | **FAIL** | 9 | 8 | 7 | 9 | 2 of 82 (Pre-skill check L, pupil and key) | none |

Lowest score per criterion. Practice, Test, Mixed, Lesson, options and screens all pass in both skills; every failing page is a role that RUBRIC line 5 does not grade on its own. They are scored because the brief asks for every page. All arithmetic and every tick on the keys is right.

ROUND CAP: SPACE - page foot with room for one more row (D7 in round 1 on three numbers, S3 now on two ways)
ROUND CAP: CONTENT - Stretch outside the number band (D14p in round 1 on two ways, S1 now on three numbers)

Both have one root cause: a fix made for one of the two skills was not made in the branch of the same function that serves the other.

## Failing defects

- **S1** (C2 7, major). Stretch of three numbers asks for 420 (M) and 630 (L); the skill works within 100. Coordinator ruling 4 and the card say the open problem stays inside the band. "No 1s" is printed and the count of 7 ways is right for both.
  - Cause: `js/modules/sheet/providers/multiplication.js` `mtOpen`, solve branch (about l.921), loop bound `m.P*k <= 999`. The both / missing branch keeps to the band.
  - Fix: bound the product by the band.
- **S3** (C3 7, major). Pre-skill check L of two ways: 29 % of the page is empty; from the frame (y 1236) to the footer (y 1644) are 408 px, and a row of the last band is 397 px. That band prints 2 items; M prints 4. Counted to the lowest frame edge seen on any page (y 1618) the row misses by 15 px (4 %), the margin D16 failed on.
  - Round 1 scored this page 8 on C3 without noting it, while it failed the same fault (28.8 %) on the other skill. I hold both to the same line.
  - Cause: `providers/multiplication.js` `preSkills`, "later" branch (about l.988-995), still three sections.
  - Fix: as for D7 (no separate times-10 section), or tighten the row by 4 %.

## Round 1 defects

| Defect | Result |
|---|---|
| D1 needless turn | FIXED (print, options, screens, two ways Review) |
| D3, D3n "last one" | FIXED ("number left") |
| D4 "factor" picture | FIXED (one number ringed; both skills) |
| D5 repeated warm-up fact | FIXED |
| D6 Mixed Review by 12s | FIXED (three facts) |
| D7 pre-skill foot, three numbers L | FIXED there (4 of 4 items); the twin on two ways is S3 |
| D8, D8t two ways not separated | FIXED on paper: gap 98 against 64-65 px at M, 106 against 69 at L (about 1.5 times), plus a rule. On screen white space alone separates them, clearly |
| D9 easy pair not bracketed | FIXED |
| D10 repeated sets | FIXED |
| D13 first = last factor | FIXED on every page, option and screen |
| D14, D14p Stretch count, 1s, band (two ways) | FIXED: "No 1s."; 48 and 60 have exactly 4 ways |
| D15 empty Stretch cell | FIXED |
| D16 two items, True or False L | FIXED (two rows now fill to 24 % foot) |
| D17 second page, Guided L | FIXED (one page) |
| N5 | PARTLY: the wrong way now moves; most wrong answers are still "added" |
| N7, N8 | FIXED |
| N9 | FIXED on three numbers; NOT FIXED on two ways Review L (nit) |
| D12 | FIXED on two ways; NOT FIXED on three numbers Guided L key (minor) |
| D2, N1, N2, N2b, N3, N4, N6, N10, N11 | NOT FIXED (nits, no page below 8) |

## New small defects (no page below 8)

- **S2** (C3, minor). Letters p and y touch the rule under them: Stretch L header "Check: product" (both skills), Lesson M p2 Warm-up band (both skills), Lesson L p2 Guided Practice band (two ways). The pixel scan also finds light contact under band text on other M pages (Review, Mixed, Pre-skill, Opener), noted here only. Every word is readable and it comes from the shared kit, so it is not scored as a failure.
- **S4** (C2, nit). Test M item 9 (5 x 4 x 5 = 100) has wider boxes than the rest, a hint at a three-digit answer. `cells/equation.js` `chainSlots`.
- **S5** (C2, nit). Option 4d307af4: half the items contain x 1 (4 of 8 and 2 of 4).

## Bar questions (RUBRIC 6.1)

1. **Representation:** bracketed equation chain, the `equation` template the card names; not checked against the representation map.
2. **Live parts:** yes; the turn line and the second way are now live on every item seen.
3. **One answer place:** three numbers yes; two ways has two graded products by design.
4. **Type and stroke:** large Andika digits, no hairline seen; signs heavier than digits (N4). Judged by eye.
5. **Paper = screen:** same drawing; the rule between the two ways is on paper only, and the answer is a line on paper and a box on screen.
6. **Title:** yes, both read as sentences for the skill.
7. **Own renders:** yes, from the round's grade sheet.

## Rule 00: automatic checks that would have caught these

1. S1: for every Stretch provider, assert the problem's product or total is within the skill's band, for every form and size.
2. S3: fail a page when the foot is over 25 % and a whole row of any unfilled section fits, or misses by under 5 %; run it for every role of every skill in the lane. Proposed in round 1 for D7.
3. A fix in a function with a branch per form must run its check on every form (would have caught S1 and S3).
4. S2: text ink at least 1 px clear of the rule under it in band heads and table headers.
5. S4: one box width per page. S5: at most one x 1 item a page.

## Rule 00: speed-ups

1. Joined pupil and key pictures halved the reads again; have the render write them.
2. Print foot space and row height per page in the grade sheet: S3 is one line of numbers.
3. Both failures are one-line causes in one file; a re-check of 6 pages is enough if no other render changes.

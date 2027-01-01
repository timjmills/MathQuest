# Critic, lane lf-algebra, optional Independent layouts, round 3 (narrow re-check of LY6 and of 2 columns)

**Verdict: PASS.** LY6 is closed, and the 2-column choice prints well. One trade is recorded below (LN11): two stories fewer at M and one fewer at L than in round 2.

Read: all 16 pictures in `/tmp/lay4` (commit 164afbd24) at full size. Compared by eye with 5 pages of `/tmp/lay3` and 3 of `/tmp/lay`, and by pixel
difference with every four-skill page of both. No browser gate run, no code changed. The code was read after scoring, for the "not rendered" notes.
Measures are pixels of the 1032 px wide page. White at the foot = last frame line to the first footer line, as a share of the body.

| Pages of our skill (pupil, key) | Problems, r1 / r2 / r3 | Foot white, r1 / r2 / r3 | C1 | C2 | C3 | C4 | Verdict |
|---|---|---|---|---|---|---|---|
| `mult_three_two_ways-M-foursk-sections-p1`, `-p4` | 2 / 1 / **3** | 34 / 11 / 17 % | 9 | 8 | 8 | 8 | **PASS** |
| `mult_three_two_ways-L-foursk-sections-p1`, `-p4` | 2 / 1 / **3** | 30 / 9 / 9 % | 9 | 8 | 9 | 8 | **PASS** |
| `mult_three_two_ways-M-cols2-sections-p1`, `-p2` | not seen before / 3 | 17 % | 9 | 8 | 8 | 9 | **PASS** |
| `mult_three_two_ways-L-cols2-side-p1`, `-p2` | not seen before / 3 | 10 % | 9 | 8 | 9 | 9 | **PASS** |

No hard cap applies. What holds each score below 10: C1 LN1; C2 LN2 and LN9; C3 the white at the foot; C4 LN4, and LN6 on the four-skill sheets.

## The questions asked

- **LY6: closed.** Three problems follow the example. The practice is 668 px (M) or 748 px (L) high, the example 284 px or 289 px.
  A fourth row (222 px at M, 249 px at L) does not fit in the 204 px and 114 px left.
- **2 columns: good.** Both sizes are byte-identical to the single-skill pages passed in round 2 (`-M-single-sections`, `-L-single-sections`).
  Three rows, one number tab each, the two ways side by side. The white of LY4 (30 to 34 %) is not there.
- **Cells.** White under the drawing in a row is 13 % (28 of 222 px at M, 33 of 249 px at L). Limit 30 %.

## Maths, worked out

- Our skill, all four keys: 1) 10 × 8 = 80, 2 × 40 = 80. 2) 10 × 5 = 50, 2 × 25 = 50. 3) 10 × 2 = 20, 5 × 4 = 20. Example 6 × 5 = 3 × 10 = 30. All right.
- Add, M and L: 9, 13, 14, 8. Example 4. All right.
- Stories: 158 − 42 = 116, 55 − 9 = 46; L also 96 + 24 = 120. All right.
- Perimeter: 21, 22; M also 12, 19. Example 16. All right.
- Every key has the geometry of its pupil page. Score totals are right: 13 (3+4+2+4) at M, 12 (3+4+3+2) at L, 3 on the single sheets.

## Other skills' sections

| Section | M, r1 / r2 / r3 | L, r1 / r2 / r3 | Result |
|---|---|---|---|
| Add | 4 / 4 / 4 | 4 / 4 / 4 | same drawing, now at the top of page 2 |
| Stories | 2 / 4 / **2** | 3 / 4 / **3** | as round 1, fewer than round 2 (LN11) |
| Perimeter | 4 / 4 / 4 | 2 / 2 / 2 | same; page 3 at M is byte-identical to round 2 |
| Whole sheet | 12 / 13 / 13 | 11 / 11 / 12 | 3 pages every time |

Pages 2 and 3 (and keys 5 and 6) differ from round 1 only inside the number tabs. Page 2 is well filled: 10 % (M) and 5 % (L) white at the foot.

## Findings, none blocks

- **LN11, C2, does not block.** `mult_three_two_ways-M-foursk-sections-p2`, `-p5`; `-L-foursk-sections-p2`, `-p5`. Against round 2 the stories go from 4 to 2 (M)
  and from 4 to 3 (L). At M both that are left are "take away"; the "find the total" one is gone. At L they stand three across, so the bars are
  272 px wide, not 423 px, and the middle Answer line is 29 px higher than its neighbours.
  - I do not count this as "made worse". It is exactly the round 1 page. Round 2 named this trade and asked for it. The round 2 count came only from
    our skill giving up its practice, and four stories (1143 px) cannot share a page with Add. The whole sheet has as many problems (M) or one more (L).
  - Someone who counts strictly against round 2 would call it a loss, so the lead should know of it. The only cure is a fourth page.
  - Check: on a pinned four-skill request, print each skill's problem count beside the last pinned one, fail when a section falls below 2,
    and list every other fall for the critic. (The check round 2 proposed, "fail on any fall", would stop this correct fix.)
- **LN9 (known), C2.** The example uses three panels (way 1, way 2 half done, way 2 done), the problems two. The steps are numbered. Check: none simple.
- **LN2 (known), C2.** The first box is 10 in all three problems. Check: count distinct first-box answers on a page.
- **LN6 (known, shared), C4.** The two footer lines touch on the left of the four-skill pages. Not worse. Check: footer line boxes must not overlap.
- **LN1, LN4 (known).** No label on the boxes; signs heavier than digits.
- Page 3 at L is 30 % empty, as in rounds 1 and 2. Not worse, not our section.

## Not rendered, so not passed here

- **Our skill second, third or last on the sheet.** Every four-skill picture has it first. The code (`print-sheet.js`, `ownPage` in the page groups) closes
  the page before it, so a short skill in front, such as Add, prints on a page without the next skill. Whether that page fills was not seen.
  Render one sheet with Add first and ours second, at M and L, and run ws-empty-band on it.
- 2 columns on a sheet of several skills. The rule is now the same for every column choice, so I expect the page seen here.
- Whether the teacher is told that "2 columns" gives one problem a row.

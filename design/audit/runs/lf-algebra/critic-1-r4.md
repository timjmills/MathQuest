# Critic 1, lane lf-algebra, round 4: narrow re-check

Graded from the pictures: the 72 listed pages (8 failed, 40 changed, 24 sampled). No sampled page scored below 8, so nothing widened.
White at the page foot was measured in the pixels; the live dealer was run in node. No browser gate was run, no code was changed.

| Skill | Verdict | C1 | C2 | C3 | C4 | Pages | Caps |
|---|---|---|---|---|---|---|---|
| `multiplication:multiply_three_numbers` | **PASS** | 9 | 8 | 8 | 9 | 38 of 38 | none |
| `multiplication:mult_three_two_ways` | **PASS** | 9 | 8 | 8 | 9 | 34 of 34 | none |

Every key read is right. No ROUND CAP line.

## Last round's failing defect

- **P1 (the practice card breaks "a pair that makes 10"): FIXED.** All 16 cards listed (9 and 7, options included) hold 2 and 5. The eight that failed now show
  5 x 4 x 2 (three numbers, 1024); two ways 5 x 2 x 2 (1280), 2 x 5 x 4 (1366x768), 2 x 6 x 5 (820), 2 x 5 x 8 (1024),
  3 x 2 x 5 (`4d307af4`), 5 x 2 x 2 (`7004f595`), 8 x 5 x 2 (`130784a1`). `dealTiered` now goes round the first part in live play.

## The other two changes of the fix

- Guided: the Model row no longer stands over a large empty band (largest band in a Guided cell 16 % at M, 12 % at L). Nothing overlaps.
- Say band: the words are clear of the rule under them on every listed Opener, Scripted Model and Lesson page 1.

## Small defects of earlier rounds

| Defect | Result |
|---|---|
| D12 cue blank empty on the key | NOT FIXED: three numbers, Guided L key (nit) |
| S4 wide boxes for 100 (Test M item 9), S5 x 1 items, S2k key writing on the line | NOT FIXED (nits) |
| T1 and N1 on Stretch, R1 Reason It L, N11 lesson L p2 | NOT FIXED (nits) |
| N1, N2, N2b, N3, N4, N6, N9 | NOT FIXED (nits) |
| N5 wrong answers all of one kind | Better: errors vary on the two listed two-ways pages (17, 55, 85). 55 and 85 are the product plus a factor, an error with no visible cause (nit) |
| N10 | No page of it in this list |

## New small defects (nits, no page below 8)

- **V1** (C2) all listed practice cards except the within-30 ones: live play goes round 8 sets, and a set can come back two cards later where one round meets the next. Cause: `js/modules/page-deal.js` `dealAt`.
- **L1** (C2) `o:4d307af4` cards, both skills: only 3 sets within 30 hold 2 and 5, so from the 4th card on live play leaves the pair. Cause: `dealTiered`, `_LIVE_MIN = 4`. It is ruling 2's rule for a page, applied to live play; the lead may want to confirm it. The new unit check MT-LIVE tests 60 and 100 only.
- **Y1** (C3) Opener, both skills, M and L: "Say:" stands about 10 px above the line of its sentence. It was there before this fix. Cause: `css/sheet-kit.css` `.ws-strip--say`.
- **O1** (C3) Opener: white under the Steps, about half of the panel for two ways. I did not apply H13: the panel is not a problem cell, and the Model beside it fills the height.

White I accept: Scripted Model M of three numbers (40 %, its four states are complete) and Opener L of three numbers (30 %: 436 px are free and an Independent band needs about 460).

## Bar questions (RUBRIC 6.1), both skills

1. Representation: the bracketed chain the card names. 2. Live parts: yes. 3. One answer place: yes; two ways has two products by design.
4. Type and stroke: large Andika digits; signs heavier (N4). 5. Paper = screen: same drawing, and now the same kind of items; the rule between the ways is on paper only.
6. Title: yes. 7. Own renders: yes.

## Rule 00: automatic checks that would have caught these

1. V1: over 40 live draws, no set within 3 cards of itself.
2. L1: MT-LIVE at band 30, with the ruled behaviour written in the check.
3. Y1: label and sentence of a strip share a baseline (1 px).
4. D12: no empty blank in a grey cue on any key.

## Rule 00: speed-ups

1. Print each screen page's item text in `recheck-brief.md`; it is already in `manifest.json`.
2. Ship the lane's pupil and key pictures joined in pairs: 72 pages took about 35 reads.

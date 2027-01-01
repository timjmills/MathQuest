# Lesson player slice 4: where it stopped (2027-01-01)

Owner: "OK stop where you are at and push". Built and pushed (bf91f10f3): Warm-up, We do, You do and Exit ticket play in all
58 library lessons, board and pupil. NOT live. Independent review round 1: all three groups FAIL
(Teaching / Look / Use / Truth: A 7/6/6.5/6, B 6.5/7/6/6, C 7/6/5.5/8). No fix below is made yet.

Must fix (round 1), with what was found in the code:
- Area-model Exit: items off the screen are judged by the total only (`qcell.js` `right()` reads visible boxes only).
- Checked Exit list runs off the right edge at 820x1180 (the portrait rule's `.mq-lp-mini` has no `min-width:0`); no 1 2 3 chips there.
- The keypad does not move on through long multiplication's working rows (`active-box.js` `advanceIfFull` runs on trusted keys only).
- Board Hide leaves ringed signs and the unit word (`word-work-screen.js`: a second click never un-rings; `clear()` must unset them).
- A tap on a wrong box after Check does not empty it (SP-32).
- A half-filled Exit item is scored with no warning; "The answer is 12" beside the pupil's own 12.

Should fix:
- H on the board puts the caret in a box (`active-box.js` keydown listener focuses `.mq-active-box` on any letter).
- Show me repeats words already shown; Answer leaves the bracket pair empty (mult_three_two_ways).
- Many lessons deal one We do item, so help never fades (the card asks for 2-3).
- Steps strip or help gives the answer (number_word_form, estimate_check).
- Times chart cut at the right (vocab lessons' Warm-up); tall items do not grow on the 1920 board; area model cramped at 1024x768;
  two-step stories' help column too narrow; growing pattern terms break over two rows at 1280x800.
- Words: "Say" where the pupil types, "Tap the place" where it is typed, "circle -", "write 0".

Then: backtest rows `lesson-player-every-part` and `lesson-player-every-exit` (named in CHECKS_FROM_CRITICS.md, not added yet),
`--hints` and the quiz checks that share the answer boxes, review round 2, the full checks once, deploy.

VERDICT: FAIL — C1 Ease of use 8 · C2 Correctness 6 · C3 Spacing and layout 8 · C4 Look and consistency 8 (bar: 8 on every one)

Tree: /home/user/wt-critic @ 3ca7d7bc6. Critic round 3 (independent, read-only). Scripts and images in /tmp/critic3/ (t1 to t4, m1, menu .js). print() was stubbed. Clicks at 1280x720, 1366x768, 1024x768; taps at 820x1180.

## Why each score
- C1 8: choice, caption, labels and set list are clear at every width. The Print sheet now has one row for one lesson. Held at 8 by M3.
- C2 6: N1 and N2 are fixed at all widths. But the set builder's Create link leaves the lesson out without saying so (M1), and a lesson stays in the tray unseen when the set builder replaces the tray's skills, then goes out with Save, Send and Print (M2).
- C3 8: nothing cut or covered in the card, set list or tray. Tray 69 px high at 1280/1366/1024 with one lesson, 104 at 820. Held at 8 by M4.
- C4 8: matches the signed design and the current teacher screens; plain words.

## Round 2 defects
- N1 FIXED, 1280 1366 1024 820: lesson, then 2 skills = "this lesson (the lesson + 2 skills)"; Print Lesson button present; same add twice changes nothing; Clear, Undo and reload keep it. n1-*.png, n1print-*.png
- N2 FIXED, 1280 1366 1024 820: set opened, then Lesson 7 = "this lesson · 2 skills from earlier", also after reload; on another lesson "1 lesson + 2 skills from earlier (not this lesson)". n2-*.png, n2other-*.png
- N3 FIXED, all widths: the builder says "Also in this set: Lesson 7: Compare amounts. Save set keeps it." Save set does keep it. builder-m-*.png
- N4 FIXED, all widths: Open tray 111x48, Clear tray 122x48.
- N5 FIXED: at 820 the button has the full row, icon 18 px, Lesson 19 on three lines. twoprint-820.png
- N6 FIXED: one lesson with only its own practice gives one lesson row.
- N7 FIXED, all widths: 4 px of room around a 2 px ring at 2 px offset; whole ring visible. n7-*.png

## New defects, from this feature
M1 BLOCKS (C2) — Create link leaves the set's lesson out and does not say so. 1280, 1366, 1024, 820.
 Steps: set "Mixed" = Lesson 7 + Basic Addition + Sort & Count. Home > Mixed > Create link.
 Saw: code A3-AF~B3_JP, only the 2 skills. My sets > Send on the same set gives A32-AF2~B3_JP-AD2~B5, 3 skills, with the lesson's practice (More/Fewer/Same Groups). The builder's only words are "Also in this set: Lesson 7 ... Save set keeps it". Home then shows "Lesson 7: Compare amounts + 2 skills" beside the 2-skill code with a copy button, so pupils miss the lesson's practice.
 Cause: createLink (teacher-sets.js) links currentSet() only; it does not use withLessonPractice.
 Not on master as a fault: a set cannot hold a lesson there.
 Images: builderlink-m-*.png (link made), home-*.png (row and code), send-m-*.png (My sets Send)
 Check: SET-BUILDER-LINK: for a set with entries, the skills in Create link's code equal those in My sets > Send, or the panel says the lesson is not in the link.

M2 BLOCKS (C2) — A lesson stays in the tray after the set builder replaces the tray's skills, and then goes out. 1280, 1366, 1024, 820.
 Steps A: Lesson 7 > This lesson > Add to tray. Home > New set. Skills: the tray says "Empty". Tick any skill.
 Saw A: tray says "1 lesson + 1 skill"; the teacher added only one skill. Print offers "Print Lesson 7". ghost-*.png
 Steps B: same start, then Home > open a plain set (Basic Addition) > Skills.
 Saw B: tray holds Basic Addition and Lesson 7. Send's link carries e: Lesson 7. Save (1280) writes a set with Lesson 7 in it. The Print sheet has "The lesson". On the lesson page: "this lesson · 1 skill from earlier". stale-*.png, stale-print-*.png
 Cause: openSavedSet / startNewSet change the skills but never T.entries; only changed() clears it. The reverse also happens: Home > open Mixed > Skills shows its 2 skills and no lesson. c-*.png
 Master, run at 1280: the stale lesson chip in the tray bar in steps B is already there, but nothing more: no lesson in Print, and Save writes no lesson. The ghost lesson that goes out is new.
 Check: TRAY-ENTRIES-FOLLOW-SET: after New set and after opening a set from Home, trayEntries() equals that set's lessons.

M3 minor (C1/C2) — Run practice with a lesson + skills set lists and plays only the skills, with no word about the lesson. All widths. run-m-*.png. A lesson-only set does say what to do ("Press Edit set to add its practice skills"). Check: the Run panel names setLessonEntries(set).

M4 minor (C3) — The Print sheet's "Print Lesson 7" button is 44 px high at all widths; NOTES asks for 48. It matches the sheet's other buttons. Check: offsetHeight >= 48 on [data-act=x-lesson].

## Round 1 spot checks (all four widths)
- D1 holds: list between the window top and the tray at scroll 0/400/800 (820: 0 only), focused row not covered.
- D4 holds: adding to a linked set removes its old link and code.
- D14 holds: suggests "Lesson 7: Compare amounts (2)".
- D2 also seen to hold: My sets > Send keeps the lesson.

## What worked (all widths)
Skills then lesson; both then untick one; set then lesson page then add; two lessons; Remove lesson and Undo; Clear tray and Undo; reload; Save and Send after these; Print sheet with one lesson, two lessons, and a lesson plus a loose skill; the Print Lesson button prints the lesson. Quiz on a lesson set (3 skills) and on a lesson-only set (its 1 practice skill); the saved sets are unchanged after it. No page or console errors.
Unticking the last skill empties the tray, and the lesson goes with it. By design in the code; not scored.

## Already on master (not scored)
- My sets: the "..." menu of a left-hand card opens under the side menu, and lower items fall under the tray. Same numbers on wt-master at every width. At 1366 and 1024 all four items of the first card are unclickable by mouse (menu-wt-critic-1366.png, menu-wt-master-1366.png). Worth its own fix: it hides "Edit (open in the tray)".
- The tray Undo toast covers card and sheet buttons for a few seconds (r1 P1, r2).

## Not tested
- A real print dialog or paper; the made lesson's content; the repo's gate suites; screen readers; the 50-set limit.
- A quiz past its first sheet; a practice game past its start screen; Board view; Quick Start links with a lesson set.
- M2's Save and the master comparison at widths other than 1280.
- Unticking in Skills used the card's own function, not a click (the tick in M2 was a real click or tap). Edit in My sets was opened by keyboard because of the menu fault above.
- Print all with a lesson plus loose skills was read on the sheet, not printed.

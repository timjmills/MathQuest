VERDICT: FAIL — C1 Ease of use 8 · C2 Correctness 7 · C3 Spacing and layout 8 · C4 Look and consistency 8 (bar: 8 on every one)

Tree: /home/user/wt-critic @ 7b07fd2f2. Critic round 4 (independent, read-only). Scripts and images in /tmp/critic4/ (t1, t2, t3, t5 .js; lib/h adapted from round 3's driver). print() was stubbed. Clicks at 1280x720, 1366x768, 1024x768; taps at 820x1180.

## Why each score
- C1 8: choice, labels, set list, tray sentence and the new builder and Run lines are clear at every width. Held at 8 by Q1.
- C2 7: M1 and M2 are fixed, and the held lesson follows the set in nearly every path tried. Two paths still go wrong: the builder's own menu opens a lesson-only set as empty, with a caption that is not true there (Q1); and tray Send and Quiz can still leave out the held lesson's practice without saying so (Q2). Neither loses saved data.
- C3 8: nothing cut or covered in card, list or tray; no sideways scroll; card has no button under 48 px; tray 69 px high at 1280/1366/1024, 104 at 820. The tray Undo toast covers card buttons for a few seconds (already on master).
- C4 8: matches the signed design and current teacher screens; plain words.

## Round 3 defects (all four widths)
- M1 FIXED: Home > Mixed > Create link gives A3-AF~B3_JP-AD~B5, 3 skills, the same skills as My sets > Send. The set keeps its 2 skills and lesson. At 1280 a weight of 4 and the options survive one and two presses. m1link-*.png
- M2 FIXED: after New set the tray is empty, and one ticked skill gives "1 skill selected". After opening a plain set: no lesson in the tray, Print, Send or Save. Opening Mixed from Home now brings its lesson. m2a-, m2b-, m2bprint-, m2c-*.png
- M3 FIXED: Run practice says "Also in this set: Lesson 7: Compare amounts. Practice here plays the skills above." m3-*.png
- M4 FIXED: Print Lesson 7 is 322x48. m4-*.png

## New defects, from this feature
Q1 BLOCKS (C2, C1) — The set builder's "Open a saved set" menu opens a lesson-only set as an empty set. 1280, 1366, 1024, 820.
 Steps: save a set with This lesson only. Home > New set > Open a saved set > that set.
 Saw: "0 skills", "No skills yet", and above it "Save set keeps it, and a link carries its practice skills too", while both Create link buttons are disabled. Clear all does nothing there, because it returns early when there are no skills (read in the code). The same set opened from Home shows its practice skill (More/Fewer/Same Groups).
 Then go to Skills: the tray says "Empty" but holds Lesson 7. Tick one skill: "1 lesson + 1 skill", and Send carries the lesson and its practice.
 Cause: case 'load-set' in teacher-sets.js calls openSavedSet directly; Home and Run practice use openSetWithLesson (teacher-shell.js).
 Images: bl-*.png (builder), bl3-*.png (tray "Empty"), bl4-*.png (after one tick)
 Not on master as a fault: a set cannot hold a lesson there.
 Check: SET-OPEN-SAME: for a lesson-only set, the skills after the builder's menu equal those after Home; and trayEntries() is empty whenever the bar says "Empty".

Q2 BLOCKS (C2) — Tray Send and Quiz leave out the held lesson's practice once any of that lesson's other skills has been added from its page. 1280, 1366, 1024, 820.
 Steps: Mixed (Lesson 7 + Basic Addition + Sort & Count) > Edit (open in the tray). Lesson 7's page: untick More/Fewer/Same Groups, tick Sort & Count, This skill > Add to tray. Tray Send.
 Saw: tray "this lesson (the lesson + 1 skill) · 1 skill from earlier". Send gives A32-AF2~B3_JP, 2 skills; Quiz says 2 skills. No toast or word about the lesson's practice. After saving that tray, My sets > Send on the same set gives 3 skills, with More/Fewer/Same Groups. Without the add from the lesson page, tray Send adds the practice and says so.
 Cause: openSheet (teacher-tray.js) calls addHeldPractice only when loneLessons() is not empty. A lesson with any skill group is not "lone", even if the group lacks its teaching skill.
 Image: h0-*.png (tray), h1-*.png (Send)
 Not on master as a fault: a tray lesson is not held as a lesson there.
 Check: TRAY-SEND-HELD: hold a lesson from a set, add one of its non-teaching skills from its page; tray Send's skills equal My sets > Send's for the saved tray. (If the teacher removed the practice on purpose, say it is not in the link.)

Q3 minor (C2) — Undo on "Added the lesson's practice" while the Send sheet is open does not update the sheet. 1280 only.
 Steps: Mixed in the tray > Send > Undo on the toast.
 Saw: toast "Undone: 2 skills in the tray", tray "1 lesson + 2 skills"; the sheet still says "Share · 3 skills" with the 3-skill link. The sheet's own list and link agree. g2-1280.png
 Check: after that Undo, the sheet's skill count equals the tray's, or the sheet closes.

## Rounds 1 and 2 spot checks (all four widths)
- D1 and D6 hold: list between the window top and the tray at scroll 0/400/800 (820: 0 only), focused row uncovered; no row overflows, including a long Lesson 19 name.
- D3 holds: Edit > Save with no change keeps the lesson.
- N1 holds: lesson, then skills = "this lesson (the lesson + 2 skills)".
- N4 also seen to hold: Open tray 111x48, Clear tray 122x48.

## What worked (1280 unless noted)
- Builder: removing skills one by one drops the lesson only with the last skill; Clear all drops it and the saved set is unchanged. Opening Mixed then a plain set in the menu shows and then drops the lesson.
- A share code replaces the tray and drops the lesson.
- Send from the tray with a lesson from a set adds its practice and says so; Undo, Quiz, Save and reload then agree.
- The lesson stays in the tray after a Run practice game of another set.
- A lesson-only set opens in Quiz from My sets with its practice skill (all widths). No page or console errors in completed runs.

## Already on master (not scored; checked on /home/user/wt-master at 1280)
- Quiz > Build from replaces the skills but the tray bar is not redrawn. Here it goes on saying "this lesson (the lesson + 1 skill)" while the tray holds only Count Objects (all widths); on master it still shows the Lesson 7 chip. Going to Skills corrects it here, not on master. Worth fixing with Q1 and Q2: one redraw after pickFrom.
- Run practice of another set loses the tray's exact counts and held percentages (6 problems and 30 % both gone). Same on master. The lesson, skills and weights stay.
- Seen here, not checked on master: after Home > New set or opening a set from Home, a reload brings back the last saved tray, not the set just opened (1280). The tray saves only when changed on Skills or a lesson page; this feature did not change that.

## Not tested
- A real print dialog or paper; the made lesson's content; the repo's gate suites; screen readers; the 50-set limit.
- Playing One skill from Run practice, and previewing a skill: only a game of another saved set was run. The library's Practise button was not found by my script.
- The share code was applied through the app's own function with a test input, not typed into a visible box.
- The builder's "Also use this set" links (Print, Run on the board, Make a quiz); Quick Start links; Board view; a quiz or game to its end.
- Apart from M1 to M4, Q1, Q2, Build from and the spot checks, new paths were run at 1280 only. In My sets, Edit was opened by keyboard (known menu fault on master). Sets were seeded in storage, not built by hand.

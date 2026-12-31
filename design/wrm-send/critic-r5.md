VERDICT: PASS — C1 Ease of use 8 · C2 Correctness 8 · C3 Spacing and layout 8 · C4 Look and consistency 8 (bar: 8 on every one)

Tree: /home/user/wt-critic @ 272f77d40. Critic round 5 (independent, read-only). Scripts and images in /tmp/critic5/ (q, v, w, m, lib2, f2 .js; driver adapted from round 4's lib/h/c). print() was stubbed. Clicks at 1280x720, 1366x768, 1024x768; taps at 820x1180. Sets were seeded in storage: Mixed (Basic Addition, Sort & Count, Lesson 7), Only lesson (Lesson 7), Old plain (Basic Addition).

## Why each score
- C1 8: choice, captions and button labels say what goes; every way of opening a set now gives the same result. Held at 8 by R2 and R3.
- C2 8: Q1 to Q3 are fixed, and no skill or lesson was lost or left out in any feature path run. Held at 8 by R1: one route sends the right skills but makes the lesson's practice come up twice as often.
- C3 8: nothing cut or covered in the card, set list, tray or sheets; no sideways scroll; no card button under 48 px high. Tray 69 px high at 1280/1366/1024, 104 at 820. At 1024 and 820 the tray's Quiz, Send and Save icons are 48 high but 44 wide (listed below as already on master). The Undo toast briefly covers page content, as on master.
- C4 8: signed components, colours and plain words, in line with the current teacher screens.

## Round 4 defects
- Q1 FIXED, 1280 1366 1024 820: the builder's menu opens the lesson-only set with "1 skill", More/Fewer/Same Groups, and both Create link buttons on. Home and Run practice > Edit set give the same skills. Skills then says "1 lesson + 1 skill". Clear all empties set and tray, and the saved set is unchanged. q1-*.png, q1tray-*.png
- Q2 FIXED, 1280 1366 1024 820: r4's steps give tray Send A32-AF2~B3_JP-AD2~B5, 3 skills, identical to My sets > Send on the saved tray; Quiz says 3 skills; toast "Added the lesson's practice: 1 skill". q2send-*.png
- Q3 FIXED, all widths: that toast has no Undo now, and the sheet and the tray both say 3 skills. q3-*.png

## New defects, from this feature
R1 minor (C2) — The practice added by tray Send comes up twice as often as the set's own skills when the set was opened in the set builder. 1280, 1366, 1024, 820.
 Steps: Home > Mixed (both skills x1) > Make a quiz in the builder > close the sheet > tray Send.
 Saw: A3-AF~B3_JP-AD2~B5. The builder's Create link on the same set gives A3-AF~B3_JP-AD~B5 (all equal), and My sets > Send gives all x2 (also equal). Open tray shows Basic Addition as Less, 25 %, and the lesson's practice as Equal, 50 %. The quiz itself was even (6, 7, 7).
 Cause (from the code): addHeldPractice calls addOne without a weight, so it takes 2, while a set opened in the builder has weight 1.
 Image: v-w-1280.png, v-w-1366.png, v-w-1024.png (at 820 the link was read, the tray list was not opened).
 Not on master: the tray adds no lesson practice there.
 Check: HELD-WEIGHT: for a set whose skills are all x1, tray Send after opening it from Home has one weight for every skill, as the builder's Create link has.

R2 minor (C1) — The older Print worksheets screen says "Added the set's skills" when it added none. 1280, 1366, 1024, 820.
 Steps: New set > Print worksheets screen > Add a set > Only lesson.
 Saw: toast "Added the set's skills. Print Lesson 7: Compare amounts from My sets."; the section still says "No skills in this section yet." The second sentence is right. v-p-*.png
 New wording of this feature (added in f68530966).
 Check: ADD-SET-TOAST: when the set has 0 skills, the toast does not say skills were added.

R3 minor, not reachable by the routes I know (C1, C2) — A set holding only a lesson with no skills. 1280, 820.
 Steps: seed a set with only Lesson 1: Match objects; Home > that set.
 Saw: the builder says "a link carries its practice skills too" with 0 skills and Create link off; Clear all does nothing; the tray says "1 lesson" truthfully but offers no Clear. New set does empty it. z-b-*.png, z-t-*.png
 Reach: I ran all 1,067 lessons through the app's own functions; 225 have no practice skills and none of those can be made, and the card offers "This lesson" only for a lesson that can be made. So it needs a skill or link to be withdrawn later.
 Check: NO-PRACTICE-SET: with 0 skills and a held lesson, the caption makes no promise about a link, and Clear all empties the lesson.

## Other things that worked
- Builder "Also use this set", all widths: Print and Make a quiz open the tray's sheets for Mixed and Only lesson (Print has the Print Lesson 7 button, 322x48; Quiz has the practice). For Old plain they open the older Print worksheets and Quizzes screens. b-*.png
- Print worksheets, Add a set, all widths: Current set, Mixed, Only lesson and Old plain are listed; Mixed's message names where the lesson prints.
- One skill from Run practice, and Practise now in the library, all widths: the tray afterwards has the same skills, weights, options and lesson.
- Quick Start link, all widths: 3 skills with the lesson's practice; the pupil start screen shows them. The set keeps its 2 skills and lesson.
- Board view, all widths: carries the 2 skills Run practice says it plays; the tray keeps the lesson. k-board-*.png
- r4's paths, now at all widths: removing skills one by one, Mixed then a plain set in the menu, a share code, Quiz then Save then reload, and a game of another set. The lesson stays or goes as it should.

## Rounds 1 to 3 spot checks (all four widths)
- D4 holds: adding a lesson to a set that has a link removes the old link and code.
- D5 holds: My sets > Print on Only lesson offers Print Lesson 7, and it prints the lesson document.
- N1 holds: lesson, then skills = "this lesson (the lesson + 2 skills)". Clear tray and its Undo bring both back.
- Also seen: D1 and D6 hold at the opening position (list above the tray, no row cut).

## Already on master (not scored)
- P-A, worth fixing soon because it loses a teacher's saved work: the tray remembers the last set opened from My sets, even after another set is opened in the builder. Steps: My sets > Mixed > Edit; Home > Week 9 (a subtraction set); go to the tray; Save. The box offers "Mixed", and Enter overwrites Mixed with Week 9's skills. Seen here at 1280 and 820 (820 with Old plain) and on /home/user/wt-master at 1280 through Skills. Two things differ here: the builder's new Print and Make a quiz links also lead to this tray, and Mixed's lesson can be lost with its skills. n-*.png, m2-1280.png, m2-M1280.png
  Check: FROM-SET: after opening set B in the builder, the tray's Save box does not offer set A's name.
- At 1024 and 820 the tray's Quiz, Send and Save icon buttons are 44 px wide. The tray's width rule is the same on master (read in the CSS, not measured there).

## Not tested
- A real print dialog or paper; the made lesson's content; the repo's gate suites; screen readers; the 50-set limit.
- Games and quizzes were started or opened, not played to the end; the board page was opened to its Start card, and only from a caught address, not a real pop-up.
- The share code was applied through the app's own function, not typed into a visible box. Games were left through the app's exit function, not its button.
- The builder's "Run on the board" link; "Show the code on the board"; sets with two or more lessons; dark mode.
- In My sets, Edit was opened by keyboard. R3 was not run at 1366 and 1024.

VERDICT: FAIL — C1 Ease of use 8 · C2 Correctness 6 · C3 Spacing and layout 8 · C4 Look and consistency 8 (bar: 8 on every one)

Tree: /home/user/wt-critic @ c197d0f04. Critic round 2 (independent, read-only). Images and scripts in /tmp/critic2/ (a, b, c, d, e2, f, h, p .js). print() was stubbed.

## Why each score
- C1 8: the set list now opens on screen from every scroll position tried; focus lands on the first set, New set is always visible, Escape returns focus to the button. Choices, caption and labels are clear.
- C2 6: 13 of the 14 round 1 defects are fixed outright (D7 is fixed as reported, see N2). But adding skills after adding the lesson silently takes the lesson out of the tray (N1), and the tray bar says "not this lesson" when the tray does hold this lesson (N2).
- C3 8: nothing cut or covered in the card or the list, no sideways overflow in the tray; card and list targets 48 px or more. Held at 8 by N4 and N5.
- C4 8: signed components, colours and plain words. Set list rows and tray sentence read well. Held at 8 by N3 and N6.

## Round 1 defects
| | Status | Evidence |
|---|---|---|
| D1 | FIXED | 1280, 1366, 1024 at scroll 0/400/800/end, 3 and 9 sets; 820 by tap. List between window top and tray, focused row and New set hit-test to themselves. pop-*.png |
| D2 | FIXED | Mixed set > Send: `entries` is in the decoded link (1280 and 820, two-lesson set); link imports with skills in a clean profile |
| D3 | FIXED | Edit > Save at 1280 keeps the lesson (Mixed, lesson-only, plain, and Save under a new name). 1024/820: the same Edit > remove lesson > Save path ran and saved correctly; the unchanged Save was run at 1280 only |
| D4 | FIXED | 1280, 1024, 820: link and code gone after the add; Home says "No link yet" |
| D5 | FIXED | 1280, 1024, 820: lesson-only set prints the lesson from the "Print Lesson 7" button, Send carries its practice (Quiz too, run at 1280 only); Home opens it on its practice |
| D6 | FIXED | scrollWidth = clientWidth on every row, long names wrap to 90 px |
| D7 | FIXED as reported | source line right after direct load and reload at all 4 widths; a related false label remains, N2 |
| D8 | FIXED | "Added to tray: 1 skill · 1 skill in the tray." |
| D9 | FIXED | Print sheet: "The lesson. Print here makes practice only" plus Print Lesson button; it prints the lesson |
| D10 | FIXED | tray 69 to 90 px at 1280/1024, 69 at 1366, 104 at 820, with Lesson 19 as second lesson. Lesson 41 not rerun |
| D11 | FIXED | "Clear tray" in words at 1024 and 820 (122 px wide) |
| D12 | FIXED | 22 Tabs at 1280 and 1024: no focused control covered |
| D13 | FIXED | a lesson with 0 skills (Match objects) says "Nothing to send yet: this lesson has no skills." The round 1 example lesson shows ticks now, so its "Tick skills below" is true |
| D14 | FIXED | suggests "Lesson 7: Compare amounts (2)" |

## New defects, from this feature
N1 BLOCKS (C2) — Adding skills removes the lesson already in the tray. 1280, 1366, 1024, 820.
 Steps: Lesson 7 > This lesson (or Lesson + 2 skills) > Add to tray. Then These skills > Add 2 skills to tray.
 Saw: tray goes from "this lesson (the lesson + 2 skills)" to "this lesson (2 skills)"; trayEntries() is empty; the Print sheet has no Print Lesson button. The toast says "Added to tray: 2 skills", nothing about a removal. After This lesson then 1 other skill, the lesson's own practice skill is also relabelled "1 skill from earlier". Undo brings it back only if pressed at once.
 Cause: trayAddLesson (teacher-tray.js) replaces the lesson's group and sets `made` only from the new call.
 Images: lesson-then-skill-1280.png, n1-print-1366.png. Not on master: a tray lesson there is not marked as a lesson to print.
 Check: TRAY-ADD-KEEPS-LESSON: add lesson, then add skills; trayEntries() still holds the lesson and the group keeps its earlier skills.

N2 BLOCKS (C2) — The tray says "not this lesson" when it holds this lesson. 1280, 1366, 1024, 820.
 Steps: set = Lesson 7 + 2 skills. My sets > Send / Print / Edit (it goes in the tray). Open Lesson 7's page (or reload there).
 Saw: "2 skills from earlier (not this lesson)" while Open tray lists "Lesson 7: Compare amounts · the lesson" and one of the two skills is the lesson's teaching skill. After adding a skill there: "this lesson (1 skill) · 2 skills from earlier", still no lesson. On another lesson's page a held lesson is counted only as "1 skill from earlier". The old chips that named it are gone, so the bar is the only statement.
 Cause: traySourceText reads T.lessons only, never T.entries.
 Image: tray-mixed-1024.png. Not on master (no source line there).
 Check: TRAY-SOURCE-LABEL also with the lesson in T.entries: the line must name the lesson and never say "not this lesson".

N3 minor (C2/C4) — Home > open a set with a lesson: the set builder shows only skills ("2 skills · Direct link"), with no word that the set also holds Lesson 7. By the code, Save there keeps `entries`; not pressed. 1280, 1024. homeopen-m-1280.png, homeopen-l-1024.png. Check: the builder names setLessonEntries(set).

N4 minor (C3) — Open tray (new) and Clear tray are 44 px high at every width; NOTES asks for 48. They match the tray's other buttons (44 on master and in the signed mock). Check: offsetHeight >= 48 on the two.

N5 minor (C3) — 820: in the Print sheet the Print Lesson button sits in a 148 px column; Lesson 19's name takes seven lines and the print icon shrinks to a dot. two-print-820.png. Check: icon width >= 16 px in [data-act=x-lesson].

N6 minor (C1/C4) — A lesson-only set's Print sheet has two rows about the same lesson: "The lesson" and "1 lesson in the tray", with Print all (practice only) as the main button. Lesso-setprint-1280.png. Check: one lesson row when the tray holds one lesson.

N7 minor (C3) — The first set row's focus ring is clipped by the list's scroll box. pop-1024-3-400.png. Check: list padding >= ring width.

## Already on master (not scored)
- Escape does not close the tray after Remove lesson, nor the Print sheet after printing (focus is left on the body / print frame). Both reproduced on wt-master.
- Tray Undo toast overlaps the plain toast and covers the card's buttons for a few seconds (round 1 P1).
- A long code in the Share sheet prints its two lines over each other (two-send-1280.png). Seen here only; not opened on master, though this feature does not change that style sheet.

## What worked
Three choices x Print and Share at 1366, 1024 and 820, x Tray at all four widths: payload matched the label. Undo, Clear tray, Remove lesson and their Undo, reload with a lesson in the tray, two lessons in one set, plain sets, a link without lessons. No page or console errors in any run.

## Not tested
A real print dialog or paper; the made lesson's content; repo gate suites; screen readers; the 50-set limit; playing a shared set to its end; Quiz through to a finished quiz; Run practice with a lesson set; an add to a set at 1366; the set builder's Save and Create link; Lesson 41's long name; real links made before this feature (one without lessons was encoded with today's code).

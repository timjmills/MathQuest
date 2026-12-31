VERDICT: FAIL — C1 Ease of use 5 · C2 Correctness 4 · C3 Spacing and layout 6 · C4 Look and consistency 8 (bar: 8 on every one)

Tree: /home/user/wt-critic @ 21c16d3e9. Critic round 1. Images in /tmp/critic/, scripts lib.js, b.js–g.js, m.js there.
Print was tested with print() stubbed. Teacher screens are held in light on purpose (teacher-shell.js), so there is no dark version to grade.

## Why each score
- C1 5: choices, labels and caption are clear and the default follows the ticks. But "Add to a set" opens out of sight at the page's opening position at 1280, 1366 and 1024: the action card drops away and nothing seems to open.
- C2 4: the direct actions all send what they say (12 choice x action pairs at each of 4 widths; options kept; tray Undo works). A lesson kept in a set is then dropped by Send and by Edit > Save, a linked set keeps its old link, and a lesson-only set does nothing.
- C3 6: no sideways scroll, card targets 48 px or more, stuck card is under half the view. But set rows are cut with ordinary names and long names swell the tray bar.
- C4 8: same components, colours and plain words as the signed mock; the denser one-row layout is a sound change so the card can stick. Minor wording issue D8.

## Defects that block a pass (all from this feature)

D1 "Add to a set" opens off-screen (C1, C3) — 1280x720, 1366x768, 1024x768
 Steps: open #wrm/PK/CC1/compareamounts, do not scroll, click Add to a set (3 saved sets).
 Saw: the card stops sticking and falls back into the page. Popover top / tray top: 727/651 at 1280, 727/699 at 1366, 768/699 at 1024: wholly hidden, and the focused row is hidden too. From scroll 800 it opens above the view (popover -383 to -81 at 1280). At mid-scroll the page jumps (400 -> 710). 820 is fine.
 Cause: `.tvw-acts:has(.tvw-setpop){position:relative}` plus focus({preventScroll:true}).
 Images: pop-1280-0.png, pop-1280-800.png, pop-1366-0.png, pop-1024-0.png
 Check: SET-POP-IN-VIEW: at scroll 0 / 400 / 800, after a real click without scrollIntoView, the popover lies between the top bar and the tray and elementFromPoint at the focused control returns it. (The present gate scrolls to each control first, so it cannot see this.)

D2 A set's Send link drops the lesson (C2) — tested at 1280; not width-dependent
 Steps: set "Mixed" = lesson + 2 skills. Skills > My sets > Send.
 Saw: decoded &set= is {v,n,s,p} with no `e`. encodeSetParam supports `e`, but makeLink (teacher-sheet.js) passes trayRecord(), which has no entries. NOTES promises the field.
 Image: set-a-setsend.png. Check: press Send on a set with a lesson and decode the link shown (SET-LESSON calls the encoder directly).

D3 Edit in tray > Save deletes the lesson from the set (C2, data loss) — tested at 1280; not width-dependent
 Steps: My sets > ... > Edit (open in the tray) on "Mixed", then tray Save, Enter.
 Saw: toast "Updated “Mixed”"; the stored record has no `entries`. saveNamed (teacher-tray.js) rebuilds the record from trayRecord().
 Image: set-edit.png. Check: Edit > Save with no change leaves `entries` unchanged.

D4 Adding to a set that already has a link keeps the old link (C2) — tested at 1280; not width-dependent
 Steps: a saved set with link ?c=AA and 1 skill; Add to a set > that set.
 Saw: 2 skills + lesson stored, link and code still ?c=AA; Home shows "Lesson 7 + 2 skills" beside code AA with a copy button, so pupils get the old set. The set builder's upsertSet clears the link when skills change; addToSet does not.
 Check: after addToSet changes a linked set, link and code are gone or re-made.

D5 A lesson in a set cannot be used (C1, C2) — tested at 1280; not width-dependent
 Steps: This lesson > Add to a set > New set. My sets > Print / Send / Quiz.
 Saw: Print and Send open "0 SKILLS · Tick skills first"; Quiz opens on Build from; the tray is replaced by nothing ("Lesson only is in the tray (0 skills)"). Home opens an empty builder. For a lesson + skills set, Print offers only the skills and does not say the lesson is left out.
 Images: set-b-setprint.png, home-open-b.png, mysets-1280.png
 Check: a lesson-only set's Print produces the lesson, or its buttons state why not.

D6 Set rows in the popover are cut (C3) — 1280, 1024, 820
 Steps: save sets under the suggested names, reopen the popover.
 Saw: text runs past a 406 px row by 153 px for "Lesson 11: Solve 1-step equations", 679 and 1314 px for longer names; the count is lost, no ellipsis or wrap.
 Images: edge-longdirect-pop-1280.png, edge-long-pop-820.png
 Check: scrollWidth <= clientWidth on every [data-w-setto] with a long lesson name.

D7 The tray source label is missing when the lesson page is opened by link or reload (C2) — tested at 1280; not width-dependent
 Steps: open the lesson by its link, Add to tray; or reload on it.
 Saw: "1 lesson · 1 skill" and "Clear". After moving to another lesson and back it reads "this lesson (the lesson + 1 skill)" and "Clear tray". setTrayContext is set only in showLesson().
 Check: run TRAY-SOURCE-LABEL also after a direct load and a reload.

## Minor (this feature)
D8 "These 3 skills" says "not the lesson", then the toast says "Added to tray: 3 skills · 1 lesson, 3 skills." (all widths; 1280-4tray-skills.png). Check: no "lesson" in the toast for that choice.
D9 The tray bar says "the lesson + 2 skills", but tray Print makes one practice worksheet and does not mention the lesson document (1280; traymade-print.png). NOTES defines the tray group as practice skills, so either the words or the print should change. Check: the Print sheet names or prints a `made` lesson.
D10 The source label squeezes the lesson chip, so the tray grows: 70 px on master to 195 at 1280 and 163 at 1024 (Lesson 19, second lesson in the tray); 243 to 356 at 820 with Lesson 41 (cmp-new-*.png, cmp-master-*.png). Check: tray height cap with a long name.
D11 At 1024 and 820 "Clear tray" is a bin icon with no words (aria-label only). The icon-only rule is on master; the signed one-tap Clear tray needs its words. Check: visible text at 1024 and 820.
D12 At the opening position at 1280 the stuck card covers Open lesson and Teaching guide, also when they take keyboard focus (1280-0open.png). Check: tab through; each focused control is uncovered.
D13 A lesson with no skills at all (#wrm/PK/G6/createownmapsandplansfromstorysituations) says "send its skills" and "Tick skills below" though there are none. Check: no such text when the lesson has 0 skills.
D14 The suggested set name repeats, so two sets can both be "Lesson 7: Compare amounts". Check: the suggested name is unique.

## Already on master (not scored)
P1 The link toast and the tray Undo toast overlap when used within a few seconds. Also on master (1280: 537,596–742,635 inside 320,532–960,608); the longer new wording makes it larger.
P2 At 820 the empty tray's help text wraps to six lines (162 px); it is in the signed mock-820 too. A long lesson name already makes the tray 243–275 px there on master.

## What worked
Every choice x Print / Share / Tray / Set at 1280, 1366, 1024 (clicks) and 820 (taps): payload and options matched the label. Add to an existing set, new set, tray Undo, Clear tray, tray after reload. This lesson disabled with its reason (Match objects). Old and new &set= links import. The practice link opens for a pupil. Space / Enter on the choice and naming a set, Enter to save, Escape with focus back on the button. No page or console errors in the runs that recorded them.

## Not tested
A real print dialog or paper output; the content of the made lesson; the repo gate suites (told not to rerun); screen readers; more than 4 saved sets or the 50-set limit; double-clicking Print; playing a shared set to the end; My sets and Home at widths other than 1280; tray label and Edit > Save at widths other than 1280.

Lane: numberline
Title: Numbers on a number line, any scale (six skills; the white-space trial group)
Branch: claude/project-thread-plcf3k
State: build
Updated: 2027-01-01
Builder profile: mq-opus-medium
Critic rounds: 0, none

## Trial record (owner, 2026-12-31: white space alone does not block this group)
Start: 2027-01-01 00:30 UTC (brief pushed).

| Skill(s) | Round | Build or fix, min | Checks, min | Waiting (browser slot, critic, queue), min | Critic, min | List A | List B | Verdict | Would the full rule have failed it? |
|---|---|---|---|---|---|---|---|---|---|
| Lesson chart: panels share the page evenly, a line drawing is shorter than its panel | EB-BAND | lesson p1, M and L, every option; to 20 and estimate the most | 28.1 to 30.7 % (limit 28) | |
| True or False? true statement has no box, so a mark item is shorter than its neighbours | EB-BAND | true-false, tasks mixed, M and L | 34.1 to 35.9 % (limit 28) | |
| Vocabulary picture of a whole line is flat | EB-VOCAB | lesson p2, M and L | 68 % of the box height (limit 70) | |
| Error Analysis at L holds 2 items; a third row fits | EB-LASTPAGE, CAP-PARITY | error-analysis L (read, mark, estimate, to 10, two parts) | 78.8 mm, 33 % (limit 30) | |
| The Model's row is planned with room for its working | EB-STRETCH | opener M and L; scripted-model M (mark) | 3.5 to 3.6 mm over | |
| Rows of a page that mixes tasks share one height | EB-STRETCH | independent M and L (tasks mixed); lesson p2 (estimate) | 1.7 to 2.1 mm over; lesson L 6.2 mm | |
| The "One space" strip makes the cell taller, so one row fewer fits | PAGEFILL, EB-PAGE, ws-options-verify --render | independent and more-practice L (22 %), lesson L p3 (48 %), "One space" shown | 51 mm; 112 mm | |
| No approved sibling of this drawing yet, so its counts are unproven | ws-sibling-compare: DN-2, PG-23, LONE, PAGEFILL, SPREAD, H13 | sections pages, M and L | 12 counts, 0 above a sibling | |
| number_sense:number_line_scales (host) | build, before round 1 | 00:30 to 04:25 with check time inside it | 76 (the last full strict run) | 465 s summed over the run's gates | not run yet | none open; shared with master: see Log | see below | not graded yet | yes: ws-empty-band, ws-role-cover, ws-options-verify --render and ws-sibling-compare stay red on white space alone |

## List B, by cause
| Cause | Where the gap comes from | Skills and pages | mm or % | C3 |
|---|---|---|---|---|

## Log
- 00:42 UTC 2027-01-01: first build commit (generator, drawing, provider, option values, judge).
- 00:42 UTC: maths green. ws-maths-first 6,400 items, every key worked out again from the drawing at M and L; 7,776 items over every task x numbers-to x line x labels, 0 faults; a planted wrong key (+ one space) fails.
- 2027-01-01 01:00 UTC: widest numbers drawn and looked at (10,000,000 at L, 1,000,000 at M, every page type, no overflow).
- 01:04 UTC: precritic start (host, --strict).
- 01:04 to 01:57 UTC: first strict run stopped by the builder after code changes (waited 602 s for a slot, summed over its gates).
- 01:58 to 02:28 UTC: second strict run stopped by the builder after code changes (waited 517 s).
- 02:42 to 03:58 UTC: third strict run, 10 FAIL (waited 596 s). One file changed while it ran, so it is not the run of record.
- 04:25 UTC: precritic start, run of record, on e83693768. 05:41 UTC: precritic end, 76 min: 73 PASS, 8 FAIL, 3 N/A, 1 INCOMPLETE (card unsigned) (waited 465 s).
- Fixed from the runs: lesson steps followed the reading task on mark and estimate pages; Guided lost its frame line under two tall rows; error-page letters read as answers outside their box; Reason It held one problem at L; the number to mark was under the screen digit size; no Say line in the help; the card offered a Stretch page the app does not make.
- Changed so a check reads it right: the numbers under the marks are now named as labels on screen (`data-ws-label`), so SCREEN-DIGIT and TEXT-SIZE no longer measure them. They draw at print size, about 20 to 28 px on the worksheet, under the 29 px digit floor. For the critic to judge.
- Red on master too (c87b1020b, run there): ws-options-verify skipAfter 2 and 20 (number_sense:nearest_10 fails the same two: Skip shows from the start); ws-screen-support-eq (place_on_number_line and between_tens: precritic cannot read the tool's "N/A" line); ws-guided-echo TF-FALSE 67 % (place_on_number_line: 32 of 48; three statements a page always deal two False).
- ws-phone-card failed once in a run of six gates (Chrome closed while an addition and a subtraction sibling drew); it passed in both full runs.

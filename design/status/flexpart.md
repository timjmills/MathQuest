Lane: flexpart
Title: Partition numbers in different ways (host and five presets)
Session: —
Branch: claude/project-thread-jn8ad4
Owner of files: js/modules/gen-flex-partition.js, sheet/cells/part-whole.js, sheet/providers/part-whole.js, design/cards/part-whole/
State: paused
Updated: 2027-01-01
Builder profile: mq-opus-medium
Critic rounds: 0, none

## Now

- Drawn: three tasks (two parts, three parts, many ways) at every size to 999,999, two looks, blocks to 999.
- PAUSED 2027-01-01 14:32 UTC (owner: stop all work and push). Nothing merged, nothing live.
- One full ws-precritic --strict on the host ran (13:29 to about 14:14 UTC) and its faults were worked on in e7cb03419 and 416735522.
  The `--between` run that should confirm those fixes was stopped part way, so they are NOT confirmed.
- Next: `ws-precritic --skill placevalue:flexible_partition --between`; lead reads and signs design/cards/part-whole (3 questions on it);
  the critic on the host; the five presets through precritic and a critic together; visual catalogue marks; merge master, take the share
  codes again (ws-code-tail), regenerate the reports; full --strict; deploy gates; pull request.

## Owner go

## Open questions

- Past 1,000 the judging pages (Error Analysis, True or False?, Reason It) judge one line of "many ways", not three.

## Times

## Log

- 2027-01-01 Generator, drawing, provider, options (fpTask, band, fpMove, fpGap, fpHelp, fpLook), presets, codes 2B to 2G, lessons.

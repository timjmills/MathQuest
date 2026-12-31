# lf-wrmsend (lane lf-partopts, item "WRM send-what")

| Date | Step | State | Evidence |
|---|---|---|---|
| 2026-11-21 | Build (first build of the design, owner ruling A34) | Built; checks green; ready for the screen critic | design/wrm-send/NOTES.md (signed); ws-teacher-wrm SEND-WHAT / SET-LESSON / TRAY-SOURCE-LABEL; backtest rows wrmsend-send-what, wrmsend-set-lesson, wrmsend-tray-source |
| 2026-12-31 | Merge with master (lessons browser) | The browser's sticky "All lessons" bar covered the card: fixed, check SEND-UNCOVERED | backtest wrmsend-uncovered |
| 2026-12-31 | Critic r1 | FAIL 5 / 4 / 6 / 8 (7 blocking, 7 minor) | design/wrm-send/critic-r1.md |
| 2026-12-31 | Critic r1 fixes | D1-D14 fixed; check SEND-USE | backtest wrmsend-use |
| 2026-12-31 | Critic r2 (fresh) | FAIL 8 / 6 / 8 / 8: D1-D14 confirmed fixed; new N1, N2 blocking, N3-N7 minor | design/wrm-send/critic-r2.md |
| 2026-12-31 | Root cause and fixes | A lesson was held in two places in the tray; now one (`entries`). N1-N7 fixed | backtest wrmsend-held (c197d0f04 → 7117bb775) |
| 2026-12-31 | Critic r3 (fresh) | FAIL 8 / 6 / 8 / 8: N1-N7 confirmed fixed; new M1, M2 blocking (set builder), M3, M4 minor | design/wrm-send/critic-r3.md |
| 2026-12-31 | Root cause and fixes | The lesson lives on the current set, not on the tray; every writer and sender of the set checked | backtest wrmsend-follows-set (3ca7d7bc6 → 7117bb775) |

After critic r1. **Automatic checks:** every finding was machine-measurable; they are now SEND-USE. Two habits hid them: the gate scrolled
to a control before pressing it, and it tested the link encoder instead of the Send button. **Speed-up:** a check of a stored thing (a set) presses
every button that reads or rewrites it; a check of a popover presses its button where the page stands.

After critic r2. **Automatic checks:** the six new parts of SEND-USE. **Speed-up:** when a feature adds a second way to hold a thing, test every
order of adds (lesson then skills, skills then lesson, set then page), and give the thing one home before the first critic.

After critic r3. **Speed-up:** a new field on a shared thing starts with a list of every place that writes, clears or sends that thing (grep the
writers), and one check per place, before the first critic. That list would have found all three rounds' blocking faults.

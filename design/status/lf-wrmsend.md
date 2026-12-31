# lf-wrmsend (lane lf-partopts, item "WRM send-what")

| Date | Step | State | Evidence |
|---|---|---|---|
| 2026-11-21 | Build (first build of the design, owner ruling A34) | Built; checks green; ready for the screen critic | design/wrm-send/NOTES.md (signed); ws-teacher-wrm SEND-WHAT / SET-LESSON / TRAY-SOURCE-LABEL; backtest rows wrmsend-send-what, wrmsend-set-lesson, wrmsend-tray-source |
| 2026-12-31 | Merge with master (lessons browser) | The browser's sticky "All lessons" bar covered the card: fixed, check SEND-UNCOVERED | backtest wrmsend-uncovered |
| 2026-12-31 | Critic r1 | FAIL 5 / 4 / 6 / 8 (7 blocking, 7 minor) | design/wrm-send/critic-r1.md |
| 2026-12-31 | Critic r1 fixes | D1-D14 fixed; check SEND-USE | backtest wrmsend-use (db34b1f3e) |

After critic r1. **Automatic checks:** every finding was machine-measurable; they are now SEND-USE. Two habits hid them: the gate scrolled
to a control before pressing it, and it tested the link encoder instead of the Send button. **Speed-up:** a check of a stored thing (a set) presses
every button that reads or rewrites it; a check of a popover presses its button where the page stands.

# lf-times-lessons: the White Rose times-table lessons (2027-01-01)

Seventeen White Rose steps (Y2.B5 S9 S13 S15; Y3.B3 S6 S8 S9 S11 S12 S14; Y4.B4 S2-S5 S7-S10) had a passed skill
(`multiplication:mult_facts`) and no lesson of their own. They are now lessons of the library (`families/multdiv.js`, routine
`mult-table`, `TABLE_STEPS`), plus the skill's own lesson with no table picked.

- Chart: the fact beside its array (`lesson-arch/times.js`): read the groups, count by the table, ring the last count, write the product;
  then the turned fact, and a count on from 5 groups or the matching division.
- The second lesson of a table (after its division step) opens on another fact, puts the table's number on top in Guided, and divides by
  its own table on the chart and on Mixed. 11s and 12s have one lesson each.
- Review: r1 5 of 17 passed; r2 all earlier faults fixed, dots too small and the ring too tight; r3 all 17 passed at 8 or better on every page
  graded. The skill's own lesson failed r3 on one lost row at L; fixed, and a narrow re-check passed it (M 8/8/8/9, L 8/8/8/9).
- Check: `ws-times-lessons` (18 lessons, both sizes, by id and the way the White Rose page asks), on precritic's path for the skill; backtest row
  `times-lessons`.

Open, none blocking: the 12s' dots are 2.3 mm on the chart and 2.5 mm in Guided; at L the division answer line sits under the sentence; a second
lesson still asks two of the first one's three Independent facts; the lessons are not entered in `lessons-passed.js`, whose stamps cover only the
three sample lessons. Shared engine: "Multiplying Multiply." on Mixed, and the Steps strip over its Division band.

## Stopped here (owner, 2027-01-01): what is left

- Full `ws-precritic --strict` was stopped before its end. It found two faults of this lane, both changed after it ran and not re-checked by it:
  a dot of negative size in a discarded trial layout (`ws-frame-title`), and arrays over their boxes on the lesson with `notation: across`
  (`ws-cell-checks`, 40 findings). The across pages were only looked at (M and L, seed 4242), not graded.
- The last edits (`roles/lesson.js` twins drawn on the Independent row, `practice.js`, `cells/fact.js`, `times.js`) came after the page
  comparison (3,350 pages, none differ) and after the reviews: re-run `ws-times-lessons`, `ws-lesson-baseline`, `ws-frame-title`, `ws-cell-checks`.
- Same result as master: ws-dealer-uniform, ws-empty-band (7), ws-print-lint supports all / array, fact-probe L and the capped roles at L,
  ws-screen-support-eq (194). Not compared with master: ws-sibling-compare, ws-role-cover (two shards), the second ws-cell-checks row.
- `multiplication:mult_facts` is not pinned in `lesson-baseline.json` yet. No pull request is open.

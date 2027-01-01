# Third skill group (square-cube, common-lists) - stopped and pushed 2027-01-01 on the owner's word

Both builder branches are joined here. After the join only the syntax of the changed modules was checked; no gate was run on the joined tree.

- common-lists (`design/status/common-lists.md`): card signed; drawing, provider, page roles, lesson data, tags and unit gate are in. Its `ws-precritic --strict`
  was stopped part way, so it is NOT clean. No critic has seen it. Not in redesign-passed.js.
- square-cube (`design/cards/square-cube/`): plan card complete but UNSIGNED; skill, five presets, options, generator and unit gate are in. NOTHING IS DRAWN: the
  `square-cube` template is not registered, and there is no provider, standards tag, White Rose tag, link or search term yet.
- Do not merge as it is: the square and cube skills would show in the app with no drawing.

Next: sign the square-cube card, build its phase 2 (drawing first at the widest numbers), finish precritic on common-lists, then the critics at 8/10, then the full set.
Owner-facing facts: Venn diagrams stay a separate entry (`vis_sort_diagrams`). The joined `data.js`, `skill-options.js` and `gen-number-theory.js` were merged by hand.

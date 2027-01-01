<!-- spec-card
{"card":"part-whole","kind":"template","template":"part-whole","families":["placevalue"],"match":{"templates":["part-whole"]},"config":"design/cards/part-whole/card.json","indexSha":"0c273008db6719f8c7750a5100ce1fa20a484a3b","bodySha":"fd6fb388cda82581","format":2,"configSha":"aa49ba0dddb6"}
{"cited":"CL-5 DN-1a H1 H2 H4 H5 H6 H7 H8 H9 H11 H13 INK-5 L1 L3 L5 L6 L10 OC4 OC14 PT-GDP-1 PT-REV-3","rules":"AK-1 a0cc12 2 d4709f H13 36f579 RP-60 89c323 30 d1ff22 31 9101f1 LS-3 62bf3d SL-2 f404d5 VQ-1 dea36a 2 f15b47 3 db17cc 4 b89965 9 0b5532 10 2ed85c INK-1 0e2b59 3 b9f1f1 10 7755c0 SL-3 f5cbcc 4 911174 7 1c59c4 11 fc569a CL-4 1a96ce 5 75480a 6 102a92 TY-25 b0a223 P-1 5a3076 7 aa3040 10 256ad3 SCC-01 8aa70b SCC-T15 fc9373 H1@RUBRIC bf4b29 H2@RUBRIC f5bba0 H3@RUBRIC d7f21f H6 e90105 8 44c23b 14 395d48 15 cfa87a 16 ad15de 17 eabdac L1 4f7d0c 2 885b43 3 901e56 6 6e19d8 10 d2ca35 C1 a670d9 2 a51365 3 075ae0 4 e59efd DN-1a 6ecf1e H4 464c24 H5@RUBRIC b3892d H7 3d3d38 9 fd82d1 11 bef034 INK-5 631a6d L5 4d48a8 OC4 00a5e1 14 719519 PT-GDP-1 a0e2cc PT-REV-3 d5e0d9 RP-1 d529bd","entries":"R%3AR-N-99 101f95 R%3AR-N-999 720643 R%3AR-N-9999 81619c R%3AR-N-999999 8f3f4d R%3AR-N-THREE ee7b97 R%3AR-N-WAYS 643f08 R%3AR-PART-99 ac1561 R%3AR-PART-999 61e65b D%3AfpTask%3Dpart bcefeb D%3AfpTask%3Dthree bcefeb D%3AfpTask%3Dways bcefeb D%3Aband%3D99 bcefeb D%3Aband%3D999 bcefeb D%3Aband%3D9999 bcefeb D%3Aband%3D99999 bcefeb D%3Aband%3D999999 bcefeb D%3AfpMove%3Done bcefeb D%3AfpMove%3Dmore bcefeb D%3AfpGap%3Drest bcefeb D%3AfpGap%3Dround bcefeb D%3AfpGap%3Deither bcefeb D%3AfpHelp%3Dblocks bcefeb D%3AfpHelp%3Dnone bcefeb D%3AfpLook%3Ddiagram bcefeb D%3AfpLook%3Dbar bcefeb D%3Acalculator%3Dtrue 04b8b3 D%3Acalculator%3Dfalse 04b8b3 D%3AskipAfter%3D* 04b8b3 D%3Arole%3Aindependent bcefeb D%3Arole%3Amore-practice bcefeb D%3Arole%3Atest bcefeb D%3Arole%3Aopener bcefeb D%3Arole%3Ascripted-model bcefeb D%3Arole%3Aguided bcefeb D%3Arole%3Aerror-analysis bcefeb D%3Arole%3Areview bcefeb D%3Arole%3Apre-skill-check bcefeb D%3Arole%3Amixed-practice bcefeb D%3Arole%3Atrue-false bcefeb D%3Arole%3Areason-it bcefeb D%3Arole%3Astretch bcefeb D%3Arole%3Alesson bcefeb D%3Arole%3Aword-problems 04b8b3 D%3Arole%3Afact-rows 04b8b3 D%3Arole%3Afact-probe 04b8b3 D%3Ahost%3Apractice-card bcefeb D%3Ahost%3Aonline-worksheet bcefeb D%3Ahost%3Aquiz bcefeb D%3Ahost%3Aboss 04b8b3 D%3Ahost%3Arace 04b8b3 D%3Ahost%3Amap 04b8b3 D%3Ahost%3Amode-dark 04b8b3 D%3Ahost%3Amode-bigboard 04b8b3"}
-->
<!-- rulings
{"v": 1, "card": "part-whole",
"skills": ["placevalue:flex_partition_1000","placevalue:flex_partition_10000","placevalue:flex_partition_million","placevalue:flex_partition_three","placevalue:flex_partition_ways","placevalue:flexible_partition"],
"rulings": [
 {"id":"R-N-99","source":"§7 (band: numbers to 99)","skills":["placevalue:flexible_partition"],"assert":"range","of":"payload.n","min":10,"max":99},
 {"id":"R-N-999","source":"§7 (band: numbers to 999)","skills":["placevalue:flex_partition_1000"],"assert":"range","of":"payload.n","min":100,"max":999},
 {"id":"R-N-9999","source":"§7 (band: numbers to 9999)","skills":["placevalue:flex_partition_10000"],"assert":"range","of":"payload.n","min":1000,"max":9999},
 {"id":"R-N-999999","source":"§7 (band: numbers to 999999)","skills":["placevalue:flex_partition_million"],"assert":"range","of":"payload.n","min":100000,"max":999999},
 {"id":"R-N-THREE","source":"§7 (band: numbers to 999)","skills":["placevalue:flex_partition_three"],"assert":"range","of":"payload.n","min":100,"max":999},
 {"id":"R-N-WAYS","source":"§7 (band: numbers to 99)","skills":["placevalue:flex_partition_ways"],"assert":"range","of":"payload.n","min":10,"max":99},
 {"id":"R-PART-99","source":"§3 (no part is 0)","skills":["placevalue:flexible_partition"],"assert":"range","of":"payload.parts.1","min":1,"max":89},
 {"id":"R-PART-999","source":"§3 (no part is 0)","skills":["placevalue:flex_partition_1000"],"assert":"range","of":"payload.parts.1","min":1,"max":899}
],
"notOffered": [
],
"todo": [
 {"id":"T-5.1","source":"§5.1","text":"A distinct option is ALSO a findable skill (a preset of the host with those option valu..."},
 {"id":"T-5.2","source":"§5.2","text":"No owner sign-off of skill cards in the lessons-first program: lanes decide from the st..."},
 {"id":"T-5.3","source":"§5.3","text":"Two print sizes, M and L; S dropped. Screens: print, computer 1280-1366 px and tablet 8..."},
 {"id":"T-5.4","source":"§5.4","text":"'Within N' bounds the answer, never the operands; a skill's NAME is its declaration."},
 {"id":"T-5.5","source":"§5.5","text":"Lead: new template part-whole in its own file; boxes as wide as the widest number of th..."},
 {"id":"T-5.6","source":"§5.6","text":"Lead: three tasks (missing part; three parts; many ways), default the first only, one g..."},
 {"id":"T-5.7","source":"§5.7","text":"Lead: place value, never subtraction with exchange; the round part is whole tens, hundr..."},
 {"id":"T-5.8","source":"§5.8","text":"Lead: one new thing a step: size of number, how much moves, which part is missing, then..."},
 {"id":"T-5.9","source":"§5.9","text":"Lead: base-10 blocks with a ring round the given part, to 999 only; the count outside t..."},
 {"id":"T-5.10","source":"§5.10","text":"Lead: two looks, part-whole diagram and bar model; widest numbers (999,999) drawn first..."},
 {"id":"T-5.11","source":"§5.11","text":"Lead: the steps and the Say frame as worded in section 3."},
 {"id":"T-5.12","source":"§5.12","text":"Lead: decimals are not built here; expand, unit_form, combine and number_bonds stay as ..."},
 {"id":"T-9.1","source":"§9.1","text":"Is Y5.B1.S8 full once the 1,000,000 skill exists?"},
 {"id":"T-9.2","source":"§9.2","text":"Part boxes: RP-60 says square corners, SL-11 rounds every writing box. Which wins?"},
 {"id":"T-9.3","source":"§9.3","text":"Stretch pages?"}
]
}
-->
# Spec card: Partition a number in different ways: a part-whole diagram with one part missing (placevalue:flexible_partition and five presets, NEW)

Generated by `node tests/scripts/ws-spec-card.mjs --template part-whole` from `design/cards/part-whole/card.json` and the repo. Do not edit by hand: edit card.json and regenerate. Builders read this card; critics keep reading the full standards and RUBRIC.

SIX skills on one drawing. The host, placevalue:flexible_partition "Partition Numbers in Different Ways", prints a number in the whole box and one part in a part box; the pupil writes the missing part (45 = 30 + [15]). Base-10 blocks of the whole with a ring round the given part stand beside it to 999: a hint that fades. Five presets open the same host: numbers to 1,000, 10,000 and 1,000,000; three parts (625 = 500 + [110] + 15); and one number, many ways (45 = 40 + [ ], 30 + [ ], 20 + [ ]). The given parts are whole tens, hundreds or thousands, so the work is place value and a ten, hundred or thousand that moves, never subtraction with exchange.

## 1. What it teaches

1.NBT.B.2 (a two-digit number is tens and ones) for numbers to 99; 2.NBT.A.1 and 2.NBT.A.3 (hundreds, tens, ones; a number written as a sum) to 999; 4.NBT.A.2 (multi-digit numbers as sums of their parts) above 999. EE: M.EE.1.NBT.2; M.EE.2.NBT.1 and M.EE.2.NBT.3; M.EE.4.NBT.2 (each the Essential Element linked to its code in data/standards/ee-math.json). WRM: Y2.B1.S7 (host), Y3.B1.S7 (1,000), Y4.B1.S7 (10,000) and Y5.B1.S8 (1,000,000, with placevalue:expand for the standard split) in full; three parts is part of Y3.B1.S7 and Y4.B1.S7, many ways part of Y2.B1.S7; the host also strengthens Y3.B1.S2. Decimals (Y4.B9.S4) are not on this card.

**Skills on this template** (6; listed in card.json + 6 listed):

- **placevalue** (6): `flex_partition_{1000,10000,million,three,ways}`, `flexible_partition`

**CCSS** (SKILL_STANDARDS of those skills): 1.NBT.B.2, 2.NBT.A.1, 2.NBT.A.3, 4.NBT.A.2

**Essential Elements:** M.EE.1.NBT.2, M.EE.2.NBT.1, M.EE.2.NBT.3, M.EE.4.NBT.2

**WRM small steps** (SKILL_WRM): Y2.B1 S7 (part); Y3.B1 S2 (part), S7, S7 (part); Y4.B1 S7, S7 (part); Y5.B1 S8

## 2. Problem types and progression

*Searched 2027-01-01 (web search and public pages only; no logins, nothing copied). White Rose mixed-age Y3/Y4 Autumn Block 1 guidance (opened, public PDF): the same number as different sums, base 10, counters, place value charts and part-whole models; exchange is the idea behind each new split; missing parts, other ways to partition the same number, odd one out, explain why two splits match; a named error is writing the parts' digits side by side. Oak National "Partition 3-digit numbers in different ways" (opened): two or three parts, base-ten blocks or a bar model, missing part; the hard case is a split that breaks both the hundreds and the tens. IXL grade 2 public skill list (opened, names only): "Regroup tens and ones - ways to make a number", "Regroup hundreds, tens, and ones - ways to make a number". NCETM "Typical progression: composition" (opened): part-whole understanding, a number split into two parts and then into more than two, and the different ways one number can be seen; its page does not name flexible partitioning. MathWorksheets4Kids (the primary reference): only page titles were found by search (2-digit and 3-digit place value, bundles of tens and ones, standard and expanded form); no flexible-partition set was found, and its member pages and worksheets were NOT opened. IXL question pages, the Oak worksheets and videos, and the Classroom Secrets and NCETM assessment pages were NOT opened either. Sequence taken, not pacing: blocks beside the part-whole -> one ten moved -> more than one -> the other part missing -> three parts -> bigger numbers without blocks. Where our standards win: black and white, Andika, one problem a boxed cell, one missing part a cell, no free "find your own split" on a practice page (open answers go to Stretch).*

**Problem types**

- part (default): the whole and one part printed, the other part box empty (45 = 30 + [15]; 245 = 240 + [5]; 250,000 = 150,000 + [100,000]).
- three: three part boxes, one empty (625 = 500 + [110] + 15).
- ways: the number once, then three number sentences under it, each with one part missing; the round part goes down one step a line (45 = 40 + [5], 30 + [15], 20 + [25]), so the pupil sees a ten move. The three boxes are one graded answer area.
- right or wrong? (Error Analysis, True or False? and Reason It only, from the provider): a printed split with one error of section 6, or a correct split that is not the standard one.
- open (Stretch only, from the provider): find different ways to split one number; the last column is a check the pupil can work out.

**Progression** (one new thing per step, P-1)

1. One new thing a step: numbers to 99 -> 999 -> 9,999 -> 99,999 -> 999,999 (band); how much moves, one ten / hundred / thousand -> one or more (fpMove); which part is missing, the rest -> the round part -> either (fpGap); the blocks fade (fpHelp).
2. A new task (three, ways) starts again on numbers the pupil knows: three parts opens to 999, many ways to 99.
3. Structural (stay on every item): the diagram or bar, its boxes, its joins. Hint (fades): the blocks with the ring. Above 999 there is no picture and the panel hides the choice.

**Build-list entries on this template** (standards, ladder and full spec of each in `design/BUILD_LIST.md`)

- `flex_partition` (option) Partition Decimals in Different Ways — host `placevalue:flexible_partition`

## 3. The drawing

Template `part-whole` — `js/modules/sheet/cells/part-whole.js`; also A NEW DRAWING in its own file (kit template `part-whole`). Generator js/modules/gen-flex-partition.js; provider js/modules/sheet/providers/part-whole.js (strings, workedSteps, wrongAnswer, open, footprint). The grammar is RP-60 (whole box above, part boxes below, 0.75 pt joins), as the fractions drawing `partition` (card mixed-partition) uses it. `bond` stays as it is: its boxes are 16 / 20 mm squares, too narrow for a 6-digit number. Shared files are appended to, never restyled. One drawing on paper, key and screen..

**Sizes S / M / L:** Digits at the working size 22 / 28 pt (M / L). Box width from the widest number of the chosen band, the same for every box whatever the answer, so the width never tells the answer (SL-2). Whole box 1.5 pt, part boxes 0.75 pt, joins 0.75 pt (RP-60); the empty box is solid, never dashed (LS-3). Blocks: gridded base-10 (RP-30), quick-draw (RP-31) where gridded does not fit; the ring is a 1.5 pt line round the part that is given. Nothing shrinks to fit.

- Item rules: the round part is whole tens (30), hundreds or tens (200, 240), thousands (5,000) or ten / hundred thousands (150,000); the rest is what is left. Standard splits (40 + 5) are at most one in four. No part is 0; no part comes back in another item on the page; the same whole does not come back on a page.
- Widest first: 999,999 in the whole box and 6-digit parts, two and three parts, M and L, on every page type, before anything else is drawn.
- Support: the number of blocks outside the ring is the pupil's work, so it is never printed anywhere on the cell, the help or the page.
- Look: the part-whole diagram or a bar model (whole bar over its parts). The bar's parts are the same width whatever their value, so the lengths give nothing away.
- Answer places: one graded answer area a cell. Key: the same cell with the missing part written in its own box (AK-1, AK-2).
- Screen: the same drawing; the empty box is a typed input with a 48 px touch target; 1280-1366 px and 820-1024 px. A written answer is never turned into a choice.
- Steps (8 words or fewer): Read the whole number. Look at the part you have. What is left? Write it. Check: do the parts make the whole?
- Say frame: "45 is 30 and 15." In the help the answer stays a blank for the pupil to say.
- How many fit a page is measured when it is built (ws-empty-band, ws-options-verify --render); never by making the digits smaller.

## 4. Rules that apply

From the rule-id index (`design/cards/rule-index.json`, sha `0c273008db67`). An id written `ID@SRC` is defined in more than one standard.

### 4a. Core rules — apply every one (8 rules; ✱ = quoted in full, the rest cut at a sentence)

**Key and the one answer place (quoted)**

- **AK-1** (WDS) Every generated page has an answer key, and the key is a **facsimile**: the same page, same paper, same cells, same labels, same geometry, with answers overlaid in the pupil's answer slots. A teacher marks by position.
- **AK-2** (WDS) Answers are Andika **700**, black, at the slot's working size, placed exactly where a pupil would write. Working is shown where the page teaches it: regroup digits in carry boxes (on EVERY key - practice, mixed, independent - over VA-13's scratch rule, owner ruling 2026-09-25), partial products, division work rows, quotient and remainder, hands drawn on clocks, shaded parts shaded, plotted points …
- **H13** (RUBRIC) Wasted space inside cells (owner ruling 2026-09-25): a cell whose content leaves an empty band of ≥ 30 % of the cell's height (or width), or a row/section of a mixed sheet sized for a taller item than it holds. Measure it; do not eyeball it past. — C3 ≤ 6

**The part-whole and the blocks (quoted)**

- **RP-60** (WDS) Whole box above, part boxes below, joined by 0.75 pt lines. Boxes are square-cornered (writing places), side 14 / 16 / 20 mm. The whole box has a 1.5 pt border, parts 0.75 pt. The unknown box is the empty one; it is never dashed (LS-3). Orientation is fixed per section.
- **RP-30** (WDS) **Gridded** (default in Model and charts): unit = u x u square, 0.75 pt outline; rod = u x 10u, vertical, 0.75 pt outline with 0.5 pt segment lines, pitch u + 1; flat = 10u x 10u with 0.5 pt grid; thousand = oblique cube, front face gridded. Loose units are arranged 2 wide x 5 high.
- **RP-31** (WDS) **Quick-draw** (default where the pupil draws): open square = hundred, vertical stick = ten, open dot = one, all 1.5 pt. A printed key shows the three symbols once per page in the Model or Vocabulary band.
- **LS-3** (WDS) A dashed line, and the dashed outline of a tile or card, always means **cut**: a line across the page or the closed outline of a tile or card. The first cut line on a page carries a scissors glyph (in-house line art). The unknown quantity in a diagram is a solid square-cornered box or bar with a zone-label `?` in its top-left corner, never a dashed shape.
- **SL-2** (WDS) One width per section: every blank in a section uses B for the section's longest answer, so blank width never hints at the size of an individual answer. In a banded section the longest answer is the band, because the band bounds the answer and not the operands (`PEDAGOGY_STANDARD.md` P-35): "Add within 20" gives n = 2, not the n = 3 that today's 93 + 84 would force.

### 4b. Also applies — ids only (53 rules)

Each id's full text is in `design/cards/rule-index.json` (look it up by id) and in the standard it names; open it when the rule is in play. Grouped by the heading that defines them:

- WDS · 3.3 em and track tables — `TY-25`
- WDS · 4.1 Ink — `INK-1` `INK-3` `INK-5`
- WDS · 4.2 Line weights — `INK-10`
- WDS · 6.1 Blank width function — `SL-3` `SL-4` `SL-7` `SL-11`
- WDS · 7.1 Cell construction — `CL-4` `CL-5` `CL-6`
- WDS · 11.1 Rules for every drawing — `RP-1`
- WDS · 12.1 Ceilings by page role — `DN-1a`
- WDS · 18. Visual quality bar — `VQ-1` `VQ-2` `VQ-3` `VQ-4` `VQ-9` `VQ-10`
- PED · 4.2 The fixed fade order for hints — `H4@PED`
- PED · Sequencing — `P-1` `P-7` `P-10`
- PAGE · 2.3 Guided page — `PT-GDP-1`
- PAGE · 2.8 Review — `PT-REV-3`
- SCC · 0.4 Module map and layers — `SCC-01`
- SCC · 2.6 Slots — `SCC-T15`
- RUBRIC · 2. The four criteria — `C1` `C2` `C3` `C4`
- RUBRIC · 4. Hard caps — `H1@RUBRIC` `H2@RUBRIC` `H3@RUBRIC` `H4@RUBRIC` `H5@RUBRIC` `H6` `H7` `H8` `H9` `H11` `H14` `H15` `H16` `H17`
- ORUBRIC · 3. Hard caps — `OC4` `OC14`
- LL · The recurring failure classes — `L1` `L2` `L3` `L5` `L6` `L10`

## 5. Owner rulings

- **2026-10-17** — A distinct option is ALSO a findable skill (a preset of the host with those option values). (`CLAUDE.md governing rules`)
- **2026-11-07** — No owner sign-off of skill cards in the lessons-first program: lanes decide from the standards, the lead signs on the recommended answers under the owner's delegation. (`lead brief 2026-11-07; design/STATUS.md`)
- **2026-11-13** — Two print sizes, M and L; S dropped. Screens: print, computer 1280-1366 px and tablet 820-1024 px; no 390 px. (`CLAUDE.md fastest-implementation plan items 7 and 9`)
- **2026-10-02** — 'Within N' bounds the answer, never the operands; a skill's NAME is its declaration. (`CLAUDE.md governing rules`)
- **2027-01-01** — Lead: new template part-whole in its own file; boxes as wide as the widest number of the chosen size, the same whatever the answer; shared files appended to only. (`design/lessons-first/briefs/flexpart.md, "Decided by the lead" 1`)
- **2027-01-01** — Lead: three tasks (missing part; three parts; many ways), default the first only, one graded answer area a cell. (`design/lessons-first/briefs/flexpart.md, "Decided by the lead" 2`)
- **2027-01-01** — Lead: place value, never subtraction with exchange; the round part is whole tens, hundreds or thousands; standard splits at most one in four; no part 0; no repeated part or whole on a page. (`design/lessons-first/briefs/flexpart.md, "Decided by the lead" 3`)
- **2027-01-01** — Lead: one new thing a step: size of number, how much moves, which part is missing, then the blocks fade. (`design/lessons-first/briefs/flexpart.md, "Decided by the lead" 4`)
- **2027-01-01** — Lead: base-10 blocks with a ring round the given part, to 999 only; the count outside the ring is never printed; above 999 the panel hides the choice. (`design/lessons-first/briefs/flexpart.md, "Decided by the lead" 5`)
- **2027-01-01** — Lead: two looks, part-whole diagram and bar model; widest numbers (999,999) drawn first at M and L on every page type; nothing shrinks. (`design/lessons-first/briefs/flexpart.md, "Decided by the lead" 6 and 7`)
- **2027-01-01** — Lead: the steps and the Say frame as worded in section 3. (`design/lessons-first/briefs/flexpart.md, "Decided by the lead" 9`)
- **2027-01-01** — Lead: decimals are not built here; expand, unit_form, combine and number_bonds stay as they are. (`design/lessons-first/briefs/flexpart.md, "Decided by the lead" 10 and 11`)

## 6. Misconceptions

For answer keys, `wrongAnswer`, error analysis, True or False? and Reason It (P-TH-13).

- **M-PW1** splits the number into its digits — e.g. 45 = 4 + 5
- **M-PW2** thinks only the standard split is right — e.g. says 45 = 30 + 15 is wrong
- **M-PW3** keeps the ones and forgets the ten that moved — e.g. 45 = 30 + 5
- **M-PW4** puts the moved ten or hundred in the wrong place — e.g. 245 = 100 + 45
- From the build list (entries hosted on placevalue): only the standard split (3.45 = 3 + 0.4 + 0.05); lines the digits up from the right (3.45 = 3 + 0.045)

## 7. Options and presets

- fpTask (What to do; tick one or more): part (default) | three | ways. band (numbers to): 99 (default) | 999 | 9999 | 99999 | 999999. fpMove (how much moves): one | more. fpGap (which part is missing): rest | round | either. fpHelp (help): blocks | none, to 999 only. fpLook (look): diagram | bar.
- Rule of 2026-10-17, option by option: band 999, 9999 and 999999 are harder number sizes with a White Rose step of their own, so each is also a preset skill; 99999 is the step between two presets and stays an option. fpTask three and ways are tasks of their own, so each is also a preset skill. fpMove, fpGap, fpHelp and fpLook are small steps, a fading hint and a look: plain options.
- Presets: flex_partition_1000 (band 999), flex_partition_10000 (band 9999), flex_partition_million (band 999999), flex_partition_three (fpTask three, band 999, fpGap either: any of the three parts can be the missing one), flex_partition_ways (fpTask ways, band 99).

What the repo offers today (every option value, role and screen host, each with its decision) and the options and preset skills declared in the repo are listed after the Signed line (§7b, informational, not signed).

### 7a. Hosts, roles and options — the decisions (signed)

What the critic grades and the panel may show. Each live line in §7b needs one of: **offered** (shown and graded on every page type and host it reaches), **hidden** (must not be offered on these skills: becomes a notOffered entry of the rulings block, checked by ws-card-rulings --check offered), **out of scope** (offered by the app but not graded on this card; say where it is graded). PROPOSED = pre-filled for the lead from existing rulings and status; signing the card accepts it.

**Option values (offeredOptionsFor)**

- `fpTask=part | three | ways` — **offered** — the task; three and ways are also preset skills (this card section 7; design/lessons-first/briefs/flexpart.md, "Decided by the lead" )
- `band=99 | 999 | 9999 | 99999 | 999999` — **offered** — the size of the number; 999, 9999 and 999999 are also preset skills (this card section 7; design/lessons-first/briefs/flexpart.md, "Decided by the lead" )
- `fpMove=one | more` — **offered** — how much moves: one ten (hundred, thousand), then one or more (this card section 7; design/lessons-first/briefs/flexpart.md, "Decided by the lead" )
- `fpGap=rest | round | either` — **offered** — which part is missing (this card section 7; design/lessons-first/briefs/flexpart.md, "Decided by the lead" )
- `fpHelp=blocks | none` — **offered** — the fading hint; only where the numbers stop at 999 (this card section 7; design/lessons-first/briefs/flexpart.md, "Decided by the lead" )
- `fpLook=diagram | bar` — **offered** — the look; White Rose Year 4 and 5 use both (this card section 7; design/lessons-first/briefs/flexpart.md, "Decided by the lead" )
- `calculator=true | false` — **out of scope** — a play control on every skill; graded by ws-options-verify, not by this card (skill-options.js play controls)
- `skipAfter=*` — **out of scope** — a play control on every skill; graded by ws-options-verify, not by this card (skill-options.js play controls)

**Page roles (buildSheet)**

- `role:independent` — **offered** — the pass bar (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:more-practice` — **offered** — the pass bar (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:test` — **offered** — the pass bar; the blocks are off (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:opener` — **offered** — any skill on any page type (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:scripted-model` — **offered** — the four steps of section 3, then the Say band (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:guided` — **offered** — the four steps; the blocks on the Model, fading over the tries (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:error-analysis` — **offered** — errors M-PW1, M-PW3 and M-PW4; M-PW2 cannot print a wrong number, so it is used on True or False? and Reason It (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:review` — **offered** — any skill on any page type (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:pre-skill-check` — **offered** — the skills before it: tens and ones in blocks, expanded form, and the size before for a preset (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:mixed-practice` — **offered** — any skill on any page type (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:true-false` — **offered** — right splits that are not the standard one, and the errors of section 6 (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:reason-it` — **offered** — "Ben says 45 = 30 + 15 is wrong. Is he right?" from the errors of section 6 (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:stretch` — **offered** — the provider's own open problem: find different ways to split one number (as decided for mixed-partition and multiply-three) (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:lesson` — **offered** — the pass bar; lesson data written in the build (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:word-problems` — **out of scope** — a split of a printed number is not a story skill (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:fact-rows` — **out of scope** — not a fact skill: the page type reports it is not available (CLAUDE.md (any skill on any page type, every page prints a key))
- `role:fact-probe` — **out of scope** — not a fact skill: the page type reports it is not available (CLAUDE.md (any skill on any page type, every page prints a key))

**Screen hosts**

- `host:practice-card` — **offered** — one drawing with print; the pass bar (1280, 1366, 820 and 1024 px) (CLAUDE.md (any skill on any page type, every page prints a key))
- `host:online-worksheet` — **offered** — one drawing with print; the pass bar (CLAUDE.md (any skill on any page type, every page prints a key))
- `host:quiz` — **offered** — one drawing with print; the pass bar (CLAUDE.md (any skill on any page type, every page prints a key))
- `host:boss` — **out of scope** — a game or display screen draws the same cell; graded by ws-chromebook-fit and ws-screen-slots, not by this card's critic (CLAUDE.md (any skill on any page type, every page prints a key))
- `host:race` — **out of scope** — a game or display screen draws the same cell; graded by ws-chromebook-fit and ws-screen-slots, not by this card's critic (CLAUDE.md (any skill on any page type, every page prints a key))
- `host:map` — **out of scope** — a game or display screen draws the same cell; graded by ws-chromebook-fit and ws-screen-slots, not by this card's critic (CLAUDE.md (any skill on any page type, every page prints a key))
- `host:mode-dark` — **out of scope** — a game or display screen draws the same cell; graded by ws-chromebook-fit and ws-screen-slots, not by this card's critic (CLAUDE.md (any skill on any page type, every page prints a key))
- `host:mode-bigboard` — **out of scope** — a game or display screen draws the same cell; graded by ws-chromebook-fit and ws-screen-slots, not by this card's critic (CLAUDE.md (any skill on any page type, every page prints a key))

## 8. Gates

Each runs as `node tests/scripts/<script> …`.

- `ws-maths-first.mjs --skill placevalue:flexible_partition` — and the five presets, before anything is drawn: the parts make the whole
- `ws-precritic.cjs --skill placevalue:flexible_partition --strict` — host all the way first, then the five presets
- `ws-content-audit.cjs --skill placevalue:flexible_partition` — numbers inside the band of the name
- `ws-options-verify.cjs --render --skill placevalue:flexible_partition` — every value changes print and screen
- `ws-empty-band.cjs --skill placevalue:flexible_partition` — blocks beside the diagram; the bar look
- `ws-presets-unit.mjs` — each preset opens the host with its values
- `ws-standards.cjs` — six SKILL_STANDARDS entries
- `ws-wrm.cjs --report-only` — and ws-wrm-page-unit.mjs: direct, before and related links
- `ws-search-terms.cjs` — all six findable
- `ws-code-snapshot.mjs` — append only: the count rises, nothing moved
- `ws-spec-card.mjs --check-signed design/cards/part-whole/part-whole.md` — build-start gate

## 9. Open questions (recommended answers)

1. **Is Y5.B1.S8 full once the 1,000,000 skill exists?** Recommended: Yes: placevalue:expand already deals the standard split to 999,999, and the only part recorded as missing was the other splits and the part-whole / bar model. Counters to exchange above 999 are not drawn; that is a picture, not a clause of the step.
2. **Part boxes: RP-60 says square corners, SL-11 rounds every writing box. Which wins?** Recommended: As on the mixed-partition card: SL-11 on the empty box the pupil writes in; printed boxes stay square.
3. **Stretch pages?** Recommended: Offered, from the provider's own open problem (find different ways to split one number). Without it the app withholds the page with its reason.

Signed: (not yet signed)

<!-- informational: not signed. Not hashed, not compared, never read by any check. -->
## 7b. What the repo offers today (informational, not signed)

Listed from the repo at generation. The decisions are signed in §7a; `--check-signed` re-derives this listing from the repo and FAILS on any line without a decision (`[UNDECIDED]`). Not part of the signed card.

**Option values (offeredOptionsFor)** (20 lines; 0 undecided)

- `fpTask=part` What to do [difficulty], default on flex_partition_1000, flex_partition_10000, flex_partition_million, flexible_partition (all 6) [offered]
- `fpTask=three` What to do [difficulty], default on flex_partition_three (all 6) [offered]
- `fpTask=ways` What to do [difficulty], default on flex_partition_ways (all 6) [offered]
- `band=99` Numbers to [difficulty], default on flex_partition_ways, flexible_partition (all 6) [offered]
- `band=999` Numbers to [difficulty], default on flex_partition_1000, flex_partition_three (all 6) [offered]
- `band=9999` Numbers to [difficulty], default on flex_partition_10000 (all 6) [offered]
- `band=99999` Numbers to [difficulty] (all 6) [offered]
- `band=999999` Numbers to [difficulty], default on flex_partition_million (all 6) [offered]
- `fpMove=one` How much moves [difficulty], default (all 6) [offered]
- `fpMove=more` How much moves [difficulty] (all 6) [offered]
- `fpGap=rest` Which part is missing [difficulty], default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_ways, flexible_partition (all 6) [offered]
- `fpGap=round` Which part is missing [difficulty] (all 6) [offered]
- `fpGap=either` Which part is missing [difficulty], default on flex_partition_three (all 6) [offered]
- `fpHelp=blocks` Base-10 blocks [support], default (all 6) [offered]
- `fpHelp=none` Base-10 blocks [support] (all 6) [offered]
- `fpLook=diagram` Drawing [layout], default (all 6) [offered]
- `fpLook=bar` Drawing [layout] (all 6) [offered]
- `calculator=true` Calculator [play] (all 6) [out of scope]
- `calculator=false` Calculator [play], default (all 6) [out of scope]
- `skipAfter=*` Skip button (0 = off) [play] (all 6) [out of scope]

**Page roles (buildSheet)** (17 lines; 0 undecided)

- `role:independent` — the skill's own items (all 6) [offered]
- `role:more-practice` — the skill's own items (all 6) [offered]
- `role:opener` (also lesson-opener) — provider stories: real 0/6 (default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways, flexible_partition) (all 6) [offered]
- `role:scripted-model` (also model) — provider workedSteps: real 6/6 (all 6) [offered]
- `role:guided` — provider workedSteps: real 6/6; provider stories: real 0/6 (default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways, flexible_partition) (all 6) [offered]
- `role:error-analysis` (also check-it) — provider wrongAnswer: real 6/6; provider misconceptions: real 6/6 (all 6) [offered]
- `role:review` — earlier skills: data.js order (print-sheet.js earlierSkills); provider stories: real 0/6 (default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways, flexible_partition) (all 6) [offered]
- `role:test` (also test-a, test-b) — provider stories: real 0/6 (default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways, flexible_partition) (all 6) [offered]
- `role:pre-skill-check` (also pre-skill) — earlier skills: data.js order (print-sheet.js earlierSkills) (all 6) [offered]
- `role:word-problems` — provider stories: real 0/6 (default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways, flexible_partition) (all 6) [out of scope]
- `role:fact-rows` — provider stories: real 0/6 (default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways, flexible_partition) (all 6) [out of scope]
- `role:fact-probe` — the skill's own items (all 6) [out of scope]
- `role:mixed-practice` (also mixed) — provider stories: real 0/6 (default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways, flexible_partition) (all 6) [offered]
- `role:true-false` — provider wrongAnswer: real 6/6 (all 6) [offered]
- `role:reason-it` (also reason) — provider workedSteps: real 6/6; provider wrongAnswer: real 6/6; provider stories: real 0/6 (default on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways, flexible_partition) (all 6) [offered]
- `role:stretch` — the skill's own items (all 6) [offered]
- `role:lesson` — lesson data: prereqs.js 1/6 (FALLBACK, warm-up from the earlier skills in data.js order, on flex_partition_1000, flex_partition_10000, flex_partition_million, flex_partition_three, flex_partition_ways) (all 6) [offered]

**Screen hosts** (8 lines; 0 undecided)

- `host:boss` — driven by ws-chromebook-fit (all 6) [out of scope]
- `host:map` — driven by ws-screen-slots (all 6) [out of scope]
- `host:mode-bigboard` — driven by ws-chromebook-fit, ws-screen-slots (all 6) [out of scope]
- `host:mode-dark` — driven by ws-chromebook-fit, ws-screen-slots (all 6) [out of scope]
- `host:online-worksheet` — driven by ws-chromebook-fit, ws-envelope, ws-screen-answer, ws-screen-slots, ws-support-ladder (all 6) [offered]
- `host:practice-card` — driven by ws-chromebook-fit, ws-envelope, ws-screen-answer, ws-screen-slots, ws-support-ladder (all 6) [offered]
- `host:quiz` — driven by ws-chromebook-fit, ws-envelope, ws-screen-answer, ws-screen-slots, ws-support-ladder (all 6) [offered]
- `host:race` — driven by ws-chromebook-fit (all 6) [out of scope]

**Options declared today** (`js/modules/skill-options.js`; id, label, values, skills that declare it):

- `band` Numbers to: 99 / 999 / 9999 / 99999 / 999999 (1)
- `fpGap` Which part is missing: rest / round / either (1)
- `fpHelp` Base-10 blocks: blocks / none (1)
- `fpLook` Drawing: diagram / bar (1)
- `fpMove` How much moves: one / more (1)
- `fpTask` What to do: part / three / ways (1)

**Preset skills on these hosts** (`js/modules/skill-presets.js`): `placevalue:flex_partition_1000` → `placevalue:flexible_partition` {"band":999}; `placevalue:flex_partition_10000` → `placevalue:flexible_partition` {"band":9999}; `placevalue:flex_partition_million` → `placevalue:flexible_partition` {"band":999999}; `placevalue:flex_partition_three` → `placevalue:flexible_partition` {"fpTask":["three"],"band":999,"fpGap":"either"}; `placevalue:flex_partition_ways` → `placevalue:flexible_partition` {"fpTask":["ways"]}
<!-- /informational -->

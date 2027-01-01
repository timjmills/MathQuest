// ws-guided-echo - two judges of a scored page's items, from lf-roles critic r8b on composing:chart_to_120 Guided M / L
// (design/status/lf-roles/critic-r8b.md, D5 and n5; lane lf-builds, 2026-11-13).
//
//   GUIDED-MODEL-ECHO  no try on a Guided page shows the Model's own prompt: the same template and the same picture (its
//                      payload with the answer places taken out - `blanks`, `targets`, `answer`, `ans`). D5: the Model was the
//                      96-120 chart window with 100 traced; try 4 was the same window with 100 blank, so the pupil copied the
//                      Model's answer. Judged on Guided at every size and seed asked.
//   SCORE-SLOTS        the "Score / N" a page prints equals the answer places the pupil writes on its scored items: the sum of
//                      each item's template `inputs(payload)` that are graded (the Model and anchors unscored). n5: Score /3
//                      over three chart windows holding 5 empty squares. Judged on guided, independent, more-practice, test and
//                      review (Error analysis: one judgement a cell, its shown work is not the pupil's), for the templates named by --score-templates (default chartwindow: a template that scores one
//                      point a cell whatever its slots - a stack, a number family - is a separate ruling, not judged here).
//
//   (chart_120 critic r1, 2026-11-13 - judged from the built plan's items, so they read what the role dealt:)
//   SCORE-SLOTS        also on opener, mixed-practice, pre-skill-check and lesson (F6: Score /2 over 4 squares on the opener,
//                      /6 over 13 on mixed practice): Score = the labelled (scored) cells, a chart window counting its empty squares.
//   TF-FALSE           True or False? deals False statements (F1: 4 of 4 True - a multi-gap window had no wrong answer): every page
//                      of 2+ statements holds at least one True and one False, and over the seeds 35-65 % are False (PT-TOF-1).
//   EA-PATTERN         Error analysis cannot be answered by counting gaps (F2: every multi-gap window Correct): over the seeds, the
//                      windows of 2+ gaps are judged both Correct and Fix it.
//   CROSS-GIVEAWAY     no window prints, as a chart number, a square another window of the SAME squares leaves empty (F4: band 120
//                      grid=rows - one window, three items copying each other's answers; F9: band 10). With --variants it also
//                      runs hundreds_chart_fill's band x grid values on independent / more-practice. Overlapping (not identical)
//                      windows that share an answer are counted and reported (OVERLAP-INFO), not failed.
//                      (chart_120 critic r2 N2) and on the SCREEN hosts: the online worksheet's cards (initWorksheet, 6 cards) and
//                      the quiz builder's questions (addMultipleQuestions, 3), over --screen-seeds (default 20) - the screen deal
//                      repeated a band-120 window, so two cards printed each other's answers (L13 paper = screen).
//   (lead 2026-11-14, chart_120 r3 n1 upgraded; "Numbers to fill in" ruling:)
//   CROSS-GIVEAWAY     now ANY value missing in one window and printed in another window of the same sheet FAILS, the same squares
//                      or only overlapping (chart_to_120 independent M seed 18144 on 448bc5e74: item 1 missing 94, item 3 prints it);
//                      a Model / anchor's traced answers count as printed. The dealers blank shared squares consistently
//                      (chart-giveaway.js setChartSheet; band 120 repeats one pattern every five columns).
//   BLANK-COUNT        every dealt window holds exactly the chosen number of blanks (--tiles, default 5), capped silently at the
//                      legal maximum min(half, R x min(ceil(C/2), C-2)); row counts differ by at most 1; no whole row blank; never
//                      more than half the squares; every blank a printed neighbour; the key holds one answer a blank (Score /N =
//                      SCORE-SLOTS); a Guided page holds 3 (lead ruling (a)). Every role drawn, the online worksheet, the quiz and the practice card. --seed-list a,b picks seeds.
//   (critic blanks, 2026-11-14:)
//   LESSON-EMPTY-PAGE  no lesson packet page past the first is empty, and pupil and key (when built) print the same page count (B1).
//   CROSS-GIVEAWAY     on a lesson, the whole PACKET is one sheet and its worked examples (plan.meta.exampleQs) count as printed (B2).
//   OPTION-ITEMS       (--variants) every offered tiles value 2/3/4/6/8 deals Independent / Test windows >= 2/3 of the default's,
//                      each holding min(N, cap) - band 120's 3 x 5 cap is 6 (B3).
//   GUIDED-TRY-COUNT   a Guided chart page deals 2+ tries after its Model (B4).
//   (chart_120 critic r2, 2026-11-14:)
//   MODEL-STATE-MARKS  every Scripted Model state and lesson-anchor panel whose step says "Write N" (or "Write a, b and c") draws N
//                      in that state's drawing, and each state adds one mark group: what it draws newly is trace grey, what an
//                      earlier state drew is solid. Judged when the Model's template is one of scripted-model.js TRACE_TEMPLATES
//                      (N1: a two-gap chart window's "Write 101." state drew no 101, and its last state traced 101 and 104 both).
//                      Also judged (lf-ops sizes r2, critic r1 F1) for every template with its own `stepState` (stack, long-
//                      multiplication, area-model ...), whose Scripted Model states must also CHANGE: a state whose step has an
//                      "=" or a "Write" draws something the state before it did not (the column / area Models drew every state
//                      but the last blank).
//   EA-WORK-COHERENT   (lf-ops sizes r2, critic r1 F2 / F12) on Error analysis, True or False? and Reason It, an area model's
//                      shown work is coherent: no box holds a grouped number, and the total is the parts' sum or that sum less one
//                      part ("1,590" split as "1" | "590"; a "dropped zeros" total beside the right part).
//   EA-WRONG-KIND      (lf-ops sizes r2, critic r1 F3 / F4) a column multiplication's wrong work on EA / TF / Reason It is never
//                      the two factors added, and over a skill's pages its 4+ wrong works show at least two kinds of error.
//   MODEL-FINAL-COMPLETE (lf-ops sizes N-round, critic r2 N1) the last Scripted Model state and the last lesson anchor-chart
//                      panel of a template with its own `stepState` hold every number the item's answered drawing (the key)
//                      writes: no work place - an area model's partial-sum lines - is left empty by the final state.
//   COLUMN-NO-GROUP    (lf-ops sizes N-round, critic r2 N2) no comma or other grouping mark is drawn in a digit row of a column
//                      template (stack, long-multiplication), on the pupil page or its key (EA's "2 1 , 7 6 3" moved Th one place).
//   (lf-ops sizes, the roles round, 2026-12-31:)
//   MODEL-PAGES        (critic r1 F11) a Scripted Model of 6 or fewer states takes at most 2 pages at M and 3 at L, and no page
//                      before its last leaves room for the next state (area_model_4by1 M: 6 states on 3 pages; 2by2 / 3by2 L: 4 on 4).
//                      Judged on multiplication's step-state Models (stack x, long-multiplication, area-model).
//   WP-FILL            (word problems M) a story whose work space draws an area model stands two or more to a page at M.
//   STEP-PARSE         (critic r1 F10, VQ-9 / H17) every Scripted Model step of a multiplication skill is whole sentences: it ends in a
//                      full stop, and no number runs straight into the next ("each digit of 10 11 × 0 = 0 11 × 1 = 11").
//   STORY-ROLE         (critic r1 F13) a multiplication story of a 4-digit by 1-digit or 3-digit by 2-digit item counts the smaller
//                      number as the groups and the larger as the size of one ("3,532 rows of flowers. Each row has 2").
//   NUM-FMT            (critic r1 F14) a multiplication page and its key write 4+ digit numbers of running text one way: never both
//                      "24976" and "24,976". Digit tracks, model part boxes and answer boxes are not running text.
//   SIZE-TITLE         (critic r1 F15) a preset skill whose own label names a size pair ("2-Digit by 2-Digit") prints that pair in the
//                      title of every page titled "I Can ...".
//   (lf-ops sizes critic r3, the column round, 2026-12-31:)
//   KEY-CARRIES        (F1, AK-2) a key fills the carry boxes of every column multiplication by one digit that regroups: the filled boxes
//                      on the key are at least the carries its items write (a page whose cells draw no carry strip is not judged).
//   MODEL-DIGITS       (F6 / F7) a long multiplication's worked example (lesson chart, Model of the Opener and Guided page) multiplies by
//                      a tens digit and a ones digit of 2-9 and regroups in its tens row (982 x 16, 47 x 90 were the examples).
//   TRY-TRACED         (F8, PT-OPN-6) on lesson, opener and guided the first tries of a long multiplication, or of a 4-digit by 1-digit
//                      column, hold a grey start: one cell at least draws trace ink and still leaves answer places empty.
//   STEP-INK           (F6, P-LC-9) the chart's "write the 0" state draws only the placeholder 0 grey; the row before it is black.
//   VOCAB-RING         (F9) a multiplication lesson's vocabulary match has one right answer a picture: a picture that is a whole number
//                      sentence rings the one part it names ("135 x 4 = 540" was a product and a number ending in 0 at once).
//   TITLE-WHOLE        (F2, H17) no Review title stops at "N-digit" ("Review: multiplying 3-digit").
//   GUIDED-ONE-SHEET   (F5) a long-multiplication Guided of six grids or fewer stands on one sheet (L: 5 tries on two pages, 36 / 50 % empty).
//   EA-WRONG-KIND also (critic r2 N4) an area model of 4 or more parts: the wrong works a skill's Error analysis, True or False? and
//                      Reason It pages show at ONE seed and size are two kinds or more (left a part out | dropped a part's zeros).
//   (lf-ops sizes r3 area, critic 2026-12-31 - multiplication:area_model_* only, laid out at the printed size:)
//   VOCAB-ONE          (F1) at most ONE picture of a lesson's vocabulary match is an equation "a × b = c".
//   CHART-ONE-STEP     (F2, F3) every panel of the lesson's anchor chart holds one step beside its own drawing, and the chart takes at
//                      most 2 pages.
//   EQ-WRAP            (F2) no equation of the chart's or the Scripted Model's words breaks over two lines.
//   AREA-WHITE         (F3, F4, F10) no page of lesson, guided or (M) mixed practice leaves more than 30 % of its body blank.
//   HINT-WHOLE         (F5) a Guided hint line is whole sentences or whole gaps, never both; the key's holds no gap.
//   STEP-SIDE          (F6) a model of two rows names its side parts in the Steps band of Guided and the opener.
//   NUM-COMMA          (F7, VA-42) every number of 4+ digits on the page and its key is grouped - boxes, work lines, totals and text.
//   WP-FRAME           (F10, AK-1) an area model stands 2 mm or more inside its work space on word problems, and the key's frames lie
//                      within 1 px of the pupil page's.
//   RULE-DRAWN         (F4) an area-model cell of a ruled grid draws its own rule: the grid-gap rule prints no ink in the PDF.
//   SAY-AGREE          every Say frame a page prints - the opener's UNFILLED one among them - agrees in number with the page's
//                      Model item (N3: "The missing number is __." under a two-gap Model): an item of k > 1 answer parts
//                      (`keyParts`) prints a plural frame, with k blanks when it is unfilled. Judged on chart windows.
//   CHART-SQUARE       on Reason It / True or False? / Error analysis, laid out at its printed size, no chart square is narrower
//                      than the 14 mm writing floor (F10: band 100 Reason It L squeezed A | B beside the response to 10.4 mm squares).
//   (chart blanks critic r2, 2026-11-20:)
//   LESSON-TWIN        no two pupil windows of one lesson packet hold the same squares and gaps (worked example left out; R2-1).
//   ANSWER-VARIETY     on a page of 4+ pupil windows no one answer set covers half of them or more on a lesson sheet (r4 F1), more than half on other roles (R2-1).
//   CROSSING-IN-PLAY   a chart_to_120 lesson packet leaves a pupil gap at 100, 101, 110 or 111 (R2-1).
//   STEP-COVER         on a page with a Steps band every gap is solved by a printed step from a printed neighbour (R2-2).
//   SHEET-ANSWER-SET   no two pupil windows on one lesson page share their sorted answer set (r4 F1).
//   ANSWER-REUSE       at most a third of a lesson practice page's answers were asked on an earlier page of the packet (r4 F2).
//   NEAR-TWIN          no two pupil windows of a lesson packet share 60 % of the larger's squares with the same gaps there (r4 F2).
//   PRACTICE-FILL      a lesson practice page prints at least its capacity minus 1 items, or rows-of-ten grids (r4 F2).
//   SHEET-REASK        an Independent window re-asks at most 1 answer a Guided window on the same lesson teaching sheet asked (r6 H1).
//   GRID-BLANK-FLOOR   every rows-of-ten grid on a lesson practice page holds at least 5 blanks (r6 H2).
//   COL-RUN            at most one column of a lesson rows-of-ten grid is blank in every row (r6 H3).
//   EDGE-SHARE         a lesson practice page's rows-of-ten gaps on edge columns (1, 10) are at most half its gaps (r7 H4).
//   PAGE-COL-RUN       no column of a lesson practice page's rows-of-ten grids is blank in more than 4 of its rows (r7 H4).
//   MODEL-ROWS         over a seed sweep (10+ seeds), the hcf lesson teaching sheet's Model sits on 3+ distinct chart rows (A23 guard).
//   SKELETON-TWIN      no two rows-of-ten grids of a lesson practice page share 4+ gap places (row in grid, column) (r7 H4).
//   LESSON-SECTIONS    a chart lesson teaching sheet prints at least 1 Guided and, at M, 2 Independent windows (critic blanks r5 G1).
//   BLANK-COUNT        the band-120 lesson's practice page prints three rows of ten (the ruled fallback): its count is what the
//                      packet leaves free, judged by the other blank rules, not the 3 of the windows.
//   STRIP-NUMBERS      a lesson sheet's Steps zone and strip name no number (11 and up) that is not printed in, or a key of, a
//                      cell on its page (F5: "The number before is 109 ... Write 110." beside windows with no 109 or 110).
//   PARTNER-RANGE      (critic mixed r2 F1) on a chart lesson to 20 / 30 / 40 / 50 no other problem goes past the chart (9 tens on a chart to 20).
//   BAND-REASK         (F2) there no page asks the same few numbers again: the practice page each number once, the others twice at most,
//                      1.5 empty squares for each different number, two windows of the charts to 40 / 50 share two answers at most.
//   BAND-SOLVE         every empty square there is read by a printed Step, and its number is printed nowhere else on the page.
//   BAND-FOOT          (F3) no page there leaves over a fifth of its body empty under the frame, or runs past it.
//   LESSON-BANDS       a chart lesson to 20 / 30 / 40 / 50 prints its teaching, practice and Mixed windows (2026-12-31: the packet-wide
//                      rules, met on the charts to 100 and 120, left the short charts a practice page with no problem on it).
//   BUILD-TIME         no chart sheet takes over 8 s to build (2026-12-31: the dealer searched a full sheet 24 x 60 times a try, and
//                      the 120-chart lesson took 27 s where the live one took 1 s; no page check could see it).
//   LESSON-MIXED       (lead ruling A11) the chart lesson is ALSO built with mixed:true (the optional "+ mixed" Mixed practice
//                      page) and that page is judged by the lesson rules: SHEET-ANSWER-SET, NEAR-TWIN and LESSON-TWIN (against
//                      every earlier pupil window), ANSWER-REUSE (<= 1/3 of its answers asked earlier; A13 givens are printed,
//                      not gaps, so never counted), STEP-COVER, CROSS-GIVEAWAY (A13 exception kept) and BLANK-COUNT. Findings read
//                      `LESSON-MIXED <rule> ...`. On by default whenever lesson is a scored role (so precritic's guided-echo gate
//                      runs it); --no-mixed skips it. hundreds_chart_fill is judged at its default band and at band 100;
//                      --mixed-band N builds band N only. LEAD: the lesson skill holds at least half the Mixed page (leadHalf).
//                      FILL: the Mixed part is ONE page holding 4+ lesson windows and 6+ items; ONCE: no answer is asked twice on it (LR-6).
//   LESSON-L-SCORE     a chart lesson's practice page at L asks at most 20 answers (DN-1).
//
//   node tests/scripts/ws-guided-echo.cjs --skill composing:chart_to_120 [--seeds 8] [--sizes M,L] [--only GUIDED-MODEL-ECHO] [--variants]
//   MQ_ROOT=<tree> judges another checkout (ws-backtest commit-pair rows; the harness serves that tree)
// Last line `ws-guided-echo: OK (...)` / `FAIL - n finding(s)`; exit 1 on FAIL, 2 on usage or error.
'use strict';
const TOOL = 'ws-guided-echo';
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i > -1 && i + 1 < argv.length ? argv[i + 1] : d; };
const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);

(async () => {
    const keys = list(arg('skill', arg('skills', '')));
    if (!keys.length || keys.some((k) => !k.includes(':'))) { console.log(`${TOOL}: FAIL - usage: --skill cat:skill[,..]`); process.exit(2); }
    const N = Number(arg('seeds', '8'));
    const sizes = list(arg('sizes', 'M,L'));
    const only = arg('only', null) ? list(arg('only')) : null;
    const scoreTpl = list(arg('score-templates', 'chartwindow'));
    const scoreRoles = list(arg('score-roles', 'guided,independent,more-practice,test,review,error-analysis,opener,mixed-practice,pre-skill-check,lesson,true-false,reason-it,scripted-model,word-problems'));
    const variants = argv.includes('--variants');
    const noMixed = argv.includes('--no-mixed');
    const chartGaps = arg('chart-gaps', null) ? list(arg('chart-gaps')) : null;   // (the short charts' "Empty squares" settings to build; else all four)
    const mixedBand = arg('mixed-band', null) ? Number(arg('mixed-band')) : 0;   // (LESSON-MIXED: the one band to build; else default, + 100 on hcf)
    const tilesOpt = arg('tiles', null) ? Number(arg('tiles')) : null;   // (BLANK-COUNT: "Numbers to fill in" to deal and judge)
    const H = require('../lib/ws-harness.cjs');
    // (a seeded Math.random: the screen deals - the worksheet and the quiz builder - draw from it; `__wsReseed` per seed)
    const app = await H.open({ seed: 1 });
    let res;
    try {
        // (one evaluate per key x size x seed, and per key x band for --variants: a whole run in one call passed the browser's
        // protocol timeout once --variants was added; the TF / EA / overlap tallies live on window.__geState between calls)
        const call = (part) => app.page.evaluate(async ({ keys, N, sizes, only, scoreTpl, scoreRoles, part, noMixed, mixedBand, chartGaps }) => {
            const { seedFrom = 1, seedTo = N, vBand = null, finalize = false, screen = 0, tilesOpt = null } = part || {};
            // (BLANK-COUNT's chosen number: --tiles, else the skill's default 5; number_chart_fill keeps "1 to 3, dealt" - not judged)
            const tilesWant = tilesOpt || 5;
            const variantsOnly = vBand !== null;
            const on = (id) => !only || only.includes(id);
            const pageRule = ['PARTNER-RANGE', 'BAND-REASK', 'BAND-SOLVE', 'BAND-FOOT', 'SCORE-SLOTS', 'TF-FALSE', 'EA-PATTERN', 'CROSS-GIVEAWAY', 'BLANK-COUNT', 'LESSON-EMPTY-PAGE', 'GUIDED-TRY-COUNT', 'OPTION-ITEMS', 'STRIP-NUMBERS', 'CHART-SQUARE', 'MODEL-STATE-MARKS', 'SAY-AGREE', 'LESSON-TWIN', 'ANSWER-VARIETY', 'CROSSING-IN-PLAY', 'STEP-COVER', 'SHEET-ANSWER-SET', 'ANSWER-REUSE', 'NEAR-TWIN', 'PRACTICE-FILL', 'LESSON-SECTIONS', 'SHEET-REASK', 'GRID-BLANK-FLOOR', 'COL-RUN', 'EDGE-SHARE', 'PAGE-COL-RUN', 'SKELETON-TWIN', 'MODEL-ROWS', 'LESSON-MIXED', 'LESSON-BANDS', 'BUILD-TIME', 'EA-WORK-COHERENT', 'EA-WRONG-KIND', 'MODEL-FINAL-COMPLETE', 'COLUMN-NO-GROUP', 'MODEL-PAGES', 'WP-FILL', 'STEP-PARSE', 'STORY-ROLE', 'NUM-FMT', 'SIZE-TITLE', 'KEY-CARRIES', 'MODEL-DIGITS', 'TRY-TRACED', 'STEP-INK', 'VOCAB-RING', 'TITLE-WHOLE', 'GUIDED-ONE-SHEET', 'VOCAB-ONE', 'CHART-ONE-STEP', 'EQ-WRAP', 'AREA-WHITE', 'HINT-WHOLE', 'STEP-SIDE', 'NUM-COMMA', 'WP-FRAME', 'RULE-DRAWN'].some(on);
            // (the templates whose Model states draw their marks; absent on a tree without the export - every template then)
            let TRACE = null;
            try { const SMm = await import(new URL('js/modules/sheet/roles/scripted-model.js', location.href).href); TRACE = SMm.TRACE_TEMPLATES || null; } catch (e) { TRACE = null; }
            // (lf-ops sizes r2, critic r1 F1: the templates with their own `stepState` - stack, long-multiplication, area-model ...,
            // the drawing the lesson anchor chart uses - are judged too; the Model drew their states blank and the check never looked)
            let REG = null;
            try { REG = await import(new URL('js/modules/sheet/registry.js', location.href).href); } catch (e) { REG = null; }
            const hasStepState = (id) => { try { return !!(REG && REG.hasCell(id) && typeof REG.getCell(id).stepState === 'function'); } catch (e) { return false; } };
            // MODEL-STATE-MARKS: states = [{text, drawn: Map(value -> ink)}] in order
            const writeVals = (t) => { const m = String(t).match(/\bWrite ((?:\d[\d,]*)(?:(?:, | and )\d[\d,]*)*)\./); return m ? m[1].split(/, | and /).map((x) => x.replace(/,/g, '')) : []; };
            const drawnOf = (el) => { const d = new Map(), places = new Map(); Object.defineProperty(d, 'places', { value: places });
                // (places: value -> [places it is written in, of them solid]: a number may be written again in a NEW place - the two ways of
                // one product, a whole in the mixed number and then in its part - and that second place is rightly trace)
                const put = (v, ink) => { const c = places.get(v) || [0, 0]; places.set(v, [c[0] + 1, c[1] + (ink === 'trace' ? 0 : 1)]); d.set(v, ink); };
                el.querySelectorAll('[data-ws-slot], [data-ws-aslot]').forEach((e) => { const v = e.textContent.replace(/[,\s]/g, ''); if (!v) return; const inkEl = e.hasAttribute('data-ws-ink') ? e : e.querySelector('[data-ws-ink]'); put(v, inkEl ? inkEl.getAttribute('data-ws-ink') : (/949494/i.test(e.getAttribute('style') || '') ? 'trace' : 'solid')); });
                // (lf-ops sizes r2: a stack / long-multiplication writes a step's digits as ink marks inside ONE slot - each digit in its
                // own place box - so the marks are read too: every ink mark, the newest (trace) digits joined in reading order - "Write
                // 13." over two place boxes - and the state's ink signature, which MODEL-STATE-CHANGE compares)
                const inks = [...el.querySelectorAll('[data-ws-ink]')].filter((e) => !e.querySelector('[data-ws-ink]')).map((e) => [e.textContent.replace(/[,\s]/g, ''), e.getAttribute('data-ws-ink')]).filter(([v]) => v);
                Object.defineProperty(d, 'inkVals', { value: new Set(inks.map(([v]) => v)) });
                Object.defineProperty(d, 'traceJoin', { value: inks.filter(([, ink]) => ink === 'trace').map(([v]) => v).join('') });
                Object.defineProperty(d, 'sig', { value: inks.map(([v, ink]) => `${v}:${ink}`).join('|') });
                return d; };
            const judgeStates = (label, states, stepTpl) => {
                let prev = new Map(); prev.places = new Map();
                states.forEach((st, k) => {
                    // MODEL-STATE-CHANGE (stepState templates): a state whose step does arithmetic ("4 × 4 = 16", "Write ...")
                    // draws something the state before it did not - the Model's states change step by step
                    const sameAsPrev = (st.drawn.sig || '') === (prev.sig || '') && st.drawn.size === prev.size && [...st.drawn.keys()].every((v) => prev.has(v));
                    if (stepTpl && k > 0 && /=|\bWrite\b/.test(st.text) && sameAsPrev) out.push(`MODEL-STATE-MARKS ${label} state ${k + 1}: "${st.text}" draws nothing new - its drawing is state ${k}'s`);
                    const miss = writeVals(st.text).filter((v) => !st.drawn.has(v) && !(st.drawn.inkVals && st.drawn.inkVals.has(v)) && !(st.drawn.traceJoin || '').includes(v));
                    if (miss.length) out.push(`MODEL-STATE-MARKS ${label} state ${k + 1}: "${st.text}" but its drawing shows no ${miss.join(', ')}`);
                    const oldGrey = [...st.drawn].filter(([v]) => prev.has(v) && st.drawn.places.get(v)[1] < prev.places.get(v)[0]).map(([v]) => v);
                    const newSolid = [...st.drawn].filter(([v, ink]) => !prev.has(v) && ink !== 'trace' && writeVals(st.text).includes(v)).map(([v]) => v);
                    if (oldGrey.length) out.push(`MODEL-STATE-MARKS ${label} state ${k + 1}: ${oldGrey.join(', ')} (written in an earlier state) is still trace grey - one new mark group a state, earlier marks solid`);
                    if (newSolid.length) out.push(`MODEL-STATE-MARKS ${label} state ${k + 1}: ${newSolid.join(', ')} is new in this state but not trace grey`);
                    prev = st.drawn;
                });
            };
            const out = []; let pages = 0;
            const full0 = (b) => !b || b >= 100;
            // BUILD-TIME: a chart sheet builds in 8 s (the page's first build also loads the kit: 1-2 s after it on a quiet machine)
            const slow = (label, ms) => { if (ms > 8000 && on('BUILD-TIME')) out.push(`BUILD-TIME ${label}: built in ${(ms / 1000).toFixed(1)} s (at most 8 s)`); };
            // a cell's PICTURE with its answers taken out. A chart window (table.k2-chart): its shape and the number its first
            // square stands for, read from any printed square (across +1, down +10) - so two windows with other blanks are one
            // picture. Any other template: its markup with every answer place's content emptied.
            const picture = (c) => {
                const tpl = c.getAttribute('data-ws-cell');
                const tb = c.querySelector('table.k2-chart');
                if (tb) {
                    const rows = [...tb.querySelectorAll('tr')]; const C = rows.length ? rows[0].querySelectorAll('td').length : 0;
                    let base = null;
                    rows.forEach((tr, r) => [...tr.querySelectorAll('td')].forEach((td, k) => {
                        if (base !== null || td.querySelector('[data-ws-slot]')) return;
                        const v = parseInt(td.textContent.replace(/[^0-9]/g, ''), 10); if (Number.isFinite(v)) base = v - (r * 10 + k);
                    }));
                    return `${tpl}|${rows.length}x${C}@${base}`;
                }
                const x = c.cloneNode(true);
                // (a column stack is one slot as a whole: only its answer and carry boxes are emptied, its two numbers are the picture)
                x.querySelectorAll('[data-ws-slot]').forEach((e) => { if (e.matches('.ws-stack')) e.querySelectorAll('.ab, .rg').forEach((b) => { b.innerHTML = ''; }); else e.innerHTML = ''; });
                x.querySelectorAll('.ws-modeltab, [data-ws-label], .ws-letter').forEach((e) => e.remove());
                return `${tpl}|${x.innerHTML.replace(/\sdata-ws-ink="[^"]*"/g, '').replace(/\s+/g, ' ')}`;
            };
            const cellsOf = (html) => {
                const d = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
                return [...d.querySelectorAll('[data-ws-cell]')].filter((c) => !c.parentElement.closest('[data-ws-cell]'));
            };
            // the built plan, page by page: its grid items (q, key, nolabel) and its html parts (the lesson's Steps zone and strip)
            const planPages = (plan) => (plan && Array.isArray(plan.pages) ? plan.pages : []).map((pg) => {
                const items = [], htmls = [];
                const walk = (x) => {
                    if (!x || typeof x !== 'object') return;
                    if (Array.isArray(x)) { x.forEach(walk); return; }
                    if (x.kind === 'grid' && Array.isArray(x.items)) items.push(...x.items.filter(Boolean));
                    if (typeof x.html === 'string') htmls.push(x.html);
                    for (const k of ['sections', 'parts', 'content']) if (x[k]) walk(x[k]);
                };
                walk(pg);
                return { items, htmls };
            });
            const winOf = (q) => {
                // (a quiz question keeps the chartwindow cell, not `chartWindow`: its payload is the window)
                const cp = q && q.cell && q.cell.template === 'chartwindow' && q.cell.payload;
                const w = (q && q.chartWindow) || (cp ? { rows: cp.rows, cols: cp.cols } : null);
                if (!w || !Array.isArray(w.rows) || !Array.isArray(w.cols)) return null;
                const raw = Array.isArray(q.keyParts) && q.keyParts.length ? q.keyParts : String(q.ans === undefined ? '' : q.ans).split(/\s*,\s*/);
                return { rows: w.rows.map(Number), cols: w.cols.map(Number), gaps: raw.map((x) => Number(String(x).replace(/,/g, ''))).filter(Number.isFinite) };
            };
            const printsN = (c, n) => !c.gaps.includes(n) && c.rows.includes(Math.floor((n - 1) / 10)) && c.cols.includes((n - 1) % 10);
            const nums = (t) => (String(t || '').replace(/<[^>]+>/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number);
            const itemNums = (q) => {
                const s = new Set();
                const c = winOf(q);
                if (c) for (const r of c.rows) for (const k of c.cols) s.add(r * 10 + k + 1);
                else nums(JSON.stringify((q && q.cell && q.cell.payload) || {})).forEach((n) => s.add(n));
                nums(q && q.text).forEach((n) => s.add(n));
                nums(Array.isArray(q && q.ans) ? q.ans.join(' ') : q && q.ans).forEach((n) => s.add(n));
                return s;
            };
            const st = window.__geState || (window.__geState = { tf: { pages: 0, falseN: 0, all: 0 }, ea: { multiCorrect: 0, multiFix: 0 }, overlap: 0 });
            const tf = st.tf, ea = st.ea;
            const judgeGiveaway = (label, items) => {
                // (lead 2026-11-14, chart_120 r3 n1 upgraded: ANY value missing in one window and printed in another window of the
                // same sheet fails - the same squares or only overlapping ones. A Model / anchor draws its answers (traced), so
                // its gaps count as printed.)
                const ws = items.map((it) => { const w = winOf(it.q); return w && Object.assign(w, { shows: !!(it.anchor || it.model) }); }).filter(Boolean);
                for (let i = 0; i < ws.length; i++) for (let j = 0; j < ws.length; j++) {
                    if (i === j) continue;
                    const a = ws[i], b = ws[j];
                    if (a.shows) continue;
                    // (lead ruling A13: in a lesson PACKET a band-100 practice rows-of-ten grid printed LATER than a teaching window
                    // prints that window's gaps as given - asked and answered on the earlier page; every other case still fails)
                    if (/lesson packet/.test(label) && j > i && !b.shows && a.cols.length !== 10 && b.cols.length === 10 && b.rows.length === 3 && Math.max(...b.rows) <= 9) continue;
                    const hit = a.gaps.filter((n) => printsN(b, n) || (b.shows && b.gaps.includes(n)));
                    if (!hit.length) continue;
                    const twin = a.rows.join() === b.rows.join() && a.cols.join() === b.cols.join();
                    out.push(`CROSS-GIVEAWAY ${label}: window ${i + 1}'s missing ${hit.join(', ')} is printed in window ${j + 1}${twin ? ' (the same squares)' : ' (an overlapping window)'}`);
                }
            };
            // BLANK-COUNT (lead ruling 2026-11-14, "Numbers to fill in"): every dealt window holds exactly the chosen number of
            // blanks - capped, silently, at the most its R x C squares can legally hold - spread across its rows (row counts differ
            // by at most 1), no whole row blank, never more than half its squares, every blank a printed neighbour in the window.
            // (band 120's 3 x 5 window - rows 91-120 - shares one pattern every five columns: at most 2 a row, 6 a window; critic blanks B3;
            // band 20's 2 x 5 windows, all on rows 1-20, the same way: 4 a window)
            const capOf = (R, C, rows) => Math.max(1, Math.min(Math.floor(R * C / 2), R * Math.min(Math.ceil(C / 2), Math.max(1, C - 2)), rows && C === 5 && rows.join() === '9,10,11' ? 6 : rows && C === 5 && rows.join() === '0,1' ? 4 : Infinity));
            const judgeBlanks = (label, items, want) => {
                if (/number_chart_fill/.test(label)) return;
                items.forEach((it, k) => {
                    const q = it && it.q; const w = winOf(q); if (!w) return;
                    const cp = q.cell && q.cell.template === 'chartwindow' && q.cell.payload;
                    const blanks = cp && Array.isArray(cp.blanks) ? cp.blanks.map(Number) : w.gaps;
                    const R = w.rows.length, C = w.cols.length;
                    // (want may be a function of the window: the band-120 lesson's practice rows grid holds what the packet leaves free)
                    const wantW = typeof want === 'function' ? want(w, blanks) : want;
                    const exp = Math.min(capOf(R, C, w.rows), wantW);
                    const f = [];
                    if (blanks.length !== exp) f.push(`${blanks.length} blank(s), want ${exp}${exp < wantW ? ` (${wantW} capped)` : ''}`);
                    if (w.gaps.length !== blanks.length) f.push(`key holds ${w.gaps.length} answer(s) for ${blanks.length} blank(s)`);
                    if (blanks.length * 2 > R * C) f.push(`${blanks.length} of ${R * C} squares blank (more than half)`);
                    const per = w.rows.map((r) => blanks.filter((n) => Math.floor((n - 1) / 10) === r).length);
                    if (per.some((x) => x >= C)) f.push('a whole row is blank');
                    if (Math.max(...per) - Math.min(...per) > 1 && blanks.length >= R) f.push(`blanks bunched by row (${per.join('/')})`);
                    if (blanks.length < R && per.some((x) => x > 1)) f.push(`blanks bunched by row (${per.join('/')})`);
                    const isB = new Set(blanks);
                    const inW = (n) => w.rows.includes(Math.floor((n - 1) / 10)) && w.cols.includes((n - 1) % 10);
                    const lone = blanks.filter((n) => { const c = (n - 1) % 10; return ![c > 0 ? n - 1 : null, c < 9 ? n + 1 : null, n - 10, n + 10].some((m) => m && inW(m) && !isB.has(m)); });
                    if (lone.length) f.push(`blank ${lone.join(', ')} has no printed neighbour`);
                    if (f.length) out.push(`BLANK-COUNT ${label} item ${k + 1}: ${f.join('; ')}`);
                });
            };
            if (screen) {
                // CROSS-GIVEAWAY on the screen hosts (r2 N2): the app's own deals, Math.random reseeded per seed
                if (window.__mqLoadWorksheet) await window.__mqLoadWorksheet();
                if (window.__mqLoadDeferred) await window.__mqLoadDeferred();
                for (const key of keys) {
                    const [categoryId, skillId] = key.split(':');
                    for (let s = 1; s <= screen; s++) {
                        const st0 = window.state;
                        try {
                            if (window.__wsReseed) window.__wsReseed(s);
                            st0.category = categoryId; st0.skill = skillId; st0.gameMode = 'worksheet'; st0.isMixedMode = false; st0.problemCount = 6;
                            st0.skillOptions = tilesOpt ? { tiles: tilesOpt } : null;
                            await window.initWorksheet();
                            pages++;
                            if (on('CROSS-GIVEAWAY')) judgeGiveaway(`${key} online worksheet seed ${s}`, (st0.worksheetQs || []).map((q) => ({ q })));
                            if (on('BLANK-COUNT')) judgeBlanks(`${key} online worksheet seed ${s}`, (st0.worksheetQs || []).map((q) => ({ q })), tilesWant);
                        } catch (e) { out.push(`${key} worksheet seed ${s}: not composed (${String(e && e.message || e).slice(0, 120)})`); }
                        try {
                            if (window.__wsReseed) window.__wsReseed(s);
                            window.openQuizBuilder();
                            window.addMultipleQuestions(skillId, 3, categoryId);
                            await window.saveQuiz();
                            const tests = (await window.listTests()) || [];
                            const t = tests.slice().sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')))[0];
                            pages++;
                            const qq = (t ? t.sections.flatMap((x) => x.questions) : []).map((x) => ({ q: x.questionData }));
                            if (on('CROSS-GIVEAWAY')) judgeGiveaway(`${key} quiz seed ${s}`, qq);
                            if (on('BLANK-COUNT')) judgeBlanks(`${key} quiz seed ${s}`, qq, tilesWant);
                            if (t && window.deleteTest) await window.deleteTest(t.id);
                        } catch (e) { out.push(`${key} quiz seed ${s}: not composed (${String(e && e.message || e).slice(0, 120)})`); }
                        // (the practice card: one window, BLANK-COUNT)
                        if (on('BLANK-COUNT')) try {
                            const q = window.generateQuestionFor({ category: categoryId, skill: skillId, seed: s, ...(tilesOpt ? { opts: { tiles: tilesOpt } } : {}) });
                            pages++;
                            judgeBlanks(`${key} practice card seed ${s}`, [{ q }], tilesWant);
                        } catch (e) { out.push(`${key} card seed ${s}: not composed (${String(e && e.message || e).slice(0, 120)})`); }
                    }
                }
                return { out, pages };
            }
            for (const key of keys) {
                const [categoryId, skillId] = key.split(':');
                if (variantsOnly && on('CROSS-GIVEAWAY') && /^(hundreds_chart_fill|chart_to_120|number_chart_fill)$/.test(skillId)) {
                    const base = skillId === 'chart_to_120' ? { band: 120 } : {};
                    // (the chart's option values, card chartwindow §7a: "Numbers to" and the grid)
                    const bands = skillId === 'chart_to_120' ? [120] : skillId === 'hundreds_chart_fill' ? [10, 20, 30, 40, 50, 100, 120] : [undefined];
                    const grids = skillId === 'number_chart_fill' ? [undefined] : ['window', 'rows', 'whole'];
                    for (const band of bands.filter((b) => vBand === 'all' || String(b) === String(vBand))) for (const grid of grids) for (const role of ['independent', 'more-practice']) for (let s = 1; s <= Math.min(N, 4); s++) {
                        const opts = Object.assign({}, base, band !== undefined ? { band } : {}, grid ? { grid } : {}, tilesOpt ? { tiles: tilesOpt } : {});
                        let r; try { r = await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId, opts }] }], size: 'L', paper: 'A4', seed: s, key: false }); } catch (e) { continue; }
                        pages++;
                        planPages(r.plan).forEach((pg, pi) => judgeGiveaway(`${key} ${JSON.stringify(opts)} ${role} L seed ${s} p${pi + 1}`, pg.items));
                        if (on('BLANK-COUNT')) judgeBlanks(`${key} ${JSON.stringify(opts)} ${role} L seed ${s}`, planPages(r.plan).flatMap((pg) => pg.items), tilesWant);
                    }
                }
                // OPTION-ITEMS (critic blanks B3): every offered "Numbers to fill in" keeps the page dense - Independent and Test deal at
                // least two thirds of the default's windows - and each window holds min(N, the legal cap) (BLANK-COUNT)
                if (variantsOnly && vBand === 'tiles' && on('OPTION-ITEMS') && /^(hundreds_chart_fill|chart_to_120)$/.test(skillId)) {
                    for (const role of ['independent', 'test']) for (const size of sizes) for (let s = 1; s <= Math.min(N, 2); s++) {
                        const count = async (tiles) => { const r = await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId, ...(tiles ? { opts: { tiles } } : {}) }] }], size, paper: 'A4', seed: s, key: false }); pages++; return planPages(r.plan).flatMap((pg) => pg.items); };
                        const base = (await count(null)).filter((it) => winOf(it.q)).length;
                        for (const t of [2, 3, 4, 6, 8]) {
                            const its = await count(t);
                            const n = its.filter((it) => winOf(it.q)).length;
                            if (n * 3 < base * 2) out.push(`OPTION-ITEMS ${key} tiles ${t} ${role} ${size} seed ${s}: ${n} window(s) where the default deals ${base}`);
                            if (on('BLANK-COUNT')) judgeBlanks(`${key} tiles ${t} ${role} ${size} seed ${s}`, its, t);
                        }
                    }
                }
                if (!variantsOnly && !finalize) for (const size of sizes) for (let s = seedFrom; s <= seedTo; s++) {
                    for (const role of pageRule ? scoreRoles : ['guided']) {
                        if (role !== 'guided' && !pageRule) continue;
                        let r;
                        const t0 = performance.now(); try { r = await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId, ...(tilesOpt ? { opts: { tiles: tilesOpt } } : {}) }] }], size, paper: 'A4', seed: s, key: false }); slow(`${key} ${role} ${size} seed ${s}`, performance.now() - t0); } catch (e) { out.push(`${key} ${role} ${size} seed ${s}: not composed (${String(e && e.message || e).slice(0, 120)})`); continue; }
                        pages++;
                        const meta = (r.plan && r.plan.meta) || {};
                        const cells = cellsOf(r.pupilHtml);
                        if (role === 'guided' && on('GUIDED-MODEL-ECHO') && cells.length > 1) {
                            const m = picture(cells[0]);
                            cells.slice(1).forEach((c, i) => { if (picture(c) === m) out.push(`GUIDED-MODEL-ECHO ${key} guided ${size} seed ${s}: try ${i + 1} shows the Model's own picture (${m.slice(0, 80)}) - the pupil can copy the Model's answer`); });
                        }
                        const pp = planPages(r.plan);
                        const scoredItems = pp.flatMap((pg) => pg.items).filter((it) => !it.nolabel && !it.anchor && it.q);
                        if (on('SCORE-SLOTS') && Number.isFinite(Number(meta.scoreOutOf)) && scoredItems.some((it) => it.q.cell && scoreTpl.includes(it.q.cell.template))) {
                            // (Error analysis and True or False?: ONE judgement a cell - the shown work's squares are not the pupil's)
                            const one = role === 'error-analysis' || role === 'true-false' || role === 'reason-it';
                            const want = scoredItems.reduce((a, it) => a + (!one && it.q.cell && scoreTpl.includes(it.q.cell.template) ? Math.max(1, (Array.isArray(it.q.keyParts) && it.q.keyParts.length) || 1) : 1), 0);
                            if (Number(meta.scoreOutOf) !== want) out.push(`SCORE-SLOTS ${key} ${role} ${size} seed ${s}: Score /${meta.scoreOutOf} but its ${scoredItems.length} scored cell(s) hold ${want} answer places`);
                        }
                        if (on('TF-FALSE') && role === 'true-false') {
                            const flags = scoredItems.map((it) => /^False/.test(String((it.key && it.key.short) || '')));
                            tf.pages++; tf.all += flags.length; tf.falseN += flags.filter(Boolean).length;
                            if (flags.length >= 2 && (flags.every(Boolean) || !flags.some(Boolean))) out.push(`TF-FALSE ${key} true-false ${size} seed ${s}: ${flags.filter(Boolean).length} of ${flags.length} statements False (every page holds a True and a False)`);
                        }
                        if (on('EA-PATTERN') && role === 'error-analysis') {
                            for (const it of scoredItems) {
                                const c = winOf(it.q); if (!c || c.gaps.length < 2) continue;
                                if (/^Correct/i.test(String((it.key && it.key.short) || ''))) ea.multiCorrect++; else ea.multiFix++;
                            }
                        }
                        // EA-WORK-COHERENT (lf-ops sizes r2, critic r1 F2 / F12): the finished work an area model shows on a thinking
                        // page is a pupil's work: no box holds a grouped number ("1,590" split into "1" | "590"), and the total is the sum
                        // of the parts shown, or that sum less one part (the "left out a part" error) - never a total the parts do not make.
                        if (on('EA-WORK-COHERENT') && ['error-analysis', 'true-false', 'reason-it'].includes(role)) {
                            const d = new DOMParser().parseFromString(`<div>${r.pupilHtml}</div>`, 'text/html');
                            d.querySelectorAll('[data-ws-cell="area-model"]').forEach((c, ci) => {
                                const val = (id) => { const e = c.querySelector(`[data-ws-slot="${id}"]`); return e ? e.textContent.replace(/\s/g, '') : null; };
                                const parts = []; for (let k = 0; val(`part-${k}`) !== null; k++) parts.push(val(`part-${k}`));
                                const tot = val('total');
                                if (!parts.length || tot === null || !tot || parts.some((x) => !x)) return;
                                const lab = `${key} ${role} ${size} seed ${s} model ${ci + 1}`;
                                // (critic r3 F7: a well grouped number - "1,590" - is one value; "1,59" or a list "1,590,90" is not)
                                const grouped = parts.concat([tot]).filter((x) => /,/.test(x) && !/^\d{1,3}(,\d{3})+$/.test(x));
                                if (grouped.length) { out.push(`EA-WORK-COHERENT ${lab}: a box holds a badly grouped number (${grouped.join(', ')}) - parts ${parts.join(' | ')}, total ${tot}`); return; }
                                const un = (x) => Number(x.replace(/,/g, '')); const P = parts.map(un), T = un(tot), S = P.reduce((a, b) => a + b, 0);
                                if (T !== S && !P.some((x) => S - x === T)) out.push(`EA-WORK-COHERENT ${lab}: the parts ${parts.join(' + ')} = ${S} do not make the total ${tot} (nor does any part left out)`);
                            });
                        }
                        // EA-WRONG-KIND (lf-ops sizes r2, critic r1 F3 / F4): a column multiplication's wrong work is a pupil's error in the
                        // column work - never the two factors ADDED (the default distractor) - and over a skill's thinking pages it shows
                        // at least two kinds of error (judged at the end of the skill, below)
                        if (on('EA-WRONG-KIND') && ['error-analysis', 'true-false', 'reason-it'].includes(role)) {
                            // (the wrong work each item's page shows is roles/compose.js wrongOf - the provider's wrongAnswer, as the roles use it)
                            let CMP = null; try { CMP = await import(new URL('js/modules/sheet/roles/compose.js', location.href).href); } catch (e) { CMP = null; }
                            for (const it of CMP ? pp.flatMap((pg) => pg.items) : []) {
                                const cl = it && it.q && it.q.cell;
                                if (!cl || !(cl.template === 'long-multiplication' || (cl.template === 'stack' && cl.payload && cl.payload.op === '*'))) continue;
                                let w = null; try { w = CMP.wrongOf({ q: it.q }); } catch (e) { w = null; }
                                const wv = w ? w.value : undefined; const th = { misconception: w && w.misconception };
                                if (wv === undefined || wv === null || wv === '') continue;
                                const ops = cl.template === 'long-multiplication' ? [Number(cl.payload.a), Number(cl.payload.b)] : (cl.payload.operands || []).map(Number);
                                if (ops.length === 2 && Number(String(wv).replace(/,/g, '')) === ops[0] + ops[1]) out.push(`EA-WRONG-KIND ${key} ${role} ${size} seed ${s}: the wrong work for ${ops[0]} × ${ops[1]} is ${wv}, the factors added - not a column-multiplication error`);
                                (window.__geKinds = window.__geKinds || {})[key] = (window.__geKinds[key] || []).concat([th.misconception || 'unnamed']);
                            }
                        }
                        if (on('CROSS-GIVEAWAY')) pp.forEach((pg, pi) => judgeGiveaway(`${key} ${role} ${size} seed ${s} p${pi + 1}`, pg.items));
                        // (critic blanks B2: a lesson PACKET is one sheet - every page's windows together, its worked examples printed)
                        const packet = role === 'lesson' ? (r.keyPlans || [r.plan]).flatMap((pl) => planPages(pl)) : null;
                        if (packet && on('CROSS-GIVEAWAY') && /chart/.test(skillId)) {
                            // (every part's worked examples - the chart page's and the teaching sheet's - are printed windows of the packet)
                            const exQs = (r.partPlans || [{ plans: [r.plan] }]).flatMap((pp0) => (pp0.plans || []).flatMap((pl) => (pl && pl.meta && pl.meta.exampleQs) || []));
                            const ex = (exQs.length ? exQs : ((r.plan && r.plan.meta && r.plan.meta.exampleQs) || [])).map((q) => ({ q, anchor: true }));
                            judgeGiveaway(`${key} lesson packet ${size} seed ${s}`, ex.concat(packet.flatMap((pg) => pg.items).filter((it) => it && it.q && !it.anchor && !it.model)));
                        }
                        // (chart blanks critic r2, 2026-11-20 - R2-1 / R2-2:)
                        // LESSON-TWIN: no two pupil windows of one lesson packet are the same squares with the same gaps (the
                        // worked example is shown, not answered: left out). ANSWER-VARIETY: on a page of 4+ pupil windows no one
                        // answer set (a window's sorted gaps) covers more than half of them. CROSSING-IN-PLAY: a band-120 lesson
                        // packet leaves at least one pupil gap at 100, 101, 110 or 111. STEP-COVER: on a page with a Steps band,
                        // every gap is solved by a printed step from a printed neighbour (left +1, up +10, top row: down -10,
                        // and right -1 only when "Look right" is printed).
                        const pupilWins = (its) => its.filter((it) => it && it.q && !it.anchor && !it.model).map((it) => winOf(it.q)).filter(Boolean);
                        const pagesJ = packet || pp;
                        if (packet && on('LESSON-TWIN') && /chart/.test(skillId)) {
                            const seenTw = new Map();
                            packet.forEach((pg, pi) => pupilWins(pg.items).forEach((w, wi) => {
                                const k = `${w.rows.join('.')}|${w.cols.join('.')}|${w.gaps.slice().sort((a, b) => a - b).join('.')}`;
                                if (seenTw.has(k)) out.push(`LESSON-TWIN ${key} lesson ${size} seed ${s}: p${pi + 1} window ${wi + 1} is ${seenTw.get(k)} again (the same squares and gaps)`);
                                else seenTw.set(k, `p${pi + 1} window ${wi + 1}`);
                            }));
                        }
                        // (not a Scripted Model: its cells are the states of ONE worked window)
                        if (on('ANSWER-VARIETY') && /chart/.test(skillId) && role !== 'scripted-model') pagesJ.forEach((pg, pi) => {
                            const ws = pupilWins(pg.items); if (ws.length < 4) return;
                            const cnt = new Map(); ws.forEach((w) => { const k = w.gaps.slice().sort((a, b) => a - b).join(', '); cnt.set(k, (cnt.get(k) || 0) + 1); });
                            const [topSet, topN] = [...cnt].sort((a, b) => b[1] - a[1])[0];
                            // half or more on a LESSON sheet (r4 F1, a lesson finding); more than half on the other roles (R2-1 as built)
                            if (role === 'lesson' ? topN * 2 >= ws.length : topN * 2 > ws.length) out.push(`ANSWER-VARIETY ${key} ${role} ${size} seed ${s} p${pi + 1}: ${topN} of ${ws.length} windows answer ${topSet}`);
                        });
                        if (packet && on('CROSSING-IN-PLAY') && skillId === 'chart_to_120') {
                            const all = packet.flatMap((pg) => pupilWins(pg.items)).flatMap((w) => w.gaps);
                            if (!all.some((n) => [100, 101, 110, 111].includes(n))) out.push(`CROSSING-IN-PLAY ${key} lesson ${size} seed ${s}: no pupil gap at 100, 101, 110 or 111 in the packet (gaps ${[...new Set(all)].sort((a, b) => a - b).join(', ')})`);
                        }
                        if (on('STEP-COVER') && /chart/.test(skillId)) pagesJ.forEach((pg, pi) => {
                            const doc = new DOMParser().parseFromString(`<div>${pg.htmls.join(' ')}</div>`, 'text/html');
                            const stp = [...doc.querySelectorAll('.mq-lstrip li, .mq-lstepszone li, ol.mq-lsteps li')].map((e) => e.textContent).join(' | ');
                            if (!/Look (left|up)/i.test(stp)) return;
                            const has = { L: /Look left/i.test(stp), U: /Look up/i.test(stp), D: /Look down/i.test(stp), R: /Look right/i.test(stp) };
                            pupilWins(pg.items).forEach((w, wi) => {
                                const inW = (n) => w.rows.includes(Math.floor((n - 1) / 10)) && w.cols.includes((n - 1) % 10);
                                const pr = (n) => inW(n) && !w.gaps.includes(n);
                                const top = Math.min(...w.rows);
                                const bad = w.gaps.filter((n) => {
                                    const c = (n - 1) % 10, r = Math.floor((n - 1) / 10);
                                    return !((has.L && c > 0 && pr(n - 1)) || (has.U && pr(n - 10)) || (has.D && r === top && pr(n + 10)) || (has.R && c < 9 && pr(n + 1)));
                                });
                                if (bad.length) out.push(`STEP-COVER ${key} ${role} ${size} seed ${s} p${pi + 1} window ${wi + 1}: no printed step solves ${bad.join(', ')} from a printed neighbour (steps: ${Object.keys(has).filter((k) => has[k]).join('')})`);
                            });
                        });
                        // (chart blanks critic r4, 2026-11-20 - F1 / F2:)
                        // SHEET-ANSWER-SET: no two pupil windows on one lesson page share their sorted answer set. ANSWER-REUSE: at most a
                        // third of a lesson practice page's answers were already answers of a pupil window on an earlier page. NEAR-TWIN:
                        // no two pupil windows of the packet share 60 % or more of the larger one's squares with the same gaps in the shared
                        // squares (and at least one gap there). PRACTICE-FILL: the lesson practice page prints at least its capacity minus
                        // 1 items, or is filled with rows-of-ten grids (3 x 10).
                        const pkParts = packet && /chart/.test(skillId) ? (r.partPlans || []).flatMap((x) => (x.plans || []).flatMap((pl) => planPages(pl).map((pg) => ({ part: x.part, items: pg.items, plan: pl })))) : null;
                        if (pkParts && on('SHEET-ANSWER-SET')) pkParts.forEach((pg, pi) => {
                            const seenS = new Map();
                            pupilWins(pg.items).forEach((w, wi) => {
                                const k = w.gaps.slice().sort((a, b) => a - b).join(', ');
                                if (!k) return;
                                if (seenS.has(k)) out.push(`SHEET-ANSWER-SET ${key} lesson ${size} seed ${s} p${pi + 1}: window ${wi + 1} answers ${k}, as window ${seenS.get(k)} on the same page`);
                                else seenS.set(k, wi + 1);
                            });
                        });
                        if (pkParts && on('ANSWER-REUSE')) {
                            const earlier = new Set();
                            pkParts.forEach((pg, pi) => {
                                const gs = pupilWins(pg.items).flatMap((w) => w.gaps);
                                if (pg.part === 'practice' && gs.length) {
                                    const re = gs.filter((n) => earlier.has(n)).length;
                                    if (re * 3 > gs.length) out.push(`ANSWER-REUSE ${key} lesson ${size} seed ${s} p${pi + 1}: ${re} of ${gs.length} practice answers were asked on an earlier page (at most a third)`);
                                }
                                gs.forEach((n) => earlier.add(n));
                            });
                        }
                        if (pkParts && on('NEAR-TWIN')) {
                            const all = pkParts.flatMap((pg, pi) => pupilWins(pg.items).map((w, wi) => ({ w, at: `p${pi + 1} window ${wi + 1}` })));
                            const sq = (w) => { const z = new Set(); for (const rr of w.rows) for (const c of w.cols) z.add(rr * 10 + c + 1); return z; };
                            for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
                                const A = sq(all[i].w), B = sq(all[j].w);
                                const sh = [...A].filter((n) => B.has(n));
                                if (sh.length * 10 < Math.max(A.size, B.size) * 6) continue;
                                const gA = sh.filter((n) => all[i].w.gaps.includes(n)).sort((a, b) => a - b).join('.'), gB = sh.filter((n) => all[j].w.gaps.includes(n)).sort((a, b) => a - b).join('.');
                                if (gA && gA === gB) out.push(`NEAR-TWIN ${key} lesson ${size} seed ${s}: ${all[j].at} shares ${sh.length} of ${Math.max(A.size, B.size)} squares with ${all[i].at}, the same gaps (${gA.replace(/\./g, ', ')}) in them`);
                            }
                        }
                        if (pkParts && on('PRACTICE-FILL')) pkParts.forEach((pg, pi) => {
                            if (pg.part !== 'practice') return;
                            const f0 = pg.plan && pg.plan.meta && Array.isArray(pg.plan.meta.fits) && pg.plan.meta.fits[0];
                            const cap = f0 && Number(f0.perPage);
                            const its = pg.items.filter((it) => it && it.q && !it.anchor && !it.model);
                            const ws = its.map((it) => winOf(it.q)).filter(Boolean);
                            const rowsGrids = ws.length && ws.every((w) => w.rows.length === 3 && w.cols.length === 10);
                            if (cap && its.length < cap - 1 && !rowsGrids) out.push(`PRACTICE-FILL ${key} lesson ${size} seed ${s} p${pi + 1}: ${its.length} item(s) on a practice page that holds ${cap} (at least ${cap - 1}, or rows-of-ten grids)`);
                        });
                        // (chart blanks critic r6, 2026-11-20 - H1 / H2 / H3:)
                        // SHEET-REASK: on a lesson teaching sheet, an Independent window re-asks at most 1 answer a Guided window on the same
                        // sheet asked (the plan's first meta.guided pupil windows are Guided). GRID-BLANK-FLOOR: every rows-of-ten grid (3 x 10)
                        // on a lesson practice page holds at least 5 blanks. COL-RUN: at most one column of a rows-of-ten grid is blank in every row.
                        if (packet && on('SHEET-REASK') && /chart/.test(skillId)) (r.partPlans || []).filter((x) => x.part === 'teach').flatMap((x) => x.plans || []).forEach((pl) => {
                            const g = Number(pl && pl.meta && pl.meta.guided) || 0;
                            const ws = planPages(pl).flatMap((pg) => pupilWins(pg.items));
                            const gAsk = new Set(ws.slice(0, g).flatMap((w) => w.gaps));
                            const reW = ws.slice(g).map((w) => w.gaps.filter((n) => gAsk.has(n)));
                            const tot = reW.reduce((t, x) => t + x.length, 0), all = ws.slice(g).reduce((t, w) => t + w.gaps.length, 0);
                            reW.forEach((re, wi) => { if (re.length > 1) out.push(`SHEET-REASK ${key} lesson ${size} seed ${s}: Independent window ${wi + 1} re-asks ${re.length} Guided answer(s) on the same sheet (${re.join(', ')}; at most 1; ${tot} of ${all} on the sheet)`); });
                        });
                        if (pkParts && (on('GRID-BLANK-FLOOR') || on('COL-RUN'))) pkParts.forEach((pg, pi) => {
                            if (pg.part !== 'practice') return;
                            pupilWins(pg.items).forEach((w, wi) => {
                                if (!(w.rows.length === 3 && w.cols.length === 10)) return;
                                const lo = Math.min(...w.rows) * 10 + 1, hi = Math.max(...w.rows) * 10 + 10;
                                if (on('GRID-BLANK-FLOOR') && w.gaps.length < 5) out.push(`GRID-BLANK-FLOOR ${key} lesson ${size} seed ${s} p${pi + 1}: rows-of-ten grid ${wi + 1} (${lo}-${hi}) has ${w.gaps.length} blank(s) (at least 5)`);
                                const full = w.cols.filter((c) => w.rows.every((rr) => w.gaps.includes(rr * 10 + c + 1)));
                                if (on('COL-RUN') && full.length > 1) out.push(`COL-RUN ${key} lesson ${size} seed ${s} p${pi + 1}: rows-of-ten grid ${wi + 1} (${lo}-${hi}) has ${full.length} columns blank all the way down (at most 1)`);
                            });
                        });
                        // EDGE-SHARE / PAGE-COL-RUN / SKELETON-TWIN (critic blanks r7 H4): the practice page's rows-of-ten grids, read as one page
                        if (pkParts && skillId === 'hundreds_chart_fill' && (on('EDGE-SHARE') || on('PAGE-COL-RUN') || on('SKELETON-TWIN'))) pkParts.forEach((pg, pi) => {
                            if (pg.part !== 'practice') return;
                            const gs = pupilWins(pg.items).filter((w) => w.rows.length === 3 && w.cols.length === 10);
                            if (!gs.length) return;
                            const all = gs.flatMap((w) => w.gaps);
                            const edge = all.filter((n) => (n - 1) % 10 === 0 || n % 10 === 0).length;
                            if (on('EDGE-SHARE') && edge * 2 > all.length) out.push(`EDGE-SHARE ${key} lesson ${size} seed ${s} p${pi + 1}: ${edge} of ${all.length} gaps on edge columns (at most half)`);
                            if (on('PAGE-COL-RUN')) for (let c = 0; c < 10; c++) { const k = gs.reduce((t, w) => t + w.rows.filter((rr) => w.gaps.includes(rr * 10 + c + 1)).length, 0); if (k > 4) out.push(`PAGE-COL-RUN ${key} lesson ${size} seed ${s} p${pi + 1}: column ${c + 1} blank in ${k} of ${gs.length * 3} rows (at most 4)`); }
                            if (on('SKELETON-TWIN')) {
                                const sk = (w) => new Set(w.gaps.map((n) => `${Math.floor((n - 1) / 10) - Math.min(...w.rows)}:${(n - 1) % 10}`));
                                for (let i = 0; i < gs.length; i++) for (let j = i + 1; j < gs.length; j++) { const A = sk(gs[i]), B = sk(gs[j]); let sh = 0, sd = 0; for (const d of [-2, -1, 0, 1, 2]) { const k = [...A].filter((x) => { const [rr, cc] = x.split(':'); return B.has(`${Number(rr) + d}:${cc}`); }).length; if (k > sh) { sh = k; sd = d; } } if (sh >= 4) out.push(`SKELETON-TWIN ${key} lesson ${size} seed ${s} p${pi + 1}: grids ${i + 1} and ${j + 1} share ${sh} gap places${sd ? ` after a ${sd > 0 ? '+' : ''}${sd} row shift` : ''} (at most 3)`); }
                            }
                        });
                        // MODEL-ROWS (lead ruling A23): each seed reports its teaching sheet's Model row; the sweep is judged in node
                        if (packet && on('MODEL-ROWS') && skillId === 'hundreds_chart_fill') {
                            const tp = (r.partPlans || []).filter((x) => x.part === 'teach').flatMap((x) => x.plans || []);
                            const ex = tp[0] && tp[0].meta && Array.isArray(tp[0].meta.exampleQs) ? tp[0].meta.exampleQs[0] : null;
                            const w = ex && ex.chartWindow;
                            if (w && Array.isArray(w.rows)) out.push(`MODEL-AT ${key} lesson ${size} seed ${s}: row ${Math.min(...w.rows)} col ${Math.min(...w.cols)}`);
                        }
                        // LESSON-SECTIONS (critic blanks r5 G1): the chart lesson teaching sheet prints Guided (>= 1 window) and
                        // Independent (>= 2 windows) - a placement that drops a section fails here, never silently.
                        if (packet && on('LESSON-SECTIONS') && /chart/.test(skillId)) {
                            const tp = (r.partPlans || []).filter((x) => x.part === 'teach').flatMap((x) => x.plans || []);
                            if (!tp.length) out.push(`LESSON-SECTIONS ${key} lesson ${size} seed ${s}: no teaching sheet`);
                            tp.forEach((pl) => {
                                const m = (pl && pl.meta) || {};
                                const g = Number(m.guided) || 0, ind = Number(m.independent) || 0;
                                const iMin = size === 'M' ? 2 : 0;   // (at L the sheet holds the Model and Guided only - r4 printed no Independent at L either)
                                if (g < 1 || ind < iMin) out.push(`LESSON-SECTIONS ${key} lesson ${size} seed ${s}: the teaching sheet prints ${g} Guided and ${ind} Independent window(s) (at least 1 and ${iMin})`);
                            });
                        }
                        // LESSON-EMPTY-PAGE (critic blanks B1): no page of a lesson packet past its first is printed empty, and the key
                        // prints as many pages as the pupil copy
                        if (packet && on('LESSON-EMPTY-PAGE')) {
                            // (a chart of more than four steps runs on to a second page: its panels are no items - area models, 2026-12-31)
                            const chartOn = [...new DOMParser().parseFromString(`<div>${r.pupilHtml}</div>`, 'text/html').querySelectorAll('.ws-page')].map((p) => !!p.querySelector('.mq-cstatecell, .mq-cstate'));
                            packet.forEach((pg, pi) => { if (pi > 0 && !chartOn[pi] && !pg.items.some((it) => it && (it.q || it.source || it.anchor))) out.push(`LESSON-EMPTY-PAGE ${key} lesson ${size} seed ${s}: page ${pi + 1} of ${packet.length} holds no item`); });
                            // (B1 on 335e6cc2b: the practice part drew a page from a plan of none - pageCount 3 over 2 planned pages)
                            if (Number(r.pageCount) > packet.length) out.push(`LESSON-EMPTY-PAGE ${key} lesson ${size} seed ${s}: ${r.pageCount} pupil page(s) printed, ${packet.length} with a plan (an empty page)`);
                            if (Number(r.keyPageCount) > 0 && Number(r.pageCount) !== Number(r.keyPageCount)) out.push(`LESSON-EMPTY-PAGE ${key} lesson ${size} seed ${s}: ${r.pageCount} pupil page(s), ${r.keyPageCount} key page(s)`);
                        }
                        // LESSON-BANDS: every shorter chart's lesson still prints its windows (first seed; band 10 has one window)
                        if (role === 'lesson' && ['LESSON-BANDS', 'PARTNER-RANGE', 'BAND-REASK', 'BAND-SOLVE', 'BAND-FOOT'].some(on) && skillId === 'hundreds_chart_fill' && (s === seedFrom)) for (const gk of (chartGaps || ['scatter', 'row', 'column', 'pattern'])) for (const b of [20, 30, 40, 50]) {
                            // (`gk`: the "Empty squares" setting. A run down a column needs three rows: the chart to 20 deals scattered squares)
                            const kind = gk === 'column' && b === 20 ? 'scatter' : gk, bk = gk === 'scatter' ? `${b}` : `${b} ${gk}`;
                            const looks = { scatter: ['Look left', 'Look up', 'Look down'], row: ['Look left'], column: ['Look up'], pattern: ['Look left'] }[kind];
                            let rb = null; const t2 = performance.now();
                            try { rb = await window.buildSheet({ role, mixed: true, sections: [{ skills: [{ categoryId, skillId, opts: gk === 'scatter' ? { band: b } : { band: b, gaps: gk } }] }], size, paper: 'A4', seed: s, key: false }); slow(`${key} band ${bk} lesson ${size} seed ${s}`, performance.now() - t2); } catch (e) { out.push(`LESSON-BANDS ${key} band ${bk} lesson ${size} seed ${s}: not built (${String(e && e.message || e).slice(0, 120)})`); continue; }
                            const d = document.createElement('div'); d.innerHTML = rb.pupilHtml;
                            const same = (rb.partPlans || []).filter((x) => x.part === 'teach' || x.part === 'practice').flatMap((x) => (x.plans || []).flatMap((pl) => planPages(pl)).flatMap((pg) => { const ks = pupilWins(pg.items).map((w) => w.gaps.slice().sort((x1, y1) => x1 - y1).join(', ')); return ks.filter((k, i) => ks.indexOf(k) !== i); }));
                            if (on('LESSON-BANDS') && same.length) out.push(`LESSON-BANDS ${key} band ${bk} lesson ${size} seed ${s}: two windows of a page ask the same answers (${same.join(' ; ')})`);
                            const cw = [...d.querySelectorAll('.ws-page')].map((p) => p.querySelectorAll('[data-ws-cell="chartwindow"]').length).slice(1);   // (after the chart page)
                            const need = size === 'M' ? [3, 1, 2] : [2, 1, 2];   // (the practice page prints the whole chart in one or two pieces)
                            if (on('LESSON-BANDS')) if (cw.length !== 3 || need.some((x, i) => cw[i] < x)) out.push(`LESSON-BANDS ${key} band ${bk} lesson ${size} seed ${s}: ${cw.join(' / ')} chart windows on the teaching / practice / Mixed pages (at least ${need.join(' / ')}, one page each)`);
                            // BAND-SOLVE (critic short r1): the chart page works every Step the pupil pages print
                            if (on('BAND-SOLVE')) { const p1 = ((d.querySelector('.ws-page') || {}).textContent || ''); const miss = looks.filter((w) => !p1.includes(w)); if (miss.length) out.push(`BAND-SOLVE ${key} band ${bk} lesson ${size} seed ${s} chart page: "${miss.join('", "')}" is a Step no panel works`);
                                const all = d.textContent || '', idle = ['Look left', 'Look up', 'Look down'].filter((w) => !looks.includes(w) && all.includes(w)); if (idle.length) out.push(`BAND-SOLVE ${key} band ${bk} lesson ${size} seed ${s}: "${idle.join('", "')}" is a Step this setting never needs`); }
                            // BAND-REASK (critic short r1 F3): "10 + 3 = __" and "10 + __ = 13" are one question; none comes twice, nor a Warm-up's again
                            const asked = new Map(), taught = [], practised = [];
                            const shown = ((rb.partPlans || []).filter((x) => x.part === 'chart').flatMap((x) => (x.plans || []).flatMap((pl) => ((pl && pl.meta && pl.meta.exampleQs) || []).map(winOf).filter(Boolean))));
                            // PARTNER-RANGE / BAND-REASK / BAND-SOLVE (critic mixed r2 F1, F2): each page of the packet by itself
                            const at = `${key} band ${bk} lesson ${size} seed ${s}`;
                            for (const x of (rb.partPlans || [])) if (['teach', 'practice', 'mixed'].includes(x.part)) for (const pl of x.plans || []) for (const pg0 of (pl && pl.pages) || []) {
                                const its = []; const walk = (y) => { if (!y || typeof y !== 'object') return; if (Array.isArray(y)) { y.forEach(walk); return; } if (y.kind === 'grid') its.push(...(y.items || []).filter((it) => it && it.q && !it.anchor && !it.model)); for (const k of ['sections', 'parts', 'content', 'contents']) if (y[k]) walk(y[k]); }; walk(pg0);
                                const ws = pupilWins(its), gaps = ws.flatMap((w) => w.gaps), diff = new Set(gaps), gapSet = diff;
                                const others = its.filter((it) => !winOf(it.q));
                                if (on('PARTNER-RANGE')) others.forEach((it) => { const n = (`${it.q.text || ''}`.match(/\d+/g) || []).map(Number).concat(Number(it.q.ans) || 0, /tens/.test(it.q.text || '') ? Number(it.q.ans) * 10 : 0); if (Math.max(...n) > b) out.push(`PARTNER-RANGE ${at} ${x.part}: "${it.q.text}" (${it.q.ans}) goes past the chart to ${b}`); });
                                // (critic short r2 N1 / R1: the Mixed page reprinted a teaching window - over half of its answers again)
                                if (x.part === 'teach') taught.push(...ws.map((w) => w.gaps));
                                if (on('BAND-REASK') && x.part === 'mixed') ws.forEach((w) => { const g = taught.find((v) => v.filter((n) => w.gaps.includes(n)).length > Math.max(v.length, w.gaps.length) / 2); if (g) out.push(`BAND-REASK ${at} mixed: a window asks ${w.gaps.join(', ')}, the teaching page's ${g.join(', ')}`); });
                                if (on('BAND-REASK')) others.forEach((it) => { const t = String(it.q.text || ''); const kd = /tens/.test(t) ? `${it.q.ans} tens` : /^10 \+/.test(t) ? `10 and ${Math.max(Number(it.q.ans), ...(t.match(/\d+/g) || []).map(Number)) - 10}` : ''; if (!kd) return; if (asked.has(kd)) out.push(`BAND-REASK ${at} ${x.part}: "${t}" was asked on the ${asked.get(kd)} page (${kd})`); asked.set(kd, x.part); });
                                // (LESSON-BANDS, the setting kept: a run along a row, a run down a column, every other square of a row)
                                if (on('LESSON-BANDS') && kind !== 'scatter') ws.forEach((w) => {
                                    const has = (n) => w.gaps.includes(n), row = (n) => Math.floor((n - 1) / 10), top = Math.min(...w.rows);
                                    const off = w.gaps.filter((n) => { const side = (has(n - 1) && row(n - 1) === row(n)) || (has(n + 1) && row(n + 1) === row(n)), down = has(n - 10) || has(n + 10), two = (has(n - 2) && row(n - 2) === row(n)) || (has(n + 2) && row(n + 2) === row(n));
                                        return kind === 'row' ? !side : kind === 'column' ? side || row(n) === top || !down : side || !two; });
                                    if (off.length || !w.gaps.length) out.push(`LESSON-BANDS ${at} ${x.part}: a window's empty squares ${w.gaps.join(', ')} are not "${kind}" (${off.join(', ')})`);
                                });
                                if (on('BAND-SOLVE') && kind !== 'scatter') others.forEach((it) => { if (/more_less/.test(it.q.skillId || '') && Number(it.q.ans) - Number(it.q.pv && it.q.pv.given) !== (kind === 'column' ? 10 : 1)) out.push(`BAND-SOLVE ${at} ${x.part}: "${it.q.text}" is not the move this setting teaches`); });
                                if (on('BAND-SOLVE')) others.forEach((it) => { if (/more_less/.test(it.q.skillId || '') && Number(it.q.pv && it.q.pv.given) - Number(it.q.ans) === 1) out.push(`BAND-SOLVE ${at} ${x.part}: "${it.q.text}" - no Step takes away 1`); });
                                // (critic runs r1, the run and every-other-square settings: the chart page's own worked chart again; a Mixed chart
                                // whose numbers the practice page asked; at 50, room enough, one row printed twice)
                                if (x.part === 'practice') practised.push(...ws.map((w) => w.gaps));
                                if (on('BAND-REASK') && kind !== 'scatter') {
                                    const k0 = (w) => w.gaps.slice().sort((a1, a2) => a1 - a2).join(', ');
                                    ws.forEach((w) => { if (shown.some((v) => k0(v) === k0(w))) out.push(`BAND-REASK ${at} ${x.part}: a window asks ${k0(w)}, the chart page's worked answers`); });
                                    if (x.part === 'mixed') ws.forEach((w) => { const n = Math.max(...practised.map((v) => v.filter((y) => w.gaps.includes(y)).length)); if (n > w.gaps.length / 2) out.push(`BAND-REASK ${at} mixed: ${n} of a window's ${w.gaps.length} numbers (${k0(w)}) were asked on one practice chart`); });
                                    if (b === 50 && kind !== 'column') { const tw = [...diff].filter((n) => gaps.filter((y) => y === n).length > 1); if (tw.length) out.push(`BAND-REASK ${at} ${x.part}: ${tw.join(', ')} asked twice (five rows hold four windows that share none)`); }
                                }
                                if (on('BAND-REASK') && x.part === 'teach' && diff.size < 6) out.push(`BAND-REASK ${at} teach: the page asks only ${diff.size} different numbers (at least 6)`);
                                if (on('BAND-REASK')) {
                                    const cnt = (n) => gaps.filter((y) => y === n).length, over = [...diff].filter((n) => cnt(n) > (x.part === 'practice' ? 1 : 2));
                                    if (over.length) out.push(`BAND-REASK ${at} ${x.part}: ${over.map((n) => `${n} asked ${cnt(n)} times`).join(', ')}`);
                                    if (gaps.length > 1.5 * diff.size) out.push(`BAND-REASK ${at} ${x.part}: ${gaps.length} empty squares, ${diff.size} different numbers (at most 1.5 for each)`);
                                    if (b >= 40) ws.forEach((w, i) => ws.slice(i + 1).forEach((v) => { const sh = w.gaps.filter((n) => v.gaps.includes(n)); if (sh.length > 2) out.push(`BAND-REASK ${at} ${x.part}: two windows both ask ${sh.join(', ')}`); }));
                                    const use = others.filter((it) => /more_less/.test(it.q.skillId || it.q.requestedSkillId || '')).map((it) => Number(it.q.ans)), twice = use.filter((n, i) => use.indexOf(n) !== i || gapSet.has(n));
                                    if (twice.length) out.push(`BAND-REASK ${at} ${x.part}: a sentence asks ${twice.join(', ')} again`);
                                    // (found on 50 at L: "10 more than 23", then "10 less than 33" - the second line prints the first one's answer)
                                    const sents = others.filter((it) => /more_less/.test(it.q.skillId || '')).map((it) => [Number(it.q.pv && it.q.pv.given), Number(it.q.ans)]), undo = sents.filter(([n, a], i) => sents.slice(i + 1).some(([m, c]) => m === a && c === n));
                                    if (undo.length > sents.length / 6) out.push(`BAND-REASK ${at} ${x.part}: ${undo.length} of ${sents.length} sentences are undone by another (${undo.map(([n, a]) => `${n} and ${a}`).join(', ')})`);
                                }
                                if (on('BAND-SOLVE')) {
                                    const inW = (w, n) => w.rows.includes(Math.floor((n - 1) / 10)) && w.cols.includes((n - 1) % 10), pr = (w, n) => inW(w, n) && !w.gaps.includes(n);
                                    ws.forEach((w) => w.gaps.forEach((n) => { const top = Math.floor((n - 1) / 10) === Math.min(...w.rows), left = (n - 1) % 10 > 0; const d1 = kind === 'column' ? 10 : 1; let m = n - d1; while (kind !== 'scatter' && inW(w, m) && w.gaps.includes(m) && m % 10 !== (d1 === 1 ? 0 : -1)) m -= d1; if (kind !== 'scatter' ? !(pr(w, m) && (d1 === 10 || Math.floor((m - 1) / 10) === Math.floor((n - 1) / 10))) : !((left && pr(w, n - 1)) || pr(w, n - 10) || (top && pr(w, n + 10)))) out.push(`BAND-SOLVE ${at} ${x.part}: no Step reads ${n} from a printed neighbour`); }));
                                    [...diff].forEach((n) => { if (ws.some((w) => pr(w, n)) || others.some((it) => (`${it.q.text || ''}`.match(/\d+/g) || []).map(Number).some((y) => y > 10 && y === n) || (/more_less/.test(it.q.skillId || '') && Number(it.q.pv && it.q.pv.given) === n))) out.push(`BAND-SOLVE ${at} ${x.part}: ${n} is empty in a window and printed elsewhere on the page`); });
                                }
                            }
                            // BAND-FOOT (critic mixed r2 F3, LR-13): the paper under a page's frame, as printed, is at most a fifth of the body
                            if (on('BAND-FOOT')) {
                                const fr = document.createElement('iframe'); fr.style.cssText = 'position:absolute;left:0;top:0;width:900px;height:1200px;visibility:hidden'; document.body.appendChild(fr);
                                fr.contentDocument.open(); fr.contentDocument.write(window.sheetDocument(rb.pupilHtml, 'x')); fr.contentDocument.close();
                                await new Promise((ok) => setTimeout(ok, 250)); await fr.contentDocument.fonts.ready;
                                [...fr.contentDocument.querySelectorAll('.ws-page')].forEach((p, pi) => {
                                    const body = p.querySelector('.ws-body'); if (!pi || !body) return;
                                    const bb = body.getBoundingClientRect(), foot = p.querySelector('.ws-foot'), end = foot ? Math.min(bb.bottom, foot.getBoundingClientRect().top) : bb.bottom;
                                    const last = Math.max(...[...body.querySelectorAll('.ws-cell, .ws-grid, .ws-band')].map((e) => e.getBoundingClientRect().bottom)), mm = 25.4 / 96;
                                    const share = Math.round(100 * (end - last) * mm / 236);
                                    if (share > 20) out.push(`BAND-FOOT ${at} page ${pi + 1}: ${share} % of the page is empty under the frame (at most 20 %)`);
                                    if (last > bb.bottom + 1.5) out.push(`BAND-FOOT ${at} page ${pi + 1}: the frame runs ${((last - bb.bottom) * mm).toFixed(1)} mm past the page body`);
                                });
                                fr.remove();
                            }
                        }
                        // LESSON-MIXED (lead ruling A11): the same lesson built with mixed:true; its Mixed practice page judged by the lesson rules
                        // (hundreds_chart_fill is also built at band 100 - the critic's hcf100 packet - unless --mixed-band names one band)
                        if (role === 'lesson' && !noMixed && on('LESSON-MIXED') && /chart/.test(skillId)) for (const mBand of (mixedBand ? [mixedBand] : skillId === 'hundreds_chart_fill' ? [0, 100] : [0])) {
                            let rm = null;
                            const t1 = performance.now(); try { rm = await window.buildSheet({ role, mixed: true, sections: [{ skills: [{ categoryId, skillId, ...(tilesOpt || mBand ? { opts: { ...(tilesOpt ? { tiles: tilesOpt } : {}), ...(mBand ? { band: mBand } : {}) } } : {}) }] }], size, paper: 'A4', seed: s, key: false }); slow(`${key}${mBand ? ` band ${mBand}` : ''} lesson with mixed ${size} seed ${s}`, performance.now() - t1); } catch (e) { out.push(`LESSON-MIXED ${key}${mBand ? ` band ${mBand}` : ''} lesson ${size} seed ${s}: not composed (${String(e && e.message || e).slice(0, 120)})`); }
                            // (the Mixed page nests its grids in band `contents`, which planPages does not walk: a walker of its own here, so no
                            // other rule's reading changes)
                            const mixPages = (pl) => (pl && Array.isArray(pl.pages) ? pl.pages : []).map((pg) => { const items = [], htmls = []; const walk = (x) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(walk); return; } if (x.kind === 'grid' && Array.isArray(x.items)) items.push(...x.items.filter(Boolean)); if (typeof x.html === 'string') htmls.push(x.html); for (const k of ['sections', 'parts', 'content', 'contents']) if (x[k]) walk(x[k]); }; walk(pg); return { items, htmls }; });
                            const mParts = rm ? (rm.partPlans || []).flatMap((x) => (x.plans || []).flatMap((pl) => (x.part === 'mixed' ? mixPages(pl) : planPages(pl)).map((pg) => ({ part: x.part, items: pg.items, htmls: pg.htmls, plan: pl })))) : [];
                            const L = `LESSON-MIXED ${key}${mBand ? ` band ${mBand}` : ''} lesson ${size} seed ${s}`;
                            if (rm && !mParts.some((pg) => pg.part === 'mixed')) out.push(`${L}: mixed:true printed no Mixed practice page`);
                            // LEAD: the lesson skill holds at least half the Mixed page's items (mixed.js `leadHalf`)
                            { const its = mParts.filter((pg) => pg.part === 'mixed').flatMap((pg) => pg.items).filter((it) => it && it.q && !it.anchor && !it.model); const ld = its.filter((it) => (it.q.requestedSkillId || it.q.skillId) === skillId).length; if (its.length && ld * 2 < its.length) out.push(`${L} LEAD: the Mixed practice part holds ${ld} of ${its.length} items of the lesson skill (at least half)`); }
                            const prior = [], mixW = [];
                            // FILL: one Mixed page, its shelves full - 4 lesson windows and 6 items (a 1-window page was two thirds
                            // empty, a second page half empty). The short charts (band under 100) hold fewer windows: page count only.
                            { const mp = mParts.filter((pg) => pg.part === 'mixed'); const cells = mp.flatMap((pg) => pg.items).filter((it) => it && it.q && !it.anchor && !it.model); const wn = mp.reduce((t, pg) => t + pupilWins(pg.items).length, 0); const [w0, c0] = [4, 6]; const full = !mBand || mBand >= 100;
                              if (mp.length > 1) out.push(`${L} FILL: the Mixed practice part takes ${mp.length} pages (one full page)`);
                              else if (mp.length && full && (wn < w0 || cells.length < c0)) out.push(`${L} FILL: the Mixed page holds ${wn} lesson window(s) and ${cells.length} item(s) (at least ${w0} and ${c0} at ${size})`); }
                            if (full0(mBand)) for (const pg of mParts.filter((x) => x.part === 'mixed')) { const g = pupilWins(pg.items).flatMap((w) => w.gaps), tw = g.filter((n, i) => g.indexOf(n) !== i); if (tw.length) out.push(`${L} ONCE: ${tw.join(', ')} asked twice on the Mixed page`); }
                            if (size === 'L') for (const pg of mParts.filter((x) => x.part === 'practice')) { const g = pupilWins(pg.items).flatMap((w) => w.gaps); if (g.length > 20) out.push(`LESSON-L-SCORE ${L.slice(13)}: the practice page asks ${g.length} answers (at most 20)`); }
                            mParts.forEach((pg, pi) => pupilWins(pg.items).forEach((w, wi) => (pg.part === 'mixed' ? mixW : prior).push({ w, at: `p${pi + 1} window ${wi + 1}`, pi })));
                            out.push(`LESSON-MIXED-INFO ${L.slice(13)}: ${mParts.length} page(s) (${mParts.map((pg) => pg.part + ':' + pg.items.length).join(' ')}), ${prior.length} earlier pupil window(s), ${mixW.length} mixed window(s)`);
                            const keyOf = (w) => `${w.rows.join('.')}|${w.cols.join('.')}|${w.gaps.slice().sort((a, b) => a - b).join('.')}`;
                            const sq = (w) => { const z = new Set(); for (const rr of w.rows) for (const c of w.cols) z.add(rr * 10 + c + 1); return z; };
                            if (on('LESSON-MIXED') || on('SHEET-ANSWER-SET')) {
                                const byPage = new Map();
                                mixW.forEach((m) => { const k = m.w.gaps.slice().sort((a, b) => a - b).join(', '); if (!k) return; const pk = `${m.pi}|${k}`; if (byPage.has(pk)) out.push(`${L} SHEET-ANSWER-SET: mixed ${m.at} answers ${k}, as ${byPage.get(pk)} on the same page`); else byPage.set(pk, m.at); });
                            }
                            mixW.forEach((m, i) => {
                                for (const o of prior.concat(mixW.slice(0, i))) {
                                    if (keyOf(o.w) === keyOf(m.w)) { out.push(`${L} LESSON-TWIN: mixed ${m.at} is ${o.at} again (the same squares and gaps)`); continue; }
                                    const A = sq(o.w), B = sq(m.w), sh = [...A].filter((n) => B.has(n));
                                    if (sh.length * 10 < Math.max(A.size, B.size) * 6) continue;
                                    const gA = sh.filter((n) => o.w.gaps.includes(n)).sort((a, b) => a - b).join(', '), gB = sh.filter((n) => m.w.gaps.includes(n)).sort((a, b) => a - b).join(', ');
                                    if (gA && gA === gB) out.push(`${L} NEAR-TWIN: mixed ${m.at} shares ${sh.length} of ${Math.max(A.size, B.size)} squares with ${o.at}, the same gaps (${gA}) in them`);
                                }
                            });
                            { const earlier = new Set(prior.flatMap((o) => o.w.gaps)); const gs = mixW.flatMap((m) => m.w.gaps); const re = gs.filter((n) => earlier.has(n)).length;
                              if (gs.length && re * 3 > gs.length) out.push(`${L} ANSWER-REUSE: ${re} of ${gs.length} mixed-page answers were asked on an earlier page (at most a third)`); }
                            mParts.forEach((pg, pi) => {
                                if (pg.part !== 'mixed') return;
                                const doc = new DOMParser().parseFromString(`<div>${(pg.htmls || []).join(' ')}</div>`, 'text/html');
                                const stp = [...doc.querySelectorAll('.mq-lstrip li, .mq-lstepszone li, ol.mq-lsteps li')].map((e) => e.textContent).join(' | ');
                                // (no Steps band on the Mixed page: the lesson's own steps - Look left / Look up / top row Look down - are what the pupil carries)
                                const has = /Look (left|up)/i.test(stp) ? { L: /Look left/i.test(stp), U: /Look up/i.test(stp), D: /Look down/i.test(stp), R: /Look right/i.test(stp) } : { L: true, U: true, D: true, R: false };
                                pupilWins(pg.items).forEach((w, wi) => {
                                    const inW = (n) => w.rows.includes(Math.floor((n - 1) / 10)) && w.cols.includes((n - 1) % 10);
                                    const pr = (n) => inW(n) && !w.gaps.includes(n);
                                    const top = Math.min(...w.rows);
                                    const bad = w.gaps.filter((n) => { const c = (n - 1) % 10, rr = Math.floor((n - 1) / 10); return !((has.L && c > 0 && pr(n - 1)) || (has.U && pr(n - 10)) || (has.D && rr === top && pr(n + 10)) || (has.R && c < 9 && pr(n + 1))); });
                                    if (bad.length) out.push(`${L} STEP-COVER: mixed p${pi + 1} window ${wi + 1}: no step solves ${bad.join(', ')} from a printed neighbour`);
                                });
                            });
                            // CROSS-GIVEAWAY / BLANK-COUNT on the mixed page: the shared judges, their findings re-labelled and kept only when a mixed window is involved
                            if (rm) {
                                const exQs = (rm.partPlans || []).flatMap((pp0) => (pp0.plans || []).flatMap((pl) => (pl && pl.meta && pl.meta.exampleQs) || [])).map((q) => ({ q, anchor: true }));
                                const pItems = mParts.filter((pg) => pg.part !== 'mixed').flatMap((pg) => pg.items).filter((it) => it && it.q && !it.anchor && !it.model && winOf(it.q));
                                const mItems = mParts.filter((pg) => pg.part === 'mixed').flatMap((pg) => pg.items).filter((it) => it && it.q && !it.anchor && !it.model && winOf(it.q));
                                const base = exQs.filter((it) => winOf(it.q)).length + pItems.length;
                                const n0 = out.length;
                                judgeGiveaway(`${key} lesson packet mixed ${size} seed ${s}`, exQs.filter((it) => winOf(it.q)).concat(pItems, mItems));
                                // (lead ruling A11 with A13: the Mixed page is a later page - a mixed window printing an earlier page's answer as
                                // a given, or asking a square an earlier page printed, is the A13 case (band 120: the practice rows grid prints every
                                // square of 91-120, so no Mixed window could avoid it); its re-asks are ANSWER-REUSE's, judged above. Mixed against
                                // mixed still fails.)
                                const cg = out.splice(n0).filter((f) => { const m = f.match(/window (\d+)'s missing .* window (\d+)/); return m && Number(m[1]) > base && Number(m[2]) > base; });
                                cg.forEach((f) => out.push(`${L} ${f.replace(/^CROSS-GIVEAWAY /, 'CROSS-GIVEAWAY ')}`));
                                const n1 = out.length;
                                judgeBlanks(`${key} lesson mixed page ${size} seed ${s}`, mItems, (w, b) => (w.rows.length === 3 && w.cols.length === 10 ? b.length : size === 'L' && !tilesOpt ? 4 : tilesWant));   // (4 at L: DN-1, 20 answers a page)
                                out.splice(n1).forEach((f) => out.push(`${L} ${f}`));
                            }
                        }
                        // GUIDED-TRY-COUNT (critic blanks B4): a Guided chart page deals at least two tries after its Model
                        if (role === 'guided' && on('GUIDED-TRY-COUNT') && /chart/.test(skillId)) {
                            const tries = scoredItems.filter((it) => winOf(it.q)).length;
                            if (tries < 2) out.push(`GUIDED-TRY-COUNT ${key} guided ${size} seed ${s}: ${tries} try window(s) after the Model (want 2 or more)`);
                        }
                        // (BLANK-COUNT: the whole sheet's windows; Score /N equals their blanks is SCORE-SLOTS, judged above)
                        // (lead ruling (a) 2026-11-14: Guided 3; a band-120 LESSON's pupil windows 3 - its whole packet is judged, B2; a lesson's
                        // rows-of-ten practice grid - band 120, and band 100 since critic blanks r4 F2 - holds the gaps the packet leaves free)
                        const lesson120 = role === 'lesson' && skillId === 'chart_to_120';
                        if (on('BLANK-COUNT')) judgeBlanks(`${key} ${role} ${size} seed ${s}`, packet ? packet.flatMap((pg) => pg.items).filter((it) => it && it.q && !it.anchor && !it.model) : pp.flatMap((pg) => pg.items), role === 'guided' ? 3 : lesson120 ? (w, b) => (w.rows.length === 3 && w.cols.length === 10 ? b.length : 3) : role === 'lesson' && /chart/.test(skillId) ? (w, b) => (w.rows.length === 3 && w.cols.length === 10 ? b.length : tilesWant) : tilesWant);
                        const modelIt = pp.flatMap((pg) => pg.items).find((it) => it && it.q && it.q.cell);
                        const modelTpl = modelIt && modelIt.q.cell.template;
                        if (on('MODEL-STATE-MARKS') && (role === 'scripted-model' || role === 'lesson') && modelTpl && (!TRACE || TRACE.has(modelTpl) || hasStepState(modelTpl))) {
                            const d = new DOMParser().parseFromString(`<div>${r.pupilHtml}</div>`, 'text/html');
                            const states = [];
                            if (role === 'lesson') {
                                const p1 = d.querySelector('section.ws-page');
                                (p1 ? [...p1.querySelectorAll('.mq-cstate')] : []).forEach((e) => { const h = e.querySelector('.mq-chead b'); const dr = e.querySelector('.mq-cdraw'); if (h && dr) states.push({ text: h.textContent.trim(), drawn: drawnOf(dr) }); });
                            } else {
                                // a state cell holds its drawing and (one column) its step text; beside it (two columns) a text cell
                                cellsOf(r.pupilHtml).forEach((c) => {
                                    const t = c.querySelector('.mq-steptext span');
                                    const draws = c.querySelector('[data-ws-slot], [data-ws-aslot], table, svg');
                                    if (draws) states.push({ text: t ? t.textContent.trim() : '', drawn: drawnOf(c) });
                                    else if (t && states.length && !states[states.length - 1].text) states[states.length - 1].text = t.textContent.trim();
                                });
                            }
                            if (states.length >= 2) judgeStates(`${key} ${role} ${size} seed ${s}`, states, role === 'scripted-model' && !!TRACE && !TRACE.has(modelTpl) && hasStepState(modelTpl));
                        }
                        // COLUMN-NO-GROUP (lf-ops sizes N-round, critic r2 N2): no comma or other grouping mark is drawn in a digit row of a
                        // column template (stack, long-multiplication) - on the pupil page and on its key. "2 1 , 7 6 3": the comma took a
                        // digit track and the thousands digit sat one place left of its column.
                        if (on('COLUMN-NO-GROUP') && /data-ws-cell="(stack|long-multiplication)"/.test(r.pupilHtml)) {
                            let kh = '';
                            try { kh = (await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId }] }], size, paper: 'A4', seed: s, key: true })).keyHtml || ''; } catch (e) { kh = ''; }
                            for (const [which, html] of [['pupil', r.pupilHtml], ['key', kh]]) {
                                const d = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
                                const bad = [];
                                d.querySelectorAll('[data-ws-cell="stack"] .ws-stack, [data-ws-cell="long-multiplication"] [role="group"]').forEach((g) => {
                                    // (a digit row's tracks are the grid's own children; a grouping mark is a track's whole text or sits between digits in one)
                                    [...g.children].forEach((t) => { const x = t.textContent.trim(); if (/^[,'\u2019\u00a0\u2009\u202f]$/.test(x) || /\d[,'\u2019\u00a0\u2009\u202f]\d/.test(x)) bad.push(x); });
                                });
                                if (bad.length) out.push(`COLUMN-NO-GROUP ${key} ${role} ${size} seed ${s} ${which}: a column template's digit row draws a grouping mark (${bad.length}x "${bad[0]}") - it takes a digit column and moves the digits left of their places`);
                            }
                        }
                        // the column round (lf-ops sizes critic r3 F1 F2 F6 F7 F8 F9; see the header)
                        if (categoryId === 'multiplication') {
                            const at = `${key} ${role} ${size} seed ${s}`;
                            const pd = new DOMParser().parseFromString(`<div>${r.pupilHtml}</div>`, 'text/html');
                            pd.querySelectorAll('.mq-untraced').forEach((e) => { e.textContent = ''; });   // (a partial trace keeps the digits it hides)
                            const carries1 = (a, d) => { let c = 0, n = 0; for (let x = a; x >= 10; x = Math.floor(x / 10)) { c = Math.floor(((x % 10) * d + c) / 10); if (c) n++; } return n; };
                            const stackOps = (it) => { const cl = it && it.q && it.q.cell; const o = cl && cl.template === 'stack' && cl.payload && cl.payload.op === '*' ? (cl.payload.operands || []).map(Number) : []; return o.length === 2 && o[1] < 10 ? o : null; };
                            if (on('KEY-CARRIES') && ['guided', 'opener', 'review', 'independent', 'test'].includes(role)) {
                                const want = pp.flatMap((pg) => pg.items).map(stackOps).filter(Boolean).reduce((t, o) => t + carries1(o[0], o[1]), 0);
                                let kh = ''; if (want) try { kh = (await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId }] }], size, paper: 'A4', seed: s, key: true })).keyHtml || ''; } catch (e) { kh = ''; }
                                const boxes = [...new DOMParser().parseFromString(`<div>${kh}</div>`, 'text/html').querySelectorAll('[data-ws-cell="stack"] .rg[data-ws-seg]')];
                                const got = boxes.filter((b) => /\d/.test(b.textContent)).length;
                                if (boxes.length && got < want) out.push(`KEY-CARRIES ${at}: the key fills ${got} carry box(es); its items regroup ${want} time(s) (AK-2)`);
                            }
                            const lm = [...pd.querySelectorAll('.ws-ops-longmult [role="group"]')].map((g) => ({ g, ab: ((/^(\d+) times (\d+)$/.exec(g.getAttribute('aria-label') || '')) || []).slice(1).map(Number), chart: !!g.closest('.mq-cstate') }));
                            const ansOf = (g) => [...g.querySelectorAll('[data-ws-slot^="t-"]')].map((e) => e.textContent.trim()).join('');
                            if (on('MODEL-DIGITS') && ['lesson', 'opener', 'guided', 'scripted-model'].includes(role)) for (const m of lm.filter((x) => x.ab.length === 2 && x.ab[1] >= 10 && (x.chart || ansOf(x.g)))) {
                                const [a, b] = m.ab;
                                if (b % 10 < 2 || Math.floor(b / 10) < 2 || !carries1(a, Math.floor(b / 10))) { out.push(`MODEL-DIGITS ${at}: the worked example is ${a} × ${b} - its multiplier's digits are not both 2-9, or its tens row never regroups`); break; }
                            }
                            if (on('TRY-TRACED') && ['lesson', 'opener', 'guided'].includes(role)) {
                                const tries = [...pd.querySelectorAll('[data-ws-cell="long-multiplication"], [data-ws-cell="stack"]')].filter((c) => !c.closest('.mq-cstate'))
                                    .map((c) => ({ c, ink: c.querySelectorAll('[data-ws-ink="trace"]').length, ans: c.matches('[data-ws-cell="long-multiplication"]') ? [...c.querySelectorAll('[data-ws-slot^="t-"]')] : [...c.querySelectorAll('.ab')] }));
                                const four = pp.flatMap((pg) => pg.items).map(stackOps).some((o) => o && o[0] >= 1000);
                                if (tries.length && (lm.length || four) && !tries.some((t) => t.ink && t.ans.some((e) => !e.textContent.trim()) && t.ans.filter((e) => e.textContent.trim()).length < 2)) out.push(`TRY-TRACED ${at}: no try starts with its first digit or first row in grey (PT-OPN-6)`);
                            }
                            if (on('GUIDED-ONE-SHEET') && role === 'guided' && lm.length && r.pageCount > 1 && lm.length <= 6) out.push(`GUIDED-ONE-SHEET ${at}: ${lm.length} grids (the Model and ${lm.length - 1} tries) stand on ${r.pageCount} part-empty pages; six fit on one`);
                            if (on('STEP-INK') && role === 'lesson') pd.querySelectorAll('.mq-cstate').forEach((st) => {
                                const h = st.querySelector('.mq-chead b'); const g = st.querySelector('.ws-ops-longmult');
                                if (!g || !h || !/write (?:the )?0/i.test(h.textContent)) return;
                                const grey = [...g.querySelectorAll('[data-ws-ink="trace"]')].map((e) => e.textContent.trim()).filter(Boolean).join(' ');
                                if (grey !== '0') out.push(`STEP-INK ${at}: the "${h.textContent.trim()}" state draws "${grey}" grey; only its new 0 is`);
                            });
                            if (on('VOCAB-RING') && role === 'lesson') { const bad = [...pd.querySelectorAll('.mq-lvpic-text')].filter((e) => /\d\s*=\s*\d/.test(e.textContent) && !e.querySelector('[data-ws-vring], [style*="border:"]'));
                                if (bad.length) out.push(`VOCAB-RING ${at}: ${bad.length} vocabulary picture(s) show a whole number sentence and ring no part ("${bad[0].textContent.trim().slice(0, 40)}")`); }
                            if (on('TITLE-WHOLE') && role === 'review') pd.querySelectorAll('.ws-title').forEach((e) => { if (/-digit$/i.test(e.textContent.trim())) out.push(`TITLE-WHOLE ${at}: the title stops at "${e.textContent.trim()}"`); });
                        }
                        // MODEL-FINAL-COMPLETE (lf-ops sizes N-round, critic r2 N1): the LAST state of a Scripted Model and of the lesson's
                        // anchor chart leaves no work place empty that the answer key fills. Judged for every template with its own
                        // `stepState`: the final drawing's numbers must hold every number the same item draws answered (the key's
                        // drawing, scaffold off) - the area model's "Add the parts" state left its partial-sum lines blank.
                        if (on('MODEL-FINAL-COMPLETE') && (role === 'scripted-model' || role === 'lesson') && REG) {
                            const d = new DOMParser().parseFromString(`<div>${r.pupilHtml}</div>`, 'text/html');
                            let fin = null, q = null;
                            if (role === 'scripted-model') {
                                // (a fact page works two or more examples: the last state is the LAST example's)
                                const models = pp.flatMap((pg) => pg.items).filter((it) => it && it.q && it.q.cell);
                                q = models.length ? models[models.length - 1].q : null;
                                const sc = cellsOf(r.pupilHtml).filter((c) => c.querySelector('[data-ws-slot], [data-ws-aslot], table, svg'));
                                if (sc.length >= 2) fin = sc[sc.length - 1];
                            } else {
                                q = Array.isArray(meta.exampleQs) ? meta.exampleQs[0] : null;
                                const ps = [...d.querySelectorAll('.mq-cstate:not(.mq-ctailp)')].filter((e) => e.querySelector('.mq-cdraw'));
                                if (ps.length >= 2) fin = ps[ps.length - 1].querySelector('.mq-cdraw');
                            }
                            const ftpl = q && q.cell && q.cell.template;
                            if (fin && ftpl && hasStepState(ftpl)) {
                                const toks = (el) => {
                                    const x = el.cloneNode(true);
                                    x.querySelectorAll('.mq-steptext, .mq-steptop, .ws-modeltab, [data-ws-label], .ws-letter, .mq-chead, .mq-cwords, style, script').forEach((e) => e.remove());
                                    const m = new Map();
                                    const w = x.ownerDocument.createTreeWalker(x, 4);
                                    for (let n = w.nextNode(); n; n = w.nextNode()) for (const t of (n.nodeValue.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+/g) || [])) m.set(t, (m.get(t) || 0) + 1);
                                    return m;
                                };
                                let ref = '';
                                try { ref = REG.renderCell(q, { size, state: 'answered', scaffoldLevel: 3 }); } catch (e) { ref = ''; }
                                const rd = new DOMParser().parseFromString(`<div>${ref}</div>`, 'text/html').body.firstChild;
                                // (2026-12-31, triage of 13 flagged skills: only what the PUPIL writes counts - the numbers in the key's answer
                                // places. A number the key prints as a label - a rounding line's midpoint, a compared number its boxed digit
                                // splits - is not work left empty.)
                                const all = toks(rd), have = toks(fin), want = new Map();
                                // (two ways of one product, a chart panel pair a way: what the second way's last panel does not draw stands worked in
                                // the first way's last panel, so the panels before the last count too)
                                if (role === 'lesson' && q.cell.payload && q.cell.payload.chain && q.cell.payload.form === 'both') {
                                    const ps = [...d.querySelectorAll('.mq-cstate:not(.mq-ctailp) .mq-cdraw')];
                                    if (ps.length === 4) for (const [t, n] of toks(ps[1])) have.set(t, (have.get(t) || 0) + n);
                                }
                                rd.querySelectorAll('[data-ws-slot], [data-ws-aslot]').forEach((e) => { if (!(e.parentElement && e.parentElement.closest('[data-ws-slot], [data-ws-aslot]'))) for (const [t] of toks(e)) want.set(t, all.get(t)); });
                                const miss = [];
                                for (const [t, n] of want) if ((have.get(t) || 0) < n) miss.push(n - (have.get(t) || 0) > 1 ? `${t} x${n - (have.get(t) || 0)}` : t);
                                if (miss.length) out.push(`MODEL-FINAL-COMPLETE ${key} ${role} ${size} seed ${s} (${ftpl}): the last ${role === 'lesson' ? 'chart panel' : 'Model state'} leaves empty what the key writes - ${miss.join(', ')}`);
                            }
                        }
                        const mul = categoryId === 'multiplication';
                        const docOf = (h) => new DOMParser().parseFromString(`<div>${h}</div>`, 'text/html');
                        if (on('MODEL-PAGES') && mul && role === 'scripted-model' && /^(stack|long-multiplication|area-model)$/.test(String(modelTpl)) && Number(meta.states) && Number(meta.states) <= 6) {
                            const cap = size === 'L' ? 3 : 2;
                            if (r.pageCount > cap) out.push(`MODEL-PAGES ${key} ${role} ${size} seed ${s}: ${meta.states} states take ${r.pageCount} pages (at most ${cap})`);
                            // (laid out at its printed size: the white under a page's last block, less the row the next page opens with)
                            const host = document.createElement('div');
                            host.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden';
                            host.innerHTML = r.pupilHtml;
                            document.body.appendChild(host);
                            const pgs = [...host.querySelectorAll('.ws-page')];
                            pgs.slice(0, -1).forEach((pg, pi) => {
                                const body = pg.querySelector('.ws-body'); const gs = [...pg.querySelectorAll('.ws-grid')]; const nx = pgs[pi + 1].querySelector('.ws-grid .ws-cell');
                                if (!body || !gs.length || !nx) return;
                                const white = (body.getBoundingClientRect().bottom - gs[gs.length - 1].getBoundingClientRect().bottom) * 25.4 / 96, next = nx.getBoundingClientRect().height * 25.4 / 96;
                                if (white >= next + 4) out.push(`MODEL-PAGES ${key} ${role} ${size} seed ${s} p${pi + 1}: ${white.toFixed(0)} mm white holds the ${next.toFixed(0)} mm state the next page opens with`);
                            });
                            host.remove();
                        }
                        if (on('WP-FILL') && role === 'word-problems' && size === 'M' && /data-ws-slot="wp-num"/.test(r.pupilHtml) && /mq-wpmodel/.test(r.pupilHtml) && /data-ws-slot="part-0"/.test(r.pupilHtml) && Number(meta.stories) < 2) out.push(`WP-FILL ${key} ${role} ${size} seed ${s}: one story on the page over a model that leaves its work space empty (two fit)`);
                        if (on('STEP-PARSE') && mul && role === 'scripted-model') docOf(r.pupilHtml).querySelectorAll('.mq-steptext span').forEach((e, i) => {
                            const t = e.textContent.replace(/\u00a0/g, ' ').trim();
                            if (!/[.?!…]$/.test(t) || /\d\s+\d/.test(t)) out.push(`STEP-PARSE ${key} ${role} ${size} seed ${s} step ${i + 1}: "${t.slice(0, 90)}" is not whole sentences`);
                        });
                        if (on('STORY-ROLE') && mul && role === 'word-problems') docOf(r.pupilHtml).querySelectorAll('.mq-wpstory').forEach((e, i) => {
                            const n = [...e.children].map((l) => nums(l.textContent.replace(/(\d),(?=\d{3})/g, '$1'))[0]).filter((v) => v !== undefined);
                            if (n.length !== 2) return;
                            const hi = Math.max(...n), lo = Math.min(...n);
                            if ((hi >= 1000 || (hi >= 100 && lo >= 10)) && n[0] > n[1]) out.push(`STORY-ROLE ${key} ${role} ${size} seed ${s} story ${i + 1}: "${[...e.children].slice(0, 2).map((l) => l.textContent).join(' ')}" - ${n[0]} groups of ${n[1]}`);
                        });
                        if (on('NUM-FMT') && mul) {
                            let kh = '';
                            try { kh = (await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId }] }], size, paper: 'A4', seed: s, key: true })).keyHtml || ''; } catch (e) { kh = ''; }
                            const plain = [], grouped = [];
                            for (const h of [r.pupilHtml, kh]) {
                                const d = docOf(h);
                                d.querySelectorAll('style, .ws-foot, .ws-stack, [data-ws-cell="long-multiplication"] [role="group"], [data-mq-amwork]').forEach((e) => e.remove());
                                // (a slot is running text only inside a sentence frame)
                                d.querySelectorAll('[data-ws-slot], [data-ws-aslot]').forEach((e) => { if (!e.closest('.mq-frame')) e.remove(); });
                                const w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
                                for (let t = w.nextNode(); t; t = w.nextNode()) {
                                    (t.data.match(/(?<![\d.,])\d{4,}(?![\d,])/g) || []).forEach((x) => plain.push(x));
                                    (t.data.match(/(?<!\d)\d{1,3}(?:,\d{3})+(?!\d)/g) || []).forEach((x) => grouped.push(x));
                                }
                            }
                            if (plain.length && grouped.length) out.push(`NUM-FMT ${key} ${role} ${size} seed ${s}: running text writes ${plain[0]} (${plain.length}x) beside ${grouped[0]} (${grouped.length}x)`);
                        }
                        // the area-model pages (lf-ops sizes r3 area), laid out at their printed size
                        const areaOn = mul && /^area_model_/.test(skillId) && ['VOCAB-ONE', 'CHART-ONE-STEP', 'EQ-WRAP', 'AREA-WHITE', 'HINT-WHOLE', 'STEP-SIDE', 'NUM-COMMA', 'WP-FRAME', 'RULE-DRAWN'].some(on);
                        if (areaOn) {
                            let kh = '';
                            try { kh = (await window.buildSheet({ role, sections: [{ skills: [{ categoryId, skillId }] }], size, paper: 'A4', seed: s, key: true })).keyHtml || ''; } catch (e) { kh = ''; }
                            const lab = `${key} ${role} ${size} seed ${s}`;
                            const lay = (h) => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden'; e.innerHTML = h; document.body.appendChild(e); return e; };
                            const txt = (e) => e.textContent.replace(/[\u00a0\s]+/g, ' ').trim();
                            const box = (e) => e.getBoundingClientRect();
                            // (page fill and the chart are judged on the three size presets the mult-sizes card signs; the older area models keep their own lesson)
                            const sized = /^area_model_(4by1|2by2|3by2)$/.test(skillId);
                            const P = lay(r.pupilHtml), K = lay(kh);
                            if (document.fonts && document.fonts.ready) await document.fonts.ready;
                            if (on('VOCAB-ONE') && role === 'lesson') {
                                const eqs = [...P.querySelectorAll('.mq-lvpic-in')].map(txt).filter((t) => /^[\d,]+ × [\d,]+ = ?[\d,]+$/.test(t));
                                if (eqs.length > 1) out.push(`VOCAB-ONE ${lab}: ${eqs.length} match pictures are products (${eqs.join(' | ')}) - each fits the word "product"`);
                            }
                            if (on('CHART-ONE-STEP') && sized && role === 'lesson') {
                                const sts = [...P.querySelectorAll('.mq-cstate:not(.mq-ctailp)')];
                                sts.forEach((c, i) => { const n = c.querySelectorAll('.mq-chead').length; if (n !== 1 || !c.querySelector('.mq-cdraw')) out.push(`CHART-ONE-STEP ${lab}: panel ${i + 1} holds ${n} steps and ${c.querySelectorAll('.mq-cdraw').length} drawing(s)`); });
                                const cp = [...P.querySelectorAll('.ws-page')].filter((p) => p.querySelector('.mq-cstate')).length;
                                if (cp > 2) out.push(`CHART-ONE-STEP ${lab}: the chart takes ${cp} pages`);
                            }
                            if (on('EQ-WRAP') && (role === 'lesson' || role === 'scripted-model')) P.querySelectorAll('.mq-cwords, .mq-steptext').forEach((e) => {
                                const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
                                for (let t = w.nextNode(); t; t = w.nextNode()) for (const m of t.data.matchAll(/\d[\d,]*(?:[\s\u00a0]+[×+][\s\u00a0]+\d[\d,]*)+[\s\u00a0]+=[\s\u00a0]+\d[\d,]*/g)) {
                                    const g = document.createRange(); g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length);
                                    const tops = [...g.getClientRects()].filter((q) => q.width > 1).map((q) => q.top);
                                    if (tops.length && Math.max(...tops) - Math.min(...tops) > 4) out.push(`EQ-WRAP ${lab}: "${m[0]}" breaks over two lines`);
                                }
                            });
                            if (on('AREA-WHITE') && sized && (role === 'lesson' || role === 'guided' || (role === 'mixed-practice' && size === 'M'))) P.querySelectorAll('.ws-page').forEach((pg, pi) => {
                                const b = pg.querySelector('.ws-body'); if (!b) return;
                                const bb = box(b); let last = bb.top;
                                b.querySelectorAll('.ws-grid,.ws-band,.ws-cell,.mq-lband').forEach((e) => { last = Math.max(last, box(e).bottom); });
                                const w = Math.round(100 * (bb.bottom - last) / bb.height);
                                if (w > 30) out.push(`AREA-WHITE ${lab} p${pi + 1}: ${w} % of the page is blank (at most 30 %)`);
                            });
                            if (on('HINT-WHOLE') && role === 'guided') for (const [which, d] of [['pupil', P], ['key', K]]) d.querySelectorAll('.mq-hintline').forEach((h) => {
                                const gaps = h.querySelectorAll('.ws-line, [data-ws-blank], [class*="blank"], [class*="gap"]').length || (h.textContent.match(/_{2,}/g) || []).length;
                                const sums = (txt(h).match(/\d[\d,]* \+ \d/g) || []).length;
                                if (gaps && (which === 'key' || sums)) out.push(`HINT-WHOLE ${lab} ${which}: "${txt(h)}" ${which === 'key' ? `leaves ${gaps} gap(s)` : 'is half filled, half gaps'}`);
                            });
                            if (on('STEP-SIDE') && (role === 'guided' || role === 'opener') && (pp.flatMap((pg) => pg.items).some((it) => it && it.q && it.q.cell && it.q.cell.template === 'area-model' && Array.isArray(it.q.cell.payload.rows) && it.q.cell.payload.rows.length > 1))) {
                                const b = [...P.querySelectorAll('.ws-band')].find((e) => /^Steps:/.test(txt(e)));
                                if (b && !/\bside\b/.test(txt(b))) out.push(`STEP-SIDE ${lab}: the Steps of a two-row model never name its side parts ("${txt(b).slice(0, 80)}")`);
                            }
                            if (on('NUM-COMMA')) for (const [which, d] of [['pupil', P], ['key', K]]) {
                                const bad = new Set();
                                const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
                                for (let t = w.nextNode(); t; t = w.nextNode()) if (!t.parentElement.closest('style, script, .ws-foot')) (t.data.match(/(?<![\d.,])\d{4,}(?![\d,])/g) || []).forEach((x) => bad.add(x));
                                if (bad.size) out.push(`NUM-COMMA ${lab} ${which}: ${[...bad].slice(0, 4).join(', ')} (${bad.size}) without a comma`);
                            }
                            if (on('WP-FRAME') && role === 'word-problems') {
                                const fr = (d) => [...d.querySelectorAll('.mq-wpcellbox, .mq-wpmodel, .mq-wp2')].map(box);
                                const a = fr(P), b = fr(K);
                                const dy = a.length === b.length ? Math.max(0, ...a.map((x, i) => Math.max(Math.abs(x.top - b[i].top), Math.abs(x.bottom - b[i].bottom), Math.abs(x.left - b[i].left), Math.abs(x.right - b[i].right)))) : Infinity;
                                if (kh && dy > 1) out.push(`WP-FRAME ${lab}: the key's frames lie ${dy.toFixed(1)} px off the pupil page's`);
                                P.querySelectorAll('.mq-wpmodel').forEach((m) => {
                                    const parts = [...m.querySelectorAll('[data-ws-slot^="part-"]')]; if (!parts.length) return;
                                    const gap = (box(m).right - Math.max(...parts.map((e) => box(e.parentElement).right))) * 25.4 / 96;
                                    if (gap < 2) out.push(`WP-FRAME ${lab}: the model ends ${gap.toFixed(1)} mm from its work space's border (at least 2)`);
                                });
                            }
                            if (on('RULE-DRAWN')) {
                                const n = [...P.querySelectorAll('.ws-grid:not(.facts, .open) > .ws-cell')].filter((c) => c.matches('[data-ws-cell="area-model"]') || c.querySelector('[data-ws-cell="area-model"]')).filter((c) => { const cs = getComputedStyle(c); return !(cs.outlineStyle === 'solid' && parseFloat(cs.outlineWidth) > 0) && !(parseFloat(cs.borderBottomWidth) > 0); }).length;
                                if (n) out.push(`RULE-DRAWN ${lab}: ${n} area-model cell(s) draw no rule of their own (the grid gap prints none)`);
                            }
                            P.remove(); K.remove();
                        }
                        if (on('SIZE-TITLE')) {
                            const me = ((window.SKILLS || {})[categoryId] || []).find((x) => x.v === skillId);
                            const pair = me && me.presetOf ? /(\d)-digit by (\d)-digit/i.exec(me.l || '') : null;
                            const title = pair && [...docOf(r.pupilHtml).querySelectorAll('.ws-title')].map((e) => e.textContent.trim()).find((t) => /^I Can /.test(t));
                            if (title && !title.toLowerCase().includes(pair[0].toLowerCase())) out.push(`SIZE-TITLE ${key} ${role} ${size} seed ${s}: "${title}" does not name its size (${pair[0]})`);
                        }
                        // EA-WRONG-KIND, the area model (critic r2 N4): the kinds of wrong work on the skill's three thinking pages of this seed
                        if (on('EA-WRONG-KIND') && ['error-analysis', 'true-false', 'reason-it'].includes(role) && /data-ws-cell="area-model"/.test(r.pupilHtml)) {
                            const right = new Set(pp.flatMap((pg) => pg.items).map((it) => it && it.q && String(it.q.ans)));
                            const bag = (window.__geArea = window.__geArea || {})[`${key} ${size} seed ${s}`] = (window.__geArea[`${key} ${size} seed ${s}`] || []);
                            docOf(r.pupilHtml).querySelectorAll('[data-ws-cell="area-model"]').forEach((cell) => {
                                const boxes = [...cell.querySelectorAll('[data-ws-slot]')];
                                // (Reason It draws two models in one cell: a model ends at its total)
                                let parts = [];
                                for (const b of boxes) {
                                    const id = b.getAttribute('data-ws-slot'), v = b.textContent.replace(/[\s,]/g, '');
                                    if (/^part-/.test(id)) parts.push(Number(v));
                                    else if (id === 'total') { if (v && parts.length >= 4 && !right.has(v)) bag.push(parts.reduce((x, y) => x + y, 0) === Number(v) ? 'dropped-zeros' : 'left-out-part'); parts = []; }
                                }
                            });
                        }
                        if (on('SAY-AGREE') && modelIt && /chartwindow/.test(String(modelTpl))) {
                            const d = new DOMParser().parseFromString(`<div>${r.pupilHtml}</div>`, 'text/html');
                            const f = d.querySelector('.ws-sayframe');
                            const kp = Array.isArray(modelIt.q.keyParts) ? modelIt.q.keyParts.length : 1;
                            if (f && kp > 1) {
                                const txt = f.textContent;
                                const blanks = f.querySelectorAll('.ws-line, [data-ws-blank], .ws-sayblank').length || (txt.match(/_{2,}/g) || []).length;
                                if (/\bnumber is\b/.test(txt) || (blanks && blanks !== kp)) out.push(`SAY-AGREE ${key} ${role} ${size} seed ${s}: the Say frame "${txt.trim()}" (${blanks} blank${blanks === 1 ? '' : 's'}) under a Model of ${kp} answers`);
                            }
                        }
                        if (on('CHART-SQUARE') && ['reason-it', 'true-false', 'error-analysis'].includes(role) && /chartwindow/.test(r.pupilHtml)) {
                            // laid out on the page at its printed size: no square of a chart window narrower than the 14 mm writing floor (H9)
                            const host = document.createElement('div');
                            host.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden';
                            host.innerHTML = r.pupilHtml;
                            document.body.appendChild(host);
                            const PX = 96 / 25.4;
                            const tds = [...host.querySelectorAll('table.k2-chart td')];
                            const min = tds.length ? Math.min(...tds.map((td) => td.getBoundingClientRect().width / PX)) : Infinity;
                            host.remove();
                            if (min < 14) out.push(`CHART-SQUARE ${key} ${role} ${size} seed ${s}: a chart square is ${min.toFixed(1)} mm wide (floor 14 mm, H9) - the window is squeezed beside its work`);
                        }
                        if (on('STRIP-NUMBERS') && role === 'lesson') pp.forEach((pg, pi) => {
                            // (the step names only: the strip's and the zone's list items, their step numerals left out)
                            const doc = new DOMParser().parseFromString(`<div>${pg.htmls.join(' ')}</div>`, 'text/html');
                            const strip = [...doc.querySelectorAll('.mq-lstrip li span, .mq-lstepszone li span, ol.mq-lsteps li span')].map((e) => e.textContent).join(' ');
                            if (!strip) return;
                            const have = new Set(); pg.items.forEach((it) => itemNums(it.q).forEach((n) => have.add(n)));
                            const stray = [...new Set(nums(strip).filter((n) => n >= 11 && !have.has(n)))];
                            if (stray.length) out.push(`STRIP-NUMBERS ${key} lesson ${size} seed ${s} p${pi + 1}: the Steps name ${stray.join(', ')}, printed in no cell of the page`);
                        });
                    }
                }
            }
            if (finalize && on('TF-FALSE') && tf.all) { const sh = tf.falseN / tf.all; if (sh < 0.35 || sh > 0.65) out.push(`TF-FALSE ${keys.join(',')}: ${tf.falseN} of ${tf.all} statements False over ${tf.pages} pages (${Math.round(sh * 100)} %, PT-TOF-1 40-60 %)`); }
            if (finalize && on('EA-PATTERN') && ea.multiCorrect + ea.multiFix >= 4 && (!ea.multiCorrect || !ea.multiFix)) out.push(`EA-PATTERN ${keys.join(',')}: windows of 2+ gaps judged Correct ${ea.multiCorrect}, Fix it ${ea.multiFix} - the judgement follows the gap count`);
            if (finalize && on('EA-WRONG-KIND')) for (const [k, ks] of Object.entries(window.__geKinds || {})) { const kinds = new Set(ks); if (ks.length >= 4 && kinds.size < 2) out.push(`EA-WRONG-KIND ${k}: all ${ks.length} wrong works show one kind of error (${[...kinds].join(', ')}) - a page tests more than one misconception`); }
            if (finalize && on('EA-WRONG-KIND')) for (const [k, ks] of Object.entries(window.__geArea || {})) if (ks.length >= 2 && new Set(ks).size < 2) out.push(`EA-WRONG-KIND ${k}: all ${ks.length} wrong area models over Error analysis, True or False? and Reason It are "${ks[0]}" (two kinds or more)`);
            if (finalize) out.push(`OVERLAP-INFO ${st.overlap} answer(s) shared by overlapping (not identical) windows; TF ${tf.falseN}/${tf.all} False; EA multi-gap Correct ${ea.multiCorrect} / Fix it ${ea.multiFix}`);
            return { out, pages };
        }, { keys: (part && part.keys) || keys, N, sizes: (part && part.sizes) || sizes, only, scoreTpl, scoreRoles, part, noMixed, mixedBand, chartGaps });
        res = { out: [], pages: 0 };
        const add = (r) => { res.out.push(...r.out); res.pages += r.pages; };
        for (const key of keys) {
            const sk = key.split(':')[1];
            if (variants && (!only || ['CROSS-GIVEAWAY', 'OPTION-ITEMS', 'BLANK-COUNT'].some((x) => only.includes(x))) && /^(hundreds_chart_fill|chart_to_120|number_chart_fill)$/.test(sk)) {
                const bands = !only || only.includes('CROSS-GIVEAWAY') ? (sk === 'hundreds_chart_fill' ? [10, 20, 30, 40, 50, 100, 120] : ['all']) : [];
                // (OPTION-ITEMS - critic blanks B3 - runs on its own under --only OPTION-ITEMS: a backtest row proves it alone)
                if (sk !== 'number_chart_fill' && (!only || only.includes('OPTION-ITEMS') || only.includes('BLANK-COUNT'))) add(await call({ keys: [key], vBand: 'tiles', seedFrom: 1, seedTo: 0 }).then((r) => r, (e) => ({ out: [`${key} tiles: not composed (${String(e && e.message || e).slice(0, 120)})`], pages: 0 })));
                for (const b of bands) add(await call({ keys: [key], vBand: b, seedFrom: 1, seedTo: 0, tilesOpt }).then((r) => r, (e) => ({ out: [`${key} band ${b}: not composed (${String(e && e.message || e).slice(0, 120)})`], pages: 0 })));
            }
        }
        const screenSeeds = Number(arg('screen-seeds', '20'));
        for (const key of keys) if (screenSeeds > 0 && (!only || only.includes('CROSS-GIVEAWAY') || only.includes('BLANK-COUNT')) && /^(hundreds_chart_fill|chart_to_120|number_chart_fill)$/.test(key.split(':')[1])) add(await call({ keys: [key], screen: screenSeeds, tilesOpt }));
        const seedList = arg('seed-list', null) ? list(arg('seed-list')).map(Number) : Array.from({ length: N }, (_, i) => i + 1);
        for (const key of keys) for (const size of sizes) for (const s of seedList) add(await call({ keys: [key], sizes: [size], seedFrom: s, seedTo: s, tilesOpt }));
        add(await call({ finalize: true }));
    } catch (e) { console.log(`${TOOL}: FAIL - error ${String(e && e.message || e).slice(0, 200)}`); await app.close(); process.exit(2); }
    await app.close();
    // MODEL-ROWS (lead ruling A23): over a sweep of 10+ seeds, the Model sits on at least 3 distinct chart rows per skill and size
    { const at = new Map(); for (const f of res.out) { const m = f.match(/^MODEL-AT (\S+) lesson (\S+) seed \d+: row (\d+)/); if (m) { const k = `${m[1]} ${m[2]}`; if (!at.has(k)) at.set(k, []); at.get(k).push(Number(m[3])); } }
      res.out = res.out.filter((f) => !/^MODEL-AT /.test(f));
      for (const [k, rows] of at) { const d = [...new Set(rows)].sort((x, y) => x - y); res.out.push(`MODEL-ROWS-INFO ${k}: ${rows.length} seeds, Model rows ${d.join(', ')}`); if (rows.length >= 10 && d.length < 3) res.out.push(`MODEL-ROWS ${k}: the Model sits on ${d.length} distinct row(s) over ${rows.length} seeds (at least 3)`); } }
    for (const f of res.out) console.log('  ' + f);
    const bad = res.out.filter((f) => /^(GUIDED-MODEL-ECHO|SCORE-SLOTS|TF-FALSE|EA-PATTERN|CROSS-GIVEAWAY|BLANK-COUNT|LESSON-EMPTY-PAGE|GUIDED-TRY-COUNT|OPTION-ITEMS|STRIP-NUMBERS|CHART-SQUARE|MODEL-STATE-MARKS|SAY-AGREE|LESSON-TWIN|ANSWER-VARIETY|CROSSING-IN-PLAY|STEP-COVER|SHEET-ANSWER-SET|ANSWER-REUSE|NEAR-TWIN|PRACTICE-FILL|LESSON-SECTIONS|SHEET-REASK|GRID-BLANK-FLOOR|COL-RUN|EDGE-SHARE|PAGE-COL-RUN|SKELETON-TWIN|MODEL-ROWS|LESSON-MIXED|LESSON-BANDS|PARTNER-RANGE|BAND-REASK|BAND-SOLVE|BAND-FOOT|LESSON-L-SCORE|BUILD-TIME|EA-WORK-COHERENT|EA-WRONG-KIND|MODEL-FINAL-COMPLETE|COLUMN-NO-GROUP|MODEL-PAGES|WP-FILL|STEP-PARSE|STORY-ROLE|NUM-FMT|SIZE-TITLE|KEY-CARRIES|MODEL-DIGITS|TRY-TRACED|STEP-INK|VOCAB-RING|TITLE-WHOLE|GUIDED-ONE-SHEET|VOCAB-ONE|CHART-ONE-STEP|EQ-WRAP|AREA-WHITE|HINT-WHOLE|STEP-SIDE|NUM-COMMA|WP-FRAME|RULE-DRAWN) /.test(f));
    const notComposed = res.out.filter((f) => / not composed /.test(f)).length;
    // (a run that composed no page judged nothing: never OK)
    if (!res.pages && notComposed) bad.push(`NOT-COMPOSED: ${notComposed} sheet(s), 0 pages judged`);
    console.log(`${TOOL}: ${bad.length ? `FAIL - ${bad.length} finding(s)` : 'OK'} (${res.pages} pages, ${keys.join(', ')}, sizes ${sizes.join('/')}, ${N} seeds${notComposed ? `; ${notComposed} not composed` : ''})`);
    process.exit(bad.length ? 1 : 0);
})();

// js/modules/sheet/roles/reason-it.js
// REASON IT (design/PAGE_TYPES.md 6.2), format "Which is correct" - the format the default
// adapters cover for every skill (section 10): two finished solutions labelled "A" and "B"
// (never named characters, P-TH-14), side by side at the same size; one shows the right answer,
// the other the misconception behind `wrongAnswer(q)`. The pupil circles A or B and completes
// "The answer is __ ." once (PT-RSN-4, lead ruling F8 2026-11-13).
//
//   Grid       1 column x 4 / 3 / 2 rows (S / M / L), the ceiling of PT-RSN-1
//   Title      "Reason It" (HD-13); tab "Reason It A"; letters from a.; Score /N
//   Key        the right letter ringed (AK-2), the answer frame written in
//
// An item whose answer has no wrong answer cannot make an A / B pair: `prepare` returns null
// and the host deals another item. Spot the mistake, odd one out and always / sometimes / never
// need provider members (`workedSteps` with marks, property tags, `claims[]`) and are not built
// here yet.
//
// Pure module (SCC-01).

import {
    ctxOf, frameOf, layoutHeader, planItem, gridPart, instructionPart, assemble, poolItems,
    labelStyleOf, resolveSectionLayout, LIVE_W_MM, fitsLine, answerOf, wrongOf, blank, writeLine, slotKey, rng, deriveSeed, wrongPattern, answerPlace, answerPlaceHtml, answerFrameCls,
    esc, runningText, pickWrong,
} from './compose.js';
import { getProvider } from '../index.js';
import { oneRowMm } from '../layout.js';
import { chartPairWindow } from '../cells/mult-grid.js';

export const ROLE_ID = 'reason-it';
const ROWS = { S: 4, M: 3, L: 2 };

export const sources = (skills) => [{ id: 'main', skills }];
export const measureCols = () => [1];

const TRUE_W = new Set(['equation', 'stack', 'word-work', 'count-row']);

/**
 * A provider's TEXT-only wrong answer (`wrongText`, contract OPTIONAL_MEMBERS): a misconception whose wrong number does not
 * fit the cell's own writing place (chart_120 'writes-ten-ten', 1010 in a three-digit chart square; lead ruling 2026-11-13).
 * Reason It shows it as a statement in words beside the right one, never drawn in the cell. Null when none.
 */
function wrongTextOf(it, correct) {
    const q = it.q || {};
    let w = null;
    try { const p = getProvider(q.categoryId || '', q.skillId || ''); w = typeof p.wrongText === 'function' ? p.wrongText(q) : null; } catch (e) { w = null; }
    if (!w || w.value === undefined || w.value === null || !w.statement || !w.rightStatement) return null;
    const v = String(w.value);
    if (v.replace(/\s+/g, '') === String(correct).replace(/\s+/g, '')) return null;
    return Object.assign({}, w, { value: v, display: v, text: true });
}

export function prepare(it, info = {}) {
    const correct = answerOf(it);
    // (lead ruling 2026-11-13, chart_120: a TEXT-only misconception takes half the items that have one, seeded, so the page
    // teaches it in words while every other misconception keeps its drawn panels)
    const wt = correct ? wrongTextOf(it, correct) : null;
    const useText = !!wt && rng(deriveSeed(info.seed === undefined ? 0 : info.seed, `${ROLE_ID}-text`, info.index || 0))() < 0.5;
    const wrong = useText ? wt : (correct ? wrongOf(pickWrong(it, (info.index || 0) + 1)) || wt : null);
    if (!wrong) return null;
    // Which letter holds the right answer is a seeded half-and-half pattern over the page
    // (`wrongFlags`, handed in as `info.wrong`), so there is no A / B tell to learn.
    const aRight = info.wrong !== undefined ? !!info.wrong : rng(deriveSeed(info.seed === undefined ? 0 : info.seed, ROLE_ID, info.index || 0))() < 0.5;
    const right = aRight ? 'A' : 'B';
    // the answer frame's place (ws-roles-unit KEYJOIN-ROLE): one line, one a part of a list, none for a sentence answer
    const place0 = answerPlace('ri-ans', correct, it, [wrong.value]);
    const place = place0.kind === 'list' && !place0.words ? { kind: 'none', slots: {}, parts: null } : place0;
    // (the frame is a sentence: its number carries the comma of the page's text, lf-ops-sizes critic r1 F14, NUM-FMT)
    const run = runningText(it);
    if (place.kind === 'one' && !place.boxes) place.slots['ri-ans'] = run(place.slots['ri-ans']);
    // (a multiplication chart over 4 rows or 5 columns - the whole chart, up to 182 mm wide - shows the part of it A and B differ in, a window
    // of up to 4 rows x 5 columns: two whole charts ran over each other and 50 mm out of the cell)
    const grid = it.template === 'mult-grid' ? (it.q && it.q.cell && it.q.cell.payload) || null : null;
    // (a row-pattern chart keeps three rows, its rule line under them, so a large-size page holds two)
    const gridRows = grid && grid.ruleBox ? 3 : 4;
    const gridCut = grid && ((grid.cols || []).length > 5 || (grid.rows || []).length > gridRows) ? chartPairWindow(grid, wrong, gridRows) : null;
    // (lead ruling F8, 2026-11-13: the pupil circles A or B and writes the answer ONCE - "__ is correct." asked the same choice a
    // second time; PT-RSN-4 "Circle A or B. The answer is __.")
    const key = slotKey(Object.assign({ 'ri-a': aRight ? 'A' : '', 'ri-b': aRight ? '' : 'B' }, place.slots), `${right}: ${run(gridCut ? gridCut.right : correct)}`);
    // (a sentence-layout story - word-work `layout: 'sentence'` - is a story over a number sentence 60+ mm wide: in a
    // third of the row its frame ran over the A panel's border; critic visual-quality r2 N4. It takes the wide form
    // below, B under A, drawn as a half-page column so its unit word still sits beside the box; the story once on top)
    const pl = (it.q && it.q.cell && it.q.cell.payload) || {};
    const sentence = it.template === 'word-work' && pl.layout === 'sentence';
    // (a column story - word-work's default layout - prints its story once too: twice, in two half-width panels, the work
    // ran out of the cell; word-stories critic r1 F2)
    const column = it.template === 'word-work' && !pl.layout && !pl.pic;
    // (a TWO-STEP column story - its Step 1 and Step 2 columns side by side, 107-115 mm at M, and with the bar model a 132 mm bar -
    // is wider than half the cell: side by side its A and B ran out of the cell (lf-algebra precritic two-step r11, Reason It
    // OVERFLOW at M / L). Its story prints once with the response beside it, and A stands over B at the cell's full width.)
    const twoCol = column && Array.isArray(pl.steps) && pl.steps.length === 2;
    // (a sentence story prints ONCE, over both panels; each panel holds its number sentence only - critic r3 N12: a
    // panel that repeated the story held one item a page at L. `noFrame` + `bar: false`: the story with no work zone)
    // the WRONG panel draws with the wrong answer's own slots (its sign, its numbers), as Error Analysis does: given only the value,
    // a word-work story printed an "added" wrong answer under the item's minus sign (11 - 2 = 13; lf-builds via the lead, SIGNMATCH)
    const wrongSlots = wrong.slots && typeof wrong.slots === 'object' ? wrong.slots : null;
    // (a one-line compare: its own 4 mm gaps in the panel, where the three-across gap left 1.5 mm each side of the circle at L)
    const line = !!(it.footprint && it.footprint.inkHMm);
    let work = (c, o, v, slots) => it.render(Object.assign({}, c, { state: 'blank' }), Object.assign({}, o, { cols: twoCol ? 1 : sentence || column ? 2 : 3, shown: v, prompt: false }, slots ? { shownSlots: slots } : {}, sentence || column ? { payload: { noStory: true } } : line ? { payload: { gapMm: Number((it.footprint || {}).inkWMm) > 110 ? 2.6 : 4 } } : {}, amStacked ? { payload: { noWork: true } } : {}));
    const story = (c) => (pwBarsOnce ? `<div class="mq-abstory" style="margin:0 0 3mm;padding:max(0mm, var(--ws-koin, 0mm)) 0 0">${it.render(Object.assign({}, c, { state: 'blank' }), { cols: 1, prompt: false, payload: { form: 'bars', _barsRow: LIVE_W_MM - 16 } })}</div>` : sentence || column ? `<div class="mq-abstory" style="margin-bottom:3mm;">${it.render(Object.assign({}, c, { state: 'blank' }), { cols: 2, prompt: false, payload: column ? { storyOnly: true } : { noFrame: true, bar: false } })}</div>` : '');
    // A worked line wider than half the room beside the response (an across "72 ÷ 9 = 8" at L:
    // div_facts' Standard form, critic R1 follow-up) puts B UNDER A, so neither runs out of its
    // box; the response column stays beside both.
    // (any template, lead ruling 2026-11-13: work wider than half the room stacks A over B, never shrinks - a word story's
    // column work, 6-digit compare numbers; the skill's footprint carries its true width)
    // `footprint.inkWMm` is a template's true work width (pv supplies it); equation / stack / word-work footprints are their
    // true width already, other templates' wMm carries slack (a pv item at 70 mm fits a 62 mm panel)
    const fp = it.footprint || {};
    // (a mixed-number partition - frac-model task 'partition', lf-algebra: its A and B are the part-whole diagrams alone, side by side;
    // where the item reads its bars - compose / name - the bars are drawn ONCE, in one row over both panels: they are what A and B
    // are judged against, and in each panel they made the pair stack, one item a page with a third of the page white, PAGEFILL)
    const pwP = it.q && it.q.cell && it.q.cell.template === 'frac-model' && it.q.cell.payload && it.q.cell.payload.task === 'partition' && it.q.cell.payload.form !== 'eq' ? it.q.cell.payload : null;
    const partition = !!pwP;
    const pwBarsOnce = partition && pwP.model === 'bar';
    // (FULL below: an area model too wide for the panel beside the response; its A and B copies drop the work lines)
    const fullAm = it.template === 'area-model' && (Number(fp.wMm) || 0) > LIVE_W_MM - 52 - 16;
    // (any area model A over B - wider than half the cell - draws its two copies without the work lines)
    const amStacked = it.template === 'area-model' && (Number(fp.wMm) || 0) > (LIVE_W_MM - 5) / 2 - 4;
    // (lead ruling A9 (1), 2026-11-20, mult_3by2_standard Reason It L OVERFLOW: a long-multiplication grid's footprint wMm is its
    // true width, but BESIDE it the response column is wider than its 52 mm floor - "The answer is" and a 5-6 box strip, ~78 mm at
    // L - so the 52.8 mm grid ran 3.7 mm out of each 45 mm panel. It counts the panel pads and that wider column: at L the grid takes
    // the UNDER layout (one a page, ruled capacity); at M its narrower grid still fits beside, two a page.)
    const workW0 = (partition && Number(fp.pwInkMm)) || Number(fp.inkWMm) || (TRUE_W.has(it.template) ? Number(fp.wMm) || 0 : it.template === 'long-multiplication' ? (Number(fp.wMm) || 0) + 12
        // (the ten-times chart over its sentence, 60-76 mm: A | B take half the cell each, the letters under them)
        // (a multiplication chart is a table of fixed squares, 4 mm narrower than its footprint: a 5-column window is 81-84 mm, so its A
        // and B take half the cell each; beside the answer column they ran over each other and out of the cell. A rule line under the
        // chart, on two lines here, is about 70 mm; a cut chart is a 5-column window)
        : grid ? (gridCut ? 84 : Math.max((Number(fp.wMm) || 0) - 4, grid.ruleBox ? 70 : 0))
        : it.template === 'pv-times' && !pl.story ? 76 : 0);
    // Three layouts (critic r6c D1 / D3): beside (A | B | response) when the work fits half of the room left of the response
    // column; UNDER (A | B side by side at half the cell each, the response a full-width row under them) when it fits half the
    // cell; STACKED (A over B, the response beside, top start) only when it does not. The sentence story and the across
    // equation keep their stacked layout (passed pages).
    // (a true INK width - footprint.inkWMm - is held to the panel's INNER width, less its 2 mm pads and rules: 61 mm compare ink
    // crossed the box rules at S under the 62 mm outer width, lf-placevalue 2026-11-13; a footprint wMm already carries its own pads,
    // so it keeps the outer width - sub_100k's 45 mm stack fits beside at M)
    const halfBeside = (LIVE_W_MM - 52 - 10) / 2 - (Number(fp.inkWMm) ? 4.5 : 0);
    const halfCell = (LIVE_W_MM - 5) / 2 - 4;
    // (a sentence story is a story too: its number sentence fits half the cell, so it lays out like a column story - it stacked,
    // and add_wp_10's picture story printed one a page at every size: ws-cell-checks LONE-PAGE)
    const story1 = sentence || column;
    // TEXT mode (a `wrongText` answer): the item drawn ONCE on top, its writing places empty; A and B are statements in words
    // ("The missing number is 110." / "The missing number is 1010."), side by side; the response row under them, its answer
    // slot as wide as the wrong number (answerPlace above reads it)
    if (wrong.text) {
        // (A over B in the left column, each statement on its own line, the response beside them: side by side the two
        // sentences ran out of a half-cell at L, and a response row under them cost the cell its height at M - ws-cell-checks
        // OVERFLOW, precritic r5)
        const statement = (isRight) => `<div class="mq-frame" style="padding-left:9mm;white-space:normal">${esc(isRight ? wrong.rightStatement : wrong.statement)}</div>`;
        const respT = (c) => `<div class="mq-abresp" style="grid-column:2;grid-row:1 / 3;flex-direction:column;align-items:flex-start;justify-content:center;gap:3mm">`
            + `<div class="mq-abchoice">${blank({ id: 'ri-a', kind: 'choice', shape: 'choice', text: 'A' }, c, key)}${blank({ id: 'ri-b', kind: 'choice', shape: 'choice', text: 'B' }, c, key)}</div>`
            + (place.kind !== 'one' ? '' : `<div class="${answerFrameCls(place, 56)}">The answer is ${answerPlaceHtml(place, 'ri-ans', c, key)}.</div>`)
            + `</div>`;
        const renderT = (c, o = {}) => `<div class="mq-abstory" style="margin-bottom:2mm;">${it.render(Object.assign({}, c, { state: 'blank' }), Object.assign({}, o, { prompt: false }))}</div>`
            + `<div class="mq-ab" data-ws-misc="${esc(wrong.misconception || '')}" style="margin-top:auto;margin-bottom:auto;grid-template-columns:minmax(0,1fr) auto;row-gap:2mm;column-gap:6mm">`
            + `<div class="mq-abbox" style="grid-column:1;grid-row:1"><span class="mq-abtag">A</span>${statement(aRight)}</div>`
            + `<div class="mq-abbox" style="grid-column:1;grid-row:2"><span class="mq-abtag">B</span>${statement(!aRight)}</div>`
            + respT(c) + `</div>`;
        return Object.assign({}, it, {
            render: renderT, key, measured: null, drawsAnswer: true,
            footprint: Object.assign({}, it.footprint || {}, { measure: true, hMm: null, maxCols: 1 }),
            fclass: 'standard', thinking: { correct, wrong: wrong.value, right, text: true, misconception: wrong.misconception || '' },
            cellCls: [it.cellCls || '', 'mq-thinkcell'].join(' ').trim(),
        });
    }
    // (a Match 3 vocabulary cell is a full-width row of three pictures: B under A, centred, as before - lf-vocab r5, ws-empty-band)
    // (a chart window past 100 - chart_120's band 120, three-digit squares, 85 mm at L - states its true width as footprint
    // inkWMm, so it takes the UNDER layout: A | B at half the cell each, the response under them; stacked it held one a page)
    // (a three-factor CHAIN - multiply_three_numbers, a four-line column of work 66-72 mm at L - takes the UNDER layout: A | B at
    // half the cell each; stacked A over B it stood 147 mm and held ONE item at L, ws-cell-checks LONE-PAGE, lf-algebra rebuild)
    const chainEq = it.template === 'equation' && !!(it.q && it.q.cell && it.q.cell.payload && it.q.cell.payload.chain);
    const legacy = it.template === 'vocab-match3' || (it.template === 'equation' && !chainEq && workW0 > halfBeside);
    // FULL (lf-ops sizes r2, critic r1 F5): an area model wider than the panel beside the response column - the 2-row and 4-part
    // models, 120-190 mm - stands A over B at the cell's FULL width with the response a row under them. BESIDE (the template has
    // no true ink width, workW 0) A and B ran over each other and off the page at L; one a page there is a capacity ruling, never
    // a licence to overflow (Process rule 19).
    const amW = it.template === 'area-model' ? Number(fp.wMm) || 0 : 0;
    const full = fullAm && !legacy && !twoCol && !story1;
    const workW = workW0 || amW;
    // (both groupings, six lines and a list answer: its response is the A / B rings alone, 30 mm, so the two panels stand beside it
    // - with the rings in a row under them the item was 128 mm and L held one, ws-cell-checks LONE-PAGE)
    const ringsBeside = chainEq && place.kind !== 'one' && workW > halfBeside && workW <= (LIVE_W_MM - 30 - 6) / 2;
    // (a page of ones to 3 wholes - `fullRow`, gen-fractions.js: four part boxes need half the cell, so every item takes it, one panel width a page)
    const onesRow = partition && !!it.q.cell.payload.fullRow && it.q.cell.payload.form === 'ones';
    // (a compare line keeps 3 mm more a side beside the response; and a page of several ticked levels lays every pair out one way -
    // UNDER - never the short numbers beside their answer and the long ones over it)
    // (and where the widest pair its ticks can deal is too wide for half a cell, every pair is stacked: A over B)
    const stackAll = line && Math.max(workW, Number(fp.pageInkWMm) || 0) > halfCell;
    // (and one wider than the panel beside the answer column - 172,928.38 ( ) 789,428.12 at L - takes the full width: the answer row
    // goes under both panels, on every problem of the page)
    const stackWide = stackAll && Math.max(workW, Number(fp.pageInkWMm) || 0) > LIVE_W_MM - 52 - 10 - 10;
    const lineUnder = line && !stackAll && (workW + 6 > halfBeside || !!(it.q && it.q.pv && it.q.pv.levelMix));
    const under = !full && !legacy && !twoCol && !stackAll && !ringsBeside && (story1 || onesRow ? true : lineUnder || (workW > halfBeside && workW <= halfCell));
    const wide = !full && (legacy || twoCol || stackAll || (!under && !ringsBeside && workW > halfBeside));
    const at = (col, row) => (wide ? ` style="grid-column:${col};grid-row:${row}"` : '');
    // the A / B block centres in a cell its row stretches (the cell is 57 / 76 / 113.5 mm by PT-RSN-1 whatever the problem's
    // height): the white splits above and below, never one band under short work (critic r1/r2 R11; owner CL-4b, 2026-11-12)
    const abStyle = full ? 'margin-top:0;margin-bottom:auto;grid-template-columns:1fr;row-gap:3mm'
        : under ? `margin-top:auto;margin-bottom:auto;grid-template-columns:1fr 1fr;row-gap:${onesRow ? 1 : 4}mm`
        : twoCol ? 'margin-top:0;margin-bottom:auto;grid-template-columns:1fr;row-gap:3mm'
        : stackWide ? 'margin-top:auto;margin-bottom:auto;grid-template-columns:1fr;row-gap:3mm'
        : wide ? `${legacy ? 'margin-top:auto;margin-bottom:auto' : 'margin-top:0;margin-bottom:auto'};grid-template-columns:1fr ${!legacy && place.kind !== 'one' ? 'auto' : 'minmax(52mm,auto)'};row-gap:3mm`
            : `margin-top:auto;margin-bottom:auto${ringsBeside ? ';grid-template-columns:1fr 1fr 30mm;column-gap:3mm' : ''}`;
    const respStyle = under || full || stackWide ? 'grid-column:1 / -1;flex-direction:row;align-items:center;justify-content:center;gap:10mm'
        : wide ? 'grid-column:2;grid-row:1 / 3;justify-content:flex-start' : 'justify-content:flex-start';
    // (UNDER, the response row centres under the pair - critic r6d N1. A column STORY puts the response BESIDE the story instead:
    // the story takes two thirds of the line, and the row under the panels held a Grade 2 story to one item a page at L, critic
    // r6d D1 - the panels then follow both)
    const topResp = (under || twoCol) && story1;
    // (an equation of boxes beside the panels breaks before its "=": in one line it was 88 mm at L and pushed panel B over panel A)
    const boxAns = (c) => { const h = answerPlaceHtml(place, 'ri-ans', c, key); return !under && place.boxes.some((t) => t.sign === '=') ? `<div${c.size === 'L' ? ' class="mq-boxeq"' : ''} style="max-width:${c.size === 'L' ? 62 : 54}mm">${h}</div>` : h; };
    // (at L its two lines and the bars over the panels are the whole of a half page: the column closes up to 3 mm, its boxes to 2 mm over the
    // writing line, so the page holds two)
    const eqL = (c) => c.size === 'L' && !under && !!place.boxes && place.boxes.some((t) => t.sign === '=');
    const resp = (c) => `<div class="mq-abresp" style="${eqL(c) ? 'gap:3mm;' : ''}${topResp ? 'flex:none;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:3mm' : respStyle}">`
        + `<div class="mq-abchoice"${ringsBeside ? ' style="gap:1mm;padding-left:0"' : ''}>${blank({ id: 'ri-a', kind: 'choice', shape: 'choice', text: 'A' }, c, key)}${blank({ id: 'ri-b', kind: 'choice', shape: 'choice', text: 'B' }, c, key)}</div>`
        // (a partition's answer line - "3 1/2 = 3 + 1/2" - goes under its words: in one line it took 80 mm and squeezed A and B at L)
        // (critic r1 D5 / D6 / MN6: a partition's answer is written in boxes under its words, the same two lines on every item)
        + (place.boxes ? `<div class="mq-frame${onesRow && c.size === 'L' ? ' mq-boxeq' : ''}" style="flex-direction:${under ? 'row' : 'column'};align-items:${under ? 'center' : 'flex-start'};gap:${eqL(c) ? 1 : 2}mm"><span>The answer is</span>${boxAns(c)}</div>`
            : place.kind !== 'one' ? '' : `<div class="${answerFrameCls(place, 56)}"${partition && !under ? ' style="flex-wrap:wrap;row-gap:5mm;white-space:normal;max-width:58mm"' : ''}>${partition ? '<span>The answer is</span><span style="white-space:nowrap">' : 'The answer is '}${answerPlaceHtml(place, 'ri-ans', c, key)}.${partition ? '</span>' : ''}</div>`)
        + `</div>`;
    const head = (c) => (topResp ? `<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6mm;margin-bottom:3mm"><div style="flex:1 1 auto;min-width:0">${story(c).replace('margin-bottom:3mm;', '')}</div>${resp(c)}</div>` : story(c));
    // (STACKED, new layout only: the A / B tag stands in a left gutter beside the work, not in a 10 mm band over it - npr's two
    // stacked trains held 2 a page at S with a 33 % band under them; critic r6f F1)
    // (at S and M only: it buys a third item there; L's ceiling is 2 rows, so the saved height only grew the band under the work
    // to 32 % - ws-empty-band EB-BAND)
    // (a count row's three-line panels at L: the gutter tag too - with the tag band each item stood 115 mm, over L's 113.5 mm
    // cell, and the page held ONE item; ws-cell-checks LONE-PAGE, lf-ops-props cbt r2)
    const stackTagOf = (c) => (wide && !legacy && c && (c.size !== 'L' || it.template === 'count-row') ? `;padding:2.5mm 2mm 2.5mm 11mm;align-items:${line ? 'center' : 'flex-start'}` : '');
    const boxAt = (c, col, row) => (stackTagOf(c) ? ` style="grid-column:${col};grid-row:${row}${stackTagOf(c)}"` : at(col, row));
    // (critic cbt r1 D6: wrapToCell + a fractional column count make the row take MORE LINES at the size's own box width - it
    // squeezed six boxes a line to 8-10 mm, two-digit numbers touching the box sides; count-row narrowLive caps at 186 / c - 14)
    // (lf-ops-props r5, the count-row Reason It wrap: a STACKED count row - an arcs row of 12-15 numbers is 150-170 mm - is drawn
    // at its PANEL's width, the cell less the response column, the gutters and the panel's pads, so it wraps to more lines inside
    // the panel and never runs past its rules - ws-empty-band EB-EDGE / ws-cell-checks OVERFLOW on count_by_tables Reason It S/M/L)
    // (the response column is the A / B rings alone - `auto`, about 36 mm - when the answer is a list (no answer frame): the panel
    // takes the rest, so a count row keeps two lines at L and the page its two items - ws-cell-checks LONE-PAGE)
    const panelLive = (c) => LIVE_W_MM - (place.kind !== 'one' ? 36 : 52) - 10 - (stackTagOf(c) ? 13 : 4) - 6;
    const work0 = work;
    work = (c, o, v, slots) => {
        if (grid && (gridCut || grid.ruleBox)) {
            const pay = Object.assign({}, gridCut ? gridCut.payload : {}, grid.ruleBox ? { ruleBox: Object.assign({}, grid.ruleBox, { twoLines: true }) } : {});
            const isRight = v === correct;
            return it.render(Object.assign({}, c, { state: 'blank' }), Object.assign({}, o, { cols: 3, prompt: false, payload: pay, shown: gridCut ? (isRight ? gridCut.right : gridCut.wrong) : v }, slots && !gridCut ? { shownSlots: slots } : {}));
        }
        if (partition) return work0(c, Object.assign({}, o, { payload: Object.assign({}, (o && o.payload) || {}, { model: 'none', _reason: pwBarsOnce ? 'bars' : true }) }), v, slots);
        if (!(it.template === 'count-row' && wide && !legacy)) return work0(c, o, v, slots);
        const colsF = 186 / (panelLive(c) + 14);
        // (the host reads wrapToCell from its item, never the ctx: set for this one draw, then restored)
        const was = it.wrapToCell;
        it.wrapToCell = true;
        try { return it.render(Object.assign({}, c, { state: 'blank', cellLiveMm: panelLive(c) }), Object.assign({}, o, { cols: colsF, shown: v, prompt: false }, slots ? { shownSlots: slots } : {})); } finally { it.wrapToCell = was; }
    };
    // (critic cbt r1 D7, CL-40: a count row's A / B panels start below the cell label's keep-out - the A panel's corner painted
    // 3 mm across, 5 mm down at M / L; r3b's --ws-koin start was lost in the merge of master's three layouts)
    // (a mixed-number partition's A / B panels too: beside their response column the A panel's corner stood 0.7 mm under the cell's
    // number tab at L - ws-empty-band TAB-CLEAR, lf-algebra mixed_numbers_intro)
    // (`panelKo`, a footprint's opt-in: the same start for a three-factor chain, whose A panel stood 0-0.7 mm from the number tab at L)
    // (and a FULL area model's A panel, which starts at the cell's top-left beside the number tab - ws-empty-band TAB-CLEAR)
    // (and a partition written as a number sentence, form 'eq', which keeps the plain layout: its A panel stood 0.7 mm from the tab at L)
    const partitionEq = !!(it.q && it.q.cell && it.q.cell.template === 'frac-model' && it.q.cell.payload && it.q.cell.payload.task === 'partition' && it.q.cell.payload.form === 'eq');
    const koTop = it.template === 'count-row' || !!grid || amStacked || (it.footprint && it.footprint.panelKo) || (partition && !pwBarsOnce) || partitionEq || (line && wide) ? ';padding-top:max(0mm, var(--ws-koin, 0mm))' : '';
    const render = (c, o = {}) => head(c) + `<div class="mq-ab" style="${abStyle}${koTop}">`
        + `<div class="mq-abbox"${boxAt(c, 1, 1)}><span class="mq-abtag">A</span>${work(c, o, aRight ? correct : wrong.value, aRight ? null : wrongSlots)}</div>`
        + `<div class="mq-abbox"${boxAt(c, 1, 2)}><span class="mq-abtag">B</span>${work(c, o, aRight ? wrong.value : correct, aRight ? wrongSlots : null)}</div>`
        // the frames sit just under the A / B ring, not spread to the cell's foot (critic r1/r2 R10: "__ is correct." ~300 px under
        // the ring in a mostly empty column); inline, so only Reason It pages change
        + (topResp ? '' : resp(c))
        // a unit-form answer ("[2] hundreds [9] tens [7] ones") is wider than the response column: its frame is a full-width
        // row under A and B (in the column it wrapped to three lines and cost the page an item at S: ws-capacity-pin 4 -> 3)
        // every LIST frame too (critic r3 D1 / D5: in the 56 mm column a 5-part list wrapped a blank a line and "Rule: subtract __
        // each time" ran out of the cell, costing the page an item); the row wraps at the cell's full width
        // a unit form keeps its frame, full width under A and B; a LIST (pattern terms, table outputs) prints none: the panel the
        // pupil circles already holds every part, so the frame only made them copy it (H16) and, at 5-6 parts,
        // cost the page an item or ran out of the cell (critic r3 D1 / D2 / D5; PT-TOF-4 extended to Reason It lists)
        + (place.kind === 'list' && place.words ? `<div class="mq-frame" style="grid-column:1 / -1;padding-left:2mm">The answer is ${answerPlaceHtml(place, 'ri-ans', c, key)}</div>` : '')
        + `</div>`;
    return Object.assign({}, it, {
        render, key, measured: null, drawsAnswer: true,
        footprint: Object.assign({}, it.footprint || {}, { measure: true, hMm: null, maxCols: 1 }),
        fclass: 'standard', thinking: { correct, wrong: wrong.value, right, misconception: wrong.misconception || '' },
        cellCls: [it.cellCls || '', 'mq-thinkcell'].join(' ').trim(),
    });
}

function layout(items, input) {
    const ctx = ctxOf(input);
    const frame = frameOf({ skills: input.skills || [], input, tabId: 'Reason It A', title: 'Reason It', score: 1 });
    return resolveSectionLayout({
        role: ROLE_ID, columns: 1, count: items.length,
        target: { cols: 1, rows: ROWS }, ceiling: ROWS, floor: (input.floors || {}).main,
    }, items, ctx.paper, LIVE_W_MM, { size: ctx.size, look: ctx.look, header: layoutHeader(frame.header) });
}

export const counts = (pools, input) => ({ main: layout(pools.main || [], input).perPage });

export function plan(input = {}) {
    const ctx = ctxOf(input);
    const all = poolItems(input, 'main');
    const L = layout(all, input);
    const items = all.slice(0, L.perPage);
    const frame = frameOf({ skills: input.skills || [], input, tabId: 'Reason It A', title: 'Reason It', score: items.length });
    const rows = Math.max(1, items.length);
    const grid = gridPart(items.map((it) => planItem(it, { cols: 1 })), { cols: 1, rows, cellH: L.cellH, labels: labelStyleOf(ctx.look, input.labels), start: 1 });
    if (rows === L.rows && L.fill !== false) { grid.cls = ''; grid.height = ''; }
    // ONE-ROW (layout.oneRowMm, lf-roles r9): a Reason It page of ONE tall pair (a two-step story, A over B) is held to its work,
    // top-aligned - the row flexed to the page left 33-46 % under it (ws-empty-band EB-BAND, letter / x-first M / L)
    if (rows === 1) {
        const cap = oneRowMm(items, 1);
        const drawn = grid.height ? parseFloat(grid.height) : L.gridH;
        if (cap > 0 && drawn > cap + 0.05) Object.assign(grid, { cls: 'fixed mq-onerow', height: `${cap}mm`, rowsTpl: '' });
    }
    return assemble(ROLE_ID, input, frame, [{ sections: [instructionPart('which'), grid] }], {
        meta: { items: items.length, scoreOutOf: items.length, format: 'which-is-correct', fits: [Object.assign({}, L, { line: fitsLine(L) })], notes: L.note ? [L.note] : [] },
    });
}

/** Items whose right answer is A: a seeded 40-60% pattern over the page. */
export const wrongFlags = (n, seed) => wrongPattern(n, seed, ROLE_ID);

export default { ROLE_ID, sources, measureCols, prepare, counts, plan, wrongFlags };

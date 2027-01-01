// js/modules/sheet/roles/scripted-model.js
// THE SCRIPTED MODEL PAGE (design/PAGE_TYPES.md 2.2): an algorithm taught as frozen states - the
// same problem redrawn once per step, the step text beside its state, closing with the `Say:`
// band read aloud.
//
//   States     one per `workedSteps(q)` entry (PT-MOD-1). With the default adapter (no marks
//              per step) the states before the last show the blank problem and the last shows it
//              answered in trace grey - exactly the section's stated default.
//   Row        state cell | "(n) step text" (outlined circle marker, 2 lines at most)
//   Pages      states beyond the page's capacity continue on a page whose band again reads
//              "Model:" (PT-MOD-3); the last page closes with the Say band filled in (PT-MOD-4)
//   Score      none; no labels. Nothing is answered on this page, so it is its own key (PT-KEY-7).
//
// Pure module (SCC-01).

import {
    ctxOf, frameOf, layoutHeader, bandMetrics, hMinAt, fitsAt, planItem, gridPart, providerWorkedSteps,
    generalSteps, oralFrameOf, assemble, poolItems, answerOf, instructionText, esc, factRows, operandsOf,
} from './compose.js';
import { isWideRow } from '../cells/count-row.js';
import { stepTemplateOf } from '../anchors.js';
import { dotTile, countCueRow } from './guided.js';
import { rowCapMm, koMm } from '../layout.js';
import { getProvider } from '../index.js';

/** Model and Guided cells draw grey supports and digit boxes (level 2-3): measure them there. */
export const MEASURE_LEVEL = 3;
export const ROLE_ID = 'scripted-model';

export const sources = (skills) => [{ id: 'main', skills }];
export const measureCols = () => [1, 2, 3, 4];
// (a fact page deals a few, so its Model can be chosen unambiguous and a second worked example found: factModel)
export const counts = (pools, input) => ({ main: factRows(input) ? FACT_DEAL : isLine((pools.main || [])[0]) ? LINE_DEAL : 1 });
/** A one-line drawing (compare, "a ( ) b"): its three states take a third of the page, so a second worked example follows when it fits. */
const LINE_DEAL = 8;
const isLine = (it) => !!(it && it.footprint && it.footprint.inkHMm);

/**
 * The steps of the example (SCC 3.8): the provider's own `workedSteps(q)` for THIS problem when
 * it has at least 3, else its general `strings.steps`. A skill with neither has no scripted
 * model (see `supports`) - generic operation steps are not the skill's steps.
 */
function stepsFor(it) {
    const worked = providerWorkedSteps(it, 6).map((s) => s.text).filter((t) => t.length <= 90);
    return worked.length >= 3 ? worked : generalSteps(it);
}

/**
 * What each frozen state shows written (critic skip-count r1 D5): state k carries the marks of steps 1..k, so a step that
 * says "Write 25" shows 25 traced in its own drawing. Only a count row draws a partial state (its `traceSlots`); a
 * provider's mark `blankN` is the row's slot `bN`. null: the default (blank states, the last one answered).
 */
// (the templates that draw a state's marks from `traceSlots`: a count row's blanks, a function table's cells - PT-MOD-1, lf-roles)
// (a chart window's squares: chart_120 critic r2 N1 - a two-gap window's "Write 101." state drew no 101; MODEL-STATE-MARKS)
export const TRACE_TEMPLATES = new Set(['count-row', 'function-table', 'chartwindow']);
export function marksFor(it, steps) {
    const q = it.q || {};
    if (!q.cell || !TRACE_TEMPLATES.has(q.cell.template)) return null;
    const worked = providerWorkedSteps(it, 6).filter((s) => s.text.length <= 90);
    if (worked.length !== steps.length || !worked.some((s) => s.marks.length)) return null;
    const acc = {};
    return worked.map((s) => {
        const fresh = [];
        s.marks.forEach((m) => { if (m && m.slot !== undefined) { const id = String(m.slot).replace(/^blank(\d+)$/, 'b$1'); if (acc[id] !== String(m.value)) fresh.push(id); acc[id] = String(m.value); } });
        // (this step's own marks: drawn grey, the earlier ones black - PT-MOD-1; not enumerable, so traceSlots stays a plain map)
        return Object.defineProperty(Object.assign({}, acc), '__new', { value: fresh, enumerable: false });
    });
}

/**
 * critic skip-count r4 D12: "All rows on one page" is a PUPIL-SHEET layout (the compact one-line rows of the one-page sheet). The
 * Model draws one row. For an ordinary row the compact line is still one line of 12 and is kept (as on main); but a wide (6+ digit)
 * row cannot be one line: its compact form is 4 lines of 3 at the full digit size, 4 mm taller a line, with the one-page sheet's
 * short 2.2 mm jump arrows beside the full-size turn arrows - a state about 1.8 x the height of the same row without "one page"
 * (S: 88 mm vs 50 mm), which left one state alone on each page. So the Model draws a wide row exactly as the Independent page and
 * the plain Model do (same lines, boxes, digits and arrows), and the one-page option changes nothing on the Model of a wide row.
 * The item is wrapped here, before the host measures it, so the measured height and the drawing agree.
 */
/**
 * A one-step story in the word-work SENTENCE layout (visual-quality lane round 2, critic r1 F14): the story is printed
 * ONCE over the frames, and each frame draws the part-whole bar and the number sentence with what its step writes - the
 * places of steps 1..k written, the newest in trace grey (P-LC-9) - so four frames fit one page and none shows empty
 * boxes beside "Write 4 and 13 in the boxes".
 */
const isSentenceStory = (it) => { const cl = it && it.q && it.q.cell; return !!(cl && cl.template === 'word-work' && cl.payload && cl.payload.layout === 'sentence' && (cl.payload.steps || []).length === 1); };
const SENTENCE_SLOTS = /(<span[^>]*data-ws-slot="(fr0-a|fr0-b|op0|answer|bar-w|bar-a|bar-b)"[^>]*>)([^<]*)(<\/span>)/g;
function sentenceFrameAt(html, writtenAt, k) {
    return html.replace(SENTENCE_SLOTS, (m, open, id, val, close) => {
        const g = writtenAt.has(id) ? writtenAt.get(id) : Infinity;
        const bare = open.replace(/ data-ws-ink="[a-z]+"/, '').replace(/color:#(?:000000|000|949494);?/g, '');
        if (k < g) return bare + close;
        const grey = k === g;
        return bare.replace(/^<span /, `<span data-ws-ink="${grey ? 'trace' : 'solid'}" `).replace(/ style="/, ` style="color:${grey ? '#949494' : '#000'};`) + val + close;
    });
}

/**
 * A template that draws this item's step states as payload variants (`statePayload`, lf-placevalue compare r2 - the pv compare
 * item: critic r1 F2, "States 1 and 2 draw the same picture"): state k draws the marks of steps 1..k, step k's grey. null for
 * every other template (they keep the blank states and the traced last one).
 */
function statesOf(it) {
    const t = stepTemplateOf(it);
    // (`hasStates`, opt-in: a template whose payloads do not all draw states - `equation`, only its three-factor chain)
    if (!t || typeof t.statePayload !== 'function') return null;
    return typeof t.hasStates === 'function' && !t.hasStates((it.q && it.q.cell && it.q.cell.payload) || {}) ? null : t;
}

/**
 * STEP-STATE MARKS (lf-ops sizes r2, critic r1 F1, MODEL-STATE-MARKS): a template with its own `stepState` (stack,
 * long-multiplication, area-model ...: the drawing the lesson anchor chart already uses) draws state k with the marks of the
 * provider's steps 1..k, step k's grey. Without this only the TRACE_TEMPLATES and `statePayload` templates drew a state's
 * marks, and a column or area Model printed every state but the last with empty boxes beside "Write 6, regroup 1".
 * Returns the provider's steps as {marks} (one per Model state), or null (that template keeps its other path).
 */
export function stepStatesFor(it, steps) {
    const q = (it && it.q) || {};
    if (!q.cell || TRACE_TEMPLATES.has(q.cell.template) || statesOf(it) || isSentenceStory(it) || drawnSteps(it)) return null;
    if (!stepTemplateOf(it)) return null;
    const worked = providerWorkedSteps(it, 6).filter((s) => s.text.length <= 90);
    if (worked.length !== steps.length || !worked.some((s) => (s.marks || []).length)) return null;
    return worked.map((s) => ({ marks: (s.marks || []).slice() }));
}
/** The ctx a state draws with: a step-state template's state k (registry.renderCell reads `modelState`). */
const stateCtx = (c, ss, i) => (ss ? Object.assign({}, c, { modelState: { steps: ss, k: i } }) : c);
/** The item's kit cell payload ({} when it has none). */
const cellPayloadOf = (it) => (it && it.q && it.q.cell && it.q.cell.payload) || {};

/** A state's step text: "(n) text" (the outlined circle marker). */
const stepTextHtml = (steps, i) => `<div class="mq-steptext"><em>${i + 1}</em><span>${esc(steps[i])}</span></div>`;

/**
 * What a full-width state draws for step i besides its cell (plan's stateItem): the 1 picture, 3 words state drawn wide, a trace
 * template's marks of steps 1..i, the last state answered in trace grey.
 */
function stateOpts(it, o, i, steps, marks, ans, ss) {
    const payload = Object.assign({}, o && o.payload, it.template === 'vocab-pick3' ? { wideState: true } : {});
    if (marks) return Object.keys(marks[i]).length ? Object.assign({}, o, { payload: Object.assign(payload, { traceSlots: marks[i], traceNew: marks[i].__new || [] }) }) : Object.assign({}, o, { payload });
    return Object.assign({}, o, { payload }, i === steps.length - 1 && ans && !ss ? { shown: ans, ink: 'trace' } : {});
}

/**
 * MEASURED STATES (lf-engine vocabfix item 3, 2026-11-20): the host measures a full-width (1-column) state AS DRAWN - each
 * state with its step text over it, every state stacked in ONE grid cell so the box is the tallest of them - and the plan sizes
 * the row from that measure. It reserved two step-text lines (textH2) on a one-line step (vocab_grade_pictures Model p1 36 % /
 * 32 % empty, 3 states on 2 pages) and measured a count row without the marks its states trace (count_by_tables L: the row cut
 * to 47 mm under a second line of boxes). Beside (2 columns) and across layouts measure the state alone, as before. `stateRender`
 * is the item's own drawing, which the page uses.
 */
function measuredStates(it) {
    const steps = stepsFor(it);
    if (!steps.length || typeof it.render !== 'function') return it;
    const marks = marksFor(it, steps);
    const ss = marks ? null : stepStatesFor(it, steps);
    const ans = answerOf(it);
    const base = it.render;
    const drawn = !!drawnSteps(it);
    const render = (c, o = {}) => {
        // (beside / across: the state alone, every state stacked - the step text is its own cell or a fixed band over it. A fact
        // model's items - drawn steps - keep their own measure: factModel adds its text and jots itself)
        if (!o || o.cols !== 1) {
            if (drawn) return base(c, o);
            return `<div style="display:grid">${steps.map((_, i) => `<div style="grid-area:1/1;min-width:0">${base(stateCtx(c, ss, i), stateOpts(it, o, i, steps, marks, ans, ss))}</div>`).join('')}</div>`;
        }
        const one = (i) => `<div style="grid-area:1/1;min-width:0"><div class="mq-steptop">${stepTextHtml(steps, i)}</div>${base(stateCtx(c, ss, i), stateOpts(it, o, i, steps, marks, ans, ss))}</div>`;
        return `<div style="display:grid">${steps.map((_, i) => one(i)).join('')}</div>`;
    };
    return Object.assign({}, it, { render, stateRender: base, statesMeasured: true, measured: null });
}

export function prepare(it, info = {}) {
    const p = prepareOwn(it, info);
    return p ? measuredStates(p) : p;
}

function prepareOwn(it, info = {}) {
    // (lf-placevalue compare r2, critic r1 F4: an item its generator marks `noModel` - the compare "=" item, which decides
    // nothing - is never the worked example; the host deals the next one)
    if (it && it.q && it.q.noModel && !(info && info.index)) return null;
    // (a template that draws its step states: the cell is measured as its LAST state - every mark drawn - so each state fits
    // the row the plan sizes from that measure)
    const st = statesOf(it);
    if (st) {
        const ws = providerWorkedSteps(it, 6);
        const fin = st.statePayload(it.q.cell.payload || {}, ws, ws.length - 1).payload;
        const render = (c, o = {}) => it.render(c, Object.assign({}, o, { payload: Object.assign({}, fin, o.payload) }));
        return Object.assign({}, it, { render, measured: null });
    }
    // (a sentence story's frames draw no story: it is printed once over them - measured that way, so the rows fit)
    if (isSentenceStory(it)) {
        const render = (c, o = {}) => it.render(c, Object.assign({}, o, { payload: Object.assign({}, o.payload, { lines: [] }) }));
        return Object.assign({}, it, { render, measured: null, storyLines: it.q.cell.payload.lines.slice() });
    }
    const q = (it && it.q) || {};
    const p = q.cell && q.cell.template === 'count-row' ? q.cell.payload || {} : null;
    if (!p || !p.compact || !isWideRow(p)) return it;
    const plain = { compact: false, vpad: 0 };
    const render = (c, o = {}) => it.render(c, Object.assign({}, o, { payload: Object.assign({}, o.payload, plain) }));
    return Object.assign({}, it, {
        render, measured: null,
        cellCls: String(it.cellCls || '').replace(/\bws-cell-compact\b/g, '').trim(),
    });
}

/**
 * How many states each page holds (critic skip-count r2 D8, r4 D12: NO page holds a lone state when the model has more than one).
 * `caps[k]` is what page k can hold; the states are dealt front-first, but never leaving a page with fewer than 2 (`spread`).
 * Returns null when no deal of `n` states over `caps.length` pages gives every page 2 or more.
 */
function spread(n, caps) {
    const P = caps.length;
    if (n < 2 * P || caps.some((c) => c < 2)) return null;
    const out = [];
    let left = n;
    for (let k = 0; k < P; k++) {
        const after = caps.slice(k + 1);
        const most = Math.min(caps[k], left - 2 * after.length);
        const least = Math.max(2, left - after.reduce((a, b) => a + b, 0));
        if (most < least) return null;
        out.push(most);
        left -= most;
    }
    return left === 0 ? out : null;
}
/** The greedy deal (each page as full as it holds), then `spread` over the same pages when that removes a lone state. */
function dealOf(n, perFirst, perCont) {
    const caps = [];
    for (let left = n; left > 0;) { const c = Math.min(left, caps.length ? perCont : perFirst); caps.push(c); left -= c; }
    if (n > 1 && caps.length > 1 && caps.some((c) => c === 1)) {
        const even = spread(n, caps.map((_, k) => (k ? perCont : perFirst)));
        if (even) return even;
    }
    return caps;
}
/**
 * The fewest pages P whose pages hold n states of height Hs with the Say band on page P only, each page 2 or more; null when none.
 * `lastH`: the last state's own height (a state that alone draws its writing lines).
 */
function exactDealOf(n, Hs, m, mCont, lastH = Hs) {
    const capAt = (k, P) => {
        const room = (k ? mCont.budget : m.budget) - m.strip - (k === P - 1 ? m.say : 0);
        return k === P - 1 && lastH !== Hs ? (room < lastH ? 0 : 1 + Math.floor((room - lastH) / Hs)) : Math.floor(room / Hs);
    };
    for (let P = 1; P <= n; P++) {
        const caps = Array.from({ length: P }, (_, k) => capAt(k, P));
        if (P === 1 && caps[0] >= n) return [n];
        const even = P > 1 ? spread(n, caps) : null;
        if (even) return even;
    }
    return null;
}
const hasLone = (deal, n) => n > 1 && deal.some((c) => c === 1);

/* ======================================================================= the fact Model */
/**
 * THE FACT MODEL (lf-ops facts-roles round 2; critic r1 S1-S3, lead ruling 2026-11-12). On a fact page (factRows) whose
 * provider draws its steps (providers' drawStep: a short text and the grey marks each step adds):
 *  - each state carries the marks of steps 1..k in trace grey under (or, a dot tile, beside) the problem - a new grey mark
 *    every step (PT-MOD-1; ws-empty-band MOD-MARKS) - and its short text, 2 lines at most (PT-MOD-2; MOD-LINES);
 *  - the worked example is never ambiguous: its answer is none of its given numbers (10 − 5 = 5 cannot show which 5 is the
 *    answer; `modelOk`);
 *  - a SECOND worked example follows the first, the same layout with another fact of the same number of steps (lead ruling
 *    2026-11-12, so the page fills with teaching); a third when two would leave the page under FACT_FILL used (judged
 *    with 5 points to spare: the estimate is the role's, the page is measured) and three fit;
 *  - the rows grow to at most FACT_GROW x their content to fill the page, the drawing centred up and down in its state.
 * Any other page (or a fact without drawn steps) keeps the plan below unchanged.
 */
const FACT_DEAL = 16, FACT_GROW = 1.4, FACT_FILL = 0.7;
const drawnSteps = (it) => {
    const w = providerWorkedSteps(it, 6);
    return w.length >= 2 && w.slice(0, -1).every((s) => Array.isArray(s.draw) && s.draw.length) ? w : null;
};
/** A worked example whose answer is one of its given numbers is ambiguous (sub_facts 10 − 5 = 5: b = a − b). */
export function modelOk(it) {
    const a = String(answerOf(it) || '').trim();
    const o = operandsOf((it && it.q) || {});
    return a !== '' && o.length >= 2 && !o.some((v) => String(v) === a);
}
const FACT_MODEL_CSS = `<style data-mq-factmodel>
:is(.ws-page,.ws-sheet) .mq-mbody{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.5mm}
:is(.ws-page,.ws-sheet) .mq-mtile{position:relative}
:is(.ws-page,.ws-sheet) .mq-mtile>span{position:absolute;left:100%;margin-left:2mm}
:is(.ws-page,.ws-sheet) .mq-mtile svg{display:block}
:is(.ws-page,.ws-sheet) .mq-mjots{font-size:var(--ws-text);line-height:1.25;text-align:center;color:#949494}
:is(.ws-page,.ws-sheet) .mq-mgap{display:inline-block;width:2.4em;height:.9em;border-bottom:1pt solid #949494;vertical-align:baseline}
</style>`;
/**
 * MODEL-PAGES (lf-ops-sizes critic r1 F11): the layouts a provider's `modelFit` opens to a full-width step-state Model that would take
 * more than one page - area_model_4by1 M printed 2 states a page on 3 pages, area_model_2by2 / 3by2 L ONE a page on 4. The digits
 * and boxes keep their size; each state's height is its measured one less what the layout gives back:
 *   tight   the step text's band is one line tall when every text is one line (it is always reserved two);
 *   late    also, the lines the LAST step writes on (the template's `lateLines`: an area model's add lines) are drawn from the last
 *           state on - they stood empty in every state before it.
 * The first that takes the fewest pages wins; null when neither saves a page.
 */
function fitLayout(it, steps, H, deal, m, mCont, ctx) {
    const lineMm = m.textPt * 1.3 * (25.4 / 72), charMm = 0.52 * m.textPt * (25.4 / 72);
    // (the last step - "Add the parts: 8,000 + 2,400 + 320 + 1,000 + 300 + 40 = 12,060." - may keep its two lines)
    const wraps = (t) => String(t).length * charMm > 186 - 8 - 9.5;
    const n = steps.length, tightH = H - lineMm, lastTwo = wraps(steps[n - 1]);
    if (steps.slice(0, -1).some(wraps)) return null;
    const lastH = lastTwo ? H : tightH;
    const tries = [{ lastTwo, H: tightH, lastH }];
    const t = stepTemplateOf(it);
    const late = t && typeof t.lateLines === 'function' ? t.lateLines(it.q.cell.payload || {}, ctx) : null;
    if (late && late.mm > 0) tries.push({ lastTwo, H: tightH - late.mm, lastH, late: late.payload });
    let best = null;
    for (const x of tries) {
        const d = exactDealOf(n, x.H, m, mCont, x.lastH);
        if (d && d.length < (best ? best.deal.length : deal.length)) best = Object.assign(x, { deal: d });
    }
    return best;
}
/** A PDF drops some of the grid's gap rules (white cells over an ink ground: sheet-kit.css ROWRULES), so a `modelFit` Model draws them. */
const MODEL_RULES_CSS = '<style data-mq-modelrules>:is(.ws-page,.ws-sheet) .ws-grid.mq-mrules>.ws-cell{outline:var(--ws-cell) solid var(--ws-ink)}</style>';
/** The item's provider declares `modelFit`. */
const modelFitOf = (it) => { const q = (it && it.q) || {}; try { return getProvider(q.categoryId || '', q.skillId || '').modelFit === true; } catch (e) { return false; } };

/** The grey lines and the dot tile the steps 0..k have drawn. */
function drawnUpTo(steps, k) {
    const lines = [];
    let tile = 0;
    steps.slice(0, k + 1).forEach((s) => (s.draw || []).forEach((d) => {
        if (d.jot !== undefined) lines.push(String(d.jot));
        else if (d.more !== undefined) { if (lines.length) lines[lines.length - 1] += `, ${d.more}`; else lines.push(String(d.more)); }
        if (d.tile) tile = d.tile;
    }));
    return { lines, tile };
}

function exampleCells(ex, e, across, textMm, stepsOf, rowsEx, row = false) {
    const cells = [];
    const steps = drawnSteps(ex);
    const texts = stepsOf(ex);
    const ans = answerOf(ex);
    steps.forEach((_, i) => cells.push(planItem(ex, {
        cols: across, level: 3, nolabel: true,
        render: (c, o) => {
            const last = i === steps.length - 1;
            const base = ex.render(Object.assign({}, c, { state: 'blank' }), Object.assign({}, o, last && ans ? { shown: ans, ink: 'trace' } : {}));
            // (every state keeps the final state's room: a mark not drawn yet is hidden in place, so the problem
            // stands in the same place in every state, AK-1)
            const d = drawnUpTo(steps, i), fin = drawnUpTo(steps, steps.length - 1);
            const hide = (on) => (on ? '' : ' style="visibility:hidden"');
            // (the tile beside the number it pictures, as on the Guided page: row 2 one digit row down, R3)
            const fd = Number((/--fd:([\d.]+)pt/.exec(base) || [])[1]) || 28;
            const top = countCueRow(ex) === 2 ? `calc(${(fd * 1.15).toFixed(1)}pt + .5mm)` : '.5mm';
            const fact = fin.tile ? `<div class="mq-mtile">${base}<span style="top:${top}${d.tile ? '' : ';visibility:hidden'}">${dotTile(fin.tile)}</span></div>` : base;
            const jots = fin.lines.length ? `<div class="mq-mjots ws-trace" data-ws-ink="trace">${fin.lines.map((l, li) => `<div${hide(li < d.lines.length)}>${esc(li < d.lines.length ? d.lines[li] : l).replace(/__/g, '<span class="mq-mgap" aria-label="gap"></span>')}</div>`).join('')}</div>` : '';
            return (e === 0 && i === 0 ? FACT_MODEL_CSS : '')
                + `<div class="mq-steptop" style="height:${textMm.toFixed(1)}mm"><div class="mq-steptext"><em>${i + 1}</em><span>${esc(texts[i])}</span></div></div>`
                + `<div class="mq-mbody" style="height:calc(100% - ${textMm.toFixed(1)}mm)${row === 'beside' ? ';flex-direction:row;gap:8mm;box-sizing:border-box;padding-top:5mm' : row ? ';box-sizing:border-box;padding-top:7mm;gap:5.5mm' : ''}">${fact}${jots}</div>`;
        },
    })));
    // (a short last row of an example is filled with empty places, so the next example starts its own row)
    for (let p = steps.length; p < rowsEx * across; p++) cells.push({ render: () => '', drawsAnswer: true, nolabel: true, cls: 'mq-stepcell', skill: ex.skill });
    return cells;
}

function factModel(input, ctx, frame, m) {
    // (ROW-STRETCH CAP stage 2: hMinAt is the measure + 2 mm, and the measure holds a number tab's keep-out a Model state does not
    // draw (CL-14), so a state draws about hMinAt - 2 - koMm; its row is capped on that, layout.rowCapMm)
    const drawnOff = 2 + koMm(ctx.size);
    const pool = poolItems(input, 'main');
    const cand = pool.filter((it) => drawnSteps(it) && modelOk(it));
    if (!cand.length) return null;
    const ex1 = cand[0];
    const n = drawnSteps(ex1).length;
    const sig = (it) => operandsOf(it.q || {}).join(',');
    const seen = new Set([sig(ex1)]);
    const more = [];
    // (the same strategy first - the same short steps with the numbers left out - then any fact of as many steps)
    const kind = (it) => drawnSteps(it).map((s) => String(s.short || s.text).replace(/\d+/g, '#')).join('|');
    for (const it of [...cand.filter((x) => kind(x) === kind(ex1)), ...cand]) {
        if (seen.has(sig(it)) || it.template !== ex1.template || drawnSteps(it).length !== n) continue;
        seen.add(sig(it)); more.push(it);
    }
    const charMm = 0.5 * m.textPt * (25.4 / 72), lineMm = m.textPt * 1.25 * (25.4 / 72);
    const linesIn = (t, colW) => Math.max(1, Math.ceil((String(t).length * charMm) / colW));
    const room = m.budget - m.strip - m.say;
    // the widest grid (one row an example where it can) whose state texts are 2 lines at most and whose problems fit
    // (critic r2 S4: an even state count is never laid unevenly - 4 states at 3 a row left 2 empty cells - so it takes 2 a row,
    // 2 + 2, and an example the page cannot hold goes on a continuation page, MOD-GRID)
    for (const across of [n, 4, 3, 2].filter((a, i, arr) => a <= n && arr.indexOf(a) === i && !(n % a && n % 2 === 0))) {
        const all = [ex1, ...more];
        const exs = all.filter((it) => fitsAt([it], across, ctx));
        if (exs[0] !== ex1) continue;
        const colW = 186 / across - 6 - 9.5;
        const stepsOf = (it) => drawnSteps(it).map((s) => s.short || s.text);
        if (exs.some((it) => stepsOf(it).some((t) => linesIn(t, colW * 0.92) > 2))) continue;
        const rowsEx = Math.ceil(n / across);
        const textMm = Math.max(...exs.map((it) => Math.max(...stepsOf(it).map((t) => linesIn(t, colW * 0.92))))) * m.textPt * 1.3 * (25.4 / 72) + 4;
        const jotMm = (it) => { const d = drawnUpTo(drawnSteps(it), n - 1); return d.lines.reduce((a, l) => a + linesIn(l, colW), 0) * lineMm + 3; };
        const natural = (k) => hMinAt(exs.slice(0, k), across, ctx) + textMm + Math.max(...exs.slice(0, k).map(jotMm));
        // two examples (lead ruling), a third when two leave the page under FACT_FILL and three fit
        let k = Math.min(2, exs.length);
        while (k > 1 && k * rowsEx * natural(k) > room) k--;
        // (2 + 2 states, one example a page: the second example on a continuation page; the Say band on the last page only)
        if (k === 1 && rowsEx > 1 && exs.length >= 2 && rowsEx * natural(1) <= room) {
            const mC = bandMetrics(ctx, layoutHeader(frame.header), { cont: true });
            const roomC = mC.budget - m.strip - m.say;
            // (a state half the page wide holds a narrow column fact's jots BESIDE it, so the ink spans the cell, EB-SIDE; a
            // wide equation keeps them under it. The rows fill the page to FACT_FILL; the drawing sits a little low, so the white
            // the later marks need is over it rather than under it - but not so low that the band over the problem reaches 30 %:
            // critic r3 S5, div_facts L 30.4-31.0 %, so 7 mm, not 10, and 5.5 mm, not 1.5, from the problem to its first mark, EB-GAP; the more gap also keeps state 1's
            // band under its last mark below 35 % on the pixels, PT-MOD-3)
            // (critic divarray r2 D6: a ÷ fact with its support drawn - the landscape array - stacks the fact, the array under it and
            // the jots in the state's body under its 5 mm top pad and 1.5 mm gaps, which natural() does not count: at L the 10s band's
            // third jot ran onto the cell rule with 25 % of the page free. Those rows take the pad and gaps into their need.)
            const padOf = (it) => { const pl = it && it.q && it.q.cell && it.q.cell.payload; return pl && (pl.op === '/' || pl.op === '÷') && it.supportsBox && it.supportsBox.plan ? 5 + 2 * 1.5 : 0; };
            // (ROW-STRETCH CAP stage 2, critic lf-engine-rowcap r1 F4: never past what the state draws + its writing room, layout.rowCapMm)
            const need1 = natural(1) + Math.max(...exs.slice(0, 2).map(padOf));
            const H1 = Math.min(Math.min(room, roomC) / rowsEx, Math.max(need1, ((FACT_FILL + 0.03) * m.body - m.strip) / rowsEx), Math.max(need1 - drawnOff, rowCapMm(need1 - drawnOff, exs.slice(0, 2))));
            const pages = exs.slice(0, 2).map((ex, e) => {
                // FACT-MODEL-FILL (lead ruling 2026-11-20, mult_facts Scripted Model L): ONE example a page - its rows fill the page to
                // FACT_FILL, past drawn + room. EB-PAGE wins over EB-STRETCH here (held to the cap, page 1 is ~47 % empty); the grid
                // says so (mq-factmodel-fill) and ws-empty-band exempts exactly these cells from EB-STRETCH, by name.
                const grid = gridPart(exampleCells(ex, e, across, textMm, stepsOf, rowsEx, ex.template === 'fact' ? 'beside' : 'low'), { cols: across, rows: rowsEx, cellH: H1, labels: 'none', cls: 'mq-factmodel-fill' });
                const sections = [{ kind: 'band', label: 'Model:', instr: instructionText('trace-say'), content: grid }];
                // (the Say band closes the last page and reads the example on it)
                if (e === 1) sections.push({ kind: 'say', frame: oralFrameOf(ex, { fill: true }) });
                return { sections };
            });
            return assemble(ROLE_ID, input, frame, pages, {
                nothingToAnswer: true, scaffoldLevel: 3,
                meta: { items: 2, scoreOutOf: 0, states: 2 * n, cols: across, examples: 2, fits: [{ cols: across, rows: rowsEx, line: `Fits: 2 worked examples of ${n} states, 2 pages.` }] },
            });
        }
        if (k === 2 && exs.length >= 3 && 3 * rowsEx * natural(3) <= room
            && (m.strip + m.say + Math.min(room, 2 * rowsEx * natural(2) * FACT_GROW)) / m.body < FACT_FILL + 0.05) k = 3;
        const R = k * rowsEx;
        const H0 = natural(k);
        if (R * H0 > room) continue;
        // (ROW-STRETCH CAP stage 2: never past what the states draw + their writing room, layout.rowCapMm)
        const H = Math.min(room / R, H0 * FACT_GROW, Math.max(H0 - drawnOff, rowCapMm(H0 - drawnOff, exs.slice(0, k))));
        const used = exs.slice(0, k);
        const cells = [];
        used.forEach((ex, e) => cells.push(...exampleCells(ex, e, across, textMm, stepsOf, rowsEx)));
        const grid = gridPart(cells, { cols: across, rows: R, cellH: H, labels: 'none' });
        const sections = [{ kind: 'band', label: 'Model:', instr: instructionText('trace-say'), content: grid }, { kind: 'say', frame: oralFrameOf(ex1, { fill: true }) }];
        return assemble(ROLE_ID, input, frame, [{ sections }], {
            nothingToAnswer: true, scaffoldLevel: 3,
            meta: { items: k, scoreOutOf: 0, states: k * n, cols: across, examples: k, fits: [{ cols: across, rows: R, line: `Fits: ${k} worked examples of ${n} states, 1 page.` }] },
        });
    }
    return null;
}

/** The second examples a line Model can take, best first: another sign than the first, all its steps, never the "=" when another is there. */
function secondLine(it, rest) {
    const n = stepsFor(it).length, a = answerOf(it);
    const ok = rest.filter((x) => x && stepsFor(x).length === n && providerWorkedSteps(x, 6).length === n && answerOf(x) !== '=');
    // (whole numbers and decimals ticked: the second example is of the other kind)
    const dec = (x) => !!(x.q && x.q.pv && Number(x.q.pv.dp) > 0);
    const score = (x) => (dec(x) !== dec(it) ? 2 : 0) + (answerOf(x) !== a ? 1 : 0);
    return ok.map((x, i) => [score(x), i, x]).sort((p, r) => r[0] - p[0] || p[1] - r[1]).map((x) => x[2]);
}

/** PAGE_TYPES 2.2: the page IS the steps; a skill that supplies none cannot be modelled yet. */
export function supports(items) {
    if (!items.length) return 'no items were generated';
    return stepsFor(items[0]).length ? null
        : 'This skill has no worked steps yet (strings.steps / workedSteps), so it has no Scripted Model page.';
}

export function plan(input = {}) {
    const ctx = ctxOf(input);
    const it = poolItems(input, 'main')[0];
    const frame = frameOf({ skills: input.skills || [], input, tabId: 'Model', score: 0 });
    if (!it) return assemble(ROLE_ID, input, frame, [{ sections: [] }], { nothingToAnswer: true });
    const m = bandMetrics(ctx, layoutHeader(frame.header));
    if (factRows(input)) { const fm = factModel(input, ctx, frame, m); if (fm) return fm; }
    const mCont = bandMetrics(ctx, layoutHeader(frame.header), { cont: true });
    let steps = stepsFor(it);
    let marks = marksFor(it, steps);
    // (a 1 picture, 3 words state is drawn full width, its picture beside its bank, the step text over it: beside a half-width
    // state the one-line step text left its cell 70-79 % empty - lf-vocab r5, ws-empty-band EB-BAND)
    const cols = it.template !== 'vocab-pick3' && fitsAt([it], 2, ctx) ? 2 : 1;
    const textH2 = 2 * (m.pitch + 1.5) + 6, textH1 = (m.pitch + 1.5) + 6;
    // A state too wide for the half-width state column (a word problem, a wide picture) takes the
    // full width, with its step text over it in the same row (PT-MOD-2 cannot hold it beside).
    const h1 = hMinAt([it], 1, ctx);
    // (MEASURED STATES: a full-width state's measure holds its step text - prepare/measuredStates; else the two-line estimate)
    const textOn = it.statesMeasured ? 0 : textH2;
    // (and the pages are dealt at the height the row is laid out at: the measure less what the ROW-STRETCH CAP below takes off -
    // dealt at the measure, a count row that fits one page at its capped 50 mm took two, or merged its steps)
    // (a stepState state - stepStatesFor, lf-ops sizes r2 - is laid out at its measure less hMinAt's 2 mm only: with the tab
    // keep-out taken off too, the area model's L states ran 1.3 mm past their cells, ws-cell-checks OVERFLOW)
    // (a template whose measured state holds NO top label keep-out - its tab keep-out is a LEFT inset, drawn on the state too -
    // says so with `stateKeepOutMm(payload)` = 0: taking koMm off its measure laid the row 3 / 4 mm under the state it draws, and
    // in print the grid row grew to the state and covered the Model frame's foot (lf-algebra mixed_numbers_intro, RR-BOX / EB-CLIP))
    const tKo = stepTemplateOf(it);
    const koOwn = tKo && typeof tKo.stateKeepOutMm === 'function' ? tKo.stateKeepOutMm(cellPayloadOf(it), ctx) : null;
    const koState = koOwn !== null && koOwn !== undefined && Number.isFinite(Number(koOwn)) ? Math.max(0, Number(koOwn)) : koMm(ctx.size);
    const offMm = koOwn === null && stepStatesFor(it, steps) ? 1 : 2 + koState;
    const laidH = (h) => (it.statesMeasured && cols === 1 ? Math.min(h, rowCapMm(h - offMm, [it])) : h);
    let H = cols === 2 ? Math.max(hMinAt([it], 2, ctx), textH2) : laidH(h1 + textOn);
    let laid = !!it.statesMeasured && cols === 1;   // (H is already the laid-out height: the cap below is not taken twice)
    // (a sentence story prints its story once over the frames: its lines come off the first page's room)
    const story = isSentenceStory(it) && Array.isArray(it.storyLines) ? it.storyLines : null;
    const storyMm = story ? story.length * (m.pitch + 1.6) + 5 : 0;
    const room1 = m.budget - m.strip - m.say - storyMm;
    const roomC = mCont.budget - m.strip - m.say - storyMm;
    // Every skill: the pages as they always were (a page holds what fits with the Say band's room kept), the states dealt so no
    // page holds a lone state where the same pages allow it ([3, 1] -> [2, 2], [3, 3, 1] -> [3, 2, 2]; critic r2 D8, r4 D12).
    let deal = dealOf(steps.length, Math.max(1, Math.floor(room1 / H)), Math.max(1, Math.floor(roomC / H)));
    let tightTop = false;
    // (MODEL-PAGES: a full-width step-state Model of more than one page takes a layout that saves a page)
    const canFit = !marks && !story && modelFitOf(it) && !!stepStatesFor(it, steps);
    let late = null, lastH = 0, lastTwo = false;
    if (canFit && cols === 1 && it.statesMeasured && deal.length > 1) {
        const f = fitLayout(it, steps, H, deal, m, mCont, ctx);
        if (f) { H = f.H; deal = f.deal; tightTop = true; lastTwo = f.lastTwo; late = f.late || null; lastH = f.lastH !== f.H ? f.lastH : 0; }
    }
    // (`stateDropMm`, a footprint's opt-in - common-lists: a state before the last leaves the answer row out, so its row is that much
    // lower, and the whole Model is one page; each row as tall as its own drawing)
    const drop = it.footprint && it.footprint.stateDropMm ? Number(it.footprint.stateDropMm[ctx.size]) || 0 : 0;
    // (every step one line: its band is one line tall)
    if (drop && cols === 1 && deal.length > 1 && steps.every((t) => t.length <= 48)) { tightTop = true; H -= textH2 - (m.textPt * 1.3 * (25.4 / 72) + 4); }
    if (drop && cols === 1 && deal.length > 1 && (steps.length - 1) * (H - drop) + H <= room1) {
        H -= drop;
        const more = Math.min(8, (room1 - drop - steps.length * H) / steps.length);   // (the page's spare height, shared out)
        H += Math.max(0, more); lastH = H + drop; deal = [steps.length]; laid = true;
    }
    if (marks && cols === 1) {
        // A COUNT ROW (marks non-null: the count-row template with the provider's traced steps) re-plans. Its candidates:
        //  - the step text on one line (critic r1 D5: every step <= 48 characters is one line across the full-width state);
        //  - steps 2 and 3 as one state, when both are the same parallel action "a + n = b. Write b." (critic r2 D8 / r3 D10:
        //    a rule-finding step never merges; every other skill keeps one action per state, PEDAGOGY P-1);
        //  - the pages measured exactly: the Say band stands on the LAST page only, so a page before it holds what fits without it.
        // The chosen plan has no lone state when any candidate has none, then the fewest pages, then the unmerged steps, then the
        // two-line text (the base layout). So the D5 / D8 one-page models are unchanged, and a model that cannot be one page
        // pairs its states (2 + 2) instead of leaving one alone (D12: 1 + 2 + 1 on A4, 1 + 1 + 1 + 1 on Letter).
        const STATE_SLACK_MM = 2.5;
        const parallel = (t) => /^[\d,]+ [+\u2212-] [\d,]+ = [\d,]+\. Write [\d,]+\.$/.test(String(t).trim());
        const variants = [{ steps, marks, merged: 0 }];
        if (steps.length >= 4 && parallel(steps[1]) && parallel(steps[2])) {
            variants.push({ steps: [steps[0], `${steps[1]} ${steps[2]}`, ...steps.slice(3)], marks: [marks[0], marks[2], ...marks.slice(3)], merged: 1 });
        }
        // (MEASURED STATES: the measure holds each state's own text - one candidate; a merged step's text may wrap to two lines)
        const texts = it.statesMeasured ? [{ tH: 0, one: 0, measured: true }] : [{ tH: textH2, one: 0 }];
        if (!it.statesMeasured && steps.every((t) => t.length <= 48)) texts.push({ tH: textH1, one: 1 });
        // (critic cbt r3 m3, P-1: at L the 4 one-line states missed one page by 3 mm, so the plan MERGED steps 2 and 3 - 3 states at L
        // against 4 at M. The step band is drawn two lines tall (.mq-steptop) even for one-line text; drawn ONE line tall - its
        // text's line plus the 4 mm the band keeps - the four states fit. Ranked after the one-line plan, so a size whose states
        // already fit keeps its page; chosen before a merge. ws-cell-checks SM-STATE-PARITY.)
        const oneTopMm = m.textPt * 1.3 * (25.4 / 72) + 4;
        if (!it.statesMeasured && steps.every((t) => t.length <= 48)) texts.push({ tH: oneTopMm, one: 2, tight: true });
        const exactDeal = (n, Hs) => exactDealOf(n, Hs, m, mCont);   // (null: no lone-free deal, the greedy deal (dealOf) stands)
        const better = (a, b) => { for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return a[k] < b[k]; return false; };
        let best = null;
        for (const v of variants) for (const t of texts) {
            // (critic cbt r2 E3: a drawn count-row state stands ~2 mm taller than h1 + its text - at L the fourth state ran into the
            // Say band, L-OVERLAP SECTION - so each state is planned with STATE_SLACK_MM more)
            // (MEASURED STATES: the measure is the drawn state, laid at the height the row is drawn - no slack estimate)
            const Hs = t.measured ? laidH(h1) + (v.merged && !v.steps.every((x) => x.length <= 48) && steps.every((x) => x.length <= 48) ? textH2 - textH1 : 0) : h1 + t.tH + STATE_SLACK_MM;
            for (const d of [dealOf(v.steps.length, Math.max(1, Math.floor(room1 / Hs)), Math.max(1, Math.floor(roomC / Hs))), exactDeal(v.steps.length, Hs)]) {
                if (!d) continue;
                // the merged text is long: two lines (textH2) even when the unmerged steps are one line each
                if (v.merged && t.one && !v.steps.every((x) => x.length <= 48)) continue;
                const score = [hasLone(d, v.steps.length) ? 1 : 0, d.length, v.merged, t.one];
                if (!best || better(score, best.score)) best = { score, v, t, d, Hs };
            }
        }
        if (best) { steps = best.v.steps; marks = best.v.marks; H = best.Hs; deal = best.d; tightTop = !!best.t.tight; }
    }
    // (opt-in, a template that declares `stateKeepOutMm` - lf-algebra mixed_numbers_intro r3: the greedy deal kept the Say band's room
    // on EVERY page, so page 1 held one state of four (1 + 2 + 1, ws-print-lint LONE at L) while it had room for two. The Say band
    // stands on the last page only: with it there, the fewest pages that hold every state with none alone. Other templates: as before.)
    if (koOwn !== null && koOwn !== undefined && !marks && cols === 1 && hasLone(deal, steps.length)) {
        const capAt = (k, P) => Math.max(1, Math.floor(((k ? mCont.budget : m.budget) - m.strip - (k === P - 1 ? m.say : 0) - (k ? 0 : storyMm)) / H));
        for (let P = 1; P <= steps.length; P++) {
            const caps = Array.from({ length: P }, (_, k) => capAt(k, P));
            if (P === 1) { if (caps[0] >= steps.length) { deal = [steps.length]; break; } continue; }
            const even = spread(steps.length, caps);
            if (even) { if (even.length <= deal.length) deal = even; break; }
        }
    }
    // A FACT page (factRows; lf-ops facts-roles task, RUBRIC H13): the short fact beside its step text left 35 % of the state
    // cell and 48-72 % of the text cell empty. Its states stand side by side instead, one column a state, each with its
    // step text over it at one height (the facts level), so the row is as tall as one fact and the longest step's text.
    let across = 0, textMm = 0, lastTextMm = 0;
    // (a fact too wide for one column a state - div_facts' "42 ÷ 7 = ___" at L - takes two a row: 2 + 2)
    // A TALL state beside its step text (lf-roles, RUBRIC H13; ws-empty-band EB-BAND / EB-SIDE on the text cell): a function
    // table 74 mm tall beside a one-line step left 60-80 % of the text cell empty, and two states a page left half of page 1
    // empty. When the beside layout's text cell would be 30 % or more empty AND it needs more than one page, the states stand
    // side by side like a fact page's (each with its step text over it), if that grid fits one page; every other model -
    // every one-page model of a passed skill among them - keeps its layout.
    // (a count row re-plans itself above; a function table's traced marks draw in any layout)
    const rowMarks = !!marks && it.q && it.q.cell && it.q.cell.template === 'count-row';
    // (`statesAcross`, a footprint's opt-in: the same grid on a page the beside layout fits too - a three-factor chain's one-line step
    // left its text cell 55-76 % empty, multiply_three_numbers M, ws-empty-band EB-BAND)
    const tallBeside = !factRows(input) && !rowMarks && !story && cols === 2 && steps.length >= 2 && steps.length <= 5
        && ((hMinAt([it], 2, ctx) * 0.7 >= textH2 && deal.length > 1) || !!(it.footprint && it.footprint.statesAcross));
    // (`own`: the last `own` states stand in a row of their own at full width, their step text one line)
    const acrossOk = (a, em = 0.5, texts = steps, own = 0) => {
        if (!tallBeside) return true;
        const colW = 186 / a - 6 - 9.5;
        const charMm = em * m.textPt * (25.4 / 72);
        const lines = Math.max(...texts.map((t) => Math.max(1, Math.ceil((String(t).length * charMm) / colW))));
        const h = hMinAt([it], a, ctx) + 4, lineMm = m.textPt * 1.3 * (25.4 / 72);
        return lines <= 2 && (own ? Math.floor(steps.length / a) * (h + lines * lineMm) + h + lineMm : Math.ceil(steps.length / a) * (h + lines * lineMm)) <= room1;
    };
    // (FIVE states - a provider's five worked steps, function_table_easy since its PT-MOD-1 marks: 3 + 2, a row of three over a
    // row of two, never a 2 x 3 grid with an empty state cell, MOD-GRID; lf-roles r8)
    // (MODEL-PAGES: five column states that took 3 + 2 on two pages stand two across, 2 + 2 + the product state full width, with
    // the provider's short step texts; four that took 2 + 2 because their long texts wrap to three lines stand 2 x 2 with them)
    const briefs = providerWorkedSteps(it, 6).map((s) => s.short || s.text);
    const briefAcross = canFit && tallBeside && (steps.length === 5 || steps.length === 4) && briefs.length === steps.length && fitsAt([it], 2, ctx) && acrossOk(2, 0.5, briefs, steps.length % 2);
    const longAcross = (factRows(input) || tallBeside) && !rowMarks && !story && steps.length >= 2 && steps.length <= 4
        ? [steps.length, 2].find((a) => steps.length % a === 0 && fitsAt([it], a, ctx) && acrossOk(a)) || 0
        : tallBeside && steps.length === 5 && fitsAt([it], 3, ctx) && acrossOk(3, 0.6)
            // (the state draws the SAME at three columns as at two - a word bank that wraps narrower changes the drawing from
            // state to state: identify L, lf-roles r8)
            && hMinAt([it], 3, ctx) <= hMinAt([it], 2, ctx) * 1.02 ? 3 : 0;
    const twoAcross = !longAcross && briefAcross, acrossAt = longAcross || (twoAcross ? 2 : 0);
    if (acrossAt) {
        if (acrossAt === 2 && twoAcross) steps = briefs;
        across = acrossAt;
        const colW = 186 / across - 6 - 9.5;
        const charMm = 0.5 * m.textPt * (25.4 / 72);
        const lines = Math.max(...steps.map((t) => Math.max(1, Math.ceil((String(t).length * charMm) / colW))));
        textMm = lines * m.textPt * 1.3 * (25.4 / 72) + 4;
        H = hMinAt([it], across, ctx) + textMm;
        if (across === 2 && twoAcross && steps.length % 2) lastTextMm = m.textPt * 1.3 * (25.4 / 72) + 4;
        deal = [steps.length];
        laid = false;
    }
    const acrossRows = across ? Math.ceil(steps.length / across) : 0;
    // ROW-STRETCH CAP (stage 2, critic lf-engine-rowcap r1 F4, layout.rowCapMm): a state row is held to what it draws + its writing
    // room - hMinAt is the measure + 2 mm and the measure holds a tab keep-out a Model state does not draw (CL-14)
    // (a MEASURED beside state - measuredStates draws every state for the host - is drawn at its measure: only hMinAt's 2 mm come off,
    // not the tab keep-out; taken off too, the word-work state's ink ran 0.8 mm past its rule at L and covered the frame's foot in print)
    // (a compare state one across draws its step, its count row and the boxed digits: planned at that height, or the winner's
    // underline met the rule under it at L)
    const lineState = cols === 1 && !!(it.footprint && it.footprint.inkHMm);
    // (one-line step texts take a one-line band over the state, not two: the drawing stood 30 % of the cell under its words; critic r5 D10)
    if (lineState && steps.every((t) => t.length <= 48)) tightTop = true;
    if (lineState) H = Math.max(tightTop ? 0 : H, it.footprint.inkHMm + 33.5 - (tightTop ? m.textPt * 1.3 * (25.4 / 72) : 0));
    // (a one-column stepState state - stepStatesFor, lf-ops sizes r2 - is drawn at its measure too: the area model's L states ran
    // 1.3 mm past their cells with the keep-out taken off)
    if (!laid && !lineState) { const off = (it.statesMeasured && !across && cols !== 2 && stepStatesFor(it, steps)) || (twoAcross && steps.length === 4) ? 1 : 2 + ((it.statesMeasured && cols === 2 && !across) || (it.footprint && it.footprint.noTabRoom) ? 0 : koMm(ctx.size)); H = Math.min(H, Math.max(cols === 2 && !across ? textH2 : 0, rowCapMm(H - off, [it]))); }
    const ans = answerOf(it);
    // the sentence story: the step that first writes each place (the provider's worked-step marks)
    const writtenAt = new Map();
    if (story) providerWorkedSteps(it, 6).forEach((st, g) => (st.marks || []).forEach((mk) => { if (mk && mk.slot && !writtenAt.has(mk.slot)) writtenAt.set(mk.slot, g); }));
    const stepText = (i) => stepTextHtml(steps, i);
    // (a template that draws its step states: state i's payload and, on the step that writes it, the traced answer)
    const stT = !marks && !story ? statesOf(it) : null;
    const stWs = stT ? providerWorkedSteps(it, 6) : [];
    const stAt = (i) => (stT && stWs.length === steps.length ? stT.statePayload(it.q.cell.payload || {}, stWs, i) : null);
    // (a stepState template's state i - stepStatesFor: the provider's marks of steps 1..i; MODEL-STATE-MARKS)
    const ssW = !marks && !story && !stT ? stepStatesFor(it, steps) : null;
    const smState = (x) => Object.assign(x, { cls: [x.cls || '', 'mq-smstate'].filter(Boolean).join(' ') });
    // (lead ruling 2026-11-14, cbt r3: a state cell is the teacher's worked model, blank by design - `mq-smstate` marks it, so the
    // key lint's AK-2 skips its slots and judges every other key slot)
    // (the item's own drawing: prepare's measuring render stacks every state - MEASURED STATES)
    const itRender = it.stateRender || it.render;
    const stateItem = (i) => smState(planItem(it, {
        cols: across || cols, level: 3, nolabel: true,
        render: (c, o) => (canFit && i === 0 ? MODEL_RULES_CSS : '') + (across ? `<div class="mq-steptop" style="height:${(i === steps.length - 1 && lastTextMm ? lastTextMm : textMm).toFixed(1)}mm">${stepText(i)}</div>` : cols === 1 ? `<div class="mq-steptop"${tightTop && !(lastTwo && i === steps.length - 1) ? ' style="height:calc(1.3em + 4mm)"' : ''}>${stepText(i)}</div>` : '')
            + (story ? sentenceFrameAt(itRender(Object.assign({}, c, { state: 'answered' }), o), writtenAt, i) : itRender(stateCtx(Object.assign({}, c, { state: 'blank' }), ssW, i), Object.assign({}, o, it.template === 'vocab-pick3' && cols === 1 ? { payload: Object.assign({}, o && o.payload, { wideState: true }) } : {},
                marks ? (Object.keys(marks[i]).length ? { payload: Object.assign({}, o && o.payload, { traceSlots: marks[i], traceNew: marks[i].__new || [] }) } : {})
                    : stAt(i) ? Object.assign({ payload: Object.assign({}, o && o.payload, stAt(i).payload) }, stAt(i).answer && ans ? { shown: ans, ink: 'trace' } : {})
                        : i === steps.length - 1 && ans && !ssW ? { shown: ans, ink: 'trace' } : {},
                late && i < steps.length - 1 ? { payload: Object.assign({}, o && o.payload, late) } : {}))),
    }));
    const textItem = (i) => ({
        render: () => stepText(i),
        drawsAnswer: true, nolabel: true, cls: 'mq-stepcell', skill: it.skill,
    });
    const pages = [];
    let i = 0;
    const caps = deal;
    while (i < steps.length) {
        const cap = caps[pages.length];
        const take = steps.slice(i, i + cap).map((_, k) => i + k);
        const cells = [];
        // (`statesRow`, a footprint's opt-in: one full-width cell a state, the step's text and then its drawing, no rule between them -
        // a two-line missing-factor sentence beside a cell of its own for one text line left that cell 70 % empty, EB-BAND)
        const statesRow = cols === 2 && !across && !!(it.footprint && it.footprint.statesRow);
        for (const k of take) {
            const st = stateItem(k);
            if (statesRow) { const draw = st.render; st.render = (c, o) => `<div style="display:grid;grid-template-columns:76mm minmax(0,1fr);align-items:center;justify-items:start"><div>${stepText(k)}</div><div>${draw(c, o)}</div></div>`; }
            cells.push(st);
            if (cols === 2 && !across && !statesRow) cells.push(textItem(k));
        }
        const split = across && take.length % across !== 0;
        // NO-LONE-STATE (lead ruling 2026-11-20): a page before the last that holds FEWER states than fit it, because the deal split the
        // states evenly so no page holds a lone one (critic r2 D8: 4 states, 3 fit -> 2 + 2), says so on its grid; ws-empty-band
        // exempts exactly that page shape from EB-PAGE, by name
        const fitsHere = Math.max(1, Math.floor((pages.length ? roomC : room1) / H));
        const evenTwo = caps.length === 2 && caps[0] === 2 && caps[1] === 2;   // (the honest 2 + 2 split: four states, two a page)
        const noLone = !across && i + take.length < steps.length && (take.length < fitsHere || evenTwo) && steps.length - i - take.length >= 2 ? 'mq-model-nolone' : '';
        const grid = split ? null : across ? gridPart(cells, { cols: across, rows: acrossRows, cellH: H, labels: 'none' }) : gridPart(cells, { cols: statesRow ? 1 : cols, rows: take.length, cellH: H, labels: 'none', cls: noLone });
        // (the last state alone draws its writing lines: its row is taller, each other row its own drawing's height)
        if (lastH && grid && i + take.length >= steps.length) {
            grid.height = `${Math.round(((take.length - 1) * H + lastH) * 100) / 100}mm`;
            grid.rowsTpl = take.map((k) => `${Math.round((k === steps.length - 1 ? lastH : H) * 10) / 10}fr`).join(' ');
        }
        // (3 + 2: the full rows in `across` columns, the rest in a grid of their own count, same row height)
        const grids = split ? [gridPart(cells.slice(0, across * Math.floor(take.length / across)), { cols: across, rows: Math.floor(take.length / across), cellH: H, labels: 'none' }),
            gridPart(cells.slice(across * Math.floor(take.length / across)), { cols: take.length % across, rows: 1, cellH: lastTextMm ? H - textMm + lastTextMm : H, labels: 'none' })] : null;
        if (canFit) (grids || [grid]).forEach((g) => { g.cls = `${g.cls} mq-mrules`; });
        const storyHtml = story ? `<div class="mq-wwstory mq-modelstory" style="padding:1.5mm 4mm 2mm;font-size:${m.textPt + 2}pt;line-height:1.3;">${story.map((l) => `<div>${esc(l)}</div>`).join('')}</div>` : '';
        const sections = [{ kind: 'band', label: 'Model:', instr: instructionText('trace-say'), ...(story ? { contents: [{ kind: 'html', html: storyHtml }, grid] } : grids ? { contents: grids } : { content: grid }) }];
        i += take.length;
        if (i >= steps.length) sections.push({ kind: 'say', frame: oralFrameOf(it, { fill: true }) });
        pages.push({ sections });
    }
    // (the page fills with teaching, lead ruling 2026-11-12: a second worked example under the first, on a page that holds both)
    const seconds = isLine(it) && !input.lineSecond && pages.length === 1 ? secondLine(it, poolItems(input, 'main').slice(1)) : [];
    for (const x of seconds) {
        // (its own plan gives its height: a pair of long numbers takes taller, full-width states)
        const two = plan(Object.assign({}, input, { lineSecond: true, items: [x] }));
        const hOf = (n, h) => m.strip + m.say + n * h;
        if (two.pages && two.pages.length === 1 && hOf(steps.length, H) + hOf(two.meta.states, two.meta.stateMm) + 4 <= m.budget) { pages[0].sections.push(...two.pages[0].sections); break; }
    }
    return assemble(ROLE_ID, input, frame, pages, {
        nothingToAnswer: true, scaffoldLevel: 3,
        meta: { items: 1, scoreOutOf: 0, states: steps.length, stateMm: H, cols,  fits: [{ cols: 2, rows: steps.length, line: `Fits: ${steps.length} states, ${pages.length} page${pages.length > 1 ? 's' : ''}.` }] },
    });
}

export default { ROLE_ID, sources, measureCols, counts, supports, prepare, plan };

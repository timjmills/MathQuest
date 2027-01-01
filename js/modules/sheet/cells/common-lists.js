// js/modules/sheet/cells/common-lists.js
// The `common-lists` template (number_theory:common_lists and its presets; card design/cards/common-lists, signed 2027-01-01):
// two labelled lists, one under the other, then the numbers in both.
//
//   Factors of 12      [ 1 | 2 | 3 | 4 | 6 | 12 ]
//   Factors of 18      [ 1 | 2 | 3 | 6 | 9 | 18 ]
//   Common factors     [   |   |   |   ]
//
// Each row is its label on a line above ONE strip of boxes with dividers (SL-12). The three strips start at the same left edge and
// share one column pitch, which belongs to the SIZE of the page (the size's longest list, `cols`), never to the item, so a box never
// hints at its number. The boxes are structural: their count is printed at every support level; the numbers in the two lists are the
// support that fades (given / started / empty).
//
// The answer strip is the ONE graded area (slots b0, b1 ...), its boxes drawn heavier. The list boxes (slots l0-3, l1-5) are working:
// `data-ws-graded="0"`, typed on screen but never marked. On paper the pupil circles the common numbers in the lists; the key draws
// those circles. On screen the answer is right in any order (data-mq-set, screen-cell.js wireCellSlots).
//
// payload: { task: 'factors' | 'multiples', rows: [{n, list, shown: [index, ...]}, {n, list, shown}], common: [...],
//            lists: 'given' | 'started' | 'empty', cols, widest, part }
// `part`: 'lists' (the two lists alone) or 'answer' (the answer strip alone) - a page that prints the lists once over two answers
// (Reason It), or the answer strip again under a finished item (Error analysis).
//
// Step marks (stepState): `l0` / `l1` (write that list), `ring` ("1 2": circle these in both lists), `look` (a box of each list the
// step looks at, underlined), `answer` ("1, 2, 3, 6").
//
// Pure module (SCC-01).

import { register } from '../registry.js';
import { esc } from '../cell.js';
import { L, P, B, D, INK, GREY, n2, root, sizeOf, textPt, S, isTwin, inkOf, shownParts, KEY_FEATURES } from './k2kit.js';
import { stepMarks } from '../steps.js';

export const COMMON_LISTS_TEMPLATE = 'common-lists';
/** The widest strip: a full-width cell (186 mm) less 8 mm a side, so the top label starts clear of the number tab (6.2 mm at L). */
const LIVE_MM = 170;
const DIGIT_PT = { S: 20, M: 20, L: 24 };
const RADIUS = { S: 1.25, M: 1.25, L: 1.5 };
const ROW_GAP = { S: 2.4, M: 2.4, L: 4 };
const LABEL_GAP = { S: 0.5, M: 0.5, L: 0.8 };
/** Most boxes on one line of the screen twin when the size's numbers have three digits: two lines of five. */
const TWIN_LINE = 5;

const nums = (v) => (Array.isArray(v) ? v.map(Number) : []);
const colsOf = (p) => Math.max(1, Number(p.cols) || 10);
const sizeDigits = (p) => String(Number(p.widest) || 99).length;
const noun = (p) => (p.task === 'multiples' ? 'multiples' : 'factors');
const Noun = (p) => (p.task === 'multiples' ? 'Multiples' : 'Factors');
/** The column pitch (mm) in `live` mm of line. */
const pitchOf = (p, live = LIVE_MM) => live / colsOf(p);
/** The digit (pt): one a size of page. Three digits at L take 22 pt, so "100" keeps 1.5 mm each side in its 17 mm box. */
const ptOf = (p, ctx) => (sizeOf(ctx) === 'L' && !isTwin(ctx) && sizeDigits(p) > 2 ? 22 : DIGIT_PT[sizeOf(ctx)] || DIGIT_PT.L);
const boxH = (ctx) => S(ctx).writeMm + 2;
const longest = (p) => Math.max((p.common || []).length, ...(p.rows || []).map((r) => (r.list || []).length));

/** One box of a strip: its value, the ink it takes, and whether the value is circled. */
function boxHtml(ctx, p, { slot = '', value = '', ink = null, ring = null, graded = false, first = false, pitch, label = '', heavy = false, look = null }) {
    const twin = isTwin(ctx);
    const size = sizeOf(ctx);
    const chars = sizeDigits(p);
    const pt = ptOf(p, ctx);
    const colour = ink === 'trace' ? GREY : INK;
    const side = twin ? `width:max(48px, ${n2(chars * 0.56 + 0.42)}em);height:max(48px, 1.3em);` : `width:${n2(pitch)}mm;height:100%;`;
    const style = `box-sizing:border-box;flex:none;position:relative;display:inline-flex;align-items:center;justify-content:center;${side}`
        + `${first ? '' : `border-left:${B(ctx, heavy ? 1 : 0.75)} solid ${INK};`}font-size:${D(ctx, pt)};font-weight:700;line-height:1;color:${colour};${KEY_FEATURES}`;
    if (twin && slot && !graded) {
        // (working: typed, never marked - no data-mq-expect. data-mq-max is the size's widest number, so it tells no box's answer)
        return `<span style="${style}"><input type="text" class="mq-wwork mq-listwork" data-mq-kind="number" data-ws-graded="0" data-mq-max="${chars}" maxlength="${chars}" inputmode="numeric" autocomplete="off" `
            + `spellcheck="false" aria-label="${esc(label)}" style="box-sizing:border-box;width:100%;height:100%;min-width:0;border:0;margin:0;padding:0;background:transparent;text-align:center;`
            + `font:inherit;color:${INK};"></span>`;
    }
    const attrs = slot ? ` data-ws-slot="${slot}" data-ws-shape="box"${graded ? '' : ' data-ws-graded="0"'}${value !== '' && ink ? ` data-ws-ink="${ink}"` : ''}` : '';
    const hook = twin && graded ? ` data-mq-cell="1" data-mq-w="${chars}" data-mq-max="${chars}" data-mq-label="${esc(label)}"` : '';
    const h = boxH(ctx) - 1.5;
    const w = Math.min(pitch - 1.4, Math.max(h, String(value).length * 0.56 * pt * 0.3528 + 3.2));
    const circle = ring && value !== ''
        ? `<span class="cl-ring" data-ws-ink="${ring}" aria-hidden="true" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);box-sizing:border-box;width:${n2(w)}mm;height:${n2(h)}mm;`
            + `border:1.5pt solid ${ring === 'trace' ? GREY : INK};border-radius:${n2(h / 2)}mm;"></span>` : '';
    const under = look ? `<span class="cl-look" data-ws-ink="${look}" aria-hidden="true" style="position:absolute;left:22%;right:22%;bottom:0.9mm;border-bottom:1.5pt solid ${look === 'trace' ? GREY : INK};"></span>` : '';
    return `<span class="cl-box"${attrs}${hook} style="${style}">${esc(value)}${circle}${under}</span>`;
}

/** One strip of boxes (SL-12): a rounded outline with dividers; on screen a strip of three-digit numbers takes lines of five. */
function strip(ctx, p, boxes, { heavy = false, join = false, pitch } = {}) {
    const twin = isTwin(ctx);
    const per = twin && sizeDigits(p) > 2 ? TWIN_LINE : boxes.length;
    const lines = [];
    for (let i = 0; i < boxes.length; i += per) lines.push(boxes.slice(i, i + per));
    const r = L(ctx, RADIUS[sizeOf(ctx)] || 1.5);
    const bw = B(ctx, heavy ? 1.5 : 0.75);
    const html = lines.map((ln, k) => `<div class="cl-strip${heavy ? ' cl-answer' : ''}" style="display:inline-flex;flex-wrap:nowrap;box-sizing:${twin ? 'content-box' : 'border-box'};vertical-align:top;border:${bw} solid ${INK};border-radius:${r};background:#fff;`
        + `${twin ? `${k ? 'margin-top:6px;' : ''}` : `height:${n2(boxH(ctx))}mm;`}">${ln.map((b, i) => boxHtml(ctx, p, Object.assign({ first: i === 0, heavy, pitch }, b))).join('')}</div>`);
    return `<div class="cl-strips"${join ? ' data-mq-join=", " data-mq-set="1"' : ''} style="display:flex;flex-direction:column;align-items:flex-start;">${html.join('')}</div>`;
}

const label = (ctx, text) => `<div class="cl-label" style="font-size:${P(ctx, textPt(ctx))};font-weight:700;line-height:${sizeOf(ctx) === 'L' ? 1.1 : 1};text-align:left;margin-bottom:${L(ctx, LABEL_GAP[sizeOf(ctx)] || 0.8)};white-space:nowrap;">${esc(text)}</div>`;

export function commonListsRender(p, ctx) {
    const state = ctx.state || 'blank';
    const keyed = state === 'answered' || state === 'traced';
    const ink = inkOf(ctx);
    const st = ctx.clSteps || null;                       // a step state (stepState): {lists, rings, looks, answer}
    const common = nums(p.common);
    const live = Number(ctx.cellLiveMm) > 0 ? Math.min(LIVE_MM, Number(ctx.cellLiveMm)) : LIVE_MM;
    const pitch = pitchOf(p, live);
    const wrong = state === 'wrong' ? (ctx.wrong || {}) : null;
    const rows = (p.part === 'answer' ? [] : p.rows || []).map((row, r) => {
        const list = nums(row.list);
        const shown = new Set(nums(row.shown));
        const boxes = list.map((v, i) => {
            const printed = shown.has(i);
            const slot = printed ? '' : `l${r}-${i}`;
            let value = printed ? v : '';
            let boxInk = null;
            if (!printed) {
                if (st) { const m = st.lists[r]; if (m) { value = v; boxInk = m; } }
                else if (keyed) { value = v; boxInk = ink; }
                // (error analysis: the two lists are finished; the slip is in the answer row, or in a list the slip names)
                else if (wrong) { const w = wrong.slots && wrong.slots[slot]; value = w !== undefined ? w : v; boxInk = value === '' ? null : 'solid'; }
            }
            const both = common.includes(v);
            const ring = !both ? null : st ? st.rings.get(v) || null : keyed ? ink : null;
            const look = st ? st.looks.get(v) || null : null;
            return { slot, value: String(value), ink: boxInk, ring, look, label: `${noun(p).slice(0, -1)} ${i + 1} of ${list.length} of ${row.n}` };
        });
        return `<div class="cl-row">${label(ctx, `${Noun(p)} of ${row.n}`)}${strip(ctx, p, boxes, { pitch })}</div>`;
    });
    let parts = st ? common.map((v) => (st.answer ? String(v) : '')) : shownParts(ctx, common);
    // (an answer printed to be judged beside another: as many boxes as it has numbers - an empty box would say which is wrong)
    if (p.part === 'answer' && state === 'wrong') parts = parts.filter((v) => v !== '');
    const answerInk = st ? st.answer : ink;
    const answers = parts.map((v, i) => ({ slot: `b${i}`, value: v, ink: v !== '' ? answerInk : null, graded: true, label: `common ${noun(p).slice(0, -1)} ${i + 1} of ${common.length}` }));
    if (p.part !== 'lists') rows.push(`<div class="cl-row">${label(ctx, `Common ${noun(p)}`)}${strip(ctx, p, answers, { heavy: true, join: true, pitch })}</div>`);
    const gap = isTwin(ctx) ? '16px' : `${n2(ROW_GAP[sizeOf(ctx)] || 3)}mm`;
    return root(ctx, 'cl-cell', `<div class="cl-group" style="display:inline-flex;flex-direction:column;align-items:flex-start;gap:${gap};max-width:100%;">${rows.join('')}</div>`, { attrs: ' data-read' });
}

export function commonListsKey(p) {
    const slots = {};
    (p.rows || []).forEach((row, r) => {
        const shown = new Set(nums(row.shown));
        nums(row.list).forEach((v, i) => { if (!shown.has(i)) slots[`l${r}-${i}`] = { value: String(v), graded: false }; });
    });
    nums(p.common).forEach((v, i) => { slots[`b${i}`] = { value: String(v), graded: true }; });
    const display = nums(p.common).join(', ');
    return { value: display, display, slots };
}

function stepState(p, steps, k, ctx) {
    const st = { lists: {}, rings: new Map(), looks: new Map(), answer: null };
    for (const m of stepMarks(steps, k)) {
        if (m.slot === 'l0') st.lists[0] = m.ink;
        else if (m.slot === 'l1') st.lists[1] = m.ink;
        else if (m.slot === 'ring') m.value.split(/[\s,]+/).filter(Boolean).forEach((v) => st.rings.set(Number(v), m.ink));
        else if (m.slot === 'look' && m.ink === 'trace') m.value.split(/[\s,]+/).filter(Boolean).forEach((v) => st.looks.set(Number(v), m.ink));
        else if (m.slot === 'answer') st.answer = m.ink;
    }
    // (an example drawn step by step - a lesson page, a scripted model - leaves the answer row out until the step that writes it: one new
    // thing a step, and three steps fit one page. A problem the pupil goes on with keeps its empty row.)
    const frames = ctx.modelState !== undefined || ctx.step !== undefined || 'modelState' in ctx;
    return commonListsRender(frames && !st.answer ? Object.assign({}, p, { part: 'lists' }) : p, Object.assign({}, ctx, { state: 'blank', clSteps: st }));
}

register(COMMON_LISTS_TEMPLATE, {
    render: commonListsRender,
    answerKey: commonListsKey,
    footprint(p) {
        return { wMm: Math.ceil(longest(p) * pitchOf(p) + 4), hMm: null, measure: true, factLike: false, maxCols: 1, denseRoom: 1, inPlace: true, openerFull: true, abOnce: true, guidedFitMax: true, modelTab: true,
            stateDropMm: { S: 17, M: 17, L: 22 } };
    },
    inputs(p) {
        const out = [];
        (p.rows || []).forEach((row, r) => {
            const shown = new Set(nums(row.shown));
            nums(row.list).forEach((v, i) => { if (!shown.has(i)) out.push({ id: `l${r}-${i}`, kind: 'number', shape: 'box', graded: false, order: out.length, inputmode: 'numeric', scopes: ['full'] }); });
        });
        nums(p.common).forEach((v, i) => out.push({ id: `b${i}`, kind: 'number', shape: 'box', graded: true, order: out.length, inputmode: 'numeric', scopes: ['full', 'answer-only'] }));
        return out;
    },
    layout() { return { card: 'card-wide-visual', checker: 'list', requiresVisual: true }; },
    stepState,
});

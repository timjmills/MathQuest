// js/modules/sheet/cells/area-model.js
// The area model for 1-digit x multi-digit multiplication, template id `area-model`.
//
//          300     40      5        <- the expanded parts of the multiplicand, digit size
//       ┌───────┬───────┬───────┐
//     4 │ [   ] │ [   ] │ [   ] │   <- one partial-product box inside each part (SL-11)
//       └───────┴───────┴───────┘
//       4 × 345 = [      ]           <- the total, on one line that never wraps
//
// The model has a MINIMUM WIDTH: every part column is as wide as its label and its box need,
// and the row never wraps (white-space and flex-wrap off), so a narrow column can no longer
// stack the labels or pile the part boxes 2 + 1 (the critic's collapsed model, H-grade 4). The
// cell is measured (footprint.measure), so the page chooses fewer columns instead of squeezing
// it (PG-20: content never shrinks to fit). No colour: the parts are told apart by their
// dividing lines and labels (INK-1).
//
// The key writes every partial product in its box and the total in its box (AK-1).
//
// Payload: { multiplier, parts: number[], product?, uid? }
//
// Pure module (SCC-01).

import { register } from '../registry.js';
import { geo, root, inkOf, slotValues, box, esc, splitList, HAIR } from './ops-common.js';
import { INK } from '../tokens.js';
import { stepMarks, slotInks, WHOLE_SLOTS } from '../steps.js';

/**
 * The online worksheet's card CSS forces `flex-wrap: wrap !important` on every inline
 * `display:flex` inside a problem card, except elements carrying this class (ui-components.css,
 * "exclude area model grids which must not wrap"). Every flex row of the model carries it, so a
 * 3-part model never wraps its label row or pushes the multiplier above the model on screen
 * (2026-09-25 regrade, worksheet-1280), and the labels stay over their columns.
 */
const NOWRAP = 'area-model-total-row';

const partialsOf = (p) => p.parts.map((v) => Number(p.multiplier) * Number(v));
const productOf = (p) => (p.product !== undefined ? Number(p.product) : partialsOf(p).reduce((s, n) => s + n, 0));
const multiplicandOf = (p) => p.parts.reduce((s, n) => s + Number(n), 0);
// A 4-digit part or factor prints with its thousands comma (3,000; 3,456): lf-ops sizes, area_model_4by1. Numbers under
// 1,000 print as before, so no 2 x 1 / 3 x 1 page moves.
const grp = (n) => (Math.abs(Number(n)) >= 1000 ? Number(n).toLocaleString('en-US') : String(n));
// VA-42 (lf-ops sizes r3 area, critic F8, NUM-COMMA): a WRITTEN number of 4 or more digits - part box, work line, total; key, trace or
// wrong work - carries its comma like the labels, so a page never prints 23088 beside 23,088. The slot's value stays raw digits
// (keys, marking and the screen inputs read that).
const grpWritten = (v) => (/^\d{4,}$/.test(String(v)) ? grp(v) : v);

function keySlots(p) {
    const k = {};
    partialsOf(p).forEach((v, i) => { k[`part-${i}`] = String(v); });
    k.total = String(productOf(p));
    return k;
}

/** Width of a box that holds `n` digits at the digit size (em -> mm), never under Hw x 2. */
const boxMm = (g, n) => Math.max(g.writeMm * 2, (n * 0.62 + 0.7) * g.E);

/* ---------------------------------------------------------------------------------------------
 * r12 (owner 2026-10-16): the EXTENDED model. Two payload fields switch it on; a payload with
 * neither renders exactly as before (the branches above), so saved sheets and share codes keep
 * today's output byte for byte.
 *   rows: number[]     the side's expanded parts (a 2 x 2 or 2 x 3 grid: area_model_mult_hard)
 *   edges: 'blank'     "Numbers around the box: Pupil writes them" - every edge number (the
 *                      top parts AND the side parts) is a box the pupil fills first, then the
 *                      areas, then the total. The key writes them all (AK-1).
 * Slots: top-<c>, side-<r>, part-<r * cols + c> (row-major: a one-row model keeps part-<i>), total.
 * ------------------------------------------------------------------------------------------- */
const isExt = (p) => Array.isArray(p.rows) || p.edges === 'blank';
const rowsOf = (p) => (Array.isArray(p.rows) && p.rows.length ? p.rows.map(Number) : [Number(p.multiplier)]);
const extPartials = (p) => { const R = rowsOf(p), C = p.parts.map(Number); return R.flatMap((r) => C.map((c) => r * c)); };
const extTotal = (p) => (p.product !== undefined ? Number(p.product) : extPartials(p).reduce((s, n) => s + n, 0));
function extKey(p) {
    const k = {};
    const blank = p.edges === 'blank';
    if (blank) p.parts.forEach((v, c) => { k[`top-${c}`] = String(v); });
    if (blank) rowsOf(p).forEach((v, r) => { k[`side-${r}`] = String(v); });
    extPartials(p).forEach((v, i) => { k[`part-${i}`] = String(v); });
    k.total = String(extTotal(p));
    return k;
}
function extGeom(p, g) {
    const R = rowsOf(p), C = p.parts.map(Number);
    const blank = p.edges === 'blank';
    const partials = extPartials(p);
    const bw = boxMm(g, Math.max(...partials.map((v) => String(v).length)));
    // One edge-box width for every edge of the item, so no box tells the length of its part (L-LEAK).
    const ew = boxMm(g, Math.max(...R.concat(C).map((v) => String(v).length)));
    // fix r1: four columns take a 2 mm margin (fewer keep 4: no 2 x 2 / 2 x 3 page moves); labels measured with their comma
    const colMm = Math.max(bw + (C.length >= 4 ? 2 : 4), blank ? ew + 3 : 0, ...C.map((v) => grp(v).length * 0.62 * g.E + 4));
    const sideMm = blank ? ew + 3 : Math.max(...R.map((v) => String(v).length)) * 0.62 * g.E + 5;
    // A grid's rows are shorter (box + 2.5 mm a side): two rows and two work lines still fit a
    // half page at L (r12b: a 2 x 3 grid overflowed its half-page cell on the Test role).
    // (`tight`, a role's request - roles/guided.js GUIDED-PAIR: the white between rows and lines, never the type or the boxes)
    const hMm = g.stripMm + (R.length > 1 ? (p.tight ? 4 : 5) : 8);
    // (`noWork`: a JUDGED copy - Reason It's A and B, lf-ops sizes r2 F5 - shows the parts and the total only; the work lines are
    // the pupil's place to add, and two copies of them ran A over B past the page at L)
    const work = !g.twin && partials.length >= 2 && !p.noWork;
    return { R, C, blank, partials, bw, ew, colMm, sideMm, hMm, work };
}
function extFootprint(p, ctx) {
    const g = geo(ctx);
    const G = extGeom(p, g);
    const labelH = G.blank ? g.stripMm + 1 : g.E * 1.2;
    const four = G.C.length >= 4;
    const workH = G.work ? G.R.length * (four ? 2 : 1) * (g.stripMm + 0.45 * g.E) + 3 : 0;
    const workW = G.work ? (four ? 2 : G.C.length) * G.bw + (four ? 2 : G.C.length) * g.E : 0;
    return {
        wMm: Math.ceil(Math.max(G.C.length * G.colMm, workW) + G.sideMm + 6),
        hMm: Math.ceil(labelH + G.R.length * G.hMm + workH + g.stripMm + 10 + (g.twin ? 0 : 3)),
        measure: true, factLike: false, maxCols: 2,
    };
}
function extInputs(p) {
    const out = [];
    let o = 0;
    if (p.edges === 'blank') {
        p.parts.forEach((_, c) => out.push({ id: `top-${c}`, kind: 'number', shape: 'box', graded: true, order: o++, inputmode: 'numeric', scopes: ['full'] }));
        rowsOf(p).forEach((_, r) => out.push({ id: `side-${r}`, kind: 'number', shape: 'box', graded: true, order: o++, inputmode: 'numeric', scopes: ['full'] }));
    }
    extPartials(p).forEach((_, i) => out.push({ id: `part-${i}`, kind: 'number', shape: 'box', graded: true, order: o++, inputmode: 'numeric', scopes: ['full'] }));
    out.push({ id: 'total', kind: 'number', shape: 'box', graded: true, order: o, inputmode: 'numeric', scopes: ['full', 'answer-only'] });
    return out;
}
// SCREEN-BOX-GAP (lf-ops sizes r3 critic F14): a screen box is at least 48 px high (touch), so its part is at least 60: 6 px of white
// above and below. (The worksheet's 29 px digits made the part 50 px, and the box 1 px from the grid lines read as a double line.)
const ROW_PX = 'min-height:60px;';
function renderExt(p, ctx, wMm) {
    const g = geo(ctx);
    const G = extGeom(p, g);
    const { R, C, blank, partials, bw, ew, colMm, sideMm, hMm } = G;
    const total = extTotal(p);
    const ink = inkOf(ctx);
    const key = extKey(p);
    const order = Object.keys(key);
    const vals = slotValues(ctx, key, (w) => {
        const l = splitList(w);
        const o = {};
        if (l.length === 1) o.total = l[0];
        else order.forEach((id, i) => { if (l[i] !== undefined) o[id] = l[i]; });
        return o;
    });
    const twin = g.twin;
    const uid = esc(p.uid || 'am');
    const sv = ctx.stepVals || null;
    const vAt = (id) => grpWritten(sv ? ((sv[id] && sv[id].value) || '') : vals[id] || '');
    const iAt = (id) => (sv ? ((sv[id] && sv[id].ink) || null) : ink);
    const slot = (id, cls, ans, w, aria) => (twin
        ? `<input type="text" class="${cls}" inputmode="numeric" autocomplete="off" data-area-idx="${uid}-${id}" data-answer="${ans}" data-ws-slot="${id}" data-ws-shape="box" aria-label="${aria}" `
            + `style="box-sizing:border-box;width:${g.em(w)};height:${g.em(g.stripMm)};border:${HAIR} solid ${INK.ink};border-radius:${g.em(g.rMm)};background:#fff;color:${INK.ink};font:inherit;font-size:1em;text-align:center;padding:0">`
        : box(g, id, { wMm: w, hMm: g.stripMm, value: vAt(id), ink: iAt(id), mark: null }));
    const top = C.map((v, c) => `<span class="${NOWRAP}" style="flex:0 0 ${g.em(colMm)};display:flex;justify-content:center;text-align:center;font-weight:700">`
        + `${blank ? slot(`top-${c}`, 'area-model-input', v, ew, `top part ${c + 1}`) : esc(grp(v))}</span>`).join('');
    const rowHtml = R.map((rv, r) => {
        const side = blank ? slot(`side-${r}`, 'area-model-input', rv, ew, `side part ${r + 1}`) : esc(rv);
        const rects = C.map((_, c) => {
            const i = r * C.length + c;
            return `<span class="${NOWRAP}" style="flex:0 0 ${g.em(colMm)};height:${g.em(hMm)};${twin ? ROW_PX : ''}box-sizing:border-box;display:flex;align-items:center;justify-content:center;`
                + `${c ? `border-left:${HAIR} solid ${INK.ink};` : ''}">${slot(`part-${i}`, 'area-model-input', partials[i], bw, `area of part ${i + 1}`)}</span>`;
        }).join('');
        return `<div class="${NOWRAP}" style="display:flex;flex-wrap:nowrap;align-items:center">`
            + `<span class="${NOWRAP}" style="flex:0 0 ${g.em(sideMm)};display:flex;justify-content:center;text-align:center;font-weight:700">${side}</span>`
            + `<span class="${NOWRAP}" style="display:flex;flex-wrap:nowrap;border:${HAIR} solid ${INK.ink};${r ? 'border-top:0;' : ''}">${rects}</span></div>`;
    }).join('');
    // The work row (R3): one line per grid row, every area on its own line to add.
    // fix r1: four columns split each row's work line in two (c 0-1, then "+" c 2-3), so it never runs wider than the grid
    const lines = [];
    R.forEach((_, r) => { const cs = C.map((_, c) => c); if (C.length >= 4) { lines.push([r, cs.slice(0, 2)], [r, cs.slice(2)]); } else lines.push([r, cs]); });
    const workRow = !G.work ? '' : lines.map(([r, cs], li) => `<div class="${NOWRAP}" data-mq-amwork="1" style="display:flex;flex-wrap:nowrap;align-items:flex-end;gap:0.28em;margin-top:${C.length >= 4 && li % 2 ? '0.2em' : p.tight ? '0.16em' : '0.45em'};margin-left:${g.em(sideMm - (li ? g.E * 1.28 : 0))}">`
        + cs.map((c) => {
            const i = r * C.length + c;
            const v = sv ? grpWritten((sv[`sum-${i}`] && sv[`sum-${i}`].value) || '') : vAt(`part-${i}`);
            const wink = sv ? ((sv[`sum-${i}`] && sv[`sum-${i}`].ink) || null) : iAt(`part-${i}`);
            const fill = v && wink ? `<span data-ws-ink="${wink}" style="font-weight:${wink === 'trace' ? 400 : 700};color:${wink === 'trace' ? INK.grey : INK.ink}">${esc(v)}</span>` : '';
            return `${i ? '<span style="font-weight:700;width:1em;text-align:center">+</span>' : ''}`
                + `<span style="display:inline-flex;justify-content:center;align-items:flex-end;width:${g.em(bw)};height:${g.em(g.stripMm)};border-bottom:${HAIR} solid ${INK.ink};line-height:1.1">${fill}</span>`;
        }).join('') + '</div>').join('');
    const A = R.reduce((s, n) => s + n, 0), B = C.reduce((s, n) => s + n, 0);
    const totalSlot = slot('total', 'area-model-total', total, boxMm(g, String(total).length + 1), 'total');
    const model = `<div style="display:inline-flex;flex-direction:column;align-items:flex-start;white-space:nowrap${twin ? '' : `;padding-top:${g.em(p.tight ? 0 : 3)}`}">`
        + `<div class="${NOWRAP}" style="display:flex;flex-wrap:nowrap;align-items:flex-end;margin-left:${g.em(sideMm)};margin-bottom:0.1em">${top}</div>`
        + rowHtml + workRow
        + `<div class="${NOWRAP}" style="display:flex;flex-wrap:nowrap;align-items:center;gap:0.28em;margin-top:${p.tight ? '0.16em' : '0.45em'};white-space:nowrap">`
        // payload.colsFirst (lf-ops sizes, lead Q2): the equation reads the top factor first ("135 × 24" for a 3-digit
        // by 2-digit grid); the grid itself is unchanged.
        + `<span>${esc(p.colsFirst ? B : A)}</span><span style="font-weight:700;width:1em;text-align:center">×</span><span>${esc(p.colsFirst ? A : B)}</span>`
        + `<span style="font-weight:700;width:1em;text-align:center">=</span>${totalSlot}</div></div>`;
    return root(g, 'area-model', model, 'text-align:center;white-space:nowrap;', wMm);
}

register('area-model', {
    render(p, ctx) {
        if (isExt(p)) return renderExt(p, ctx, this.footprint(p, ctx).wMm);
        const g = geo(ctx);
        const parts = p.parts.map(Number);
        const partials = partialsOf(p);
        const total = productOf(p);
        const ink = inkOf(ctx);
        const key = keySlots(p);
        const vals = slotValues(ctx, key, (w) => {
            // (a grouped number - "1,590" - is ONE value, the total: never split on its comma into the part boxes; lf-ops sizes r2,
            // critic r1 F2, EA-WORK-COHERENT)
            const l = /^\d{1,3}(,\d{3})+$/.test(String(w).trim()) ? [String(w).trim().replace(/,/g, '')] : splitList(w);
            const o = {};
            // A single shown value is a total; a list is the parts, then the total.
            if (l.length === 1) o.total = l[0];
            else { parts.forEach((_, i) => { if (l[i] !== undefined) o[`part-${i}`] = l[i]; }); if (l[parts.length] !== undefined) o.total = l[parts.length]; }
            return o;
        });
        // Every part column is sized for the WIDEST partial product of the item, so the boxes
        // are one size and none of them tells the pupil how long its answer is (L-LEAK).
        const partDigits = Math.max(...partials.map((v) => String(v).length));
        const bw = boxMm(g, partDigits);
        // lf-ops sizes fix r1: four parts (area_model_4by1) take a 2 mm column margin instead of 6, so the model fits one
        // column at L (it ran 185 mm in a 1-column cell); fewer parts keep 6 mm (no 2 x 1 / 3 x 1 page moves). Digits never shrink.
        const colMm = Math.max(bw + (parts.length >= 4 ? 2 : 6), ...parts.map((v) => grp(v).length * 0.62 * g.E + 4));
        const hMm = g.stripMm + 8;
        const twin = g.twin;
        const uid = esc(p.uid || 'am');
        // S5 step state (stepState below): {slot: {value, ink}} replaces the state's one ink.
        const sv = ctx.stepVals || null;
        const vAt = (id) => grpWritten(sv ? ((sv[id] && sv[id].value) || '') : vals[id] || '');
        const iAt = (id) => (sv ? ((sv[id] && sv[id].ink) || null) : ink);
        const partSlot = (i) => (twin
            ? `<input type="text" class="area-model-input" inputmode="numeric" autocomplete="off" data-area-idx="${uid}-part-${i}" data-answer="${partials[i]}" data-ws-slot="part-${i}" data-ws-shape="box" aria-label="area of part ${i + 1}" `
                + `style="box-sizing:border-box;width:${g.em(bw)};height:${g.em(g.stripMm)};border:${HAIR} solid ${INK.ink};border-radius:${g.em(g.rMm)};background:#fff;color:${INK.ink};font:inherit;font-size:1em;text-align:center;padding:0">`
            : box(g, `part-${i}`, { wMm: bw, hMm: g.stripMm, value: vAt(`part-${i}`), ink: iAt(`part-${i}`), mark: null }));
        const labels = parts.map((v) => `<span style="flex:0 0 ${g.em(colMm)};text-align:center;font-weight:700">${esc(grp(v))}</span>`).join('');
        const rects = parts.map((v, i) => `<span class="${NOWRAP}" style="flex:0 0 ${g.em(colMm)};height:${g.em(hMm)};${twin ? ROW_PX : ''}box-sizing:border-box;display:flex;align-items:center;justify-content:center;`
            + `${i ? `border-left:${HAIR} solid ${INK.ink};` : ''}">${partSlot(i)}</span>`).join('');
        // (SCREEN-BOX-GAP, lf-ops sizes r3 critic F15: on screen a four-part model gives its side factor 2.5 mm of white, not 5 (1 mm set it on the worksheet grid line, critic r4 N1) - at the
        // quiz's 820 px the 4th part lay on the cell's border)
        const mulMm = String(p.multiplier).length * 0.62 * g.E + (twin && parts.length >= 4 ? 2.5 : 5);
        const totalW = boxMm(g, String(total).length + 1);
        const totalSlot = twin
            ? `<input type="text" class="area-model-total" inputmode="numeric" autocomplete="off" data-area-idx="${uid}-total" data-answer="${total}" data-ws-slot="total" data-ws-shape="box" aria-label="total" `
                + `style="box-sizing:border-box;width:${g.em(totalW)};height:${g.em(g.stripMm)};border:${HAIR} solid ${INK.ink};border-radius:${g.em(g.rMm)};background:#fff;color:${INK.ink};font:inherit;font-size:1em;text-align:center;padding:0">`
            : box(g, 'total', { wMm: totalW, hMm: g.stripMm, value: vAt('total'), ink: iAt('total'), mark: null });
        // R3 (critic round 3): on paper the parts are ADDED on a work row under the model -
        // "___ + ___ + ___" with one line per part - so the pupil has somewhere to add the
        // partial products before writing the total (the key writes them in). The screen twin
        // keeps its own total input and no work row.
        // Four parts: the work row is two lines of two ("___ + ___" / "+ ___ + ___"), as the grid model's rows are, so it
        // never runs wider than the model (it ran 207 mm at L on one line).
        const workLine = (idx, lead) => `<div class="${NOWRAP}" data-mq-amwork="1" style="display:flex;flex-wrap:nowrap;align-items:flex-end;gap:0.28em;margin-top:${lead ? '0.2em' : '0.45em'};margin-left:${g.em(mulMm)}">`
            + idx.map((i, j) => {
                const v = sv ? grpWritten((sv[`sum-${i}`] && sv[`sum-${i}`].value) || '') : vAt(`part-${i}`);
                const wink = sv ? ((sv[`sum-${i}`] && sv[`sum-${i}`].ink) || null) : iAt(`part-${i}`);
                const fill = v && wink ? `<span data-ws-ink="${wink}" style="font-weight:${wink === 'trace' ? 400 : 700};color:${wink === 'trace' ? INK.grey : INK.ink}">${esc(v)}</span>` : '';
                return `${j || lead ? '<span style="font-weight:700;width:1em;text-align:center">+</span>' : ''}`
                    + `<span style="display:inline-flex;justify-content:center;align-items:flex-end;width:${g.em(bw)};height:${g.em(g.stripMm)};border-bottom:${HAIR} solid ${INK.ink};line-height:1.1">${fill}</span>`;
            }).join('') + '</div>';
        const workRow = twin || parts.length < 2 || p.noWork ? '' : parts.length >= 4
            ? workLine(parts.map((_, i) => i).slice(0, 2), false) + workLine(parts.map((_, i) => i).slice(2), true)
            : `<div class="${NOWRAP}" data-mq-amwork="1" style="display:flex;flex-wrap:nowrap;align-items:flex-end;gap:0.28em;margin-top:0.45em;margin-left:${g.em(mulMm)}">`
            + parts.map((_, i) => {
                // A step-by-step anchor (stepVals) fills the part boxes one step at a time; its work
                // row is written by the ADD step (stepState's `sum-<i>`, with the total), never before.
                const v = sv ? grpWritten((sv[`sum-${i}`] && sv[`sum-${i}`].value) || '') : vAt(`part-${i}`);
                const wink = sv ? ((sv[`sum-${i}`] && sv[`sum-${i}`].ink) || null) : iAt(`part-${i}`);
                const fill = v && wink ? `<span data-ws-ink="${wink}" style="font-weight:${wink === 'trace' ? 400 : 700};color:${wink === 'trace' ? INK.grey : INK.ink}">${esc(v)}</span>` : '';
                return `${i ? '<span style="font-weight:700;width:1em;text-align:center">+</span>' : ''}`
                    + `<span style="display:inline-flex;justify-content:center;align-items:flex-end;width:${g.em(bw)};height:${g.em(g.stripMm)};border-bottom:${HAIR} solid ${INK.ink};line-height:1.1">${fill}</span>`;
            }).join('') + '</div>';
        const model = `<div style="display:inline-flex;flex-direction:column;align-items:flex-start;white-space:nowrap${twin ? '' : `;padding-top:${g.em(3)}`}">`
            + `<div class="${NOWRAP}" style="display:flex;flex-wrap:nowrap;margin-left:${g.em(mulMm)};margin-bottom:0.1em">${labels}</div>`
            + `<div class="${NOWRAP}" style="display:flex;flex-wrap:nowrap;align-items:center">`
            + `<span style="flex:0 0 ${g.em(mulMm)};text-align:${twin && parts.length >= 4 ? 'left' : 'center'};font-weight:700">${esc(p.multiplier)}</span>`
            + `<span class="${NOWRAP}" style="display:flex;flex-wrap:nowrap;border:${HAIR} solid ${INK.ink}">${rects}</span></div>`
            + workRow
            + `<div class="${NOWRAP}" style="display:flex;flex-wrap:nowrap;align-items:center;gap:0.28em;margin-top:0.45em;white-space:nowrap">`
            + `<span>${esc(p.multiplier)}</span><span style="font-weight:700;width:1em;text-align:center">×</span><span>${esc(grp(multiplicandOf(p)))}</span>`
            + `<span style="font-weight:700;width:1em;text-align:center">=</span>${totalSlot}</div></div>`;
        return root(g, 'area-model', model, 'text-align:center;white-space:nowrap;', this.footprint(p, ctx).wMm);
    },
    answerKey(p) {
        const k = isExt(p) ? extKey(p) : keySlots(p);
        const slots = {};
        for (const [id, v] of Object.entries(k)) slots[id] = { value: v, graded: true };
        const total = productOf(p);
        return { value: total, display: total.toLocaleString('en-US'), slots };
    },
    footprint(p, ctx) {
        if (isExt(p)) return extFootprint(p, ctx);
        const g = geo(ctx);
        const partials = partialsOf(p);
        const bw = boxMm(g, Math.max(...partials.map((v) => String(v).length)));
        const four = p.parts.length >= 4;
        const colMm = bw + (four ? 2 : 6);
        // R3: the work row + top pad (four parts: two lines)
        const work = !g.twin && p.parts.length >= 2 && !p.noWork ? (four ? 2 * (g.stripMm + 0.45 * g.E) + 6 : g.stripMm + 0.45 * g.E + 3) : 0;
        return {
            wMm: Math.ceil((four ? p.parts.length * colMm : Math.max(p.parts.length * colMm, p.parts.length * (bw + g.E))) + String(p.multiplier).length * 0.62 * g.E + 12),
            hMm: Math.ceil(g.E * 1.2 + g.stripMm + 8 + g.stripMm + 10 + work),
            measure: true, factLike: false, maxCols: 2,
        };
    },
    inputs(p) {
        if (isExt(p)) return extInputs(p);
        return p.parts.map((_, i) => ({ id: `part-${i}`, kind: 'number', shape: 'box', graded: true, order: i, inputmode: 'numeric', scopes: ['full'] }))
            .concat([{ id: 'total', kind: 'number', shape: 'box', graded: true, order: p.parts.length, inputmode: 'numeric', scopes: ['full', 'answer-only'] }]);
    },
    layout() { return { card: 'card-wide-visual', checker: 'area-model', requiresVisual: true }; },
    /**
     * The model without the add lines its last step writes on, and the height they take (roles/scripted-model.js MODEL-PAGES: the
     * states before the add step may leave them out); null for a model that draws none.
     */
    lateLines(p, ctx) {
        const g = geo(ctx);
        const four = p.parts.length >= 4, R = isExt(p) ? rowsOf(p).length : 1;
        if (p.noWork || p.parts.length * R < 2) return null;
        const line = (gap) => g.stripMm + gap * g.E;
        return { payload: { noWork: true }, mm: R * (four ? line(0.45) + line(0.2) : line(0.45)) };
    },
    /** S5 / P-LC-9: `part<i>` fills part box i, `total` the total box; newest grey, earlier black. */
    stepState(p, steps, k, ctx) {
        const sv = slotInks(stepMarks(steps, k), (slot) => {
            const m = /^part(\d+)$/.exec(slot);
            if (m) return `part-${m[1]}`;
            const rc = /^r(\d+)c(\d+)$/.exec(slot);
            if (rc) return `part-${Number(rc[1]) * p.parts.length + Number(rc[2])}`;
            const e = /^(top|side)(\d+)$/.exec(slot);
            if (e && isExt(p)) return `${e[1]}-${e[2]}`;
            return WHOLE_SLOTS.has(slot) ? 'total' : null;
        });
        // The ADD step (lf-ops sizes N-round, critic r2 N1, MODEL-FINAL-COMPLETE): the state that writes the total writes the
        // parts on the work lines under the grid too, in the total's ink - "Add the parts: 2400 + 240 + 120 + 12" shows where
        // the parts are written and added. Before it the work lines stay empty, so each earlier step shows only its part.
        if (sv.total) {
            const vals = isExt(p) ? extPartials(p) : partialsOf(p);
            vals.forEach((v, i) => { sv[`sum-${i}`] = { value: (sv[`part-${i}`] && sv[`part-${i}`].value) || String(v), ink: sv.total.ink }; });
        }
        return this.render(p, Object.assign({}, ctx, { state: 'blank', stepVals: sv }));
    },
});

// js/modules/sheet/cells/long-multiplication.js
// Two written methods for multiplication:long_multiplication ("Long Multiplication and Short
// Division", build list lane operations, entry 4; 4.NBT.B.5, 5.NBT.B.5, 4.NBT.B.6; WRM Y5 B5).
//
// `long-multiplication` - the column grid with one partial-product row per multiplier digit:
//
//         3  4  5  6           the top number on the digit tracks
//      ×        2  7           the multiplier; a 1.5 pt rule under it
//        [ ][ ][ ]             carries for the ones row (slim boxes, support 1-2)
//      2  4  1  9  2           partial product 1, on a grey digit grid    (3456 × 7)
//     [ ][ ][ ]                carries for the tens row
//    +6  9  1  2 (0)           partial product 2: the placeholder 0 in the ones (3456 × 20)
//     [ ][ ][ ][ ]             carries for the sum
//    ─────────────
//    [9][3][3][1][2]           the answer strip (SL-12), the only graded places
//
// Support (payload.level): 2 prints the placeholder 0 (trace grey) and names each row at the side
// ("(3456 × 7)", "(3456 × 20)"), with the carry boxes; 1 keeps the carry boxes and outlines the
// placeholder's place, no names; 0 is the grid alone. The grid, the rules, the "×" and "+" are
// structural and stay at every level (P-3).
//
// `short-division` - the "bus stop": the quotient strip over the dividend, the divisor outside
// the bracket, and (support 1-2) a small exchange box before every dividend digit after the
// first, where the pupil writes what is carried (6 ) 4 ⁴5 ³3 ⁵0 ...).
//
// Both draw in em of the digit size (ops-common.js: one drawing, print size on paper, the host's
// --mq-digit on screen). In the screen twin the answer strip's boxes are typed one digit each
// (data-mq-cell, joined "" by the caller); the partial-product rows and the carry / exchange boxes
// are scratch inputs (never graded), so the whole method can be worked in the cell.
//
// Pure module (SCC-01).

import { register } from '../registry.js';
import { geo, root, inkOf, slotValues, inked, box, esc, label, HAIR, HEAVY } from './ops-common.js';
import { INK, stripPos } from '../tokens.js';
import { bracketSvg } from './long-division.js';
import { stepMarks } from '../steps.js';

/* ------------------------------------------------------------------------------ the maths */

/** Digits of a whole number, as a string. */
const S = (n) => String(Math.round(Number(n)));

/**
 * The long multiplication of a by a two-digit b, worked: each partial row's digits by place
 * (place 0 = ones), the carries each row writes (by the place they are carried INTO), the sum's
 * carries, and the product.
 */
export function longMultiplication(a, b) {
    const A = S(a), B = S(b);
    const rows = [];
    for (let k = 0; k < B.length; k++) {
        const m = Number(B[B.length - 1 - k]);
        const carries = {};
        let c = 0;
        for (let i = 0; i < A.length; i++) {
            const pr = Number(A[A.length - 1 - i]) * m + c;
            c = Math.floor(pr / 10);
            // a carry into the next digit of the top number is written over that digit's product
            if (c && i < A.length - 1) carries[i + 1 + k] = c;
        }
        rows.push({ k, m, value: Number(A) * m * 10 ** k, carries });
    }
    // the sum of the partial rows, column by column
    const sumCarries = {};
    const total = Number(A) * Number(B);
    let c = 0;
    const width = S(total).length;
    for (let p = 0; p < width; p++) {
        const col = rows.reduce((s, r) => s + Math.floor(r.value / 10 ** p) % 10, 0) + c;
        c = Math.floor(col / 10);
        if (c && p + 1 < width) sumCarries[p + 1] = c;
    }
    return { A, B, rows, sumCarries, total };
}

/** Short division of a by a one-digit d, worked: each quotient digit and the exchange INTO each digit. */
export function shortDivision(dividend, divisor) {
    const D = S(dividend), d = Number(divisor);
    const q = [];
    const exch = {};
    let r = 0;
    let started = false;
    for (let j = 0; j < D.length; j++) {
        const cur = r * 10 + Number(D[j]);
        if (j > 0 && r > 0) exch[j] = r;
        const digit = Math.floor(cur / d);
        // a leading quotient digit of 0 is not written (1530 ÷ 6: nothing over the 1)
        if (!started && digit === 0 && j < D.length - 1) q.push('');
        else { started = true; q.push(String(digit)); }
        r = cur - digit * d;
    }
    return { D, q, exch, remainder: r };
}

/* ------------------------------------------------------------------------------ geometry */

const trackOf = (ctx, g) => Math.max((ctx.metrics && ctx.metrics.trackMm) || 0, g.writeMm * 0.8);
const rowHOf = (g) => Math.max(g.writeMm, 6) + 1;
const slimOf = (g) => g.carryMm * 0.8;
// the exchange box's share of a short-division digit column, in tracks
const EX_W = 0.62;
// TY-21 / SL-12 (critic r3 D12): the exchange box is never under 4.4 mm wide, so a digit can be
// written in it; the box is 0.86 of its column share
const EX_MIN_MM = 4.4;
// (paper only: on screen the box is a scratch box under a 44 px touch input, and the em tracks
// already scale it up with the screen digit size)
const exOf = (tr, g) => (g && g.twin ? tr * EX_W : Math.max(tr * EX_W, EX_MIN_MM / 0.86));
// the operator gutter ("×", "+") of the multiplication grid, in tracks: the sign stands clear of the digits
const GUTTER = 1.6;

/** A scratch input for the screen twin: typed, never graded. `kind` '' keeps it outside the tab order (short division);
 *  'row' / 'carry' (the long-multiplication grid, critic sizes r3 F10) is reached by Tab in the order the pupil writes. */
function scratch(labelText, small = false, touch = false, kind = '') {
    // `touch` (critic r3 D8, H6): the input is a 44 px touch target centred over its small drawn
    // box, transparent, so the box keeps its size and its column; the drawn box stays the outline
    const size = touch
        // (touch === 48: the long-multiplication twin's carry boxes, H6 48 px; short division keeps 44)
        ? `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100%,${touch === 48 ? 48 : 44}px)!important;height:max(100%,${touch === 48 ? 48 : 44}px)!important;`
        : 'display:block!important;width:100%!important;height:100%!important;';
    return `<input type="text" class="mq-work mq-opswork${touch ? ' mq-opswork-touch' : ''}${kind ? ` mq-opswork-${kind}` : ''}" inputmode="numeric" maxlength="1" autocomplete="off" spellcheck="false"${kind ? '' : ' tabindex="-1"'} `
        // inline !important: the hosts' generic input rules (a 44-50 px minimum, a white fill) would
        // otherwise overflow the grid cell and paint over its walls; the CELL is the target here
        + `data-ws-graded="0" aria-label="${esc(labelText)}" style="${size}min-height:0!important;`
        + `min-width:0!important;box-sizing:border-box;border:0!important;box-shadow:none!important;background:transparent!important;border-radius:0!important;`
        + `text-align:center;font-family:inherit!important;font-size:${small ? '0.6em' : '0.9em'}!important;color:#000!important;padding:0!important;margin:0!important;">`;
}

/** A grid cell at (col, row). */
const at = (content, col, row, extra = '') =>
    `<span style="grid-column:${col};grid-row:${row};display:flex;align-items:center;justify-content:center;${extra}">${content}</span>`;

/* ------------------------------------------------------------------------ long multiplication */

function lmKey(p) {
    const w = longMultiplication(p.a, p.b);
    const T = S(w.total);
    // the grid is as wide as the LONGEST product this size can have (a 4-digit × 2-digit product
    // has at most 6 digits), never this product's own length: that would give the answer away (L3)
    const n = Math.max(w.A.length + w.B.length, T.length);
    const slots = {};
    const t = T.padStart(n, ' ');
    for (let i = 0; i < n; i++) slots[`t-${i}`] = t[i] === ' ' ? '' : t[i];
    return { w, n, slots };
}

function lmFootprint(p, ctx) {
    const g = geo(ctx);
    const { w, n } = lmKey(p);
    const tr = trackOf(ctx, g);
    const lvl = Number(p.level) || 0;
    const single = w.B.length === 1;
    const notes = lvl >= 2 && !single ? (`(${w.A} × ${Number(w.B[0]) * 10})`.length * 0.5 * g.zoneEm * g.E + 3) : 0;
    const slim = lvl >= 1 ? (single ? 1 : 3) * (slimOf(g) + 0.6) : 0;
    return {
        wMm: Math.ceil((n + GUTTER) * tr + notes + 8),
        hMm: Math.ceil(2 * g.E * 1.25 + (single ? 0 : 2 * rowHOf(g)) + g.stripMm + slim + 10),
        tracks: n + 1,
    };
}

register('long-multiplication', {
    render(p, ctx) {
        const g = geo(ctx);
        const { w: w0, n, slots: keySlots } = lmKey(p);
        let w = w0;
        const lvl = Number(p.level) || 0;
        const tr = trackOf(ctx, g);
        const ink = inkOf(ctx);
        const vals = slotValues(ctx, keySlots, (v) => {
            const s = String(v).replace(/\D/g, '').padStart(n, ' ');
            const o = {};
            for (let i = 0; i < n; i++) o[`t-${i}`] = s[i] === ' ' ? '' : s[i];
            return o;
        });
        const showWork = ink !== null;                 // the key and a finished cell write the work
        // `stepUpto` (stepState only, lane lf-ops sizes: the lesson's anchor chart): the work of rows 1..stepUpto is written,
        // the newest row grey and the earlier ones black (P-LC-9); stepUpto > the row count writes the sum and the answer.
        const upto = Number.isInteger(p.stepUpto) ? p.stepUpto : null;
        const nRows = w.rows.length;
                const sumInk = upto === null ? ink : upto > nRows ? 'trace' : null;
        // (`stepZero`: the row whose placeholder 0 alone is written, grey - the step before that row is multiplied)
        const zeroRow = Number.isInteger(p.stepZero) ? p.stepZero : -1;
        // (the placeholder 0 is then the newest mark, so the rows before it are black: P-LC-9 / PT-MOD-1, critic sizes r3 F6)
        const inkAt = (idx) => (upto === null ? ink : idx >= upto ? null : idx === upto - 1 && zeroRow < 0 ? 'trace' : 'solid');
        // a one-digit multiplier is SHORT multiplication (Y5.B5.S1): its one row is the answer, so
        // there is no partial row, no sum and no row names - the carries sit over the answer strip
        const single = w.B.length === 1;
        const notes = lvl >= 2 && !single;
        const colOf = (place) => 1 + n - place;          // grid column of a place (1 = the operator gutter)
        const cols = `grid-template-columns:${g.em(tr * GUTTER)} repeat(${n}, ${g.em(tr)})${notes ? ' auto' : ''};`;
        const rowH = g.em(rowHOf(g));
        const slimH = g.em(slimOf(g));
        let html = '';
        let row = 0;
        // (SP-20, critic sizes r3 F10: on screen the cells of a written row and its carries come in the order they are written - the
        // ones place, the carry into the tens, the tens place ... - so Tab and the next-box hand-on follow the method. Every cell
        // names its own column and row, so the drawing is the same; paper keeps its order.)
        let inOrder = null;
        const put = (place, isCarry, cell) => { if (inOrder) inOrder.push([place * 2 + (isCarry ? 0 : 1), cell]); else html += cell; };
        const openRow = () => { if (g.twin) inOrder = inOrder || []; };
        const closeRow = () => { if (inOrder) html += inOrder.sort((x, y) => x[0] - y[0]).map((x) => x[1]).join(''); inOrder = null; };
        const digitsRow = (str, r, extra = '') => {
            const s = str.padStart(n, ' ');
            for (let i = 0; i < n; i++) html += at(s[i] === ' ' ? '' : esc(s[i]), 2 + i, r, extra);
        };
        // the top number and the multiplier, the rule under the multiplier (structural)
        row++; digitsRow(w.A, row);
        row++;
        html += at('<span style="font-weight:700">×</span>', 1, row);
        digitsRow(w.B, row, `border-bottom:${HEAVY} solid ${INK.ink};`);
        const carryRow = (carries, places, r, id, cInk = ink) => {
            // a slim box over every place a carry can land in (never only where one does: that
            // would say where the carries are)
            for (const pl of places) {
                const v = cInk !== null && carries[pl] ? String(carries[pl]) : '';
                // fix r1 (H6): on screen the carry box carries a transparent touch input over it, >= 48 px (screen-cell.css)
                const inner = g.twin ? scratch(`carry, ${id}, place ${pl}`, true, 48, 'carry')
                    : (v ? `<span style="font-size:0.6em;line-height:1">${inked(v, cInk)}</span>` : '');
                put(pl, true, at(inner, colOf(pl), r, `${g.twin ? 'position:relative;' : ''}box-sizing:border-box;height:${slimH};width:${g.em(tr * 0.62)};justify-self:center;`
                    + `border:${HAIR} solid ${INK.ink};border-radius:${g.em(g.rMm * 0.7)};background:#fff;`));
            }
        };
        const workRow = (rw, r, rowIdx, wInk = ink) => {
            const val = S(rw.value).padStart(n, ' ');
            for (let i = 0; i < n; i++) {
                const place = n - 1 - i;
                const isPh = rw.k > 0 && place < rw.k;          // a placeholder place (the ones of the tens row)
                const ch = val[i] === ' ' ? '' : val[i];
                const grid = `box-sizing:border-box;height:${rowH};border-left:${HAIR} solid ${INK.grey};${i === n - 1 ? `border-right:${HAIR} solid ${INK.grey};` : ''}`
                    + `border-bottom:${HAIR} solid ${INK.grey};${rowIdx === 0 ? `border-top:${HAIR} solid ${INK.grey};` : ''}`;
                let inner = '';
                if (isPh && lvl >= 2) {
                    // the placeholder 0, given as a hint: trace grey (the pupil sees why the row starts one place left)
                    inner = `<span class="ws-trace" data-ws-ink="trace" style="color:${INK.grey}">0</span>`;
                } else if (wInk !== null && ch) inner = inked(ch, wInk);
                else if (isPh && rowIdx === zeroRow) inner = inked('0', 'trace');
                else if (g.twin) inner = scratch(`row ${rowIdx + 1}, place ${place}`, false, false, 'row');
                const ph = isPh && lvl === 1 ? `outline:${HAIR} solid ${INK.ink};outline-offset:-0.12em;border-radius:${g.em(g.rMm)};` : '';
                put(place, false, at(inner, 2 + i, r, grid + ph));
            }
            if (notes) {
                const mult = Number(rw.m) * 10 ** rw.k;
                html += at(label(g, `(${w.A} × ${mult})`, { bold: false }), n + 2, r, `justify-content:flex-start;padding-left:${g.em(2)};`);
            }
        };
        if (single && lvl >= 1) {
            openRow();
            row++;
            const places = [];
            for (let pl = 1; pl < w.A.length; pl++) places.push(pl);
            carryRow(w.rows[0].carries, places, row, 'row 1', inkAt(0));
        }
        // (lf-ops sizes r2, EA-WORK-COHERENT: the pupil's wrong work names the rows it got wrong - `row1` / `row2` in the wrong
        // state's slots - and those rows are drawn as written, with no carries of the right work over them; the sum's carries go too)
        const wr = ctx.state === 'wrong' && ctx.wrong && ctx.wrong.slots ? ctx.wrong.slots : null;
        const ownRow = (idx) => (wr && wr[`row${idx + 1}`] !== undefined && /^\d+$/.test(String(wr[`row${idx + 1}`])) ? Number(wr[`row${idx + 1}`]) : null);
        const pupilRows = !single && w.rows.some((rw, idx) => ownRow(idx) !== null && ownRow(idx) !== rw.value);
        if (pupilRows) w = Object.assign({}, w, {
            rows: w.rows.map((rw, idx) => (ownRow(idx) !== null && ownRow(idx) !== rw.value ? Object.assign({}, rw, { value: ownRow(idx), carries: {},
                // (a tens row written with no placeholder 0 - M-S4 - has no placeholder place: its last digit sits in the ones)
                k: rw.k > 0 && ownRow(idx) % 10 ** rw.k !== 0 ? 0 : rw.k }) : rw)),
            sumCarries: {},
        });
        if (!single) w.rows.forEach((rw, idx) => {
            openRow();
            if (lvl >= 1) {
                row++;
                const places = [];
                for (let pl = 1 + rw.k; pl < w.A.length + rw.k; pl++) places.push(pl);
                carryRow(rw.carries, places, row, `row ${idx + 1}`, inkAt(idx));
            }
            row++;
            if (idx === w.rows.length - 1 && w.rows.length > 1) html += at('<span style="font-weight:700">+</span>', 1, row);
            workRow(rw, row, idx, inkAt(idx));
            closeRow();
        });
        openRow();
        if (lvl >= 1 && !single) {
            row++;
            const places = [];
            for (let pl = 1; pl < n; pl++) places.push(pl);
            carryRow(w.sumCarries, places, row, 'sum', sumInk);
        }
        // the answer strip under the sum rule (SL-12): the only graded places
        row++;
        for (let i = 0; i < n; i++) {
            const id = `t-${i}`;
            put(n - 1 - i, false, at(box(g, id, {
                wMm: tr, hMm: g.stripMm, value: upto !== null && !sumInk ? '' : (vals[id] || ''), ink: upto === null ? ink : sumInk, mark: 'cell', seg: stripPos(i, n),
                graded: keySlots[id] !== '',
            }), 2 + i, row, `border-top:${HEAVY} solid ${INK.ink};padding-top:${g.em(1.2)};`));
        }
        closeRow();
        const rowsTpl = [];
        rowsTpl.push('auto', 'auto');
        if (single) { if (lvl >= 1) rowsTpl.push(slimH); } else {
            w.rows.forEach(() => { if (lvl >= 1) rowsTpl.push(slimH); rowsTpl.push(rowH); });
            if (lvl >= 1) rowsTpl.push(slimH);
        }
        rowsTpl.push('auto');
        return root(g, 'longmult',
            `<div role="group" aria-label="${esc(`${w.A} times ${w.B}`)}" style="display:inline-grid;${cols}grid-template-rows:${rowsTpl.join(' ')};`
            + `row-gap:${g.em(0.6)};align-items:stretch;margin:0 auto">${html}</div>`,
            'text-align:center;', lmFootprint(p, ctx).wMm);
    },
    /** PT-OPN-6 (card §7a, critic sizes r3 F8): the first tries of a lesson, Opener or Guided page have the ones row written in
     *  grey - stepState 0 (lesson-pages/we-do.js weDoRender, roles/guided.js fadeRender). */
    guidedStepOne: true,
    guidedPartial: true,
    /**
     * P-LC-9 (lane lf-ops sizes): the grid as it looks after step k of a provider's workedSteps (providers/multiplication.js
     * longMultSteps): a `row1` / `row2` mark writes that partial row and its carries, `row2zero` only row 2's placeholder 0,
     * an `answer` mark the sum's carries and the answer strip; the newest work grey, the earlier black. Same geometry as every state of the cell (SCC-T10).
     */
    stepState(p, steps, k, ctx) {
        let upto = 0;
        let zero = -1;
        const rows = longMultiplication(p.a, p.b).rows.length;
        for (const m of stepMarks(steps, k)) {
            const r = /^row(\d+)(zero)?$/.exec(m.slot);
            if (r && r[2]) zero = Number(r[1]) - 1;
            else if (r) upto = Math.max(upto, Number(r[1]));
            else if (m.slot === 'answer' || m.slot === 'product') upto = Math.max(upto, rows + 1);
        }
        return this.render(Object.assign({}, p, { stepUpto: upto, stepZero: zero >= upto ? zero : -1 }), Object.assign({}, ctx, { state: 'answered' }));
    },
    answerKey(p) {
        const { w, slots: ks } = lmKey(p);
        const slots = {};
        // fix r1 (lf-ops sizes, cell-checks KEYFIT): the strip's digits are ONE answer, graded as `answer` (the screen joins
        // its boxes, data-mq-join); listed per digit, a role that splits a wrong answer by part (error analysis) wrote a
        // 3-digit wrong product into the last digit box when its length differed from the strip's. The template splits
        // the wrong value itself (slotValues), right-aligned.
        for (const [id, v] of Object.entries(ks)) slots[id] = { value: v, graded: false, digit: v !== '' };
        slots.answer = { value: S(w.total), graded: true };
        return { value: w.total, display: S(w.total), slots };
    },
    footprint(p, ctx) {
        const f = lmFootprint(p, ctx);
        // three to a row when the grid is narrow enough (short multiplication, a 3-digit grid with no
        // row names): two would leave a third of each cell empty (H13)
        // (`noStretch`, lane lf-ops sizes fix 2026-11-20: the grid is answered in place, top-started; a Guided page trimmed to the
        // §12.1 ceiling left ONE row of tries that stretched 1.3 x to 130 mm, 44 mm white under its ink - EB-BAND. The row keeps its
        // measured height; the spare stays under the grid, as the arrays and count rows do)
        // (critic sizes r3 F4 / F7: three to a row at every size where the measurement fits, never four - two left 30 % beside a
        // 2-digit grid - and `denseRoom` 1: the grid's boxes are its writing room, so a row that fits is taken)
        return Object.assign(f, { measure: true, factLike: false, maxCols: 3, hardCap: true, denseRoom: 1, noStretch: true });
    },
    inputs(p) {
        const { n } = lmKey(p);
        return Array.from({ length: n }, (_, i) => ({
            id: `t-${i}`, kind: 'digit', shape: 'box', graded: true, order: n - 1 - i, maxLength: 1, inputmode: 'numeric', scopes: ['full', 'answer-only'],
        }));
    },
    layout() { return { card: 'card-division', checker: 'value', requiresVisual: true }; },
});

/* ------------------------------------------------------------------------------ short division */

function sdKey(p) {
    const sd = shortDivision(p.dividend, p.divisor);
    const slots = {};
    sd.q.forEach((v, i) => { slots[`q-${i}`] = v; });
    return { sd, slots, quotient: Math.floor(Number(p.dividend) / Number(p.divisor)) };
}

function sdFootprint(p, ctx) {
    const g = geo(ctx);
    const n = S(p.dividend).length, dv = S(p.divisor).length;
    const tr = trackOf(ctx, g);
    const ex = (Number(p.level) || 0) >= 1 ? exOf(tr, g) : 0;
    return {
        wMm: Math.ceil((dv + (g.twin ? 0.8 : 1.1)) * tr + n * (tr + ex) + 8),
        hMm: Math.ceil(g.stripMm + g.E * 1.4 + 8),
        tracks: n + dv + 1,
    };
}

register('short-division', {
    render(p, ctx) {
        const g = geo(ctx);
        const { sd, slots: ks } = sdKey(p);
        const D = sd.D, V = S(p.divisor);
        const n = D.length, dv = V.length;
        const lvl = Number(p.level) || 0;
        const tr = trackOf(ctx, g);
        const ex = lvl >= 1 ? exOf(tr, g) : 0;
        const ink = inkOf(ctx);
        const vals = slotValues(ctx, ks, (v) => {
            const s = String(v).replace(/\D/g, '').padStart(n, ' ');
            const o = {};
            for (let i = 0; i < n; i++) o[`q-${i}`] = s[i] === ' ' ? '' : s[i];
            return o;
        });
        const cols = `grid-template-columns:repeat(${dv}, ${g.em(tr)}) ${g.em(tr * (g.twin ? 0.8 : 1.1))} repeat(${n}, ${g.em(tr + ex)});`;
        let html = '';
        // the quotient strip, each box over its dividend digit (right of the exchange box)
        for (let i = 0; i < n; i++) {
            const id = `q-${i}`;
            // each quotient box stands alone over its digit (the exchange boxes sit between the digits)
            html += at(box(g, id, { wMm: g.twin ? tr : Math.max(EX_MIN_MM, tr * 0.92), hMm: g.stripMm, value: vals[id] || '', ink, mark: 'cell', graded: ks[id] !== '' }),
                dv + 2 + i, 1, `justify-content:flex-end;align-items:flex-end;padding-bottom:0.08em;`);
        }
        for (let i = 0; i < dv; i++) html += at(esc(V[i]), i + 1, 2);
        const arc = bracketSvg({ ink: INK.ink });   // ONE stroke (owner 2026-11-14, LDIV-JOIN)
        html += `<span style="grid-column:${dv + 1};grid-row:2;align-self:stretch;display:block">${arc}</span>`;
        for (let i = 0; i < n; i++) {
            let exBox = '';
            if (lvl >= 1) {
                // the exchange box: small, raised, before the digit (never before the first digit)
                const v = ink !== null && sd.exch[i] ? String(sd.exch[i]) : '';
                const inner = i === 0 ? '' : g.twin ? scratch(`exchange into digit ${i + 1}`, true, true)
                    : (v ? `<span style="font-size:0.5em;line-height:1">${inked(v, ink)}</span>` : '');
                exBox = i === 0 ? `<span style="display:inline-block;width:${g.em(ex)}"></span>`
                    : `<span style="${g.twin ? 'position:relative;' : ''}display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:${g.em(ex * 0.86)};height:${g.em(slimOf(g))};`
                    + `align-self:flex-start;margin-top:0.08em;border:${HAIR} solid ${INK.ink};border-radius:${g.em(g.rMm * 0.6)};background:#fff;">${inner}</span>`;
            }
            html += at(`${exBox}<span style="display:inline-block;width:${g.em(tr)};text-align:center">${esc(D[i])}</span>`, dv + 2 + i, 2,
                `justify-content:flex-end;align-items:center;border-top:${HEAVY} solid ${INK.ink};`);
        }
        return root(g, 'shortdiv',
            `<div role="group" aria-label="${esc(`${D} divided by ${V}`)}" style="display:inline-grid;${cols}grid-template-rows:auto ${g.em(g.E * 1.35)};align-items:stretch;margin:0 auto">${html}</div>`,
            'text-align:center;', sdFootprint(p, ctx).wMm);
    },
    answerKey(p) {
        const { slots: ks, quotient } = sdKey(p);
        const slots = {};
        for (const [id, v] of Object.entries(ks)) slots[id] = { value: v, graded: v !== '' };
        slots.answer = { value: String(quotient), graded: true };
        return { value: quotient, display: String(quotient), slots };
    },
    footprint(p, ctx) {
        return Object.assign(sdFootprint(p, ctx), { measure: true, factLike: false, maxCols: 3 });
    },
    inputs(p) {
        const n = S(p.dividend).length;
        return Array.from({ length: n }, (_, i) => ({
            id: `q-${i}`, kind: 'digit', shape: 'box', graded: true, order: i, maxLength: 1, inputmode: 'numeric', scopes: ['full', 'answer-only'],
        }));
    },
    layout() { return { card: 'card-division', checker: 'value', requiresVisual: true }; },
});

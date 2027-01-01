// pv-support-cell.js — the SUPPORT drawings of the P9 place-value options, and the `pv-support`
// cell template that prints them (owner, 2026-09-25: "The options should let a teacher go easier or
// harder and give more or less support").
//
// The `pv` template (sheet/cells/pv.js) draws each P9 item with ONE fixed scaffold: place letters
// over the digits. The support options add the other rungs of the ladder:
//
//   identify / value     `support`  chart (place names in a ruled chart) · labels (pv) · none
//   more_less_10 / _100  `support`  chart (the hundreds-chart rows around the number) · line · none
//   round_sort_*         `support`  line (a number line from one bin to the other) · none
//   more / less          `support`  strip (the chart's row or column round the number, only it printed)
//   place_value_10x      `support`  shift (the shift chart: the number over an empty answer row)
//
// This module draws those pictures ONCE, in millimetres, so the screen card (q.visual, scaled with
// `pxPerMm`) and the printed cell (this template) show the same drawing. The template draws its
// picture and hands everything else — the ring row, the frame line and its slot, the sort bins, the
// answer key, the slots — to the `pv` template, so a support value changes the picture and nothing
// the pupil writes.
//
// Pure module (SCC-01): no window, no state, no DOM, no Math.random. Ink only (INK-1): black lines
// on white, no fill, no colour. Lines are solid (a dash means "cut", LS-3).

import { register, renderCell, cellAnswerKey, cellFootprint, cellInputs, esc } from './sheet/index.js';
import { stepMarks } from './sheet/steps.js';
import { INK } from './sheet/tokens.js';

const PT_MM = 25.4 / 72;
const HAIR_PT = 0.75;
const AXIS_PT = 1.5;
const fmt = (v) => Number(v).toLocaleString('en-US', { maximumFractionDigits: 6 });
const PLACE_NAME = { 1: 'Ones', 10: 'Tens', 100: 'Hundreds', 1000: 'Thousands', 10000: 'Ten thousands',
    100000: 'Hundred thousands', 1000000: 'Millions' };

/* --------------------------------------------------------------------------- the numeral */

/**
 * A numeral with one digit underlined and NO place letters — the "None" rung, where the pupil reads
 * the place off the digit's position alone.
 */
export function plainNumeralHTML(n, { underline = 0, size = '1.9em' } = {}) {
    const s = String(Math.floor(Math.abs(Number(n) || 0)));
    let out = '';
    for (let i = 0; i < s.length; i++) {
        const place = 10 ** (s.length - 1 - i);
        const d = place === underline
            ? `<span style="display:inline-block;line-height:1;border-bottom:0.08em solid #000;padding:0 0.04em 0.04em;">${s[i]}</span>`
            : s[i];
        out += d;
        if (place >= 1000 && Math.round(Math.log10(place)) % 3 === 0) out += ',';
    }
    return `<span class="pv-plain" style="display:inline-block;font-size:${size};font-weight:700;color:#000;white-space:nowrap;">${out}</span>`;
}

/**
 * The place-value chart — the MOST support: a ruled table, the place NAME in words over each digit,
 * one digit per box. The asked digit is underlined, as on the other two rungs.
 */
export function placeChartHTML(n, { underline = 0, size = '1.9em' } = {}) {
    const s = String(Math.floor(Math.abs(Number(n) || 0)));
    const places = Array.from({ length: s.length }, (_, i) => 10 ** (s.length - 1 - i));
    const bd = `border:${HAIR_PT}pt solid #000;`;
    const heads = places.map(p => `<td style="${bd}padding:0.15em 0.3em;font-size:max(0.36em, 8.5pt);font-weight:700;text-align:center;`
        + `line-height:1.2;white-space:normal;width:3.2em;">${PLACE_NAME[p] || fmt(p)}</td>`).join('');
    const digits = places.map((p, i) => `<td style="${bd}padding:0.05em 0.2em;text-align:center;line-height:1.15;">`
        + (p === underline
            ? `<span style="display:inline-block;line-height:1;border-bottom:0.08em solid #000;padding:0 0.04em 0.04em;">${s[i]}</span>`
            : s[i]) + '</td>').join('');
    return `<span class="pv-chart" style="display:inline-block;font-size:${size};font-weight:700;color:#000;">`
        + `<table style="border-collapse:collapse;display:inline-table;color:#000;"><tr>${heads}</tr><tr>${digits}</tr></table></span>`;
}

/* --------------------------------------------------------------------------- the hundreds chart */

/**
 * The rows of a hundreds chart (1-10, 11-20, ...) from `firstRow` to `lastRow`, every number
 * printed. It is the whole chart the pupil would use in class, cut down to the rows that matter,
 * so it gives no answer away: the pupil still finds the number and moves along or down.
 */
export function hundredsRowsHTML(firstRow, lastRow, { size = '1em' } = {}) {
    const bd = `border:${HAIR_PT}pt solid #000;`;
    let rows = '';
    for (let r = firstRow; r <= lastRow; r++) {
        let cells = '';
        for (let c = 1; c <= 10; c++) {
            cells += `<td style="${bd}width:2.1em;height:1.6em;text-align:center;padding:0;">${r * 10 + c}</td>`;
        }
        rows += `<tr>${cells}</tr>`;
    }
    return `<span class="pv-hchart" style="display:inline-block;font-size:${size};font-weight:700;color:#000;">`
        + `<table style="border-collapse:collapse;display:inline-table;color:#000;">${rows}</table></span>`;
}

/** The chart rows a more/less item needs: its number's row and the answer's, with a row either side. */
export function hundredsWindow(n, ans, cap) {
    const rowOf = (v) => Math.floor((v - 1) / 10);
    const maxRow = Math.max(0, Math.ceil(cap / 10) - 1);
    const lo = Math.max(0, Math.min(rowOf(n), rowOf(ans)) - 1);
    const hi = Math.min(maxRow, Math.max(rowOf(n), rowOf(ans)) + 1);
    return [lo, hi];
}

/* --------------------------------------------------------------------------- the number line */

/**
 * A plain number line: a 1.5 pt axis, `ticks` evenly spaced ticks from `lo` to `hi`, and a label
 * under only the ticks listed in `labels` (index -> text). The answer is never labelled: the pupil
 * finds it by jumping along the ticks.
 */
export function pvLineSVG({ ticks = 11, labels = {}, lengthMm = 130, labelPt = 12, pxPerMm = 0 } = {}) {
    const pad = 9;
    const w = lengthMm + pad * 2;
    const axisY = 6;
    const h = axisY + 5 + labelPt * PT_MM + 2;
    let body = `<line x1="${pad}" y1="${axisY}" x2="${(pad + lengthMm).toFixed(2)}" y2="${axisY}" `
        + `stroke="#000" stroke-width="${(AXIS_PT * PT_MM).toFixed(3)}"/>`;
    const ly = axisY + 5 + labelPt * PT_MM * 0.8;
    for (let i = 0; i < ticks; i++) {
        const x = pad + (lengthMm * i) / (ticks - 1);
        body += `<line x1="${x.toFixed(2)}" y1="${axisY - 3}" x2="${x.toFixed(2)}" y2="${axisY + 3}" `
            + `stroke="#000" stroke-width="${(HAIR_PT * PT_MM).toFixed(3)}"/>`;
        if (labels[i] !== undefined) {
            body += `<text x="${x.toFixed(2)}" y="${ly.toFixed(2)}" text-anchor="middle" font-size="${(labelPt * PT_MM).toFixed(3)}" `
                + `font-weight="700" fill="#000">${esc(String(labels[i]))}</text>`;
        }
    }
    const dims = pxPerMm > 0 ? `width="${Math.round(w * pxPerMm)}" height="${Math.round(h * pxPerMm)}"`
        : `width="${w.toFixed(2)}mm" height="${h.toFixed(2)}mm"`;
    return `<svg class="pv-line" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(2)} ${h.toFixed(2)}" ${dims} `
        + `role="img" aria-label="Number line" style="display:block;margin:0 auto;max-width:100%;font-family:'Andika',sans-serif;">${body}</svg>`;
}

/**
 * The more/less number line: seven ticks a step apart with the given number in the middle (or as
 * near it as zero allows), and ONLY the given number labelled.
 */
export function moreLessLine(n, step) {
    const startK = Math.min(3, Math.floor(n / step));
    const lo = n - startK * step;
    return { ticks: 7, labels: { [startK]: fmt(n) }, lo };
}

/* --------------------------------------------------------------------------- P9 step 8 pictures */

/**
 * The strip of a hundreds chart around one number (ML-1 … ML-4's H1): a row of ten boxes (a step
 * of 1) or a column of three (a step of 10 or more). ONLY the given number is printed, in a box
 * outlined bold; every other box is empty, so the strip shows where to move and never what is
 * there (the old cross printed three neighbours and leaked the fourth).
 */
export function stripHTML(strip, { size = '1em' } = {}) {
    const bd = `border:${HAIR_PT}pt solid #000;`;
    const bold = `border:${AXIS_PT * 1.5}pt solid #000;`;
    const rows = (strip.rows || []).map(r => `<tr>${r.map(v => `<td style="${v === null ? bd : bold}width:2.6em;height:1.7em;`
        + `text-align:center;padding:0;">${v === null ? '' : fmt(v)}</td>`).join('')}</tr>`).join('');
    return `<span class="pv-strip" style="display:inline-block;font-size:${size};font-weight:700;color:#000;">`
        + `<table style="border-collapse:collapse;display:inline-table;color:#000;">${rows}</table></span>`;
}

/**
 * The shift chart (TX-1 … TX-4, PV-15): two rows of the place chart — the number in the top row,
 * an EMPTY answer row under it — with the place letters over the columns and the move named on
 * the arrow beside it. `showAnswer` writes the answer row (the key).
 */
export function shiftChartHTML(shift, { size = '1em', showAnswer = false, answerText = null, answerSlot = false, marks = null, headPt = 0 } = {}) {
    if (shift.dp > 0) return decimalShiftHTML(shift, { size, showAnswer, answerText, answerSlot, marks, headPt });
    const n = Number(shift.n), ans = Number(shift.ans);
    const width = Math.max(String(Math.trunc(n)).length, String(Math.trunc(ans)).length);
    const places = Array.from({ length: width }, (_, i) => 10 ** (width - 1 - i));
    const LET = { 1: 'O', 10: 'T', 100: 'H', 1000: 'Th', 10000: 'TTh', 100000: 'HTh', 1000000: 'M' };
    const bd = `border:${HAIR_PT}pt solid #000;`;
    const digitRow = (v, show) => {
        const s = String(v).padStart(width, ' ').slice(-width);
        return places.map((_, i) => `<td style="${bd}width:1.5em;height:1.5em;text-align:center;padding:0;">${show && s[i] !== ' ' ? s[i] : ''}</td>`).join('');
    };
    const heads = places.map(p => `<td style="text-align:center;font-size:0.55em;padding:0 0 0.2em;">${LET[p] || ''}</td>`).join('');
    // The answer row: the key's digits, or finished work's (`answerText`, digits only). As the
    // cell's ONE response (`answerSlot`) the row carries the answer slot's id.
    const ansDigits = answerText !== null && answerText !== undefined ? String(answerText).replace(/[^0-9]/g, '') : String(Math.trunc(ans));
    const showAns = showAnswer || (answerText !== null && answerText !== undefined);
    return `<span class="pv-shift" style="display:inline-flex;align-items:center;gap:0.5em;font-size:${size};font-weight:700;color:#000;">`
        + `<table style="border-collapse:collapse;display:inline-table;color:#000;"><tr>${heads}</tr><tr>${digitRow(Math.trunc(n), true)}</tr>`
        + `<tr${answerSlot ? ' data-ws-slot="answer" data-ws-shape="cell"' : ''}>${digitRow(ansDigits, showAns)}</tr></table>`
        + `<span style="font-size:0.8em;white-space:nowrap;">↓ ${esc(shift.label || '')}</span></span>`;
}

/**
 * The shift chart with decimal columns (`dp`: how many; `hi`: the highest place's zeros): T O . tth hth. The point
 * stands in its own narrow column of the answer row, printed, so the pupil writes digits only: 7 ÷ 10 is a 0 in the
 * ones and a 7 in the tenths. The columns never shrink (min-width), and the move is named once, in the equation over the
 * chart: a second "÷ 10" beside it squeezed the columns at L. `marks` ([{value, ink}], a Model's states) write the
 * answer row step by step. On screen each column of the answer row is a one-digit box (screen-cell.js shiftTwin).
 */
function decimalShiftHTML(shift, { size, showAnswer, answerText, answerSlot, marks = null, headPt = 0 }) {
    const LET = { 1: 'T', 0: 'O', '-1': 'tth', '-2': 'hth', '-3': 'thth' };   // (the letters of the value_ten_times chart)
    const bd = `border:${HAIR_PT}pt solid #000;`;
    const cols = [];
    for (let e = shift.hi; e >= -shift.dp; e--) { cols.push(e); if (e === 0) cols.push('.'); }
    const digitAt = (v, e) => {
        const [ip, fp = ''] = String(v).replace(/[^0-9. ]/g, '').split('.');
        return ((e >= 0 ? ip[ip.length - 1 - e] : fp[-e - 1]) || '').trim();
    };
    const w = (em) => `width:${em}em;min-width:${em}em;height:1.5em;text-align:center;padding:0;`;
    // (the outline is the heavier line, RP-40)
    const edge = (i, top) => `${top ? 'border-top' : 'border-bottom'}:${AXIS_PT}pt solid #000;${i === 0 ? `border-left:${AXIS_PT}pt solid #000;` : ''}${i === cols.length - 1 ? `border-right:${AXIS_PT}pt solid #000;` : ''}`;
    const row = (at, point) => cols.map((e, i) => (e === '.' ? `<td style="${bd}${edge(i, !point)}${w(0.5)}">${point ? '.' : ''}</td>` : `<td style="${bd}${edge(i, !point)}${w(1.3)}">${at(e)}</td>`)).join('');
    const heads = cols.map((e) => `<td style="text-align:center;font-size:${headPt ? `max(0.55em, ${headPt}pt)` : '0.55em'};padding:0 0 0.2em;">${e === '.' ? '' : LET[e] || ''}</td>`).join('');
    const own = answerText !== null && answerText !== undefined && answerText !== '';
    // (finished work that is a whole number fills its tenths: 80.0, never a bare "80.")
    const ownText = own && !/\.\d/.test(String(answerText)) ? `${String(answerText).replace(/\.$/, '')}.0` : answerText;
    const marked = (e) => {
        let d = '', grey = false;
        for (const mk of marks) { const x = digitAt(mk.value, e); if (x && (x !== d || mk.slot === 'ones')) { d = x; grey = mk.ink === 'trace'; } }
        return d && grey ? `<span class="ws-trace" data-ws-ink="trace" style="color:${INK.grey};">${d}</span>` : d;
    };
    const answer = row(marks ? marked : (e) => (showAnswer || own ? digitAt(own ? ownText : shift.ans, e) : ''), true);
    return `<span class="pv-shift pv-shift-dec" style="display:inline-block;font-size:${size};font-weight:700;color:#000;">`
        + `<table style="border-collapse:collapse;display:inline-table;color:#000;"><tr>${heads}</tr><tr>${row((e) => digitAt(shift.n, e), false)}</tr>`
        + `<tr${answerSlot ? ' data-ws-slot="answer" data-ws-shape="cell"' : ''}>${answer}</tr></table></span>`;
}

/**
 * The rounding table (RT, §13.8): Number, then one column per place; a cell that is null is an
 * empty box for the pupil. Heads at the zone-label size, numbers at working size.
 */
export function roundingTableHTML(rows, places, view, { size = '1em', headSize = '0.6em' } = {}) {
    const bd = `border:${HAIR_PT}pt solid #000;`;
    const show = (v) => (typeof v === 'number' ? fmt(v) : esc(String(v)));
    const head = `<tr><td style="${bd}padding:0.2em 0.5em;font-size:${headSize};">Number</td>`
        + places.map(p => `<td style="${bd}padding:0.2em 0.5em;font-size:${headSize};">Nearest ${fmt(p)}</td>`).join('') + '</tr>';
    const body = rows.map((n, r) => `<tr><td style="${bd}padding:0.15em 0.5em;text-align:center;">${show(n)}</td>`
        + places.map((_, c) => { const v = view[r][c]; return `<td style="${bd}min-width:3.4em;height:1.4em;padding:0.15em 0.5em;text-align:center;">${v === null || v === undefined ? '' : show(v)}</td>`; }).join('')
        + '</tr>').join('');
    return `<span class="pv-rtable" style="display:inline-block;font-size:${size};font-weight:700;color:#000;">`
        + `<table style="border-collapse:collapse;display:inline-table;color:#000;">${head}${body}</table></span>`;
}

/* =========================================================================== the template */

const pt = (v) => `${Number(v).toFixed(1)}pt`;
const answered = (ctx) => ctx.state === 'answered' || ctx.state === 'traced';
const RING = 'border:1.5pt solid #000;border-radius:999px;';

/** The place words to ring, the right one ringed on the key (the same row `pv` draws). */
function ringRow(ctx, items, correct) {
    // Finished work (state `wrong`: Error analysis, True or False?) rings the word it shows.
    const w = ctx.wrong || {};
    const on = ctx.state === 'wrong' ? new Set([String(w.slots && w.slots.answer !== undefined ? w.slots.answer : w.value)])
        : answered(ctx) ? new Set([String(correct)]) : new Set();
    const cells = items.map(w => `<span class="pv-choice" data-ws-slot="choice" data-ws-shape="ring" style="display:inline-block;`
        + `padding:0.8mm 2.2mm;margin:1mm 2mm;${on.has(String(w)) ? RING : 'border:1.5pt solid transparent;'}">${esc(w)}</span>`).join('');
    return `<div class="pv-ring-row" style="font-size:${pt(ctx.metrics.textPt + 2)};font-weight:700;text-align:center;line-height:1.6;">${cells}</div>`;
}

/** The support picture a payload asks for, at the cell's own working size. */
function picture(p, ctx) {
    const m = ctx.metrics;
    const center = (h) => `<div style="text-align:center;margin:1mm 0 2mm;">${h}</div>`;
    if (p.picture === 'chart') return center(placeChartHTML(p.n, { underline: p.place, size: pt(m.digitPt) }));
    if (p.picture === 'plain') return center(plainNumeralHTML(p.n, { underline: p.place, size: pt(m.digitPt) }));
    if (p.picture === 'hchart') return center(hundredsRowsHTML(p.rows[0], p.rows[1], { size: pt(m.zonePt) }));
    if (p.picture === 'strip') return center(stripHTML(p.strip || {}, { size: pt(m.zonePt + 2) }));
    if (p.picture === 'shift') return center(shiftChartHTML(p.shift || {}, { size: pt(m.digitPt * 0.8), showAnswer: answered(ctx) }));
    if (p.picture === 'line') {
        const len = { S: 120, M: 140, L: 150 }[ctx.size] || 140;
        return center(pvLineSVG({ ticks: p.ticks, labels: p.labels || {}, lengthMm: len, labelPt: m.zonePt }));
    }
    return '';
}

const baseOf = (p) => ({ template: 'pv', v: 1, payload: p.base || {} });

register('pv-support', {
    // The decimal shift chart writes its answer row one step at a time in a Model (the digits move, then the 0s are written).
    hasStepState: (p) => !!(p && p.picture === 'shift' && p.shift && p.shift.dp > 0),
    stepState(p, steps, k, ctx) {
        return this.render(p, Object.assign({}, ctx, { state: 'blank', shiftMarks: stepMarks(steps, k) }));
    },
    render(p, ctx) {
        const pic = picture(p, ctx);
        // identify: the ring row of place words under the picture (the `pv` place row, re-drawn
        // because `pv` only draws it under its own lettered numeral).
        if (p.picture === 'chart' || p.picture === 'plain') {
            if (p.base && p.base.kind === 'place') {
                // lf-placevalue r1 F4: with its "Value ____" line (writeValue) the place row is the `pv` cell's own, under
                // the support picture, so the ring, the value line and finished work read alike on every support.
                if (p.base.writeValue) return `<div class="pv-cell">${pic}${renderCell({ template: 'pv', v: 1, payload: { ...p.base, hideNumeral: true } }, ctx)}</div>`;
                return `<div class="pv-cell">${pic}${ringRow(ctx, p.base.words || [], p.base.keyValue)}</div>`;
            }
            // value (and its unit-form / notation frames, and the word-bank line): the `pv` cell
            // without its own lettered numeral, which the support picture replaces.
            const kind = p.base && (p.base.kind === 'blanks' || p.base.kind === 'place-bank') ? p.base.kind : 'frame';
            const frame = renderCell({ template: 'pv', v: 1, payload: { ...p.base, kind, showNumeral: false, hideNumeral: true } }, ctx);
            return `<div class="pv-cell">${pic}${frame}</div>`;
        }
        // × / ÷ 10, 100, 1,000 on the shift chart: ONE response (round-3: the pupil filled the
        // chart's answer row AND wrote the answer on a line). The equation is printed without a
        // slot, "304 × 10 =", and the chart's empty bottom row is where the answer is written; the
        // key writes it there, finished work shows its digits there.
        if (p.picture === 'shift') {
            const m = ctx.metrics;
            const w = ctx.wrong || {};
            const wrongText = ctx.state === 'wrong' ? String(w.slots && w.slots.answer !== undefined ? w.slots.answer : (w.value === undefined ? '' : w.value)) : null;
            const eq = String((p.base && p.base.frame) || '').replace(/_+\s*$/, '').trim();
            const eqHtml = `<div class="ws-eq pv-frame" style="font-weight:700;justify-content:center;font-size:${pt(m.digitPt)};">${esc(eq)}</div>`;
            const chart = shiftChartHTML(p.shift || {}, { size: pt(m.digitPt * 0.8), showAnswer: answered(ctx), answerText: wrongText, answerSlot: true, marks: ctx.shiftMarks || null, headPt: m.zonePt });
            return `<div class="pv-cell">${eqHtml}<div style="text-align:center;${p.shift && p.shift.dp > 0 ? 'padding:2mm 0 4.5mm' : 'margin:2mm 0 1mm'};">${chart}</div></div>`;
        }
        // more / less and the sort: the picture above the `pv` cell, unchanged.
        return `<div class="pv-cell">${pic}${renderCell(baseOf(p), ctx)}</div>`;
    },
    answerKey(p) {
        return cellAnswerKey(baseOf(p));
    },
    footprint(p, ctx) {
        const f = cellFootprint(baseOf(p), ctx) || {};
        const wide = p.picture === 'line' || p.picture === 'hchart' || (p.picture === 'strip' && p.strip && !p.strip.vertical) || f.maxCols === 1;
        return { ...f, wMm: wide ? 186 : (f.wMm || 93), maxCols: wide ? 1 : (f.maxCols || 2), measure: true };
    },
    inputs(p, ctx) {
        return cellInputs(baseOf(p), ctx);
    },
    layout(p) {
        const wide = p && (p.picture === 'line' || p.picture === 'hchart' || (p.base && p.base.kind === 'sort'));
        return { card: wide ? 'card-wide-visual' : 'card-simple', checker: 'value' };
    },
});

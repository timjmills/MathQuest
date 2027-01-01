// js/modules/sheet/cells/scale-line.js
// The `scale-line` template (lane numberline, 2027-01-01): whole numbers on a number line, number_sense:number_line_scales.
//
//   read      [ 70 ]            the answer box stands over the arrow; the arrow points down at a mark. The
//                |              number at the arrow is never printed (RP-1).
//                v
//      |--+--+--+--+--+--+--+--+--+--|->
//      0    20    40    60    80    100
//
//   missing   two or three of the numbers under the line are empty boxes, each joined to its mark by a thin line
//   mark      a number stands over the line; the pupil draws the arrow (screen: taps the line)
//   estimate  the two end numbers and no marks between; the answer is a range (exact ± one tenth of the line)
//
// The line     full width (one column): 1.5 pt, an arrowhead at the right end, and at the left end when the line does not
//              start at 0 (RP-50). A numbered mark is 5 mm tall at 1.5 pt, any other mark 3 mm at 0.75 pt.
// The numerals labelPt(): 16 / 20 pt (M / L) on lines to 10, 50 and 100; 13 / 15 pt on lines to 20 (21 marks) and from
//              1,000 up. They never shrink. Where they would touch they thin out: every 2nd or every 5th mark. The
//              choice is made once from size L, so M, L and the screen number the same marks (GATE paper = screen).
// The hints    `help: 'space'` the strip "One space = [ ]" (working, never graded); 'half' a mark in the middle with the
//              word "halfway". A Guided or Model cell (scaffoldLevel >= 2) shows the hint of its task; a Test never does.
//
// payload: {task, lo, hi, step, n, every, at, blanks: [tick...], digits, help, range: [lo, hi] (estimate)}
//   `at` is a tick index (0..n); an estimate has n = 20 places that are never drawn. `every`: a number on every k-th mark
//   (1, 2, 5), 0 = the two ends only.
//
// Pure module (SCC-01): no window, no DOM, no state, no Math.random.

import { register } from '../registry.js';
import { esc } from '../cell.js';
import { L, P, B, INK, GREY, PT_MM, n2, root, textPt, zonePt, digitPt, isTwin, sizeOf, inkOf, KEY_FEATURES } from './k2kit.js';
import { blankWidth } from '../tokens.js';

export const SCALE_TEMPLATE = 'scale-line';
export const SCALE_TASKS = Object.freeze(['read', 'missing', 'mark', 'estimate']);

const W = 172;                                    // the drawing's width, mm (M and L: one full-width column)
const HEAVY = n2(1.5 * PT_MM), HAIR = n2(0.75 * PT_MM);
const BOX_H = { M: 13, L: 15 };
const TWIN_H = 14;                                // the screen box (never under 48 px)
const ARROW = { M: 9, L: 10 };                    // the arrow's length
const GAP = 1.5;                                  // the least white between two numerals
/** Andika's advances in em, measured: a digit, a comma. */
const DIGIT_EM = 0.586, COMMA_EM = 0.317;

export const fmtN = (v) => (Math.abs(v) >= 1000 ? Number(v).toLocaleString('en-US') : String(v));
/** The width of a numeral in mm at a point size. */
export const numeralMm = (v, pt) => { const s = fmtN(v); let em = 0; for (const c of s) em += c === ',' ? COMMA_EM : DIGIT_EM; return em * pt * PT_MM; };
/** The numerals' size under the line: one size for a "Numbers to" choice, never shrunk to fit. */
export const labelPt = (p, size) => {
    const big = p.digits <= 3 && p.band !== 20 && p.band <= 100;
    return size === 'M' ? (big ? 16 : 13) : (big ? 20 : 15);
};
const sizeKey = (ctx) => (isTwin(ctx) ? 'L' : sizeOf(ctx) === 'M' ? 'M' : 'L');

/** Where the line lies: x of a tick (or a fraction of it) in mm. Same margins both sides, from the widest end numeral. */
function frame(p, size) {
    const pt = labelPt(p, size);
    const half = Math.max(numeralMm(p.lo, pt), numeralMm(p.band, pt)) / 2;
    const m = Math.max(8, half + 0.5);
    const len = W - 2 * m;
    return { m, len, X: (i) => m + (i * len) / p.n };
}

/**
 * The marks that carry a numeral: every `every`-th one and the two ends, thinned (1 -> 2 -> 5 -> the ends) until no two
 * numerals come closer than GAP at size L. Never the asked mark of an arrow or a mark item, never an empty box.
 */
export function shownTicks(p) {
    const { X } = frame(p, 'L');
    const pt = labelPt(p, 'L');
    const v = (i) => p.lo + i * p.step;
    const set = (k) => { const s = []; for (let i = 0; i <= p.n; i++) if (i === 0 || i === p.n || (k && i % k === 0)) s.push(i); return s; };
    const fits = (s) => s.every((i, j) => j === 0 || X(i) - X(s[j - 1]) >= (numeralMm(v(i), pt) + numeralMm(v(s[j - 1]), pt)) / 2 + GAP);
    let s = set(0);
    if (p.task !== 'estimate') for (const k of [1, 2, 5]) if (p.every && k >= p.every && p.n % k === 0 && fits(set(k))) { s = set(k); break; }
    const hide = new Set(p.task === 'missing' ? p.blanks : [p.at]);
    return s.filter((i) => !hide.has(i));
}

/** The width of an answer box: from the digits the line can ask for, never from this answer (L-LEAK). */
const boxWmm = (p, size) => blankWidth(p.digits, size, p.digits > 6 ? 2 : p.digits > 3 ? 1 : 0);
/** May these ticks be boxes side by side? (the generator asks; judged at L, where boxes are widest) */
export function blanksFit(p, blanks) {
    const { X } = frame(p, 'L');
    const w = boxWmm(p, 'L');
    return blanks.every((i, j) => j === 0 || X(i) - X(blanks[j - 1]) >= w + 3);
}

const line = (x1, y1, x2, y2, w, c = INK, a = '') => `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="${c}" stroke-width="${w}"${a}/>`;
const text = (x, y, s, pt, c = INK, w = 400, a = '') => `<text x="${n2(x)}" y="${n2(y)}" text-anchor="middle" font-size="${n2(pt * PT_MM)}" font-weight="${w}" font-family="Andika, sans-serif" fill="${c}"${a}>${esc(s)}</text>`;
/** A down arrow with a solid head, its tip at (x, y). */
const arrow = (x, y, len, c = INK, a = '') => `<g data-sl-arrow="1"${a}>${line(x, y - len, x, y - 3, HEAVY, c)}<path d="M${n2(x)} ${n2(y)} l-1.8 -3.8 h3.6 z" fill="${c}"/></g>`;

/** Which hint the cell shows: '', 'space' or 'half'. */
function helpOf(p, ctx) {
    if (ctx.scaffoldLevel === 0) return '';
    const own = p.task === 'estimate' ? 'half' : 'space';
    if (ctx.slHelp) return own;
    if (p.help === 'space' || p.help === 'half') return p.task === 'estimate' ? 'half' : p.help;
    return Number(ctx.scaffoldLevel) >= 2 ? own : '';
}

function render(p, ctx) {
    const twin = isTwin(ctx);
    const size = sizeKey(ctx);
    const pt = labelPt(p, size);
    const { m, len, X } = frame(p, size);
    const val = (i) => p.lo + i * p.step;
    const state = ctx.state || 'blank';
    const ink = inkOf(ctx);
    const col = ink === 'trace' ? GREY : INK;
    const wrong = state === 'wrong' ? (ctx.wrong || {}) : null;
    const wslot = (id) => (wrong && wrong.slots && wrong.slots[id] !== undefined ? String(wrong.slots[id]) : '');
    const help = helpOf(p, ctx);
    const work = ctx.slWork || {};

    // ---- the line itself
    const aLen = ARROW[size];
    const arcs = work.space || work.count;
    const y = p.task === 'missing' ? (arcs ? 7 : 3.5) : aLen + 2.8;
    let g = line(m - (p.lo === 0 ? 0 : 4), y, W - m + 4, y, HEAVY, INK, ' data-sl-axis="1"');
    g += `<path d="M${n2(W - m + 6.5)} ${n2(y)} l-3.2 -1.5 v3 z" fill="${INK}"/>`;
    if (p.lo !== 0) g += `<path d="M${n2(m - 6.5)} ${n2(y)} l3.2 -1.5 v3 z" fill="${INK}"/>`;
    const shown = new Set(shownTicks(p));
    const baseY = y + 3 + pt * PT_MM * 0.95;
    for (let i = 0; i <= p.n; i++) {
        const end = i === 0 || i === p.n;
        if (p.task === 'estimate' && !end) continue;
        const tall = shown.has(i) || end;
        g += line(X(i), y - (tall ? 2.5 : 1.5), X(i), y + (tall ? 2.5 : 1.5), tall ? HEAVY : HAIR, INK, ` data-sl-tick="${i}"`);
        if (shown.has(i)) g += text(X(i), baseY, fmtN(val(i)), pt, INK, 400, ' data-sl-label="1"');
    }
    let h = baseY + 1.6;
    if (help === 'half') {
        const mid = m + len / 2;
        if (p.task === 'estimate') g += line(mid, y - 2.5, mid, y + 2.5, HAIR, INK, ' data-sl-half="1"');
        const under = p.task === 'estimate' ? baseY : baseY + zonePt(ctx) * PT_MM + 1.4;
        g += text(mid, under, 'halfway', Math.max(textPt(ctx), 12), INK, 400, ' data-ws-hint="fade"');
        h = Math.max(h, under + 1.8);
    }
    // ---- the model's working: an arc over one space, then over every space counted (RP-52)
    const target = p.task === 'missing' ? p.blanks[0] : p.at;
    if (arcs && p.task !== 'estimate') {
        const upTo = work.count ? target : 1;
        for (let i = 0; i < upTo; i++) {
            const c = (i === 0 ? (work.space || work.count) : work.count) === 'trace' ? GREY : INK;
            const r = Math.min(4.2, len / p.n / 2);
            g += `<path data-sl-hop="1" d="M${n2(X(i))} ${n2(y - 2.7)} C${n2(X(i) + 1)} ${n2(y - 2.7 - r)} ${n2(X(i + 1) - 1)} ${n2(y - 2.7 - r)} ${n2(X(i + 1))} ${n2(y - 2.7)}" fill="none" stroke="${c}" stroke-width="${HAIR}"/>`;
        }
    }
    // ---- the arrow
    const tip = y - (p.task === 'estimate' ? 1 : 2.8);
    if (p.task === 'read' || p.task === 'estimate') g += arrow(X(p.at), tip, aLen);
    const boxW = boxWmm(p, size), boxH = twin ? TWIN_H : BOX_H[size];
    if (p.task === 'missing') for (const i of p.blanks) g += line(X(i), y + 3.2, X(i), h + 1, HAIR, INK, ` data-sl-lead="${i}"`);
    if (p.task === 'missing') h += 1;
    const svg = `<svg class="sl-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${n2(h)}" role="img" aria-label="Number line from ${fmtN(p.lo)} to ${fmtN(p.hi)}${p.task === 'estimate' ? '' : ` in ${p.n} equal spaces`}" style="display:block;width:100%;height:auto;overflow:visible;">${g}</svg>`;

    // ---- a writing box, centred on its mark and kept inside the drawing
    const box = (id, i, value, expect, hook) => {
        const cx = Math.max(boxW / 2, Math.min(W - boxW / 2, X(i)));
        const face = `position:absolute;top:0;left:${n2((cx / W) * 100)}%;transform:translateX(-50%);box-sizing:border-box;display:flex;align-items:center;justify-content:center;`
            + `width:${L(ctx, boxW)};height:${twin ? `max(48px, ${L(ctx, boxH)})` : L(ctx, boxH)};border:${B(ctx, 1.5)} solid ${INK};border-radius:${L(ctx, 1.25)};background:#fff;`
            + `font-size:${P(ctx, twin ? 22 : digitPt(ctx))};font-weight:700;line-height:1;color:${value ? col : INK};white-space:nowrap;${KEY_FEATURES}`;
        const h2 = !twin ? '' : hook === 'blank' ? ' data-mq-blank="box"' : ` data-mq-cell="1" data-mq-w="${p.digits}" data-mq-label="${esc(id === 'answer' ? 'answer' : `box ${Number(id.slice(1)) + 1}`)}"`;
        return `<span class="sl-box" data-ws-slot="${id}" data-ws-shape="box"${value && ink ? ` data-ws-ink="${ink}"` : ''}${h2} style="${face}">${esc(value)}</span>`;
    };
    const rowH = twin ? `max(48px, ${L(ctx, boxH)})` : L(ctx, boxH);
    const row = (inner, extra = '') => `<div class="sl-row" style="position:relative;height:${rowH};${extra}">${inner}</div>`;
    const shownVal = (id, v) => (wrong ? (wslot(id) !== '' ? fmtN(Number(wslot(id))) : '') : ink ? fmtN(v) : '');

    let body = '';
    if (p.task === 'missing') {
        const cells = p.blanks.map((i, k) => box(`b${k}`, i, shownVal(`b${k}`, val(i)), val(i), 'cell')).join('');
        body = svg + row(cells);
    } else if (p.task === 'mark') {
        const at = wrong ? Math.round((Number(wslot('answer')) - p.lo) / p.step) : p.at;
        const drawn = ink && Number.isFinite(at) ? arrow(X(at), tip, aLen, col) : '';
        const layer = `<svg class="sl-draw" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${n2(h)}" aria-hidden="true" data-ws-slot="answer" data-ws-shape="draw"${ink ? ` data-ws-ink="${ink}"` : ''} style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;">${drawn}</svg>`;
        const num = `<div class="sl-num" style="font-size:${P(ctx, twin ? 24 : digitPt(ctx))};font-weight:700;line-height:1.1;${KEY_FEATURES}">${fmtN(val(p.at))}</div>`;
        const data = twin ? ` data-mq-model="scale-line" data-sl-lo="${p.lo}" data-sl-step="${p.step}" data-sl-n="${p.n}" data-sl-x0="${n2(m / W)}" data-sl-x1="${n2(1 - m / W)}" data-sl-tip="${n2(tip / h)}"` : '';
        body = `${num}<div class="sl-line"${data} style="position:relative;">${svg}${layer}</div>`;
    } else {
        const v = val(p.at);
        let note = '';
        if (p.task === 'estimate' && !wrong && ink) {
            // the range stands beside the box, on the side with room: out of the flow, so the key keeps the page's rows
            const right = X(p.at) < W / 2;
            const edge = n2((Math.max(boxW / 2, Math.min(W - boxW / 2, X(p.at))) + (right ? 1 : -1) * (boxW / 2 + 2)) / W * 100);
            note = `<span class="sl-range" data-ws-note="range" style="position:absolute;top:50%;${right ? `left:${edge}%` : `right:${n2(100 - edge)}%`};transform:translateY(-50%);font-size:${P(ctx, textPt(ctx))};white-space:nowrap;color:${INK};">${fmtN(p.range[0])} to ${fmtN(p.range[1])} is right</span>`;
        }
        body = row(box('answer', p.at, shownVal('answer', v), v, 'blank') + note) + svg;
    }
    if (help === 'space') {
        const sv = (ink && !wrong) || work.space ? fmtN(p.step) : '';
        const sInk = work.space || ink;
        const sw = Math.max(16, numeralMm(p.step, textPt(ctx) + 3) + 5);
        const face = `box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:${twin ? `max(64px, ${L(ctx, sw)})` : L(ctx, sw)};height:${twin ? '44px' : L(ctx, 10)};border:${B(ctx, 0.75)} solid ${INK};border-radius:${L(ctx, 1.25)};background:#fff;font-weight:700;color:${sInk === 'trace' ? GREY : INK};font-family:'Andika','Open Sans',sans-serif;font-size:${P(ctx, textPt(ctx) + 3)};text-align:center;`;
        const slot = twin
            ? `<input type="text" class="mq-wwork" data-mq-kind="number" data-mq-expect="${p.step}" data-ws-graded="0" inputmode="numeric" maxlength="${Math.max(2, fmtN(p.step).length)}" autocomplete="off" spellcheck="false" aria-label="one space" style="${face}padding:0;margin:0;">`
            : `<span data-ws-slot="space" data-ws-shape="box" data-ws-graded="0"${sv ? ` data-ws-ink="${sInk}"` : ''} style="${face}">${sv}</span>`;
        body += `<div class="sl-space" data-ws-hint="fade" style="display:flex;justify-content:center;align-items:center;gap:${L(ctx, 2)};margin-top:${L(ctx, 2)};font-size:${P(ctx, textPt(ctx))};font-weight:700;line-height:1;"><span>One space =</span>${slot}</div>`;
    }
    const join = p.task === 'missing' ? ' data-mq-join=", "' : '';
    return root(ctx, `sl-cell sl-${p.task}`, `<div class="sl" style="width:${L(ctx, W)};max-width:100%;margin:0 auto;">${body}</div>`, { attrs: ` data-read${join}` });
}

/** The answer as the host compares it: plain digits, two or three numbers joined ", ". */
export const scaleAnswer = (p) => (p.task === 'missing' ? p.blanks.map((i) => String(p.lo + i * p.step)).join(', ') : String(p.lo + p.at * p.step));
/** The answer as the key prints it. */
export const scaleDisplay = (p) => {
    const v = (i) => fmtN(p.lo + i * p.step);
    if (p.task === 'missing') return p.blanks.map(v).join('; ');
    return p.task === 'estimate' ? `about ${v(p.at)}: ${fmtN(p.range[0])} to ${fmtN(p.range[1])} is right` : v(p.at);
};

register(SCALE_TEMPLATE, {
    render,
    answerKey(p) {
        const value = scaleAnswer(p);
        const slots = {};
        if (p.task === 'missing') p.blanks.forEach((i, k) => { slots[`b${k}`] = { value: String(p.lo + i * p.step), graded: true }; });
        else slots.answer = { value, graded: true };
        return { value, display: scaleDisplay(p), slots };
    },
    footprint() { return { wMm: W + 6, hMm: null, measure: true, factLike: false, maxCols: 1, denseRoom: 1, inPlace: true }; },
    inputs(p) {
        if (p.task === 'missing') return p.blanks.map((_, k) => ({ id: `b${k}`, kind: 'number', shape: 'box', graded: true, order: k, scopes: ['full', 'answer-only'] }));
        return [{ id: 'answer', kind: p.task === 'mark' ? 'choice' : 'number', shape: p.task === 'mark' ? 'draw' : 'box', graded: true, order: 0, scopes: ['full', 'answer-only'] }];
    },
    layout(p) { return { card: 'card-wide-visual', checker: p && p.task === 'missing' ? 'list' : 'number', requiresVisual: true }; },
    /**
     * The model's drawing after step k (providers/number-line.js): the ends; one space (one arc, its worth in the strip);
     * the spaces counted (an arc over each); the answer. The newest marks are grey.
     */
    stepState(p, steps, k, ctx) {
        const n = Array.isArray(steps) && steps.length ? steps.length : 4;
        const last = k >= n - 1;
        const ink = (s) => (k === s ? 'trace' : k > s ? 'solid' : '');
        const c = Object.assign({}, ctx, { slHelp: true, state: last ? 'traced' : 'blank', slWork: n >= 4 ? { space: ink(1), count: ink(2) } : {} });
        return this.render(p, c);
    },
});

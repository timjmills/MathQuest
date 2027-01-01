// js/modules/sheet/cells/scale-line.js
// The `scale-line` template (lane numberline, 2027-01-01): whole numbers on a number line, number_sense:number_line_scales.
//
//   read      [ 70 ]            the answer box stands over the arrow; the arrow points down at a mark. The
//                |              number at the arrow is never printed (RP-1).
//                v
//      |--+--+--+--+--+--+--+--+--+--|->
//      0    20    40    60    80    100
//
//   missing   two or three boxes stand over the line, each joined to its mark by a thin line; those marks have no number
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
import { L, P, D, B, INK, GREY, PT_MM, n2, root, textPt, zonePt, digitPt, isTwin, sizeOf, inkOf, KEY_FEATURES, k2StepCtx } from './k2kit.js';
import { blankWidth } from '../tokens.js';

export const SCALE_TEMPLATE = 'scale-line';
export const SCALE_TASKS = Object.freeze(['read', 'missing', 'mark', 'estimate']);

const FULL_W = 176;                               // the drawing's width, mm (M and L: one full-width column)
const PANEL_W = 160;                              // and inside a Reason It panel (A over B): a shorter line, the same type sizes
const widthOf = (p) => (p.gapMm ? PANEL_W : FULL_W);
const HEAVY = n2(1.5 * PT_MM), HAIR = n2(0.75 * PT_MM);
const BOX_H = { M: 13, L: 15 };
const TWIN_H = 14;                                // the screen box (never under 48 px)
const ARC_H = 3.4;                                // the height of a model's arcs, mm
const ARROW = { M: 8, L: 8 };                     // the arrow's length
const gapAt = (pt) => Math.max(2, 0.4 * pt * PT_MM);   // the least white between two numerals: 0.4 em, so "90 100" never reads 90100
/** Andika's advances in em, measured: a digit, a comma. */
const DIGIT_EM = 0.586, COMMA_EM = 0.317;

export const fmtN = (v) => (Math.abs(v) >= 1000 ? Number(v).toLocaleString('en-US') : String(v));
/** The width of a numeral in mm at a point size. */
export const numeralMm = (v, pt) => { const s = fmtN(v); let em = 0; for (const c of s) em += c === ',' ? COMMA_EM : DIGIT_EM; return em * pt * PT_MM; };
/**
 * The numerals under the line are what the pupil reads, so they are working digits (RP-50; lead rulings 2027-01-01): 22 pt at M and
 * 28 pt at L, never under 18 / 22 pt, `gapAt` between them. Where they would come closer:
 *   a line to 100 or less, and a line of 5 spaces, takes a smaller size of the ladder first;
 *   every other line thins out first (every mark, every 2nd, every 5th);
 *   a line of 5 spaces whose numerals do not fit at 18 / 22 pt is numbered at its two ends only.
 * One size for a whole choice of "Numbers to" and "The line" (`scaleFit`, asked by the generator, carried as `fit`), so a page's rows
 * never change size. Judged at L: both sizes carry the same numerals.
 */
const LABEL_PT = [{ M: 22, L: 28 }, { M: 20, L: 26 }, { M: 19, L: 24 }, { M: 18, L: 22 }];
const LAST = LABEL_PT.length - 1;
const ticksEvery = (p, k) => { const s = []; for (let i = 0; i <= p.n; i++) if (i === 0 || i === p.n || (k && i % k === 0)) s.push(i); return s; };
const fitsAt = (p, s, pt) => {
    const { X } = lineAt(p, pt), v = (i) => p.lo + i * p.step;
    return s.every((i, j) => j === 0 || X(i) - X(s[j - 1]) >= (numeralMm(v(i), pt) + numeralMm(v(s[j - 1]), pt)) / 2 + gapAt(pt));
};
/** The fullest numbering that fits at a point size: every mark 1, every 2nd 2, every 5th 5, the two ends 0. */
const fullest = (p, pt) => (p.task === 'estimate' || !p.every ? 0
    : [1, 2, 5].find((k) => k >= p.every && k < p.n && p.n % k === 0 && fitsAt(p, ticksEvery(p, k), pt)) || 0);
/** The step of the ladder one line would take by itself. */
function stepOf(p) {
    const at = (k) => LABEL_PT.findIndex((z) => fitsAt(p, ticksEvery(p, k), z.L));
    const sizeFirst = p.hi <= 100 || p.n === 5;
    const k = sizeFirst ? fullest(p, LABEL_PT[LAST].L) : 0;
    const i = sizeFirst ? at(k) : p.every && p.task !== 'estimate' ? LABEL_PT.findIndex((z) => fullest(p, z.L)) : at(0);
    return i < 0 ? LAST : i;
}
/** One step of the ladder for a page that may draw any of these lines: [full width, Reason It panel]. */
export const scaleFit = (lines, every = 1) => [0, 1].map((panel) => Math.max(0, ...lines.map((l) => stepOf({ task: 'read', every, lo: l.lo, hi: l.hi, n: l.n, step: l.step, gapMm: panel }))));
function labelling(p) {
    const own = Array.isArray(p.fit) ? p.fit[p.gapMm ? 1 : 0] : stepOf(p);
    const size = LABEL_PT[own] || LABEL_PT[LAST];
    return { size, every: fullest(p, size.L) };
}
export const labelPt = (p, size) => labelling(p).size[size === 'M' ? 'M' : 'L'];
const sizeKey = (ctx) => (isTwin(ctx) ? 'L' : sizeOf(ctx) === 'M' ? 'M' : 'L');

/**
 * On screen the same numerals, larger where they still fit: the one-question hosts' digit floors are 56 px (41 pt on a card's line)
 * and 48 px (35 pt). The line keeps 120 mm and its boxes keep their room. The worksheet's cards keep the page's one size (--sl-pt,
 * css/screen-cell.css).
 */
function twinPt(p) {
    const s = ticksEvery(p, labelling(p).every);
    return [41, 38, 35, 32, 30, 28, 26, 24].find((pt) => pt > labelPt(p, 'L') && fitsAt(p, s, pt) && lineAt(p, pt).len >= 120 && (p.task !== 'missing' || blanksFit(p, p.blanks, pt))) || labelPt(p, 'L');
}

/** Where the line lies: x of a tick in mm. Each margin holds half its end numeral, and the arrowhead. */
function lineAt(p, pt) {
    const W = widthOf(p);
    const m = Math.max(p.lo === 0 ? 6 : 7, numeralMm(p.lo, pt) / 2 + 0.5);
    const e = W - Math.max(7, numeralMm(p.hi, pt) / 2 + 0.5);
    return { W, m, e, len: e - m, X: (i) => m + (i * (e - m)) / p.n };
}
const frame = (p, size) => lineAt(p, labelPt(p, size));

/**
 * The marks that carry a numeral (`labelling`), less the asked mark of an arrow or a mark item and the marks under empty boxes.
 */
export function shownTicks(p, all = false) {
    const s = ticksEvery(p, labelling(p).every);
    if (all) return s;
    const hide = new Set(p.task === 'missing' ? p.blanks : [p.at]);
    // "Draw an arrow to the number": one gap in a full row of numerals would BE the answer (L-LEAK). Other marks lose their numeral
    // too, chosen from the line and the place, so the pupil counts spaces to find it.
    if (p.task === 'mark' && p.every === 1 && s.includes(p.at)) {
        const rest = s.filter((i) => i !== 0 && i !== p.n && i !== p.at);
        const more = rest.length >= 6 ? 3 : rest.length >= 2 ? 1 : p.at % 2;   // (one numeral between the ends: gone for half the places, so its gap tells nothing)
        for (let k = 0, j = (p.at * 2 + 1) % (rest.length || 1); k < more; k++) { hide.add(rest[j]); rest.splice(j, 1); j = (j + 2) % (rest.length || 1); }
    }
    return s.filter((i) => !hide.has(i));
}

/** The width of an answer box: from the digits the line can ask for, never from this answer (L-LEAK). */
const boxWmm = (p, size) => blankWidth(p.digits, size, p.digits > 6 ? 2 : p.digits > 3 ? 1 : 0);
/** May these ticks be boxes side by side? (the generator asks; judged at L, where boxes are widest) */
export function blanksFit(p, blanks, pt = labelPt(p, 'L')) {
    const { X } = lineAt(p, pt);
    const w = boxWmm(p, 'L');
    return blanks.every((i, j) => j === 0 || X(i) - X(blanks[j - 1]) >= w + 5);   // (5 mm: an error page's letter stands between two boxes)
}

/** A box over the first marks starts this far inside the drawing: clear of the question's number in the cell's corner (CL-40). */
const edgeMm = (p) => (p.gapMm ? 0 : 3);

/** Where an error page's "<Name> wrote:" stands: the centre of the first box (or the printed number), mm from the drawing's left. */
export function workCentreMm(p, size) {
    const { W, X } = frame(p, size);
    const half = Math.max(boxWmm(p, size) / 2, 14);
    return p.task === 'mark' ? W / 2 : n2(Math.max(half, boxWmm(p, size) / 2 + edgeMm(p), Math.min(W - half, X(p.task === 'missing' ? p.blanks[0] : p.at))));
}

/** The task in words, printed in the cell when a page mixes tasks (the library's strings, sheet/contract.js). */
const DO = { read: 'Write the number at the arrow.', missing: 'Write the missing numbers.', mark: 'Draw an arrow to the number.', estimate: 'Estimate. Write the number at the arrow.' };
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
    const pt = twin ? twinPt(p) : labelPt(p, size);
    const { W, m, e, len, X } = lineAt(p, pt);
    const big = twin && pt > labelPt(p, 'L') ? ` data-sl-big="1" style="--sl-pt:${n2(labelPt(p, 'L') * PT_MM)}px"` : '';
    const val = (i) => p.lo + i * p.step;
    const state = ctx.state || 'blank';
    const ink = inkOf(ctx);
    const col = ink === 'trace' ? GREY : INK;
    const wrong = state === 'wrong' ? (ctx.wrong || {}) : null;
    // (a role may hand the wrong work as slots or as one value, with or without the commas of running text)
    const parts = wrong ? String(wrong.value === undefined || wrong.value === null ? '' : wrong.value).split(/\s*;\s*|,\s+/) : [];
    const wslot = (id) => String(wrong && wrong.slots && wrong.slots[id] !== undefined ? wrong.slots[id] : parts[id === 'answer' ? 0 : Number(id.slice(1))] || '').replace(/,/g, '');
    const help = ctx.slWork && p.task !== 'estimate' ? '' : helpOf(p, ctx);
    const model = ctx.slWork || null;                                  // a model's state: arcs over the spaces, no strip
    const work = model || {};

    // ---- the line itself
    const aLen = ARROW[size] - (p.gapMm || (ctx.chart && ctx.slWork) ? 3 : 0);
    const arcs = work.space || work.count;
    // (a model's line leaves room for what one space is worth, over its first arc and clear of the boxes)
    const y = Math.max((p.task === 'missing' && !model ? 5 : aLen) + 2.8, arcs ? 2.7 + ARC_H + 0.9 + zonePt(ctx) * PT_MM * 0.75 : 0);
    let g = line(m - (p.lo === 0 ? 0 : 4), y, e + 4, y, HEAVY, INK, ' data-sl-axis="1"');
    g += `<path d="M${n2(e + 6.5)} ${n2(y)} l-3.2 -1.5 v3 z" fill="${INK}"/>`;
    if (p.lo !== 0) g += `<path d="M${n2(m - 6.5)} ${n2(y)} l3.2 -1.5 v3 z" fill="${INK}"/>`;
    const shown = new Set(shownTicks(p)), full = new Set(shownTicks(p, true));
    const baseY = y + 4 + pt * PT_MM * 0.74;             // (a digit is 0.74 of its size tall: its top stands 1.5 mm under the mark)
    for (let i = 0; i <= p.n; i++) {
        const end = i === 0 || i === p.n;
        if (p.task === 'estimate' && !end) continue;
        // (the asked mark is as tall as if it had its number: its size never tells which mark is asked)
        const tall = shown.has(i) || end || (p.every === 1 && full.has(i));
        g += line(X(i), y - (tall ? 2.5 : 1.5), X(i), y + (tall ? 2.5 : 1.5), tall ? HEAVY : HAIR, INK, ` data-sl-tick="${i}"`);
        if (shown.has(i)) g += text(X(i), baseY, fmtN(val(i)), pt, INK, 400, ` data-sl-label="1"${big}`);
    }
    let h = baseY + 1.9;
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
            const r = Math.min(ARC_H, len / p.n / 2);
            g += `<path data-sl-hop="1" d="M${n2(X(i))} ${n2(y - 2.7)} C${n2(X(i) + 1)} ${n2(y - 2.7 - r)} ${n2(X(i + 1) - 1)} ${n2(y - 2.7 - r)} ${n2(X(i + 1))} ${n2(y - 2.7)}" fill="none" stroke="${c}" stroke-width="${HAIR}"/>`;
        }
        // what one space is worth, over the first arc (on its own step grey, then black)
        g += text(Math.max(X(0.5), numeralMm(p.step, zonePt(ctx)) / 2), y - 2.7 - Math.min(ARC_H, len / p.n / 2) - 0.4, fmtN(p.step), zonePt(ctx), work.space === 'trace' ? GREY : INK, 700, ' data-sl-worth="1"');
    }
    // ---- the arrow
    const tip = y - (p.task === 'estimate' ? 1 : 2.8);
    if (p.task === 'read' || p.task === 'estimate') g += arrow(X(p.at), tip, aLen);
    // (in a Reason It panel the box holds a printed number, never the pupil's writing: lower, so the page holds two problems)
    const boxW = boxWmm(p, size), boxH = twin ? TWIN_H : BOX_H[size] - (p.gapMm && !model ? 2 : ctx.chart && model ? 3 : 0);
    if (p.task === 'missing' && !(ctx.chart && model && state === 'blank')) for (const i of p.blanks) g += line(X(i), 0, X(i), y - 1.5, HAIR, INK, ` data-sl-lead="${i}"`);
    const svg = `<svg class="sl-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${n2(h)}" role="img" aria-label="Number line from ${fmtN(p.lo)} to ${fmtN(p.hi)}${p.task === 'estimate' ? '' : ` in ${p.n} equal spaces`}" style="display:block;width:100%;height:auto;overflow:visible;">${g}</svg>`;

    // ---- a writing box, centred on its mark and kept inside the drawing (on paper in the row's flow: the box is the cell's first ink)
    let lastX = 0;
    const box = (id, i, value, expect, hook) => {
        const cx = Math.max(boxW / 2 + edgeMm(p), Math.min(W - boxW / 2, X(i)));
        const place = twin ? `position:absolute;top:0;left:${n2((cx / W) * 100)}%;transform:translateX(-50%);` : `position:relative;flex:none;margin-left:${n2(((cx - boxW / 2 - lastX) / W) * 100)}%;`;
        lastX = cx + boxW / 2;
        const face = `${place}box-sizing:border-box;display:flex;align-items:center;justify-content:center;`
            + `width:${twin ? `max(48px, ${n2((boxW / W) * 100)}%)` : L(ctx, boxW)};height:${twin ? `max(48px, ${L(ctx, boxH)})` : L(ctx, boxH)};border:${B(ctx, 1.5)} solid ${INK};border-radius:${L(ctx, 1.25)};background:#fff;`
            + `font-size:${P(ctx, twin ? 22 : digitPt(ctx))};font-weight:700;line-height:1;color:${value ? col : INK};white-space:nowrap;${KEY_FEATURES}`;
        const h2 = !twin ? '' : hook === 'blank' ? ' data-mq-blank="box"' : ` data-mq-cell="1" data-mq-w="${p.digits}" data-mq-label="${esc(id === 'answer' ? 'answer' : `box ${Number(id.slice(1)) + 1}`)}"`;
        return `<span class="sl-box" data-ws-slot="${id}" data-ws-shape="box"${value && ink ? ` data-ws-ink="${ink}"` : ''}${h2} style="${face}">${esc(value)}</span>`;
    };
    const rowH = twin ? `max(48px, ${L(ctx, boxH)})` : L(ctx, boxH);
    const row = (inner, extra = '') => `<div class="sl-row" style="position:relative;${twin ? '' : 'display:flex;'}height:${rowH};${extra}">${inner}</div>`;
    const shownVal = (id, v) => (wrong ? (wslot(id) !== '' ? fmtN(Number(wslot(id))) : '') : ink ? fmtN(v) : '');

    // (on the lesson chart the steps before the answer is written show no box: the line and its arcs are what the step is about,
    // and the chart holds its three drawings at their own size)
    const noBox = !!ctx.chart && !!model && state === 'blank';
    let body = '';
    if (p.task === 'missing') {
        const cells = noBox ? '' : p.blanks.map((i, k) => box(`b${k}`, i, shownVal(`b${k}`, val(i)), val(i), 'cell')).join('');
        body = (noBox ? '' : row(cells)) + svg;
    } else if (p.task === 'mark') {
        const at = wrong ? Math.round((Number(wslot('answer')) - p.lo) / p.step) : p.at;
        const drawn = ink && Number.isFinite(at) ? arrow(X(at), tip, aLen, col) : '';
        const layer = `<svg class="sl-draw" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${n2(h)}" aria-hidden="true" data-ws-slot="answer" data-ws-shape="draw"${ink ? ` data-ws-ink="${ink}"` : ''} style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;">${drawn}</svg>`;
        const num = `<div class="sl-num" style="font-size:${twin ? D(ctx, 24) : P(ctx, digitPt(ctx))};font-weight:700;line-height:1.1;margin-bottom:${L(ctx, 2)};${KEY_FEATURES}">${fmtN(val(p.at))}</div>`;
        const data = twin ? ` data-mq-model="scale-line" data-sl-lo="${p.lo}" data-sl-step="${p.step}" data-sl-n="${p.n}" data-sl-x0="${(m / W).toFixed(4)}" data-sl-x1="${(e / W).toFixed(4)}" data-sl-tip="${n2(tip / h)}"` : '';
        body = `${num}<div class="sl-line"${data} style="position:relative;">${svg}${layer}</div>`;
    } else {
        const v = val(p.at);
        let note = '';
        if (p.task === 'estimate' && state === 'answered') {
            // the range stands beside the box, on the side with room: out of the flow, so the key keeps the page's rows
            const right = X(p.at) < W / 2;
            const edge = n2((Math.max(boxW / 2 + edgeMm(p), Math.min(W - boxW / 2, X(p.at))) + (right ? 1 : -1) * (boxW / 2 + 2)) / W * 100);
            note = `<span class="sl-range" data-ws-note="range" style="position:absolute;top:50%;${right ? `left:${edge}%` : `right:${n2(100 - edge)}%`};transform:translateY(-50%);font-size:${P(ctx, textPt(ctx))};white-space:nowrap;line-height:1.25;text-align:left;color:${INK};">${fmtN(p.range[0])} to${p.digits > 4 ? '<br>' : ' '}${fmtN(p.range[1])} is right</span>`;
        }
        body = (noBox ? '' : row(box('answer', p.at, shownVal('answer', v), v, 'blank') + note)) + svg;
    }
    if (help === 'space') {
        const sv = (ink && !wrong) || work.space ? fmtN(p.step) : '';
        const sInk = work.space || ink;
        const sw = Math.max(16, numeralMm(p.step, textPt(ctx) + 3) + 5);
        const face = `box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:${twin ? `max(64px, ${L(ctx, sw)})` : L(ctx, sw)};height:${twin ? '44px' : L(ctx, 10)};border:${B(ctx, 0.75)} solid ${INK};border-radius:${L(ctx, 1.25)};background:#fff;font-weight:700;color:${sInk === 'trace' ? GREY : INK};font-family:'Andika','Open Sans',sans-serif;font-size:${P(ctx, textPt(ctx) + 3)};text-align:center;`;
        const slot = twin
            ? `<input type="text" class="mq-wwork" data-mq-kind="number" data-mq-expect="${p.step}" data-ws-graded="0" inputmode="numeric" maxlength="${Math.max(2, fmtN(p.step).length)}" autocomplete="off" spellcheck="false" aria-label="one space" style="${face}padding:0;margin:0;">`
            : `<span data-ws-slot="space" data-ws-shape="box" data-ws-graded="0"${sv ? ` data-ws-ink="${sInk}"` : ''} style="${face}">${sv}</span>`;
        body += `<div class="sl-space" data-ws-hint="fade" style="display:flex;justify-content:center;align-items:center;gap:${L(ctx, 2)};margin-top:${L(ctx, 1.5)};font-size:${P(ctx, textPt(ctx))};font-weight:700;line-height:1;"><span>One space =</span>${slot}</div>`;
    }
    // (several kinds of task on one page: each cell says its own; on screen the card's instruction line says it)
    if (p.mixed && !twin && !model && !p.gapMm && !p.statement) body = `<div class="sl-do" style="font-size:${P(ctx, textPt(ctx))};line-height:1.2;text-align:left;padding-left:${L(ctx, 6)};margin-bottom:${L(ctx, 2)};">${esc(DO[p.task])}</div>${body}`;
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
        if (p.task === 'missing') p.blanks.forEach((i, k) => { slots[`b${k}`] = { value: fmtN(p.lo + i * p.step), graded: true }; });
        else slots.answer = { value: fmtN(Number(value)), graded: true };
        return { value, display: scaleDisplay(p), slots };
    },
    footprint(p, ctx) {
        const size = sizeKey(ctx);
        const svgH = (p.task === 'missing' ? 5 : ARROW[size]) + 8.7 + labelPt(p, size) * PT_MM * 0.74;
        // (inkWMm / inkHMm: one wide line of work - Reason It stands A over B at the cell's full width)
        return { wMm: FULL_W + 6, inkWMm: PANEL_W, inkHMm: n2(svgH + BOX_H[size]), hMm: null, measure: true, factLike: false, maxCols: 1, denseRoom: 1, inPlace: true };
    },
    inputs(p) {
        if (p.task === 'missing') return p.blanks.map((_, k) => ({ id: `b${k}`, kind: 'number', shape: 'box', graded: true, order: k, scopes: ['full', 'answer-only'] }));
        return [{ id: 'answer', kind: p.task === 'mark' ? 'choice' : 'number', shape: p.task === 'mark' ? 'draw' : 'box', graded: true, order: 0, scopes: ['full', 'answer-only'] }];
    },
    layout(p) { return { card: 'card-wide-visual', checker: p && p.task === 'missing' ? 'list' : 'number', requiresVisual: true }; },
    /**
     * The model's drawing after step k (providers/number-line.js): the ends; one space (one arc with its worth);
     * the spaces counted (an arc over each); the answer. The newest marks are grey.
     */
    stepState(p, steps, k, ctx) {
        const c = k2StepCtx(steps, k, ctx);
        c.slHelp = true;
        const space = c.stepSlots && c.stepSlots.space ? c.stepSlots.space.ink : '';
        c.slWork = { space, count: (c.work && c.work.count) || '' };
        const boxed = Object.keys(c.stepSlots || {}).some((id) => id === 'answer' || /^b\d/.test(id));
        c.state = boxed ? ((c.stepSlots.answer || c.stepSlots.b0).ink === 'trace' ? 'traced' : 'answered') : 'blank';
        // (a worked example on a practice page - sheet/anchors.js - stands in a narrower cell: the shorter line of a Reason It panel)
        return this.render(ctx.anchor ? Object.assign({}, p, { gapMm: 2.6 }) : p, c);
    },
});

// js/modules/sheet/cells/part-whole.js
// The `part-whole` template (lane flexpart, 2027-01-01): a whole number split into parts, placevalue:flexible_partition.
//
//   part / three, look 'diagram' (RP-60)      look 'bar'                ways (look 'diagram')
//            +------+                          +---------------+        +----+  = 40 + [  ]
//            |  45  |                          |      45       |        | 45 |  = 30 + [  ]
//            +------+                          +-------+-------+        +----+  = 20 + [  ]
//            /      \                          |  30   | [   ] |        (bar: the whole bar, and three bars under it)
//        +----+    +----+                      +-------+-------+
//        | 30 |    |    |
//        +----+    +----+
//
// The whole   1.5 pt, square corners: printed, never a writing place. A part that is given: 0.75 pt, square corners. The missing part:
//             0.75 pt, rounded corners (SL-11): the one writing place of the cell (three of them in `ways`, one answer).
// The widths  every box is as wide as the widest number of the chosen size needs (blankWidth of the band's digits), on every item and
//             every state, so a box never tells how long its number is (L-LEAK). A bar's parts are all one width: never drawn to scale.
// The blocks  `help: 'blocks'` (to 999): base-10 blocks of the whole, one group a part in the order of the boxes, a ring round each
//             part that is GIVEN. The blocks with no ring are the missing part: counting them is the work, the count is never printed
//             (RP-1). To 99 gridded rods and units (RP-30); to 999 the quick-draw square, stick and dot (RP-31; nine gridded flats do
//             not fit a cell). `ways` draws the whole once with no ring. A Test never draws them (scaffoldLevel 0).
//
// payload: {task: 'part' | 'three' | 'ways', band, n, digits, look: 'diagram' | 'bar', help: 'blocks' | 'none',
//           parts: [..], blank: index, mix?: 1}   or, for ways, {lines: [[round, rest] x 3], blank: 0 | 1}
//
// Pure module (SCC-01): no window, no DOM, no state, no Math.random.

import { register } from '../registry.js';
import { esc } from '../cell.js';
import { L, P, D, B, SW, INK, GREY, n2, root, svg, digitPt, zonePt, isTwin, sizeOf, inkOf, KEY_FEATURES, k2StepCtx } from './k2kit.js';
import { blankWidth, SLOT } from '../tokens.js';

export const PARTS_TEMPLATE = 'part-whole';
export const PARTS_TASKS = Object.freeze(['part', 'three', 'ways']);

const fmtN = (v) => (Math.abs(Number(v)) >= 1000 ? Number(v).toLocaleString('en-US') : String(v));
const DIGIT_EM = 0.586, COMMA_EM = 0.317;         // Andika's advances, measured
const sizeKey = (ctx) => (isTwin(ctx) ? 'L' : sizeOf(ctx) === 'M' ? 'M' : 'L');

// heights and gaps, mm. GAP: the least white between two part boxes; SPREAD: the most their columns open in a wide cell.
const G = Object.freeze({
    M: { boxH: 13, drop: 8, gap: 6, spread: 18, lineGap: 2 },
    L: { boxH: 15, drop: 8, gap: 6, spread: 18, lineGap: 4.5 },
});
const commas = (d) => (d > 3 ? 1 : 0);
/** One box: the width the widest number of the chosen size needs. */
export const partBoxMm = (p, size) => blankWidth(p.digits, size, commas(p.digits));
/** The least a box may close to, mm, where its number is read and not written (a model's pane, a judged panel): its widest number and 1.5 mm a side. */
const NARROW_GAP = 3;
const narrowMm = (p, ctx) => Math.min(partBoxMm(p, sizeKey(ctx)), Math.ceil(digitPt(ctx) * 0.3528 * (p.digits * DIGIT_EM + commas(p.digits) * COMMA_EM) + 3));
const boxEm = (p) => p.digits * DIGIT_EM + commas(p.digits) * COMMA_EM + 0.55;

/** Is the picture of the number drawn? */
const showsBlocks = (p, ctx) => p.help === 'blocks' && p.band <= 999 && ctx.scaffoldLevel !== 0 && !ctx.pwNoBlocks;

/* ------------------------------------------------------------------ the base-10 blocks */
const PAD = 1.4;                                   // white between a ring and the blocks in it
const ring = (x, y, w, h, c) => `<rect data-pw-ring="1" x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" rx="3" fill="none" stroke="${c}" stroke-width="${n2(SW.heavy)}"/>`;

/** One group of blocks (the value of one part): {w, h, draw(x, y)}. */
function group(v, band, k) {
    const h = Math.floor(v / 100), t = Math.floor(v / 10) % 10, o = v % 10;
    const hair = n2(SW.hair), fine = n2(SW.fine), heavy = n2(SW.heavy);
    let out = '', x = 0;
    const H = band <= 99 ? 10 * k.u : 3 * k.sq + 2 * k.sg;
    if (band <= 99) {
        // gridded: a rod is u x 10u, a unit u x u, loose units 2 wide x 5 high (RP-30). More than nine rods or units never stand in a part.
        for (let i = 0; i < t; i++, x += k.u + k.gap) {
            out += `<rect data-pw-ten="1" x="${n2(x)}" y="0" width="${k.u}" height="${n2(H)}" fill="#fff" stroke="${INK}" stroke-width="${hair}"/>`;
            for (let j = 1; j < 10; j++) out += `<line x1="${n2(x)}" y1="${n2(j * k.u)}" x2="${n2(x + k.u)}" y2="${n2(j * k.u)}" stroke="${INK}" stroke-width="${fine}"/>`;
        }
        if (t && o) x += k.gap;
        for (let i = 0; i < o; i++) out += `<rect data-pw-one="1" x="${n2(x + Math.floor(i / 5) * (k.u + k.gap))}" y="${n2(H - k.u - (i % 5) * 2 * k.u)}" width="${k.u}" height="${k.u}" fill="#fff" stroke="${INK}" stroke-width="${hair}"/>`;
        if (o) x += Math.ceil(o / 5) * (k.u + k.gap);
        return { w: x - k.gap, h: H, body: out };
    }
    // quick-draw: open square = hundred (three high), stick = ten, open dot = one, all 1.5 pt (RP-31)
    for (let i = 0; i < h; i++) out += `<rect data-pw-hundred="1" x="${n2(x + Math.floor(i / 3) * (k.sq + k.sg) + SW.heavy / 2)}" y="${n2((i % 3) * (k.sq + k.sg) + SW.heavy / 2)}" width="${n2(k.sq - SW.heavy)}" height="${n2(k.sq - SW.heavy)}" fill="#fff" stroke="${INK}" stroke-width="${heavy}"/>`;
    if (h) x += Math.ceil(h / 3) * (k.sq + k.sg) + k.gap - 0.6;
    for (let i = 0; i < t; i++, x += k.st) out += `<line data-pw-ten="1" x1="${n2(x + 0.3)}" y1="0.3" x2="${n2(x + 0.3)}" y2="${n2(H - 0.3)}" stroke="${INK}" stroke-width="${heavy}" stroke-linecap="round"/>`;
    if (t) x += k.gap - 0.6;
    for (let i = 0; i < o; i++) out += `<circle data-pw-one="1" cx="${n2(x + k.d / 2 + Math.floor(i / 5) * (k.d + 1))}" cy="${n2(k.d / 2 + (i % 5) * ((H - k.d) / 4))}" r="${n2(k.d / 2 - SW.heavy / 2)}" fill="#fff" stroke="${INK}" stroke-width="${heavy}"/>`;
    if (o) x += Math.ceil(o / 5) * (k.d + 1) - 1;
    else x -= k.gap;
    return { w: x, h: H, body: out };
}
const KIT = Object.freeze({
    99: { M: { u: 2, gap: 1 }, L: { u: 2, gap: 1 } },   // (one size: two columns of cells at L too)
    999: { M: { sq: 6.2, sg: 1.2, st: 2.3, d: 3, gap: 1.8 }, L: { sq: 7, sg: 1.3, st: 2.5, d: 3.4, gap: 2 } },
});
/** The blocks stand beside the boxes (two parts, to 99) or under them, so two cells stand side by side at M and L. */
const besideOf = (p) => p.band <= 99 && (p.task === 'ways' || (!p.mix && p.parts.length < 3));
/** The whole number's blocks: one group a part, ringed when the part is given (`ringInk`: none yet on a model's first step). */
function blocksOf(p, ctx) {
    const k = KIT[p.band <= 99 ? 99 : 999][sizeKey(ctx)];
    const vals = p.task === 'ways' ? [p.n] : p.parts;
    const given = (i) => p.task !== 'ways' && i !== p.blank;
    const rInk = ctx.pwRing === undefined ? INK : ctx.pwRing;
    const gs = vals.map((v) => group(v, p.band, k));
    // (the groups spread over one place, the same width in every cell: the first stands under - or nearest - the first box, the last at the
    // right, so the ringed part and the part that is left read as two things and a small number leaves no empty side)
    const place = blocksW(p, sizeKey(ctx)), inkW = gs.reduce((a, g, i) => a + g.w + (given(i) ? 2 * (PAD + SW.heavy) : 0), 0);
    const gapG = gs.length > 1 ? Math.max(2.4, (place - inkW) / (gs.length - 1)) : 2.4;
    let x = gs.length > 1 ? 0 : Math.max(0, (place - inkW) / 2), body = '';
    gs.forEach((g, i) => {
        const r = given(i) ? PAD + SW.heavy : 0;
        x += r;
        body += `<g data-pw-group="${i}" transform="translate(${n2(x)} ${n2(PAD + SW.heavy)})">${g.body}</g>`;
        if (given(i) && rInk) body += ring(x - PAD - SW.heavy / 2, SW.heavy / 2, g.w + 2 * PAD + SW.heavy, g.h + 2 * PAD + SW.heavy, rInk);
        x += g.w + r + (i < gs.length - 1 ? gapG : 0);
    });
    return { w: Math.max(x, place), h: gs[0].h + 2 * (PAD + SW.heavy), body };
}
/** The widest blocks a choice can draw, so every cell of a page is measured alike. */
const BLOCKS_W = { 99: { M: 39, L: 39 }, 999: { M: 74, L: 82 } };
/** ... one group (`ways`), and three parts to 99. */
const WAYS_W = { 99: { M: 34, L: 34 }, 999: { M: 52, L: 59 } };
const blocksW = (p, size) => { const b = p.band <= 99 ? 99 : 999; return p.task === 'ways' && p.look !== 'bar' ? WAYS_W[b][size] : b === 99 && p.parts && p.parts.length > 2 ? 47 : BLOCKS_W[b][size]; };

/* ------------------------------------------------------------------ the boxes */
/** What a slot shows now: {text, ink} ('' on the pupil page). A model's state takes it from the worked steps. */
function shown(p, ctx, id) {
    if (ctx.stepSlots) { const s = ctx.stepSlots[id]; return s ? { text: fmtN(s.value), ink: s.ink === 'trace' ? 'trace' : 'solid' } : { text: '', ink: null }; }
    const ink = inkOf(ctx);
    if (!ink) return { text: '', ink: null };
    if (ctx.state === 'wrong') {
        // (a role hands the wrong work as slots or as one value, with or without the commas of running text)
        const w = ctx.wrong || {}, list = String(w.value === undefined || w.value === null ? '' : w.value).split(/\s*;\s*|,\s+/);
        const v = String(w.slots && w.slots[id] !== undefined ? w.slots[id] : list[id === 'answer' ? 0 : Number(id.slice(1))] || '').replace(/,/g, '');
        return { text: v === '' ? '' : /^\d+$/.test(v) ? fmtN(v) : v, ink };
    }
    return { text: fmtN(slotNumber(p, id)), ink };
}
const slotNumber = (p, id) => (id === 'answer' ? p.parts[p.blank] : p.lines[Number(id.slice(1))][p.blank]);
export const partSlots = (p) => (p.task === 'ways' ? p.lines.map((_, i) => `b${i}`) : ['answer']);

/** A box of the drawing. kind: 'whole' | 'given' | 'slot' ; `flush` a bar's segment (its neighbours share the rules). */
function face(p, ctx, kind, text, { id = '', ink = null, w = null, flush = '', fixed = false } = {}) {
    const twin = isTwin(ctx), g = G[sizeKey(ctx)];
    const width = w || partBoxMm(p, sizeKey(ctx));
    const pt = digitPt(ctx);
    const wCss = flush ? '100%' : twin ? `max(${L(ctx, width)}, ${n2(boxEm(p))}em)` : fixed ? L(ctx, width) : `min(${L(ctx, width)}, 100%)`;
    const hook = kind !== 'slot' ? ` data-pw-${kind}="1"`
        : ` data-ws-slot="${id}" data-ws-shape="box"${ink ? ` data-ws-ink="${ink}"` : ''}`
            + (!twin ? '' : id === 'answer' ? ' data-mq-blank="box"' : ` data-mq-cell="1" data-mq-w="${p.digits}" data-mq-label="missing part ${Number(id.slice(1)) + 1}"`);
    return `<span class="pw-box"${hook} style="display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;flex:none;width:${wCss};`
        + `height:${twin ? `max(52px, ${L(ctx, g.boxH)}, 1.3em)` : L(ctx, g.boxH)};border:${B(ctx, kind === 'whole' ? 1.5 : 0.75)} solid ${INK};${kind === 'slot' && !flush ? `border-radius:${L(ctx, SLOT.slotRadiusMm[sizeKey(ctx)] || 1.25)};` : ''}${flush}`
        + `background:#fff;font-size:${twin ? D(ctx, pt) : P(ctx, pt)};font-weight:700;line-height:1;white-space:nowrap;color:${ink === 'trace' ? GREY : INK};${KEY_FEATURES}">${esc(text)}</span>`;
}
const slotFace = (p, ctx, id, extra = {}) => { const s = shown(p, ctx, id); return face(p, ctx, 'slot', s.text, { id, ink: s.ink, ...extra }); };

/** The part-whole diagram (RP-60): the whole over its parts, joined by 0.75 pt lines. */
function diagram(p, ctx) {
    const size = sizeKey(ctx), g = G[size], w = partBoxMm(p, size), n = p.parts.length, twin = isTwin(ctx);
    // (in a narrow pane the boxes close to their widest number; everywhere a number is written the cell holds them at full width - footprint)
    const nar = narrowMm(p, ctx), least = n * w + (n - 1) * g.gap, tight = n * nar + (n - 1) * NARROW_GAP, most = n * (w + g.spread);
    const gap = twin ? L(ctx, n > 2 && p.digits > 3 ? NARROW_GAP : g.gap) : `${NARROW_GAP}mm`;
    const joins = `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 10" preserveAspectRatio="none" data-ws-natural="${n2(tight)}" style="display:block;width:100%;height:${L(ctx, g.drop)};overflow:visible;">`
        + p.parts.map((_, i) => `<line data-pw-join="1" x1="50" y1="0" x2="${n2(((i + 0.5) / n) * 100)}" y2="10" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke"/>`).join('') + '</svg>';
    const cols = p.parts.map((v, i) => `<span style="display:flex;justify-content:center;">${i === p.blank ? slotFace(p, ctx, 'answer') : face(p, ctx, 'given', fmtN(v))}</span>`).join('');
    return `<div class="pw-diagram" style="display:flex;flex-direction:column;align-items:center;flex:0 1 ${L(ctx, showsBlocks(p, ctx) && besideOf(p) ? least : most)};min-width:${twin ? 'min-content' : L(ctx, tight)};max-width:100%;${twin ? D2(ctx) : ''}">`
        + `<span style="display:flex;justify-content:center;width:${twin ? '100%' : `calc((100% - ${(n - 1) * NARROW_GAP}mm) / ${n})`};">${face(p, ctx, 'whole', fmtN(p.n))}</span>${joins}<span style="display:grid;grid-template-columns:repeat(${n},minmax(${twin ? 'max-content' : '0'},1fr));width:100%;column-gap:${gap};">${cols}</span></div>`;
}
const D2 = (ctx) => `font-size:${D(ctx, digitPt(ctx))};`;

/** One bar cut into parts of one width (never to scale). */
function barRow(p, ctx, parts, blank, id) {
    return parts.map((v, i) => { const extra = { flush: `margin-top:-${B(ctx, 0.75)};${i ? `margin-left:-${B(ctx, 0.75)};width:calc(100% + ${B(ctx, 0.75)});` : ''}` }; return i === blank ? slotFace(p, ctx, id, extra) : face(p, ctx, 'given', fmtN(v), extra); }).join('');
}
/** White in a bar's narrowest part, mm: three bars keep room for a letter beside each number (Error Analysis). */
const barRoom = (p) => (p.task === 'ways' ? 8 : 1);
function bars(p, ctx) {
    const size = sizeKey(ctx), w = partBoxMm(p, size), twin = isTwin(ctx);
    const rows = p.task === 'ways' ? p.lines : [p.parts];
    const n = rows[0].length, least = n * (w + 4), tight = n * (narrowMm(p, ctx) + barRoom(p)), most = n * (w + 26);
    return `<div class="pw-bars" style="flex:0 1 ${L(ctx, showsBlocks(p, ctx) && besideOf(p) ? least : most)};min-width:${twin ? 'min-content' : L(ctx, tight)};max-width:100%;${twin ? D2(ctx) : ''}">`
        + face(p, ctx, 'whole', fmtN(p.n), { flush: 'display:flex;' })
        + rows.map((r, j) => `<div data-pw-bar="1" style="display:grid;grid-template-columns:repeat(${n},minmax(${twin ? `${n2(boxEm(p))}em` : '0'},1fr));">${barRow(p, ctx, r, p.blank, p.task === 'ways' ? `b${j}` : 'answer')}</div>`).join('') + '</div>';
}

/** The number once, three sentences beside it. */
function sentences(p, ctx, under = '') {
    const g = G[sizeKey(ctx)], twin = isTwin(ctx), w = partBoxMm(p, sizeKey(ctx));
    const num = (v) => `<span data-pw-given="1" style="display:inline-block;text-align:right;min-width:${twin ? `${n2(boxEm(p) - 0.5)}em` : L(ctx, w - 4)};">${fmtN(v)}</span>`;
    const sign = (t) => `<span aria-hidden="${t === '=' ? 'false' : 'false'}">${t}</span>`;
    const rows = p.lines.map((l, j) => `<div class="pw-line"${twin ? ' data-mq-nowrap="1"' : ''} style="display:flex;align-items:center;gap:${L(ctx, 2)};">${sign('=')}${l.map((v, i) => (i === p.blank ? slotFace(p, ctx, `b${j}`, { fixed: true }) : num(v))).join(sign('+'))}</div>`).join('');
    return `<div class="pw-ways" style="display:flex;align-items:center;justify-content:center;gap:${L(ctx, 3)};font-size:${twin ? D(ctx, digitPt(ctx)) : P(ctx, digitPt(ctx))};font-weight:700;line-height:1;${KEY_FEATURES}">`
        + `<div style="display:flex;flex-direction:column;align-items:center;gap:${L(ctx, 3)};">${face(p, ctx, 'whole', fmtN(p.n), { fixed: true })}${under}</div><div style="display:flex;flex-direction:column;gap:${L(ctx, g.lineGap)};">${rows}</div></div>`;
}

/** A page of several tasks: the height every cell takes, mm - the tallest of its tasks - so its rows are one height and none runs over. */
function mixHeight(p, ctx) {
    const size = sizeKey(ctx), g = G[size], on = showsBlocks(p, ctx), b = on ? 3 + (p.band <= 99 ? 20 : 3 * KIT[999][size].sq + 2 * KIT[999][size].sg) + 2 * (PAD + SW.heavy) : 0;
    return p.look === 'bar' ? Math.max(4 * g.boxH + (on && p.band > 99 ? b : 0), 2 * g.boxH + b) : Math.max(3 * g.boxH + 2 * g.lineGap, 2 * g.boxH + g.drop + b);
}

function render(p, ctx) {
    const on = showsBlocks(p, ctx);
    const b = on ? blocksOf(p, ctx) : null;
    let pic = b ? svg(ctx, b.w, b.h, b.body, { cls: 'pw-blocks', label: 'base-10 blocks of the whole number', attrs: ' data-ws-hint="fade"' }) : '';
    const ways = p.task === 'ways' && p.look !== 'bar', beside = on && (besideOf(p) || ways);
    // (the blocks stand in a place of one width, from its left: the boxes - and the writing place - stand alike in every cell)
    if (pic && beside) pic = `<div style="flex:none;width:${L(ctx, blocksW(p, sizeKey(ctx)))};">${pic}</div>`;
    let body;
    if (ways) body = sentences(p, ctx, pic);
    else {
        const main = p.look === 'bar' ? bars(p, ctx) : diagram(p, ctx);
        body = `<div class="pw-row" style="display:flex;${beside ? '' : 'flex-direction:column;'}align-items:center;justify-content:center;width:100%;gap:${L(ctx, 3)};">`
            + (beside ? main : `<div style="display:flex;justify-content:center;width:100%;">${main}</div>`) + (pic ? `<div style="flex:none;">${pic}</div>` : '') + '</div>';
    }
    // (`pw-wide`: three boxes of six digits need more than the card's usual width, css/screen-cell.css)
    return root(ctx, `pw-cell pw-${p.task}${p.task === 'three' && p.digits > 5 ? ' pw-wide' : ''}`, body, { attrs: ` data-read data-pw-look="${p.look}"${p.task === 'ways' ? ' data-mq-join=", "' : ''}`, style: `width:100%;${p.mix && !isTwin(ctx) && ctx.pwRing === undefined ? `min-height:${n2(mixHeight(p, ctx))}mm;` : ''}${p.look === 'bar' && !isTwin(ctx) && ctx.pwRing === undefined ? 'padding-top:max(0mm, var(--ws-koin, 0mm));' : ''}${!isTwin(ctx) && ctx.pwRing !== undefined ? 'box-sizing:border-box;padding-left:clamp(0mm, calc(100% - 88mm), 5mm);' : ''}` });   // (a model's state: clear of the step's words beside it)
}

/** The natural width of a cell's drawing, mm. */
function widthMm(p, ctx) {
    const size = sizeKey(ctx), g = G[size], w = partBoxMm(p, size), on = showsBlocks(p, ctx), beside = on && besideOf(p);
    const bw = on ? blocksW(p, size) : 0;
    const main = p.task === 'ways' ? (p.look === 'bar' ? 2 * (w + 4) : Math.max(w, bw) + w - 4 + w + 20) : p.look === 'bar' ? p.parts.length * (w + 4) : p.parts.length * w + (p.parts.length - 1) * g.gap;
    return beside && !(p.task === 'ways' && p.look !== 'bar') ? main + 3 + bw : p.task === 'ways' && p.look !== 'bar' ? main : Math.max(main, bw);
}

/** The narrowest the drawing closes to, mm: where its numbers are read, not written. */
function tightMm(p, ctx) {
    const n = p.parts ? p.parts.length : 2;
    if (p.task === 'ways' && p.look !== 'bar') return widthMm(p, ctx);
    const on = showsBlocks(p, ctx), nar = narrowMm(p, ctx), bw = on ? blocksW(p, sizeKey(ctx)) : 0;
    const main = p.look === 'bar' ? n * (nar + barRoom(p)) : n * nar + (n - 1) * NARROW_GAP;
    return on && besideOf(p) ? widthMm(p, ctx) : Math.max(main, bw);
}

/** The answer as the host compares it: plain digits; `ways` joins its three ", ". */
export const partsAnswer = (p) => (p.task === 'ways' ? p.lines.map((l) => String(l[p.blank])).join(', ') : String(p.parts[p.blank]));
/** The answer as the key prints it. */
export const partsDisplay = (p) => (p.task === 'ways' ? p.lines.map((l) => fmtN(l[p.blank])).join('; ') : fmtN(p.parts[p.blank]));

register(PARTS_TEMPLATE, {
    render,
    answerKey(p) {
        return { value: partsAnswer(p), display: partsDisplay(p), slots: Object.fromEntries(partSlots(p).map((id) => [id, { value: fmtN(slotNumber(p, id)), graded: true }])) };
    },
    footprint(p, ctx) {
        const w = widthMm(p, ctx), tight = tightMm(p, ctx);
        // (a cell's live width is its column less the pads: 87 mm at two columns, 56 at three)
        return { wMm: Math.min(186, w + 6), inkWMm: tight, hMm: null, measure: true, factLike: false, hardCap: true, panelKo: true, noTabRoom: true, guidedFull: tight > 86 ? tight : 0, statesRow: true, guidedTight: true, guidedFitMax: true, openerFull: tight > 86, paneCols: tight > 86 ? 1 : 2, maxCols: w <= 54 && !(p.mix || (p.parts && p.parts.length > 2)) ? 3 : w <= 87 ? 2 : 1 };
    },
    inputs(p) { return partSlots(p).map((id, k) => ({ id, kind: 'number', shape: 'box', graded: true, order: k, inputmode: 'numeric', scopes: ['full', 'answer-only'] })); },
    layout(p) { return { card: 'card-wide-visual', checker: p && p.task === 'ways' ? 'list' : 'number', requiresVisual: true }; },
    hasStepState(p) { return !!p; },
    /** The model after step k (providers/part-whole.js): read the whole; the given part ringed; the missing part written; the check. */
    stepState(p, steps, k, ctx) {
        const c = k2StepCtx(steps, k, ctx);
        const r = c.work && c.work.ring;
        c.pwRing = r === 'trace' ? GREY : r ? INK : '';
        c.state = Object.keys(c.stepSlots || {}).length ? 'answered' : 'blank';
        return render(p, c);
    },
});

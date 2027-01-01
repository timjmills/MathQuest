// js/modules/sheet/cells/fact.js
// The vertical fact cell, and the column -> point-size ladder that drives it.
//
// Rules: VA-70 fact cell height, VA-71 both orientations, TY-22 (facts always use 0.72 em
// tracks and T = 3 in both looks - the look changes border weight only), TY-30..TY-33 the
// ladder, CL-31 tab size by EFFECTIVE digit size, CL-21 the three labelling modes.
//
// Pure module (SCC-01).

import {
    opGlyph, FACT_LADDER, factTab, factDigitPt, factCellHMm, FACT_TRACKS, FACT_TRACK_EM,
    FACT_AUTO_COLS, EM_MM, SIZES, blankWidth,
} from '../tokens.js';
import { blank } from '../cell.js';
import { register, getCell } from '../registry.js';
import { stepMarks, placeDigits, singleSlotState } from '../steps.js';
import { touchNumbers, touchNumberHTML, touchOpts, touchDigit, installCueDrawer } from '../support-draw.js';

export { FACT_LADDER, factTab, factDigitPt, factCellHMm, FACT_AUTO_COLS };

/**
 * One vertical fact. Returns a grid item (`{cls, style, html}`) because the fact cell carries
 * its own digit size and top padding: the column count wins over the S / M / L preset (TY-30).
 *
 * @param {number|string} a
 * @param {number|string} b
 * @param {string} op
 * @param {{pt?: number, padTop?: number}} [opts]  pt from FACT_LADDER[columns]
 */
export function fact(a, b, op, { pt, padTop = 2, digits = 0, touch = null, opEm = 0 } = {}) {
    // VA-2: the operator has a track of its OWN, left of the digit tracks, so "×12", "−10" and
    // "÷12" never touch (the old cell padded both rows to 3 tracks and wrote the operator OVER
    // the first, which at 0.72 em sat flush against a tens digit). The digit tracks stay 0.72 em
    // (TY-22); their count is the widest of the two operands and the answer (VA-3: the rule spans
    // the answer too), at least 2 so a section's facts keep one width.
    const n = factDigitTracks(a, b, digits);
    const A = String(a).padStart(n, ' '), B = String(b).padStart(n, ' ');
    // S2: `touch` = {a, b, o}: touch dots laid over the digits of a (and / or) b (support-draw.js).
    // The overlay takes no space, so the fact's geometry is the same with and without it.
    const r = (s, on) => [...s].map((ch) => (ch === ' ' ? '<span></span>' : (touch && on && touchDigit(ch, true, touch.o)) || `<span>${ch}</span>`)).join('');
    // (opEm: the page's one operator track - a fact-rows page mixing ÷ with + − × draws every sign on it, MIXED-ALL-OPS)
    const grid = opEm > 0 ? `grid-template-columns:${opEm}em repeat(${n}, ${FACT_TRACK_EM}em)` : factGridStyle(n, b, op);
    const html = `<div class="ws-fact" style="${grid}"><span></span>${r(A, touch && touch.a)}<span class="op">${opGlyph(op)}</span>${r(B, touch && touch.b)}<span class="rule"></span></div>`;
    return { cls: 'fact', style: `--fd:${pt}pt;--fp:${padTop}mm`, html };
}

/** The operator track (em). Wider than a digit track so the glyph clears the tens digit. */
export const FACT_OP_TRACK_EM = 1.2;
/**
 * The operator track when the operator's own row (the second operand) leaves the first digit
 * track EMPTY: "+ _ 1 6" over three tracks. The empty track already keeps the glyph clear of
 * the operand (VA-2), so the operator needs only a digit track of its own. This is what lets a
 * 2-digit fact with a 3-digit answer band (add within 100: 99 + 99 = 198) print 5 across at L
 * and 6 at M (DN-16), where the 1.2 em track made it 1-3 mm too wide; the answer zone keeps all
 * n tracks. Only a band of 3 or more tracks takes it, so every fact of a section keeps one width
 * (the generator sends facts of at most two digits per operand, so every item of a 3-track band
 * has the empty track). A 3-digit dividend over a 1- or 2-digit divisor takes it too.
 */
export const FACT_OP_TRACK_TIGHT_EM = FACT_TRACK_EM;
/**
 * The tight operator track of a stacked DIVISION fact (owner ruling 2026-10-30: ÷ facts reach 10
 * fact-row columns in every notation). A 3-digit dividend over a 1- or 2-digit divisor ("144" over
 * "÷ 12") leaves the divisor row's first digit track empty, so the "÷" (Andika ink 0.45 em) needs
 * only its own ink plus 0.085 em each side: 0.62 em. The empty track still keeps it clear of the
 * divisor (VA-2), and the fact is (0.62 + 3 x 0.72) em = 15.7 mm at 16 pt, which fits a 10-column
 * cell (18.0 mm) with the 1 mm clearance each side of the fit gate (fact-rows.js FIT_CLEAR_MM).
 */
export const FACT_DIV_OP_TRACK_TIGHT_EM = 0.62;
/** Digit tracks of a vertical fact: operands and answer, at least 2 (TY-22 keeps 0.72 em). */
export const factDigitTracks = (a, b, n = 0) =>
    Math.max(2, String(a).length, String(b).length, Number(n) || 0);
const isDivOp = (op) => op === '/' || op === '÷';
/**
 * The operator track (em) of a fact with `n` digit tracks whose second operand is `b` (and, when
 * given, operator `op`: a division fact takes the tighter ÷ track, FACT_DIV_OP_TRACK_TIGHT_EM).
 */
export const factOpTrackEm = (n, b, op) =>
    (b !== undefined && b !== null && n >= 3 && String(b).length < n
        ? (isDivOp(op) ? FACT_DIV_OP_TRACK_TIGHT_EM : FACT_OP_TRACK_TIGHT_EM) : FACT_OP_TRACK_EM);
/**
 * The inline grid a vertical fact carries: one operator track, then n digit tracks. Without `b`
 * (the screen host's older call) the operator keeps the full 1.2 em track.
 */
export const factGridStyle = (n, b, op) => `grid-template-columns:${factOpTrackEm(n, b, op)}em repeat(${n}, ${FACT_TRACK_EM}em)`;

/**
 * CL-21 / CL-30: the top padding a fact cell needs so the black number tab clears the digits.
 * Dense rows (8-10 columns) need a little more.
 */
export const factPadTop = (labelStyle, cols) => (labelStyle === 'tab' ? (cols >= 8 ? 4.5 : 3) : 2);

/**
 * TY-31: fill of column stays between 55% and 75%; 2.64 em is the drawn width of a 2-track
 * fact. With `b`, a band of 3+ tracks takes the tight operator track (factOpTrackEm).
 */
export const factWidthMm = (cols, n = 2, b, op) => (factOpTrackEm(n, b, op) + n * FACT_TRACK_EM) * (EM_MM[factDigitPt(cols)] || 9.88);
export const factFillOfColumn = (cols, liveWMm = 186) => factWidthMm(cols) / (liveWMm / cols);

/* ------------------------------------------------------------------ the fact cue (P11) */

/**
 * P11: the ONE hint picture a fact may carry under it (skill-options.js `support`), drawn in ink
 * on paper and on screen from the same data. It is a HINT: the fact's own rule and answer zone are
 * unchanged, and "None" (no `cue`) is the fade. Kinds:
 *   tile   dot tiles, one dot per unit (+: a tile then b; −: a with the last b crossed out)
 *   frame  ten frames (+: a solid then b open; −: a with the last b crossed out)
 *   line   a number line 0 to 20 (or to the answer's decade), the start marked
 *   skip   a skip-count strip: the first five multiples of the table number (÷: the divisor)
 *   array  a dot array: × b rows of a; ÷ landscape, the divisor's rows (facts card §5.9)
 *   think  the think box of a ÷ fact: b × [ ] = a
 * `px` > 0 draws it for a screen host at that many CSS px per mm; 0 is paper (mm).
 */
/** WDS RP-81: the subitising gap after every 5th row and column of an array over 5 (mm). */
const ARRAY_GAP_MM = 1.5;
// `digitMm` (screen only, with `px`): the paper digit the cue is drawn beside (mm), so a screen host draws the cue at
// paper's ratio to ITS digit, calc(var(--mq-digit) * w / digitMm), never under the plain `px` size (lf-ops div_facts
// screen critic r1 D3: the skip strip's numbers were 0.19-0.27 x the fact digit on screen, 0.37 on paper).
export function factCue(p, { px = 0, digitMm = 0 } = {}) {
    const kind = p && p.cue;
    if (!kind) return '';
    const a = Number(p.a), b = Number(p.b);
    const op = String(p.op);
    const sub = op === '-' || op === '−';
    const div = op === '/' || op === '÷';
    const INK = '#000';
    const f2 = (v) => Number(v).toFixed(2);
    const size = (w, h) => (px ? `width="${Math.round(w * px)}" height="${Math.round(h * px)}" data-px="1"` : `width="${f2(w)}mm" height="${f2(h)}mm"`);
    // (critic r5 R5-5: the think box (div_facts only) never scales to its pane - content never shrinks to fit - so a page
    // draws every box at its one measured width; the other cues keep their max-width)
    const wrap = (w, h, body, label) => `<svg class="ws-factcue-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(w)} ${f2(h)}" ${size(w, h)} `
        + `role="img" aria-label="${label}" style="display:block;margin:0 auto;${kind === 'think' ? '' : 'max-width:100%;'}overflow:visible;${px ? `width:${px && digitMm > 0 ? `max(${Math.round(w * px)}px, calc(var(--mq-digit, 40px) * ${(w / digitMm).toFixed(3)}))` : `${Math.round(w * px)}px`};height:auto;` : ''}">${body}</svg>`;
    const dot = (x, y, r, open) => `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" ${open ? `fill="none" stroke="${INK}" stroke-width="0.35"` : `fill="${INK}"`}/>`;
    const cross = (x, y, r) => `<path d="M${f2(x - r)} ${f2(y - r)}L${f2(x + r)} ${f2(y + r)}M${f2(x + r)} ${f2(y - r)}L${f2(x - r)} ${f2(y + r)}" stroke="${INK}" stroke-width="0.5"/>`;
    // `ref`: a number of an evenly printed reference scale (the number line's 0, 5, 10 ...), never
    // an answer (SUPPORTS.md §S4.2); a lint may skip it. Text is 3 mm (8.5 pt) or more (TY-11).
    const text = (x, y, s, pt = 3.2, anchor = 'middle', ref = false) => `<text x="${f2(x)}" y="${f2(y)}" font-size="${pt}" text-anchor="${anchor}" font-family="Andika, sans-serif" fill="${INK}"${ref ? ' data-ws-ref="1"' : ''}>${s}</text>`;
    if (kind === 'tile' || kind === 'frame') {
        const frame = kind === 'frame';
        const pitch = frame ? 4.2 : 3.6, r = frame ? 1.4 : 1.2;
        // One group of n units in rows of five (a frame is two rows of five), the last `x` crossed out.
        const group = (n, ox, x = 0, open = false) => {
            const frames = frame ? Math.max(1, Math.ceil(n / 10)) : 0;
            const rows = frame ? frames * 2 : Math.max(1, Math.ceil(n / 5));
            const fy = (f) => 0.6 + f * (2 * pitch + 1.5);
            const w = 5 * pitch + 1.2, h = frame ? fy(frames - 1) + 2 * pitch + 0.6 : rows * pitch + 1.2;
            let body = '';
            if (frame) {
                for (let f = 0; f < frames; f++) {
                    const oy = fy(f);
                    body += `<rect x="${f2(ox + 0.6)}" y="${f2(oy)}" width="${f2(5 * pitch)}" height="${f2(2 * pitch)}" fill="none" stroke="${INK}" stroke-width="0.4"/>`;
                    for (let c = 1; c < 5; c++) body += `<line x1="${f2(ox + 0.6 + c * pitch)}" y1="${f2(oy)}" x2="${f2(ox + 0.6 + c * pitch)}" y2="${f2(oy + 2 * pitch)}" stroke="${INK}" stroke-width="0.2"/>`;
                    body += `<line x1="${f2(ox + 0.6)}" y1="${f2(oy + pitch)}" x2="${f2(ox + 0.6 + 5 * pitch)}" y2="${f2(oy + pitch)}" stroke="${INK}" stroke-width="0.2"/>`;
                }
            } else {
                body += `<rect x="${f2(ox + 0.3)}" y="0.3" width="${f2(w - 0.6)}" height="${f2(h - 0.6)}" rx="1.2" fill="none" stroke="${INK}" stroke-width="0.35"/>`;
            }
            for (let i = 0; i < n; i++) {
                const f = frame ? Math.floor(i / 10) : 0;
                const j = frame ? i % 10 : i;
                const cx = ox + 0.6 + (j % 5) * pitch + pitch / 2;
                const cy = (frame ? fy(f) : 0.6) + Math.floor(j / 5) * pitch + pitch / 2;
                body += dot(cx, cy, r, open);
                if (i >= n - x) body += cross(cx, cy, r + 0.6);
            }
            return { body, w, h };
        };
        if (sub) {
            const g = group(a, 0, b);
            return wrap(g.w, g.h, g.body, `${a}, ${b} crossed out`);
        }
        const g1 = group(a, 0), g2 = group(b, g1.w + 4, 0, frame);
        return wrap(g1.w + 4 + g2.w, Math.max(g1.h, g2.h), g1.body + g2.body, `${a} and ${b}`);
    }
    if (kind === 'line') {
        const top = Math.max(20, Math.ceil(Math.max(a, sub ? a : a + b) / 10) * 10);
        const pitch = Math.min(3.2, 64 / top), w = top * pitch + 6, h = 10;
        let body = `<line x1="3" y1="4" x2="${f2(3 + top * pitch)}" y2="4" stroke="${INK}" stroke-width="0.4"/>`;
        for (let v = 0; v <= top; v++) {
            const x = 3 + v * pitch;
            body += `<line x1="${f2(x)}" y1="${v % 5 ? 3 : 2.2}" x2="${f2(x)}" y2="${v % 5 ? 5 : 5.8}" stroke="${INK}" stroke-width="${v % 5 ? 0.2 : 0.35}"/>`;
            if (v % 5 === 0) body += text(x, 9.4, v, 3, 'middle', true);
        }
        body += dot(3 + a * pitch, 4, 1.1, false);
        return wrap(w, h, body, `number line 0 to ${top}, start at ${a}`);
    }
    if (kind === 'skip') {
        const step = div ? b : a;
        // Facts card F3 (owner 2026-11-07; critic laned-restart r4 R4-3): on a ÷ fact the strip runs to the band's top
        // multiple (`p.n`: 10 x or 12 x the divisor, the section's one length - never the quotient), in two lines like
        // the touch tally row, every term alike, so it reaches every dividend of the section. A × strip keeps its five
        // terms and "...".
        const full = div && Number(p.n) > 5;
        const n = full ? Math.floor(Number(p.n)) : 5, per = full ? Math.ceil(n / 2) : n;
        const lines = Math.ceil(n / per), bw = 8, gap = 1.2, lh = 7.2;
        const w = per * (bw + gap) + (full ? 0 : 6), h = (lines - 1) * lh + 7;
        let body = '';
        // Lane D R4 prep (RP-1 ruling): every term is drawn alike in its own group (`data-ws-term`), and the strip says
        // what it counts by (`data-ws-skipstrip`), so the lint can tell a plain count-by list of the divisor's
        // multiples - which may happen to hold the quotient - from a strip that marks one term out.
        for (let i = 0; i < n; i++) {
            const x = (i % per) * (bw + gap), y = Math.floor(i / per) * lh;
            body += `<g data-ws-term="${step * (i + 1)}"><rect x="${f2(x + 0.2)}" y="${f2(y + 0.2)}" width="${bw}" height="6" rx="1" fill="none" stroke="${INK}" stroke-width="0.35"/>`
                + `${text(x + 0.2 + bw / 2, y + 4.4, step * (i + 1))}</g>`;
        }
        if (!full) body += text(n * (bw + gap) + 1, 4.4, '…', 3.2, 'start');
        return wrap(w, h, body, `count by ${step}${full ? ` to ${step * n}` : ''}`).replace('<svg class="ws-factcue-svg"', `<svg class="ws-factcue-svg" data-ws-skipstrip="${step}"`);
    }
    if (kind === 'array' && !div) {
        // A × fact's array: b rows of a, as master draws it (lf-ops divship, lead 2026-11-13: the mult_facts landscape arrays,
        // their band frame and the × 0 frame are PARKED - mult_facts stays hash-equal to master until its own lane ships them)
        // (`cueBy`, a times-table lesson's ref: every array's rows are the table's groups, whichever number is written first -
        // 6 x 8 and 8 x 6 are both 8 rows of 6, as the lesson counts them)
        const by = Number(p.cueBy);
        const cols = by && b === by ? b : a, rows = by && b === by ? a : b;
        if (!cols || !rows) return '';
        if (by) {
            // (the dots are counted, so they are never under 2.4 mm across; a Guided cell's few groups - `cueBig` - fill the cell's width)
            const pitch = p.cueBig ? Math.min(3.7, (38 - Math.floor((cols - 1) / 5) * 1.2) / cols, 36 / rows) : Math.min(3, 36 / Math.max(cols, rows)), r = pitch * 0.41;
            const gap = (n) => Math.floor(n / 5) * 1.2, span = (n) => n * pitch + gap(n - 1);
            let body = '';
            for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) body += dot(0.5 + x * pitch + pitch / 2 + gap(x), 0.5 + y * pitch + pitch / 2 + gap(y), r, false);
            return wrap(span(cols) + 1, span(rows) + 1, body, `${rows} rows of ${cols}`).replace('<svg class="ws-factcue-svg"', `<svg class="ws-factcue-svg" data-ws-cueby="${by}"`);
        }
        const pitch = Math.min(3, 36 / Math.max(cols, rows)), r = pitch * 0.32;
        let body = '';
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) body += dot(0.5 + x * pitch + pitch / 2, 0.5 + y * pitch + pitch / 2, r, false);
        return wrap(cols * pitch + 1, rows * pitch + 1, body, `${rows} rows of ${cols}`);
    }
    if (kind === 'array') {
        // Facts card F2 (owner 2026-11-07; critic laned-restart r4 R4-2): on a ÷ fact the support is a TRUE array, drawn
        // top-left in ONE frame for the section, so every cell of the section has one geometry and one answer place.
        // LANDSCAPE (facts card §5.9, owner 2026-11-13: "arrays landscape so they can be bigger"): the divisor is the
        // number of ROWS, the quotient's dots across each (28 ÷ 4 = 4 rows of 7); the frame (`p.frame`) is the band's top
        // quotient's columns by the largest divisor's rows, so it is wider than tall, and 0 ÷ n is a short wide frame.
        const cols = b ? a / b : 0, rows = b;
        const rowsWord = (n) => `${n} ${n === 1 ? 'row' : 'rows'}`;
        if (p.frame && Number(p.frame.cols) > 0 && Number(p.frame.rows) > 0) {
            const fc = Number(p.frame.cols), fr = Number(p.frame.rows), pitch = Number(p.frame.pitch) || 2.6, r = pitch * 0.377, pad = 0.8;   // (r: 0.98 mm at the old 2.6 pitch)
            // WDS RP-81 (critic r5 R5-3): a 1.5 mm subitising gap after every 5th row and column of an array over 5
            const gap = (n) => Math.floor(n / 5) * ARRAY_GAP_MM;
            const span = (n) => n * pitch + (n > 5 ? gap(n - 1) : 0);
            const w = span(fc) + 2 * pad, h = span(fr) + 2 * pad;
            let body = `<rect x="0.2" y="0.2" width="${f2(w - 0.4)}" height="${f2(h - 0.4)}" rx="1.2" fill="none" stroke="${INK}" stroke-width="0.3"/>`;
            const some = Number.isInteger(cols) && cols > 0 && rows > 0;
            if (some) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) body += dot(pad + x * pitch + pitch / 2 + (fc > 5 ? gap(x) : 0), pad + y * pitch + pitch / 2 + (fr > 5 ? gap(y) : 0), r, false);
            return wrap(w, h, body, some ? `array, ${rowsWord(rows)} of ${cols}` : 'no dots');
        }
        if (!cols || !rows) return '';
        const pitch = Math.min(3, 36 / Math.max(cols, rows)), r = pitch * 0.32;
        // WDS RP-81: the 1.5 mm subitising gap after every 5th row and column of an array over 5
        const gap = (n) => Math.floor(n / 5) * ARRAY_GAP_MM;
        const span = (n) => n * pitch + (n > 5 ? gap(n - 1) : 0);
        let body = '';
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) body += dot(0.5 + x * pitch + pitch / 2 + (cols > 5 ? gap(x) : 0), 0.5 + y * pitch + pitch / 2 + (rows > 5 ? gap(y) : 0), r, false);
        return wrap(span(cols) + 1, span(rows) + 1, body, `${rowsWord(rows)} of ${cols}`);
    }
    if (kind === 'think') {
        // (critic r2 R2-4: "= 108" ran over the 36 mm box's border and the box touched the "x". The box is
        // measured from its text - Andika advances, "Think:" 2.9 em, a digit 0.59 em, a space 0.26 em, a
        // sign 0.6 em - and sized for a 2-digit factor and a 3-digit product, so every cell of a page draws
        // one box of one width with 2 mm of white inside each end.)
        const fs = 3.6, ADV = 0.59, SP = 0.26, SG = 0.6;
        const bd = Math.max(2, String(b).length), ad = Math.max(3, String(a).length);
        const leftW = (2.9 + SP + bd * ADV + SP + SG) * fs;
        const bx = 2 + leftW + 1.8, bw = 5.4;
        const rx = bx + bw + 1.2;
        const rightW = (SG + SP + ad * ADV) * fs;
        const w = Math.ceil((rx + rightW + 2) * 10) / 10, h = 9;
        const body = `<rect x="0.3" y="0.3" width="${f2(w - 0.6)}" height="${h - 0.6}" rx="1.5" fill="none" stroke="${INK}" stroke-width="0.35"/>`
            + text(2, 6, `Think: ${b} ×`, fs, 'start')
            + `<rect x="${f2(bx)}" y="1.8" width="${bw}" height="5.4" rx="0.8" fill="none" stroke="${INK}" stroke-width="0.35"/>`
            + text(rx, 6, `= ${a}`, fs, 'start');
        return wrap(w, h, body, `think ${b} times what is ${a}`);
    }
    return '';
}
// S2: the supports model draws the same cues round any template (support-draw.js).
installCueDrawer(factCue);

/** Height (mm) a cue adds under the fact on paper. */
const cueHMm = (p) => {
    const m = /height="([\d.]+)mm"/.exec(factCue(p));
    return m ? Math.ceil(Number(m[1]) + 4) : 0;
};
// (no table named: a x b is a groups of b, as the chart reads it, so its rows hold b dots)
// (`guideCue`, a times-table lesson's ref: the help a fact with no cue of its own takes on a Guided cell - scaffold level 2 or 3 - and
// loses below it)
const cued = (p, ctx) => (p && !p.cue && p.guideCue && !(p.supports && (p.supports.on || []).length) && Number((ctx && ctx.scaffoldLevel) || 0) >= 2 ? Object.assign({}, p, { cue: p.guideCue, cueBig: true }, p.cueBy || p.op !== '*' ? {} : { cueBy: p.b }) : p);
const withCue = (html, p) => (p && p.cue ? `${html}<div class="ws-factcue" style="margin-top:3mm;">${factCue(p)}</div>` : html);

/* ------------------------------------------------------------------ registry template */

/**
 * The column count this cell is drawn at, resolved ONE way for render, footprint and gridItem:
 * the payload wins, then the dialog option, then the preset's Auto (TY-30). They disagreed
 * before, so a page whose dialog chose 10 columns was laid out at the 5-column footprint.
 */
const columnsOf = (p, ctx) => p.columns || (ctx && ctx.options && ctx.options.factColumns) || FACT_AUTO_COLS[ctx && ctx.size] || FACT_AUTO_COLS.L;
/**
 * Wave 1 lane D round 8 (critic r6 D6-1): a fact dealt among boxed column work (`boxAns`, Mixed
 * Multiplication) is drawn on paper at its size's digit metric - the size the missing-digit
 * stacks and the column work beside it use - so one row of column problems holds ONE digit size
 * (the fact ladder's 28 pt beside 16 pt stacks at S read as two scales). Never smaller than the
 * size's metric (content never shrinks); 0 when the fact is not boxed or is drawn on screen.
 */
const boxedPt = (p, ctx) => (p.boxAns === true && ctx && !(ctx.mode === 'screen' && !ctx.static) && SIZES[ctx.size] ? SIZES[ctx.size].digitPt : 0);

/* ----------------------------------------------------------------- the across form */

/** VA-71: an across fact prints at most 4 columns. */
export const ACROSS_MAX_COLS = 4;
/** The "answer below" form's tighter operator track and gap (em). */
const ACROSS_TIGHT_OP_EM = 0.8;
const ACROSS_TIGHT_GAP_EM = 0.18;
/** The drawn height of a vertical fact (em): two operand rows, the rule, the answer zone. */
const VERT_FACT_EM = 3.6;
/** An across fact whose answer stays beside it is one line tall (em): the line, and room to write. */
const BESIDE_FACT_EM = 1.6;
/** Advance of one Andika digit (em), for the width estimates below. */
const DIGIT_EM = 0.56;
/** A cell's content width at `cols` columns: the nominal width less the side pads and borders. */
const contentMm = (cols) => 186 / Math.max(1, cols) - 6.6;
const isAcross = (p) => p.notation === 'horiz' || p.notation === 'horizontal';
const explicitCols = (p, ctx) => Number(p.columns || (ctx && ctx.options && ctx.options.factColumns)) || 0;
/**
 * Is this fact drawn across? Only when its notation asks for it AND the page's column count
 * allows an across fact (VA-71: at most 4). A fact-rows page of 5 or more columns is a page of
 * vertical rows, so the same fact is drawn vertical there (VA-65 for division: the dividend
 * over the divisor, the operator in its own track). The screen twin always keeps its notation.
 */
const drawsAcross = (p, ctx) => isAcross(p) && !(ctx && ctx.mode !== 'screen' && explicitCols(p, ctx) > ACROSS_MAX_COLS);
/** Width (mm) of the across fact with its answer line beside it. */
const besideMm = (p, pt, size) => {
    const em = EM_MM[pt] || (pt / 72) * 25.4;
    const glyphs = DIGIT_EM * (String(p.a).length + String(p.b).length) + 2 * 1 + 4 * 0.28;
    return em * glyphs + blankWidth(Math.max(2, Number(p.digits) || 3), size);
};
/** Width (mm) of the across fact with its answer line stacked below (DN-22). */
const belowMm = (p, pt, size) => {
    const em = EM_MM[pt] || (pt / 72) * 25.4;
    const glyphs = DIGIT_EM * (String(p.a).length + String(p.b).length) + 2 * ACROSS_TIGHT_OP_EM + 3 * ACROSS_TIGHT_GAP_EM;
    return Math.max(em * glyphs, blankWidth(Math.max(2, Number(p.digits) || 3), size));
};
/**
 * The digit size of an across fact. `across: 'beside'` (one line, its answer on it) follows the
 * sheet's SIZE on paper: the payload's point size (or the ladder's) is its ceiling, the preset's
 * digit size its value below that (wave 1 lane D round 4, D3 / LESSONS L1: at S the ladder grew
 * the line back to 24 pt, so S printed the same 2 x 8 page as L). Other facts keep TY-30.
 */
const acrossPt = (p, ctx, base) => {
    if (p.across !== 'beside' || !ctx || ctx.mode === 'screen') return base;
    const s = SIZES[ctx.size];
    return s && s.digitPt ? Math.min(base, s.digitPt) : base;
};
/** 'beside' when the answer fits beside the sentence at this column count, else 'below'. */
const acrossForm = (p, ctx, pt) => {
    // `across: 'beside'` (add_sub_10s / add_sub_100s, wave 1 lane D, critic 2026-10-02): the answer
    // stays ON the equation line at every column count; the page takes as few columns as the
    // whole sentence needs, never the "answer stacked below" form.
    if (p.across === 'beside') return 'beside';
    const cols = explicitCols(p, ctx);
    if (!cols || (ctx && ctx.mode === 'screen')) return 'beside';
    return besideMm(p, pt, ctx.size) <= contentMm(cols) - 1 ? 'beside' : 'below';
};

const compute = (p) => {
    switch (p.op) {
        case '+': return Number(p.a) + Number(p.b);
        case '-': case '−': return Number(p.a) - Number(p.b);
        case '*': case 'x': case '×': return Number(p.a) * Number(p.b);
        case '/': case '÷': return Number(p.b) ? Number(p.a) / Number(p.b) : null;
        default: return null;
    }
};

/* --------------------------------------------------- basic addition with regrouping */

/**
 * VA-10 (2026-09-25 regrade): basic `add` reaches regrouped sums (19 + 19 = 38), and a sum that
 * regroups needs its carry box. An addition fact whose band has a 3-digit answer track (the
 * `add` band, `digits` >= 3), or whose payload says `regroup: 'add'`, is drawn as the column
 * STACK with its regroup strip on a practice page (4 columns or fewer): a carry box over every
 * column but the ones, on every item, so the boxes reveal nothing (VA-10). A fact-rows page
 * (5 or more columns) is a fact drill and keeps the fact; `regroup: false` keeps it everywhere;
 * the screen twin keeps its own column form. Addition facts within 20 (`digits` 2) are facts.
 */
const wantsStack = (p) => !isAcross(p) && (p.op === '+')
    && (p.regroup === 'add' || p.regroup === true || (p.regroup === undefined && Number(p.digits) >= 3));
const drawsStack = (p, ctx) => wantsStack(p) && !(ctx && ctx.mode === 'screen')
    && explicitCols(p, ctx) > 0 && explicitCols(p, ctx) <= ACROSS_MAX_COLS;
const stackPayload = (p) => ({
    operands: [Number(p.a), Number(p.b)], op: '+', regroup: 'add', ...(p.supports ? { supports: p.supports } : {}),
    ansDigits: factDigitTracks(p.a, p.b, p.digits || String(compute(p) ?? '').length),
});

register('fact', {
    /** P11: the fact, then its hint cue when the payload carries one (`cue`, see factCue). */
    render(p0, ctx) {
        const p = cued(p0, ctx);
        if (drawsStack(p, ctx)) return withCue(getCell('stack').render(stackPayload(p), ctx), p);
        return withCue(this.renderFact(p, ctx), p);
    },
    renderFact(p, ctx) {
        const value = p.ans !== undefined ? p.ans : compute(p);
        const cols = columnsOf(p, ctx);
        const pt = drawsAcross(p, ctx) ? acrossPt(p, ctx, p.pt || factDigitPt(cols)) : (p.pt || boxedPt(p, ctx) || factDigitPt(cols));
        // VA-71 / the notation option: vertical rows first, then a horizontal block. An across
        // fact on a page of more than 4 columns (a fact-rows page) is drawn vertical (VA-65).
        const tn = touchNumbers(p);
        const to = touchOpts(pt, ctx.mode === 'screen' ? 'px' : 'pt', 'solid', ctx.photocopySafe);
        if (drawsAcross(p, ctx)) {
            const nd = Math.max(2, Number(p.digits) || 3);
            const A0 = touchNumberHTML(p.a, tn.a, to), B0 = touchNumberHTML(p.b, tn.b, to);
            // The key's value is written at the DIGIT size and weight, on the line, like the
            // pupil's own digits (AK-1) - never the small bold of a caption.
            const slot = blank({ id: 'ans', kind: 'number', shape: 'line', digits: nd, graded: true, order: 0, maxLength: nd, inputmode: 'numeric', scopes: ['full', 'answer-only'] }, ctx, value)
                .replace(/(<span class="ws-line[^"]*" style="[^"]*)"/, `$1;font-size:1em;font-weight:${ctx.state === 'answered' || ctx.state === 'wrong' ? 700 : 400};display:inline-flex;align-items:flex-end;justify-content:center;line-height:1.1"`);
            const o = (g, w) => `<span class="o"${w ? ` style="width:${w}em"` : ''}>${g}</span>`;
            // On paper an across fact keeps the vertical fact's height (VA-70: one fact cell
            // height whichever way it is drawn), the spare below the answer (PG-14). So the
            // same item measured across at 1 column and vertical at 5 is one height, not a
            // "collapse" (the host's reflow check), and the answer stays in the top half (CL-4).
            // `across: 'beside'` holds no spare height: the one line stands in the MIDDLE of its cell
            // (margin:auto), so a row stretched to share the page splits its spare above and below
            // (wave 1 lane D: the line pinned to the top of a cell half empty under it).
            // (a times-table lesson's fact with its dots under it holds none either: the dots follow the answer line)
            const hold = ctx.mode === 'screen' ? '' : p.across === 'beside' ? 'margin:auto 0;' : p.guideCue && p.cue ? '' : `min-height:${VERT_FACT_EM}em;`;
            if (acrossForm(p, ctx, pt) === 'below') {
                // DN-22's "answer stacked below": the sentence on one line with tighter operator
                // tracks, the same answer line under it, centred. Its width is the sentence
                // alone, so "60 ÷ 12 =" fits a 3- or 4-column page where the answer beside it
                // would not (the answer line itself is unchanged: SL-12, AK-4).
                return `<div class="ws-eq ws-eq-below" style="--ws-digit:${pt}pt;${hold}flex-direction:column;align-items:center;justify-content:flex-start;gap:0.12em">`
                    + `<span style="display:flex;align-items:flex-end;gap:${ACROSS_TIGHT_GAP_EM}em;white-space:nowrap">`
                    + `<span>${A0}</span>${o(opGlyph(p.op), ACROSS_TIGHT_OP_EM)}<span>${B0}</span>${o('=', ACROSS_TIGHT_OP_EM)}</span>${slot}</div>`;
            }
            const eq = `<div class="ws-eq" style="--ws-digit:${pt}pt">`
                + `<span>${A0}</span>${o(opGlyph(p.op))}<span>${B0}</span>${o('=')}${slot}</div>`;
            return hold ? `<div class="ws-eq-hold" style="font-size:${pt}pt;${hold}">${eq}</div>` : eq;
        }
        const n = factDigitTracks(p.a, p.b, p.digits || String(value ?? '').length);
        const item = fact(p.a, p.b, p.op, { pt, digits: n, padTop: p.padTop !== undefined ? p.padTop : factPadTop(ctx.label && ctx.label.style, cols), touch: tn.a || tn.b ? { ...tn, o: to } : null, opEm: Number(p.opEm) || 0 });
        // `fact()` returns a grid item, so the ladder's point size rides on the CELL. Through
        // the registry the template must stand alone, so the same value is inlined here.
        item.html = item.html.replace('<div class="ws-fact" style="', `<div class="ws-fact" style="--fd:${pt}pt;`);
        // SCC-T15 parity: the open answer zone is typed on screen, in the same place.
        // `boxAns` (a fact dealt among boxed column work, mixed_multiplication): the printed answer is
        // the kit's answer box too, so the pupil sees where to write (wave 1 lane D).
        if ((ctx.mode === 'screen' && !ctx.static) || (p.boxAns === true && !Array.isArray(ctx.stepTracks))) {
            const slot = blank({
                id: 'ans', kind: 'number', shape: 'box', digits: n, graded: true, order: 0,
                maxLength: n, inputmode: 'numeric', scopes: ['full', 'answer-only'],
            }, ctx, this.answerKey(p));
            // (round 8, critic r6 D6-1) on paper the box is sized from the fact's OWN digit size: as
            // tall as a digit line (never under Hw) and as wide as the widest answer's digit tracks,
            // so the pupil writes at the size of the problem and the key's digits sit inside it.
            const paperBox = ctx.mode !== 'screen' || ctx.static
                ? slot.replace('class="ws-box', 'class="ws-box ws-factbox').replace(/style="--w:([\d.]+)mm"/, `style="--w:$1mm;--fn:${Math.max(n, String(this.answerKey(p).value ?? '').length)}"`)
                : slot;
            return item.html.replace('<span class="rule"></span>', `<span class="rule"></span><span class="ws-factans${paperBox !== slot ? ' ws-factans--box' : ''}" style="grid-column:2 / -1">${paperBox}</span>`);
        }
        // The answer zone under the sum rule is open (PG-14: all spare height goes below the
        // rule). It is the same slot in every state (AK-4: the key and the pupil page carry the
        // same slots), and a written value sits on the digit tracks, right-aligned to the ones
        // (TY-20), so the key's digits stand under the digits of the problem.
        const ink = ctx.state === 'blank' ? null : ctx.state === 'traced' ? 'trace' : 'solid';
        const shown = ctx.state === 'wrong' ? (ctx.wrong && ctx.wrong.value) : value;
        const text = ink && shown !== undefined && shown !== null ? String(shown) : '';
        // INK-3 / LS-1: a trace digit is grey, or a dotted outline when photocopy-safe.
        const cls = ink === 'trace' ? (ctx.photocopySafe ? 'ws-factans ws-dotted' : 'ws-factans ws-trace') : 'ws-factans';
        // S5 step state (steps.js): one {ch, ink} per answer track, the newest grey (P-LC-9).
        const st = Array.isArray(ctx.stepTracks) ? ctx.stepTracks : null;
        const w = st ? st.length : Math.max(n, text.length);
        const cells = st
            ? st.map((tk) => (tk ? `<span class="${tk.ink === 'trace' ? (ctx.photocopySafe ? 'ws-dotted' : 'ws-trace') : ''}" data-ws-ink="${tk.ink}" style="text-align:center">${tk.ch}</span>` : '<span></span>')).join('')
            : [...text.padStart(w, ' ')].map((ch) => `<span style="text-align:center">${ch === ' ' ? '' : ch}</span>`).join('');
        return item.html.replace('<span class="rule"></span>',
            `<span class="rule"></span><span class="${cls}" data-ws-slot="ans" data-ws-shape="open"${ink ? ` data-ws-ink="${ink}"` : ''} `
            + `style="grid-column:${w > n ? 1 : 2} / -1;font-weight:${ink === 'solid' ? 700 : 400};font-feature-settings:'cv04' 1;font-variant-numeric:lining-nums tabular-nums;display:grid;grid-template-columns:repeat(${w}, ${FACT_TRACK_EM}em);justify-content:end;height:1.15em;line-height:1.15">${cells}</span>`);
    },
    answerKey(p) {
        const value = p.ans !== undefined ? p.ans : compute(p);
        const slots = { ans: { value: String(value), graded: true } };
        // A fact that may be drawn as a stack (above) keys the stack's slots too: `answerKey` has
        // no ctx, so it cannot know which of the two drawings a page chose.
        if (wantsStack(p)) Object.assign(slots, getCell('stack').answerKey(stackPayload(p)).slots);
        return { value, display: String(value), slots };
    },
    footprint(p, ctx) {
        p = cued(p, ctx);
        if (drawsStack(p, ctx)) return getCell('stack').footprint(stackPayload(p), ctx);
        const cols = columnsOf(p, ctx);
        const n = factDigitTracks(p.a, p.b, p.digits || String(compute(p) ?? '').length);
        const vertW = Math.ceil(factWidthMm(cols, n, p.b, p.op) + 4);
        if (drawsAcross(p, ctx)) {
            // VA-71: a horizontal fact follows the equation fit function (DN-22), which clamps it
            // to 4 columns. It has three drawings, chosen by the column count it is drawn at:
            // the answer beside the sentence where that fits, the answer stacked below it where
            // it does not (a 3- or 4-column page), and the vertical fact on a page of 5 or more.
            // With no column count yet, the footprint is the narrowest of them (the host
            // measures each count it may choose, DN-10); with one, it is the form drawn there.
            const cAt = explicitCols(p, ctx);
            const ptA = acrossPt(p, ctx, p.pt || factDigitPt(Math.min(cAt || ACROSS_MAX_COLS, ACROSS_MAX_COLS)));
            const across = Math.ceil((p.across === 'beside' || (cAt && acrossForm(p, ctx, ptA) === 'beside') ? besideMm(p, ptA, ctx.size) : belowMm(p, ptA, ctx.size)) + 4);
            if (p.across === 'beside') {
                // One line tall (BESIDE_FACT_EM) with the label keep-out above and a pad below: the
                // cell is as tall as its sentence needs, and the width is the whole sentence, so the
                // page picks the widest column count the sentence fits.
                const emA = EM_MM[ptA] || (ptA / 72) * 25.4;
                return { wMm: across, hMm: Math.ceil(emA * BESIDE_FACT_EM + 8), measure: false, factLike: true, maxCols: ACROSS_MAX_COLS };
            }
            return {
                wMm: cAt ? across : Math.min(across, vertW), hMm: factCellHMm(cols, ctx.size) + cueHMm(p), measure: !!p.cue,
                // No `tracks`: an across fact is not stacked work, so 12.3's stacked-digit clamp
                // (which read it as a 3-track Daily stack and held a fact-rows page to 4) does
                // not apply; its vertical drawing is a fact (VA-70), never a stack.
                // It is a fact cell either way, VA-70's height (the drawing holds it, above), so
                // its height is the fact cell's with the pads inside (`factLike`); a fact with a
                // P11 cue is measured instead.
                // VA-71's 4-column clamp is a design rule, not an author's guess at L: held at
                // every size (hardCap), so an across fact page is never re-laid at 5 columns,
                // where it would be drawn vertical while its screen twin stays across (SP-1).
                factLike: !p.cue, maxCols: ACROSS_MAX_COLS, hardCap: true,
            };
        }
        // P11: a fact with a cue is no longer a bare fact row: it is measured, three to a row.
        if (p.cue) {
            return {
                wMm: Math.ceil(Math.max(vertW, 42)), hMm: factCellHMm(cols, ctx.size) + cueHMm(p),
                measure: true, factLike: false, maxCols: 3, tracks: FACT_TRACKS,
            };
        }
        return {
            wMm: vertW,
            hMm: factCellHMm(cols, ctx.size),      // VA-70
            // RUBRIC H13 (sub_facts / add_facts / mult_facts Independent at S, 48 % empty under the
            // rule): VA-70's height already holds the fact's open answer zone (1.15 em of writing room
            // under the rule) and its pads, so the dense pass's extra fifth of room (layout.js
            // DENSE_ROOM 1.2) cost S a row - 4 rows of 20 facts, each then stretched to 57 mm. A bare
            // fact asks for none: S prints 5 x 5 and M 4 x 5 in 45 mm rows.
            denseRoom: 1,
            measure: false, factLike: true, maxCols: 10, tracks: FACT_TRACKS,
        };
    },
    inputs(p, ctx) {
        if (drawsStack(p, ctx)) return getCell('stack').inputs(stackPayload(p), ctx);
        // SCC-T13: the shape reported is the shape `render` draws for the same arguments. The
        // vertical fact's zone is open on paper and a digit box on screen.
        const horiz = drawsAcross(p, ctx);
        const screen = ctx && ctx.mode === 'screen' && !ctx.static;
        return [{
            id: 'ans', kind: 'number', shape: horiz ? 'line' : (screen || p.boxAns === true ? 'box' : 'open'), graded: true,
            order: 0, maxLength: 3, inputmode: 'numeric', scopes: ['full', 'answer-only'],
        }];
    },
    layout() { return { card: 'card-simple', checker: 'value' }; },
    /**
     * S5 / P-LC-9: the fact after step k of `steps`. A fact drawn as a stack hands over to the
     * stack's own step state; an across fact has one slot (blank, then grey, then black); a
     * vertical fact writes the place marks digit by digit on its answer tracks.
     */
    stepState(p, steps, k, ctx) {
        if (drawsStack(p, ctx)) return getCell('stack').stepState(stackPayload(p), steps, k, ctx);
        const marks = stepMarks(steps, k);
        if (drawsAcross(p, ctx)) return this.renderFact(p, Object.assign({}, ctx, { state: singleSlotState(marks) }));
        const value = p.ans !== undefined ? p.ans : compute(p);
        const n = factDigitTracks(p.a, p.b, p.digits || String(value ?? '').length);
        const w = Math.max(n, String(value ?? '').length);
        return this.renderFact(p, Object.assign({}, ctx, { state: 'blank', stepTracks: placeDigits(w, marks) }));
    },
    /** The cell class and custom properties a fact cell carries (TY-30 ladder, CL-30 tab clearance). */
    gridItem(p, ctx) {
        if (drawsStack(p, ctx)) return { cls: '', style: '' };
        const cols = columnsOf(p, ctx);
        const pt = drawsAcross(p, ctx) ? acrossPt(p, ctx, p.pt || factDigitPt(cols)) : (p.pt || boxedPt(p, ctx) || factDigitPt(cols));
        return { cls: 'fact', style: `--fd:${pt}pt;--fp:${p.padTop !== undefined ? p.padTop : factPadTop(ctx.label && ctx.label.style, cols)}mm` };
    },
});

/** TY-22: fact tracks never change with the look. Exported so a lint can assert it. */
export const FACT_GEOMETRY = Object.freeze({ tracks: FACT_TRACKS, trackEm: FACT_TRACK_EM });

/** The writing height a fact row's answer zone keeps, by preset (section 3.2). */
export const factWriteMm = (size) => SIZES[size].writeMm;

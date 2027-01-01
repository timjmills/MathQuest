// js/modules/sheet/cells/equation.js
// Horizontal number sentences with the unknown in ANY position, and the stacked fraction.
//
// Rules: section 6 "Equation frame" (lines for numbers, circles for signs), TY-25 (horizontal
// equations keep natural digit spacing with 1 em slots for each operator and for `=`; the
// 0.95 em Daily track applies to stacked work only), TY-7 (fractions are always stacked over a
// bar - a slash fraction is a defect), DN-22 the equation fit function.
//
// Pure module (SCC-01).

import { opGlyph, DEFAULT_SIZE, blankWidth, STRETCH_CAP } from '../tokens.js';
import { esc, line, box, circle, blank, WRITE_ABOVE } from '../cell.js';
import { register } from '../registry.js';
import { stepMarks, singleSlotState } from '../steps.js';
import { touchNumbers, touchNumberHTML, touchOpts } from '../support-draw.js';

const OP_RE = /^[+\-*x/=<>]$/;

/**
 * A horizontal equation.
 *
 * `parts` are literals plus three placeholders:
 *   '_line'   a number the pupil writes   (shape `line`)
 *   '_box'    a missing number in an expression (shape `box`)
 *   '_circle' a sign: + - x / or < = >    (shape `circle`)
 *
 * @param {Array<string|number>} parts
 * @param {'S'|'M'|'L'} [size]
 * @param {number} [digits]   digits in the longest expected answer -> B(n)
 */
export function equation(parts, size = DEFAULT_SIZE, digits = 2) {
    return `<div class="ws-eq">${parts.map((p) => p === '_line' ? line(digits, size) : p === '_box' ? box(digits, size) : p === '_circle' ? circle()
        : OP_RE.test(String(p)) ? `<span class="o">${opGlyph(p)}</span>` : `<span>${esc(p)}</span>`).join('')}</div>`;
}

/** TY-7: a fraction is always stacked over a bar, including inside story text. */
export const frac = (n, d) => `<span class="ws-frac"><span>${n}</span><span>${d}</span></span>`;

/** A mixed number: the whole part stays at working digit size (section 3.2). */
export const mixed = (whole, n, d) => `<span class="ws-mixed"><span class="ws-whole">${esc(whole)}</span>${frac(n, d)}</span>`;

/**
 * Build the parts of `a op b = c` with one position unknown.
 * @param {{a: *, b: *, op: string, result: *, unknown?: 'a'|'b'|'op'|'result'|'none'}} p
 */
export function equationParts(p) {
    const u = p.unknown || 'result';
    return [
        u === 'a' ? '_box' : p.a,
        u === 'op' ? '_circle' : p.op,
        u === 'b' ? '_box' : p.b,
        '=',
        u === 'result' ? '_line' : p.result,
    ];
}

/* ------------------------------------------------------------------ registry template */

const compute = (p) => {
    switch (p.op) {
        case '+': return Number(p.a) + Number(p.b);
        case '-': case '−': return Number(p.a) - Number(p.b);
        case '*': case 'x': case '×': return Number(p.a) * Number(p.b);
        case '/': case '÷': return Number(p.b) ? Number(p.a) / Number(p.b) : null;
        default: return null;
    }
};
const unknownValue = (p) => {
    const u = p.unknown || 'result';
    if (u === 'a') return p.a;
    if (u === 'b') return p.b;
    if (u === 'op') return opGlyph(p.op);
    return p.result !== undefined && p.result !== null ? p.result : compute(p);
};
/** A division fact's across tracks: the fact template's tight ones (cells/fact.js ACROSS_TIGHT_*). */
const ACROSS_OP_EM = 0.8;
const ACROSS_GAP_EM = 0.18;
/**
 * The fraction fact on a fact-rows page (owner ruling 2026-10-30): the bar's side pad, the gap
 * before "=" and the "=" track (em). The "=" glyph's ink is 0.48 em, so a 0.62 em track keeps it
 * whole; the fraction 144 over 12 with its "=" is then 2.66 em of ink, 15.0 mm at 16 pt.
 */
export const FRAC_ROW_PAD_EM = 0.1;
// facts-print-fix r4 FRACEQ (critic 2026-11-05: "=" 0.85 mm from the bar end, read against the frame): 0.3 em of white
export const FRAC_ROW_GAP_EM = 0.3;
export const FRAC_ROW_EQ_EM = 0.62;
/**
 * Width (mm) of a division fact across with its answer line beside it, for the band's WIDEST
 * fact (a dividend one digit longer than the answer band, a divisor as long as it: 144 ÷ 12),
 * so every fact of one page takes the same form.
 */
const acrossBesideMm = (p, ctx) => {
    const pt = (ctx.metrics && ctx.metrics.digitPt) || 28;
    const em = (pt / 72) * 25.4;
    const d = Math.max(1, Number(p.digits) || 2);
    const aLen = Math.max(String(p.a).length, d + 1), bLen = Math.max(String(p.b).length, d);
    return em * (0.56 * (aLen + bLen) + 2 * ACROSS_OP_EM + 4 * ACROSS_GAP_EM) + blankWidth(d, ctx.size);
};
/** div_facts' across fact: the left inset of its sentence, the number tab's keep-out (mm; 8.3 at M's 5 mm tab, measured). */
const divKeepOutMm = (ctx) => 1.66 * ((ctx && ctx.metrics && ctx.metrics.tabMm) || 5);
/** The answer line under the sentence: on paper, in a column narrower than the line beside needs. */
const acrossBelow = (p, ctx) => {
    if (!ctx || ctx.mode === 'screen') return false;
    // A Mix page's across fact: always over its line, as tall as the page's bracket and fraction.
    if (p.mix) return true;
    const cols = Number(ctx.columns || (ctx.options && ctx.options.factColumns)) || 0;
    if (!cols) return false;
    // (div_facts critic r6 R6-2, CL-8: the sentence starts at the number tab's keep-out - about 1.66 tab sides from the cell's
    // left edge - and ends at the 3 mm right pad, so the line beside "110 ÷ 11 =" ran 0.5-0.8 mm from the right rule at M)
    // (`keepout`: the grid pages print-sheet.js marks; other pages keep the 2026-10 threshold)
    if (!p.keepout && !p.underTab) return acrossBesideMm(p, ctx) > 186 / cols - 6.6 - 1;
    // (`underTab`, owner ruling 2026-11-09 (a): a div_facts fact at L that starts under the number tab starts at the cell's
    // 3 mm pad, not right of the tab's keep-out)
    return acrossBesideMm(p, ctx) > 184 / cols - 3 - (p.underTab ? 3 : divKeepOutMm(ctx));
};
const slotShape = (p) => {
    const u = p.unknown || 'result';
    // `resultBox`: a page whose other items box their unknown boxes the result too (one answer shape
    // on the page, missing_mult_div, critic 2026-10-03)
    return u === 'op' ? 'circle' : u === 'result' ? (p.resultBox ? 'box' : 'line') : 'box';
};

register('equation', {
    render(p, ctx) {
        // multiply_three_numbers (lane lf-algebra, card design/cards/multiply-three): the three-factor chain. Additive: a
        // payload without `chain` draws exactly as before.
        if (p.chain) return chainRender(p, ctx);
        const u = p.unknown || 'result';
        const result = p.result !== undefined && p.result !== null ? p.result : compute(p);
        const digits = p.digits || String(unknownValue(Object.assign({}, p, { result }))).replace('-', '').length || 2;
        // SCC-T15: parity. The slot the pupil writes on paper is typed on screen, same shape.
        const slotHtml = blank({
            id: 'answer', kind: u === 'op' ? 'sign' : 'number', shape: slotShape(p),
            digits, graded: true, order: 0, inputmode: u === 'op' ? 'text' : 'numeric',
            scopes: ['full', 'answer-only'],
        }, ctx, ctx.state === 'wrong' ? (ctx.wrong && ctx.wrong.value) : unknownValue(Object.assign({}, p, { result })))
            // AK-2 (critic R1 D2): a value written on the line - the key's answer, a model's trace, a
            // pupil's claimed answer - is drawn at the DIGIT size, on the line, as the fact template
            // draws it; never the small caption size of the line's own default.
            .replace(/(<span class="ws-line[^"]*" style="[^"]*)"/, `$1;font-size:1em;font-weight:${ctx.state === 'answered' || ctx.state === 'wrong' ? 700 : 400};display:inline-flex;align-items:flex-end;justify-content:center;line-height:1.1"`);
        // P11: a ÷ sentence written the way the teacher ticked (`notation`): the dividend over the
        // divisor on a fraction bar, or the divisor outside a long-division bracket. The unknown
        // keeps its slot wherever it sits.
        // S2: touch dots on the GIVEN numbers (never on the unknown or the result).
        const tn = touchNumbers(p);
        const to = touchOpts((ctx.metrics && ctx.metrics.digitPt) || 28, ctx.mode === 'screen' ? 'px' : 'pt', 'solid', ctx.photocopySafe);
        const num = (k) => (tn[k] ? touchNumberHTML(p[k], true, to) : esc(p[k]));
        const isDiv = p.op === '/' || p.op === '÷';
        if (isDiv && (p.notation === 'fraction' || p.notation === 'bracket')) {
            const A = u === 'a' ? slotHtml : `<span>${esc(p.a)}</span>`;
            const B = u === 'b' ? slotHtml : `<span>${esc(p.b)}</span>`;
            const R = u === 'result' ? slotHtml : `<span>${esc(result)}</span>`;
            if (p.notation === 'fraction' && p.fact && u === 'result' && ctx.mode !== 'screen' && ctx.metrics && Number(ctx.metrics.factRowLineMm) > 0) {
                // A fact-rows page of 5 to 10 columns (owner ruling 2026-10-30: the fraction reaches 10
                // columns): the vertical-fact grammar - the fraction and its "=" on top, the answer line
                // under them, centred, in the column's width (DN-22's "answer stacked below"). The bar's
                // side pad and the "=" track are tightened (FRAC_ROW_*); the line is the band's blank
                // width, capped at the column's room (`factRowLineMm`), the same on every item (L3).
                const lineMm = Number(ctx.metrics.factRowLineMm);
                const slot = slotHtml.replace(/--w:[\d.]+mm/, `--w:${lineMm.toFixed(1)}mm`);
                if (Number(ctx.metrics.factRowMix) > 0) {
                    // A grid MIXING the ÷ forms (facts-print-fix r4, owner 2026-11-05: "every cell must look alike in
                    // placement ... one common baseline ... the answer slot in the same place"): the three lines of the
                    // stacked fact - the dividend's line (the bar at its foot), the divisor's line, the sum rule's room
                    // (2 mm + the heavy stroke) and the answer line - each as tall as the stacked fact's, so the digits of a
                    // row share two lines and the answer lines one place. The fraction and its "=" are centred together.
                    const ln = (x, bar) => `<span style="box-sizing:border-box;align-self:stretch;height:1.15em;display:flex;align-items:center;justify-content:center;padding:0 ${FRAC_ROW_PAD_EM}em;${bar ? 'border-bottom:1.5pt solid #000;' : ''}">${x}</span>`;
                    return `<div class="ws-eq ws-eq-mix" data-ws-notation="fraction" data-ws-fracrow="1" style="flex-direction:column;align-items:center;justify-content:flex-start;gap:0;line-height:1.15">`
                        + `<span style="display:flex;align-items:center;gap:${FRAC_ROW_GAP_EM}em;white-space:nowrap;height:2.3em">`
                        + `<span class="ws-divfrac" style="display:inline-flex;flex-direction:column;align-items:center;">${ln(A, true)}${ln(B, false)}</span>`
                        + `<span class="o" style="width:${FRAC_ROW_EQ_EM}em">=</span></span>`
                        + `<span aria-hidden="true" style="flex:none;height:calc(2mm + var(--ws-heavy, 1.5pt))"></span>`
                        + `<span style="flex:none;height:1.15em;display:flex;align-items:flex-end;justify-content:center">${slot}</span></div>`;
                }
                // CL-40: the numerator's ink clears the number tab's keep-out (tab side + 1 mm) below the
                // cell's 3 mm pad - the digit's line box starts 0.2 em above its ink, plus 0.3 mm.
                return `<div class="ws-eq ws-eq-below" data-ws-notation="fraction" data-ws-fracrow="1" style="flex-direction:column;align-items:center;justify-content:flex-start;gap:0.12em;margin-top:max(0mm, calc(var(--ws-tab, 5mm) - 1.7mm - 0.2em))">`
                    + `<span style="display:flex;align-items:center;gap:${FRAC_ROW_GAP_EM}em;white-space:nowrap">`
                    + `<span class="ws-divfrac" style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;">`
                    + `<span style="border-bottom:1.5pt solid #000;padding:0 ${FRAC_ROW_PAD_EM}em;">${A}</span><span style="padding:0 ${FRAC_ROW_PAD_EM}em;">${B}</span></span>`
                    + `<span class="o" style="width:${FRAC_ROW_EQ_EM}em">=</span></span>${slot}</div>`;
            }
            const body = p.notation === 'fraction'
                // D3 (critic R1): the fraction bar is a Heavy stroke (1.5 pt, stroke table), and "=" and the
                // answer line sit on the bar's axis (align-items:center below), on paper as on screen.
                ? `<span class="ws-divfrac" style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;">`
                    + `<span style="border-bottom:1.5pt solid #000;padding:0 0.2em;">${A}</span><span style="padding:0 0.2em;">${B}</span></span>`
                : `${B}<span style="border-top:0.75pt solid #000;border-left:0.75pt solid #000;border-top-left-radius:0.4em;padding:0.05em 0.3em 0 0.3em;margin-left:0.15em;">${A}</span>`;
            // CL-40 / PT-FRW-9 (Lane D restart critic r1 R1-15: "110" over its bar in the L tab's keep-out on
            // the Opener, Review and Reason It): a division FACT's numerator clears the number tab's keep-out
            // on every page type, as on fact rows - its line box starts below (tab side - 1.7 mm - 0.2 em).
            const eq = `<div class="ws-eq"${p.notation === 'bracket' ? ` ${WRITE_ABOVE}` : ''} data-ws-notation="${p.notation}"${p.notation === 'fraction' ? ' style="align-items:center"' : ''}>${body}<span class="o">=</span>${R}</div>`;
            return p.notation === 'fraction' && p.fact && ctx.mode !== 'screen'
                ? `<div data-ws-fractop="1" style="padding-top:max(0mm, calc(var(--ws-tab, 5mm) - 1.7mm - 0.2 * var(--ws-digit, 22pt)))">${eq}</div>` : eq;
        }
        if (p.fact && u === 'result') {
            // A division FACT across (div_facts Standard, alone or in Mix, critic R2 R-2): ONE across
            // look in the kit - the fact template's tight tracks (cells/fact.js ACROSS_TIGHT_*), so
            // "30 ÷ 5 =" reads the same on an Independent page, a fact-rows page and a lesson's
            // warm-up. In a column too narrow for the answer line beside the sentence (judged on
            // the band's widest fact, so one page holds one form, AX-4) the line goes under it,
            // centred (DN-22's "answer stacked below"), never a smaller digit (PG-20).
            // `data-ws-across` (CL-40, critic 2026-10-24 D1): a top-started across fact clears the label
            // keep-out by its top inset (css/sheet-kit.css, CL-40 block), whatever its width.
            const o = (g) => `<span class="o" style="width:${ACROSS_OP_EM}em">${g}</span>`;
            const sentence = `<span>${num('a')}</span>${o(opGlyph(p.op))}<span>${num('b')}</span>${o('=')}`;
            if (acrossBelow(p, ctx)) {
                // (`under`: the supports-off div_facts page, owner 2026-11-08 - the line sits at the foot of the cell, the
                // room above it is the writing room, so the cell holds no empty band under its last ink: RUBRIC H13)
                return `<div class="ws-eq ws-eq-below${p.under ? ' ws-eq-under' : ''}${p.left ? ' ws-eq-left' : ''}${p.plain ? ' ws-eq-divplain' : ''}" data-ws-across="1"${p.underTab ? ' data-ws-undertab="1"' : ''} style="flex-direction:column;align-items:center;justify-content:flex-start;gap:0.12em${p.left && p.fw ? `;--mq-fw:${p.fw}em` : ''}">`
                    + `<span style="display:flex;align-items:flex-end;gap:${ACROSS_GAP_EM}em;white-space:nowrap">${sentence}</span>${slotHtml}</div>`;
            }
            return `<div class="ws-eq" data-ws-across="1"${p.underTab ? ' data-ws-undertab="1"' : ''} style="gap:${ACROSS_GAP_EM}em">${sentence}${slotHtml}</div>`;
        }
        // Lane D R4d: a missing-number sentence (`resultBox`: every unknown boxed, missing_add_sub /
        // missing_mult_div) takes the kit's ONE across look - the fact template's tight tracks
        // (ACROSS_*), as a division fact across does - so a 2-digit sentence fits the 3 columns DN-22
        // gives it at M (with the 1 em tracks and .28 em gaps "18 − 12 = [ ]" overran a third of
        // the page by 0.5 mm and the page fell to 2 columns). Digits and box keep their size.
        const tight = !!p.resultBox;
        const oc = tight ? `<span class="o" style="width:${ACROSS_OP_EM}em">` : '<span class="o">';
        const pieces = [
            u === 'a' ? slotHtml : `<span>${num('a')}</span>`,
            u === 'op' ? slotHtml : `${oc}${opGlyph(p.op)}</span>`,
            u === 'b' ? slotHtml : `<span>${num('b')}</span>`,
            `${oc}=</span>`,
            u === 'result' ? slotHtml : `<span>${esc(result)}</span>`,
        ];
        return `<div class="ws-eq"${tight ? ` style="gap:${ACROSS_GAP_EM}em"` : ''}>${pieces.join('')}</div>`;
    },
    answerKey(p) {
        if (p.chain) return chainKey(p);
        const result = p.result !== undefined && p.result !== null ? p.result : compute(p);
        const value = unknownValue(Object.assign({}, p, { result }));
        const display = typeof value === 'number' ? value.toLocaleString('en-US') : String(value);
        return { value, display, slots: { answer: { value: String(value), graded: true, accept: [display] } } };
    },
    footprint(p, ctx) {
        if (p.chain) return chainFootprint(p, ctx);
        const em = (ctx.metrics.digitPt / 72) * 25.4;
        const isDivFact = p.fact && (p.op === '/' || p.op === '÷') && (p.unknown || 'result') === 'result';
        const A = String(p.a).length, B = String(p.b).length;
        // the drawn sentence: the GIVEN numbers (the unknown is the slot, counted once as the
        // blank), two 1 em operator tracks, four .28 em gaps (critic 2026-10-03: counting the
        // unknown's digits as well made "12 x 8 = ___" a full-width line at L, one column of 8)
        const u = p.unknown || 'result';
        const known = (u === 'a' ? '' : String(p.a)) + (u === 'b' ? '' : String(p.b)) + (u === 'result' ? '' : String(p.result ?? compute(p)));
        // A division fact's width is its narrowest drawn form (the cell picks the form for its
        // column, see acrossBelow): across, the sentence with the line under it; fraction, the bar
        // with "=" and the line beside it. Other sentences keep their across estimate.
        const wMm = isDivFact && p.notation === 'fraction'
            ? em * (0.56 * Math.max(A, B) + 0.4 + 2 * 0.28 + 1) + blankWidth(p.digits || 2, ctx.size) + 6
            : isDivFact && !p.notation
                ? Math.max(em * (0.56 * (A + B) + 2 * ACROSS_OP_EM + 3 * ACROSS_GAP_EM), blankWidth(p.digits || 2, ctx.size)) + 6
                : p.resultBox && !p.notation
                    // (R4d) a missing-number sentence on the tight across tracks (render, `tight`)
                    ? known.length * em * 0.58 + 2 * ACROSS_OP_EM * em + 4 * ACROSS_GAP_EM * em + blankWidth(p.digits || 2, ctx.size) + 6
                    : known.length * em * 0.58 + 2 * em + 4 * 0.28 * em + blankWidth(p.digits || 2, ctx.size) + 6;
        // a one-line sentence is its digit line (+1.5 mm); a fraction-bar or a division fact (its
        // line under it) adds the writing line
        const tall = p.notation === 'fraction' || isDivFact;
        return {
            // `fact` (div_facts' Fraction form): a one-line fact cell, packed like the other
            // fact forms of its page instead of measured as a visual.
            wMm: Math.ceil(wMm), hMm: Math.ceil(em * 1.15 + (tall ? ctx.metrics.writeMm + 4 : 1.5)) * (p.notation === 'fraction' ? 2 : 1), measure: p.notation === 'fraction' && !p.fact,
            factLike: !!p.fact, maxCols: 4, stretchCap: STRETCH_CAP.equation,
        };
    },
    inputs(p, ctx) {
        if (p.chain) return chainSlots(p).map((s) => Object.assign({}, s, { maxLength: 3, inputmode: 'numeric' }));
        const u = p.unknown || 'result';
        return [{
            id: 'answer', kind: u === 'op' ? 'sign' : 'number', shape: slotShape(p), graded: true,
            order: 0, maxLength: u === 'op' ? 1 : 4, inputmode: u === 'op' ? 'text' : 'numeric',
            scopes: ['full', 'answer-only'],
        }];
    },
    layout(p) { return { card: 'card-simple', checker: p && p.chain && p.form === 'both' ? 'list' : 'value' }; },
    /** S5 / P-LC-9: one slot - blank until the step that writes it (grey), black after it. */
    /** The Scripted Model's states (roles/scripted-model.js statesOf): state k draws the marks of steps 1..k, step k's grey. Only
     *  the three-factor chain has more than one writing place; every other equation keeps the blank states (`hasStates`). */
    hasStates: (p) => !!(p && p.chain),
    statePayload(p, steps, k) {
        const marks = {};
        for (const m of stepMarks(steps, k)) marks[m.slot] = m;
        return { payload: Object.assign({}, p, { marks }) };
    },
    stepState(p, steps, k, ctx) {
        if (p.chain) {
            const ink = {};
            for (const m of stepMarks(steps, k)) ink[m.slot] = m;
            // (both groupings: a chart panel draws the chain its step works on, the first or the second - six lines in each of four
            // panels ran the lesson's chart 9 mm past its frame, ws-cell-checks OVERFLOW)
            const own = p.form === 'both' && ((steps[k] && steps[k].marks) || []).map((m) => m.slot);
            const half = own && own.length ? (own.every((s) => /2$/.test(s)) ? 'R' : own.every((s) => !/2$/.test(s)) ? 'L' : null) : null;
            return chainRender(half ? Object.assign({}, p, { half }) : p, ctx, ink);
        }
        return this.render(p, Object.assign({}, ctx, { state: singleSlotState(stepMarks(steps, k)) }));
    },
});

/**
 * DN-22 - the equation fit function. How many equation cells fit a row at this width without
 * shrinking anything (PG-20: content never shrinks to fit).
 */
export function equationColumns(sampleWMm, availableWMm = 186, maxCols = 4) {
    return Math.max(1, Math.min(maxCols, Math.floor(availableWMm / sampleWMm)));
}

/* ------------------------------------------------------- the three-factor chain (multiply_three_numbers) */
// Card design/cards/multiply-three (signed 2026-11-20). Payload:
//   {chain: true, f: [a, b, c], group: 'L' | 'R' (the bracketed pair: a × b, or b × c), form: 'solve' | 'choose' | 'both' |
//    'missing', bracket: bool (the printed bracket, the hint that fades), turn: bool (the pair making 10 sits apart: the
//    chain prints '= (a × c) × b' after 'a × b × c'), at: the missing factor's place (0-2, form 'missing'), digits}
//   ('missing' is two lines: the sentence with its box, and the two known numbers multiplied, a working place)
// Lines: the '=' signs in one column (a two-column grid); the inner product box is working (ungraded); the product line is
// the ONE graded answer ('both': one per chain, 'answer' and 'answer2'). TY-25: 1 em tracks for × and =; SL-3: the product
// after '=' is a line, a number inside an expression is a box.

/** The white of a 'missing' cell (em): between its two lines, and under them. Generous, so the card's 10 at M and 8 at L (Q8) fill
 *  their page; no single band passes 28 % of the cell (ws-empty-band EB-BAND). A panel that already fills its frame stays close. */
const MISSING_WHITE = { M: { gap: 1.28, foot: 0.3 }, L: { gap: 1.24, foot: 0.52 }, guided: { gap: 1.13, foot: 0.04 }, guidedL: { gap: 1.05, foot: 0.04 }, close: { gap: 1.14, foot: 0.2 }, model: { gap: 1.62, foot: 0.42 }, example: { gap: 1.6, foot: 0.62 } };
/** (`example`: three rows under a worked example at M take the room a fourth would, or a quarter of the page stood white - ws-sibling-compare PAGEFILL) */
const missingWhite = (ctx, marks = null, p = null) => (p && p.beside && !marks && ctx.size === 'M' && !ctx.wrong && !ctx.guided ? MISSING_WHITE.example : marks && ctx.size !== 'L' && !ctx.guided ? MISSING_WHITE.model : ctx.wrong ? MISSING_WHITE.close : ctx.guided ? (ctx.size === 'L' ? MISSING_WHITE.guidedL : MISSING_WHITE.guided) : MISSING_WHITE[ctx.size] || MISSING_WHITE.M);
/** Two ways, in em: the white between the lines of one way, and on each side of the rule between the ways. Practice cells take generous
 *  rows (M and L two a column, card Q8); a panel, a Guided cell or a step state stays close;
 *  a Review at M keeps the room of its Mixed Review row (at L none fits). */
const BOTH_GAP = { M: { line: 0.7, way: 1.42 }, L: { line: 0.34, way: 1.02 }, review: { line: 0.35, way: 0.95 }, close: { line: 0.18, way: 0.82 }, closeL: { line: 0.08, way: 0.73 } };
const chainProduct = (p) => p.f.reduce((x, y) => x * y, 1);
/** The pair the chain multiplies first and the factor left: from the group, or the turned pair (a and c). */
function chainPair(p, group = p.group) {
    const [a, b, c] = p.f;
    if (p.turn) return { x: a, y: c, rest: b, left: true };
    return group === 'R' ? { x: b, y: c, rest: a, left: false } : { x: a, y: b, rest: c, left: true };
}
/** The two factors a 'missing' chain prints, in order. */
const chainKnown = (p) => p.f.filter((_, i) => i !== (p.at || 0));
const chainDigits = (p) => Math.max(2, String(chainProduct(p)).length);

/** Every writing place of a chain, in order: [{id, shape, digits, graded, value}]. */
function chainSlots(p) {
    const P = chainProduct(p);
    const d = chainDigits(p);
    const base = (id, shape, digits, graded, value, order) => ({
        id, kind: 'number', shape, digits, graded, value: String(value), order, scopes: graded ? ['full', 'answer-only'] : ['full'],
    });
    if (p.form === 'missing') {
        const k = chainKnown(p);
        return [base('answer', 'box', 1, true, p.f[p.at || 0], 0), base('inner', 'box', 2, false, k[0] * k[1], 50)];
    }
    if (p.form === 'both') {
        const L = chainPair(p, 'L'), R = chainPair(p, 'R');
        return [
            base('inner', 'box', d, false, L.x * L.y, 50), base('answer', 'line', d, true, P, 0),
            base('inner2', 'box', d, false, R.x * R.y, 51), base('answer2', 'line', d, true, P, 1),
        ];
    }
    const pr = chainPair(p);
    const out = [base('inner', 'box', d, false, pr.x * pr.y, 50)];
    if (p.form === 'choose' || p.bracket === false) out.push(base('rest', 'box', 1, false, pr.rest, 51));
    out.push(base('answer', 'line', d, true, P, 0));
    return out;
}

function chainKey(p) {
    const slots = {};
    for (const s of chainSlots(p)) slots[s.id] = { value: s.value, graded: s.graded, accept: [s.value] };
    const g = chainSlots(p).filter((s) => s.graded).map((s) => s.value);
    const value = g.length > 1 ? g.join(', ') : (p.form === 'missing' ? Number(g[0]) : Number(g[0]));
    return { value, display: g.join(', '), slots };
}

/** One slot drawn in its state: the cell's own state, or a step mark's ink (stepState). */
function chainSlotHtml(s, ctx, marks) {
    let st = ctx.state, key = s.value;
    if (marks) {
        const m = marks[s.id] || (s.id === 'answer' ? marks.ans : null);
        st = m ? (m.ink === 'trace' ? 'traced' : 'answered') : 'blank';
        key = m ? m.value : '';
    }
    const c = Object.assign({}, ctx, { state: st });
    // A shown answer with no slot of its own for this place (Reason It's RIGHT panel: shown = the product, no slots) writes the
    // chain's own work here, never the product in every box ("6 × 60 = 60", lf-algebra rebuild 2026-11-20). A wrong answer's
    // slots (the provider writes every place) are kept as they are.
    if (st === 'wrong' && ctx.wrong && !(ctx.wrong.slots && ctx.wrong.slots[s.id] !== undefined) && !s.graded) {
        c.wrong = Object.assign({}, ctx.wrong, { slots: Object.assign({}, ctx.wrong.slots || {}, { [s.id]: s.value }) });
    }
    // Two graded places and one shown answer ('both': the joined "60, 60"): each line takes its own part, never the whole list
    // ("= 60, 60" ran over its '=' on Error analysis, True or False? and Reason It; ws-cell-checks KEYJOIN, 2026-12-31).
    if (st === 'wrong' && s.graded && /,/.test(String((c.wrong || {}).value ?? '')) && !(c.wrong.slots && c.wrong.slots[s.id] !== undefined)) {
        const parts = String(c.wrong.value).split(/,\s*/);
        c.wrong = Object.assign({}, c.wrong, { slots: Object.assign({}, c.wrong.slots || {}, { [s.id]: parts[s.order] ?? '' }) });
    }
    let html = blank(s, c, st === 'wrong' ? null : key);
    // AK-2: a value on the answer line is written at the digit size, as the one-line sentence draws it.
    // Every value written in a chain is bold (AK-2): a working place and a model's step too - the Scripted Model's states print the
    // same on the pupil page and the key (ws-role-cover L-KEY, 2026-12-31). A Guided trace keeps its own weight.
    const bold = st === 'answered' || st === 'wrong' || (st === 'traced' && !!(marks || ctx.keyPage));
    if (s.shape === 'line') html = html.replace(/(<span class="ws-line[^"]*" style="[^"]*)"/, `$1;font-size:1em;font-weight:${bold ? 700 : 400};display:inline-flex;align-items:flex-end;justify-content:center;line-height:1.1"`);
    else if (bold) html = html.replace(/(<span class="ws-box[^"]*" style="[^"]*)"/, '$1;font-weight:700"');
    return html;
}

function chainRender(p, ctx, marks = p.marks || null) {
    const S = {};
    for (const s of chainSlots(p)) S[s.id] = chainSlotHtml(s, ctx, marks);
    const [a, b, c] = p.f;
    const X = `<span class="o">${opGlyph('x')}</span>`;
    const n = (v) => `<span>${esc(v)}</span>`;
    const op = (v) => `<span class="o" style="width:0.4em">${v}</span>`;
    const expr = (bits) => `<span class="ws-mt-expr" style="display:inline-flex;align-items:flex-end;gap:0.14em;white-space:nowrap">${bits.join('')}</span>`;
    const row = (eq, bits) => `<span class="ws-mt-eq" style="text-align:center">${eq ? '<span class="o">=</span>' : ''}</span>${expr(bits)}`;
    // The white between the lines (em). A practice cell takes generous rows, so three rows of the chain (L), or two of the pair of
    // chains (L), fill the page a sheet's later pages open - no title there, 22-25 % stood white (ws-sibling-compare PAGEFILL).
    // Where a panel or a step already fills its frame (a worked wrong answer, a step mark) the lines keep the close gap.
    const roomy = !marks && !ctx.wrong && !p.half;
    const both = roomy && !ctx.guided ? (ctx.reviewSheet && ctx.size === 'M' ? BOTH_GAP.review : BOTH_GAP[ctx.size] || BOTH_GAP.M) : BOTH_GAP[ctx.size === 'L' ? 'closeL' : 'close'];
    const gapEm = p.half ? 0.9 : p.form === 'both' ? both.line : roomy ? (ctx.size === 'M' && (p.form === 'choose' || p.bracket === false) ? 0.62 : 0.5) : p.form === 'choose' || p.bracket === false ? 0.45 : 0.3;
    const grid = (rows, extra = '') => `<div class="ws-eq ws-mt-chain" data-ws-chain="${esc(p.form || 'solve')}"${extra} style="display:inline-grid;grid-template-columns:1em auto;column-gap:0.28em;row-gap:${gapEm}em;align-items:end;justify-items:start">${rows.join('')}</div>`;
    const grouped = (L, bracket) => (L
        ? [...(bracket ? [op('(')] : []), n(a), X, n(b), ...(bracket ? [op(')')] : []), X, n(c)]
        : [n(a), X, ...(bracket ? [op('(')] : []), n(b), X, n(c), ...(bracket ? [op(')')] : [])]);
    if (p.form === 'missing') {
        const fs = p.f.map((v, i) => (i === (p.at || 0) ? S.answer : n(v)));
        // (the bracket holds the two KNOWN numbers; with the box between them there is no pair to bracket - card, critic MT1)
        const L = p.group !== 'R';
        const br = p.bracket !== false && (p.at || 0) !== 1 && (L ? p.at === 2 : (p.at || 0) === 0);
        const bits = L
            ? [...(br ? [op('(')] : []), fs[0], X, fs[1], ...(br ? [op(')')] : []), X, fs[2]]
            : [fs[0], X, ...(br ? [op('(')] : []), fs[1], X, fs[2], ...(br ? [op(')')] : [])];
        // Two lines: the sentence with its box, then the two known numbers multiplied (a working place, the solve chain's inner
        // box - structural, on every item). TY-25: the operator's 1 em slot is its whole space, so no gap beside it: at L two
        // stand across (card Q8, 2 x 4), clear of the number tab.
        const k = chainKnown(p);
        const line = (bits) => `<span class="ws-mt-expr" style="display:inline-flex;align-items:flex-end;white-space:nowrap">${bits.join('')}</span>`;
        const eq = '<span class="o">=</span>';
        return `<div class="ws-eq ws-mt-missing" data-ws-chain="missing" style="flex-direction:column;align-items:center;gap:${missingWhite(ctx, p.marks, p).gap}em;padding:0 0 ${missingWhite(ctx, p.marks, p).foot}em 2mm">`
            + `${line([...bits, eq, n(chainProduct(p))])}${line([n(k[0]), X, n(k[1]), eq, S.inner])}</div>`;
    }
    if (p.form === 'both') {
        const one = (L, inner, ans) => grid([
            // (mtBracket off: the bracket fades, the box still stands where the pair was)
            row(false, grouped(L, p.bracket !== false)),
            row(true, L ? [inner, X, n(c)] : [n(a), X, inner]),
            row(true, [ans]),
        ]);
        // (the two chains stacked: side by side they overran a lesson cell - ws-cell-checks OVERFLOW)
        // (a thin rule between the two ways, and white over and under it: read as one six-line chain, "= 60" ran on into the second
        // way - critic D8; ws-cell-checks WAYS-GAP holds the step between the ways to 1.5 times the step inside one)
        // (`beside`: a page with an example above its problems gives each one the full width and stands the two ways side by side, three
        // lines tall - stacked, two problems were all that fitted under the example and a third of the page stood white, critic layouts-r1 LY4)
        if (p.beside && roomy) {
            return `<div class="ws-mt-both" data-ws-chain="both" data-ws-beside="1" style="display:grid;grid-template-columns:1fr auto 1fr;width:100%;align-items:stretch"><span style="display:flex;justify-content:center">${one(true, S.inner, S.answer)}</span>`
                + `<span class="ws-mt-rule" style="display:block;border-left:0.75pt solid #000"></span><span style="display:flex;justify-content:center">${one(false, S.inner2, S.answer2)}</span></div>`;
        }
        const rule = p.half ? '' : '<span class="ws-mt-rule" style="display:block;align-self:stretch;border-top:0.75pt solid #000"></span>';
        return `<div class="ws-mt-both" data-ws-chain="both" style="display:flex;flex-direction:column;align-items:flex-start;row-gap:${both.way}em">${p.half === 'R' ? '' : one(true, S.inner, S.answer)}${rule}${p.half === 'L' ? '' : one(false, S.inner2, S.answer2)}</div>`;
    }
    const pr = chainPair(p);
    const rows = [];
    if (p.form === 'choose' || p.bracket === false) {
        rows.push(row(false, [n(a), X, n(b), X, n(c)]));
        rows.push(row(true, [S.inner, X, S.rest]));
    } else if (p.turn) {
        // Q6: the pair making 10 sits apart - the chain turns it round on a line of its own, never silently.
        rows.push(row(false, [n(a), X, n(b), X, n(c)]));
        rows.push(row(true, [op('('), n(a), X, n(c), op(')'), X, n(b)]));
        rows.push(row(true, [S.inner, X, n(pr.rest)]));
    } else {
        // (every bracketed chain is four lines - the factors, then the bracket - so a page's cells are one height beside the
        // turned chains: ws-empty-band EB-BAND)
        rows.push(row(false, [n(a), X, n(b), X, n(c)]));
        rows.push(row(true, grouped(pr.left, true)));
        rows.push(row(true, pr.left ? [S.inner, X, n(c)] : [n(a), X, S.inner]));
    }
    rows.push(row(true, [S.answer]));
    return grid(rows);
}

function chainFootprint(p, ctx) {
    // (`measure`: a row is the height the host MEASURED, never this estimate - read as a floor, it sized Test and Guided rows 2-3 mm
    // over what they draw, ws-empty-band EB-STRETCH; `hardCap`: two across at most, card Q8;
    // `guidedTight` / `guidedFitMax`: the Guided Model and the hinted try stand side by side, so their row needs the taller, never the
    // sum; `statesAcross`: the Scripted Model's four states stand 2 x 2, never beside a cell of one text line - `statesRow` (missing factor): one full-width row a state, step text then drawing; `noTabRoom`: the
    // measure holds no number-tab keep-out, so none comes off a row that draws no tab)
    const em = (ctx.metrics.digitPt / 72) * 25.4;
    const d = chainDigits(p);
    const B = blankWidth(d, ctx.size);
    if (p.form === 'missing') {
        // (the sentence: 2 factors and the product, 3 operator slots, 2 brackets, the box; two box-high lines and their gap)
        const w = em * (0.58 * (2 + String(chainProduct(p)).length) + 3 + 0.8) + blankWidth(1, ctx.size) + 12;
        return { wMm: Math.ceil(w), hMm: Math.ceil(2 * em * 1.3 + (missingWhite(ctx, null, p).gap + missingWhite(ctx, null, p).foot) * em + 6), factLike: false, measure: true, hardCap: true, maxCols: 2, guidedTight: true, guidedFitMax: true, statesRow: true, noTabRoom: true, panelKo: true, stretchCap: STRETCH_CAP.equation };
    }
    const beside = p.form === 'both' && p.beside;
    const lines = beside ? 3 : p.form === 'both' ? 6 : (p.form === 'choose' || p.bracket === false) ? 3 : 4;
    // the widest line: '(a × b) × c' (3 digits, two × tracks, two brackets), or '= [ ] × [ ]' (two boxes)
    const chainW = 1.28 * em + Math.max(em * (3 * 0.58 + 2 + 0.8 + 6 * 0.14), B + blankWidth(1, ctx.size) + em * (1 + 2 * 0.14) + 2);
    const wMm = beside ? 2 * chainW + 12 : chainW + 6;
    const hMm = lines * em * 1.15 + (lines - 1) * 0.3 * em + (p.form === 'both' ? 0.3 * em : 0) + 4;
    // (the chain stands at the TOP of its cell: centred in a stretched cell, the white above it read as drawn height - ws-empty-band
    // EB-FOOT 12-17 % on Independent / More practice; lf-algebra rebuild 2026-11-20)
    return { wMm: Math.ceil(wMm), hMm: Math.ceil(hMm), factLike: false, measure: true, hardCap: true, maxCols: beside ? 1 : 2, ownPage: !!beside, guidedTight: true, guidedFitMax: true, statesAcross: true, noTabRoom: true, panelKo: true, stretchCap: STRETCH_CAP.equation };
}

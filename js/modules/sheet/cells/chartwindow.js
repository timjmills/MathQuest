// js/modules/sheet/cells/chartwindow.js
// The `chartwindow` template: a window of the 1-100 chart with one to three empty cells
// (hundreds_chart_fill).
//
// Three rows by five columns cut from the chart, row-major, so across is one more and down is
// ten more (the two patterns the chart exists to teach). The window can sit anywhere on the chart
// (the first row, the last row, either side), and a blank can sit anywhere in the window — a
// corner, an edge or the middle — as long as it has a printed number beside it in its row or its
// column, so the pupil always has somewhere to count from. The EMPTY CELLS ARE THE WRITING
// PLACES: each is a whole chart cell, 17 x 17 mm at L (never under the 14 mm of RUBRIC H9), with
// a 1.5 pt border so the pupil can see where to write. No caption, no colour, no "?". The chart's
// own numbers print in regular weight and a WRITTEN number (the key, Error analysis's finished
// work) in bold, so the work being checked is never mistaken for the chart.
//
// Key (AK-1, AK-2): the same window with each answer written in its own cell. In the screen twin
// every empty cell carries `data-mq-cell`, so each becomes its own input and the values travel
// to the host input joined ", " in reading order — which is what `q.ans` holds.
//
// payload: {rows: [r, r+1, r+2] (0-based chart rows), cols: [c .. c+4], blanks: [n, ...] (reading order)}
//
// Owner, 2026-09-25 (hundreds_chart_fill "Numbers to" 10-100, and number_chart_fill, the chart of
// the hundreds and thousands): `rows` may run past 9 (row 10 is 101-110, row 999 is 9,991-10,000)
// and hold one to three rows, and `cols` may be the whole row of ten (the chart to 10). A window
// of the chart past 100 (three to five digits) widens its cells to hold them at the working digit size
// (the digits never shrink, TY-10): 18 / 26 / 30 mm at L for three, four and five digits. A row of ten is one table on paper; in the
// screen twin it stays one row of ten on a phone, 34.5 x 44 px cells (SP-10): never halves.
// The WHOLE chart (8+ rows of ten) is one cell to a page: 17.5 x 19.5 mm squares at the working digit
// size of L at every size, taller than wide to use the page height.
//
// Pure module (SCC-01).

import { register } from '../registry.js';
import { esc } from '../cell.js';
import { SIZES } from '../tokens.js';
import { L, P, B, INK, GREY, root, digitPt, sizeOf, inkOf, isTwin, shownParts } from './k2kit.js';

const CELL = { S: { w: 15, h: 15 }, M: { w: 16, h: 16 }, L: { w: 17, h: 17 } };
/**
 * The WHOLE chart (8 or more rows of ten) is one cell to a page, so nothing competes for the page:
 * it takes the width of the page (17.5 mm squares) and the working digit size of L at every size
 * (the digits never shrink, TY-10), and its squares are taller than wide to use the page's height.
 */
const WHOLE = { w: 17.5, h: 19.5 };   // 19.5: the tallest that still fits one US Letter page
/** The whole chart's square height: 19.5 mm to 10 rows, shorter past that so 12 rows (1-120) keep the
 * same 195 mm of page (16.25 mm, card chartwindow §3 / §9.5), never under the 14 mm writing floor (H9). */
const wholeH = (p) => Math.max(14, Math.min(WHOLE.h, 195 / Math.max(1, (p.rows || []).length)));
const isWhole = (p) => (p.rows || []).length >= 8 && (p.cols || []).length === 10;
/** The widest number in the window. */
const topOf = (p) => Math.max(0, ...(p.rows || []).map((r) => r * 10 + Math.max(0, ...(p.cols || [0])) + 1));
/**
 * The cell width for this window: the size's own width, or - for a chart past 100 - the width
 * that holds its numbers at the working digit size (Andika figures are about 0.56 em, the
 * thousands comma about 0.28 em) with 2 to 3 mm either side: 18 / 26 / 30 mm at L for three,
 * four and five digits. A window of the 1-100 chart keeps the size's width.
 */
function cellW(p, size, pt) {
    const base = (CELL[size] || CELL.L).w;
    const top = topOf(p);
    const digits = String(top).length;
    // The 1-100 chart (its one three-digit number is 100) keeps the size's width.
    if (top <= 100) return base;
    // Three digits (the chart to 120, band 120): the size's own width (15 / 16 / 17 mm). 120 at 22.4 pt is 13.3 mm, so
    // 17 mm keeps 1.8 mm clear either side, and the 3 x 5 window (85 mm at L, as the 1-100 window) shares a row at L
    // (measured: 87.5 and 90 mm windows printed one to a row on the independent page).
    if (digits === 3) return Math.max(base, Math.min(17, Math.ceil(3 * 0.56 * pt * (25.4 / 72) + 3)));
    return Math.max(base, Math.ceil((digits * 0.56 + (digits >= 4 ? 0.28 : 0)) * pt * (25.4 / 72) + (digits >= 4 ? 5.5 : 4)));
}
/** A chart number as the page writes it: the thousands comma from 1,000 up (SC-4). */
const fmt = (v) => (/^\d{4,}$/.test(String(v)) ? Number(v).toLocaleString('en-US') : String(v));
/** Every number and every writing place fills its square the same way (absolute, centred): one baseline per row. */
const FILL = 'position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;';
/** The band above the window that the cell's item letter sits in (mm). */
const LETTER_CLEAR_MM = 4.5;

register('chartwindow', {
    render(p, ctx) {
        const whole = isWhole(p);
        const pt = (whole ? SIZES.L.digitPt : digitPt(ctx)) * 0.8;
        const c = whole ? { w: WHOLE.w, h: wholeH(p) }
            : { w: cellW(p, sizeOf(ctx), pt), h: (CELL[sizeOf(ctx)] || CELL.L).h };
        const blanks = (p.blanks || []).map(Number);
        const shown = shownParts(ctx, blanks);
        // A model STATE (chart_120 critic r2 N1, PT-MOD-1): the squares steps 1..k wrote, the newest grey and the earlier ones
        // black - `traceSlots` / `traceNew`, as a count row's (the Scripted Model's states, the lesson anchor's panels). A
        // one-gap step writes the slot 'answer', which is the first square.
        const ts = ctx.state === 'blank' && p.traceSlots && typeof p.traceSlots === 'object' ? p.traceSlots : null;
        const tsNew = ts && Array.isArray(p.traceNew) ? new Set(p.traceNew.map(String)) : null;
        const markOf = (k) => {
            if (ts) {
                const id = ts[`b${k}`] !== undefined ? `b${k}` : k === 0 && ts.answer !== undefined ? 'answer' : null;
                const v = id ? String(ts[id] ?? '') : '';
                return v ? { v, ink: tsNew && !tsNew.has(id) ? 'solid' : 'trace' } : { v: '', ink: null };
            }
            return null;
        };
        // A row of ten stays one row of ten in the screen twin (SP-10: 34.5 x 44 px cells on a phone).
        const ten = isTwin(ctx) && (p.cols || []).length === 10;
        const halves = [p.cols || []];
        const tables = halves.map((part) => {
            let rows = '';
            for (const r of p.rows || []) {
                let tds = '';
                for (const col of part) {
                    const n = r * 10 + col + 1;
                    const k = blanks.indexOf(n);
                    const base = ten
                        ? `box-sizing:border-box;width:10%;height:max(44px,min(${L(ctx, c.h)},11vw));padding:0;position:relative;text-align:center;vertical-align:middle;`
                            + `font-size:min(${P(ctx, pt)},4vw);font-weight:400;line-height:1;`
                        : `box-sizing:border-box;width:${L(ctx, c.w)};height:${L(ctx, c.h)};padding:0;position:relative;text-align:center;vertical-align:middle;`
                            + `font-size:${P(ctx, pt)};font-weight:400;line-height:1;`;
                    if (k < 0) {
                        // Every number sits in the same fixed line box as a written answer (a full-cell
                        // flex span), so no number rides lower than its row-mates (2026-09-25 regrade:
                        // baselines jumped about 1 mm beside a heavy-bordered empty cell).
                        tds += `<td style="${base}border:${B(ctx, 0.75)} solid ${INK};"><span style="${FILL}">${fmt(n)}</span></td>`;
                    } else {
                        const mk = markOf(k);
                        const v = mk ? mk.v : shown[k];
                        const ink = mk ? mk.ink : v !== '' ? inkOf(ctx) : null;
                        const hook = isTwin(ctx) ? ' data-mq-cell="1"' : '';
                        // The writing place is the square's own heavier border (no overlay layer to spill
                        // into a neighbour); its text is filled like every number, so rows keep one baseline.
                        tds += `<td style="${base}border:${isWhole(p) && !isTwin(ctx) ? B(ctx, 0.75) : B(ctx, 1.5)} solid ${INK};">`
                            + `<span data-ws-slot="b${k}" data-ws-shape="box"${ink ? ` data-ws-ink="${ink}"` : ''}${hook} style="${FILL}`
                            + `font-weight:700;color:${ink === 'trace' ? GREY : INK};">${esc(fmt(v))}</span></td>`;
                    }
                }
                rows += `<tr>${tds}</tr>`;
            }
            // The window stands clear of the item letter in the cell's top-left corner (it printed on
            // the window's corner line): a keep-out band above it, as in the mock-ups.
            // Every window but the classic 3 x 5 of the 1-100 chart (a row of ten, a chart of one or
            // two rows, four- and five-digit cells) states its width, so a narrow cell overflows (and
            // the page measures it into fewer columns) instead of the table squeezing its boxes below
            // the size a pupil writes in. The 3 x 5 keeps its markup (old pages are unchanged).
            // (a window of three-digit numbers - the chart to 120 - states its width too: squeezed beside a lesson's Steps its
            // 101 102 103 ran together and the key's 101 left its square; lf-builds chart_120 fix, ws-cell-checks KEYFIT)
            const wide = !((p.rows || []).length === 3 && (p.cols || []).length === 5 && c.w === (CELL[sizeOf(ctx)] || CELL.L).w && topOf(p) <= 100);
            const width = ten ? `width:min(100%,${L(ctx, part.length * c.w)});` : wide ? `width:${L(ctx, part.length * c.w)};` : '';
            // a ten-column twin names its widest number's digits: a phone sizes its squares from it (css/screen-cell.css)
            const tenCls = ten ? ' k2-chart-ten' : '';
            const tenVar = ten ? `--mq-chd:${String(topOf(p)).length};` : '';
            return `<table class="k2-chart${tenCls}" data-mq-join=", " style="${tenVar}border-collapse:collapse;margin:${isTwin(ctx) ? '0' : L(ctx, LETTER_CLEAR_MM)} auto 0;`
                + `table-layout:fixed;${width}background:#fff;">${rows}</table>`;
        });
        // a phone's ten-column chart swipes sideways inside its cell: a cue under it says so (screen only, shown by css/screen-cell.css)
        const cue = ten ? '<span class="k2-swipe-cue" aria-hidden="true"><b>Swipe</b> <i>&#10142;</i> <b>for more squares</b></span>' : '';
        return root(ctx, 'k2-chartwindow', tables[0] + cue);
    },
    answerKey(p) {
        const parts = (p.blanks || []).map(String);
        const slots = {};
        parts.forEach((v, i) => { slots[`b${i}`] = { value: v, graded: true }; });
        return { value: parts.join(', '), display: parts.join(', '), slots };
    },
    footprint(p) {
        // The window's width at L: a 1-100 window (85 mm) shares a row; a row of ten or a window
        // of four- and five-digit numbers takes the whole row (the host's measurement decides at S).
        // `points` (SCORE-SLOTS, lf-roles critic r8b n5): the page's Score counts every empty square the pupil writes, not
        // one a window (Score /3 over three windows holding 5 squares); paginate.js scorePoints reads it
        const points = Math.max(1, (p && p.blanks ? p.blanks.length : 1));
        if (p && isWhole(p)) return { wMm: 10 * WHOLE.w + 4, hMm: null, measure: true, factLike: false, maxCols: 1, points, slotPoints: true, guidedTight: true };
        // (`inkWMm`: a window past 100 never squeezes - its true width, so a host laying cells beside other work knows it)
        const w = (p && p.cols ? p.cols.length : 5) * cellW(p || {}, 'L', 28 * 0.8);
        // `hardCap`: the chart's tracks have a 12 mm floor its measurement cannot see (the table
        // squeezes rather than overflowing), so its 2 columns hold at every size (critic guided-r1).
        if (w <= 90 && topOf(p || {}) > 100) return { wMm: 93, inkWMm: w, hMm: null, measure: true, factLike: false, maxCols: 2, hardCap: true, points, slotPoints: true, guidedTight: true };
        // (a 1-100 window states its true width too - chart_120 critic r1 F10: Reason It at L laid band 100's A | B windows in
        // half the room beside the response and squeezed the squares to 10.4 mm; with its width known it takes the wide form)
        return w <= 90 ? { wMm: 93, inkWMm: w, hMm: null, measure: true, factLike: false, maxCols: 2, hardCap: true, points, slotPoints: true, guidedTight: true }
            : { wMm: Math.ceil(w + 4), hMm: null, measure: true, factLike: false, maxCols: 1, points, slotPoints: true, guidedTight: !(p && p.rows && p.rows.length === 1) };
        // (one row - the chart to 10 - keeps its drawn room on the Guided page: tight, its frame lost the bottom line at L; ws-cell-checks --card-opts)
    },
    inputs(p) {
        return (p.blanks || []).map((_, i) => ({ id: `b${i}`, kind: 'number', shape: 'box', graded: true, order: i, scopes: ['full', 'answer-only'] }));
    },
    layout() { return { card: 'card-medium-visual', checker: 'list' }; },
});

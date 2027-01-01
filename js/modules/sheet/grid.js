// js/modules/sheet/grid.js
// The cell grid, the Day band, and the blank-run filler.
//
// PG-10: the grid is a fixed-height box with `repeat(rows, 1fr)` and `repeat(cols, 1fr)`. It is
// never content-sized; columns always total the live width and rows always total gridH.
// CL-1: one outer frame containing cells that share borders like a table - the stylesheet uses
// gap-as-border so a shared line is never doubled (INK-13).
//
// Pure module (SCC-01): no `window`, no DOM, no `Math.random`.

import { PAPER, DEFAULT_PAPER, PERMITTED_GRIDS, FULL_WIDTH_ROWS, FACT_GRID_COLS, STRETCH_CAP } from './tokens.js';
import { cell, label, esc } from './cell.js';

/**
 * PG-15 - trailing empty positions. The generator rounds item counts to full rows; any
 * remainder is ONE unruled blank area inside the closed outer frame, with no interior borders
 * and no labels, so a pupil cannot mistake it for unanswered work.
 */
export const blankRun = (fromColumn) => `<div class="ws-cell blankrun" style="--from:${fromColumn}"></div>`;

/**
 * A grid of cells.
 *
 * @param {Array<string|{html: string, cls?: string, style?: string, nolabel?: boolean, model?: boolean}>} cells
 * @param {Object} opts
 * @param {number} opts.cols
 * @param {number} [opts.rows]              defaults to the rows the cells need
 * @param {'letter'|'tab'|'none'} [opts.labels]   CL-10 / CL-30 / CL-20 "none"
 * @param {number} [opts.start]             first label number, so a run continues across pages (CL-12)
 * @param {string} [opts.cls]               'facts' (hairline interiors), 'open' (tests), 'fixed'
 * @param {string} [opts.height]            an explicit grid height, e.g. '99mm'
 * @param {number[]} [opts.unlabelled]      indexes that carry no label (Model / Guided cells, CL-14)
 * @param {string} [opts.colsTpl]           a grid-template-columns value other than equal columns (a
 *                                          side-by-side anchor page: [twin | problem] sized to what
 *                                          each holds, RUBRIC H13)
 * @param {string} [opts.rowsTpl]           a grid-template-rows value other than equal rows (the
 *                                          Guided page's model row, which carries its worked trace)
 */
// `relay` (default true): false keeps the lattice - a short last row stays on the full rows' columns
// and the rest is the unruled blank run (PG-15). Fact rows: one cell width per section (Lane D restart
// critic r1 R1-2: a re-laid 9-cell last row was 20.7 mm wide under 18.6 mm cells).
// `centerLast` (chart blanks r3, GRID-EVEN): a short last row keeps the lattice - its cells one column wide like every other
// cell, centred under the full rows (2 x cols tracks, every cell two of them), with no empty bordered run beside them. Opt-in:
// a page of chart windows whose deal fell short of whole rows (a window that would give another's answer away is never dealt).
export function grid(cells, { cols, rows, labels = 'none', start = 1, cls = '', height = '', unlabelled = [], rowsTpl = '', colsTpl = '', spanFirst = false, rowGap = 0, relay: relayOk = true, centerLast = false } = {}) {
    const n = cols * (rows || Math.ceil(cells.length / cols));
    // `spanFirst`: the first cell spans the whole first row (the Guided model with its lines).
    // a cell that spans tracks (grid-column:span N in its style) fills them: no blank run for them
    const spans = cells.reduce((a, c) => { const m = c && typeof c === 'object' && /grid-column:\s*span\s+(\d+)/.exec(c.style || ''); return a + (m ? Number(m[1]) - 1 : 0); }, 0);
    const used = cells.length + spans + (spanFirst ? cols - 1 : 0);
    // PG-15 / RUBRIC C3 (wave 1 lane D round 6, critic r5 D5-5): a last row short of the columns
    // is RE-LAID, never left as an empty area: the grid is cut into lcm(cols, rem) tracks, every
    // full row's cells span lcm/cols of them and the last row's `rem` cells share the whole row
    // equally (lcm/rem each). The frame stays closed round problems only; each row's cells are
    // equal (CL-3). Only a plain grid (no spanning cell, rows = the rows the cells need).
    const rem = used % cols;
    const rowStrips = rowGap > 0 && Math.ceil(used / cols) > 1 && Number.isFinite(parseFloat(height));
    const plainLast = rem > 0 && cols > 1 && !spans && !spanFirst && !rowStrips && !colsTpl && (!rows || rows === Math.ceil(used / cols));
    const centred = !!centerLast && plainLast;
    const relay = !centred && relayOk && rem > 0 && cols > 1 && !spans && !spanFirst && !rowStrips && (!rows || rows === Math.ceil(used / cols));
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const tracks = relay ? (cols * rem) / gcd(cols, rem) : cols;
    let k = start;
    const out = cells.map((c, i) => {
        const item = typeof c === 'string' ? { html: c } : c;
        const lab = unlabelled.includes(i) || item.nolabel ? (item.model ? label('model') : '') : label(labels, k++);
        const sp = relay ? `grid-column:span ${i >= cells.length - rem ? tracks / rem : tracks / cols};`
            : centred ? 'grid-column:span 2;' : '';
        return cell(item.html, { label: lab, cls: item.cls || '', style: sp + (item.style || ''), keyAttr: item.keyAttr || '', ebItem: item.ebItem, ebPartial: item.ebPartial });
    });
    if (!relay && !centred && used < n) out.push(blankRun((used % cols) + 1));
    // (the centred last row: paper either side of it, over the grid's ink and its outer frame - never a bordered empty run)
    if (centred) {
        const pad = (side) => `<div class="ws-gridpad ws-gridpad--${side}" aria-hidden="true" style="grid-column:span ${cols - rem};"></div>`;
        out.splice(cells.length - rem, 0, pad('l'));
        out.push(pad('r'));
    }
    const r = rows || Math.ceil(cells.length / cols);
    if (relay) { cls = `${cls} relaid`.trim(); cols = tracks; }
    if (centred) { cls = `${cls} centred`.trim(); cols *= 2; }
    // `rowGap` (mm, RUBRIC H13 page fill): a sheet whose problem count is fixed (a Test, the
    // teacher's count) spends the page's spare height as WHITESPACE BETWEEN rows - each row its
    // own framed strip - never as empty space inside the cells. Only with a fixed height.
    const Hmm = parseFloat(height);
    if (rowGap > 0 && r > 1 && Number.isFinite(Hmm)) {
        const fr = /repeat\(/.test(rowsTpl || 'repeat(') ? Array(r).fill(1) : String(rowsTpl).split(/\s+/).map((t) => parseFloat(t.replace('minmax(0,', '')) || 1);
        const sum = fr.reduce((a, b) => a + b, 0);
        const inner = Hmm - rowGap * (r - 1);
        const rowsHtml = [];
        for (let i = 0; i < r; i++) {
            const h = Math.round((inner * fr[i] / sum) * 100) / 100;
            // With `spanFirst` row 1 is the spanning cell alone (the Guided model); the rest follow.
            const from = spanFirst ? (i === 0 ? 0 : 1 + (i - 1) * cols) : i * cols;
            const to = spanFirst ? (i === 0 ? 1 : 1 + i * cols) : (i + 1) * cols;
            const part = out.slice(from, to).join('') + (i === r - 1 ? out.slice(to).join('') : '');
            rowsHtml.push(`<div class="ws-grid ${cls} ws-gridrow" style="grid-template-columns:${colsTpl || `repeat(${cols},1fr)`};grid-template-rows:1fr;height:${h}mm;${i ? `margin-top:${rowGap}mm;` : ''}">${part}</div>`);
        }
        return `<div class="ws-gridrows" data-ws-rowgap="${rowGap}" style="flex:none;">${rowsHtml.join('')}</div>`;
    }
    return `<div class="ws-grid ${cls}" style="grid-template-columns:${colsTpl || `repeat(${cols},1fr)`};grid-template-rows:${rowsTpl || `repeat(${r},1fr)`};${height ? `height:${height};` : ''}">${out.join('')}</div>`;
}

/**
 * BD-5 - a Day band. Black "Day N" tab flush left in the strip, "Score ___/n" at the right end.
 * HD-3: when Day bands are on, the header Score is suppressed and each band carries its own.
 * Day bands are separated by a 3 mm gap and are never split across pages (PG-21).
 */
export const dayBand = (day, scoreOutOf, content) =>
    `<div class="ws-band" style="margin-top:3mm"><div class="ws-strip" style="min-height:10mm"><span class="ws-daytab">Day ${esc(day)}</span><div class="ws-field score">Score<i></i><b>/${scoreOutOf}</b></div></div>${content}</div>`;

/* ------------------------------------------------------------------ geometry helpers */

/**
 * PG-11 - rows per page, and the cell height that follows.
 *   rows   = min(targetRows, floor((gridH - 1) / hMin))
 *   cellH  = min(gridH / rows, hMin x k)
 * `k` is the stretch cap: 1.3 for fact rows, probes and K counting rows; 2.0 for horizontal
 * equation rows; stacked, visual, word-problem, mixed and spiral cells fill the grid.
 *
 * @returns {{rows: number, cellH: number, fills: boolean}}
 */
export function rowsForSection({ gridHMm, hMinMm, targetRows = Infinity, stretchCap = Infinity }) {
    const hard = Math.max(1, Math.floor((gridHMm - 1) / hMinMm));
    const rows = Math.max(1, Math.min(targetRows, hard));
    const even = gridHMm / rows;
    const capped = stretchCap === Infinity ? even : Math.min(even, hMinMm * stretchCap);
    return { rows, cellH: capped, fills: capped >= even - 0.001 };
}

export const stretchCapFor = (kind) => STRETCH_CAP[kind] || Infinity;

/**
 * SCC-T19 - the span a cell takes on a mixed sheet: ceil(wMm / unitWidth), where unitWidth is
 * the live width divided by the chosen column count. PG-13: a page-side strip reduces the
 * available width, so the width is an input and no formula assumes 186 mm.
 */
export function spanFor(wMm, cols, availableWMm = PAPER[DEFAULT_PAPER].liveWMm) {
    const unit = availableWMm / cols;
    return Math.max(1, Math.min(cols, Math.ceil(wMm / unit - 0.001)));
}

/** PG-13: the grid width left after a page-side strip (strip width + a 4 mm gap). */
export const widthWithStrip = (stripWMm, availableWMm = PAPER[DEFAULT_PAPER].liveWMm) => availableWMm - (stripWMm + 4);

/**
 * CL-2: is this a permitted grid shape?
 *
 * Three families, all of which the rule allows:
 *   - the named pairs 2x2 / 2x3 / 2x4 / 2x5 / 2x8 / 3x3 and the open test arrays 4x4 / 4x5;
 *   - full-width rows for wide visuals: 1 column, 3 to 7 rows;
 *   - fact grids at 5 to 10 columns, any row count.
 *
 * @param {number} cols
 * @param {number} rows
 * @param {{fact?: boolean}} [opts]  `fact: true` for a fact section (5-10 columns)
 */
export function isPermittedGrid(cols, rows, { fact = false } = {}) {
    if (fact) return cols >= FACT_GRID_COLS.min && cols <= FACT_GRID_COLS.max && rows >= 1;
    if (cols === FULL_WIDTH_ROWS.cols) return rows >= FULL_WIDTH_ROWS.minRows && rows <= FULL_WIDTH_ROWS.maxRows;
    if (cols >= FACT_GRID_COLS.min && cols <= FACT_GRID_COLS.max) return true;   // a fact grid, unflagged
    return PERMITTED_GRIDS.includes(`${cols}x${rows}`);
}

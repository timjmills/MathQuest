// js/modules/sheet/paginate.js
// PAGINATION: split a section's items into pages, keep labels running, count the Score, and
// place the sections of a sheet onto pages without ever splitting a cell.
//
// Rules this file implements (WORKSHEET_DESIGN_STANDARD.md, design/PAGE_TYPES.md):
//   PG-20  content never shrinks to fit; items flow to the next page
//   PG-21  a cell is never split across pages (a whole row moves or none of it)
//   PG-22  the instruction line repeats on every page its section continues on
//   PG-23  a short last page is rebalanced: rows are spread evenly across the section's pages
//   PG-24 / HD-20 / PT-FRM-2  pages 2+ carry the 12 mm continuation header
//   PT-ENG-6  rows and cell height are computed ONCE per section and reused on every page
//   CL-12 / CL-13 / PT-LBL-7  letters run on across a sheet and never pass z.; each More
//          Practice page restarts at a.; Daily tabs number 1 to N across the sheet
//   PT-FRM-4  the Score denominator is the number of scored cells on the WHOLE sheet
//
// PG-23 AS THIS ENGINE READS IT. The standard says "fewer than one third of a full page's
// rows"; the owner's example is sharper: 20 items at 6 a page prints 6 / 6 / 4 / 4 (or
// 5 / 5 / 5 / 5), never 6 / 6 / 6 / 2 - and 2 is exactly one third of 6. So the threshold is
// read inclusively: a last page holding one third of a page or LESS is rebalanced. Rows (not
// items) are what is spread, because the grid is row-based (PG-11) and a row is never split.
//
// Pure module (SCC-01): no `window`, no DOM, no `Math.random`.

/* ================================================================ one section's pages */

/**
 * Split `count` items into pages for a layout `{cols, rows}`.
 *
 * @param {number} count
 * @param {{cols: number, rows: number}} layout
 * @param {{rebalance?: boolean}} [opts]
 * @returns {{index: number, from: number, count: number, rows: number, rebalanced: boolean}[]}
 */
export function paginate(count, layout, { rebalance = true } = {}) {
    const n = Math.max(0, Math.floor(Number(count) || 0));
    const cols = Math.max(1, layout.cols || 1);
    const rows = Math.max(1, layout.rows || 1);
    if (!n) return [];
    const totalRows = Math.ceil(n / cols);
    const pageCount = Math.ceil(totalRows / rows);
    let rowsPerPage = Array.from({ length: pageCount }, (_, i) => (i < pageCount - 1 ? rows : totalRows - rows * (pageCount - 1)));
    let rebalanced = false;
    if (rebalance && pageCount > 1) {
        const last = rowsPerPage[pageCount - 1];
        if (last * 3 <= rows) {
            // PG-23: spread the rows evenly; the first pages take the one extra row each.
            const base = Math.floor(totalRows / pageCount);
            const extra = totalRows % pageCount;
            rowsPerPage = rowsPerPage.map((_, i) => base + (i < extra ? 1 : 0));
            rebalanced = true;
        }
    }
    const out = [];
    let from = 0;
    rowsPerPage.forEach((r, i) => {
        const take = Math.min(r * cols, n - from);
        out.push({ index: i, from, count: take, rows: Math.ceil(take / cols), rebalanced });
        from += take;
    });
    return out;
}

/* ===================================================================== labels and Score */

const LETTER_CAP = 26;

/**
 * CL-12 / CL-13 / PT-LBL-7: the first label number of every page.
 *
 * @param {number[]} counts           labelled cells on each page, in order
 * @param {Object} [opts]
 * @param {'letter'|'tab'|'none'} [opts.style]
 * @param {boolean} [opts.restartEachPage]  More Practice, Review, Test ...: every page starts at a.
 * @returns {{starts: number[], notes: string[]}}
 */
export function labelStarts(counts, { style = 'tab', restartEachPage = false, pageOf = null } = {}) {
    const starts = [];
    const notes = [];
    // `pageOf[i]`: the page part i prints on (several parts may share a page). A restart happens
    // only at a page boundary, with the page's whole count, so one page never shows two "a."
    // (wave 1 lane D, critic 2026-10-03). Without it, every entry is its own page.
    const pg = (i) => (Array.isArray(pageOf) ? pageOf[i] : i);
    const pageTotal = (i) => counts.reduce((a, c, j) => a + (pg(j) === pg(i) ? c : 0), 0);
    let next = 1;
    counts.forEach((c, i) => {
        const firstOnPage = i === 0 || pg(i - 1) !== pg(i);
        if (restartEachPage && firstOnPage) next = 1;
        // CL-13: a letter run never passes z.; if a page would, the run restarts at a. at that
        // page boundary and the dialog says so. Tabs (Daily look) have no such limit.
        if (style === 'letter' && firstOnPage && next > 1 && next + pageTotal(i) - 1 > LETTER_CAP) {
            next = 1;
            notes.push(`Letters restart at a. on page ${pg(i) + 1} (a run never passes z.).`);
        }
        starts.push(next);
        next += c;
    });
    return { starts, notes };
}

/**
 * CL-13 (letters are never doubled): a sheet with a page of more than 26 labelled cells cannot be
 * lettered without a second "a." on that page, so it is numbered with the CL-30 tabs instead.
 * @param {number[]} pageCounts  labelled cells on each page
 */
export const lettersFit = (pageCounts) => pageCounts.every((c) => c <= LETTER_CAP);

/** PT-FRM-4: the Score denominator is every scored cell on the whole sheet. */
export const scoreDenominator = (counts) => counts.reduce((a, b) => a + (Number(b) || 0), 0);
/**
 * The points a run of items scores: one an item, or the item's template `footprint.points` (owner ruling Q-C, 2026-11-07:
 * a Match 3 cell scores one point a word, 3). Anchors score nothing. Additive: every other template scores 1, as before.
 */
/**
 * The Score a page sums when it counts a template's ANSWER SLOTS (chart_120 critic r1 F6, SCORE-SLOTS): an item whose
 * footprint says `slotPoints` (chartwindow: one point an empty square) scores its `points`; every other item 1; an anchor 0.
 * The opener, review, mixed-practice, pre-skill-check and lesson pages use it, so their Score /N agrees with the
 * independent / more-practice / test pages (scorePoints) for the same template - and is unchanged for every other one.
 */
export const slotScore = (items) => (items || []).reduce((a, it) => a + (it && it.anchor ? 0
    : it && it.footprint && it.footprint.slotPoints ? (Number(it.footprint.points) || 1) : 1), 0);
export const scorePoints = (items) => (items || []).reduce((a, it) => a + (it && it.anchor ? 0 : (Number(it && it.footprint && it.footprint.points) || 1)), 0);

/* ================================================================= placing sections */

/**
 * Place the paginated chunks of every section of ONE sheet onto pages.
 *
 * A chunk is one page's worth of one section (from `paginate`). The first chunk of a section may
 * share the page its predecessor ended on when the instruction line and all of its rows fit
 * under what is already there; every later chunk of a section starts a new page (that is what
 * the section's pagination decided). `newPage`: the section opens a page (a sheet of several skills over N pages). Nothing is ever split (PG-21) and nothing shrinks (PG-20).
 *
 * @param {{layout: {cellH: number, rows: number}, chunks: Object[], instrMm: number}[]} sections
 * @param {{bodyFirstMm: number, bodyContMm: number}} bodies  body heights of page 1 and pages 2+
 * @returns {{cont: boolean, parts: {section: number, chunk: Object, heightMm: number}[], usedMm: number, bodyMm: number}[]}
 */
/**
 * Split one chunk of whole rows so its first rows fit `roomMm` (placeSections `fillRest`): [head, tail] with each part's own
 * rows, grid height and row template, or null when not even one row fits or every row does.
 */
function splitChunkAt(chunk, layout, gridMm, roomMm) {
    const rows = Number(chunk.rows) || 0;
    const cols = Math.max(1, Number(layout && layout.cols) || Math.ceil((Number(chunk.count) || 0) / Math.max(1, rows)));
    if (rows < 2 || !(gridMm > 0)) return null;
    const fr = String(chunk.rowsTpl || '').trim().split(/\s+/).map((t) => parseFloat(t));
    const w = fr.length === rows && fr.every((x) => x > 0) ? fr : Array.from({ length: rows }, () => 1);
    const tot = w.reduce((a, b) => a + b, 0);
    const hs = w.map((x) => (gridMm * x) / tot);
    let n = 0, sum = 0;
    while (n < rows - 1 && sum + hs[n] <= roomMm) { sum += hs[n]; n++; }
    if (n < 1) return null;
    const r2 = (x) => Math.round(x * 100) / 100;
    const tpl = (a) => (fr.length === rows ? a.map((x) => `${x}fr`).join(' ') : '');
    const headCount = Math.min(n * cols, chunk.count);
    const head = Object.assign({}, chunk, { count: headCount, rows: n, gridMm: r2(sum), rowsTpl: tpl(w.slice(0, n)), filledRest: true });
    const tail = Object.assign({}, chunk, { from: chunk.from + headCount, count: chunk.count - headCount, rows: rows - n, gridMm: r2(gridMm - sum), rowsTpl: tpl(w.slice(n)), filledRest: true });
    return [head, tail];
}

export function placeSections(sections, { bodyFirstMm, bodyContMm }) {
    const pages = [];
    let cur = null;
    // PG-12: once a second block shares a page, its grids carry fixed heights, and fixed
    // heights on a page total no more than the body less 1 mm.
    const SAFETY = 1;
    const open = () => {
        const cont = pages.length > 0;
        cur = { cont, parts: [], usedMm: 0, bodyMm: cont ? bodyContMm : bodyFirstMm };
        pages.push(cur);
    };
    sections.forEach((s, si) => {
        let carry = null;
        (s.chunks || []).forEach((chunk0, ci) => {
            let chunk = chunk0;
            // (`fillRest`, below: the rows its first chunk could not place join the next chunk, where that page holds them all)
            if (carry) {
                const cH = (c) => (Number(c.gridMm) > 0 ? Number(c.gridMm) : c.rows * s.layout.cellH);
                chunk = Object.assign({}, chunk0, { from: carry.from, count: carry.count + chunk0.count, rows: carry.rows + chunk0.rows, gridMm: Math.round((cH(carry) + cH(chunk0)) * 100) / 100,
                    rowsTpl: carry.rowsTpl && chunk0.rowsTpl ? `${carry.rowsTpl} ${chunk0.rowsTpl}` : '', filledRest: true });
                carry = null;
            }
            // S6: a chunk of anchored blocks also carries its anchor bands (anchors.js blockPages).
            // A chunk packed by its rows' own heights (layout.js packByHeight) carries its grid height.
            const gridMm = Number(chunk.gridMm) > 0 ? Number(chunk.gridMm) : chunk.rows * s.layout.cellH;
            // A split-off full-width group (practice.js splitWide, `sharesWith` its parent section)
            // prints no instruction line of its own when it follows its parent on the same page.
            const shares = s.sharesWith !== undefined && s.sharesWith !== null && cur && ci === 0
                && cur.parts.length > 0 && cur.parts[cur.parts.length - 1].section === s.sharesWith;
            let heightMm = (shares ? 0 : s.instrMm) + (Number(chunk.anchorMm) || 0) + gridMm;
            const fitsHere = cur && ci === 0 && !s.newPage && cur.usedMm + heightMm <= cur.bodyMm - SAFETY;
            // (opt-in `fillRest`, lane lf-algebra 2026-11-21: a part that FOLLOWS its full-width group on the page - practice.js
            // wideFirst, mixed_numbers_intro's bar model fading down the page - was paginated against a whole page, so when all of
            // its rows did not fit under the full-width rows every one went overleaf and the page kept a 66-86 mm strip (lesson M
            // PAGEFILL 37 %). Its first chunk now leaves the rows that fit under the group on this page and the rest start the next.
            // Every section without the flag is placed exactly as before.)
            if (!fitsHere && !s.newPage && s.fillRest && shares && !chunk.blocks && !chunk.anchorMm) {
                const split = splitChunkAt(chunk, s.layout, gridMm, cur.bodyMm - SAFETY - cur.usedMm);
                if (split) {
                    cur.parts.push({ section: si, chunk: split[0], heightMm: split[0].gridMm });
                    cur.usedMm += split[0].gridMm;
                    const next = s.chunks[ci + 1];
                    if (next && !next.blocks && !next.anchorMm && split[1].rows + next.rows <= s.layout.rows) { carry = split[1]; return; }
                    open();
                    const h2 = s.instrMm + split[1].gridMm;
                    cur.parts.push({ section: si, chunk: split[1], heightMm: h2 });
                    cur.usedMm += h2;
                    return;
                }
            }
            if (!fitsHere) { open(); heightMm = s.instrMm + (Number(chunk.anchorMm) || 0) + gridMm; }
            cur.parts.push({ section: si, chunk, heightMm });
            cur.usedMm += heightMm;
        });
    });
    return pages;
}

export default { paginate, labelStarts, lettersFit, scoreDenominator, scorePoints, slotScore, placeSections };

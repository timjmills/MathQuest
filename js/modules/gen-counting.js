// gen-counting.js — Counting & Cardinality (K-2 number sense) question generation
//
// P6. THE PAGE HOLDS SIX ITEMS, AND MOST OF THESE PUPILS CANNOT YET READ AN INSTRUCTION, so the
// cell has to carry the question through its picture and its structure rather than through words:
//
//   * THE PICTURE IS THE QUESTION. Every visual skill here draws exactly what its answer counts,
//     and nothing in the cell states the answer. Three cells used to give it away — the teen cell
//     printed "10 + 8 = 18" under an item whose answer was 8, the tens cell printed "50" under
//     five rods when the answer was 5, and the number-bond ten frame said "fill the ten-frame
//     to 9" when 9 was the answer.
//   * ONE CELL SHAPE PER SKILL (P-28). Three skills used to flip into a "Click ALL ..."
//     multi-select on a quarter of their items, and three more flipped into a ten-frame widget;
//     a page therefore changed kind halfway down. The drag ten frame is its own skill
//     (ten_frame_build / ten_frame_build_teen) and stays there.
//   * BLACK, WHITE AND ONE GREY inside question content (INK-1), drawn once and used on screen
//     and on paper. NO EMOJI: they render in colour, they vary by platform and they are not
//     age-neutral (owner, 2026-09-20). Counters are plain shapes.
//   * THE INSTRUCTION IS AT MOST 12 WORDS AND LIVES ABOVE THE CELLS (BD-10). `q.text` keeps the
//     per-item sentence for the screen, the answer check and the audit's distinctness key;
//     `q.printText` is the short paper wording, which print-generate.js prefers. A cell may carry
//     a short RULE reminder, never a restatement of the instruction.
//   * THE WRITTEN RESPONSE IS A NUMBER, A WORD OR A MARK IN A CHECK BOX — never multiple choice
//     (P-29). The comparing skills answered "Group A" / "Group B" from a button row; on paper that
//     item is a check box, so the cell now draws a check-box list and the response is written.
//     The printed instruction says `Check one box.` and never "Tick" (BD-17, owner 2026-09-19),
//     and the printed key reads the label the cell prints, via `q.printAnswer`.
//   * ANYTHING A TEACHER WOULD CHOOSE (which form, which attribute, which count) is DEALT
//     round-robin off state.itemIndex rather than rolled, so six items are six different items.
//
// STILL OUTSTANDING, and deliberately not faked here: skill-options.js is not this wave's to
// edit, so the teacher choices these skills want (counter style; the comparing form; the count
// band; how many blanks a hundreds chart carries) are dealt across the page instead of ticked.
// The registrations wanted are named in the wave report.
import { state } from './state.js';
import { dealIndex, freshDeal, pageConstant, blockPermutation } from './page-deal.js';
import { randInt, shuffle, pick } from './utils.js';
import { MONO, MONO_STROKE } from './design-tokens.js';
import { k2Twin, K2_SHAPES } from './sheet/index.js';
import { optionsFor } from './skill-options.js';
import { fadeRung } from './sheet/index.js';
import { onNewPage } from './page-deal.js';
import { chartSheet, chartGapCap, CHART_TILES_DEFAULT, chartEdge, chartPageGrid, chartPiece, chartPrior, sentencePlan, chartPageGridMax, chartAsked, chartLesson, chartPart } from './chart-giveaway.js';

/* ================================================= P11 · the teacher's options (skill-options.js) */
// The K-2 options P11_K2_OPTIONS declares (count to, objects, arrangement, support level, compare
// by, count by, direction, what is missing, pictures) are read here. Each defaults to what the skill
// dealt before (R2), and every default path draws exactly the random numbers it drew before.
function _kOpt(id) {
    let def = null;
    try { def = optionsFor(state.category, state.skill).find(o => o.id === id) || null; } catch (e) { def = null; }
    if (!def) return undefined;
    const o = state.skillOptions;
    const v = o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, id) ? o[id] : undefined;
    return v === undefined ? def.default : v;
}
/**
 * The empty squares of a number-grid window (wave 1 lane C), as indexes into its R x C cells.
 * `gaps`: 'scatter' (dealt anywhere, `per` a row), 'row' (a run along a row: count on by 1),
 * 'column' (a run down a column: count on by 10), 'pattern' (every other square of a row, a
 * checkerboard down whole rows). Every empty square keeps a printed neighbour and every row or
 * column keeps at least two printed numbers, so there is always a number to count from.
 * `tiles` (1-7) is the run length / the boxes in a row; a small window keeps one run, a whole row
 * grid one in every row. Returns [] when it cannot place any (the caller falls back to scatter).
 */
function _chartGaps({ R, C, grid, gaps, per, tiles, neighbours, rng }) {
    const given = [1, 2, 3, 4, 5, 6, 7, 8].includes(tiles);
    const n = given ? tiles : per;
    const rowsWithGaps = grid === 'window' ? [rng(0, R - 1)] : Array.from({ length: R }, (_, i) => i);
    const out = new Set();
    if (gaps === 'row') {
        // A run along a row of at least two boxes (one box is scatter), kept one square in from each
        // edge so a printed number stands on both sides of it: count on by 1 from the left one.
        if (C < 4) return [];
        const len = Math.max(2, Math.min(given ? n : Math.max(2, n), C - 2, Math.floor(C / 2)));   // (never more than half a row: lead ruling 2026-11-14)
        for (const r of rowsWithGaps) { const c0 = rng(1, C - len - 1); for (let k = 0; k < len; k++) out.add(r * C + c0 + k); }
    } else if (gaps === 'column') {
        // A run down a column, one square in from the top and the bottom: count on by 10 from above.
        if (R < 3) return [];
        const len = Math.max(1, Math.min(n, R - 2));
        const cols = grid === 'window' ? [rng(0, C - 1)] : shuffle(Array.from({ length: C }, (_, i) => i)).slice(0, Math.min(4, C)).sort((x, y) => x - y).filter((c, i, a) => i === 0 || c - a[i - 1] > 1);
        for (const c of cols) { const r0 = rng(1, R - len - 1); for (let k = 0; k < len; k++) out.add((r0 + k) * C + c); }
    } else if (gaps === 'pattern') {
        // Every other square of a row. A window takes one row; the whole chart takes a seeded set of
        // rows (4 to 7 of the 10, never the same set twice on a page of items), each alternating from
        // its own start, so two charts rarely match.
        const offset = rng(0, 1);
        let rowSet = rowsWithGaps;
        if (grid !== 'window') {
            const k = Math.min(R, rng(Math.min(4, R), Math.min(7, R)));
            rowSet = shuffle(rowsWithGaps.slice()).slice(0, k).sort((a, b) => a - b);
        }
        const flip = grid === 'window' ? 0 : rng(0, 1);   // checkerboard (rows alternate) or stripes (every row the same)
        rowSet.forEach((r, i) => {
            const o = grid === 'window' ? offset : flip ? (offset + i) % 2 : offset;
            for (let c = o; c < C; c += 2) out.add(r * C + c);
        });
    } else {
        // scatter over a bigger grid: `per` boxes in every row, never side by side
        for (const r of rowsWithGaps) {
            const cols = shuffle(Array.from({ length: C }, (_, i) => i));
            const mine = [];
            for (const c of cols) { if (mine.length >= Math.min(n, Math.ceil(C / 2), C - 2)) break; if (!mine.some(m => Math.abs(m - c) < 2)) mine.push(c); }
            mine.forEach(c => out.add(r * C + c));
        }
    }
    const set = out;
    // Every gap keeps a printed neighbour; a column of the grid keeps a printed number.
    // (A run's own ends are printed by construction, so only pattern and scatter need the check.)
    if (gaps !== 'row' && gaps !== 'column') for (const i of set) if (!neighbours(i).some(j => !set.has(j))) return [];
    return Array.from(set);
}

/** The support level for this item: the ticked levels dealt most-support-first (a fading page). */
function _kLevel(fallback = 1) {
    let t = _kOpt('level');
    if (typeof t === 'number') t = [t];
    t = Array.isArray(t) ? t.map(Number).filter(Number.isFinite) : [];
    if (!t.length) return fallback;
    t = t.slice().sort((x, y) => y - x);
    // S2: a fade down the page (sheet/supports.js fadeRung), never a cycle, on a printed page.
    return t[fadeRung(_kAt, t.length, state.itemCount, Number.isFinite(state.itemIndex))];
}
/** Scattered positions (mm) for `n` objects: a jittered lattice with empty cells, never touching. */
function _kScatter(n, rng) {
    const cols = 6, rows = Math.ceil(n / cols) + 1, pitch = 12.5;
    const cells = shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, n);
    return cells.map(c => [
        +(6 + (c % cols) * pitch + (rng(0, 40) - 20) / 10).toFixed(1),
        +(6 + Math.floor(c / cols) * pitch + (rng(0, 40) - 20) / 10).toFixed(1),
    ]);
}

/* ============================================================== the black-and-white K-2 cell kit */

// INK-1: ink, paper and one grey are all that exist inside question content. Nothing in this
// family SHADES anything (a counter is ink, a frame is ink, an unknown is a dashed outline), so
// the grey is simply never reached — which is the point of naming the set.
const K_INK = MONO.ink;
const K_FONT = `'Andika','Open Sans',sans-serif`;
const K_HEAVY = MONO_STROKE.heavy;   // 1.5 — shape outlines and cell borders
const K_HAIR = MONO_STROKE.hair;     // 0.75 — grid interiors

/**
 * One boxed cell. No title, no colour: the drawing is the whole cell.
 *
 * `selfContained` marks a cell that already carries its own number sentence, so `q.text` would
 * be a second copy of it on screen. `facts-column-visual` is the repo's existing marker for
 * "the visual IS the question": question-render.js keeps q.text in the DOM for screen readers,
 * TTS and the headless tests but takes it out of the layout, and worksheet.js shows the visual
 * alone. Neither print-generate.js nor any stylesheet looks at the class, so paper is untouched
 * (verified: no other reference outside question-render.js and worksheet.js).
 */
const _kCell = (inner, note, selfContained) => `<div class="k2-cell`
    + `${selfContained ? ' facts-column-visual' : ''}" style="text-align:center;color:${K_INK};`
    + `font-family:${K_FONT};">${inner}`
    + `${note ? `<div style="margin-top:8px;font-size:0.95rem;line-height:1.35;">${note}</div>` : ''}</div>`;

/** Tick boxes: a LIST, with the box on the RIGHT of its label (owner, 2026-09-20). */
const _kTickList = (labels) => `<div style="display:inline-block;text-align:left;margin-top:10px;">`
    + labels.map(l => `<div style="display:flex;align-items:center;gap:10px;margin:5px 0;font-size:1.05rem;">`
        + `<span style="min-width:6.5em;">${l}</span>`
        + `<span style="display:inline-block;width:1.15em;height:1.15em;border:${K_HEAVY}px solid ${K_INK};"></span>`
        + `</div>`).join('') + `</div>`;

/**
 * A round-robin deal, so every ticked / available value actually appears on a page of six
 * instead of being rolled six times. `state.itemIndex` is the kept-item index the print
 * pipeline and the audit both pass; live play falls back to an internal cursor. The offset is
 * rolled once per page (at index 0) so two pages of the same skill do not open identically.
 */
let _kLiveCursor = -1;
let _kAt = 0;
const _kOffset = {};
/**
 * Start a new item. The position has to be fixed ONCE PER QUESTION, not once per deal: a cell
 * that deals two things (compare_groups deals its form AND its counter shape) would otherwise
 * advance a shared cursor twice per question, and `(at + off) % 3` with `at` stepping by 3 is
 * the same number every time — every live question would come out in the same form.
 */
function _kBeginItem() {
    _kAt = Number.isFinite(state.itemIndex) ? state.itemIndex : (++_kLiveCursor);
}
function _kDeal(n) {
    // drawn at the page's first use (resetPageDeals forgets it), not only on item 0: a pool page's
    // item 0 may be another member, and the last page's offset must never carry over
    if (_kAt === 0 || _kOffset[n] === undefined) _kOffset[n] = Math.floor(Math.random() * n);
    return (((_kAt + (_kOffset[n] || 0)) % n) + n) % n;
}

/**
 * P8: the same deal, but through a permutation shuffled once per page, so every value still
 * appears but not in counting order. A ten-frame page that dealt 5, 6, 7, 8, 9, 10, 1, 2 ...
 * let the pupil copy the pattern instead of counting (critic, baseline 2026-09-24).
 */
const _kPerm = {};
function _kDealShuffled(n) {
    if (_kAt === 0 || !_kPerm[n]) _kPerm[n] = shuffle(Array.from({ length: n }, (_, i) => i));
    return _kPerm[n][((_kAt % n) + n) % n];
}

/**
 * The counters. Owner ruling (2026-09-20): a counter is EITHER a plain age-neutral shape OR one
 * of the in-house line-art pictures — never an emoji. The line-art set does not exist in the
 * repo yet, so these four plain shapes are all of it; `counterStyle` is the option that would
 * choose between the two families once the pictures land.
 */
const K_SHAPES = [
    {
        name: 'counter', plural: 'counters',
        draw: (cx, cy, s) => `<circle cx="${cx}" cy="${cy}" r="${s}" fill="${K_INK}"/>`,
    },
    {
        name: 'square', plural: 'squares',
        draw: (cx, cy, s) => `<rect x="${(cx - s).toFixed(1)}" y="${(cy - s).toFixed(1)}" `
            + `width="${(s * 2).toFixed(1)}" height="${(s * 2).toFixed(1)}" fill="none" `
            + `stroke="${K_INK}" stroke-width="${K_HEAVY}"/>`,
    },
    {
        name: 'triangle', plural: 'triangles',
        draw: (cx, cy, s) => `<polygon points="${cx},${(cy - s).toFixed(1)} `
            + `${(cx + s).toFixed(1)},${(cy + s * 0.85).toFixed(1)} `
            + `${(cx - s).toFixed(1)},${(cy + s * 0.85).toFixed(1)}" fill="none" `
            + `stroke="${K_INK}" stroke-width="${K_HEAVY}" stroke-linejoin="round"/>`,
    },
    {
        // Drawn as a <path> rather than a <polygon> ON PURPOSE. A pupil tells a star from a
        // triangle at a glance, but a checker counting SVG primitives cannot if both are
        // polygons — and "the answer matches the picture" is the one claim in this family that
        // has to be provable from the printed page. One primitive per counter kind makes it so.
        name: 'star', plural: 'stars',
        draw: (cx, cy, s) => {
            const pts = [];
            for (let i = 0; i < 5; i++) {
                const o = (i * 72 - 90) * Math.PI / 180;
                const n = ((i * 72) + 36 - 90) * Math.PI / 180;
                pts.push(`${(cx + s * Math.cos(o)).toFixed(1)},${(cy + s * Math.sin(o)).toFixed(1)}`);
                pts.push(`${(cx + s * 0.42 * Math.cos(n)).toFixed(1)},${(cy + s * 0.42 * Math.sin(n)).toFixed(1)}`);
            }
            return `<path d="M${pts.join('L')}Z" fill="none" stroke="${K_INK}" `
                + `stroke-width="${K_HEAVY}" stroke-linejoin="round"/>`;
        },
    },
];

/**
 * A count of one shape, laid out in ROWS OF FIVE. The five-row is a STRUCTURAL scaffold — it is
 * what makes one-to-one counting and subitising possible for these pupils — so it persists at
 * every level rather than fading.
 */
function _kShapeGrid(count, shape, { cell = 40, cols = 5, frame = false, tenGap = 0 } = {}) {
    const c = Math.max(1, Math.min(cols, count));
    const rows = Math.ceil(count / c);
    const pad = 8;
    // `tenGap` (P8): extra space under the second row of five, so a teen count reads as a ten
    // and some. Only meaningful with five to a row.
    const gapAfter = (r) => (tenGap && c === 5 && r >= 2 ? tenGap : 0);
    const w = (frame ? cols : c) * cell + pad * 2;
    const h = rows * cell + pad * 2 + gapAfter(rows - 1);
    let body = frame
        ? `<rect x="${K_HEAVY / 2}" y="${K_HEAVY / 2}" width="${w - K_HEAVY}" height="${h - K_HEAVY}" `
          + `rx="6" fill="none" stroke="${K_INK}" stroke-width="${K_HEAVY}"/>`
        : '';
    for (let i = 0; i < count; i++) {
        const cx = pad + (i % c) * cell + cell / 2;
        const cy = pad + Math.floor(i / c) * cell + cell / 2 + gapAfter(Math.floor(i / c));
        body += shape.draw(cx, cy, cell * 0.33);
    }
    return { svg: `<svg viewBox="0 0 ${w} ${h}" width="${Math.min(w, 330)}" `
        + `style="display:block;margin:0 auto;">${body}</svg>`, w, h, rows };
}

/** A 5x2 ten frame with the first `filled` cells carrying a black counter. */
function _kTenFrame(filled, { frames = 1, cell = 36, rows = 2 } = {}) {
    // rows: 1 draws a FIVE frame (make_ten "Make 5").
    const pad = 6;
    const w = 5 * cell + pad * 2;
    const h = rows * cell + pad * 2;
    const one = (from) => {
        let body = `<rect x="${K_HEAVY / 2}" y="${K_HEAVY / 2}" width="${w - K_HEAVY}" `
            + `height="${h - K_HEAVY}" fill="none" stroke="${K_INK}" stroke-width="${K_HEAVY}"/>`;
        for (let i = 0; i < rows * 5; i++) {
            const x = pad + (i % 5) * cell;
            const y = pad + Math.floor(i / 5) * cell;
            body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="none" `
                + `stroke="${K_INK}" stroke-width="${K_HAIR}"/>`;
            if (from + i < filled) {
                body += `<circle cx="${x + cell / 2}" cy="${y + cell / 2}" r="${(cell * 0.3).toFixed(1)}" fill="${K_INK}"/>`;
            }
        }
        return `<svg viewBox="0 0 ${w} ${h}" width="${Math.min(w, 250)}" style="display:block;margin:4px auto;">${body}</svg>`;
    };
    let out = '';
    for (let f = 0; f < frames; f++) out += one(f * 10);
    return out;
}

/** A horizontal bar: `len` is its length, `thick` its thickness. White inside, outline carries it. */
const _kHBar = (len, thick, boxW) =>
    `<svg viewBox="0 0 ${boxW} 44" width="${Math.min(boxW, 300)}" height="44" style="display:block;flex:0 1 auto;min-width:0;">`
    + `<rect x="1" y="${((44 - thick) / 2).toFixed(1)}" width="${len.toFixed(1)}" height="${thick.toFixed(1)}" `
    + `fill="none" stroke="${K_INK}" stroke-width="${K_HEAVY}"/></svg>`;

/** A vertical bar standing on the bottom of its box, so two of them share a baseline. */
const _kVBar = (h, boxH) =>
    `<svg viewBox="0 0 44 ${boxH}" width="44" height="${boxH}" style="display:block;">`
    + `<rect x="9" y="${(boxH - h).toFixed(1)}" width="26" height="${h.toFixed(1)}" `
    + `fill="none" stroke="${K_INK}" stroke-width="${K_HEAVY}"/></svg>`;

/** An answer rule: a line a pupil writes a number on (section 6 — a line means "write a number"). */
const _kLine = (chars = 2) => `<span style="display:inline-block;min-width:${(chars * 1.1).toFixed(2)}em;`
    + `border-bottom:${K_HEAVY}px solid ${K_INK};">&nbsp;</span>`;

/**
 * Two sizes inside [lo,hi], in a direction that is a coin flip, that a pupil can tell apart ON
 * PAPER (RP-3 / RP-5). The sizes are CSS px of an SVG that prints at 1 px = 0.265 mm.
 *
 * The old pair only promised `gapLo` px apart: a thickness pair of 10..34 with a gap of 8 printed
 * two bars 2 mm apart, and with the 50 px print cap on top the owner's printout showed "Which bar
 * is thicker?" over two bars that looked the same. Now the difference is at least
 *   - `gapLo` px, and
 *   - 18 px (4.8 mm at print size; still over 4 mm if the row has to shrink a little), and
 *   - a quarter of the larger size,
 * so both the absolute and the relative difference survive a photocopy.
 */
const K_MIN_DIFF_PX = 18;
const K_MIN_DIFF_REL = 0.25;
function _kPair(rng, lo, hi, gapLo, gapHi) {
    for (let t = 0; t < 40; t++) {
        const big = rng(lo, hi);
        const need = Math.max(gapLo, K_MIN_DIFF_PX, Math.ceil(big * K_MIN_DIFF_REL));
        if (big - need < lo) continue;
        const d = rng(need, Math.max(need, Math.min(Math.max(gapHi, need), big - lo)));
        const small = big - d;
        return rng(0, 1) === 1 ? [big, small] : [small, big];
    }
    return rng(0, 1) === 1 ? [hi, lo] : [lo, hi];
}

/* ===================================================== the kit cell (SKILL_CELL_CONTRACT 10.1) */

// P10: the migrated skills hand their item to a SHEET KIT template (`q.cell`), and the screen
// hosts draw that same template's twin (`q.visual`), so paper, key and screen are one drawing.
function _kSetCell(q, template, payload) {
    q.cell = { template, v: 1, payload };
    q.visual = k2Twin(template, payload);
}

/** The plain counters of the count cells (one SVG primitive each, RP-20 plain set). */
const K2_COUNT_SHAPES = ['circle', 'square', 'triangle', 'star'];
/** O6 AP1: the in-house line-art pictures (RP-20 picture set) the "Objects: Pictures" value draws. */
const K2_PICTURE_KINDS = ['ball', 'apple', 'fish', 'flower'];

/**
 * A choice held for a whole printed page: drawn at the page's first item and kept (one routine
 * per page, P-28). Live play has no page, so it deals round-robin instead.
 */
const _kPageHeld = {};
// A new printed page forgets every per-page choice above (page-deal.js onNewPage).
onNewPage(() => {
    for (const o of [_kOffset, _kPerm, _kPageHeld]) for (const k of Object.keys(o)) delete o[k];
});
function _kPageDeal(key, n) {
    if (!Number.isFinite(state.itemIndex)) return _kDeal(n);
    if (state.itemIndex === 0 || _kPageHeld[key] === undefined) _kPageHeld[key] = Math.floor(Math.random() * n);
    return _kPageHeld[key];
}

/* The band-100 lesson teaching sheet's four 3 x 5 windows (Guided, Guided, Independent, Independent) and the practice page's three
 * rows-of-ten bands, keyed by the shown Model's place (its first chart row and column, '-' for none): `row col` digit pairs, then
 * the bands' first rows. Searched offline (chart blanks r9) over every set of four windows: each window's own squares - held by no
 * other window nor the Model - take its 5 gaps spread 2/2/1 under STEP-COVER (a column-1 gap needs the square above printed; top
 * row, below); then the practice deal is SIMULATED - three grids of 5+ blanks, rows even, edge-column gaps at most half and two a
 * column, no column blank in more than 4 page rows, no two grids with 4 gap places alike - and must succeed every run; then a
 * window on columns 1-5 and one on 6-10, the least overlap. Only these Model places have such a layout: lead ruling A23 lets the
 * dealer keep the Model on them (hcf100ModelOk). */
const HCF100_LAYOUT = Object.fromEntries(('-:00244065037 00:24305175047 05:21355470047 20:04345275047 21:05355470047 22:05405470037 ' +
    '23:05445074037 24:00305175047 25:01315074047 30:00245175047 35:05215470047 40:05215470037 45:00245175037 50:01253174047 ' +
    '51:00243075047 52:00243075047 53:04203475047 54:05213570047 55:04203471047 70:05214054037 75:00244551037').split(' ').map((e) => e.split(':')));
function hcf100Layout(key) {
    const s = HCF100_LAYOUT[key];
    return s ? [0, 1, 2, 3].map((i) => [Number(s[2 * i]), Number(s[2 * i + 1])]) : null;
}
/** The practice page's three rows-of-ten bands (first chart rows) for the Model at `key`. */
function hcf100Bands(key) {
    const s = HCF100_LAYOUT[key];
    return s ? [8, 9, 10].map((i) => Number(s[i])) : null;
}
/** Lead ruling A23: may a band-100 lesson Model (a shown 3 x 5 window) sit at chart row r, column c? */
const hcf100ModelOk = (r, c) => HCF100_LAYOUT[`${r}${c}`] !== undefined;
/* A LESSON on a chart of 20 to 50 (critic mixed r2 F2): how its pages cut the chart. `R` rows and `rows` (first chart rows) of its
 * five-column windows, `shared` the one row two of them share; `grids` [first row, rows] the practice page's rows of ten, which
 * together print the chart once; `per` the gaps in each row of a grid; `two` the teaching sheet's two-row windows at L (`slots`: in
 * this order). */
const SHORT_CHART = Object.freeze({
    20: { R: 2, rows: [0], grids: [[0, 2]], per: 2 },   // (six columns stay whole: three for '10 more', three for '10 less')
    30: { R: 3, rows: [0], grids: [[0, 3]], per: 3, two: { R: 2, rows: [0, 1], slots: [[0, 0], [1, 5], [0, 5]] } },
    40: { R: 2, rows: [0, 2], grids: [[0, 2], [2, 2]], per: 3 },
    50: { R: 3, rows: [0, 2], shared: 2, grids: [[0, 3], [3, 2]], per: 3, two: { R: 2, rows: [0, 3] } },
});
/* The same charts under the other "Empty squares" settings: a run along a row ('row'), every other square of a row ('pattern') and a run
 * down a column ('column'), each solved by ONE Step - look left, or look up. A column's windows are three rows tall (the top one
 * printed), so `any` start row holds the page's windows, `mixed` the two a Mixed page prints, and its practice grid is the whole chart
 * (`per`: the columns with a run). The chart to 20 is two rows: no column setting there (chartGapsOf deals Scattered). */
const _SHORT_ROWS = Object.freeze({
    20: SHORT_CHART[20], 30: SHORT_CHART[30], 40: SHORT_CHART[40],
    50: { R: 2, free: [0, 1, 2, 3], split: true, grids: [[0, 3], [3, 2]], per: 3 },   // (two-row windows anywhere that share no row, critic runs r1; `split`: a Mixed page cuts it as
    // the practice page does, two windows of three rows and two of two)
});
// (every other square to 30: two-row windows, since one across the middle prints squares both halves would leave empty)
const _SHORT_PATTERN = Object.freeze(Object.assign({}, _SHORT_ROWS, { 30: Object.assign({}, SHORT_CHART[30], { R: 2, rows: [0, 1], slots: SHORT_CHART[30].two.slots, mixed: [[0, 0], [1, 5]] }) }));
const SHORT_RUNS = Object.freeze({
    row: _SHORT_ROWS, pattern: _SHORT_PATTERN,
    column: {
        30: { R: 3, any: [0], mixed: [[0, 0], [0, 5]], grids: [[0, 3]], per: 4 },
        40: { R: 3, any: [0, 1], mixed: [[0, 0], [1, 5]], grids: [[0, 4]], per: 4 },
        50: { R: 3, any: [0, 1, 2], mixed: [[0, 0], [2, 5]], grids: [[0, 5]], per: 3 },
    },
});
/** A row's gap sets under a setting, for a row of `C` squares: each starts past a printed square, so "Look left" reads it. */
const runRows = (kind, C, n) => Array.from({ length: C }, (_, c) => c).flatMap((c) => {
    const at = Array.from({ length: n }, (_, k) => c + k * (kind === 'pattern' ? 2 : 1));
    return c > 0 && at[n - 1] < C ? [at.reduce((m, x) => m | (1 << x), 0)] : [];
});
/** The gap sets, a mask a row, of a window of R rows and five columns that holds `want` gaps under setting `kind`. */
function runSets(kind, R, want) {
    if (kind === 'column') return _row5.filter((m) => m && _bits(m) * (R - 1) === want).map((m) => [0, ...Array(R - 1).fill(m)]);
    let sets = [[]];
    for (let r = 0; r < R; r++) sets = sets.flatMap((s) => [0, ...runRows(kind, 5, 2)].map((m) => [...s, m]));
    return sets.filter((s) => s.reduce((t, m) => t + _bits(m), 0) === want);
}
/** A practice page's rows-of-ten grid under setting `kind`: its gaps, as indexes (`per` a row, or `per` columns). */
function runGrid(kind, R, per, rng) {
    const of = (m, r) => Array.from({ length: 10 }, (_, c) => c).filter((c) => m & (1 << c)).map((c) => r * 10 + c);
    if (kind === 'column') {
        const ms = Array.from({ length: 1024 }, (_, m) => m).filter((m) => !(m & (m << 1)) && _bits(m) === per);
        const m = ms[rng(0, ms.length - 1)];
        return Array.from({ length: R - 1 }, (_, r) => of(m, r + 1)).flat();
    }
    const ms = runRows(kind, 10, per);
    let last = 0;
    return Array.from({ length: R }, (_, r) => {
        // (a row's run stands clear of the one above while a place is left, so no two rows read alike)
        const clear = ms.filter((m) => !(m & last)), from = clear.length ? clear : ms.filter((m) => m !== last);
        last = from[rng(0, from.length - 1)];
        return of(last, r);
    }).flat();
}
/** The gap sets a short chart's R x 5 window at [r0, c0] can hold: `want` gaps spread over its rows, none side by side, each read by a
 * printed Step (left, up, top row: down), agreeing with the kept windows (a square is empty in both or in neither), never a kept
 * window's whole answer set, one gap in the row two pieces share. Those with no gap over another come alone when there are any. */
function shortSets([r0, c0], R, want, spec, kept) {
    const lo = Math.floor(want / R), num = (r, c) => (r0 + r) * 10 + c0 + c + 1;
    const holds = (k, n) => k.rows.includes(Math.floor((n - 1) / 10)) && k.cols.includes((n - 1) % 10);
    const fits = (m, r) => [0, 1, 2, 3, 4].every((c) => kept.every((k) => !holds(k, num(r, c)) || k.gaps.includes(num(r, c)) === !!(m & (1 << c))));
    const rowSets = spec.kind ? [] : Array.from({ length: R }, (_, r) => _row5.filter((m) => {
        if (_bits(m) !== lo && _bits(m) !== lo + 1) return false;
        if (spec.shared === r0 + r && _bits(m) !== 1) return false;
        return fits(m, r);
    }));
    let sets = [[]];
    for (const rs of rowSets) sets = sets.flatMap((s) => rs.map((m) => [...s, m]));
    if (spec.kind) sets = runSets(spec.kind, R, want).filter((s) => s.every(fits));
    sets = sets.filter((s) => s.reduce((t, m) => t + _bits(m), 0) === want
        && (spec.kind || s.every((m, r) => !(m & 1) || !(s[r === 0 ? 1 : r - 1] & 1)))
        && !kept.some((k) => k.gaps.length === want && k.gaps.every((n) => { const r = Math.floor((n - 1) / 10) - r0, c = (n - 1) % 10 - c0; return r >= 0 && r < R && c >= 0 && c < 5 && (s[r] & (1 << c)); })));
    const open = sets.filter((s) => s.every((m, r) => r === 0 || !(m & s[r - 1])));
    return open.length && !spec.kind ? open : sets;
}
/** The worked window of a short chart's lesson: four empty squares, one for each way the Steps read - down in the top row's first
 * column, left, up - so the chart page works every Step the pupil pages print (critic short r1, page 1). */
function shortModel(R, rowHi, rng, spec) {
    const r0 = rng(0, rowHi - R + 1), c0 = rng(0, 5);
    const sets = shortSets([r0, c0], R, 4, spec.kind ? spec : {}, []).filter((s) => (spec.kind ? spec.kind === 'column' || !s.some((m, r) => r > 0 && m & s[r - 1]) : (s[0] & 1) && !s.slice(1).some((m) => m & 1)));
    const s = sets[rng(0, sets.length - 1)];
    return { rows: Array.from({ length: R }, (_, k) => r0 + k), cols: [0, 1, 2, 3, 4].map((k) => c0 + k), idx: s.flatMap((m, r) => [0, 1, 2, 3, 4].filter((c) => m & (1 << c)).map((c) => r * 5 + c)) };
}
/** One window of a short chart: {rows, cols, idx}, or null. `then`: the places dealt after it, each of which it must leave a full window. */
function shortWindow({ slots, R, want, spec, kept, rng, then, thenWant = 0, prior = [], passes = [true, false] }) {
    const winOf = ([r0, c0], s) => {
        const rows = Array.from({ length: R }, (_, k) => r0 + k), cols = [0, 1, 2, 3, 4].map((k) => c0 + k);
        const idx = s.flatMap((m, r) => [0, 1, 2, 3, 4].filter((c) => m & (1 << c)).map((c) => r * 5 + c));
        return { rows, cols, idx, gaps: idx.map((i) => rows[Math.floor(i / 5)] * 10 + cols[i % 5] + 1) };
    };
    // (against the packet's earlier windows - the teaching page's; for a run or every other square the Model's and the practice page's
    // too: at most half of one's answers, else as few as can be)
    const again = (x) => Math.max(0, ...prior.map((g) => g.filter((n) => x.gaps.includes(n)).length));
    const setsAt = (at, w, k) => shortSets(at, R, w, spec, k).map((s) => winOf(at, s));
    if (spec.kind) {
        // (every slot is tried for a window that repeats no earlier one, and leaves such a one to each place dealt after it, before any
        // is let through; of those, one with no empty square over another when there is one)
        const col = spec.kind === 'column', plain = (x) => col || !x.idx.some((i) => x.idx.includes(i + 5));
        for (const strict of passes) for (let w = want; w >= Math.min(2, want); w--) for (const at of slots) {
            const ok = (x, n) => !strict || again(x) <= Math.floor(n / 2), tw = thenWant || w;
            const good = setsAt(at, w, kept).filter((x) => ok(x, w) && (!then || then.every((t) => setsAt(t, tw, [...kept, x]).some((y) => ok(y, tw)))));
            const few = strict ? good : good.filter((x) => again(x) === Math.min(...good.map(again)));
            const best = few.filter(plain), from = best.length ? best : few;
            if (from.length) return from[rng(0, from.length - 1)];
        }
        return null;
    }
    for (let w = want; w >= Math.min(2, want); w--) for (const at of slots) {
        const wins = setsAt(at, w, kept);
        const good = then ? wins.filter((x) => then.every((t) => shortSets(t, R, thenWant || w, spec, [...kept, x]).length)) : wins;
        const least = good.length ? Math.max(Math.floor(w / 2), Math.min(...good.map(again))) : 0;
        const fresh = good.filter((x) => again(x) <= least);
        if (fresh.length) return fresh[rng(0, fresh.length - 1)];
    }
    return null;
}
/* Which R x 5 chart windows (R 2 or 3) can still be dealt beside the sheet's kept windows - `can(r0, c0)`, and `any()`? The deal's own hard rules (hundreds_chart_fill below),
 * tried on every window and every spread of `want` gaps; the preferences that ease as tries run out are left out, so `false`
 * means no try could succeed. Remembered per sheet: the dealer asks up to 400 times for one item. */
const _chartAny = new Map();
const _row5 = Array.from({ length: 32 }, (_, m) => m).filter((m) => !(m & (m << 1)));   // a row's gap sets, no two side by side
const _bits = (m) => { let n = 0; for (let x = m; x; x &= x - 1) n++; return n; };
function chartFits({ R, kept, want, rowHi, per5, edge, lesson, page, step, lay, top }) {
    const key = [R, want, rowHi, per5, edge, lesson, page, step, top, lay ? lay.join(';') : '', kept.map((k) => `${k.rows}|${k.cols}|${k.gaps}|${k.shows}|${k.ext}`).join('/')].join('#');
    if (_chartAny.has(key)) return _chartAny.get(key);
    if (_chartAny.size > 500) _chartAny.clear();
    const N = R * 5, lo = Math.floor(want / R), more = want % R;
    const shown = kept.filter((k) => k.shows), k0 = kept.find((k) => !k.shows);
    const inK = (k, n) => k.rows.includes(Math.floor((n - 1) / 10)) && k.cols.includes((n - 1) % 10);
    const res = (n) => `${Math.floor((n - 1) / 10)}:${((n - 1) % 10) % 5}`;
    const P = per5 && k0 && !shown.length ? new Set(k0.gaps.map(res)) : null;
    const can = (r0, c0) => {
        const num = (i) => (r0 + Math.floor(i / 5)) * 10 + c0 + (i % 5) + 1;
        const all = Array.from({ length: N }, (_, i) => num(i));
        if (kept.some((k) => k.rows.length === R && k.cols.length === 5 && k.rows[0] === r0 && k.cols[0] === c0 && (!k.ext || k.shows || lesson))) return false;
        const bar = [0, 0, 0], must = [0, 0, 0];
        const put = (m, i) => { m[Math.floor(i / 5)] |= 1 << (i % 5); };
        all.forEach((n, i) => { for (const k of kept) if (inK(k, n)) put(!k.shows && k.gaps.includes(n) ? must : bar, i); });
        if (lay && lay.some(([a, b]) => a === r0 && b === c0)) for (const [a, b] of lay) if (a !== r0 || b !== c0) all.forEach((n, i) => { const r = Math.floor((n - 1) / 10), c = (n - 1) % 10; if (r >= a && r < a + 3 && c >= b && c < b + 5) put(bar, i); });
        if (edge && shown.some((k) => k.rows.some((x) => x >= r0 && x < r0 + R))) {
            const sc = shown.flatMap((k) => k.cols), ok = [Math.min(...sc) - 1, Math.max(...sc) + 1];
            if (ok.includes(c0)) return false;
            all.forEach((n, i) => { if (!ok.includes((n - 1) % 10)) put(bar, i); });
        }
        if (P) { must.fill(0); all.forEach((n, i) => { if (P.has(res(n))) put(must, i); }); }
        const opt = [0, 1, 2].map((r) => r >= R ? [0] : _row5.filter((m) => (m & must[r]) === must[r] && !(m & bar[r]) && (_bits(m) === lo || (more && _bits(m) === lo + 1)) && !(per5 && (m & 1) && (m & 16))));
        for (const a of opt[0]) for (const b of opt[1]) for (const c of opt[2]) {
            if (_bits(a) + _bits(b) + _bits(c) !== want) continue;
            // (a gap in the first column reads its square above, or - top row - the one below: STEP-COVER)
            if (step && (((a & 1) && (b & 1)) || ((b & 1) && (a & 1)) || ((c & 1) && (b & 1)))) continue;
            // (page: a short chart's lesson page - one gap a column where the windows share their rows, no answer set twice)
            if (page && per5 && ((a & b) || (a & c) || (b & c))) continue;
            if (!lesson && !page) return true;
            const gs = all.filter((n, i) => [a, b, c][Math.floor(i / 5)] & (1 << (i % 5)));
            if (!kept.some((k) => {
                if (k.shows) return false;
                if (k.gaps.slice().sort((x, y) => x - y).join() === gs.join()) return true;
                if (page) return false;
                const sh = all.filter((n) => inK(k, n));
                return sh.length * 10 >= Math.max(k.rows.length * k.cols.length, N) * 6 && sh.some((n) => gs.includes(n));
            })) return true;
        }
        return false;
    };
    const memo = new Map();
    const fits = { can: (r, c) => { const k = `${r}:${c}`; if (!memo.has(k)) memo.set(k, can(r, c)); return memo.get(k); } };
    let any = null;
    fits.any = () => { if (any === null) { any = false; for (let r = Math.max(0, top); r <= rowHi - R + 1 && !any; r++) for (let c = 0; c <= 5 && !any; c++) any = fits.can(r, c); } return any; };
    _chartAny.set(key, fits);
    return fits;
}

/* ================================================================================ the generator */

export function generateCountingQuestion(q, mappedSkill, helpers) {
    const { rng } = helpers;
    _kBeginItem();

    // ========================================
    // COUNT OBJECTS (Grade K) — "Count Objects (1-20)". The name bounds the count at 1-20 and
    // the picture is the only question a non-reader gets, so the cell draws `count` shapes in
    // rows of five and says nothing else.
    // ========================================
    if (mappedSkill === "count_objects") {
        // P10 (critic, regrade 2026-09-25): the kit's `counters` cell. Outline objects 9 mm across
        // (never a solid fill over 7 mm, INK-5) in rows of five, a ten as two rows and the ones
        // under a gap, beside the K answer square — the only answer place, no "Answer:" line.
        // The count is dealt through a shuffled permutation of 3-20 (one cell in ten a 1 or 2), so
        // a page spreads it instead of rolling six numbers that may repeat.
        // P11: "Count to" 5 / 10 / 20 (20 is the stand-alone default).
        const band = Number(_kOpt('band')) || 20;
        const count = band <= 5 ? 1 + _kDealShuffled(5)
            : band <= 10 ? ((_kAt % 10 === 9) ? rng(1, 2) : 3 + _kDealShuffled(8))
                : (_kAt % 10 === 9) ? rng(1, 2) : 3 + _kDealShuffled(18);
        const objects = _kOpt('objects') || 'shapes';
        const shape = objects === 'pictures' ? ['ball', 'apple', 'fish'][rng(0, 2)]
            : objects === 'frame' || objects === 'dice' ? 'circle'
                : K2_COUNT_SHAPES[rng(0, K2_COUNT_SHAPES.length - 1)];
        const plural = objects === 'frame' || objects === 'dice' ? 'dots' : K2_SHAPES[shape].plural;
        // "are there" is not padding: it is the count-EVERYTHING wording ws-content-audit keys its
        // "the number drawn equals the answer key" rule on.
        q.text = `How many ${plural} are there?`;
        q.printText = 'Count. Write how many.';
        q.ans = count;
        q.answerType = "number";
        q.options = [];
        q.selfAnswering = true;
        q.hint = "Touch each one as you count. The last number you say is how many.";
        // The two real counting errors (a K pupil's error analysis): one counted twice, one missed.
        q.distractorTags = _kDeal(2) === 0 || count === 1
            ? { [count + 1]: 'counted one object twice' }
            : { [count - 1]: 'missed one object' };
        const _coPayload = { kind: 'count', n: count, shape, ans: count };
        if (objects === 'frame' || objects === 'dice') _coPayload.objects = objects;
        const layout = _kOpt('orientation') || 'rows';
        if (layout === 'line' || layout === 'scattered') _coPayload.layout = layout;
        if (layout === 'scattered' && objects !== 'frame' && objects !== 'dice') _coPayload.pos = _kScatter(count, rng);
        const lvl = _kLevel(1);
        if (lvl >= 2) _coPayload.track = band;          // a number track 1..band to point along (hint)
        if (lvl >= 3) _coPayload.traced = true;         // the answer written in grey to trace
        q.supportLevel = lvl;
        _kSetCell(q, 'counters', _coPayload);
        q.skillLabel = 'Count Objects';
        return;
    }

    // ========================================
    // COUNT SEQUENCE (Grade K) — next / before / BETWEEN, dealt so a page walks all three.
    // Every number printed and every answer stays inside 0-20, which is the band this K skill
    // sits in; the old code could print 21 beside an answer of 20.
    // ========================================
    else if (mappedSkill === "count_sequence") {
        const FORMS = ['after', 'before', 'between'];
        // P11: "Which number" (after / before / all three) and "Count to" (10 / 20 / 100).
        const _csDir = _kOpt('dir');
        const form = _csDir === 'forward' ? 'after' : _csDir === 'back' ? 'before' : FORMS[_kDeal(3)];
        const _csTop = Number(_kOpt('band')) || 20;
        let answer, questionText, blankPos, anchor;
        if (form === 'after') {
            // num 3..19 keeps the whole five-box window inside 0..20 without clamping.
            anchor = rng(3, _csTop - 1);
            answer = anchor + 1;
            questionText = `What number comes after ${anchor}?`;
            blankPos = 4;
        } else if (form === 'before') {
            anchor = rng(1, _csTop - 3);
            answer = anchor - 1;
            questionText = `What number comes before ${anchor}?`;
            blankPos = 0;
        } else {
            answer = rng(2, _csTop - 2);
            questionText = `What number goes between ${answer - 1} and ${answer + 1}?`;
            blankPos = 2;
        }
        const start = answer - blankPos;
        const pathNums = [0, 1, 2, 3, 4].map(i => start + i);

        const boxW = 54, boxH = 46, gap = 8, pad = 6;
        const totalW = pathNums.length * (boxW + gap) - gap + pad * 2;
        const totalH = boxH + pad * 2;
        let boxesSvg = '';
        pathNums.forEach((n, i) => {
            const x = pad + i * (boxW + gap);
            const isBlank = n === answer;
            // LS-8: a dashed box is the one thing that means UNKNOWN.
            boxesSvg += `<rect x="${x}" y="${pad}" width="${boxW}" height="${boxH}" rx="6" fill="none" `
                + `stroke="${K_INK}" stroke-width="${K_HEAVY}"${isBlank ? ' stroke-dasharray="6,4"' : ''}/>`;
            if (!isBlank) {
                boxesSvg += `<text x="${x + boxW / 2}" y="${pad + boxH / 2 + 8}" text-anchor="middle" `
                    + `font-family="${K_FONT}" font-size="24" font-weight="700" fill="${K_INK}">${n}</text>`;
            }
        });

        q.text = questionText;
        q.printText = 'Write the missing number.';
        q.ans = answer;
        q.answerType = "number";
        q.hint = form === 'before'
            ? `Count back from ${anchor}. The number just before it goes in the box.`
            : form === 'after'
                ? `Count on from ${anchor}. The next number goes in the box.`
                : `Count on from ${answer - 1}. The next number goes in the box.`;
        q.visual = _kCell(`<svg viewBox="0 0 ${totalW} ${totalH}" width="${Math.min(totalW, 340)}" `
            + `style="display:block;margin:0 auto;">${boxesSvg}</svg>`);
        // P11 Support level 0: the question alone, with no number path to read the gap from.
        if (_kLevel(1) === 0) {
            q.visual = _kCell(`<div style="font-size:1.6rem;font-weight:700;">${questionText.replace('?', '')} ${_kLine(2)}</div>`, null, true);
            q.supportLevel = 0;
        }
        q.skillLabel = 'Next, Before, Between';
        return;
    }

    // ========================================
    // COMPARE GROUPS (Grade K) — more / fewer / same, dealt.
    //
    // Two things were wrong and both were about the picture. The groups were scattered circles
    // up to 14 a side, so 14-against-13 could not be judged by looking; and the answer was a
    // button row ("Group A"), which is not what this item is on paper. Both boxes now hold at
    // most ten counters in the SAME five-wide frame, one above the other, so the pupil can match
    // them column by column — and the response is a mark in a check box.
    // ========================================
    else if (mappedSkill === "compare_groups") {
        // P10 (critic, regrade 2026-09-25): the kit's `compare` cell. Two fixed 2 x 5 frames, one
        // above the other, aligned column by column for one-to-one matching; the two labelled
        // check boxes are the only answer place.
        //   ONE ROUTINE PER PAGE: the form (more / fewer / same) is drawn at a page's first item
        // and held, so a sheet never switches task between cells (P-28). Live play deals it.
        //   NEAR MISSES: the two counts differ by 1 to 3 (never 1 against 10), so the pupil has to
        // match to decide; half the "same?" items really are the same.
        const FORMS = ['more', 'fewer', 'same'];
        // P11: "Compare by" fixes the question for the page; the default deals one per page.
        const _cgDir = _kOpt('dir');
        // P11 (critic round 2): Mixed deals more, fewer and same across the page, two of each per six,
        // through a shuffled permutation, so there is no question pattern to copy.
        const form = FORMS.includes(_cgDir) ? _cgDir : FORMS[_kDealShuffled(6) % 3];
        const _cgTop = Number(_kOpt('band')) || 10;
        q._variant = form;
        const wantSame = form === 'same' && rng(0, 1) === 0;   // rolled: a dealt same / not alternated
        let countA, countB;
        if (wantSame) {
            countA = countB = 2 + _kDealShuffled(_cgTop - 1);
        } else {
            const diff = [1, 1, 2, 2, 3][_kDeal(5)];
            const lo = Math.max(1, Math.min(2, _cgTop - diff - 1)) + rng(0, Math.max(0, _cgTop - 2 - diff));   // 2 .. top - diff
            const big = lo + diff;
            [countA, countB] = rng(0, 1) === 1 ? [big, lo] : [lo, big];
        }
        let labels, values, correct, questionText, printText;
        if (form === 'same') {
            labels = ['Same', 'Not the same'];
            values = ['same', 'not the same'];
            correct = countA === countB ? 0 : 1;
            questionText = 'Do the groups have the same number of counters?';
            printText = 'Check one box: Same or Not the same.';
            q.acceptedAnswers = correct === 0 ? ['same', 'yes'] : ['not the same', 'no', 'different'];
        } else {
            const word = form === 'more' ? 'more' : 'fewer';
            labels = [`A has ${word}`, `B has ${word}`];
            values = ['A', 'B'];
            const aWins = form === 'more' ? countA > countB : countA < countB;
            correct = aWins ? 0 : 1;
            questionText = `Which group has ${word} counters?`;
            printText = `Which group has ${word}? Check one box.`;
            q.acceptedAnswers = correct === 0 ? ['A', 'group a', `a has ${word}`] : ['B', 'group b', `b has ${word}`];
        }
        q.text = questionText;
        q.printText = printText;
        q.ans = values[correct];
        q.printAnswer = labels[correct];
        q.selfAnswering = true;             // the check boxes are the answer place (SL-7)
        q.answerType = "text";              // P-29: a check box on paper is a written answer on screen
        q.options = [];
        q.hint = `Match them one to one. Group A has ${countA}. Group B has ${countB}.`;
        q.distractorTags = { [values[1 - correct]]: 'judged by how the groups look, not by matching one to one' };
        const _cgPayload = { a: countA, b: countB, labels, values, correct };
        // O6 AP1 "Objects": both groups drawn the same way — counters in ten frames (the default,
        // unchanged), plain shapes or pictures in rows of five, or dice. Only the picture changes;
        // the counts above were dealt first, so they are the same items.
        const _cgObj = _kOpt('objects');
        if (_cgObj === 'shapes' || _cgObj === 'pictures' || _cgObj === 'dice') {
            _cgPayload.objects = _cgObj;
            let noun = 'dots';
            if (_cgObj !== 'dice') {
                _cgPayload.shape = _cgObj === 'pictures' ? K2_PICTURE_KINDS[_kDeal(3)] : K2_COUNT_SHAPES[_kDeal(K2_COUNT_SHAPES.length)];
                noun = K2_SHAPES[_cgPayload.shape].plural;
            }
            q.text = form === 'same' ? `Do the groups have the same number of ${noun}?` : `Which group has ${form === 'more' ? 'more' : 'fewer'} ${noun}?`;
        }
        if (_kLevel(1) >= 2) _cgPayload.showCounts = true;   // P11 hint: how many, beside each frame
        _kSetCell(q, 'compare', _cgPayload);
        q.skillLabel = 'More, Fewer, Same';
        return;
    }

    // ========================================
    // COMPARE OBJECTS (Grade K) — longer / shorter / taller, dealt over all four wordings.
    // Length bars share a left edge and height bars share a baseline, so the comparison is
    // decidable by looking; the response is a mark in a check box, not a button row.
    // ========================================
    else if (mappedSkill === "compare_objects") {
        // Three attributes, six wordings, dealt. Length and height were the only two the skill
        // used to teach, and its two "shorter" forms were word-for-word identical, so a page
        // could print the same sentence for a length item and a height item.
        const ATTRS = [
            { word: 'longer', noun: 'line', dim: 'length', bigger: true },
            { word: 'shorter', noun: 'line', dim: 'length', bigger: false },
            { word: 'taller', noun: 'tower', dim: 'height', bigger: true },
            { word: 'shorter', noun: 'tower', dim: 'height', bigger: false },
            { word: 'thicker', noun: 'bar', dim: 'thickness', bigger: true },
            { word: 'thinner', noun: 'bar', dim: 'thickness', bigger: false },
        ];
        // P11: "Compare by" (bigger / smaller words) and "What is compared" filter the six wordings.
        const _coDir = _kOpt('dir'), _coTask = _kOpt('task');
        const _coPool = ATTRS.filter(x => (_coDir === 'more' ? x.bigger : _coDir === 'fewer' ? !x.bigger : true)
            && (['length', 'height', 'thickness'].includes(_coTask) ? x.dim === _coTask : true));
        const attr = _coPool.length === ATTRS.length ? ATTRS[_kDeal(ATTRS.length)] : _coPool[_kDeal(_coPool.length)];

        let a, b, picture, hint;
        const label = (l) => `<span style="font-size:1.4rem;font-weight:700;width:1.2em;text-align:right;">${l}</span>`;
        // nowrap !important: css/print-worksheet.css forces `flex-wrap: wrap !important` on every
        // flex row in a printed cell, which dropped the bar under its letter once the bars were
        // printed at their real size. The letter and its bar are one row.
        const stackedRow = (l, svg) => `<div style="display:flex;flex-wrap:nowrap !important;align-items:center;gap:10px;margin:4px 0;">${label(l)}${svg}</div>`;

        if (attr.dim === 'height') {
            [a, b] = _kPair(rng, 30, 100, 22, 45);
            // A COMMON BASELINE: both towers stand on the bottom of the same box, so the
            // comparison is decidable by looking at the tops and nothing else.
            picture = `<div style="display:flex;align-items:flex-end;justify-content:center;gap:40px;">`
                + `<div style="text-align:center;">${_kVBar(a, 110)}<div style="font-size:1.3rem;font-weight:700;">A</div></div>`
                + `<div style="text-align:center;">${_kVBar(b, 110)}<div style="font-size:1.3rem;font-weight:700;">B</div></div>`
                + `</div>`;
            hint = 'Both towers stand on the same line. Look at the tops.';
        } else if (attr.dim === 'length') {
            [a, b] = _kPair(rng, 60, 200, 45, 90);
            // A COMMON LEFT EDGE, and the same thickness on both, so only the length differs.
            picture = `<div style="display:inline-block;">`
                + stackedRow('A', _kHBar(a, 16, 210))
                + stackedRow('B', _kHBar(b, 16, 210))
                + `</div>`;
            hint = 'Both lines start in the same place. Look at the ends.';
        } else {
            [a, b] = _kPair(rng, 10, 40, 18, 26);   // 2.6..10.6 mm thick, >= 4.8 mm apart
            // The SAME length on both, so only the thickness differs.
            picture = `<div style="display:inline-block;">`
                + stackedRow('A', _kHBar(170, a, 180))
                + stackedRow('B', _kHBar(170, b, 180))
                + `</div>`;
            hint = 'Both bars are the same length. Look at how thick they are.';
        }
        const answer = (attr.bigger ? (a > b) : (a < b)) ? 'A' : 'B';

        const Noun = `${attr.noun[0].toUpperCase()}${attr.noun.slice(1)}`;

        q.text = `Which ${attr.noun} is ${attr.word}?`;
        // Paper wording (BD-12 / BD-17): "Tick" is not a word a pupil reads. `Check` is the
        // library's verb for marking a printed box and P-LG-14 makes it name that box, so the
        // string is the decide shape of `decide-regroup` — a question, then "Check one box."
        // Six attribute wordings, six strings, each byte-identical wherever that task appears
        // (P-LG-2 / BD-14) because both halves are built from the same `attr` record as q.text.
        q.printText = `Which ${attr.noun} is ${attr.word}? Check one box.`;
        q.selfAnswering = true;   // the cell draws the boxes; no writing rule beneath
        q.ans = answer;
        // The screen checks "A"; a teacher marks the label the cell actually prints.
        q.printAnswer = `${Noun} ${answer}`;
        q.acceptedAnswers = answer === 'A' ? ['A', `${attr.noun} a`] : ['B', `${attr.noun} b`];
        q.answerType = "text";
        q.options = [];
        q.hint = hint;
        q.visual = _kCell(picture + _kTickList([`${Noun} A`, `${Noun} B`]));
        q.skillLabel = 'Compare Attributes';
        return;
    }

    // ========================================
    // CLASSIFY & COUNT (Grade K, CCSS K.MD.B.3) — sort into categories and count one of them.
    //
    // The old cell could not be answered from its picture. Its categories were "Colour" and
    // "Shape", its items were coloured circles with a 9 px word under each, and a page that
    // drew seven circles (four of them labelled "Blue") then asked "How many are Shapes?" and
    // answered 4. In black and white the colour cue is gone entirely. The category is now the
    // SHAPE itself, which is the one thing the picture can carry, so the answer can never
    // disagree with the drawing — and the asked kind is shown as a specimen in a key box, so a
    // pupil who cannot read the word still knows what to count.
    // ========================================
    else if (mappedSkill === "classify_count") {
        // P11: "Kinds of shape" (2 / 3 / 4) and "Count to" (3 / 6 / 10; 6 is the default).
        const _ccKinds = Number(_kOpt('tiles'));
        // O6 AP1 round 2: drawn by the kit's `counters` cell (kind 'sort'): a key box with one
        // specimen of the kind to count, the mixed bag six to a row, and the K answer square — the
        // same content the old HTML cell drew, now one drawing on paper, key and screen, with no
        // "Answer:" line under it. "Objects": four plain outline shapes (the default) or four
        // line-art pictures. The draws are the old ones (a four-way shuffle, the counts, the bag).
        const _ccPics = _kOpt('objects') === 'pictures';
        const _ccPool = _ccPics ? K2_PICTURE_KINDS : K2_COUNT_SHAPES;
        const kinds = shuffle(_ccPool.slice()).slice(0, _ccKinds >= 2 ? _ccKinds : 2 + _kDeal(2));   // 2 or 3 kinds
        const _ccTop = Number(_kOpt('band')) || 6;
        const counts = kinds.map(() => rng(_ccTop <= 3 ? 1 : 2, _ccTop));
        const _ccCap = _ccTop <= 3 ? 9 : _ccTop <= 6 ? 14 : 24;
        while (counts.reduce((s, n) => s + n, 0) > _ccCap) {
            const i = counts.indexOf(Math.max(...counts));
            counts[i] = Math.max(2, counts[i] - 1);
        }
        const askIdx = rng(0, kinds.length - 1);
        const asked = kinds[askIdx];
        const answer = counts[askIdx];
        const bag = shuffle(kinds.flatMap((k, i) => Array.from({ length: counts[i] }, () => k)));
        const plural = K2_SHAPES[asked].plural;

        // NOT "how many ...?". This is a SUBSET question — the picture holds three kinds and the
        // answer counts one of them — and "how many" is how ws-content-audit recognises a cell
        // that asks for the WHOLE picture. Phrased that way the gate would count every shape
        // drawn and call a correct answer wrong. "Count only the ..." says the same thing in
        // plainer English and leaves the item honestly unchecked, which is what that gate says
        // it wants for a subset.
        q.text = `Count only the ${plural}.`;
        q.printText = 'Count one kind. Write how many.';
        q.ans = answer;
        q.answerType = "number";
        q.options = [];
        q.selfAnswering = true;     // the answer square is the one slot (SL-7)
        q.hint = `Look only at the ${plural}. Touch each one as you count.`;
        // The sort's real errors: counting every object, or counting the kind next to it.
        const _ccOther = counts.find((c, i) => i !== askIdx && c !== answer);
        q.distractorTags = _ccOther !== undefined ? { [_ccOther]: 'counted a different kind' } : { [bag.length]: 'counted every object' };
        _kSetCell(q, 'counters', { kind: 'sort', bag, asked, ans: answer });
        q.skillLabel = 'Sort & Count';
        return;
    }

    // ========================================
    // NUMBER BONDS (Grade K) — "within 10", so the whole is 2-10 and the parts are whole numbers.
    // One cell shape: the bond (RP-60) — the whole box above, two part boxes below, joined by
    // hair lines. The unknown is the EMPTY box and it is the item's one answer slot, on paper
    // (the key writes the answer into it) and on screen (the input takes its place).
    //
    // P8 (critic, baseline 2026-09-24): the old cell only ever hid a part, drew 6 mm circles, and
    // dealt the answer 1 on six items of twenty (every whole of 2 answers 1, and a uniform part
    // below a small whole piles up on 1). Now a third of the items hide the WHOLE, and the answer
    // is dealt first, through a shuffled permutation, so a page spreads it across 1-9 (part) and
    // 2-10 (whole) instead of letting it fall where the whole happens to put it.
    // ========================================
    else if (mappedSkill === "number_bonds") {
        // The kit's `bond` cell (RP-60): the unknown is the EMPTY box, and it is the item's one
        // answer place on paper, in the key and on screen (the host input takes its place).
        // Answers are dealt first, through a shuffled permutation, so a page spreads them over
        // 1-9 (a part) and 3-10 (the whole); a third of the items hide the whole.
        // P11: "What is missing" and "Bonds to" (5 / 10 / 20; 10 is the default).
        const _nbU = { answer: 'whole', first: 'A', second: 'B' }[_kOpt('unknown')];
        const unknown = _nbU || ['A', 'B', 'whole'][_kDeal(3)];
        const _nbTop = Number(_kOpt('band')) || 10;
        let total, partA, partB, answer;
        if (unknown === 'whole') {
            total = 3 + _kDealShuffled(_nbTop - 2);       // 3..10: a whole of 2 is only 1 + 1
            partA = rng(1, total - 1);
            partB = total - partA;
            answer = total;
        } else {
            answer = 1 + _kDealShuffled(_nbTop - 1);      // 1..9, each once per nine items
            total = rng(answer + 1, _nbTop);
            const shown = total - answer;
            partA = unknown === 'A' ? answer : shown;
            partB = unknown === 'B' ? answer : shown;
        }
        // part + part = whole, the order ws-content-audit reads as an equation.
        q.text = unknown === 'whole' ? `${partA} + ${partB} = ?`
            : `${unknown === 'A' ? '?' : partA} + ${unknown === 'B' ? '?' : partB} = ${total}`;
        q.printText = 'Write the missing number.';
        q.selfAnswering = true;
        q.ans = answer;
        q.answerType = "number";
        q.options = [];
        q.hint = unknown === 'whole'
            ? `The two parts are ${partA} and ${partB}. Put them together to find the whole.`
            : `${total} splits into two parts. One part is ${total - answer}. `
                + `Count on from ${total - answer} to ${total} to find the other part.`;
        // The bond's real errors: a missing part answered by ADDING the two numbers shown, and a
        // missing whole answered by taking one part from the other.
        const known = unknown === 'whole' ? 0 : total - answer;
        const wrong = unknown === 'whole' ? (partA === partB ? total - 1 : Math.abs(partA - partB)) : total + known;
        q.distractorTags = { [wrong]: unknown === 'whole' ? 'took one part from the other' : 'added the two numbers it could see' };
        const _nbPayload = { whole: total, a: partA, b: partB, unknown };
        // O6 AP1: "How the bond is drawn" — whole above (the default, unchanged) or at the side.
        if (_kOpt('orientation') === 'horizontal') _nbPayload.orientation = 'horizontal';
        _kSetCell(q, 'bond', _nbPayload);
        q.skillLabel = 'Number Bonds';
        return;
    }

    // ========================================
    // MAKE TEN (Grade K) — the frame shows what the pupil has; the answer is how many more.
    // The old ten-frame variant answered 10 every time (an answer key reading 10, 10, 10, 10,
    // 10, 10) and printed "The ten-frame already shows 5" above a frame the print handler drew
    // EMPTY. One cell shape now, and the filled count is dealt so six items differ.
    // ========================================
    else if (mappedSkill === "make_ten") {
        // "Make" (option-panel round 3): 5 on a five frame, 10 on a ten frame (the default, and
        // exactly the draws it made before), 20 on two ten frames with the first one full.
        const target = [5, 20].includes(Number(_kOpt('band'))) ? Number(_kOpt('band')) : 10;
        const filled = target === 5 ? 1 + _kDeal(4)       // 1..4
            : target === 20 ? 11 + _kDeal(9)              // 11..19: the first frame full
            : 1 + _kDeal(9);                              // 1..9, every value on a page of six or more
        const answer = target - filled;

        q.text = `The frame shows ${filled}. How many more make ${target}?`;
        q.printText = `Write how many more make ${target}.`;
        q.ans = answer;
        q.answerType = "number";
        q.hint = `Count the empty boxes. ${filled} and ${answer} make ${target}.`;
        q.visual = _kCell(target === 5 ? _kTenFrame(filled, { rows: 1 }) : _kTenFrame(filled, { frames: target === 20 ? 2 : 1 }));
        // P11 Support level 0: the number sentence alone, no frame to count the empty boxes of.
        if (_kLevel(1) === 0) {
            q.text = `${filled} + ? = ${target}`;
            q.printText = 'Write the missing number.';
            q.visual = _kCell(`<div style="font-size:1.6rem;font-weight:700;white-space:nowrap;">${filled} + ${_kLine(2)} = ${target}</div>`, null, true);
            q.supportLevel = 0;
        }
        q.skillLabel = `Make ${target}`;
        return;
    }

    // ========================================
    // TEEN COMPOSE (Grade K) — a teen number is one full ten and some ones.
    // The picture used to print "10 + 8 = 18" under an item whose answer was 8, and label the
    // loose counters "+ 8": the cell answered itself twice. It now draws ten and some ones and
    // says nothing. The two forms share one cell shape — a picture with a number sentence under
    // it that has exactly one blank — and are dealt.
    // ========================================
    else if (mappedSkill === "teen_compose") {
        // "Teen numbers to" 15 keeps the loose ones to one row of five (option-panel round 3).
        const ones = 1 + _kDeal(Number(_kOpt('band')) === 15 ? 5 : 9);   // 1..9 -> 11..19 (or 11..15)
        const teen = 10 + ones;
        const askTotal = _kDeal(2) === 1;

        // THE NUMBER SENTENCE IS PART OF THE CELL, not part of the instruction: "Write the missing
        // number." over a ten frame and five loose counters is unanswerable (5 and 15 both fit), so
        // the sentence with its one box sits under the picture it describes.
        //
        // O6 AP1 round 2: drawn by the kit's `counters` cell (kind 'teen'), so paper, key and
        // screen are one drawing and the sentence's box is the item's one answer slot (AK-4: the
        // old HTML line carried no slot, so the pupil page had none while the key had one). The
        // online worksheet used to redraw "10 + 1 = ___" as a bare vertical fact and drop the
        // picture; a kit cell keeps it.
        // The sentence is IN the cell, so q.text says it in words rather than repeating it above
        // the cell on screen (CL-1); TTS reads it, and the teen stays the largest number named.
        q.text = askTotal ? `What number is 10 and ${ones} more?` : `10 and what number make ${teen}?`;
        q.printText = 'Write the missing number.';
        q.ans = askTotal ? teen : ones;
        q.answerType = "number";
        q.options = [];
        q.selfAnswering = true;
        q.hint = askTotal
            ? `The full frame is 10. Count on from 10 for each loose counter.`
            : `The full frame is 10. Count the loose counters — that is how many more than 10.`;
        // The teen number's real errors: the loose ones written for the whole, or the whole
        // written for the ones.
        q.distractorTags = askTotal ? { [ones]: 'wrote only the loose ones' } : { [teen]: 'wrote the whole number, not the ones' };
        const _tcPayload = { kind: 'teen', ones, askTotal, ans: q.ans };
        // "Objects: A ten rod and unit cubes": the same ten and ones as base-10 blocks (RP-30).
        if (_kOpt('objects') === 'blocks') {
            _tcPayload.objects = 'blocks';
            q.hint = askTotal
                ? `The rod is 10. Count on from 10 for each loose cube.`
                : `The rod is 10. Count the loose cubes — that is how many more than 10.`;
        }
        _kSetCell(q, 'counters', _tcPayload);
        // P11 Support level 0: the number sentence alone (the kit's equation cell), no picture.
        if (_kLevel(1) === 0) {
            _kSetCell(q, 'equation', { a: 10, b: ones, op: '+', result: teen, unknown: askTotal ? 'result' : 'b', digits: 2 });
            q.supportLevel = 0;
        }
        q.skillLabel = 'Teen Numbers';
        return;
    }

    // ========================================
    // TENS FOUNDATION (Grade K) — count the rods, not the value.
    // createBase10Blocks() prints the VALUE under the stack ("50" under five rods), which is a
    // different number from the answer (5) and, for a pupil who cannot read the question, IS the
    // answer the picture gives. The rods are drawn here instead, with the rule the pupil needs.
    // ========================================
    else if (mappedSkill === "tens_foundation_visual") {
        const rods = 1 + _kDeal(Number(_kOpt('band')) === 50 ? 5 : 9);   // 1..9 (P11: or 1..5), dealt

        q.text = `How many tens?`;
        q.printText = 'Write how many tens.';
        q.ans = rods;
        q.answerType = "number";
        q.options = [];
        q.selfAnswering = true;     // `[ ] tens` is the one slot (SL-7)
        q.hint = `Each rod is one ten. Count the rods.`;
        // The real error: writing the value (50) for the number of tens (5).
        q.distractorTags = { [rods * 10]: 'wrote the value, not how many tens' };
        // O6 AP1 round 2: drawn by the kit's `counters` cell (kind 'tens'): the rule box, the rods
        // (gridded, RP-30) and `[ ] tens`, one drawing on paper, key and screen (the old print
        // handler drew its own grey rods from q.tensData). "Objects: Full ten frames" draws the
        // same number of tens as full ten frames, with the rule "One full frame is one ten."
        const _tfPayload = { kind: 'tens', n: rods, ans: rods };
        if (_kOpt('objects') === 'frame') {
            _tfPayload.objects = 'frame';
            q.hint = `Each full frame is one ten. Count the frames.`;
        }
        _kSetCell(q, 'counters', _tfPayload);
        q.skillLabel = "Count Tens";
        // printFormat keeps the card's size class; no q.tensData, so the legacy print path draws the
        // kit twin too (its own rod handler needs tensData) — one drawing everywhere.
        q.printFormat = "tens-foundation";
        return;
    }

    // ========================================
    // HUNDREDS CHART FILL (Grade 1) — one blank on a 1-100 chart, row-major, +1 across and
    // +10 down. Black and white: the blank is a dashed box (LS-8), not an orange one, and the
    // cell no longer carries a caption naming a colour that paper does not have.
    // ========================================
    else if (mappedSkill === "hundreds_chart_fill" || mappedSkill === "number_chart_fill") {
        // P10 (critic, regrade 2026-09-25): the kit's `chartwindow` cell. A 3 x 5 window cut from
        // ANYWHERE on the 1-100 chart (its first row and its last row included), with one to three
        // empty cells ANYWHERE in it — a corner, an edge or the middle — each one a whole chart
        // cell to write in (17 x 15 mm at L). The only rule: every gap has a printed number beside
        // it in its row or its column, so the pupil always has one to count on from (across: one
        // more; down: ten more). The window and the gaps are dealt, so a page is never six
        // centre cells read off their left neighbour.
        // P11: "Numbers to" 50 / 100 (the chart's rows) and "Empty boxes" 1 to 7 (default 1 to 3, dealt).
        //
        // Owner (2026-09-25): "Numbers to" 10, 20, 30, 40, 50 and 100, and a bigger chart as its own
        // skill (number_chart_fill: "Numbers in" 101-200 ... 5,001-10,000). The chart is always
        // rows of ten, row r holding r*10+1 .. r*10+10, so a window is a run of whole chart rows
        // and five of its columns (four on the big chart) — except the chart to 10, which is its one row, drawn whole
        // (1 x 10). A window of R rows and C columns holds at most R * min(ceil(C/2), C-2) gaps:
        // no two side by side in a row, at least two printed numbers left in every row. At 100
        // and 50 the draws are exactly the old ones.
        const big = mappedSkill === "number_chart_fill";
        const band = Number(_kOpt('band')) || (big ? 200 : 100);
        let rowLo, rowHi;                                  // the chart rows inside the band
        if (big) {
            const lo = { 200: 101, 500: 201, 1000: 501, 5000: 1001, 10000: 5001 }[band] || 101;
            rowLo = (lo - 1) / 10; rowHi = (lo === 101 ? 200 : band) / 10 - 1;   // an unknown band falls back to 101-200
        } else {
            rowLo = 0; rowHi = [10, 20, 30, 40, 50, 120].includes(band) ? band / 10 - 1 : 9;
        }
        // chart_120 (card chartwindow §3, §9.2): at band 120 a window or three rows is always chart
        // rows 9-11 (91-120), so every item crosses 100. One item in three must put a gap on a
        // crossing square (100, 101, 110, 111).
        const _to120 = !big && band === 120;
        // Wave 1 lane C: grid size (a small piece / three whole rows of ten / the whole chart) and
        // which squares are empty. The defaults draw exactly the random numbers they drew before.
        // (the band-120 lesson practice page: three rows of ten as its own form, chart-giveaway.js chartPageGrid)
        // (and the band-100 lesson practice page: rows of ten on the bands the teaching sheet leaves fresh - critic blanks r4 F2)
        const _lessonRows = !big && chartPageGrid() === 'rows' && (band === 120 ? chartEdge() : band === 100 && chartLesson());
        const _lp = !big && chartLesson() ? chartPart() : null;
        const _gridOpt = _kOpt('grid') || 'window';
        const _grid = big ? 'window' : _lessonRows ? 'rows' : _gridOpt;
        // (the sheet's own kept windows C columns wide: not another page's, not a shown one)
        const _ownWindows = (cols) => (chartSheet() || []).filter((k) => !k.ext && !k.shows && k.cols.length === cols);
        // (lead ruling 2026-11-20: no run along a row at band 120 - not offered there; an old code's value deals Scattered)
        // (a run down a column needs three rows: the charts to 10 and 20 deal Scattered - dealt blind, every window there asked the
        // same four numbers)
        const _gaps = (_to120 && _kOpt('gaps') === 'row') || (!big && band <= 20 && _kOpt('gaps') === 'column') ? 'scatter' : (_kOpt('gaps') || 'scatter');
        // (BAND-REASK, short charts, critic mixed r2 F2: a lesson page on a chart of 20 to 50 cuts the chart into pieces that share no
        // square - or, at 50, one row - so no page asks the same few numbers again and again. SHORT_CHART holds the pieces.)
        const _shortOf = !big && chartLesson() === 'page' && _gridOpt === 'window' ? (_gaps === 'scatter' ? SHORT_CHART : SHORT_RUNS[_gaps] || {})[band] : null;
        const _short = _shortOf ? Object.assign({}, _shortOf, chartPart() === 'teach-two' && _shortOf.two ? Object.assign({ any: null, mixed: null }, _shortOf.two) : null, _gaps === 'scatter' ? null : { kind: _gaps }) : null;
        const _shortGrid = _short && chartPageGrid() === 'rows' ? _short.grids[chartPiece() !== null ? chartPiece() : Math.min(_short.grids.length - 1, _ownWindows(10).length)] : null;
        const _split = _short && _short.split && _lp === 'mixed', _tall = _split && _ownWindows(5).length < 2;
        const R = _shortGrid ? _shortGrid[1] : _short ? (_tall ? 3 : _short.R) : _grid === 'whole' ? rowHi - rowLo + 1 : Math.min(3, rowHi - rowLo + 1);
        // The big chart's numbers need wider boxes (three to five digits at the working size), so
        // its window is four columns wide: two windows still share a row at size L.
        const C = big ? 4 : (band === 10 || _grid !== 'window' || _shortGrid) ? 10 : 5;
        // (not in a band-120 lesson packet: its windows keep to the example's edge columns, and its practice page's rows grid holds the
        // crossing - critic blanks r2 R2-1)
        const _cross = _to120 && _grid === 'window' && _gaps === 'scatter' && _kAt % 3 === 0 && !chartEdge();
        let _tw100 = 0, _tri100 = null, _rank100 = null, _lay100 = null;
        // (chart blanks r9: the practice bands searched with the sheet's layout - the Model whose pinned windows the teaching sheet dealt)
        const hcf100KeptBands = () => {
            for (const md of kept.filter((k) => k.shows && k.rows.length === 3 && k.cols.length === 5)) {
                const key = `${md.rows[0]}${md.cols[0]}`, lay = hcf100Layout(key);
                // (every teaching window the sheet dealt is a pinned one - at L the sheet deals fewer than four)
                const tw = kept.filter((k) => !k.shows && k.ext && k.rows.length === 3 && k.cols.length === 5);
                if (lay && tw.length && tw.every((k) => lay.some(([x, y]) => k.rows[0] === x && k.cols[0] === y))) return hcf100Bands(key);
            }
            return null;
        };
        // (the places a short chart's next window can take: on the teaching sheet of a chart of one piece a window across the middle
        // first, then the two halves, which leave empty the squares it left - three windows, no more)
        const shortSlots = () => {
            const own = _ownWindows(5);
            if (_lp === 'mixed' && _short.mixed) return _short.mixed.filter(([, c]) => !own.some((k) => k.cols[0] === c));
            if (_short.any) return own.length ? [0, 5].filter((c) => !own.some((k) => k.cols[0] === c)).map((c) => [own[0].rows[0], c]) : _short.any.flatMap((r) => [[r, 2], [r, 3]]);
            if (_lp === 'teach' && _short.rows && _short.rows.length === 1 && !own.length) return [[0, 2], [0, 3]];
            if (_split) {
                const r0 = own.length ? own[0].rows[0] : null, r = _tall ? (r0 === null ? [0, 2] : [r0]) : [r0 === 0 ? 3 : 0];
                return r.flatMap((a) => [[a, 0], [a, 5]]).filter(([a, c]) => !own.some((k) => k.rows[0] === a && k.cols[0] === c));
            }
            if (_short.free) return _short.free.flatMap((r) => [[r, 0], [r, 5]]).filter(([r, c]) => !own.some((k) => k.cols[0] === c && Math.abs(k.rows[0] - r) < R));
            if (_short.slots) return [_short.slots[own.length]].filter(Boolean);
            return _short.rows.flatMap((r) => [[r, 0], [r, 5]]).filter(([r, c]) => !own.some((k) => k.rows[0] === r && k.cols[0] === c));
        };
        const pickWin = () => {
            if (_shortGrid) {
                if (chartPiece() === null && _ownWindows(10).length >= _short.grids.length) throw new Error('hundreds chart lesson: the whole short chart is dealt');
                return { rows: Array.from({ length: R }, (_, k) => _shortGrid[0] + k), cols: Array.from({ length: C }, (_, k) => k) };
            }
            // (the lesson's practice page: its first three rows of ten are 91-120, the crossing; each later one another stretch of
            // the chart - 61-90, 31-60 - so the page fills with grids that share no square: critic blanks r2 R2-1, PAGEFILL)
            const k10 = _lessonRows ? kept.filter((k) => !k.shows && !k.ext && k.cols.length === 10) : [];
            if (k10.length) {
                // (none left: the first grid's own squares - a twin, which the dealer refuses, so the page holds the grids it has)
                const free = (band === 120 ? [6, 3] : [7, 3, 4]).filter((a) => !k10.some((k) => k.rows.some((r) => r >= a && r <= a + 2)));
                // (band 100: of the bands left, always the one whose squares the teaching windows blanked least - ANSWER-REUSE, critic blanks r4 F2)
                const reused = (a) => kept.filter((k) => !k.shows && k.cols.length !== 10).reduce((t, k) => t + k.gaps.filter((n) => Math.floor((n - 1) / 10) >= a && Math.floor((n - 1) / 10) <= a + 2).length, 0);
                const fr2 = band === 100 && free.length > 1 ? free.filter((a) => reused(a) === Math.min(...free.map(reused))) : free;
                let r1 = fr2.length ? fr2[rng(0, fr2.length - 1)] : k10[0].rows[0];
                // (critic blanks r6 H2: band 100 takes the next band of the triple chosen with the first grid - by fresh squares)
                // (chart blanks r9: and the sheet's searched bands, read again each call - the bands of the first grid's call are gone)
                const tb = band === 100 ? (_tri100 || hcf100KeptBands()) : null;
                if (tb) { const nx = tb.find((a) => !k10.some((k) => k.rows.includes(a))); if (nx === undefined) throw new Error('hundreds chart lesson: the three practice bands are dealt'); r1 = nx; }
                return { rows: [r1, r1 + 1, r1 + 2], cols: Array.from({ length: C }, (_, k) => k) };
            }
            let r0 = big ? rng(rowLo, rowHi - (R - 1)) : (_to120 && R === 3) ? 9 : rng(0, rowHi - (R - 1));
            let c0 = C === 10 ? 0 : _cross ? [0, 10 - C][rng(0, 1)] : rng(0, 10 - C);
            // (lead ruling A23, chart blanks r9: a band-100 lesson window dealt outside the teaching sheet and the practice page - the
            // chart page, whose first example is the sheet's Model - sits only where the Model has a searched layout (HCF100_LAYOUT);
            // seeded, so the packet is reproducible)
            if (!big && band === 100 && chartLesson() && !_lp && _grid === 'window' && R === 3 && C === 5) {
                for (let t = 0; t < 200 && !hcf100ModelOk(r0, c0); t++) { r0 = rng(0, rowHi - (R - 1)); c0 = rng(0, 10 - C); }
            }
            // (the band-100 lesson practice page's first rows of ten: 1-30, the band the teaching sheet leaves fresh)
            if (_lessonRows && band === 100) r0 = 0;
            // (critic blanks r6 H2: band 100's three rows-of-ten grids are the three disjoint bands with the most FRESH squares - squares
            // no earlier page printed or asked (A13 givens are printed, so not fresh); the weakest band decides, then the total)
            if (_lessonRows && band === 100) {
                // (chart blanks r9: the bands searched with the sheet's layout - the Model whose pinned windows the teaching sheet dealt)
                if (!_tri100) _tri100 = hcf100KeptBands();
                if (!_tri100) {
                    const used = new Set();
                    for (const k of kept) if (!(k.cols.length === 10 && !k.ext)) for (const r of k.rows) for (const c of k.cols) used.add(r * 10 + c + 1);
                    // (chart blanks r7: a band's worth is the most blanks it can hold spread evenly over its three rows - each row its
                    // most fresh squares no two side by side - not its fresh-square count: 3/2/0 bunched when one row had none)
                    const rowCap = (r) => { let n = 0, last = -2; for (let c = 0; c < 10; c++) if (!used.has(r * 10 + c + 1) && c - last > 1) { n++; last = c; } return n; };
                    const fresh = (a) => { const caps = [a, a + 1, a + 2].map(rowCap); let g = 0; for (let b = 0; b <= 3 && caps.every((x) => x >= b); b++) g = Math.max(g, 3 * b + Math.min(2, caps.filter((x) => x > b).length)); return g; };
                    const tris = [[0, 3, 6], [0, 3, 7], [0, 4, 7], [1, 4, 7]].map((tr) => ({ tr, lo: Math.min(...tr.map(fresh)), sum: tr.reduce((t, a) => t + fresh(a), 0) }));
                    tris.sort((x, y) => y.lo - x.lo || y.sum - x.sum);
                    _tri100 = tris[0].tr;
                }
                r0 = _tri100[0];
            }
            // (LESSON-MIXED, the chart to 100: four windows that share no square, so none asks another's answer. Three bands of three
            // rows; one band holds two windows side by side, and once it does, the others stand anywhere along theirs)
            if (_lp === 'mixed' && band === 100 && _grid === 'window' && R === 3 && C === 5) {
                const mx = kept.filter((k) => !k.shows), o = mx.length ? mx[0].rows[0] % 3 : rng(0, 1);
                const inB = (a) => mx.filter((k) => k.rows[0] === a), bands = [o, o + 3, o + 6];
                const paired = bands.some((a) => inB(a).length > 1);
                const opt = bands.flatMap((a) => inB(a).length === 0 ? [[a, paired ? rng(0, 5) : [0, 5][rng(0, 1)]]] : !paired && inB(a).length === 1 && [0, 5].includes(inB(a)[0].cols[0]) ? [[a, 5 - inB(a)[0].cols[0]]] : []);
                if (!opt.length) throw new Error('hundreds chart lesson: the Mixed page holds its four windows');
                [r0, c0] = opt[rng(0, opt.length - 1)];
            }
            // (LESSON-MIXED: the crossing rows 91-120 hold two windows at most that neither twin nor give each other away, so a
            // Mixed page of crossing windows alone was a third empty. Beside a crossing window it also draws from 1-90, a stretch of
            // three rows no other Mixed window prints)
            if (_lp === 'mixed' && _to120 && _grid === 'window' && R === 3 && C === 5) {
                const mx = kept.filter((k) => !k.shows), top = mx.filter((k) => k.rows[0] === 9).length;
                const fr = [0, 3, 6].filter((a) => !mx.some((k) => k.rows[0] === a));
                if (fr.length && (top >= 2 || (top === 1 && rng(0, 1)))) { r0 = fr[rng(0, fr.length - 1)]; c0 = rng(0, 5); }
            }
            if (_lp === 'teach' && R === 3 && C === 5) {
                // (lead ruling 2026-11-20, critic blanks r4 F1: Guided crosses 100 on 91-120; each Independent window reviews 1-25,
                // in columns no earlier window there holds - 1-25 or 6-30)
                if (_to120 && kept.some((k) => !k.shows)) {
                    r0 = 0;
                    const used = kept.filter((k) => !k.shows && k.rows[0] === 0).map((k) => k.cols[0]);
                    const fr = [0, 5].filter((x) => !used.includes(x));
                    c0 = fr.length ? fr[rng(0, fr.length - 1)] : 0;
                }
                // (critic blanks r4 F2 + PAGEFILL follow-up: band 100's teaching windows sit on rows 41-70, so 1-30 and 71-100 stay fresh and
                // the practice page's third rows-of-ten grid, 31-60, re-asks only the teaching gaps on 41-60 - ANSWER-REUSE under a third)
                // (critic blanks r5 G1: rows 41-70 alone hold only two disjoint 3x5 windows, so the sheet lost Independent. Guided on
                // 41-65; Independent on 46-70 and 61-85)
                if (band === 100) {
                    // (each call takes the next slot no earlier teaching window holds, so a refused deal moves on and never drops a section)
                    const slots = [[4, 0], [4, 5], [6, 0], [6, 5], [5, 0], [5, 5], [2, 0], [2, 5], [7, 0], [7, 5], [0, 0], [0, 5], [3, 0], [3, 5], [1, 0], [1, 5]];
                    // (critic blanks r6 H1 / H2: slots ranked once per deal. An Independent window shares no square with a Guided window
                    // (a window of another section of the sheet - 'x' - or, on one run, the sheet's first two: Guided is dealt first), so it re-asks none of its answers; it shares at most one row with
                    // a window of its own section; and each chart row keeps one half free of teaching windows, outside at most one of
                    // rows 1-10 / 31-40 / 61-70 / 91-100 (the row the practice grids can skip), so every practice grid keeps fresh squares)
                    if (!_rank100) {
                        const tw = kept.filter((k) => !k.shows && k.cols.length === 5);
                        const sq = (a, b) => { const z = []; for (let r = a; r < a + 3; r++) for (let c = b; c < b + 5; c++) z.push(r * 10 + c + 1); return z; };
                        const inK = (k, n) => k.rows.includes(Math.floor((n - 1) / 10)) && k.cols.includes((n - 1) % 10);
                        const score = ([a, b]) => {
                            const z = sq(a, b);
                            const ext = (tw.some((k) => k.ext) ? tw.filter((k) => k.ext) : tw.slice(0, 2)).reduce((t, k) => t + z.filter((n) => inK(k, n)).length, 0);
                            const twin = tw.filter((k) => k.cols[0] === b && k.rows.filter((r) => r >= a && r <= a + 2).length >= 2).length;
                            let dead = 0, deadBad = 0;
                            for (let r = 0; r < 10; r++) {
                                // (a row is dead when the teaching windows and the shown ones - Model, anchor - print all ten of its squares)
                                const cov = new Set(r >= a && r <= a + 2 ? [0, 1, 2, 3, 4].map((x) => b + x) : []);
                                kept.filter((k) => k.cols.length < 10 && k.rows.includes(r)).forEach((k) => k.cols.forEach((c) => cov.add(c)));
                                if (cov.size === 10) { dead++; if (![0, 3, 6, 9].includes(r)) deadBad++; }
                            }
                            return ext * 1000 + twin * 500 + deadBad * 100 + Math.max(0, dead - 1) * 100;
                        };
                        const order = shuffle(slots.slice());
                        _rank100 = order.map((x) => ({ x, v: score(x) })).sort((p, q) => p.v - q.v).map((o) => o.x);
                        // (chart blanks r7: the four teaching windows are PINNED from the sheet's shown Model - HCF100_LAYOUT, searched
                        // offline over every Model place. Five disjoint 3 x 5 windows print 75 of the 100 squares, so at least five chart
                        // rows are printed whole and some practice grid always has a row with nothing to blank (BLANK-COUNT bunched, the
                        // floor of 5 unmet: the r6 sweep). The pinned windows overlap only in PRINTED squares - each window's gaps sit in
                        // squares no other window or the Model holds (barred below), so no Guided answer is re-asked - and leave every
                        // row of the best three practice bands two blanks or more. The ranked slots follow, for a sheet of more windows.)
                        const md = kept.find((k) => k.shows && !k.ext && k.rows.length === 3 && k.cols.length === 5);
                        const lay = hcf100Layout(md ? `${md.rows[0]}${md.cols[0]}` : '-');
                        if (lay) { _lay100 = lay; _rank100 = lay.concat(_rank100.filter(([a, b]) => !lay.some(([x, y]) => x === a && y === b))); }
                    }
                    // (chart blanks r7: the sheet deals the four pinned windows and no more. The lesson role picks its Guided cells from
                    // the pool by kind - not by deal order - so a fifth window dealt elsewhere on the chart could be picked over a pinned
                    // one and break the layout; with only the four in the pool, whichever two are Guided, the layout holds)
                    if (_lay100 && _lay100.every(([a, b]) => kept.some((k) => !k.shows && !k.ext && k.rows[0] === a && k.cols[0] === b && k.cols.length === 5))) throw new Error('hundreds chart lesson: the four pinned teaching windows are dealt');
                    const free100 = _rank100.filter(([a, b]) => !kept.some((k) => !k.shows && k.rows[0] === a && k.cols[0] === b && k.cols.length === 5));
                    [r0, c0] = free100.length ? free100[(_tw100++) % free100.length] : slots[0];
                }
            }
            return { rows: Array.from({ length: R }, (_, k) => r0 + k), cols: Array.from({ length: C }, (_, k) => c0 + k) };
        };
        const N = R * C;
        // "Numbers to fill in" (lead ruling 2026-11-14): 2-8 a window, default 5 (null - an old code's "1 to 3, dealt" - is 5;
        // 1 and 7 still decode). A window that cannot hold it under the rules (never more than half its squares, no whole row,
        // no two side by side in a row, every gap a printed neighbour) holds the most it can, silently.
        const _hcRaw = Number(_kOpt('tiles'));
        const _hcWant = [1, 2, 3, 4, 5, 6, 7, 8].includes(_hcRaw) ? _hcRaw : big ? [1, 2, 2, 3][_kDeal(4)] : CHART_TILES_DEFAULT;   // (number_chart_fill keeps its own "1 to 3, dealt")
        // (every window of the band on the same three rows - band 120's rows 91-120, and band 30, whose windows are the whole
        // band's rows: six windows side by side, so the sheet's gaps repeat every five columns - chart blanks r3, ws-empty-band
        // on hundreds_chart_fill {band: 30}: without the shared pattern four windows were dealt and stretched to the page;
        // and band 20, two rows: three windows on a page that holds six)
        const _sameRows = !big && !_short && _grid === 'window' && C === 5 && (R === 2 || R === 3) && (_to120 || rowHi - rowLo + 1 === R);
        let want = Math.min(chartGapCap(R, C, _sameRows && _gaps === 'scatter'), _hcWant);
        // (the lesson's rows grid: as many gaps as the packet leaves free, up to 9 - three a row - tried from the most down)
        if (_lessonRows) want = chartPageGridMax();
        // (short charts: a piece of two rows holds 4, two a row; a rows-of-ten grid 3 a row)
        if (_short) want = _shortGrid ? R * _short.per : Math.min(want, R * 2);
        // (a run or every other square: two a row, two rows a window; a column's run is as long as the window lets it be)
        if (_short && _short.kind && !_shortGrid) want = _gaps === 'column' ? (R === 2 ? Math.min(3, Math.max(2, want)) : want > 3 ? 4 : 2) : want > 3 ? 4 : 2;
        const neighbours = (i) => {
            const r = Math.floor(i / C), c = i % C, out = [];
            if (c > 0) out.push(i - 1);
            if (c < C - 1) out.push(i + 1);
            if (r > 0) out.push(i - C);
            if (r < R - 1) out.push(i + C);
            return out;
        };
        // The sheet's kept windows (chart-giveaway.js setChartSheet): a square a kept window leaves empty is empty here too, a
        // square it prints is never empty here, and a window of a kept window's own squares is not dealt again.
        const kept = (_gaps === 'scatter' && chartSheet()) || [];
        // (a run or pattern - "Empty squares" row / column / every other - is dealt against the sheet too, chart blanks r3,
        // ws-options-verify capacity: dealt blind, most windows of band 120 printed another's gap and were never dealt, so a
        // page held 2 to 4. Its window and run are drawn again until no gap is printed elsewhere and no kept gap printed here.)
        const keptRun = (_gaps !== 'scatter' && chartSheet()) || [];
        const runFits = (rs, cs, nums) => keptRun.every((k) => {
            const inK = (n) => k.rows.includes(Math.floor((n - 1) / 10)) && k.cols.includes((n - 1) % 10);
            const inW = (n) => rs.includes(Math.floor((n - 1) / 10)) && cs.includes((n - 1) % 10);
            if (k.rows.join() === rs.join() && k.cols.join() === cs.join() && (!k.ext || k.shows)) return false;
            if (k.shows) return !nums.some(inK);
            return !nums.some((n) => inK(n) && !k.gaps.includes(n)) && !k.gaps.some((n) => inW(n) && !nums.includes(n));
        }) && (!(_sameRows && _gaps === 'column') || colFits(nums));
        // (a run down a column on a band whose windows share their rows keeps the first kept window's column five columns on - its
        // (row, column mod 5) - so every one of the six windows holds exactly one: two columns four apart left a window that
        // held both, and a page of five)
        const k0Run = keptRun.find((k) => !k.shows && k.gaps.length);
        const resOf = (n) => `${Math.floor((n - 1) / 10)}:${((n - 1) % 10) % 5}`;
        const colFits = (nums) => !k0Run || nums.every((n) => k0Run.gaps.some((g) => resOf(g) === resOf(n)));
        let rows, cols, at, pickIdx = [];
        let runLast = null;
        // (critic blanks r6 H2: a band-100 lesson rows-of-ten grid holds at least 5 blanks - never fewer, silently)
        const _wantMin = _lessonRows && band === 100 ? 5 : 1;
        // (chart blanks r8, critic r7 H4: a band-100 practice grid is first dealt under the page caps - EDGE-SHARE, PAGE-COL-RUN,
        // SKELETON-TWIN - and only when no grid meets them, without)
        const _want0 = want;
        let _caps100 = false;
        // (speed, 2026-12-31: beside a full sheet no window can hold the gaps, and every try of the dealer searched 24 windows x 60
        // deals to learn it - a chart lesson took 10-27 s to build. The rules are exact, so the answer is worked out once a sheet;
        // when no window can be dealt the search is skipped, and what it can deal is dealt exactly as before)
        const _fits = !big && !_short && kept.length && _gaps === 'scatter' && !_lessonRows && (R === 2 || R === 3) && C === 5
            ? chartFits({ R, kept, want, rowHi, per5: _sameRows, edge: _to120 && chartEdge(), lesson: chartLesson() === true, page: chartLesson() === 'page', step: !!chartLesson() || (_to120 && chartEdge()), lay: _lay100, top: _to120 && _lp !== 'teach' && _lp !== 'mixed' ? 9 : 0 }) : null;
        const _dead = !!_fits && !_fits.any();
        if (_dead && chartLesson() === 'page') throw new Error('hundreds chart lesson: no window left on this chart');
        if (_dead) { const win = pickWin(); rows = win.rows; cols = win.cols; at = (i) => rows[Math.floor(i / C)] * 10 + cols[i % C] + 1; }
        // (a short chart's five-column pieces: few enough to try every one, so nothing is searched at random - shortWindow)
        if (_short && !_shortGrid) {
            const slots = _lp ? shuffle(shortSlots()) : [[rng(0, rowHi - R + 1), rng(0, 5)]];
            // (one place for every window - a chart of one piece: the first window lies across the two halves dealt after it. A run
            // asks 2 there, so it gives each half one row's worth at most)
            const own = _ownWindows(5), first = !own.length && /^teach/.test(_lp || '');
            const across = first && (_short.any || (_short.rows && _short.rows.length === 1)), runs = _short.kind === 'row';
            const deal = (at, passes) => shortWindow({ passes, slots: at, R, want: across && runs ? 2 : want, spec: _short, kept: own, rng, prior: chartPrior() || [], thenWant: across && runs ? want : 0,
                then: across ? [[at[0][0], 0], [at[0][0], 5]] : null });
            const win = _lp === 'model' ? shortModel(R, rowHi, rng, _short) : across ? [true, false].reduce((w0, strict) => slots.reduce((w, x) => w || deal([x], [strict]), w0), null) : deal(slots);
            if (!win) throw new Error('hundreds chart lesson: the short chart holds no more windows');
            rows = win.rows; cols = win.cols; at = (i) => rows[Math.floor(i / C)] * 10 + cols[i % C] + 1;
            pickIdx = win.idx;
        }
        // (the practice page's rows of ten under those settings; the chart to 20 keeps twelve sentences' squares printed)
        if (_shortGrid && _short.kind) {
            const win = pickWin();
            rows = win.rows; cols = win.cols; at = (i) => rows[Math.floor(i / C)] * 10 + cols[i % C] + 1;
            // (no sentence of the page starts from, or lands on, an empty square: planned ahead where the chart is tight)
            const only = _short.kind === 'column' ? [10, 'more'] : [1, 'more'];
            for (let t = 0; t < 200; t++) {
                pickIdx = runGrid(_short.kind, R, _short.per, rng);
                const g = new Set(pickIdx.map(at));
                if (band > 30 || sentencePlan({ top: band, gaps: g, count: 12, only, rnd: () => 0.5 }).every((x) => x && !g.has(x.n + x.step))) break;
            }
        }
        for (let _cp = 0; !_dead && _cp < 2 && !pickIdx.length; _cp++) {
        _caps100 = _lessonRows && band === 100 && _cp === 0; want = _want0;
        if (_cp && !(_lessonRows && band === 100)) break;
        for (; want >= _wantMin && !pickIdx.length; want--) {
        for (let w = 0; w < (kept.length ? 24 : keptRun.length ? 150 : 1) && !pickIdx.length; w++) {
            const win = pickWin();
            rows = win.rows; cols = win.cols;
            const atW = (i) => rows[Math.floor(i / C)] * 10 + cols[i % C] + 1;
            at = atW;
            if (_gaps !== 'scatter') {
                const idx = _chartGaps({ R, C, grid: _grid, gaps: _gaps, per: [1, 2, 2, 3][_kDeal(4)], tiles: _hcWant, neighbours, rng });
                if (!keptRun.length || !idx.length || runFits(rows, cols, idx.map(atW))) { pickIdx = idx; break; }
                if (!runLast) runLast = { rows, cols, at: atW, idx };
                continue;
            }
            if (_fits && !_fits.can(rows[0], cols[0])) continue;
            const inWin = (n) => rows.includes(Math.floor((n - 1) / 10)) && cols.includes((n - 1) % 10);
            const idxOf = (n) => rows.indexOf(Math.floor((n - 1) / 10)) * C + cols.indexOf((n - 1) % 10);
            // (a window of the same squares: never on the same run or a shown one; on another page it repeats with the same gaps)
            if (kept.some((k) => k.rows.join() === rows.join() && k.cols.join() === cols.join() && (!k.ext || k.shows || (chartLesson() === true && !_lessonRows)))) continue;
            const forced = new Set(), barred = new Set();
            for (const k of kept) {
                // (lead ruling A13: the band-100 lesson practice rows grid prints the teaching sheet's gaps as GIVEN numbers - the pupil
                // wrote them on the earlier page - never re-asks them; a square it prints is still never left empty here)
                if (_lessonRows && band === 100 && k.ext && !k.shows && k.cols.length !== 10) { for (const r of k.rows) for (const c of k.cols) { const n = r * 10 + c + 1; if (inWin(n)) barred.add(idxOf(n)); } continue; }
                // (a SHOWN window - the worked Model - prints every square, its traced answers too: none is left empty here)
                if (k.shows) { for (const r of k.rows) for (const c of k.cols) { const n = r * 10 + c + 1; if (inWin(n)) barred.add(idxOf(n)); } continue; }
                k.gaps.filter(inWin).forEach((n) => forced.add(idxOf(n)));
                for (const r of k.rows) for (const c of k.cols) { const n = r * 10 + c + 1; if (inWin(n) && !k.gaps.includes(n)) barred.add(idxOf(n)); }
            }
            // (chart blanks r7: a pinned band-100 teaching window leaves empty only its OWN squares - none another pinned window
            // holds, dealt before or after it - so a later window never re-asks it and an earlier one never prints its answer)
            if (_lay100 && _lay100.some(([a, b]) => a === rows[0] && b === cols[0])) {
                for (const [a, b] of _lay100) if (a !== rows[0] || b !== cols[0]) for (let r = a; r < a + 3; r++) for (let c = b; c < b + 5; c++) { const n = r * 10 + c + 1; if (inWin(n)) barred.add(idxOf(n)); }
            }
            // (a band-120 lesson packet - chart-giveaway.js chartEdge: only the columns either side of the shown example's are left empty)
            if (_to120 && R === 3 && C === 5 && chartEdge() && kept.some((k) => k.shows && k.rows.some((x) => rows.includes(x)))) {
                const sc = kept.filter((k) => k.shows).flatMap((k) => k.cols);
                const ok = new Set([Math.min(...sc) - 1, Math.max(...sc) + 1]);
                for (let i = 0; i < N; i++) if (!ok.has(cols[i % C])) barred.add(i);
                // (critic blanks r2: R2-2 - the blank column is never the window's first, where only a right neighbour is
                // printed; R2-1 - while tries remain, a pupil window prints no crossing square (100 / 110, 101 / 111) the example
                // does not show, so the practice page's rows grid can leave one empty)
                if (ok.has(cols[0])) continue;
                const shownN = (n) => kept.some((k) => k.shows && k.rows.includes(Math.floor((n - 1) / 10)) && k.cols.includes((n - 1) % 10));
                const freeX = [[100, 110], [101, 111]].filter((g) => !g.some(shownN));
                if (w < 16 && freeX.flat().some((n) => inWin(n) && !ok.has((n - 1) % 10))) continue;
            }
            // (a lesson's Mixed page: no number an earlier page asked is asked again, and none twice on the page)
            if (_lp === 'mixed' && chartAsked()) { if (forced.size) continue; for (let i = 0; i < N; i++) if (chartAsked().has(atW(i))) barred.add(i); }
            // Band 120's windows all lie on rows 91-120 (six of them, side by side), so a sheet's gaps repeat every five columns: a
            // later window blanks exactly the squares of the first kept window's pattern (row, column mod 5) - every window then
            // holds the same count, spread the same way, and no window prints another's gap.
            const _per5 = _sameRows;
            const resKey = (n) => `${Math.floor((n - 1) / 10)}:${((n - 1) % 10) % 5}`;
            // (not beside a SHOWN window: it prints every square of its five columns, so the gaps keep to the other columns)
            if (_per5 && kept.some((k) => !k.shows) && !kept.some((k) => k.shows)) {
                const k0 = kept.find((k) => !k.shows);
                const P = new Set(k0 ? k0.gaps.map(resKey) : []);
                forced.clear();
                for (let i = 0; i < N; i++) if (P.has(resKey(atW(i)))) forced.add(i);
            }
            if ([...forced].some((i) => barred.has(i)) || forced.size > want) continue;
            // (a rows-of-ten row that cannot hold its share - no such spread exists - needs no 60 deals to find out)
            if (_lessonRows) {
                const cap = Array.from({ length: R }, (_, r) => { let n = 0, last = -2; for (let c = 0; c < C; c++) if (!barred.has(r * C + c) && c - last > 1) { n++; last = c; } return n; }).filter((n) => n > 0);
                const lo = Math.floor(want / (cap.length || R));
                if (cap.some((n) => n < lo) || cap.reduce((t, n) => t + Math.min(n, lo + 1), 0) < want) continue;
            }
            // spread across the rows: each row holds floor(want / R) or one more, the extra rows dealt
            for (let t = 0, T = kept.length ? 60 : 300; t < T && !pickIdx.length; t++) {
                // (critic blanks r6 H2: a rows-of-ten grid spreads its gaps over the rows that still have a free square - a row the
                // teaching sheet printed whole holds none)
                const liveR = Array.from({ length: R }, (_, r) => r).filter((r) => !_lessonRows || Array.from({ length: C }, (_, c) => r * C + c).some((i) => !barred.has(i)));
                const LR = liveR.length || R;
                const extra = shuffle(liveR.slice()).slice(0, want % LR);
                const quota = Array.from({ length: R }, (_, r) => (liveR.includes(r) ? Math.floor(want / LR) + (extra.includes(r) ? 1 : 0) : 0));
                const set = new Set(forced);
                let ok = true;
                for (let r = 0; r < R && ok; r++) {
                    const have = [...set].filter((i) => Math.floor(i / C) === r).length;
                    if (have > quota[r]) { ok = false; break; }
                    for (const c of shuffle(Array.from({ length: C }, (_, k) => k))) {
                        if ([...set].filter((i) => Math.floor(i / C) === r).length >= quota[r]) break;
                        const i = r * C + c;
                        if (set.has(i) || barred.has(i) || (c > 0 && set.has(i - 1)) || (c < C - 1 && set.has(i + 1))) continue;
                        set.add(i);
                    }
                    if ([...set].filter((i) => Math.floor(i / C) === r).length !== quota[r]) ok = false;
                }
                if (!ok) continue;
                const cand = [...set];
                if (cand.some((i) => i % C < C - 1 && set.has(i + 1))) continue;
                if (!cand.every((i) => neighbours(i).some((j) => !set.has(j)))) continue;
                // (band 120: no row blank in both its first and last column - repeated five columns on, they would sit side by side)
                if (_per5 && Array.from({ length: R }, (_, r) => r).some((r) => set.has(r * C) && set.has(r * C + C - 1))) continue;
                // (the first try beside a shown Model keeps its gaps within three columns of the Model, so a second try that
                // overlaps the Model's columns can still hold them - critic blanks B4: band 120 Guided dealt one try)
                const shown = kept.filter((k) => k.shows);
                if (shown.length && shown.length === kept.length && t < 40 && w < 16 && !cand.every((i) => shown.some((k) => Math.min(...k.cols.map((c) => Math.abs(c - cols[i % C]))) <= 3))) continue;
                if (_cross && t < (kept.length ? 40 : 200) && w < 12 && !cand.some((i) => [100, 101, 110, 111].includes(atW(i)))) continue;
                // (critic blanks r2 R2-2, STEP-COVER: every gap of a band-120 lesson window is solved by a printed Step from a
                // printed neighbour - left +1, up +10, top row: down -10; the Steps band names no "look right")
                if ((chartLesson() || (_to120 && chartEdge())) && !cand.every((i) => (i % C > 0 && !set.has(i - 1)) || (i >= C && !set.has(i - C)) || (i < C && i + C < N && !set.has(i + C)))) continue;
                // (the rows grid: the crossing squares in play when the packet leaves one free - R2-1 CROSSING-IN-PLAY)
                if (_lessonRows && _to120 && t < 50 && !cand.some((i) => [100, 101, 110, 111].includes(atW(i)))) continue;
                // (critic blanks r6 H3, COL-RUN: at most one column of a rows-of-ten grid blank all the way down)
                if (_short) {
                    // (no two gaps of a rows-of-ten grid stand one over the other while tries remain)
                    if (t < 45 && cand.some((i) => set.has(i + C))) continue;
                    // (the chart to 20 leaves printed the squares its page's twelve sentences start from and land on, no answer twice)
                    if (band === 20 && t < 250) {
                        const g = new Set(cand.map(atW));
                        if (!sentencePlan({ top: 20, gaps: g, count: 12, rnd: () => 0.5 }).every((x) => x && !g.has(x.dir === 'more' ? x.n + x.step : x.n - x.step))) continue;
                    }
                }
                if (_lessonRows && Array.from({ length: C }, (_, c) => c).filter((c) => Array.from({ length: R }, (_, r) => r).every((r) => set.has(r * C + c))).length > 1) continue;
                // (chart blanks r8, critic r7 H4: edge-column gaps at most half the grid's and two a column; no column blank in more
                // than 4 of the page's rows; no two grids of the page with 4 gap places alike)
                if (_caps100) {
                    const gN = cand.map(atW);
                    const c10 = gN.filter((n) => n % 10 === 0).length, c1 = gN.filter((n) => n % 10 === 1).length;
                    if ((c10 + c1) * 2 > gN.length || c10 > 2 || c1 > 2) continue;
                    const prev = kept.filter((k) => !k.ext && !k.shows && k.cols.length === 10 && k.rows.length === 3);
                    if (prev.length) {
                        const inCol = (ns, c) => ns.filter((n) => (n - 1) % 10 === c).length;
                        if (Array.from({ length: 10 }, (_, c) => c).some((c) => prev.reduce((t, k) => t + inCol(k.gaps, c), 0) + inCol(gN, c) > 4)) continue;
                        const skel = (rs, ns) => new Set(ns.map((n) => `${Math.floor((n - 1) / 10) - Math.min(...rs)}:${(n - 1) % 10}`));
                        const me = skel(rows, gN);
                        // (critic blanks r8 F1: compared under a row shift of -2..+2 too - 37 39 48 50 60 and 80 87 89 98 100 are twins
                        // one row apart)
                        const shiftSh = (o) => Math.max(...[-2, -1, 0, 1, 2].map((d) => [...me].filter((x) => { const [r, c] = x.split(':'); return o.has(`${Number(r) + d}:${c}`); }).length));
                        if (prev.some((k) => shiftSh(skel(k.rows, k.gaps)) >= 4)) continue;
                    }
                }
                // (critic blanks r4 F1 / F2: in a lesson packet no pupil window repeats a kept one's answer set, nor shares 60 % of
                // the larger one's squares with the same gaps there - NEAR-TWIN, SHEET-ANSWER-SET)
                if (chartLesson() === true) {
                    const gs = cand.map(atW).sort((a, b) => a - b);
                    const mine = new Set(); for (const r of rows) for (const c of cols) mine.add(r * 10 + c + 1);
                    if (kept.some((k) => {
                        if (k.shows) return false;
                        if (k.gaps.slice().sort((a, b) => a - b).join() === gs.join()) return true;
                        const ks = []; for (const r of k.rows) for (const c of k.cols) ks.push(r * 10 + c + 1);
                        const sh = ks.filter((n) => mine.has(n));
                        return sh.length * 10 >= Math.max(ks.length, mine.size) * 6 && sh.some((n) => gs.includes(n));
                    })) continue;
                }
                // (LESSON-BANDS: a short chart's lesson page. Windows that share their rows repeat the first one's pattern five columns
                // on, so it holds at most one gap a column: each window then has answers of its own, and no first column is blank
                // twice running. Elsewhere no window repeats another's answers, and few are shared while tries remain.)
                if (chartLesson() === 'page') {
                    if (_per5 && cand.some((i) => cand.some((j) => j !== i && j % C === i % C))) continue;
                    const gs = cand.map(atW).sort((a, b) => a - b).join();
                    if (kept.some((k) => k.gaps.slice().sort((a, b) => a - b).join() === gs)) continue;
                    if (!_per5 && w < 16 && forced.size > 1) continue;
                }
                pickIdx = cand;
            }
        }
            if (!_lessonRows || pickIdx.length) break;
        }
        }
        // (no run fitted the sheet: the first one drawn - the dealer passes it over, it prints another window's gap)
        if (!pickIdx.length && runLast) { rows = runLast.rows; cols = runLast.cols; at = runLast.at; pickIdx = runLast.idx; }
        // (critic blanks r6 H2: no band leaves the floor of 5 fresh blanks - fail loudly, never print a grid with fewer)
        if (!pickIdx.length && _lessonRows && band === 100) { const m = `hundreds chart lesson: rows-of-ten grid ${rows ? rows[0] * 10 + 1 : '?'}-${rows ? rows[2] * 10 + 10 : '?'} cannot hold 5 fresh blanks (critic blanks r6 H2)`; throw new Error(m); }
        if (!pickIdx.length && kept.length && chartLesson() === 'page' && _grid === 'window' && C === 5) throw new Error('hundreds chart lesson: no window left on this chart');
        // Fallback (never expected): alternate squares of each row honour every rule, up to the cap.
        if (!pickIdx.length) pickIdx = Array.from({ length: N }, (_, i) => i).filter(i => (i % C) % 2 === 0 && i % C < C - 1).sort((x, y) => (x % C) - (y % C) || x - y).slice(0, Math.max(1, want));
        const blanks = pickIdx.sort((x, y) => x - y).map(at);
        const top = (rowHi + 1) * 10;
        q.chartWindow = { rows, cols };
        if (_short && _lp === 'model') q.chartMoves = _short.kind || true;   // (sheet/providers/k2.js chartSteps: one Step a square)
        if (_short && _short.kind) q.chartKind = _short.kind;   // (its one Step: providers/k2.js hcShort)
        q.chartData = { target: blanks[0], targets: blanks.slice() };
        q.text = blanks.length === 1 ? 'What number goes in the empty box?' : 'Write the missing numbers in the empty boxes.';
        q.printText = 'Write the missing numbers.';
        q.keyParts = blanks.map(String);
        q.ans = blanks.length === 1 ? blanks[0] : blanks.join(', ');
        if (blanks.length > 1) q.acceptedAnswers = [blanks.join(','), blanks.join(', '), blanks.join(' ')];
        q.answerType = blanks.length === 1 ? "number" : "text";
        q.options = [];
        q.selfAnswering = true;
        q.hint = R > 1 ? `Across a row the number goes up by 1. Down a column it goes up by 10.`
            : `Along the row the number goes up by 1.`;
        // The chart's real error: moving ten (down a column) where the gap is one along the row.
        const wrongFirst = blanks[0] + 10 <= top ? blanks[0] + 10 : blanks[0] - 10;
        q.distractorTags = { [[wrongFirst, ...blanks.slice(1)].join(', ')]: 'moved ten instead of one along the row' };
        // chart_120 (card chartwindow M-C1 'writes-ten-ten', lead ruling 2026-11-13): the screen practice card names the
        // error of writing 100-120 as it is said (110 -> 1010) when the pupil types it; it is never drawn in a chart square
        if (_to120) {
            const tt = blanks.findIndex((n) => n >= 101 && n <= 110);   // (101-110 only: lead ruling 2026-11-13, critic r1 F8)
            if (tt >= 0) {
                const n = blanks[tt], w = `10${String(n - 100).padStart(2, '0')}`;
                q.distractorTags[blanks.map((x, i) => (i === tt ? w : x)).join(', ')] = `wrote ${n} as it is said (${w}): ${n} has three digits, 1 hundred, ${Math.floor((n - 100) / 10)} ten${Math.floor((n - 100) / 10) === 1 ? '' : 's'} and ${n % 10} one${n % 10 === 1 ? '' : 's'}`;
            }
        }
        // GUIDED-MODEL-ECHO (lf-roles critic r8b D5): two windows over the same squares are the SAME problem, whatever their
        // gaps - the Model's 96-120 window with 100 traced came back as a try with 100 blank, and the pupil copied it. The
        // dealer's duplicate key is the window, so no page deals one window twice while another is left (6 at band 120).
        q.dupKey = `chartwindow:${rows[0]}-${rows[rows.length - 1]}:${cols[0]}-${cols[cols.length - 1]}`;
        _kSetCell(q, 'chartwindow', { rows, cols, blanks });
        q.skillLabel = big ? "Number Chart Fill" : _to120 ? "120-Chart Fill" : "100-Chart Fill";
        q.printFormat = "hundreds-chart-fill";
        return;
    }

    // ========================================
    // TEN-FRAME BUILD (Grade K) — drag counters into a 5x2 frame. The print handler draws the
    // empty frame and writes its own "Draw N dots" prompt, so the cell is honest on paper too.
    // ========================================
    else if (mappedSkill === "ten_frame_build") {
        // P10 (critic, regrade 2026-09-25): the kit's `tenframe` cell — the target printed big
        // beside a 55 x 22 mm frame of 11 mm cells (the RP-10 "pupil draws counters" size), and
        // the cell is sized to that frame, never a frame at the top of a half-empty cell.
        const target = 1 + _kDealShuffled(Number(_kOpt('band')) === 5 ? 5 : 10);  // 1..10 (P11: or 1..5), shuffled
        q.text = `Build ${target} on the ten frame.`;
        q.printText = `Draw counters to show the number.`;
        q.target = target;
        q.ans = target;
        q.maxDots = 10;
        q.answerType = "ten-frame-build";
        q.hint = `Put one counter in each box until you have ${target}.`;
        q.skillLabel = "Ten Frame Build";
        q.printFormat = "ten-frame-build";
        q.options = [];
        q.distractorTags = target === 10 ? { 9: 'stopped one counter short' } : { [target + 1]: 'drew one counter too many' };
        _kSetCell(q, 'tenframe', { target, frames: 1 });
        return;
    }

    // ========================================
    // TEN-FRAME BUILD TEEN (Grade K/1) — a TEEN number is 11 to 19. The old code dealt 11-20,
    // so "Build a Teen Number" printed 20, which is not one (owner: fix the content or fix the
    // name; the id and the label both say teen, so the content moves).
    // ========================================
    else if (mappedSkill === "ten_frame_build_teen") {
        // P12: `band` 15 keeps the target to 11-15 (one row of the second frame).
        const target = 11 + (Number(_kOpt('band')) === 15 ? _kDealShuffled(5) : _kDealShuffled(9));  // 11..19, shuffled
        q.text = `Build ${target} on the ten frames.`;
        q.printText = `Draw ${target} counters in the ten frames.`;
        q.target = target;
        q.ans = target;
        q.maxDots = 20;
        q.answerType = "ten-frame-build";
        q.hint = `Fill the first frame to 10, then put ${target - 10} in the second frame.`;
        q.skillLabel = "Teen Ten Frame";
        q.printFormat = "ten-frame-build";
        q.visual = "";
        q.options = [];
        return;
    }

    // ========================================
    // BASE-10 BUILD (Grade 1) — model 11..99 with rods and units, no regrouping.
    // ========================================
    else if (mappedSkill === "base10_build") {
        // P10 (critic, regrade 2026-09-25): the kit's `base10` cell — the number, then a Tens |
        // Ones mat whose zones hold nine sticks and nine dots with room to spare (H12). The tens
        // digit (1-9) and the ones digit (0-9) are dealt through two shuffled permutations, so a
        // page spans the decades — teens, a zero in the ones (40), a nine in the ones (69) —
        // instead of clustering in one decade.
        // P11: "Numbers to" 20 / 50 / 99 (99 is the default: 11 to 99).
        const _bTop = Number(_kOpt('band')) || 99;
        const tens = 1 + _kDealShuffled(_bTop >= 99 ? 9 : Math.max(1, Math.floor(_bTop / 10) - 1));
        let ones = _kDealShuffled(10);
        if (tens === 1 && ones === 0) ones = rng(1, 9);   // 10 is not "11-99"
        const target = tens * 10 + ones;
        q.text = `Build ${target} with base-10 blocks.`;
        q.printText = `Draw the number with tens and ones.`;
        q.target = target;
        q.ans = target;
        q.maxPlace = 10;
        q.allowRegroup = false;
        q.places = [10, 1];
        q.answerType = "base10-build";
        q.hint = `${target} is ${tens} ten${tens === 1 ? '' : 's'} and ${ones} one${ones === 1 ? '' : 's'}.`;
        q.skillLabel = "Base-10 Build";
        q.printFormat = "base10-build";
        q.options = [];
        // The base-10 error: tens and ones swapped (57 drawn as 75); with a zero or a double digit
        // that cannot be seen, so the other real one: the wrong number of tens.
        const swapped = ones * 10 + tens;
        q.distractorTags = ones > 0 && ones !== tens && swapped >= 11
            ? { [swapped]: 'swapped the tens and the ones' }
            : { [target + (tens < 9 ? 10 : -10)]: 'drew the wrong number of tens' };
        _kSetCell(q, 'base10', { target, places: [10, 1], counts: { 10: tens, 1: ones } });
        return;
    }

    // ========================================
    // BASE-10 REGROUP (Grade 2) — build, then trade one ten for ten ones and check the total has
    // not moved. The instruction no longer names an on-screen button: paper has no button, and
    // twenty words is not a cell (BD-10). The button name stays in the hint, where it belongs.
    // ========================================
    else if (mappedSkill === "base10_regroup") {
        const target = rng(20, Number(_kOpt('band')) || 99);     // P11: "Numbers to" 50 / 99
        const tens = Math.floor(target / 10);
        const ones = target % 10;
        q.text = `Build ${target}. Trade 1 ten for 10 ones.`;
        q.printText = `Draw ${target}. Then trade 1 ten for 10 ones.`;
        q.target = target;
        q.ans = target;
        q.maxPlace = 10;
        q.allowRegroup = true;
        q.places = [10, 1];
        q.answerType = "base10-build";
        q.hint = `Build ${target} (${tens} tens and ${ones} ones), then press "Decompose 1 ten". `
            + `You now have ${tens - 1} tens and ${ones + 10} ones — still ${target}.`;
        q.skillLabel = "Base-10 Regroup";
        q.printFormat = "base10-build";
        q.visual = "";
        q.options = [];
        return;
    }

    // ========================================
    // BASE-10 BUILD HUNDREDS (Grade 2) — model 100..999 with flats, rods and units.
    // ========================================
    else if (mappedSkill === "base10_build_hundreds") {
        const target = rng(100, Number(_kOpt('band')) || 999);   // P11: "Numbers to" 500 / 999
        const hundreds = Math.floor(target / 100);
        const tens = Math.floor((target % 100) / 10);
        const ones = target % 10;
        q.text = `Build ${target} with flats, rods and units.`;
        q.printText = `Draw ${target} with flats, rods and units.`;
        q.target = target;
        q.ans = target;
        q.maxPlace = 100;
        q.allowRegroup = true;
        q.places = [100, 10, 1];
        q.answerType = "base10-build";
        q.hint = `${target} is ${hundreds} hundred${hundreds === 1 ? '' : 's'}, `
            + `${tens} ten${tens === 1 ? '' : 's'} and ${ones} one${ones === 1 ? '' : 's'}.`;
        q.skillLabel = "Base-10 Hundreds";
        q.printFormat = "base10-build";
        q.visual = "";
        q.options = [];
        return;
    }

    // ========================================
    // ADD 5 PICTURES (Grade K) — sums to 5, drawn as two groups of objects.
    //
    // These two live in the addition / subtraction categories rather than in this family, but
    // they are generated here. No emoji (owner): they render in colour and vary by platform.
    //
    // O6 AP1 round 2: drawn by the kit's `counters` cell (kind 'join'), the twin of sub_5_pictures:
    // the two groups joined by +, and `n + m = [ ]` under them, the box the item's one answer place
    // on paper, in the key and on screen. The old cell printed font glyphs on a ruled line and
    // asked for the answer on screen as a choice of three buttons — a production item turned into
    // multiple choice on screen only (P-29); the pupil now writes the number everywhere.
    // "Objects": plain shapes (the default: the glyph the old cell dealt, as an outline shape),
    // pictures, a five frame (the first group solid, the second hollow), or two dice.
    // ========================================
    else if (mappedSkill === "add_5_pictures") {
        const counterSet = ["●", "■", "▲", "★", "◆"];
        const counter = pick(counterSet);
        let n, m;
        do { n = randInt(1, 3); m = randInt(1, 3); } while (n + m > 5);
        const total = n + m;
        // The old choice row's draws are still made (and dropped), so a page deals the same sums
        // in the same order as before the migration.
        const optsSet = new Set([total]);
        while (optsSet.size < 3) {
            const cand = total + (Math.random() < 0.5 ? -1 : 1) * randInt(1, 2);
            if (cand >= 0 && cand <= 5) optsSet.add(cand);
        }
        shuffle([...optsSet]);

        q.text = `How many in all? ${n} + ${m} = ?`;
        q.printText = 'Count them all. Write how many.';
        q.ans = total;
        q.answerType = "number";
        q.options = [];
        q.selfAnswering = true;     // the sentence's box is the one slot (SL-7)
        q.hint = `Count the first group, then keep counting into the second. ${n} + ${m} = ${total}.`;
        // The real joining errors: counting one group only, or counting one object twice.
        q.distractorTags = n !== m ? { [Math.max(n, m)]: 'counted only one group' } : { [total + 1]: 'counted one object twice' };
        const _a5Obj = _kOpt('objects');
        const _a5Idx = counterSet.indexOf(counter);
        const shape = _a5Obj === 'pictures' ? K2_PICTURE_KINDS[_a5Idx % K2_PICTURE_KINDS.length]
            : ['circle', 'square', 'triangle', 'star', 'diamond'][_a5Idx];
        const _a5Payload = { kind: 'join', n, m, shape, ans: total };
        if (_a5Obj === 'frame' || _a5Obj === 'dice') _a5Payload.objects = _a5Obj;
        _kSetCell(q, 'counters', _a5Payload);
        q.skillLabel = "Add ≤5 Pics";
        // The card's size class; no q.pictureData, so the legacy print path draws the kit twin too.
        q.printFormat = "add-5-pictures";
        // P11 Pictures off: the same sum as a number sentence (the kit's equation cell).
        if (_kOpt('pictures') === false) {
            q.picturesOff = true;
            q.printText = 'Write the answer.';
            _kSetCell(q, 'equation', { a: n, b: m, op: '+', result: total, unknown: 'result', digits: 1 });
            q.visual = '';
            q.printFormat = 'add-facts-horizontal';
        }
        return;
    }

    // ========================================
    // SUB 5 PICTURES (Grade K) — take away from a group of at most 5, the taken ones crossed out.
    // ========================================
    else if (mappedSkill === "sub_5_pictures") {
        // The kit's `counters` cell, take-away form: outline objects 10 mm across in one row, the
        // taken ones crossed out with a bold X, and `n − m = [ ]` under them (the box is the one
        // answer place). The answer 0-4 is dealt through a shuffled permutation, which also deals
        // the two edge facts a within-5 page otherwise never shows: take away none (m = 0) and
        // take away all (the answer 0).
        // O6 AP1 "Objects": plain shapes (the default), pictures, or counters in a five frame. The
        // pictures are dealt off the same four-way deal as the shapes, so the numbers that follow
        // are the same items whichever kind is drawn.
        const _sbObj = _kOpt('objects');
        const shape = (_sbObj === 'pictures' ? K2_PICTURE_KINDS : K2_COUNT_SHAPES)[_kDeal(K2_COUNT_SHAPES.length)];
        // R3 (critic round 3): "take away 0" came up on a fifth of the items (three of six on a
        // worksheet). Now each edge fact is ONE slot in ten - take away all (answer 0) and take
        // away none (m = 0) - and every other item takes at least one away and leaves 1 to 4.
        const _sv = _kDealShuffled(10);
        let remain, n;
        if (_sv === 0) { remain = 0; n = rng(2, 5); }
        else if (_sv === 1) { n = 5; remain = 5; }        // take none from 5: the one answer 5, so no answer tops 1 in 5
        else { remain = 1 + ((_sv - 2) % 4); n = rng(remain + 1, 5); }
        const m = n - remain;
        q.text = `Start with ${n}, take away ${m}. How many are left?`;
        q.printText = 'Write how many are left.';
        q.ans = remain;
        q.a = n; q.b = m; q.op = '−';
        q.answerType = "number";
        q.options = [];
        q.selfAnswering = true;     // the equation's box is the one slot (SL-7)
        q.hint = `Count only the ones that are NOT crossed out. ${n} − ${m} = ${remain}.`;
        q.distractorTags = m > 0 && m !== remain ? { [m]: 'counted the ones crossed out' }
            : m === 0 ? { [n - 1]: 'took one away when none were taken' } : { [n]: 'did not take any away' };
        const _sbPayload = { kind: 'takeaway', n, m, shape, ans: remain };
        if (_sbObj === 'frame') _sbPayload.objects = 'frame';
        _kSetCell(q, 'counters', _sbPayload);
        q.skillLabel = "Sub ≤5 Pics";
        q.printFormat = "sub-5-pictures";
        q.pictureData = { shape, n, m, remain };
        // P11 Pictures off: the same take-away as a number sentence (the kit's equation cell).
        if (_kOpt('pictures') === false) {
            q.picturesOff = true;
            q.printText = 'Write the answer.';
            _kSetCell(q, 'equation', { a: n, b: m, op: '-', result: remain, unknown: 'result', digits: 1 });
            q.visual = '';
            q.printFormat = 'sub-facts-horizontal';
        }
        return;
    }

    // ========================================
    // NUMBER SEQUENCE FILL (counting, K-2) — a five-tile number track with missing numbers.
    //
    // P10 (critic, regrade 2026-09-25): generated here now (it was a 'patterns' override into
    // gen-algebraic.js) and drawn by the kit's `seqstrip` cell. What changed:
    //   * the STEP and the START vary item by item — count by 1, 2, 5 and 10 (and 100 above Max
    //     Number 100), from on and off the decade, one track in four counting BACK — instead of a
    //     page of count-by-10 strips from the same start;
    //   * no caption: "10s: 3-93" and "Numbers 71-80" named the ends of the strip, which gave the
    //     first and last blanks away. The step is read off two printed neighbours, which every
    //     track keeps;
    //   * the missing numbers are boxes IN the track (14 x 15 mm at L, RUBRIC H9), and each is
    //     one screen input (data-mq-cell) — so the quiz, which drew no strip at all, draws it.
    // ========================================
    else if (mappedSkill === "number_seq_fill") {
        const range = Number(state.range) || 100;
        const cap = Math.max(10, Math.min(range, 999));
        const steps = cap < 20 ? [1] : cap <= 20 ? [1, 2] : cap <= 100 ? [1, 2, 5, 10] : [2, 5, 10, 100];
        const LEN = 5;
        // P11: "Count by" fixes the step and "Direction" the way the track runs; the defaults deal both.
        const _sfStep = Number(_kOpt('step'));
        const step = [1, 2, 5, 10].includes(_sfStep) ? _sfStep : steps[_kDeal(steps.length)];
        const _sfDir = _kOpt('dir');
        const down = _sfDir === 'forward' ? false : _sfDir === 'back' ? true : _kDeal(4) === 3;
        const span = step * (LEN - 1);
        const lo = step >= 10 ? 1 : (step === 1 ? 0 : 1);
        let start;
        if (step >= 5 && _kDeal(2) === 0) {
            // on the decade / on the step (5, 10, 15 ... or 20, 30, 40 ...)
            start = step * rng(1, Math.max(1, Math.floor((cap - span) / step)));
        } else {
            start = rng(lo, Math.max(lo, cap - span));
        }
        if (start + span > cap) start = Math.max(lo, cap - span);
        let values = Array.from({ length: LEN }, (_, i) => start + i * step);
        if (down) values = values.reverse();

        // Blanks: one or two; never both ends, never three in a row, and always two printed
        // neighbours side by side somewhere, so the step can be read.
        const want = [1, 2, 2, 1, 2][_kDeal(5)];
        let blanks = [];
        for (let t = 0; t < 80; t++) {
            const cand = shuffle(Array.from({ length: LEN }, (_, i) => i)).slice(0, want).sort((x, y) => x - y);
            const set = new Set(cand);
            if (set.has(0) && set.has(LEN - 1)) continue;
            let run = 0, bad = false;
            for (let i = 0; i < LEN; i++) { run = set.has(i) ? run + 1 : 0; if (run >= 3) bad = true; }
            if (bad) continue;
            let pair = false;
            for (let i = 0; i < LEN - 1; i++) if (!set.has(i) && !set.has(i + 1)) pair = true;
            if (!pair) continue;
            blanks = cand;
            break;
        }
        if (!blanks.length) blanks = [rng(2, LEN - 2)];
        const parts = blanks.map(i => values[i]);

        // P11 (critic round 2): the instruction follows the blank count (one number / numbers), and the
        // track is handed to the sheet provider as `gridFill` so its skip-count line can name the step.
        const _one = parts.length === 1;
        q.text = _one ? 'Write the missing number in the number track.' : 'Write the missing numbers in the number track.';
        q.printText = _one ? 'Write the missing number.' : 'Write the missing numbers.';
        q.blankCount = parts.length;
        q.gridFill = { cells: values.map((v, i) => ({ row: 0, col: i, value: v, blank: blanks.includes(i) })) };
        q.hint = `Look at two numbers side by side. Each number is ${step} ${down ? 'less' : 'more'} than the one before it.`;
        q.skillLabel = 'Number Sequence';
        q.keyParts = parts.map(String);
        q.ans = parts.length === 1 ? parts[0] : parts.join(', ');
        if (parts.length > 1) q.acceptedAnswers = [parts.join(','), parts.join(', '), parts.join(' ')];
        q.answerType = parts.length === 1 ? 'number' : 'text';
        q.options = [];
        q.selfAnswering = true;
        q.seqData = { step, down, values: values.slice(), blanks: blanks.slice() };
        // The track's real error: counting on by ONE where the step is bigger (or by two by ones).
        const prev = (i) => (i > 0 ? values[i - 1] : values[i + 1]);
        const wrongFirst = step === 1 ? prev(blanks[0]) + (down ? -2 : 2) : prev(blanks[0]) + (down ? -1 : 1);
        q.distractorTags = { [[wrongFirst, ...parts.slice(1)].join(', ')]: 'counted on by one, not by the step' };
        // The tile shape (owner, 2026-09-25): circles and hexagons for the younger years by default.
        const _sfShape = _kOpt('shape');
        _kSetCell(q, 'seqstrip', { values, blanks, ...(_sfShape && _sfShape !== 'box' ? { shape: _sfShape } : {}) });
        q.printFormat = 'seq-strip';
        return;
    }

    // ========================================
    // SHARE INTO GROUPS (division family, a picture skill) — ring groups of d, count the groups.
    //
    // P10 (critic, regrade 2026-09-25): generated here now (the dispatcher routes it) and drawn by
    // the kit's `counters` cell. The counters were 5 mm dots packed in 5 + 5 rows with 2 mm gaps,
    // so a ring of 6 or 4 across the frame split could not be drawn (H12). Now: solid 5 mm
    // counters in a LOOSE array, 6 mm apart, in rows that are NOT a group long (so the pupil
    // rings, not reads rows), and `[ ] groups of d` under them — the one answer place. The group
    // size is 3 to 8 and the number of groups is dealt over 2-8.
    // ========================================
    else if (mappedSkill === "share_into_groups") {
        // P12: `band` "Counters to" 12 keeps the picture to 12 counters and 2-4 groups; the
        // default, 24, is the old draw.
        const _sgCap = Number(_kOpt('band')) === 12 ? 12 : 24;
        const groups = _sgCap === 12 ? 2 + _kDealShuffled(3) : 2 + _kDealShuffled(7);   // 2..4 | 2..8
        // At most 24 counters: four rows of a 6- or 7-wide array, so six cells fit a page.
        const sizes = [3, 4, 5, 6, 7, 8].filter(s => s * groups >= 8 && s * groups <= _sgCap);
        const size = sizes.length ? sizes[rng(0, sizes.length - 1)] : 3;
        const total = size * groups;
        q.text = `There are ${total} counters. Make groups of ${size}. How many groups are there?`;
        // "Ring" is not a library verb: paper circles.
        q.printText = 'Circle the groups. Write how many groups.';
        q.ans = groups;
        q.a = total; q.b = size; q.op = '÷';
        q.answerType = 'number';
        q.options = [];
        q.selfAnswering = true;
        q.skillLabel = 'Make Equal Groups to Divide';
        q.hint = `Circle ${size} counters, then ${size} more, until they are all used. Count the circles.`;
        q.distractorTags = size !== groups ? { [size]: 'wrote the size of a group, not how many groups' } : { [groups + 1]: 'counted one group twice' };
        _kSetCell(q, 'counters', { kind: 'share', n: total, size, ans: groups });
        q.printFormat = 'share-into-groups';
        return;
    }

    // ========================================
    // ADD WORD PROBLEMS WITHIN 10 (Grade K) — the K picture word problem (SF-52).
    //
    // P10 (critic, regrade 2026-09-25): generated here now (the dispatcher routes it) and drawn by
    // the kit's `wordpic` cell: a short story, the two groups it names as 10 mm line-art objects
    // (no rounded pills, no count caption), an empty work box, and ONE number box with the label
    // word after it. The dealing no longer leans on 1 + 1 / 2 + 1: the total is dealt over 4-10
    // through a shuffled permutation and both parts are at least 2; the stories are three
    // frames (add to, put together, "I have") dealt round-robin, and every count is at least 2, so
    // no story can print "There are 1 ball".
    // ========================================
    else if (mappedSkill === "add_wp_10") {
        const SCENES = [
            { shape: 'ball', many: 'balls', place: 'in a box', place2: 'on the grass', arrive: 'roll in' },
            { shape: 'apple', many: 'apples', place: 'in a bag', place2: 'on a plate', arrive: 'are put in' },
            { shape: 'fish', many: 'fish', place: 'in a pond', place2: 'in a tank', arrive: 'swim in' },
            { shape: 'star', many: 'stars', place: 'on a card', place2: 'on a page', arrive: 'are added' },
        ];
        // L10 (visual-quality lane 2026-10-31): the scene and the story frame are dealt at random,
        // balanced (page-deal.js), never by the item's position.
        let scene = SCENES[dealIndex('wp10:scene', SCENES.length)];
        // P12: `band` "Total to" 5 or 7 (read off the raw options: the plain twin is generated here
        // under the base id, whose own panel does not declare it). The default, 10, is the old deal.
        const _wpBand = state.skillOptions && typeof state.skillOptions === 'object' ? Number(state.skillOptions.band) : NaN;
        const _wpMax = _wpBand === 5 || _wpBand === 7 ? _wpBand : 10;
        // The total is drawn first from the seeded rng (4.._wpMax: "within 10" bounds the total, and no
        // total takes a quarter of the page as a pair-first draw gives 10), then the first part (both
        // parts 2 or more); a pair the page already holds is drawn again (freshDeal), so a page of 20
        // never prints 2 + 2 three times. (ws-dealer-uniform: the old deal took the total from a
        // permutation shuffled once a page, so 4 = 2 + 2 came every seventh item and 10 at one fixed
        // position in seven.)
        let [a, b] = freshDeal(`wp10:${_wpMax}`, () => { const t = rng(4, _wpMax); const x = rng(2, t - 2); return [x, t - x]; },
            { sig: (p) => `${p[0]},${p[1]}`, tags: (p) => [String(p[0]), String(p[0] + p[1])], caps: [3, 3] });
        // Totals to 5 hold three pairs (2 + 2, 2 + 3, 3 + 2): on a page each group of three items deals all three, and each
        // pair meets every scene before it meets one again, so 12 stories are 12 different ones.
        if (_wpMax === 5 && Number.isFinite(state.itemIndex)) {
            const group = Math.floor(state.itemIndex / 3), round = Math.floor(group / 4);
            const pair = blockPermutation('wp10:5:pairs', 3, group)[state.itemIndex % 3];
            [a, b] = [[2, 2], [2, 3], [3, 2]][pair];
            scene = SCENES[blockPermutation(`wp10:5:scenes:${pair}`, SCENES.length, round)[group % 4]];
        }
        const sum = a + b;
        const N = scene.many;
        const FRAMES = [
            [`There are ${a} ${N} ${scene.place}.`, `${b} more ${N} ${scene.arrive}.`, `How many ${N} are there now?`],
            [`${a} ${N} are ${scene.place}.`, `${b} ${N} are ${scene.place2}.`, `How many ${N} are there in all?`],
            [`I have ${a} ${N}.`, `I get ${b} more ${N}.`, `How many ${N} do I have now?`],
        ];
        // PEDAGOGY P-21 / P-WP-1 (visual-quality critic r1 F12): a set uses ONE schema - join ("more ... now", frames 0
        // and 2, their wording dealt) or put together ("in all", frame 1) - drawn once a page from the seeded rng
        const lines = pageConstant('wp10:schema', 2) === 0 ? FRAMES[[0, 2][dealIndex('wp10:frame', 2)]] : FRAMES[1];
        q.text = lines.join(' ');
        q.printText = 'Write the total in the box.';
        q.ans = sum;
        q.a = a; q.b = b; q.op = '+';
        q.answerType = 'number';
        q.options = [];
        q.selfAnswering = true;
        q.skillLabel = 'Add Word ≤10';
        q.hint = `Count the first group: ${a}. Keep counting the next group: ${b} more. How many in all?`;
        q.distractorTags = { [a]: 'counted only the first group' };
        // P11 Pictures off: the same story with no picture row (the wordpic cell's plain variant).
        const _wpPics = _kOpt('pictures') !== false;
        if (!_wpPics) q.picturesOff = true;
        _kSetCell(q, 'wordpic', { lines, a, b, shape: scene.shape, unit: N, ans: sum, pictures: _wpPics });
        q.printFormat = 'word-add';
        return;
    }

    // Fallback
    else {
        q.text = `1 + 1 = ?`;
        q.printText = 'Write the answer.';
        q.ans = 2;
        q.answerType = "number";
        q.hint = "One and one more is two.";
        q.visual = _kCell(_kShapeGrid(2, K_SHAPES[0], { cell: 44 }).svg);
        return;
    }
}

// js/modules/sheet/layout.js
// THE LAYOUT ENGINE: one pure function that decides columns, rows, cell size and page count for
// a section, so the dialog's "Fits:" line, the preview and the printer can never disagree.
//
// Rules this file implements (WORKSHEET_DESIGN_STANDARD.md unless marked PT-, which is
// design/PAGE_TYPES.md):
//   PG-1   live width 186 mm on every paper          PG-2   body height from the live height
//   PG-10  fixed-height grid, never content-sized     PG-11  rows = min(target, floor((G-1)/hMin))
//   PG-12  1 mm safety; widths fit cellW - 0.6        PG-13  available width is an input
//   HD-12 / HD-14 / HD-20  header heights             CL-2   permitted grid shapes
//   DN-10  content never shrinks with columns         DN-12/13  explicit N honoured or clamped
//   DN-14  clamp notes go to the dialog, never the sheet
//   DN-15  Auto = the largest N up to the role's cap that fits; never 1 when 2 fit
//   DN-20  resolveSectionLayout returns {cols, clamped, reason, digitPt, trackMm, cellW, cellH,
//          rows, perPage, pages}
//   12.1   ceilings by page role (never exceeded)    12.3   capacity tables (the unit tests hold them)
//   PT-IND-1  Independent targets {1:4, 2:3, 3:3, 4:4, 5:5, 6:6}; PT-COL-6 Auto caps by role
//
// MEASURE-FREE. Every decision is taken from footprints (SKILL_CELL_CONTRACT.md 2.8). A legacy
// cell has no static height (`measure: true`, SCC-A6), so the HOST measures it once and hands
// the result in as `item.measured[cols] = {hMm, fits}`; this module never touches the DOM.
//
// Pure module (SCC-01): no `window`, no DOM, no `Math.random`, no app import.

import {
    PAPER, DEFAULT_PAPER, SIZES, DEFAULT_SIZE, LOOKS, DEFAULT_LOOK, EM_MM, STROKE,
    FACT_LADDER, factCellHMm, factDigitPt, trackMm as tokenTrackMm, blankWidth,
} from './tokens.js';
import { cellFootprint } from './registry.js';

/* ============================================================================ constants */

export const PT_MM = 25.4 / 72;
const r2 = (n) => Math.round(n * 100) / 100;
const r3 = (n) => Math.round(n * 1000) / 1000;
/** Down to the micron: a height shared out over rows, so rows x it never rounds past the grid (critic nl-r4 D1). */
const f3 = (n) => Math.floor(n * 1000 - 1e-6) / 1000;

/** PG-1: the live width is 186 mm on every paper. */
export const LIVE_W_MM = 186;

/** Section 2.1: the footer block under the body (6 mm footer + 3 mm gap). */
export const FOOTER_BLOCK_MM = 9;

/** HD-20 / PT-FRM-2: every continuation page carries a 12 mm header. */
export const CONT_HEADER_MM = 12;

/**
 * HD-8.3 as the kit's `page()` actually draws it. Row A is always drawn (14 mm with the strand
 * tab, 11 mm without), the title block is 1 + 8 mm, and the rule block is 1.2 + 0.8 + 1 mm.
 * All five parts on gives the standard's 26 mm. The two rows of HD-8.3 the kit does not draw
 * yet (the lifted title, and row A dropped when every field and the tab are off) are not
 * modelled: the engine lays out what PRINTS, never what the table would like to print.
 */
export const HEADER_PARTS_MM = Object.freeze({ rowTab: 14, rowNoTab: 11, title: 9, titleWrap: 6, rule: 3 });

/** PG-12: fixed heights on a page total no more than gridH - 1 mm; widths fit cellW - 0.6 mm. */
export const SAFETY_H_MM = 1;
export const SAFETY_W_MM = 0.6;

/** DN-15: Auto keeps column fill at or under 92% and at least 6 mm slack on stacked work. */
export const AUTO_FILL = 0.92;
export const AUTO_SLACK_MM = 6;

/**
 * DN-15 / PT-COL-6: the Auto column count and the hard cap, by page role.
 * A value keyed by size is S / M / L; one keyed by look is I Can / Daily.
 */
export const ROLE_COLUMNS = Object.freeze({
    'independent': Object.freeze({ auto: 2, cap: 6, capVisual: 4 }),
    'more-practice': Object.freeze({ auto: 2, cap: 6, capVisual: 4 }),
    'lesson': Object.freeze({ auto: Object.freeze({ S: 4, M: 3, L: 3 }), cap: 6, capVisual: 4 }),
    'computation-grid': Object.freeze({ auto: Object.freeze({ ican: 2, daily: 3 }), cap: 6, capVisual: 6 }),
    'fact-rows': Object.freeze({ auto: Object.freeze({ S: 9, M: 6, L: 5 }), cap: 10, capVisual: 10 }),
    'fact-probe': Object.freeze({ auto: 5, cap: 10, capVisual: 10 }),
    'visual-grid': Object.freeze({ auto: 5, cap: 5, capVisual: 5 }),
    'word-problems': Object.freeze({ auto: 1, cap: 1, capVisual: 1 }),
});

/**
 * 12.1: items-per-page CEILINGS for the two roles this engine composes today. A ceiling is
 * never exceeded; a smaller count is always allowed.
 *   standard   stack, short computation, medium visual            6 at every size
 *   long       long procedures (long division, multi-row multiply) 4 (PT 2.4: the 2 x 2 grid)
 *   short      one-symbol answers, on the 2 x 4 / 2 x 5 / 2 x 8 grids   16 at every size
 *   wide       wide-visual rows                                   5 / 4 / 3
 *   word       word problems, plain rows                          4 / 3 / 3
 */
export const PRACTICE_CEILING = Object.freeze({
    standard: Object.freeze({ S: 6, M: 6, L: 6 }),
    long: Object.freeze({ S: 4, M: 4, L: 4 }),
    short: Object.freeze({ S: 16, M: 16, L: 16 }),
    wide: Object.freeze({ S: 5, M: 4, L: 3 }),
    word: Object.freeze({ S: 4, M: 3, L: 3 }),
});

/**
 * The grid each footprint class asks for on an Independent / More Practice page (PT 2.4).
 * `rows` is the TARGET; PG-11 lowers it when the class's tallest cell does not fit.
 * One-symbol answers target 2 x 8 at S, 2 x 5 at M and 2 x 4 at L: the approved size-L
 * mock-up (05 Practice A) is 2 x 4, and the ceiling allows up to 16 at every size.
 */
export const PRACTICE_TARGET = Object.freeze({
    standard: Object.freeze({ cols: 2, rows: Object.freeze({ S: 3, M: 3, L: 3 }) }),
    long: Object.freeze({ cols: 2, rows: Object.freeze({ S: 2, M: 2, L: 2 }) }),
    // A one-column short cell (a number line with its equation) holds 5 to a page (owner, 2026-09-25).
    // Critic guided-r1 (L1): at S the line is drawn shorter-labelled rows, so S holds one more.
    short: Object.freeze({ cols: 2, rows: Object.freeze({ S: 8, M: 5, L: 4 }), rowsByCols: Object.freeze({ 1: Object.freeze({ S: 6, M: 5, L: 5 }) }) }),
    wide: Object.freeze({ cols: 1, rows: Object.freeze({ S: 5, M: 4, L: 3 }) }),
    word: Object.freeze({ cols: 1, rows: Object.freeze({ S: 4, M: 3, L: 3 }) }),
});

/**
 * Dense packing (`section.dense`): the most columns tried, the room a cell keeps over its
 * tallest measured content (1.2 x: the measurement already holds the pads and the open answer
 * zone, so a fifth again of breathing room is what CL-5 needs), and the per-class ceilings from 12.3's capacity tables - one-symbol
 * answers and facts up to 16 (12.1's one-symbol ceiling; 20 at S and M on a Test), stacked work
 * up to 12 (3 x 4), long procedures up to 6.
 */
export const DENSE_MAX_COLS = 4;
/**
 * LESSONS_LEARNED L1 (Size S ignored): the same cap at every size gave S the grid of L. Below L a
 * cell's content is smaller, so dense packing may try one more column at S (a column only an item
 * whose own width allows it reaches: layout.itemCap), and holds more standard problems a page.
 */
export const DENSE_MAX_COLS_AT = Object.freeze({ S: 5, M: 4, L: 4 });
/** RUBRIC H13: a cell is never stretched past this multiple of its tallest measured content. */
export const FILL_CAP = 1.8;
/**
 * THE row-stretch limit of every grid page (critic guided-r1, one spare-height rule): a measured
 * height carries ~7 mm of pads and label keep-out, so FILL_CAP x the measurement left a 20 mm
 * problem in a 50 mm cell (34% bands, H13). A row grows to at most CONTENT_FILL x its content
 * plus those pads, and never past FILL_CAP x the measurement; the rest of the page buys more rows
 * (items) where the role's count allows, else stays under the grid.
 */
export const CONTENT_FILL = 1.5;
/**
 * ROW-STRETCH CAP (lead ruling 2026-11-14, lf-placevalue vocabulary deploy item (d); lane lf-engine; stage 2 = critic
 * lf-engine-rowcap r1 F4): a row stretches only to its DRAWN height plus writing room - ONE engine rule for EVERY template.
 * Every template is capped by default with ROW_ROOM_DEFAULT_MM of writing room; ROW_ROOM_MM names a template whose room differs;
 * ROW_STRETCH_EXEMPT names, with its reason, each template whose stretched row IS its drawing (never capped). Every row is held
 * to `rowCapMm` by every composer that shares spare height into rows: the grid's fill and fill limit (resolveSectionLayout), the
 * practice spread, the lesson bands' share (roles/lesson.js), the Opener's PT-ENG-3 grow, Review, Mixed practice, and the
 * self-built rows of Guided, Scripted Model, Error Analysis and Pre-skill check. The height a cap refuses is never shrunk out of
 * content and never passed into another row: it buys more rows where the role fills (the fill COUNTS rows at the cap height,
 * ws-rowcap-fill), else stays white at the foot. ws-empty-band EB-STRETCH reads THESE literals (keep each one line of
 * 'template': value pairs).
 */
export const ROW_ROOM_DEFAULT_MM = 3;
export const ROW_ROOM_MM = Object.freeze({ 'vocab-match3': 2, 'lesson-vocab': 2, 'count-row': 3, 'long-multiplication': 10 });
export const ROW_STRETCH_EXEMPT = Object.freeze({ 'division': 'LDIV-ROOM (owner 2026-11-14): the long-division writing boxes grow into the row, up to 2x', 'word': 'a story cell: the row under the story is the working space (PT 3.7)' });
/**
 * The LAYOUT engines that size their rows by their own owner rule and are not held to the row cap (named, each with its reason).
 * ws-empty-band EB-STRETCH does not judge their cells (it reads the fact grid's class, `.ws-grid.facts`).
 */
export const ROW_STRETCH_EXEMPT_LAYOUTS = Object.freeze({ 'fact-rows': 'the fact-row engine (roles/fact-rows.js factRowsLayout): owner FULLPAGE / ROWSAME rules (facts-print-fix r4-r5) - one row height a page, every page but the last full, at most 1.3 x the fact' });
/**
 * The footprint classes whose spare row height IS the pupil's working space (PT 2.4's 93 x 114 long-division cell, PT 3.7's
 * story): a row holding one of them is never capped (as resolveSectionLayout's `capped` exempts them from the fill limit).
 */
export const WORK_SPACE_CLASSES = Object.freeze(['word', 'long']);
/**
 * The DRAWN height of a row of `items` at `cols` (mm): the tallest host measurement + 1 mm (as measuredH), or 0 when any item is
 * unmeasured. Never the skill's floor or a footprint guess (a Match 3 row asked 56 mm by its floor and drew 50).
 */
export const drawnRowMm = (items, cols) => {
    const hs = (items || []).map((i) => { const m = i && i.measured && i.measured[cols]; return m && Number(m.hMm) > 0 ? Number(m.hMm) + 1 : 0; });
    return hs.length && hs.every((h) => h > 0) ? Math.max(...hs) : 0;
};
/** The writing room a template gets (mm): its own, else the default; null when it is exempt (its row is its drawing). */
export const rowRoomMm = (template) => (Object.prototype.hasOwnProperty.call(ROW_STRETCH_EXEMPT, template) ? null
    : Object.prototype.hasOwnProperty.call(ROW_ROOM_MM, template) ? ROW_ROOM_MM[template] : ROW_ROOM_DEFAULT_MM);
const templateOf = (it) => (typeof it === 'string' ? it : (it.template || (it.q && it.q.cell && it.q.cell.template) || ''));
const workSpace = (it) => typeof it === 'object' && WORK_SPACE_CLASSES.includes(it.fclass);
/**
 * The tallest a row of `items` may be drawn (mm) when it measures `drawnMm`: drawn + the largest room its templates get (per
 * row, `rows` rows); Infinity when an item is exempt (ROW_STRETCH_EXEMPT, WORK_SPACE_CLASSES) or nothing is measured.
 */
export const rowCapMm = (drawnMm, items, rows = 1) => {
    const list = (Array.isArray(items) ? items : [items]).filter(Boolean);
    if (!(drawnMm > 0) || !list.length) return Infinity;
    if (list.some(workSpace)) return Infinity;
    const rooms = list.map((it) => rowRoomMm(templateOf(it)));
    return rooms.some((r) => r === null) ? Infinity : drawnMm + Math.max(1, rows) * Math.max(...rooms);
};
/** `noStretch` sections (div_facts' fade packet, owner 2026-11-08): a row takes its measured height and this much room. */
export const NO_STRETCH_ROOM = 1.25;
/** PT-GDP (design/PAGE_TYPES.md): a row is at most this multiple of its content where a page's shape is its count. */
export const GDP_ROW_ROOM = 1.42;
export const CELL_PAD_MM = 7;
export const fillLimit = (h) => (h > 0 ? Math.min(FILL_CAP * h, CONTENT_FILL * Math.max(1, h - CELL_PAD_MM) + CELL_PAD_MM) : h);
/** Page fill: the practice roles take more rows when less than this share of the grid is used. */
export const PAGE_FILL = 0.85;
/**
 * A cell answered IN PLACE (its footprint's `inPlace`: the sentence-layout story, the fact-family check) holds no
 * working space - the pupil writes in its boxes or rings a word - so its row is never stretched past this multiple of
 * the measured height (pads and tab keep-out included). The spare height stays under the grid (visual-quality critic
 * r1 F1: 41 mm stories in 57 mm cells, a 37 % band in every cell at S).
 */
export const IN_PLACE_FILL = 1.12;
/**
 * lf-placevalue pv debt (ws-empty-band on the pixels): every item of a section declares `tightRows` in its footprint (an in-place
 * cell whose ink is its measured height less the pads, one or two short lines). Its rows are then never stretched past
 * IN_PLACE_FILL x their measured height on ANY role - the practice spread, a Test's fill floor and fill limit, a Review's page
 * share all stop there - and the spare page height stays under the grid. `infos` are layout infos ({fp}) or planned items
 * ({footprint}).
 */
export const tightRows = (infos) => Array.isArray(infos) && infos.length > 0
    && infos.every((i) => !!i && !!((i.fp || i.footprint || {}).tightRows));

/** The ticked levels an item was dealt for (gen `pv.levelMix`: {of, key 'size|places', axes [sizes ticked, kinds ticked]}), or null. */
export const levelMixOf = (it) => (it && it.q && it.q.pv && it.q.pv.levelMix) || null;
/**
 * A page of several ticked levels: is `it` one too many of a level while the places left (`want` in all, `out` taken) are
 * only just enough for the ticks not on the page yet? Judged per option, so 4 sizes x 3 kinds need four places, not twelve.
 */
export const stallsLevels = (out, it) => {   // (nothing new on it while a tick is still missing: a page trimmed later keeps every tick)
    const lm = levelMixOf(it);
    if (!lm || !(lm.of > 1)) return false;
    const parts = String(lm.key).split('|');
    const open = (lm.axes || []).map((n, i) => {
        const seen = new Set(out.map(levelMixOf).filter(Boolean).map((m) => String(m.key).split('|')[i]));
        return n > 1 && seen.size < n ? { left: n - seen.size, isNew: !seen.has(parts[i]) } : null;
    }).filter(Boolean);
    const top = Math.max(0, ...open.map((x) => x.left));   // (the option with the most ticks still missing leads: 4 sizes fit on 4 problems)
    return open.some((x) => x.left === top && !x.isNew);
};
export const crowdsLevels = (out, it, want) => {
    const lm = levelMixOf(it);
    if (!lm || !(lm.of > 1)) return false;
    const parts = String(lm.key).split('|');
    return (lm.axes || []).some((n, i) => {
        const seen = new Set(out.map(levelMixOf).filter(Boolean).map((m) => String(m.key).split('|')[i]));
        return n > 1 && seen.has(parts[i]) && n - seen.size > 0 && n - seen.size >= want - out.length;
    });
};
/** The items with the first (the Model) kept first and then one of each tick not seen yet, so a page cut short still shows every tick. */
export const spreadLevels = (items) => {
    if (!items.length || !items.some((it) => (levelMixOf(it) || {}).of > 1)) return items;
    const ticks = (it) => { const m = levelMixOf(it); return m ? String(m.key).split('|').map((v, i) => `${i}=${v}`) : []; };
    const out = [items[0]], left = items.slice(1), seen = new Set(ticks(items[0]));
    while (left.length) {
        const has = (it, i) => !seen.has(ticks(it)[i]);
        const axes = (levelMixOf(items[0]) || {}).axes || [], open = axes.map((k, i) => k - [...seen].filter((t) => t.startsWith(`${i}=`)).length);
        const n = left.map((it) => open.reduce((s, k, i) => s + (k > 0 && has(it, i) ? 10 ** Math.min(k, 9) + 1 : 0), 0)), top = Math.max(...n);
        const it = left.splice(top ? n.indexOf(top) : 0, 1)[0];
        ticks(it).forEach((t) => seen.add(t));
        out.push(it);
    }
    return out;
};
/**
 * CL-4d (lead, delegated approval, 2026-11-13; lf-placevalue compare r3): does a row of `rowMm` stretch this item by 30 % or more?
 * The room inside the cell's pads (CL-8: 3 mm a side) against the item's one-line ink (`footprint.inkHMm`, the compare line's
 * height) - what ws-print-lint L-TOPSTART measures - or, with no ink height, against its measured height. A cell it holds carries
 * `ws-rowstretch`; css/sheet-kit.css centres it only when its template opted in (`data-ws-stretchmid`).
 */
export const STRETCH_MID = 1.3;
export const rowStretches = (it, cols, rowMm) => {
    if (!it || !(rowMm > 0)) return false;
    const ink = Number((it.footprint || it.fp || {}).inkHMm);
    if (ink > 0) return rowMm - 6 >= STRETCH_MID * ink;
    const h = measuredH(it, cols);
    return h > 0 && rowMm >= STRETCH_MID * h;
};
/** DN-1: outside fact layouts no page holds more than 20 scored problems. */
export const DN1_MAX = 20;
/**
 * DN-1 by size: "no page exceeds 20 scored responses AT L" (12.1). A smaller size draws smaller
 * problems, so S and M hold more (critic guided-r1, L1: a page of rounding strips at S held 20 in
 * half the page) - still under the ~40 the reference densities were judged too dense at.
 */
export const DN1_AT = Object.freeze({ S: 30, M: 24, L: 20 });
const FILL_ROLES = new Set(['independent', 'more-practice']);
export const DENSE_ROOM = 1.2;
/**
 * Wave 1 lane D r12c: the part of a MEASURED cell height that is the label keep-out (CL-40: the
 * top pad is the label side + 1 mm, not the 3 mm the host measured before r12c), in mm. Room is
 * kept over a problem's content, never over its label band, so a measured cell's room is
 * `roomed`: room x (height - keep-out), never below the height itself.
 */
export const koMm = (size) => Math.max(0, ((SIZES[size] || SIZES[DEFAULT_SIZE]).tabMm || 0) - 2);
// (ROW-STRETCH CAP stage 2: a row is never DRAWN past its cap, so it is never COUNTED past it either - room is kept up to the cap)
const roomed = (pc, room) => Math.max(pc.hMin, Math.min(pc.capH > 0 ? pc.capH : Infinity, room * Math.max(0, pc.hMin - (pc.ko || 0))));
export const DENSE_CEILING = Object.freeze({
    short: Object.freeze({ S: 30, M: 24, L: 16 }),
    // L1: 12 at every size printed a 3 x 4 page of tiny two-digit stacks at S; S and M hold more
    // (critic guided-r1: 20 rounding strips filled half a page at S).
    standard: Object.freeze({ S: 30, M: 20, L: 12 }),
    // Wave 1 lane D round 4 (D6, L1): at S a long division is a third of the page wide, so S holds
    // 3 x 3 where 6 kept it to the 2 x 3 of M with two-thirds of every cell empty across (H13).
    long: Object.freeze({ S: 9, M: 6, L: 4 }),
});

/** PT-IND-1: target rows when the teacher sets the column count explicitly. */
export const EXPLICIT_TARGET_ROWS = Object.freeze({ 1: 4, 2: 3, 3: 3, 4: 4, 5: 5, 6: 6 });

/** CL-2: the row counts a two-column grid may take (2 x 2 / 2 x 3 / 2 x 4 / 2 x 5 / 2 x 8). */
export const TWO_COL_ROWS = Object.freeze([8, 5, 4, 3, 2]);

/** CL-2: full-width rows are 3 to 7; word problems print 1 or 2 per page (PT 3.7 v1 / v2). */
export const ONE_COL_ROWS = Object.freeze({ min: 3, max: 7 });

/* ================================================================ paper and header geometry */

/** 'A4' | 'Letter' | 'letter' | a PAPER entry -> the PAPER entry. */
export function paperOf(paper) {
    if (paper && typeof paper === 'object' && paper.liveHMm) return paper;
    const id = /letter/i.test(String(paper || '')) ? 'letter' : DEFAULT_PAPER;
    return PAPER[id] || PAPER[DEFAULT_PAPER];
}

/**
 * The header height the kit prints (HD-8.3 / HD-14 / HD-20).
 * @param {Object} [header]  {name, date, score, tab, title, titleLines}
 * @param {{cont?: boolean}} [opts]  `cont`: a continuation page (HD-20), always 12 mm
 */
export function headerHeightMm(header = {}, { cont = false } = {}) {
    // Wave 5.2: a reference number line under the header (sheet/refline.js) on EVERY page.
    const band = Math.max(0, Number(header && header.refBandMm) || 0);
    if (cont) return CONT_HEADER_MM + band;
    const h = HEADER_PARTS_MM;
    const hasTab = Array.isArray(header.tab) ? header.tab.length > 0 : !!header.tab;
    const hasTitle = !!header.title;
    const lines = Math.max(1, Number(header.titleLines) || 1);
    return (hasTab ? h.rowTab : h.rowNoTab) + (hasTitle ? h.title + h.titleWrap * (lines - 1) : 0) + h.rule + band;
}

/** PG-2 / HD-12: body = live height - header - footer block. */
export function bodyHeightMm(paper, header = {}, opts = {}) {
    return r3(paperOf(paper).liveHMm - headerHeightMm(header, opts) - FOOTER_BLOCK_MM);
}

/** The instruction block, 8 / 8 / 9 mm (section 2.1). */
export const instructionMm = (size = DEFAULT_SIZE) => (SIZES[size] || SIZES[DEFAULT_SIZE]).instrMm;

/** gridH: the body under one instruction line. A4, full header: 228 / 228 / 227 mm. */
export function gridHeightMm(paper, size = DEFAULT_SIZE, header = {}, opts = {}) {
    const withInstr = opts.instruction !== false;
    return r3(bodyHeightMm(paper, header, opts) - (withInstr ? instructionMm(size) : 0));
}

/** The full header every standard table assumes: Name, Date, Score, strand tab and title. */
export const FULL_HEADER = Object.freeze({ name: true, date: true, score: 1, tab: ['Level', 'Strand', 'Id'], title: 'I Can' });

/* ================================================================= cell widths and borders */

/** The border between two cells: the look's cell rule (0.75 pt I Can, 1.5 pt Daily). */
export const cellBorderMm = (look = DEFAULT_LOOK) => r3((LOOKS[look] || LOOKS[DEFAULT_LOOK]).cellBorderPt * PT_MM);
/** The outer frame of a grid: 1.5 pt in both looks (CL-1). */
export const FRAME_MM = r3(STROKE.heavy * PT_MM);

/**
 * The nominal cell width the standard quotes (186 / cols) and the inner width a cell's content
 * really has once the outer frame and the shared borders are taken out. Hosts measure legacy
 * content at `innerW` so the measurement matches the printed box.
 */
export function cellWidthMm(cols, availableWidthMm = LIVE_W_MM, look = DEFAULT_LOOK) {
    const c = Math.max(1, cols);
    const nominal = availableWidthMm / c;
    const inner = (availableWidthMm - 2 * FRAME_MM - (c - 1) * cellBorderMm(look)) / c;
    return { nominal: r3(nominal), inner: r3(inner) };
}

/* ================================================================ capacity-table formulas */

/**
 * 12.3 "Stacked arithmetic: maximum columns":
 *   largest c <= 6 with  c x (T x track + separators x 0.3 em + 2 x sidePad) + (c + 1) x border <= W
 *
 * `track` is the look's em fraction of the preset digit size (TY-20; 0.95 em for Daily or with
 * any regroup scaffold, TY-21). The table in 12.3 is computed WITHOUT TY-23's 0.7 x Hw floor:
 * with the floor, T = 7 in the I Can look at size S gives 4, and the table - which is law for
 * capacity - prints 5. The floor still governs how a stack DRAWS its tracks (tokens.trackMm);
 * this function only reproduces the capacity the standard publishes.
 *
 * @param {number} T  track count including the operator track
 * @param {'S'|'M'|'L'} size
 * @param {'ican'|'daily'} look
 * @param {{regroup?: boolean, separators?: number, W?: number, cap?: number}} [opts]
 */
export function stackMaxColumns(T, size = DEFAULT_SIZE, look = DEFAULT_LOOK, { regroup = false, separators = 0, W = LIVE_W_MM, cap = 6 } = {}) {
    const s = SIZES[size] || SIZES[DEFAULT_SIZE];
    const em = EM_MM[s.digitPt] || (s.digitPt * PT_MM);
    const trackEm = regroup ? 0.95 : (LOOKS[look] || LOOKS[DEFAULT_LOOK]).trackEm;
    const sidePad = STACK_SIDE_PAD_MM[s.id];
    const border = cellBorderMm(look);
    const cellMin = T * em * trackEm + separators * 0.3 * em + 2 * sidePad;
    let best = 1;
    for (let c = 1; c <= cap; c++) if (c * cellMin + (c + 1) * border <= W + 1e-9) best = c;
    return best;
}

/** CL-8: the side pad of a stacked multi-digit cell, 4 / 6 / 6 mm. */
export const STACK_SIDE_PAD_MM = Object.freeze({ S: 4, M: 6, L: 6 });

/**
 * PT 1.9: the minimum height of a plain stacked tableau (two operand rows, sum rule, answer
 * row, pads). I Can 33 / 41 / 49, Daily 35 / 43 / 51. Regroup boxes add their row (8 at L).
 */
export const STACK_HMIN_MM = Object.freeze({
    ican: Object.freeze({ S: 33, M: 41, L: 49 }),
    daily: Object.freeze({ S: 35, M: 43, L: 51 }),
});

/**
 * 12.3 "Fact rows (vertical)": rows = floor((G - 1) / factCellH(cols, size)).
 * @returns {{cols, rows, perPage, cellH, digitPt, gridH}}
 */
export function factRowsCapacity(cols, size = DEFAULT_SIZE, paper = DEFAULT_PAPER, header = FULL_HEADER) {
    const G = gridHeightMm(paper, size, header);
    const cellH = factCellHMm(cols, size);
    const rows = Math.max(1, Math.floor((G - SAFETY_H_MM) / cellH));
    return { cols, rows, perPage: rows * cols, cellH, digitPt: factDigitPt(cols), gridH: G };
}

/**
 * 12.3 "Stacked arithmetic: rows and items" (plain add / subtract). Target rows by columns
 * {1: 4, 2: 3, 3: 3, 4: 4, 5: 5, 6: 6}; rows = min(target, floor((G - 1) / hMin)); the cells
 * fill the grid (PG-11: stacked cells have no stretch cap). A column count the digits do not
 * allow (12.3 maximum-columns table) returns null - the "-" of the table.
 */
export function stackCapacity(cols, size = DEFAULT_SIZE, look = DEFAULT_LOOK, { T = 3, paper = DEFAULT_PAPER, header = FULL_HEADER } = {}) {
    if (cols > stackMaxColumns(T, size, look)) return null;
    const G = gridHeightMm(paper, size, header);
    const hMin = (STACK_HMIN_MM[look] || STACK_HMIN_MM.ican)[size];
    const target = EXPLICIT_TARGET_ROWS[cols] || cols;
    const rows = Math.max(1, Math.min(target, Math.floor((G - SAFETY_H_MM) / hMin)));
    return { cols, rows, cellW: r2(LIVE_W_MM / cols), cellH: r2(G / rows), items: rows * cols, hMin, gridH: G };
}

/**
 * PT 3.4 "Visual grid": max columns = floor(186 / (max(visual, answer) + 6)), never more than 5;
 * required height = visual + name label + inset 3 + gap 2 + AZ (Hw + 4) + 3; rows = min(4, ...).
 * Only the visuals whose table rows this formula reproduces are listed; the rest are owed.
 */
export const VISUAL_MIN = Object.freeze({
    // key: {w, h} per size in mm; `label` = a name label under the visual (shapes)
    'clock-read': Object.freeze({ S: [36, 36], M: [42, 42], L: [50, 50] }),
    'clock-draw': Object.freeze({ S: [46, 46], M: [50, 50], L: [52, 52] }),
    'ten-frame': Object.freeze({ S: [40, 16], M: [45, 18], L: [50, 20] }),
    'array-5': Object.freeze({ S: [35, 35], M: [40, 40], L: [45, 45] }),
    'base10-99': Object.freeze({ S: [39.5, 25], M: [45, 30], L: [50.5, 35] }),
    'shape-name': Object.freeze({ S: [30, 30], M: [36, 36], L: [42, 42], label: true }),
});

export function visualGridCapacity(visual, size = DEFAULT_SIZE, paper = DEFAULT_PAPER) {
    const v = VISUAL_MIN[visual];
    if (!v) return null;
    const s = SIZES[size] || SIZES[DEFAULT_SIZE];
    const [w, h] = v[s.id];
    const az = s.writeMm + 4;
    const labelMm = v.label ? s.writeMm : 0;
    const required = h + labelMm + 3 + 2 + az + 3;
    const cols = Math.min(5, Math.floor(LIVE_W_MM / (Math.max(w, blankWidth(2, s.id)) + 6)));
    const G = gridHeightMm(paper, s.id, FULL_HEADER);
    const rows = Math.max(1, Math.min(4, Math.floor((G - SAFETY_H_MM) / required)));
    return { cols, rows, perPage: cols * rows, required, gridH: G };
}

/* ====================================================================== item metrics */

/**
 * What the engine needs to know about one item, normalised from whatever the host passes:
 *
 *   {footprint}            a footprint (SKILL_CELL_CONTRACT.md 2.8) - taken as is
 *   {q}                    a question: its footprint comes from the registry (`cellFootprint`)
 *   {measured: {[cols]: {hMm, fits}}}   the host's measurement of a `measure: true` cell at
 *                          each column count it tried: the whole cell's height in mm, padding
 *                          and label reserve included, and whether it fitted the width without
 *                          overflow, clipping or shrinking (DN-10)
 *   {fclass: 'short'|'long'|'word'|'wide'|'standard'}   the footprint class, when the host knows it
 *
 * @returns {{fp: Object, fclass: string, measured: Object|null}}
 */
export function itemInfo(item, ctx = {}) {
    const it = item || {};
    let fp = it.footprint || null;
    if (!fp && it.q) {
        try { fp = cellFootprint(it.q, ctx); } catch (e) { fp = null; }
    }
    return { fp: fp || { wMm: 93, hMm: null, measure: true, maxCols: 2 }, fclass: it.fclass || '', measured: it.measured || null, size: ctx.size || it.size || '',
        // (the template, for the ROW-STRETCH CAP: rowCapMm)
        template: it.template || (it.q && it.q.cell && it.q.cell.template) || '' };
}

/**
 * The column cap of one item. A footprint's `maxCols` is its author's guess at L; a MEASURED cell
 * (`measure: true`, measured by the host at every column count the layout may choose) is capped
 * by the measurement instead - the widest count at which nothing overflowed, clipped, shrank or
 * reflowed (DN-10). Owner 2026-09-25: "when on two columns it goes smaller and moves to two
 * columns" - a rounding table at S was held to one column by a guess made for L.
 */
export function itemCap(info) {
    const { fp, measured } = info;
    const cap = fp.maxCols || 6;
    // A template that knows its measurement cannot see its floor (a chart window's 12 mm tracks
    // squeeze rather than overflow) holds its author's cap at every size.
    if (fp.hardCap) return cap;
    // LESSONS_LEARNED L1 (size S ignored): a STATIC footprint's width is computed at the sheet's
    // size (a stack's tracks from ctx.metrics), but its `maxCols` is the author's guess at L, so a
    // two-digit stack was held to 3 columns at S as at L. Below L the width decides: as many
    // columns as the footprint's own width allows (at most 6); fitAt's width and digit-aware
    // clamps (VA-6, DN-15) still apply to the count chosen. L keeps the author's cap.
    if (staticWidth(fp) && info.size && info.size !== 'L') {
        const byWidth = Math.floor((LIVE_W_MM + GAP_W_MM) / (fp.wMm + GAP_W_MM + SAFETY_W_MM));
        return Math.max(cap, Math.min(6, byWidth));
    }
    if (!fp.measure || !measured) return cap;
    const ok = Object.entries(measured).filter(([, m]) => m && m.fits !== false && Number.isFinite(m.hMm)).map(([c]) => Number(c));
    return ok.length ? Math.max(...ok) : cap;
}

/** A footprint whose width the template computes (not measured by the host, not a fact ladder). */
const staticWidth = (fp) => !!fp && !fp.measure && !fp.factLike && Number.isFinite(fp.wMm);
/** The room a cell's frame and pads take beside its footprint width, in mm (a grid column). */
const GAP_W_MM = 6;

/** The tallest cell a column count needs, from the static footprint (PG-11's hMin). */
function staticHMin(fp, size) {
    const s = SIZES[size] || SIZES[DEFAULT_SIZE];
    const tab = s.tabMm;
    if (fp.hMm === null || fp.hMm === undefined) {
        // An unmeasured legacy cell: the size class is the only thing known. These are the
        // standard's footprint minimums at L (PT 1.9), scaled by the writing height.
        const byClass = { compact: 30, standard: 57, medium: 70, wide: 60, spacious: 110 };
        const k = s.writeMm / SIZES.L.writeMm;
        return Math.round((byClass[fp.size] || 57) * (0.6 + 0.4 * k));
    }
    if (fp.factLike) return fp.hMm;                          // VA-70 heights include the pads
    if (fp.tracks) return fp.hMm + tab + 2 + 4;              // CL-8: stack top pad label + 2, bottom 4
    return fp.hMm + tab + 1 + 3;                             // CL-8 / CL-40: label keep-out + pads
}

/** Does this item fit `cols` columns?  {fits, why, hMin} */
function fitAt(info, cols, { size, look, availableWidthMm, auto }) {
    const { fp, measured } = info;
    const { nominal, inner } = cellWidthMm(cols, availableWidthMm, look);
    const m = measured && measured[cols];
    let hMin = staticHMin(fp, size);
    if (m && Number.isFinite(m.hMm)) hMin = fp.measure || fp.hMm == null ? m.hMm : Math.max(hMin, m.hMm);
    const maxCols = fp.hardCap ? fp.maxCols || 6 : m && fp.measure ? Math.max(cols, itemCap(info)) : staticWidth(fp) ? itemCap(info) : fp.maxCols || 6;
    if (cols > maxCols) return { fits: false, why: 'cap', hMin };
    // The host's measurement is the truth about overflow, clipping and shrinking (DN-10).
    if (m && m.fits === false) return { fits: false, why: 'width', hMin };
    if (!m && fp.measure && fp.hMm == null && cols > (fp.maxCols || 2)) return { fits: false, why: 'unmeasured', hMin };
    // A static footprint is checked as well, measured or not: the measurement proves nothing
    // overflows, the footprint carries the standard's margins.
    const staticW = !fp.measure && Number.isFinite(fp.wMm);
    if (staticW && fp.tracks && !fp.factLike) {
        // 12.3's digit-aware clamp for stacked work (VA-6).
        if (cols > stackMaxColumns(fp.tracks, size, look, { regroup: !!fp.regroup || !!fp.wide, separators: fp.separators || 0, W: availableWidthMm })) return { fits: false, why: 'digits', hMin };
    }
    if (staticW) {
        if (fp.wMm > inner - SAFETY_W_MM) return { fits: false, why: 'width', hMin };
        // DN-15: Auto keeps the column fill at 92% or less and 6 mm of slack on stacked work.
        if (auto && fp.tracks && !fp.factLike && (fp.wMm > AUTO_FILL * nominal || nominal - fp.wMm < AUTO_SLACK_MM)) {
            return { fits: false, why: 'fill', hMin };
        }
    }
    return { fits: true, why: '', hMin };
}

/**
 * Does `item` fit `cols` columns with the Auto margins (DN-15)? The host folds this into a
 * section's floor (`floor[cols].autoFits`), so an Auto layout is chosen from the whole measured
 * sample of the skill, not from the handful of items finally kept (PT-ENG-9).
 */
export function autoFitsAt(item, cols, { size, look, paper, availableWidthMm } = {}) {
    const sz = SIZES[size] ? size : DEFAULT_SIZE;
    const lk = LOOKS[look] ? look : DEFAULT_LOOK;
    const info = itemInfo(item, { size: sz, look: lk, paper: paperOf(paper || DEFAULT_PAPER).id, mode: 'print' });
    return fitAt(info, cols, { size: sz, look: lk, availableWidthMm: Number(availableWidthMm) || LIVE_W_MM, auto: true }).fits;
}

/* ======================================================================== classification */

/**
 * Which footprint class a section belongs to (PT 2.4). The tallest-demanding class wins:
 * one word problem makes the section a word-problem section.
 */
export function sectionClass(infos) {
    const classes = infos.map((i) => i.fclass || (i.fp.size === 'spacious' ? 'word' : 'standard'));
    if (classes.includes('word')) return 'word';
    if (classes.includes('wide')) return 'wide';
    if (classes.includes('long')) return 'long';
    if (classes.length && classes.every((c) => c === 'short')) return 'short';
    return 'standard';
}

/* ================================================================== the one function (DN-20) */

/**
 * resolveSectionLayout(section, items, paper, availableWidthMm, ctx)
 *
 * @param {Object} section
 * @param {string} [section.role]              'independent' | 'more-practice' | ...
 * @param {'auto'|number} [section.columns]    the teacher's choice, never overwritten (DN-12)
 * @param {number} [section.count]             items asked for
 * @param {Object} [section.floor]             {[cols]: {hMm, fits}} - a measured worst case to honour
 * @param {Object[]} items                     see `itemInfo`
 * @param {string|Object} [paper]              'A4' | 'Letter'
 * @param {number} [availableWidthMm]          186, or less beside a page-side strip (PG-13)
 * @param {Object} [ctx]                       {look, size, header, titleLines}
 * @returns {{
 *   cols: number, rows: number, cellW: number, cellH: number, innerW: number,
 *   perPage: number, pages: number, clamped: boolean, reason: string, note: string,
 *   digitPt: number, trackMm: number|null, cls: string, gridH: number, gridHCont: number,
 *   hMin: number, requested: 'auto'|number, ceiling: number, fill: boolean, count: number,
 * }}
 */
/**
 * Wave 5.2 (critic nl-r3 D5): the number-line band under the header comes out of the cells'
 * SLACK before it costs a row. The section is laid out with and without the band; when the band
 * would drop rows and the band-less grid's rows still fit the shorter grid at their minimum height
 * (hMin: the content never shrinks), the page keeps that grid with each row giving up its share.
 */
/**
 * A section under an anchor band (worked examples as SECTIONS, S6; s3 precritic-2 ex-group H13):
 * the band comes off the section's share, so the grid's column choice is also tried on the
 * height NET of the band - else a short problem is planned as 2 rows x 2 columns, the band takes
 * the second row back, and 2 problems print in two half-page cells. Of the two layouts the one
 * with MORE columns wins (a tie keeps the full-height one, as before): more problems a row,
 * never more pages. bandMm 0 / no gridH: resolveSectionLayout as it is.
 */
export function resolveBandedLayout(section = {}, bandMm = 0, items = [], paper = DEFAULT_PAPER, availableWidthMm = LIVE_W_MM, ctx = {}) {
    const full = resolveSectionLayout(section, items, paper, availableWidthMm, ctx);
    if (!(section.gridH > 0) || !(Number(bandMm) > 0)) return full;
    const netH = Math.floor((section.gridH - Number(bandMm)) * 1000) / 1000;
    if (!(netH > 0)) return full;
    const net = resolveSectionLayout(Object.assign({}, section, { gridH: netH }), items, paper, availableWidthMm, ctx);
    return net.cols > full.cols && !net.clamped ? resolveSectionLayout(Object.assign({}, section, { columns: net.cols }), items, paper, availableWidthMm, ctx) : full;
}

export function resolveSectionLayout(section = {}, items = [], paper = DEFAULT_PAPER, availableWidthMm = LIVE_W_MM, ctx = {}) {
    const L1 = resolveSectionLayoutCore(section, items, paper, availableWidthMm, ctx);
    const band = Number(ctx.header && ctx.header.refBandMm) || 0;
    if (!(band > 0) || Number(section.gridH) > 0) return L1;
    const L0 = resolveSectionLayoutCore(section, items, paper, availableWidthMm, Object.assign({}, ctx, { header: Object.assign({}, ctx.header, { refBandMm: 0 }) }));
    // (critic nl-r4 D2) The band-less grid is kept, rows giving up slack, also when the band would
    // keep the count but change the grid's SHAPE (3 x 4 -> 4 x 3): the new shape's rows stop at
    // their fill limit and leave a strip at the foot several times the band's height.
    // The same shape is checked below: its rows may still sit on the far side of the fill rule's
    // 0.8 fallback (add_sub_10s @M: 38 mm cells off, 29 mm on), so they take the grid's height too.
    const sameShape = L0.perPage === L1.perPage && L0.cols === L1.cols && L0.rows === L1.rows;
    // When the band does cost a row (the content leaves no slack to give), the rows that are left
    // may stretch to the H13 cap (FILL_CAP) to take the row's place, not leave it blank at the foot.
    const keep = () => Object.assign({}, L1, { fillRefH: sameShape ? L0.cellH : L1.perPage < L0.perPage ? 1e6 : 0 });
    if (L0.perPage < L1.perPage || (L0.packed && sameShape)) return keep();
    const G = L1.gridH;
    const hMin = Math.max(L0.hMin, L1.hMin);
    if (!(hMin > 0)) return keep();
    if (L0.packed) {
        // Rows sized to what they hold: keep as many of the band-less rows as their OWN heights
        // (tallest first, as packByHeight pages them) fit in the shorter grid.
        const ord = groupByHeight(items || [], L0.cols);
        const rowH = [];
        for (let i = 0; i < ord.length; i += L0.cols) rowH.push(Math.max(...ord.slice(i, i + L0.cols).map((it) => measuredH(it, L0.cols))));
        let k = 0, sum = 0;
        while (k < Math.min(L0.rows, rowH.length) && sum + rowH[k] <= G - SAFETY_H_MM) { sum += rowH[k]; k++; }
        if (k * L0.cols < L1.perPage || (k * L0.cols === L1.perPage && L0.cols === L1.cols)) return keep();
        const note = [L0.note, 'Rows gave up room to the number line.'].filter(Boolean).join(' ');
        return Object.assign({}, L0, { rows: k, perPage: k * L0.cols, pages: L0.count ? Math.ceil(L0.count / (k * L0.cols)) : 1, gridH: G, gridHCont: L1.gridHCont,
            cellH: f3(Math.min(L0.cellH, (G - SAFETY_H_MM) / k)), note, notes: (L0.notes || []).concat('Rows gave up room to the number line.'), bandSqueezed: true });
    }
    if (L0.rows * hMin > G - SAFETY_H_MM) return keep();
    const cellH = f3(Math.min(L0.cellH, (G - SAFETY_H_MM) / L0.rows));
    if (sameShape && !(cellH > L1.cellH + 0.01)) return keep();
    const pages = L0.count ? Math.ceil(L0.count / L0.perPage) : 1;
    const note = [L0.note, 'Rows gave up room to the number line.'].filter(Boolean).join(' ');
    return Object.assign({}, L0, { gridH: G, gridHCont: L1.gridHCont, cellH, hMin: r2(hMin), pages, fill: L0.fill && cellH >= G / L0.rows - 0.01, note, notes: (L0.notes || []).concat('Rows gave up room to the number line.'), bandSqueezed: true, fillRefH: L0.cellH });
}

function resolveSectionLayoutCore(section = {}, items = [], paper = DEFAULT_PAPER, availableWidthMm = LIVE_W_MM, ctx = {}) {
    const size = SIZES[ctx.size] ? ctx.size : DEFAULT_SIZE;
    const look = LOOKS[ctx.look] ? ctx.look : DEFAULT_LOOK;
    const role = section.role || 'independent';
    const W = Number(availableWidthMm) || LIVE_W_MM;
    const header = ctx.header || FULL_HEADER;
    // A banded role (Guided, Review, the thinking pages ...) hands in the height its grid really
    // has once its strips and bands are taken off; a grid role leaves it to the header formula.
    const gridOverride = Number(section.gridH) > 0 ? Number(section.gridH) : 0;
    const G = gridOverride || gridHeightMm(paper, size, header);
    const Gc = gridOverride || gridHeightMm(paper, size, header, { cont: true });
    const infos = (items || []).map((it) => itemInfo(it, { size, look, paper: paperOf(paper).id, mode: 'print' }));
    const cls = sectionClass(infos);
    // A role's own grid (PT 2.3, 2.7, 2.9, 6.1 ...) overrides the Independent targets and ceiling:
    //   section.target  = {cols, rows: N | {S, M, L}, rowsByCols?: {[cols]: N}}
    //   section.ceiling = N | {S, M, L}        section.autoCap / section.maxCols = N
    const bySize = (v) => (v && typeof v === 'object' ? v : { S: v, M: v, L: v });
    const target = section.target && section.target.cols
        ? { cols: section.target.cols, rows: bySize(section.target.rows || 3), rowsByCols: section.target.rowsByCols || null }
        : PRACTICE_TARGET[cls];
    const ceiling = section.ceiling !== undefined && section.ceiling !== null
        ? (bySize(section.ceiling)[size] || PRACTICE_CEILING[cls][size]) : PRACTICE_CEILING[cls][size];
    const roleCols = ROLE_COLUMNS[role] || ROLE_COLUMNS.independent;
    const requested = section.columns === undefined || section.columns === null || section.columns === 'auto' || section.columns === 0
        ? 'auto' : Math.max(1, Math.min(10, Math.floor(Number(section.columns)) || 1));
    const notes = [];

    // The section's column cap: the role's, then every item's own (`maxCols`, a hard cap
    // before the digit-aware clamp). Word problems and wide rows are one column (PT-WPR-1).
    const hardCap = cls === 'word' || cls === 'wide' ? 1
        : Math.min(roleCols.cap, Number(section.maxCols) || 10, ...infos.map(itemCap));
    const autoCap = Number(section.autoCap) > 0 ? Number(section.autoCap)
        : section.target && section.target.cols ? section.target.cols
        : typeof roleCols.auto === 'object' ? (roleCols.auto[size] || roleCols.auto[look] || 2) : roleCols.auto;

    // `section.floor[cols] = {hMm, fits}`: the worst case the host measured over a wider sample of
    // the section's skills than the items finally kept. Folding it in keeps the page capacity a
    // property of the SKILL, so trimming a run to a page can never change the layout it was
    // trimmed for, and the grid never reveals which item happened to be biggest (PT-ENG-9).
    const floor = section.floor || null;
    const probe = (c, auto) => {
        const res = infos.map((i) => fitAt(i, c, { size, look, availableWidthMm: W, auto }));
        const f = floor && floor[c];
        const fH = f && Number.isFinite(f.hMm) ? f.hMm : 0;
        const hMin0 = Math.max(0, fH, ...res.map((r) => r.hMin));
        // ROW-STRETCH CAP (critic rowcap r1 F3): a row of capped templates is DRAWN at most drawn + room (rowCapMm), so it is
        // COUNTED at that height too - never at a footprint guess taller than it (Match 3: a 48 mm footprint asked 58 mm, the
        // work draws 50, so 3 rows printed with a 75 mm white foot where 4 fit). The floor (a wider sample's tallest measure)
        // still holds: the cap is reckoned on the taller of it and these items' measure.
        const dr = drawnRowMm(infos, c);
        // (stage 2: a static footprint - no host measure - is drawn at its own height, so it is capped on that, as the fill limit is)
        const capBase = dr > 0 ? Math.max(dr, fH > 0 ? fH + 1 : 0) : hMin0;
        const capH = capBase > 0 ? rowCapMm(capBase, infos) : Infinity;
        const hMin = Math.min(hMin0, capH);
        // r12c: the tallest cell is a host MEASUREMENT (it carries the label keep-out, see koMm)
        const meas = hMin > 0 && (fH === hMin || infos.some((i, k) => res[k].hMin === hMin && i.measured && i.measured[c] && i.measured[c].hMm === hMin));
        return {
            // An Auto probe also honours the floor's Auto fit: a column count one of the skill's
            // measured items fails under the Auto margins is not chosen for the few items kept.
            fits: res.every((r) => r.fits) && !(f && f.fits === false) && !(auto && f && f.autoFits === false),
            why: (res.find((r) => !r.fits) || {}).why || (f && f.fits === false ? 'width' : f && auto && f.autoFits === false ? 'fill' : ''),
            hMin,
            ko: meas ? koMm(size) : 0,
            // (stage 2, critic rowcap r1 F4 (c): the row's cap - the fill and the dense pass COUNT rows at no more than it, roomed)
            capH,
        };
    };

    let cols;
    let clamped = false;
    // (`overflow`: a problem wider than its cell in 1 column, or taller than the page - a clamp the page fill never passes;
    // a column count clamped to what fits is not one)
    let overflow = false;
    let reason = '';
    if (requested === 'auto') {
        // DN-15: the largest N up to the Auto cap that fits with the Auto margins. It never
        // returns 1 when 2 fit, because it counts DOWN from the cap and stops at the first fit.
        const top = Math.min(cls === 'word' || cls === 'wide' ? 1 : (target ? target.cols : 2), autoCap, hardCap);
        cols = 1;
        for (let c = Math.max(1, top); c >= 1; c--) { if (probe(c, true).fits) { cols = c; break; } }
        if (cls === 'word') reason = 'Word problems print in 1 column.';
        else if (cls === 'wide') reason = 'Wide pictures use the full width.';
    } else {
        // DN-13: an explicit N is honoured when the widest problem fits; otherwise it clamps to
        // the largest count that does, and the stored choice is left alone (DN-12).
        const want = Math.min(requested, hardCap);
        cols = 1;
        for (let c = want; c >= 1; c--) { if (probe(c, false).fits) { cols = c; break; } }
        if (cols !== requested) {
            clamped = true;
            reason = cls === 'word' ? 'Word problems print in 1 column.'
                : cls === 'wide' ? 'Wide pictures use the full width.'
                    : `${requested} columns do not fit these problems at size ${size}: max ${cols} column${cols === 1 ? '' : 's'}. Showing ${cols}.`;
        }
    }

    // PG-11: rows = min(target, floor((G - 1) / hMin)).
    const atCols = probe(cols, false);
    let hMin = atCols.hMin;
    if (!atCols.fits) {
        clamped = true;
        overflow = true;
        notes.push('A problem is wider than its cell even in 1 column.');
    }
    const hard = Math.max(1, Math.floor((G - SAFETY_H_MM) / Math.max(1, hMin)));
    const targetRows = cols === (target && target.cols) ? target.rows[size]
        : (target && target.rowsByCols && bySize(target.rowsByCols[cols])[size]) || (EXPLICIT_TARGET_ROWS[cols] || cols);
    let rows = Math.min(targetRows, hard);
    // CL-2: a two-column grid takes one of the permitted shapes.
    if (cols === 2 && !section.freeRows) rows = TWO_COL_ROWS.find((r) => r <= rows) || 1;
    // 12.1: a ceiling is never exceeded.
    const ceilRows = Math.max(1, Math.floor(ceiling / cols));
    if (rows > ceilRows) {
        rows = ceilRows;
        notes.push(`At most ${ceiling} problems on this page.`);
    }
    if (cols === 2 && rows > 1 && !section.freeRows) rows = TWO_COL_ROWS.find((r) => r <= rows) || rows;
    // RUBRIC H13 (owner 2026-09-25): a section of problems of different heights (a place-value
    // mat among one-line frames) is not paged as if every problem were the tallest. Its rows are
    // sized to what they hold (groupByHeight + packByHeight), so the page holds as many rows as
    // the AVERAGE row of the measured sample fits (never above the ceiling). Explicit column
    // counts, word problems, wide rows and long procedures keep the grid.
    let packed = false;
    let mixKeep = false;      // a div_facts Mix section (dealt order kept): the dense pass may still take more
    let nearPack = null;      // r12c: rows of nearly one height, paged by their own heights (applied after the dense pass)
    if (cls !== 'word' && cls !== 'wide' && cls !== 'long' && !gridOverride) {
        const hs = (items || []).map((it) => measuredH(it, cols));
        const measuredAll = hs.length >= 2 && hs.every((h) => h > 0);
        const tallMix = measuredAll && Math.max(...hs) > Math.min(...hs) * 1.6;
        // Wave 1 lane D r12c: problems of NEARLY one height (a 79 mm compare among 51 mm counter
        // pictures, mixed_comparing L) are paged by their own rows too when that holds a whole row
        // more than sizing every row for the tallest; their rows stay in dealt order (groupByHeight
        // sorts only past 1.6 x), so the rows counted are the rows printed.
        // (r12d: one skill's problems only - a mixed pool's later deals differ from its sample, so a
        // pool page is judged on the printed page instead, print-sheet.js pageCheck)
        const oneSkill = new Set((items || []).map((it) => (it && it.skill) || '')).size <= 1;
        const nearMix = measuredAll && oneSkill && !tallMix && Math.max(...hs) - Math.min(...hs) >= 2;
        if (tallMix || nearMix) {
            // (a div_facts Mix section keeps its dealt order - groupByHeight - so its rows are
            // the rows it will print, not the tall-first ones)
            // (fractions:mixed_numbers_intro, lane lf-algebra 2026-11-20: `q.keepDealOrder` - the bar model is a hint on the page's
            // FIRST items and fades after them, so the rows print in the dealt order)
            const keepOrder = nearMix || (items || []).every((it) => it && it.q && (it.q.divMix || it.q.keepDealOrder));
            mixKeep = keepOrder && !nearMix;
            const sorted = keepOrder ? [] : hs.slice().sort((a, b) => b - a);
            if (keepOrder) for (let i = 0; i < hs.length; i += cols) sorted.push(Math.max(...hs.slice(i, i + cols)), ...Array(Math.max(0, Math.min(cols, hs.length - i) - 1)).fill(0));
            const rowH = [];
            for (let i = 0; i < sorted.length; i += cols) rowH.push(sorted[i]);
            const avg = rowH.reduce((a, b) => a + b, 0) / rowH.length;
            // A dense section (Independent) packs to its dense ceiling, as a grid of one height
            // does below (critic guided-r1: a mixed place-value page at S held 6 problems in its
            // top half, the practice ceiling read as the page's limit). A role's own ceiling holds.
            const packCeil = section.dense && (section.ceiling === undefined || section.ceiling === null)
                ? bySize(section.dense === true ? DENSE_CEILING[cls] || DENSE_CEILING.standard : section.dense)[size] || ceiling : ceiling;
            let fit = Math.min(Math.max(ceilRows, Math.floor(packCeil / cols)), Math.floor((G - SAFETY_H_MM) / Math.max(1, avg)));
            if (!keepOrder) {
                // r12d: the page prints the TALLEST rows first (groupByHeight), so the rows it holds
                // are counted from the tallest down, not as the average row: with the true cell heights
                // (r12c) a page counted by the average ran onto a second page (mixed_addition M More
                // Practice). Past the sample, further rows count as its average row.
                let sum = 0, nr = 0;
                for (const h of rowH) { if (sum + h > G - SAFETY_H_MM) break; sum += h; nr++; }
                if (nr === rowH.length) nr += Math.floor((G - SAFETY_H_MM - sum) / Math.max(1, avg));
                fit = Math.min(Math.max(ceilRows, Math.floor(packCeil / cols)), nr);
            }
            // (a div_facts Mix page holds every row it fits - 2 x 7 at L, not the two-column row
            // step down to 2 x 5; critic R1 D14)
            if (keepOrder) { /* every row it fits */ } else if (cols === 2 && fit > 1 && !section.freeRows) fit = TWO_COL_ROWS.find((r) => r <= fit) || fit;
            // (r12d) rows of nearly one height count from the TALLEST rows the sample holds, the
            // tallest paired first - never from the average, which a pool's later deal can exceed
            // (mixed_multiplication S More Practice: deals counted by the average ran onto a
            // second page and were dealt again, p90 7 s)
            if (nearMix) {
                const desc = hs.slice().sort((a, b) => b - a);
                let sum = 0, nr = 0;
                for (let i = 0; i < desc.length; i += cols) {
                    if (sum + desc[i] > G - SAFETY_H_MM) break;
                    sum += desc[i]; nr++;
                }
                // past the sample, every further row is the sample's tallest
                while (nr * cols >= desc.length && sum + desc[0] <= G - SAFETY_H_MM) { sum += desc[0]; nr++; }
                let nf = Math.min(nr, Math.max(ceilRows, Math.floor(packCeil / cols)));
                if (cols === 2 && nf > 1 && !section.freeRows) nf = TWO_COL_ROWS.find((r) => r <= nf) || nf;
                if (nf > rows) nearPack = { cols, rows: nf };
            } else if (fit > rows && nearMix) nearPack = { cols, rows: fit };
            else if (fit > rows) {
                rows = fit;
                packed = true;
                notes.push('Rows sized to the problems they hold.');
            }
        }
    }
    if (rows < targetRows && hard < targetRows && !packed) notes.push(`Tall problems: ${rows} row${rows === 1 ? '' : 's'} per page.`);
    if (cols === 1 && cls !== 'word' && cls !== 'wide' && rows < ONE_COL_ROWS.min) notes.push('Very tall problems: fewer than 3 rows fit.');
    if (hMin > G - SAFETY_H_MM) {
        clamped = true;
        overflow = true;
        notes.push('A problem is taller than the page at this size.');
    }

    // DENSE PACKING (2026-09-25 re-grade, C3: "cells ~70% empty"). With `section.dense`, a
    // section whose cells are much shorter or narrower than the default grid gives them is packed
    // tighter: more columns while every item still fits (measured, DN-10), and as many rows as
    // keep each cell at least DENSE_ROOM x its tallest content, up to the section's dense ceiling
    // (12.3's capacity tables; never above DN-1's 20 scored responses at L). The teacher's
    // explicit column count is never overridden (DN-12), and it only ever ADDS items.
    if (section.dense && !clamped && (!packed || mixKeep) && cls !== 'word' && cls !== 'wide' && hMin > 0) {
        // 12.1: a role that states its own ceiling (a Test: 20 / 16 / 12) is never packed past it,
        // however dense it asks to be (round-3 re-grade: a Test printed 20 facts at L under a
        // "At most 12 problems" note).
        const dCeil0 = bySize(section.dense === true ? DENSE_CEILING[cls] || DENSE_CEILING.standard : section.dense)[size] || ceiling;
        // A page laid in free rows (print-sheet.js buildSheet: a strip left under the dense rows)
        // may take short problems up to DN-1's scored count (20 at L), as the fill below does.
        const dCeil1 = section.freeRows ? Math.max(dCeil0, DN1_AT[size] || DN1_MAX) : dCeil0;
        const dCeil = section.ceiling !== undefined && section.ceiling !== null ? Math.min(dCeil1, ceiling) : dCeil1;
        // (an in-place cell - footprint `inPlace` - may also pack FEWER columns: a K picture story beside its story at full
        // width is far shorter than stacked in a column, so one column can hold more; visual-quality r2, L1 at S)
        // (not where each cell names its true ink width - `inkWMm`, the compare line - and the widest fits the columns the page
        // already has: at L "54 ( ) 16" won 1 x 10 on the tie with 2 x 5 and stood in a full-width row, 35 % empty each side)
        const inkFits = infos.length > 0 && cols > 1 && infos.every((i) => i.fp && Number(i.fp.inkWMm) > 0 && Number(i.fp.inkWMm) <= cellWidthMm(cols, W, look).inner);
        const c0 = requested === 'auto' && infos.length && infos.every((i) => i.fp && i.fp.inPlace) && !inkFits ? 1 : cols;
        const colOpts = requested === 'auto'
            ? Array.from({ length: Math.max(0, Math.min(Number(section.denseMaxCols) > 0 ? Number(section.denseMaxCols) : DENSE_MAX_COLS_AT[size] || DENSE_MAX_COLS, hardCap) - c0 + 1) }, (_, k) => c0 + k)
            : [cols];
        let best = { perPage: rows * cols, cols, rows };
        // The room each cell keeps over its content: the section's own (a Test), else the
        // LOOSEST any item's footprint asks for (`fp.denseRoom`, e.g. a count-by row, whose
        // measured height already holds its arcs and pads), else DENSE_ROOM. A page that mixes
        // such an item with ordinary ones therefore keeps the ordinary 1.2.
        const room = Number(section.denseRoom) > 1 ? Number(section.denseRoom)
            : Math.max(...infos.map((i) => (Number(i.fp.denseRoom) >= 1 ? Number(i.fp.denseRoom) : DENSE_ROOM)));
        // RUBRIC H13 across the cell: the side band a static-width problem (a stack) leaves at c
        // columns, centred. At the same count a page, the grid with the narrower bands wins (L1:
        // two-digit stacks at S in 4 columns left 30% of every cell empty on each side; 5 x 4
        // holds the same 20 at 26%).
        const staticWs = infos.filter((i) => staticWidth(i.fp)).map((i) => i.fp.wMm);
        const sideBand = (c) => (staticWs.length === infos.length ? (1 - Math.min(1, Math.max(...staticWs) / cellWidthMm(c, W, look).inner)) / 2 : 0);
        for (const c of colOpts) {
            const pc = probe(c, c > cols);
            if (!pc.fits) continue;
            // Lane D R4 (L-OVERFLOW PG-12, div_facts as one of several sections at L): in a grid of a FIXED height (a
            // shared page's share) a wider column count whose row is taller than the grid never wins ("25 ÷ 5 =" took
            // 3 columns and its line under it, 30.6 mm, in the 20.4 mm share its 2-column row of 19.4 mm was given). Only a
            // section sharing a page with others (`sharedPage`, print-sheet.js shareRows): a fade packet's own grids keep theirs.
            if (gridOverride && section.sharedPage && c > cols && pc.hMin > 0 && pc.hMin + 1 > G && probe(cols, false).hMin + 1 <= G) continue;
            // (free rows: the rows take the problems' own measured height, buildSheet checks the page)
            let rr = Math.max(1, Math.min(Math.floor((G - SAFETY_H_MM) / (section.freeRows ? pc.hMin : roomed(pc, room))), Math.floor(dCeil / c)));
            if (c === 2 && !section.freeRows) rr = TWO_COL_ROWS.find((x) => x <= rr) || rr;
            // (an in-place cell at the same count prefers MORE rows: one row of half-page cells is mostly empty paper)
            const tie = rr * c === best.perPage && best.cols !== c && ((sideBand(best.cols) >= 0.25 && sideBand(c) < sideBand(best.cols)) || (c0 < cols && rr > (best.rows || 0)));
            if (rr * c > best.perPage || tie) best = { perPage: rr * c, cols: c, rows: rr, hMin: pc.hMin };
        }
        if (best.perPage > rows * cols || (best.perPage === rows * cols && best.cols !== cols)) {
            // (the tallest cell AT the columns the page now has: a support pane that stands beside its
            // problem in one column stacks under it in three, div_facts boxsign L 26.1 -> 52.6 mm. The
            // layout's hMin kept the one-column height, so a split part's rows (practice.js splitCellH,
            // hMin x DENSE_ROOM) were drawn 31.3 mm for 52.6 mm cells - fade packet L PG-12 x6, Lane D r2)
            if (best.cols !== cols && Number.isFinite(best.hMin)) hMin = Math.max(hMin, best.hMin);
            cols = best.cols;
            rows = best.rows;
            // The note says what the page prints: a practice ceiling the dense tables go past
            // (one-symbol answers up to 16, 12.1) is not reported as the page's limit.
            if (rows * cols > ceiling) {
                for (let k = notes.length - 1; k >= 0; k--) if (/^At most \d+ problems/.test(notes[k])) notes.splice(k, 1);
            }
            notes.push(`Dense: ${cols} x ${rows}, cells sized to the problems.`);
        }
    }

    // r12c: rows of nearly one height take their own heights only when that holds more problems
    // than the dense grid does (a dense grid of short stacks keeps its columns).
    if (nearPack && nearPack.rows * nearPack.cols > rows * cols) {
        cols = nearPack.cols;
        rows = nearPack.rows;
        packed = true;
        for (let k = notes.length - 1; k >= 0; k--) if (/^(Dense:|Tall problems:)/.test(notes[k])) notes.splice(k, 1);
        notes.push('Rows sized to the problems they hold.');
    }

    // PAGE FILL (owner 2026-09-25: "a lot of wasted space ... 5 problems could fit on one paper").
    // On the practice roles, where the rows chosen so far (the class target, the 12.1 ceiling)
    // would leave more than PAGE_FILL of the grid empty once every cell is capped at FILL_CAP x its
    // content, the page takes more rows: as many as keep each cell at least DENSE_ROOM x its
    // content, up to DN-1's 20 scored problems a page. This raises 12.1's per-class ceilings for
    // SHORT problems only (a problem is short when five or more of its rows fit the page, and it
// is not a column stack); the
    // teacher's explicit count still sets how many are printed (the page is then filled with
    // row gaps, grid.js). Word problems and long procedures keep their working space.
    let filled = false;
    // Column stacks keep 12.1's grid too: their cell height is the pupil's regrouping space.
    const stacked = infos.some((i) => i.fp.tracks && !i.fp.factLike);
    // (`section.fillClamped`, a lesson's Practice page - lf-engine vocabfix item 2: its [6, 2] shape clamped to 1 column took the
    // 1-column target of 4 rows and, clamped, was never filled: follow_given_rule M p3 4 rows of 28.5 mm, 45 % white, and 2
    // more on p4. A column clamp alone fills like any page; an overflow never does. The page cap still holds the count.)
    // (and the grid height the lesson hands in under its step strip is the grid it fills)
    if (FILL_ROLES.has(role) && (!clamped || (section.fillClamped && !overflow)) && !packed && !stacked && (!gridOverride || section.fillClamped) && hMin > 0 && cls !== 'word' && cls !== 'long') {
        // (the heights at the columns the page now has: dense packing above may have moved to more
        // columns, where a support box stacks under its problem - div_facts think at S measured 15 mm at
        // 2 columns and 25.5 mm at 3, and 10 rows of 3 ran 10.8 mm past the page; critic laned-restart R1-4)
        const atFill = probe(cols, false);
        const hFill = atFill.hMin || hMin;
        // (ROW-STRETCH CAP stage 2: the rows are drawn at most at their cap, so they USE at most that much of the grid)
        const used = rows * Math.min(G / rows, fillLimit(hFill), atFill.capH > 0 ? atFill.capH : Infinity);
        const fit = Math.floor((G - SAFETY_H_MM) / roomed(atFill, DENSE_ROOM));
            if (used < PAGE_FILL * G && fit >= 5 / cols) {
            let want = Math.min(fit, Math.floor((DN1_AT[size] || DN1_MAX) / cols));
            if (cols === 2 && want > 1 && !section.freeRows) want = TWO_COL_ROWS.find((r) => r <= want) || want;
            if (want > rows) {
                rows = want;
                filled = true;
                notes.push(`Page filled: ${rows * cols} short problems (at most ${DN1_AT[size] || DN1_MAX}, DN-1).`);
            }
        }
    }

    // Stacked, visual and word-problem cells fill the grid (PG-11) - but never past FILL_CAP x the
    // tallest measured cell (RUBRIC H13, owner 2026-09-25): a row far taller than what it holds
    // leaves an empty band of a third of every cell, even centred. When the ceiling (12.1) stops
    // more rows, the spare height stays under the grid instead of inside every cell.
    // The OWNER's per-skill page ceiling (print-sheet.js PAGE_CAP, critic r8 D8-2): never more
    // whole rows than it allows; the rows it keeps then share the grid (the page fills by size).
    if (Number(section.pageCap) > 0 && rows * cols > Number(section.pageCap)) {
        const cap = Number(section.pageCap);
        rows = Math.max(1, Math.floor(cap / cols));
        // Wave 1 lane D r12c (RUBRIC H13): the cap holds the same count in fewer, taller-filled
        // columns when they fit (number_families_mult S: 8 families in 4 x 2 left 113 mm rows a
        // third empty; 2 x 4 holds the same 8 in rows sized to them). Auto columns only.
        if (requested === 'auto') {
            for (let c = 1; c < cols; c++) {
                const r = Math.floor(cap / c);
                if (r * c < rows * cols || (c === 2 && !section.freeRows && !TWO_COL_ROWS.includes(r))) continue;
                const pc = probe(c, true);
                if (!pc.fits || r * Math.max(hMin, pc.hMin) > G - SAFETY_H_MM) continue;
                cols = c;
                rows = r;
                break;
            }
        }
        notes.push(`At most ${rows * cols} problems on this page (the skill's own page size).`);
    }
    const even = G / rows;
    // Long procedures and word problems are exempt: their cell's spare height IS the pupil's
    // working space (PT 2.4's 93 x 114 long-division cell).
    const capped = hMin > 0 && cls !== 'long' && cls !== 'word' && !section.noCap;
    // The fill limit first (H13, content-based); when that would leave more than a fifth of the
    // grid under the rows (a page of tiny problems held to DN-1's 20), the rows take up to
    // FILL_CAP x their measurement instead - the page is filled before a strip is left.
    let cellH = r3(capped ? Math.min(even, fillLimit(hMin)) : even);
    // (`noStretch`, owner 2026-11-08: div_facts' fade packet - a page under 80 % full keeps rows sized to what they hold)
    // (lf-ops-props D-MP-1 / D-AG-1 / D-CB-4, lead ruling 2026-11-12 (b): a template whose footprint says `noStretch` - an
    // array and its turn, an array and its sentence, a count row: answered in place, no working room - keeps rows sized to
    // what they hold on every grid page, a lesson's `noCap` Practice page included; the spare height stays under the grid)
    const fpNoStretch = hMin > 0 && cls !== 'long' && cls !== 'word' && infos.length > 0 && infos.every((i) => i.fp && i.fp.noStretch);
    // (a page whose shape IS its count - `pageCap`, a detailed lesson's Practice sheet: the rows share the page, E9b - takes up
    // to PT-GDP's 1.42 x what a row holds, never more)
    const noStretch = section.noStretch || (fpNoStretch ? (Number(section.pageCap) > 0 ? GDP_ROW_ROOM : NO_STRETCH_ROOM) : 0);
    if (fpNoStretch && !capped) cellH = r3(Math.min(even, fillLimit(hMin)));
    if (capped && rows * cellH < 0.8 * G && !noStretch) cellH = r3(Math.min(even, hMin * FILL_CAP));
    if ((capped || fpNoStretch) && noStretch) cellH = r3(Math.min(even, hMin * (typeof noStretch === 'number' ? noStretch : NO_STRETCH_ROOM)));
    // (IN_PLACE_FILL: an in-place cell keeps no working space, so its row stops just past its measured height)
    // ROW-STRETCH CAP (lead 2026-11-14): a row of declared templates stops at its drawn height + their writing room, whatever
    // the fill above allowed; the height it refuses stays under the grid (the fill above already bought the rows that fit).
    // Drawn = what THESE items measure at the page's columns (+ 1 mm, as measuredH), never the skill's floor (a wider sample's
    // tallest item: the vocabulary floor of 56 mm held rows of 50 mm pictures, lf-placevalue (d)); the floor still sets the count.
    const rowCap = rowCapMm(drawnRowMm(infos, cols) || hMin, infos);
    if (cellH > rowCap) cellH = r3(rowCap);
    const inPlace = infos.length > 0 && infos.every((i) => i.fp && i.fp.inPlace);
    // (and to what THESE items measure: the skill's floor sized the page's rows for its tallest item - a K story with a
    // five-frame - but a page that deals none of those keeps its cells to its own items. Never so short that the rows
    // leave more than a fifth of the grid under them (PAGEFILL): the band and the strip are both empty paper.)
    if (inPlace && hMin > 0) {
        const own = infos.every((i) => i.measured && i.measured[cols] && Number(i.measured[cols].hMm) > 0)
            ? Math.max(...infos.map((i) => Number(i.measured[cols].hMm))) : hMin;
        // (`tightRows`, lf-placevalue pv debt: a cell whose footprint says so is held to IN_PLACE_FILL even under the fill floor -
        // read on the PIXELS, the floor's rows left 37-40 % of every combine / unit form cell empty under its ink; the spare
        // height stays under the grid instead, and the pv footprint takes the columns that fill the page where it can)
        const fillFloor = tightRows(infos) ? 0 : (0.82 * G) / Math.max(1, rows);
        cellH = r3(Math.min(cellH, Math.max(Math.min(hMin, own) * IN_PLACE_FILL, fillFloor)));
    }
    const fillsGrid = cellH >= even - 0.01;
    const perPage = rows * cols;
    const count = Math.max(0, Math.floor(Number(section.count) || 0));
    const pages = count ? Math.ceil(count / perPage) : 1;
    const widths = cellWidthMm(cols, W, look);

    // DN-11: on these roles the size alone sets the digits; columns never move them.
    const s = SIZES[size];
    const anyFact = infos.some((i) => i.fp.factLike);
    const anyStack = infos.some((i) => i.fp.tracks && !i.fp.factLike);
    const digitPt = anyFact && !anyStack ? Math.min(s.digitPt, FACT_LADDER[cols] || s.digitPt) : s.digitPt;
    const regroup = infos.some((i) => !!i.fp.regroup || !!i.fp.wide);
    const trackMm = anyStack ? tokenTrackMm(digitPt, size, look, regroup) : null;

    const note = [reason, ...notes].filter(Boolean).join(' ');
    return {
        role, cls, requested, cols, rows, perPage, pages, count,
        cellW: widths.nominal, innerW: widths.inner, cellH, hMin: r2(hMin), gridH: G, gridHCont: Gc,
        fill: fillsGrid && !packed, packed, filled, ceiling, clamped, overflow, reason, note, notes, inPlace,
        digitPt, trackMm, size, look, availableWidthMm: W,
    };
}

/** DN-21: the dialog's "Fits:" line, from the layout alone. */
export function fitsLine(layout) {
    if (!layout) return '';
    const per = `${layout.perPage} per page`;
    const pg = `${layout.pages} page${layout.pages === 1 ? '' : 's'}`;
    return `Fits: ${layout.cols} column${layout.cols === 1 ? '' : 's'} x ${layout.rows} rows, ${per}, ${pg}. Digits ${layout.digitPt} pt.`
        + (layout.note ? ` ${layout.note}` : '');
}

export default {
    PT_MM, LIVE_W_MM, FOOTER_BLOCK_MM, CONT_HEADER_MM, HEADER_PARTS_MM, SAFETY_H_MM, SAFETY_W_MM,
    AUTO_FILL, AUTO_SLACK_MM, ROLE_COLUMNS, PRACTICE_CEILING, PRACTICE_TARGET, EXPLICIT_TARGET_ROWS,
    TWO_COL_ROWS, ONE_COL_ROWS, FULL_HEADER, STACK_SIDE_PAD_MM, STACK_HMIN_MM, VISUAL_MIN, FRAME_MM,
    paperOf, headerHeightMm, bodyHeightMm, instructionMm, gridHeightMm, cellBorderMm, cellWidthMm,
    stackMaxColumns, factRowsCapacity, stackCapacity, visualGridCapacity,
    itemInfo, sectionClass, resolveSectionLayout, fitsLine,
};

/* ============================================================ rows sized to what they hold */

/** The measured height (mm) of a host item at `cols`, or 0 when unknown. */
export const measuredH = (it, cols) => {
    // A legacy cell's measurement is not trusted to size a row to (its markup reflows); rows of
    // legacy cells keep the uniform grid.
    // ... except in a height-classed pool (`hClass`, print-sheet.js heightClassOf, critic 2026-10-24
    // D2): there each problem's measured height IS what its row is sized to.
    if (!it || ((it.legacy || it.template === 'legacy') && !it.hClass)) return 0;
    const m = it.measured && it.measured[cols];
    // + 1 mm: a grid's 1.5 pt frame and 0.75 pt rules come out of its height (as compose.js hMinAt)
    return m && Number.isFinite(m.hMm) ? m.hMm + 1 : 0;
};

/**
 * RUBRIC H13 (owner 2026-09-25): a section that mixes tall and short problems (a place-value mat
 * beside "30 + 3 = __") orders its problems by height, tallest first, so a row is never sized
 * for a problem it does not hold. Only when the heights really differ (tallest over 1.6 x the
 * shortest); problems of one height keep their order (a stable sort).
 */
export function groupByHeight(items, cols) {
    const hs0 = items.map((it) => measuredH(it, cols));
    // A legacy cell carries no trusted height (measuredH 0): it is grouped as the tallest problem
    // the section measured, so a mixed pool with one legacy cell still pairs its short problems
    // with short ones (wave 1 lane D: a 22 mm ten frame beside a 60 mm chart window, H13).
    const known = hs0.filter((h) => h > 0);
    if (!known.length || known.length < items.length / 2) return items;
    const hs = hs0.map((h) => h || Math.max(...known));
    const lo = Math.min(...hs), hi = Math.max(...hs);
    // (lane lf-ops critic r1 D-MP-1 / D-AG-1: cells answered in place - footprint `inPlace`, an array and its turn, an
    // array and its sentence - keep no writing room, so a short one beside a tall one is pure empty band: they are
    // grouped by height from a 1.2 x spread, not 1.6 x)
    // (lf-ops-props r3: a `noStretch` template - top-started, answered in its cell - is grouped the same way: a 2-row array
    // beside a 5-row one left a 40 % band under the short one, print-lint H13-ROW, arrays_groups test L)
    const inPlaceAll = items.every((it) => it && it.footprint && (it.footprint.inPlace || it.footprint.noStretch));
    if (!(hi > lo * (inPlaceAll ? 1.2 : 1.6))) return items;
    // Wave 1 C2: a one-page count-by sheet is the teacher's row list, printed in the teacher's order (its title names that order).
    if (items.every((it) => it && it.q && it.q.countBy && it.q.countBy.onePage)) return items;
    // div_facts Mix (`divForm`, owner 2026-10-03): the page interleaves Standard, Long division and
    // Fraction, one third each in every block of three. Tall-first would sort the brackets and
    // fractions to the top and every Standard fact to the foot - or onto a page of its own.
    if (items.every((it) => it && it.q && it.q.divMix)) return items;
    // A hint that fades down the page (q.keepDealOrder: mixed_numbers_intro's bar model on its first two items) keeps the deal order.
    if (items.every((it) => it && it.q && it.q.keepDealOrder)) return items;
    // Height CLASSES, tallest class first; within a class the dealt order stands (critic
    // guided-r1, L10: a fine sort by height put a count page's answers in falling order,
    // 20, 16, 19, 18, 15 ... 3, 5, 2). A class spans a 1.35 x height ratio.
    const cls = (h) => Math.floor(Math.log(h / lo) / Math.log(1.35) + 1e-9);
    const tallFirst = items.map((it, i) => ({ it, i, b: -cls(hs[i]) })).sort((a, b) => a.b - b.b || a.i - b.i).map((x) => x.i);
    // (lf-ops-props r4b, lead ruling 2026-11-12 (a) on top of (b): a section of `noStretch` templates - answered in place,
    // a row at most NO_STRETCH_ROOM x its shortest - takes the row order whose bands are lowest: the tallest-first classes
    // above, the deal order, or height classes (a class spans NO_STRETCH_ROOM) SHORT to tall, i.e. easy to hard, each class
    // in its dealt order. The deal decides which items appear; this decides only where. Nothing is dropped or re-dealt;
    // a boundary row (an odd class count) stays mixed. An order is taken only when it is strictly better.)
    if (items.every((it) => it && it.footprint && it.footprint.noStretch) && cols >= 2) {
        const srt = hs.map((h, i) => [h, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const gc = []; let c = -1, base = 0;
        for (const [h, i] of srt) { if (c < 0 || h > base * NO_STRETCH_ROOM) { c++; base = h; } gc[i] = c; }
        const grouped = hs.map((_, i) => i).sort((a, b) => gc[a] - gc[b] || a - b);
        const deal = hs.map((_, i) => i);
        const score = (ord) => {
            let n30 = 0, n20 = 0, worst = 0;
            for (let r = 0; r < ord.length; r += cols) {
                const row = ord.slice(r, r + cols).map((i) => hs[i]);
                const H = Math.max(Math.max(...row), NO_STRETCH_ROOM * Math.min(...row));
                for (const h of row) { const b = 1 - h / H; if (b >= 0.3) n30++; if (b > 0.2005) n20++; worst = Math.max(worst, b); }
            }
            return [n30, Math.round(worst * 1000), n20];
        };
        const less = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
        let best = tallFirst, bs = score(tallFirst);
        for (const ord of [deal, grouped]) { const sc = score(ord); if (less(sc, bs) < 0) { best = ord; bs = sc; } }
        return best.map((i) => items[i]);
    }
    return tallFirst.map((i) => items[i]);
}

/** A legacy cell's row height: its own measurement when it has one (never past cellH), else cellH. */
const legacyH = (it, cols, cellH) => {
    const m = it.measured && it.measured[cols];
    return m && Number.isFinite(m.hMm) && m.hMm > 0 ? Math.min(cellH, m.hMm + 1) : cellH;
};

/**
 * ONE-ROW (lead ruling R1 / R4a, 2026-11-13, on the owner's capacity pin): a practice page (independent, more practice, test)
 * that holds ONE grid row - a story whose card capacity is 1 at M / L, the bar model above the column work - is never
 * stretched to its page. Its row stops where the band under the work would reach 30 % of the cell (RUBRIC H13): at most
 * the row's tallest MEASURED cell's ink (less its pads) / ONE_ROW_FILL, its content top-aligned; the rest of the page stays under the grid (the
 * grid carries `mq-onerow`, so PAGEFILL / EB-PAGE read the strip as ruled, not as a page left unfilled).
 */
export const ONE_ROW_FILL = 0.72;
/** The tallest a one-row grid of `items` at `cols` may stand, in mm (0 when a cell is unmeasured: the grid is left as it was). */
export const oneRowMm = (items, cols) => {
    const hs = (items || []).map((it) => measuredH(it, cols));
    if (!hs.length || !hs.every((h) => h > 0)) return 0;
    const h = Math.max(...hs);
    return Math.round(Math.max(h, oneRowCapOf(h)) * 100) / 100;
};
/** The tallest a one-row cell measured `h` mm (its pads included) may stand: its INK (h less CELL_PAD_MM of pads and keep-out)
 * over ONE_ROW_FILL - ws-empty-band reads the band from the ink to the cell's foot, so h / 0.72 still left 31-33 %. */
export const oneRowCapOf = (h) => (h > 0 ? Math.max(h, (h - CELL_PAD_MM) / ONE_ROW_FILL) : h);

/** A column story (word-work, not the sentence layout): its cell's spare height under the work is never the pupil's room. */
export const isStoryWork = (it) => !!it && it.template === 'word-work' && ((((it.q || {}).cell || {}).payload || {}).layout !== 'sentence');
/**
 * ONE-ROW, per row (lf-roles r9): each row of a grid drawn `heightMm` tall (`rowsTpl` its fr shares, '' even) held to
 * oneRowCapOf its tallest measured cell. {heightMm, rowsTpl} when a row was held, else null (a row with an unmeasured cell keeps
 * its height).
 */
export function capRowsToInk(items, cols, rows, heightMm, rowsTpl = '') {
    if (!(rows >= 1) || !(heightMm > 0)) return null;
    const fr = rowsTpl ? String(rowsTpl).split(/\s+/).map((t) => parseFloat(t)) : Array(rows).fill(1);
    if (fr.length !== rows || fr.some((f) => !(f > 0))) return null;
    const tot = fr.reduce((a, b) => a + b, 0);
    let held = false;
    const H = fr.map((f, r) => {
        const h = (heightMm * f) / tot;
        const hs = items.slice(r * cols, (r + 1) * cols).map((it) => measuredH(it, cols));
        if (!hs.length || hs.some((x) => !(x > 0))) return h;
        const cap = oneRowCapOf(Math.max(...hs));
        if (h > cap + 0.05) { held = true; return cap; }
        return h;
    });
    if (!held) return null;
    return { heightMm: Math.round(H.reduce((a, b) => a + b, 0) * 100) / 100, rowsTpl: rows > 1 ? H.map((x) => `${Math.round(x * 10) / 10}fr`).join(' ') : '' };
}

/**
 * Rows of the same content stand at the same height (round 5 D-E: number_families_add S printed
 * rows of 200 / 282 px for the same families, because each row's stretch was capped by its own
 * shortest problem). Rows whose tallest problem is the same height (within 0.5 mm) all take the
 * smallest height any of them was given.
 */
export function evenRows(w, H) {
    return H.map((h, r) => Math.min(h, ...H.filter((_, j) => Math.abs(w[j] - w[r]) <= 0.5)));
}

/**
 * Row heights for one grid: each row as tall as the tallest problem IT holds (fr weights), the
 * grid no taller than the rows' share of `rows x cellH` and never past FILL_CAP x its content.
 * Returns null when every row holds the same height (the grid is left as it was).
 *
 * @returns {{rowsTpl: string, heightMm: number} | null}
 */
export function rowShape(items, cols, rows, cellH, fillRefH = 0) {
    if (!items.length || rows < 1) return null;
    const w = [];
    const mins = [];
    for (let r = 0; r < rows; r++) {
        // a legacy cell (no trusted height) keeps the layout's full row height (cellH)
        const hs = items.slice(r * cols, (r + 1) * cols).map((it) => measuredH(it, cols) || (it && (it.legacy || it.template === 'legacy') ? legacyH(it, cols, cellH) : 0));
        if (!hs.length || hs.some((h) => !h)) return null;
        w.push(Math.max(...hs));
        mins.push(Math.min(...hs));
    }
    const hi = Math.max(...w), lo = Math.min(...mins);
    const S = w.reduce((a, b) => a + b, 0);
    // Uniform rows keep the layout's grid, unless that grid stretches them past what they allow
    // (a short last page of a section whose first page held taller problems).
    if (hi - lo < 2 && rows * cellH <= S * Math.min(fillLimit(hi) / hi, fillLimit(lo) / hi) + 0.5) return null;
    // A row is stretched no further than its SHORTEST problem allows (FILL_CAP x keeps a centred
    // problem's bands under 30%), and never below its tallest (k >= 1).
    // Each row stretches by the page's share (k) but no further than its own shortest problem
    // allows, and never below its tallest (1).
    const k = Math.max(1, Math.min((rows * cellH) / S, FILL_CAP));
    // (lf-ops-props r3, CL-4b: a template answered in its cell - footprint `noStretch`: arrays, arrays-turn, count-row - is
    // top-started with no writing room under it, so a row grows to at most NO_STRETCH_ROOM x its SHORTEST problem, never to
    // the page's share: a 64 mm pair stood in a 106 mm row, 40 % empty, once the centring was gone)
    const noStr = items.every((it) => it && it.footprint && it.footprint.noStretch);
    if (noStr) {
        // (a partition row obeys the ROW-STRETCH CAP here too: rows of unequal height took a tenth of their own height, 4-5 mm past
        // it - ws-empty-band EB-STRETCH, Review M of mixed_numbers_intro with "split into ones"; the other templates keep their pages)
        const capped = items.every((it) => templateOf(it) === 'frac-model');
        const Hn = evenRows(w, w.map((x, r) => Math.max(x, Math.min(k * x, NO_STRETCH_ROOM * mins[r], capped ? rowCapMm(x, items.slice(r * cols, (r + 1) * cols)) : Infinity))));
        const tn = Hn.reduce((a, b) => a + b, 0);
        return { rowsTpl: Hn.map((x) => `${Math.round(x * 10) / 10}fr`).join(' '), heightMm: Math.round(tn * 100) / 100 };
    }
    let H = w.map((x, r) => Math.max(x, Math.min(k * x, fillLimit(mins[r]))));
    // The same fallback as the layout's cell height: when the fill limit would leave more than a
    // fifth of the grid it was given under the rows, they take up to FILL_CAP x their content
    // (critic guided-r1 lint: a compare page at L left an 80 mm strip under 18 short rows).
    // (`fillRefH`, Wave 5.2 critic nl-r4 D2: the cell height the grid had without the number-line
    // band, so the band's 13 mm never tips a page across this threshold and doubles its cost.)
    if (H.reduce((a, b) => a + b, 0) < 0.8 * rows * Math.max(cellH, Number(fillRefH) || 0)) H = w.map((x, r) => Math.max(x, Math.min(k * x, FILL_CAP * mins[r])));
    H = evenRows(w, H);
    const total = H.reduce((a, b) => a + b, 0);
    return { rowsTpl: H.map((x) => `${Math.round(x * 10) / 10}fr`).join(' '), heightMm: Math.round(total * 100) / 100 };
}

/**
 * H13 pagination for a section whose problems differ in height (after `groupByHeight`): rows go
 * onto a page while the sum of their OWN heights fits the grid (never more rows than the ceiling
 * allows), so short problems are not paged as if each were the tallest. Each chunk carries the
 * grid height it prints at (`gridMm`, from `rowShape`). Returns null when the heights are uniform
 * (the ordinary `paginate` applies).
 */
export function packByHeight(items, cols, { gridFirstMm, gridContMm, maxRows, cellH, force = false }) {
    const hs = items.map((it) => measuredH(it, cols));
    if (!items.length || hs.some((h) => !h)) return null;
    const lo = Math.min(...hs), hi = Math.max(...hs);
    if (!force && !(hi > lo * 1.6)) return null;
    const rowsAll = [];
    for (let i = 0; i < items.length; i += cols) rowsAll.push(Math.max(...hs.slice(i, i + cols)));
    // Greedy page by page, each page filled to `f` x its grid (f = 1: full).
    const run = (f) => {
        const out = [];
        let r = 0;
        while (r < rowsAll.length) {
            const Gfull = (out.length ? gridContMm : gridFirstMm) - SAFETY_H_MM;
            const G = Gfull * f;
            let n = 0, sum = 0;
            while (r + n < rowsAll.length && n < maxRows && (n === 0 || sum + rowsAll[r + n] <= G)) { sum += rowsAll[r + n]; n++; }
            out.push({ r0: r, n, sum, Gfull });
            r += n;
        }
        return out;
    };
    // PG-23 for rows of different heights (wave 1 lane D, critic 2026-10-02: dot_array_mult dealt
    // 4 + 1, the last page three quarters empty): a last page holding a third of a page or less is
    // rebalanced - the pages are filled to the smallest fraction of their grids that still needs
    // the same number of pages, so the rows spread and no page is an orphan.
    let plan = run(1);
    if (plan.length > 1) {
        const last = plan[plan.length - 1];
        if (last.sum * 3 <= last.Gfull) {
            // the fullest fill that still leaves no orphan, so the first pages keep the extra rows
            for (let f = 0.96; f >= 0.4; f = Math.round((f - 0.04) * 100) / 100) {
                const cand = run(f);
                if (cand.length !== plan.length) break;
                plan = cand;
                const tail = cand[cand.length - 1];
                if (tail.sum * 3 > tail.Gfull) break;
            }
        }
    }
    const chunks = [];
    for (const pg of plan) {
        const G = pg.Gfull;
        const from = pg.r0 * cols;
        const count = Math.min(pg.n * cols, items.length - from);
        const shape = rowShape(items.slice(from, from + count), cols, pg.n, (G + SAFETY_H_MM) / pg.n);
        chunks.push({ index: chunks.length, from, count, rows: pg.n, rebalanced: false, gridMm: shape ? shape.heightMm : Math.min(G, pg.n * cellH), rowsTpl: shape ? shape.rowsTpl : '' });
    }
    return chunks;
}

/** Row gaps: the most whitespace between two rows of a fixed-count sheet (mm). */
export const ROW_GAP_MAX = 24;
const ROW_GAPS_OFF = true;

/**
 * ONE spare-height rule for every grid page (critic guided-r1, 2026-09-26): a grid's spare height
 * goes INTO its cells up to FILL_CAP x their content, then buys more rows (more items) where the
 * role's count allows; what is left stays under the grid. It never goes BETWEEN rows: row strips
 * floating in the frame with unruled blank bands between them read as empty answer rows (the
 * critic measured 5-24 mm bands on every page that used them). So this returns no gap; it is
 * kept, with its signature, for the callers (practice, test, guided, review) and grid.js's
 * `rowGap`, which a saved plan may still carry.
 * @returns {{gap: number, heightMm: number}}
 */
export function rowGapFor(rows, gridMm, availMm) {
    if (ROW_GAPS_OFF) return { gap: 0, heightMm: gridMm };
    const spare = availMm - gridMm - SAFETY_H_MM;
    if (rows < 2 || !(spare > 0.05 * availMm)) return { gap: 0, heightMm: gridMm };
    const gap = Math.round(Math.min(ROW_GAP_MAX, spare / (rows - 1)) * 100) / 100;
    return { gap, heightMm: Math.round((gridMm + gap * (rows - 1)) * 100) / 100 };
}

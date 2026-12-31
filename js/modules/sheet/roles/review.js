// js/modules/sheet/roles/review.js
// REVIEW (design/PAGE_TYPES.md 2.8): rehearse the test - the lesson cells again, in teaching
// order, with 25 to 35% earlier items.
//
//   Title      "Review: <topic>" (HD-13), tab "Review n", Score in the header
//   Sections   the skill's band (strip = its instruction), then "Mixed Review:" with the earlier
//              step's items (the skill before it in its category, when there is one). Each band
//              takes the columns and the row height of ITS OWN items (k2-r1 critic: the skill's
//              one-row pictures sat in rows sized for the mixed review's plates, 30%+ empty, and
//              a tall earlier item held a whole page to 2 items).
//   Counts     whole rows; earlier rows about a third (PT-REV-3); ceiling 16 / 12 / 12 per page
//   Supports   level 1 (PT-REV-2): no steps, no models, no traces; letters from a. (PT-LBL-7)
//
// Pure module (SCC-01).

import {
    ctxOf, frameOf, layoutHeader, bandMetrics, hMinAt, bestCols, planItem, gridPart, instructionKeyOf,
    instructionText, assemble, poolItems, topicOf, labelStyleOf, fitsAt, stripExtraMm, splitByWidth,
} from './compose.js';
import { FILL_CAP, rowShape, groupByHeight, fillLimit, tightRows, cellWidthMm, LIVE_W_MM, capRowsToInk, isStoryWork, rowCapMm, drawnRowMm } from '../layout.js';
import { itemInstructionKey, neutralForKinds, itemKindSig, GRID_BORDERS_MM } from './practice.js';
import { slotScore } from '../paginate.js';

/** A row grows at most CONTENT_FILL x its content plus its pads (layout.fillLimit, one rule). */
const rowLimit = (m) => fillLimit(m);
/** div_facts Review rows: their measured height plus this room at most (critic r5 R5-2). */
const FACT_ROOM = 1.15;

export const ROLE_ID = 'review';
const CEILING = { S: 16, M: 12, L: 12 };
const AUTO_COLS = { S: 4, M: 3, L: 3 };

export const sources = (skills, { earlier }) => {
    const out = [{ id: 'main', skills }];
    // The earlier step, or (critic guided-r1) the host's fallback when the skill is the first of
    // its category: a Review always rehearses something before this skill.
    const prev = skills.length === 1 ? earlier(skills[0], 1, { fallback: true }) : [];
    if (prev.length) out.push({ id: 'earlier', skills: prev });
    return out;
};
// (a section of supported problems at S is also measured at 5 columns: a narrow fact with its support under it may need
// the fifth column to keep its side bands under 30 %, critic laned-restart r4 R4-2c, sectionFit)
export const measureCols = (ctx) => (ctx && ctx.supported && ctx.size === 'S' ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]);

/** A section's columns and the height one of its rows needs (its own items, measured). */
function sectionFit(items, ctx) {
    if (!items.length) return { cols: 1, h: 0 };
    const opts = [AUTO_COLS[ctx.size], 3, 2, 1].filter((c, i, a) => a.indexOf(c) === i && c <= AUTO_COLS[ctx.size]);
    let cols = bestCols(items, opts, ctx);
    let h = hMinAt(items, cols, ctx);
    // Critic laned-restart r4 R4-2c (div_facts array Review S printed 7, PT-REV-1): a supported problem stands its support
    // BESIDE it in a wide cell and UNDER it in a narrow one, so more columns can hold FEWER problems a page. A section of
    // supported problems takes the column count that holds the most problems per mm of height (cols / row height).
    if (items.some((it) => it && it.supportsBox && it.supportsBox.plan)) {
        for (const c of (ctx.size === 'S' ? [5, ...opts] : opts)) {
            if (c === cols || !fitsAt(items, c, ctx) || (c > cols && !items.every((it) => it.measured && it.measured[c]))) continue;
            const hc = hMinAt(items, c, ctx);
            if (Number.isFinite(hc) && hc > 0 && Number.isFinite(h) && h > 0 && c / hc > cols / h + 1e-9) { cols = c; h = hc; }
        }
    }
    return { cols, h: Number.isFinite(h) ? h : 0 };
}

/**
 * The skill's own problems a Review prints: a mixed pool whose few full-width problems (an elapsed
 * time line among clocks) would pull the whole band to one column prints the problems that fit
 * columns, when those are most of the pool (critic guided-r1: ONE clock beside a ruled empty
 * area, H5). The full-width kinds are for the Independent page's bottom group.
 */
export function mainSet(main, ctx) {
    const opts = [AUTO_COLS[ctx.size], 3, 2, 1].filter((c, i, a) => a.indexOf(c) === i && c <= AUTO_COLS[ctx.size]);
    if (bestCols(main, opts, ctx) > 1) return main;
    // (a page of several ticked levels keeps every level, the wide ones too: generator flag `pv.levelMix`)
    const keep = main.filter((it) => fitsAt([it], 2, ctx) || !!(it.q && it.q.pv && it.q.pv.levelMix));
    return keep.length >= 2 && keep.length * 2 >= main.length ? keep : main;
}

/**
 * The main section's bands: one per item kind, each with its own instruction (critic guided-r1:
 * "Circle the answer." over write-in items), every band WHOLE rows. The kinds with the most
 * problems get the rows first; a kind with fewer problems than one row is left for another page.
 * One kind (or kinds that share a line) is one band.
 */
function allocate(main, cols, mRows, skills) {
    const kinds = [];
    for (const it of main) {
        const k = itemInstructionKey(it) || '';
        let grp = kinds.find((x) => x.k === k);
        if (!grp) { grp = { k, items: [], at: kinds.length }; kinds.push(grp); }
        grp.items.push(it);
    }
    // A problem whose kind names no line of its own rides with a kind that does and draws the
    // same (a clock to read beside clocks to read); the rest keep a band of their own under the
    // neutral line (critic guided-r1: "Write the numbers in order." printed over a place-value
    // mat, a compare pair and a tens-and-ones frame).
    const blank = kinds.find((x) => !x.k);
    const named = kinds.filter((x) => x.k);
    if (blank && named.length) {
        const keep = [];
        for (const it of blank.items) {
            const home = named.find((g) => g.items.some((o) => itemKindSig(o) === itemKindSig(it)));
            if (home) home.items.push(it); else keep.push(it);
        }
        blank.items = keep;
        if (!keep.length) kinds.splice(kinds.indexOf(blank), 1);
    }
    const split = kinds.length > 1 && (/^default-/.test(instructionKeyOf(main, skills)) || kinds.some((x) => !x.k));
    if (!split) return [main.slice(0, mRows * cols)];
    let left = mRows;
    const out = [];
    for (const g of kinds.slice().sort((a, b) => b.items.length - a.items.length || a.at - b.at)) {
        const r = Math.min(left, Math.floor(g.items.length / cols));
        if (r > 0) { out.push({ at: g.at, k: g.k, items: g.items.slice(0, r * cols) }); left -= r; }
    }
    if (!out.length) return [main.slice(0, mRows * cols)];
    // Each band carries its kind's own line (the host stamps a mixed pool's items with one); the
    // band of problems with no line of their own the neutral one.
    return out.sort((a, b) => a.at - b.at).map((g) => Object.assign(g.items, { kindKey: g.k || neutralForKinds('default-write', g.items) }));
}

/**
 * The Review's title: "Review: <topic>" when it fits one line (measured by the bridge, input.titleLinesOf), else the fixed
 * "Review" (as the Pre-skill Check falls back to its fixed title) - a two-line title took the room of the Mixed Review band
 * (lf-roles critic r1 R9: growing_shape_patterns Review L lost its Mixed Review). A teacher's own title is kept.
 */
function reviewTitle(input, topic) {
    const h0 = input.header || {};
    if (h0.title === false) return '';
    if (typeof h0.title === 'string' && h0.title.trim()) return h0.title.trim();
    // decided at L, the widest title, so every size prints the SAME title (critic r2 N5, PT-FRM-6); a topic too long for one line
    // is shortened at a phrase break ("of", "in", "with", "to", "from", "for") until it fits, never dropped (critic r3 D4)
    const fits = (t) => typeof input.titleLinesOf !== 'function' || input.titleLinesOf(t, 'L') <= 1;
    let tp = topic;
    // (critic sizes r3 F2, H17: a closing "(standard algorithm)" is dropped before a phrase is cut, and "3-digit by 2-digit numbers" is
    // one phrase - a title never stops at "N-digit", which names no problem; with no whole phrase short enough it is "Review")
    if (!fits(`Review: ${tp}`)) tp = tp.replace(/\s*\([^()]*\)\s*$/, '') || tp;
    while (!fits(`Review: ${tp}`)) {
        const m = /^(.*\S)\s+(?:of|in|with|to|from|for|on|by)\s+.*$/.exec(tp);
        if (!m || m[1] === tp || /-digit$/i.test(m[1])) break;
        tp = m[1];
    }
    return fits(`Review: ${tp}`) ? `Review: ${tp}` : 'Review';
}

// lf-ops divship (lead 2026-11-13): the mult_facts array / Review work is PARKED - a Review whose main band is mult_facts keeps
// master's geometry and row heights exactly; the Review changes below hold for every other skill.
const isMultFacts = (it) => !!it && (it.skillRef ? it.skillRef.skillId === 'mult_facts' : /mult_facts(?!_)/.test(String(it.skill || '')));
const multMain = (pools) => (pools.main || []).some(isMultFacts);

function geometryAt(pools, input, mainCols = 0) {
    const ctx = ctxOf(input);
    const main = mainSet(pools.main || [], ctx);
    const earlier = pools.earlier || [];
    // the header the page prints: "Review: <topic>" of the skill under review, so a title that wraps to two lines takes
    // its line off the body here too (lf-roles: growing_shape_patterns L ran 1.3 mm over the body under a 2-line title)
    const skills0 = (input.skills || []).slice(0, 1);
    const topic = topicOf((skills0[0] || {}).iCan || '');
    const title = reviewTitle(input, topic);
    // the bridge measures it (input.titleLinesOf); a host with no measure keeps the old one-line budget
    const titleLines = !title ? 0 : typeof input.titleLinesOf === 'function' ? input.titleLinesOf(title) : 1;
    const frame = frameOf({ skills: skills0.length ? skills0 : input.skills || [], input: Object.assign({}, input, { header: Object.assign({}, input.header || {}, { titleLines }) }), tabId: 'Review 1', title, score: 1 });
    const m = bandMetrics(ctx, layoutHeader(frame.header));
    const bands = earlier.length ? 2 : 1;
    // A wrapped instruction takes its extra line off the page too.
    const wrap = stripExtraMm(ctx, '', instructionText(instructionKeyOf(main, input.skills), main))
        + (earlier.length ? stripExtraMm(ctx, 'Mixed Review:', instructionText(instructionKeyOf(earlier, input.skills), earlier)) : 0);
    const M = mainCols ? { cols: mainCols, h: hMinAt(main, mainCols, ctx) } : sectionFit(main, ctx);
    const E = sectionFit(earlier, ctx);
    const ceil = CEILING[ctx.size];
    // The earlier band may print fewer columns than it could, so a WHOLE row of it keeps the share
    // under 45% (a disks Review of three full-width charts takes a mixed row of 2, not 3).
    const eOpts = [];
    // Wave 1 lane D r12c (RUBRIC H13): an earlier step whose problems come in two widths (area
    // models of 1 x 2 and 1 x 3 parts at M) prints them in two groups under the band's one strip -
    // the narrow ones in whole rows of their columns, the full-width ones one a row - so a narrow
    // model never sits alone in a 185 mm cell (area_model_mult_hard Review M: "8 x 77", 31 % empty).
    const eSplit = splitByWidth(earlier, ctx);
    if (eSplit) {
        const Fn = sectionFit(eSplit.narrow, ctx);
        const hw = hMinAt(eSplit.wide, 1, ctx);
        for (let c = Fn.cols; c >= 2 && Number.isFinite(hw); c--) {
            const h = c === Fn.cols ? Fn.h : hMinAt(eSplit.narrow, c, ctx);
            if (Number.isFinite(h) && h > 0) eOpts.push({ c, h, hw, nMax: eSplit.narrow.length, wMax: Math.min(3, eSplit.wide.length) });
        }
    }
    const split = eOpts.length > 0;
    // Lane D restart r3 (R2-5, RUBRIC H13): an earlier step whose problems all fit two columns never
    // prints them one a row - "30 − 10 =" (62 mm) centred in a 185 mm cell left two 56 mm bands
    // (add_facts Review M, cells 10-12). One column stays for a pool of one problem (its only row).
    const oneColOk = E.cols < 2 || earlier.length < 2;
    // lf-ops r-review (RUBRIC H13 across the cell): an earlier step of STATIC-width problems (stacks) keeps its own columns
    // when fewer would only widen the cell round the same ink - mult_facts array Review S took the mixed band from 4 to 3
    // columns to fit a second row under the 45 % share, and every "47 - 6" stack sat in a 61.5 mm cell with a 19.7 mm
    // empty band (32 %). A narrower column count stays open while the widest problem still fills 70 % of the cell.
    const eStatic = !multMain(pools) && earlier.length > 0 && earlier.every((it) => { const fp = it && it.footprint; return !!fp && !fp.measure && !fp.factLike && !it.scalesWithCols && Number.isFinite(fp.wMm); });
    const eWMax = eStatic ? Math.max(...earlier.map((it) => it.footprint.wMm)) : 0;
    const widens = (c) => eStatic && c < E.cols && eWMax < 0.7 * cellWidthMm(c, LIVE_W_MM, ctx.look).inner;
    if (!split) for (let c = E.cols; c >= (oneColOk ? 1 : 2); c--) if (!widens(c)) eOpts.push({ c, h: c === E.cols ? E.h : hMinAt(earlier, c, ctx), hw: 0, nMax: Infinity, wMax: 0 });
    const availOf = (kindBands) => m.body - 2 - (bands + kindBands - 1) * m.strip - wrap;
    // What mr rows of the skill's own problems ARE: the bands allocate() prints (one per item
    // kind, whole rows), each row grouped by height and as tall as what it holds (H13). Heights
    // are the printed problems' own, so a pool of mixed heights (a place-value mat among one-line
    // frames) fills its page (critic guided-r1: 8 problems in the top half of a Review) and a
    // tall deal never runs over.
    const cache = new Map();
    const mainAt = (mr) => {
        if (!cache.has(mr)) {
            const gs = allocate(main, M.cols, mr, input.skills);
            let h = 0, n = 0;
            for (const gr of gs) {
                const g2 = groupByHeight(gr, M.cols);
                n += g2.length;
                for (let i = 0; i < g2.length; i += M.cols) {
                    const x = hMinAt(g2.slice(i, i + M.cols), M.cols, ctx);
                    h += Number.isFinite(x) && x > 0 ? x : M.h;
                }
            }
            cache.set(mr, { h, n, bands: Math.max(1, gs.length) });
        }
        return cache.get(mr);
    };
    const maxMr = Math.max(1, Math.ceil(main.length / Math.max(1, M.cols)));
    // Whole rows of each section, filling the page by each section's OWN row heights, up to the
    // ceiling. The earlier share never passes 45% (critic guided-r1: 86-89% on a disks Review, 67%
    // on mixed time): 20-45% when whole rows allow it, else any share up to 45% with one mixed
    // row, else no mixed row. The most items win; then the share nearest a third; then the
    // skill's own rows (main rows rank first).
    const search = (lo, needE, opts = eOpts) => {
        let best = { mRows: 1, eRows: 0, eWide: 0, eCols: E.cols, eh: E.h, ehw: 0, n: -1, d: 9 };
        for (const eo of (bands === 2 ? opts : [{ c: E.cols, h: E.h, hw: 0, nMax: Infinity, wMax: 0 }])) {
            for (let mr = 1; mr <= Math.min(20, maxMr); mr++) {
                const a = mainAt(mr);
                for (let er = 0; er <= (bands === 2 ? 10 : 0); er++) {
                    if (er * eo.c > eo.nMax) break;
                    for (let ew = 0; ew <= (bands === 2 ? eo.wMax : 0); ew++) {
                        const nE = er * eo.c + ew;
                        const n = a.n + nE;
                        const hE = er * eo.h + ew * eo.hw + (er && ew ? GRID_BORDERS_MM : 0);
                        if (n > ceil || a.h + hE > availOf(a.bands)) continue;
                        const share = n ? nE / n : 0;
                        if (share > 0.45 || (needE && (nE < 1 || share < lo))) continue;
                        const d = Math.abs(share - 1 / 3);
                        const better = n > best.n || (n === best.n && (d < best.d - 1e-9 || (Math.abs(d - best.d) < 1e-9 && mr > best.mRows)));
                        if (better) best = { mRows: mr, eRows: er, eWide: ew, eCols: eo.c, eh: eo.h, ehw: eo.hw, n, d };
                    }
                }
            }
        }
        return best;
    };
    let best = bands === 2 ? search(0.2, true) : search(0, false);
    if (best.n < 0 && bands === 2) best = search(0, true);
    // ROW-STRETCH CAP refill (critic lf-engine-rowcap-s2 F4): rows are drawn at their cap, so a page under its ceiling whose plan leaves
    // white under it takes the plan that prints MORE, the earlier share's 20 % floor giving way - only where the earlier step's rows are
    // no taller than the main ones (a long-division earlier row of 84-94 mm flipped div_facts_long's sizes: L 11 over M 10, SIZE-ORDER)
    if (bands === 2 && best.n > 0 && best.n < ceil && E.h <= M.h * 1.2) {
        const used = mainAt(best.mRows).h + best.eRows * best.eh + (best.eWide || 0) * (best.ehw || 0);
        if (availOf(mainAt(best.mRows).bands) - used > 0) { const alt = search(0, true); if (alt.n > best.n) best = alt; }
    }
    if (best.n < 0) best = search(0, false);
    if (best.n < 0) best = { mRows: 1, eRows: 0, eWide: 0, eCols: E.cols, eh: E.h, ehw: 0, n: M.cols };
    // lf-ops r-review: at S a static-width earlier step (stacks) may take a 5th column - narrower cells round the same ink, as
    // layout.js lets the Independent page (L1) - but only when that prints MORE problems (mult_facts touch Review S: 10 facts
    // + 5 stacks, where its own 4 columns held one row of 4 under the ceiling and the 3 it used to narrow to left 32 % beside
    // every stack). An equal count keeps the step's own columns.
    if (bands === 2 && !split && eStatic && ctx.size === 'S' && E.cols === AUTO_COLS.S && fitsAt(earlier, 5, ctx)) {
        const h5 = hMinAt(earlier, 5, ctx);
        if (Number.isFinite(h5) && h5 > 0) {
            const o5 = [{ c: 5, h: h5, hw: 0, nMax: Infinity, wMax: 0 }];
            let b5 = search(0.2, true, o5);
            if (b5.n < 0) b5 = search(0, true, o5);
            if (b5.n > best.n) best = b5;
        }
    }
    const kb = mainAt(best.mRows).bands;
    const avail = availOf(kb);
    return { n: best.n, cols: M.cols, eCols: best.eCols, mRows: best.mRows, eRows: best.eRows, eWide: best.eWide || 0, eSplit: split ? eSplit : null,
        rows: best.mRows + best.eRows + (best.eWide || 0), avail, h: M.h, eh: best.eh, ehw: best.ehw || 0, ctx, strip: m.strip, kindBands: kb };
}

/**
 * The Review's geometry. lf-ops divarray r2 (critic r1 D2; lead ruling 2026-11-13: mult_facts Review S with touch prints 16):
 * a band of SUPPORTED × facts at S may take another column count than its own best rate when that prints MORE problems on
 * the page with the Mixed Review band (touch: 5 x 2 facts + 5 stacks = 15 left a 30 % strip under the grid; 4 x 3 + 4 = 16
 * fills it). An equal count keeps the band's own columns; every other Review is as before.
 */
function geometry(pools, input) {
    const g = geometryAt(pools, input);
    const ctx = g.ctx;
    const main = pools.main || [];
    const xFacts = !multMain(pools) && ctx.size === 'S' && (pools.earlier || []).length > 0 && main.length > 0
        && main.every((it) => it && it.template === 'fact' && it.supportsBox && it.supportsBox.plan && /^(\*|×|x)$/.test(String(((it.q && it.q.cell && it.q.cell.payload) || {}).op || '')));
    // ROW-STRETCH CAP refill (critic lf-engine-rowcap-s2 F4): rows drawn at their cap leave the page's spare height white, so a Review
    // under its ceiling also tries ONE more main column where the problems fit it and takes it when that prints more (add_facts
    // Review M: 3 x 3 + 2 mixed = 11 under 100 mm of white; 4 x 2 + 2 x 2 = 12)
    if (!xFacts) {
        if (g.n >= (CEILING[ctx.size] || 12) || !main.length) return g;
        const c = g.cols + 1;
        if (c > 4 || !fitsAt(main, c, ctx)) return g;
        const alt = geometryAt(pools, input, c);
        return alt.n > g.n ? alt : g;
    }
    let best = g;
    for (const c of [5, 4, 3]) {
        if (c === g.cols || !fitsAt(main, c, ctx)) continue;
        const h = hMinAt(main, c, ctx);
        if (!(Number.isFinite(h) && h > 0)) continue;
        const alt = geometryAt(pools, input, c);
        if (alt.n > best.n) best = alt;
    }
    return best;
}

/** Enough of each pool that the plan can fill its bands with whole rows of each kind. */
export const PROBE = 24;

export function counts(pools, input) {
    const g = geometry(pools, input);
    const all = pools.main || [];
    // The main band is filled from a wider deal (the kinds are shared out in whole rows), the
    // plan printing only what it places.
    // An earlier step of two widths (r12c) takes its narrow and its full-width problems from a wider
    // deal, so each group can be filled; the plan prints only what it places.
    const eN = g.eRows * g.eCols + g.eWide;
    return { main: Math.min(all.length, Math.max(g.mRows * g.cols, 3 * g.mRows * g.cols)), earlier: g.eSplit ? Math.min(24, Math.max(eN, 3 * eN)) : eN };
}

export function plan(input = {}) {
    const ctx = ctxOf(input);
    const main = mainSet(poolItems(input, 'main'), ctx);
    const earlier = poolItems(input, 'earlier');
    const g = geometry({ main, earlier }, input);
    // The skill under review is the first listed (sources: the main pool first); a mixed pool's
    // items carry their sub-skills' ids, one of which can be the earlier step's (critic guided-r1:
    // a mixed place-value Review titled and footed by its Mixed Review skill).
    const mainSkills = (input.skills || []).slice(0, 1);
    const topic = topicOf(((mainSkills[0] || (input.skills || [])[0]) || {}).iCan || '');
    // Problems of like height share a row (H13: a 3-object count beside a 20-object count).
    const groups = allocate(main, g.cols, g.mRows, input.skills).map((gr) => Object.assign(groupByHeight(gr, g.cols), { kindKey: gr.kindKey }));
    const useM = groups.flat();
    // The mixed band's columns never exceed what it was dealt (one earlier problem is one full
    // row, never a problem beside a ruled empty cell, PT-ENG-7).
    let eCols, eRowsN, useE, useEW = [];
    if (g.eSplit) {
        // r12c: the narrow group in whole rows of its columns, the full-width group under it
        eCols = g.eCols;
        eRowsN = g.eRows;
        useE = eRowsN ? groupByHeight(g.eSplit.narrow.slice(0, eRowsN * eCols), eCols) : [];
        useEW = g.eSplit.wide.slice(0, g.eWide);
    } else {
        eCols = Math.max(1, Math.min(g.eCols, g.eRows ? Math.min(earlier.length, g.eRows * g.eCols) : g.eCols));
        eRowsN = g.eRows ? Math.floor(Math.min(earlier.length, g.eRows * g.eCols) / eCols) : 0;
        useE = eRowsN ? groupByHeight(earlier.slice(0, eRowsN * eCols), eCols) : [];
    }
    const n = useM.length + useE.length + useEW.length;
    // (the Score counts answer slots: a chart window scores its empty squares - critic r1 F6, paginate.js slotScore)
    const nScore = slotScore(useM) + slotScore(useE) + slotScore(useEW);
    const n0 = Math.max(1, Number(input.lesson) || 1);
    const frame = frameOf({ skills: mainSkills.length ? mainSkills : input.skills || [], input, tabId: `Review ${n0}`, title: reviewTitle(input, topic), score: nScore });
    const rowsOf = groups.map((gr) => Math.ceil(gr.length / g.cols));
    const rowsM = rowsOf.reduce((a, b) => a + b, 0);
    const rowsE = Math.ceil(useE.length / eCols);
    // Each section's rows as tall as its own problems, the page's spare height shared out in
    // proportion but never past CONTENT_FILL x the content (RUBRIC H13, one spare-height rule:
    // layout.rowGapFor); the rest stays under the grid. Extra bands (one per item kind) take
    // their strips out of the page first.
    const avail = g.avail + (g.kindBands - groups.length) * g.strip;
    const hM = g.h || avail / Math.max(1, rowsM + rowsE);
    const hE = g.eh || hM;
    // Every row as tall as what IT holds (H13): each band's rows measured, the page's spare
    // height shared out in proportion up to the fill limit of each row's content.
    const rowHs = (items, cols, fb) => {
        const out = [];
        for (let i = 0; i < items.length; i += cols) {
            const x = hMinAt(items.slice(i, i + cols), cols, ctx);
            out.push(Number.isFinite(x) && x > 0 ? x : fb);
        }
        return out;
    };
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    const hsM = groups.map((gr) => rowHs(gr, g.cols, hM));
    const hsE = useE.length ? rowHs(useE, eCols, hE) : [];
    const hsEW = useEW.length ? rowHs(useEW, 1, g.ehw || hE) : [];
    const used = hsM.reduce((t, a) => t + sum(a), 0) + sum(hsE) + sum(hsEW) + (useE.length && useEW.length ? GRID_BORDERS_MM : 0);
    const k = Math.max(1, Math.min(FILL_CAP, avail / Math.max(1, used)));
    // The band's cell: its rows' mean height, grown by the page's share, never past its shortest
    // row's fill limit when the rows are one height (rowShape shares it out when they are not).
    const cellOf = (hs, fb) => {
        if (!hs.length) return fb;
        const x = sum(hs) / hs.length;
        return Math.max(x, Math.min(x * k, rowLimit(Math.min(...hs))));
    };
    // div_facts critic r5 R5-2 (RUBRIC H13 on ink): a band of div_facts facts grows to at most FACT_ROOM x its rows' own
    // height (pads and tab keep-out included), never by the page's share - 26-33 mm rows held a 20 mm fact (35-40 %).
    // div_facts only: the passed fact Reviews keep their rows.
    // lf-ops r-review: a band of SUPPORTED facts (a mult_facts array / touch / skip page) is held the same way - its rows are
    // as tall as their pictures, and a page's spare height stretched a 9 x 7 array's row round a 2 x 5 one (32 % under it).
    const supportedFact = (it) => it.template === 'fact' && !!(it.supportsBox && it.supportsBox.plan) && !isMultFacts(it);
    const factBand = (gr) => gr.length > 0 && gr.every((it) => !!it && ((it.skillRef ? it.skillRef.skillId === 'div_facts' : /div_facts(?!_)/.test(String(it.skill || ''))) || supportedFact(it)));
    // (lf-placevalue pv debt: a band of `tightRows` in-place cells - layout.tightRows - keeps its rows' own height, never the
    // page's share: combine's two-line frames in 32-41 mm rows were 37-40 % empty under the answer line, read on the pixels, and
    // a one-line expand row at IN_PLACE_FILL still 32 % - its measured height already holds the pads; the rest stays under the grid)
    const tight = (gr, hs, c) => (tightRows(gr) && hs.length ? Math.min(c, sum(hs) / hs.length) : c);
    // (ROW-STRETCH CAP, layout.rowCapMm: a band of declared templates stops at what its rows draw + their writing room)
    const capped = (gr, cols, hs, c) => (hs.length ? Math.min(c, rowCapMm(drawnRowMm(gr, cols) || Math.max(...hs), gr)) : c);
    const cellsM = hsM.map((hs, gi) => capped(groups[gi], g.cols, hs, tight(groups[gi], hs, factBand(groups[gi]) && hs.length ? Math.min(cellOf(hs, hM), FACT_ROOM * (sum(hs) / hs.length)) : cellOf(hs, hM))));
    const cellM = cellsM[0] || hM;
    const cellE = capped(useE, eCols, hsE, tight(useE, hsE, cellOf(hsE, hE)));
    const cellEW = capped(useEW, 1, hsEW, tight(useEW, hsEW, cellOf(hsEW, g.ehw || hE)));
    const labels = labelStyleOf(ctx.look, input.labels);
    const shaped = (part, items, cols, rows, cellH) => {
        // Each row as tall as what IT holds (layout.rowShape).
        const shape = rows > 1 ? rowShape(items, cols, rows, cellH) : null;
        if (shape) { part.rowsTpl = shape.rowsTpl; part.height = `${shape.heightMm}mm`; }
        // ONE-ROW (layout.capRowsToInk, lf-roles r9): a band of column stories (two-step) keeps each row at its ink / 0.72, top-aligned
        // (multi_step_word (Visual) Review M / L: one story in a 185-210 mm cell, 34 % under it)
        if (items.length && items.every(isStoryWork)) {
            const held = capRowsToInk(items, cols, rows, part.height ? parseFloat(part.height) : rows * cellH, part.rowsTpl || '');
            if (held) Object.assign(part, { height: `${held.heightMm}mm`, rowsTpl: held.rowsTpl, cls: `${part.cls || 'fixed'} ${rows === 1 ? 'mq-onerow' : 'mq-inkrows'}` });
        }
        return part;
    };
    const sections = [];
    let start = 1;
    groups.forEach((gr, gi) => {
        sections.push({ kind: 'band', label: '', instr: instructionText(gr.kindKey || neutralForKinds(instructionKeyOf(gr, input.skills), gr), gr),
            content: shaped(gridPart(gr.map((it) => planItem(it, { cols: g.cols })), { cols: g.cols, rows: rowsOf[gi], cellH: cellsM[gi], labels, start }), gr, g.cols, rowsOf[gi], cellsM[gi]) });
        start += gr.length;
    });
    if (useE.length || useEW.length) {
        const allE = useE.concat(useEW);
        const parts = [];
        if (useE.length) parts.push(shaped(gridPart(useE.map((it) => planItem(it, { cols: eCols })), { cols: eCols, rows: rowsE, cellH: cellE, labels, start: useM.length + 1 }), useE, eCols, rowsE, cellE));
        if (useEW.length) parts.push(shaped(gridPart(useEW.map((it) => planItem(it, { cols: 1 })), { cols: 1, rows: useEW.length, cellH: cellEW, labels, start: useM.length + useE.length + 1 }), useEW, 1, useEW.length, cellEW));
        sections.push({ kind: 'band', label: 'Mixed Review:', instr: instructionText(instructionKeyOf(allE, input.skills), allE),
            ...(parts.length === 1 ? { content: parts[0] } : { contents: parts }) });
    }
    return assemble(ROLE_ID, input, frame, [{ sections }], {
        meta: { items: n, scoreOutOf: nScore, earlierShare: n ? (useE.length + useEW.length) / n : 0,
            fits: [{ cols: g.cols, rows: rowsM + rowsE + useEW.length, cellH: cellM, line: `Fits: ${g.cols} columns x ${rowsM} rows${rowsE ? ` + ${eCols} x ${rowsE} mixed` : ''}${useEW.length ? ` + 1 x ${useEW.length} mixed (full width)` : ''}, ${n} per page.` }] },
    });
}

export default { ROLE_ID, sources, measureCols, counts, plan };

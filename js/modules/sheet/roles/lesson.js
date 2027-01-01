// js/modules/sheet/roles/lesson.js
// THE LESSON (design/LESSONS_VISION.md, type 1: one lesson per skill). A lesson is a PACKET of
// sheets - this module draws its first sheet and names the parts that follow:
//
//   Page 1, the ANCHOR CHART (owner ruling 2026-09-25: "the I Do example should be like an anchor
//   chart they can use for the rest of the problems"; PAGE_TYPES 7.2). Standalone: title and tab,
//   no Name, Date or Score (nothing is written on it, PT-FRM-4), its own key (PT-KEY-7).
//     panels        ONE worked problem of the skill, one panel per step (2 x 2, or full-width rows
//                   for 2-3 steps): a big step header - the numeral in its circle, the action icon
//                   (lesson-icons.js), the step's name - then the problem's own cell drawn as it is
//                   after that step (P-LC-9: the newest marks grey, earlier ones black; the
//                   template's own `stepState`, the S5 anchor renderer's approach; rounding is drawn
//                   here), then the provider's words for THIS problem. The drawing is enlarged to its
//                   panel (PT-ANC-1's poster exception), never shrunk.
//     Say:          the oral frame filled with the example's numbers (P-17, BD-8)
//     Rule:         the lesson's chant, where it has one ("Top too small? Take a ten!")
//   Page 2 on, the LESSON SHEET (full header, lettered and scored):
//     Vocabulary:   the lesson's words (at most 3, P-LG-6), each matched to its line-art picture:
//                   "Draw a line to match." The key draws the lines.
//     Remember:     the one concept the skill leans on ("1 ten is 10 ones.")
//     Warm-up:      the prerequisite SKILLS, one or two quick items each from the skill's own
//                   generator (host: generateQuestionFor), side by side (or one full-width row each
//                   when a cell is too wide for half the page), each with its library instruction
//     Guided Practice: "we do": 2-3 cells of the skill beside the chart's Steps (the same numerals,
//                   icons and step names), cell 1 with the first step traced in grey, the others
//                   with the step's hints only (P-LC-7); unlabelled, unscored
//     Independent Practice: whole rows of the skill filling the page the Guided band ends on
//   Bands are content-sized and never split (PG-21); a band that does not fit starts the next page
//   under the continuation header, and the spare height goes back into the bands' cells.
//
//   The parts that follow (the host builds them through their own roles, PT-PKT-1):
//     Independent pages x N (roles/independent.js) - massed practice with the chart's step strip
//     Mixed practice (roles/mixed-practice.js) - optional, the skill with earlier skills
//
//   INK-30 (owner ruling 2026-09-25, lesson pages only): the step numerals, their circles and the
//   icons are drawn in the lesson accent (`--mq-lesson-accent`, `data-mq-accent`); everything else,
//   every cell and every answer, stays black, white and one grey.
//
// Every sheet of the packet carries the same "I Can" title (PT-PKT-2) and the lesson's TAGS in
// the teacher footer: the skill id, its grade, its CCSS code and its Essential Elements, from
// js/modules/standards.js (the host passes them; HD-30: codes appear nowhere else).
//
// Protocol (roles/compose.js): sources, measureCols, counts, extras (the drawn blocks the host
// measures), plan. Pure module (SCC-01): no window, no DOM, no Math.random, no app import.

// Lessons-phase0 0.5 (design/LESSON_LIBRARY_PLAN.md §8c, lead decision D2): the page builders live in
// sheet/lesson-pages/* (the chart, the sheet's bands, the Independent rows, the strip) and the archetype
// drawings and cases in sheet/lesson-arch/*; this role composes them into the packet's chart and lesson
// sheet. The lesson sheet's bands and any further lesson part come from the registry
// (lesson-pages/index.js), so a new page job registers itself there without editing this file. The
// role's earlier exports are re-exported below, unchanged.

import { ctxOf, frameOf, layoutHeader, bandMetrics, assemble, poolItems, labelStyleOf, stringsOf, stripWrapMm, stripExtraMm, instructionText, instructionKeyOf } from './compose.js';
import { workedStepsOf, lessonChartAllowed } from '../anchors.js';
import { CASE_TESTS } from '../lesson-arch/index.js';
import { hopsSvg } from '../lesson-arch/fact.js';
import { isRound, roundLineSvg, roundLineMm, roundLinePad } from '../lesson-arch/line.js';
import { isWordBar, chartStepsOf } from '../lesson-arch/story.js';
import { winShare } from '../lesson-arch/grid.js';
import { EXAMPLE_KEYS, reflowsAt, stateGroups, kindOf, generalStep, namedSteps, stepMarker, phase0On, stripStepsFor } from '../lesson-pages/common.js';
import { pickExample, lessonExample, pickSecond, otherExamples, chartLayout, stateItems, finalItems, secondItems, sameFactForms, chartPage } from '../lesson-pages/chart.js';
import { vocabItem, vocabOrder } from '../lesson-pages/vocab.js';
import { warmShape } from '../lesson-pages/warm-up.js';
import { pickWeDo, stepsItem } from '../lesson-pages/we-do.js';
import { stripHtml, stripItem, independentBand } from '../lesson-pages/practice.js';
import { sheetBands, lessonPart } from '../lesson-pages/index.js';
import { VOCAB_MIN, ROWFIT_SLACK_MM, BAND_SLACK_MM, rowFits, bandFails } from '../part-opts.js';
import { slotScore } from '../paginate.js';
import { rowCapMm, LIVE_W_MM } from '../layout.js';

// (The role's earlier exports, now homed in the builders.)
export { reflowsAt, winShare, CASE_TESTS, pickExample, pickSecond, otherExamples, pickWeDo, stateGroups, hopsSvg, roundLineSvg, roundLineMm, roundLinePad };
export { kindOf, generalStep, namedSteps, stepMarker, chartLayout, stateItems, finalItems, secondItems, stripHtml, stripItem, vocabOrder, vocabItem, stepsItem };

export const ROLE_ID = 'lesson';
/**
 * The lesson skill's cells are drawn as Guided cells (level 2-3: heads, grey boxes) as well as
 * Independent ones, so they are measured at their tallest; a Warm-up cell is drawn at level 1.
 */
export const MEASURE_LEVEL = (poolId) => (poolId === 'main' || poolId === 'xtries' ? 3 : 1);
export const PROBE = 16;

/* ============================================================================ the pools */

/** The lesson skill ('main') and one pool per prerequisite skill ('w0', 'w1'). */
export function sources(skills, helpers = {}) {
    const main = skills[0];
    const pre = ((helpers.lesson && helpers.lesson.warmSkills) || []).slice(0, 2);
    // Lessons r3: an example case the main pool rarely deals (a 0 in the ones AND a one-place
    // bottom number; a number in the 90s) gets a pool of its own, dealt to the case's `ref`
    // floors (print-sheet.js refAccepts) - the chart's other examples come from it.
    const data = helpers.lesson && helpers.lesson.data;
    // (lesson 2 E24b / E31, lead's order 2026-11-08: a main ref with a `hardAvoid` - lesson 2 alone - gives its case pools the
    // WHOLE main ref, its avoid keys and hard bounds too, so a case example is never a fact the pack spent; absent: as before)
    const caseRef = (k) => (Array.isArray(main.hardAvoid) ? [Object.assign({}, main, data[k].ref)] : null);
    const extra = ['example', 'tries', ...EXAMPLE_KEYS].filter((k) => data && data[k] && data[k].ref).map((k) => caseRef(k) ? { id: `x${k}`, skills: caseRef(k) } : ({
        id: `x${k}`, skills: [Object.assign({ categoryId: main.categoryId, skillId: main.skillId }, main.opts ? { opts: main.opts } : {}, main.seedShift ? { seedShift: main.seedShift } : {}, main.minTop !== undefined ? { minTop: main.minTop } : {}, main.maxTop !== undefined ? { maxTop: main.maxTop } : {},
            // (a refreshed part avoids every other part's problems, its case pools too: LR-18)
            Array.isArray(main.avoidTexts) ? { avoidTexts: main.avoidTexts } : {}, data[k].ref)],
    }));
    return [{ id: 'main', skills: [main] }, ...pre.map((s, i) => ({ id: `w${i}`, skills: [s] })), ...extra];
}

export const measureCols = () => [1, 2, 3, 4];

export function counts(pools, input) {
    const shape = warmShape(pools, input);
    // div_facts (one-number facts): the lesson sheet's Independent rows reach 18 at S (critic R3
    // N-3), so the main pool deals enough for the example, the Guided set and 18 more.
    const mainPool = pools.main || [];
    const divFacts = mainPool.length > 0 && mainPool.every((it) => it.q && it.q.divForm);
    const out = { main: divFacts ? PROBE + 12 : PROBE };
    for (const [id, s] of Object.entries(shape)) out[id] = s.k * (s.rows || 1);
    // (split rows per kind may fall back to the shared row in `plan`: deal enough for either)
    if (Object.values(shape).some((s) => s.split)) for (const [id, s] of Object.entries(warmShape(pools, Object.assign({}, input, { _warmShared: true })))) out[id] = Math.max(out[id] || 0, s.k * (s.rows || 1));
    for (const id of Object.keys(pools)) if (/^x/.test(id)) out[id] = id === 'xtries' ? 6 : 3;   // (`tries`: three Guided facts the chart does not work)
    return out;
}

/**
 * The lesson data with its Rule (chant) and Remember line taken from what the page DEALS (round-cap r3, lf-placevalue critic
 * live1 r2 N6: "Rule: Every box gets a digit." printed over words written on a line, "Remember: A number name says the
 * hundreds, then the rest." over two-digit numbers). Where the lesson routine asks (`ruleFromItems`), the worked example's
 * provider strings give them for its kind - `lessonRule` the chant ('' = none), `remember` the first concept; the Guided cells
 * are the example's kind (we-do.js, compose.js oneKindFirst), so both fit every item they sit over. Any other lesson: as it was.
 */
export function fitLessonData(data, example) {
    if (!data || !data.ruleFromItems || !example) return data;
    const s = stringsOf(example) || {};
    const out = Object.assign({}, data);
    if (typeof s.lessonRule === 'string') out.chant = s.lessonRule;
    if (typeof s.remember === 'string') out.concepts = s.remember ? [{ id: 'kind', text: s.remember }, ...(data.concepts || []).slice(1)] : [];
    // (`lessonSteps`: the step list's words for this kind, on the routine's own icons - compare with decimals)
    if (Array.isArray(s.lessonSteps) && Array.isArray(data.steps)) {
        out.steps = data.steps.map((st, i) => (s.lessonSteps[i] ? Object.assign({}, st, { text: s.lessonSteps[i] }) : st));
        out.concepts = out.concepts.slice(0, 1);
    }
    return out;
}

/* =========================================================================== the extras */

/**
 * The lesson data the chart and the We Do band read. A skill with NO lesson data (the fallback lesson) whose example
 * draws wider than half the page (footprint maxCols 1, or wMm past 93 mm: a row of ten, the whole number chart) takes
 * the full-width chart rows of `chartWide`, as an authored lesson would (lf-builds chart_120 fix, ws-cell-checks
 * OVERFLOW on lesson {band: 10} / {grid: rows} / {grid: whole}: a 170 mm row of ten was drawn in a 92 mm panel and beside
 * the Steps). Authored lesson data decides chartWide itself and is returned unchanged.
 */
function chartDataOf(data, example) {
    if (!example) return data;
    const fp = example.footprint || {};
    const full = fp.maxCols === 1 || Number(fp.wMm) > 93;
    // (CHART-CLIP: four rounding panels, each a numeral over its number line, are taller than the page: the last line's end
    // labels ran under the Say band. The "look" step joins the step it prepares, so three panels hold the four steps.)
    if (!data) return full ? { chartWide: true, chartRow: false, ...(isRound(example) ? { chartMaxStates: 3 } : {}), ...(example && example.template === 'pv-times' ? { chartStack: true } : {}) } : data;
    // (an authored record decides chartWide itself; a drawing too wide for a half panel is chart.js chartPage's to see -
    // chartFull - CELL-FITS 2026-11-20); a template that knows its drawing is wider than a chart row's half says so itself
    // (`footprint.chartWide`: two 7-digit numbers ran the step words off the page)
    if (fp.chartWide && !data.chartWide) return Object.assign({}, data, { chartWide: true, chartRow: false });
    return data;
}

/**
 * The blocks the host measures before the plan (compose.js protocol): the anchor chart's panels
 * and drawings, the vocabulary match, the Steps zone and the practice pages' step strip. The
 * example is chosen here and again in `plan` by the same deterministic rule.
 */
export function extras(input = {}) {
    const lesson = input.lesson || {};
    const data0 = lesson.data || null;
    const main = poolItems(input, 'main');
    const ex = lessonExample(input, data0, lesson.variant);
    const data = chartDataOf(fitLessonData(data0, ex), ex);
    // (a bar story with the lesson's own chart steps: the Steps zone and strip name those steps)
    const steps = ex ? (data && Array.isArray(data.chartSteps) && isWordBar(ex) ? chartStepsOf(ex, data) : workedStepsOf(ex)) : [];
    const out = [];
    // (lf-ops A28: a provider with `lessonChart: false` keeps its Steps zone and strip but draws no anchor chart)
    if (ex && lessonChartAllowed(ex)) out.push(...stateItems(ex, data));
    const { ex2, ex3, ex4 } = otherExamples(input, ex, data);
    if (ex2 && lessonChartAllowed(ex2) && !(data && data.timesTable)) out.push(...secondItems(ex2));
    // Lessons r2-r3: the other examples whole (the chart shows them when the second example's row
    // of states does not fit), the third and fourth cases where the lesson names them (rounding:
    // ends in 5; the 90s round up to 100).
    const lab = (k) => (data && data[k] && data[k].label) || '';
    // div_facts Mix (critic R1 D7): the chart shows the example's ONE fact in the other two
    // forms it deals ("the same fact, written another way"), so every form on the practice pages
    // has been modelled.
    const mixFinals = ex && !ex2 && ex.q && ex.q.divMix ? sameFactForms(ex) : [];
    out.push(...finalItems(mixFinals.length ? mixFinals : [{ it: ex2, label: lab('second') }, { it: ex3, label: lab('third') }, { it: ex4, label: lab('fourth') }].map((x) => (data && data.timesTable ? Object.assign(x, { table: data.timesTable }) : x))));
    // (lf-partopts: `lesson.partN.vocab` - the teacher's word count, 0 = no Vocabulary band; absent: the lesson's own)
    const vN = lesson.partN && Number.isFinite(lesson.partN.vocab) ? lesson.partN.vocab : null;
    // (at 0 the full match is still measured, flagged off: the Parts table probes the words back - roles/lesson.js sheetOffers)
    const v = vocabItem(data && data.vocab && vN !== null && vN > 0 ? data.vocab.slice(0, vN) : data && data.vocab, input.seed);
    if (v && vN === 0) v.lessonVocabOff = true;
    if (v) out.push(v);
    // (critic A r2 N2: Remember off takes the rule with it - the chant under the Steps list is the same rule; lesson.partN)
    const remOff = !!(lesson.partN && lesson.partN.remember === false);
    // (the zone and the strip stand beside the OTHER items: never the example's own numbers - critic r1 F5, stripStepsFor)
    const zSteps = stripStepsFor(ex, steps, data);
    if (zSteps.length) { out.push(stepsItem(remOff && data ? Object.assign({}, data, { chant: '' }) : data, zSteps)); out.push(stripItem(data, zSteps)); }
    // The Independent rows are drawn at level 1, but the pool was measured at the Guided cells'
    // level 3 (heads, grey boxes): a level-1 twin of each item is measured for the rows' height.
    // (a times-table fact written across is drawn there without the empty height a practice cell holds under it: held, it was the
    // row that fell off the lesson sheet at L)
    const tight = (it) => (data && data.timesTable && it.q && it.q.cell && it.q.cell.template === 'fact' && typeof it.render === 'function'
        ? { render: (...a) => String(it.render(...a)).replace(/min-height:[\d.]+em;/, '') } : {});
    for (const it of main) if (it !== ex) out.push(Object.assign({}, it, tight(it), { measured: null, measureLevel: 1, lessonIndepOf: it, pool: 'extra' }));
    return out;
}

/* ============================================================================== the plan */

export function plan(input = {}) {
    // A part the registry adds (lesson-pages/index.js registerLessonPart, role 'lesson'): its own builder.
    const asked = input.lesson && input.lesson.part;
    const own = asked && !OWN_PARTS.has(asked) ? lessonPart(asked) : null;
    if (own && typeof own.plan === 'function') return partPlan(own, input);
    // Warm-up rows per item kind (critic SU-C r2 N2): when split rows would push the sheet onto
    // another page, the shared row is kept (the page count never grows for the split).
    // (lf-partopts §8: the values each lesson-sheet part may take on THIS sheet - probed first, the plan drawn last, so a
    // probe leaves nothing behind on the items the plan draws)
    const part = (input.lesson && input.lesson.part) || 'all';
    const offer = !input._probe && part !== 'chart' ? sheetOffers(input) : null;
    const p = planMain(input);
    if (offer && p.meta) p.meta.partOffer = offer;
    return p;
}

function planMain(input) {
    const p1 = planOnce(input);
    if (!p1._warmSplit || input._warmShared) return p1;
    const p0 = planOnce(Object.assign({}, input, { _warmShared: true }));
    return (p1.pages || []).length > (p0.pages || []).length ? p0 : p1;
}

/* ============================================================ lf-partopts: what each sheet part may offer */

/** The lesson-sheet parts the teacher may change (design/partopts/DESIGN.md §3, §8b). */
const SHEET_PARTS = ['vocab', 'remember', 'wedo', 'rows'];
/** True when the teacher changed a part of the lesson SHEET (the chart, Practice and Mixed are other pages). */
export const sheetChanged = (partN) => !!partN && SHEET_PARTS.some((k) => partN[k] !== undefined);
/** The fewest share of a sheet page its blocks must use (EB-PAGE: 30 % empty fails; the last of 2+ pages: H5, half used). */
// (the plan's used share is read against its budget (232 mm on A4), EB-PAGE's against the printed body (239 mm), so a plan reads
// ~0.025 fuller than its print; since lf-engine fillfix (2026-11-20) the used height itself matches print - the strips counted as
// they print, ws-partopts-unit FILL-PRINT. Re-derived on that planner's sweep of 810 sheets (677 of one page): no sheet planned
// 0.74 or more prints a 30 % foot (the highest-planned that does: follow_given_rule M rows 0, 0.738), and 0.74 keeps every good
// sheet planned over it (sub_1m_no_regroup M Vocabulary off + rows 0, 0.743; add_wp_10_plain L, 0.758, which master's 0.76
// refused). design/partopts/DESIGN.md §8d has the numbers; ws-partopts-unit FILL-BT pins 0.73 and 0.75 as FAILs.)
export const SHEET_FILL_MIN = 0.74;
/** The row test's plan-to-print margin (EB-ROWFIT): part-opts.js ROWFIT_SLACK_MM (DESIGN §8d; ws-partopts-unit ROWFIT-BT pins it). */
export { ROWFIT_SLACK_MM };
export const SHEET_LAST_FILL_MIN = 0.55;
/** The most a changed sheet's We Do band may stand over its cells' content height (EB-BAND, div_facts at M and L). */
export const WEDO_STRETCH_MAX = 1.3;
/** A planned cell's EB-BAND key: the template, the columns it was measured at, its height to the mm (the unit gate's excuse key). */
const bandKey = (c) => `${c.tmpl}|${c.cols}|${Math.round(c.hMm)}`;
/** The cells of a plan that would fail EB-BAND (part-opts.js bandFails on the bridge's measured neededMm). */
const bandBad = (pl) => ((pl && pl.meta && pl.meta.cellBands) || []).filter((c) => c.fails);
const fillOk = (pl, stdBad) => {
    // (a We Do band stretched far past its cells' content - by the Steps beside it - leaves a 30 % band in its cells, H13)
    if (pl && pl.meta && pl.meta.weDoStretch > WEDO_STRETCH_MAX) return false;
    // (A r3, EB-BAND: no planned cell whose empty band under its ink would reach 30 % - a cell the STANDARD sheet already draws
    // the same (template, columns, height) with that band is the standard's own, as the unit gate excuses it)
    if (bandBad(pl).some((c) => !(stdBad && stdBad.has(bandKey(c))))) return false;
    // (critic A r2 N1, EB-ROWFIT: a sheet with no lesson rows whose foot still holds one row and its band head is not offered -
    // the freed height goes to rows, or the value is not on the stepper; part-opts.js rowFits, the unit gate's own predicate)
    const mt = (pl && pl.meta) || {};
    if (!(mt.independent > 0) && rowFits(mt.sheetFreeMm, mt.indepRowMm, ROWFIT_SLACK_MM)) return false;
    const f = (pl && pl.meta && pl.meta.sheetFill) || [];
    return f.length > 0 && f.every((v, i) => v >= (f.length > 1 && i === f.length - 1 ? SHEET_LAST_FILL_MIN : SHEET_FILL_MIN));
};

/**
 * For the teacher's counts as they stand (`lesson.partN`), the values each sheet part may take with the others held: a value
 * is offered only where the sheet it plans fills its page (every page at least SHEET_FILL_MIN used, a last page of two or
 * more at least SHEET_LAST_FILL_MIN - no near-empty foot, no stub page), prints the count asked, and - for fewer, wider
 * We Do or lesson-row cells - keeps each cell's ink at least half its width (EB-SIDE). The part's own auto value (what it
 * prints when the teacher leaves it) is always offered. Returns {vocab, remember, wedo, rows} - each {dflt, values, canOff}.
 */
function sheetOffers(input) {
    const lesson = input.lesson || {};
    const base = Object.assign({}, lesson.partN || {});
    const run = (pn) => {
        const keep = Object.fromEntries(Object.entries(pn).filter(([, v]) => v !== undefined));
        return planMain(Object.assign({}, input, { _probe: true, lesson: Object.assign({}, lesson, { partN: Object.keys(keep).length ? keep : undefined }) }));
    };
    const without = (p) => { const o = Object.assign({}, base); delete o[p]; return o; };
    // (A r3: the standard sheet's own EB-BAND cells - excused, as the unit gate excuses them)
    const stdBad = new Set(bandBad(run({})).map(bandKey));
    const ok = (pl) => fillOk(pl, stdBad);
    const out = {};
    const data = lesson.data || null;
    // Vocabulary: 0 (the band off) .. the lesson's words
    const W = data && Array.isArray(data.vocab) ? Math.min(3, data.vocab.length) : 0;
    if (W > 0) {
        const vals = [];
        // (critic A r2 N4: a match of one pair is no task - 1 word is never offered where the lesson has more)
        const lo = W >= VOCAB_MIN ? VOCAB_MIN : 1;
        for (let v = 0; v < W; v++) { if (v > 0 && v < lo) continue; const pl = run(Object.assign(without('vocab'), { vocab: v })); if (ok(pl)) vals.push(v); }
        vals.push(W);
        out.vocab = { dflt: W, values: vals.filter((v) => v >= lo), canOff: vals.includes(0) };
    }
    // Remember: on / off
    if (data && data.concepts && data.concepts[0]) {
        const pl = run(Object.assign(without('remember'), { remember: false }));
        out.remember = { dflt: 1, values: [1], canOff: ok(pl) };
    }
    // We Do: 0 (the band off), 1 .. the cells that fit
    const a = run(without('wedo'));
    const K = (a.meta && a.meta.guided) || 0;
    if (K > 0) {
        const vals = [];
        for (let k = 0; k < K; k++) {
            const pl = run(Object.assign(without('wedo'), { wedo: k }));
            if (ok(pl) && pl.meta.guided === k && (k === 0 || pl.meta.weDoSideOk !== false)) vals.push(k);
        }
        vals.push(K);
        out.wedo = { dflt: K, values: vals.filter((v) => v > 0), canOff: vals.includes(0) };
    }
    // Lesson practice rows: 0 (none) .. the rows that fit
    const r = run(without('rows'));
    const per = (r.meta && r.meta.partFit && r.meta.partFit.perRow) || 1;
    const R = Math.round(((r.meta && r.meta.independent) || 0) / per);
    if (R > 0) {
        const vals = [];
        for (let k = 0; k < R; k++) { const pl = run(Object.assign(without('rows'), { rows: k })); if (ok(pl) && Math.round((pl.meta.independent || 0) / per) === k) vals.push(k); }
        vals.push(R);
        out.rows = { dflt: R, values: vals.filter((v) => v > 0), canOff: vals.includes(0), perRow: per };
    } else out.rows = { dflt: 0, values: [], canOff: true, perRow: per, none: true, noRoom: !((r.meta && r.meta.partFit && r.meta.partFit.rows) > 0) && !(r.meta && rowFits(r.meta.sheetFreeMm, r.meta.indepRowMm, ROWFIT_SLACK_MM)) };
    return out;
}

/** The planned cells of grids {grid, items, cols}: each cell's height (the grid's, as grown) and the empty band under its ink. */
function cellBandsOf(list) {
    const out = [];
    for (const bc of list) {
        if (!bc || !bc.grid) continue;
        const H = parseFloat(bc.grid.height) / (bc.grid.rows || 1);
        if (!(H > 0)) continue;
        for (const it of bc.items || []) {
            const mm = it && it.measured && it.measured[bc.cols];
            if (!mm || !(mm.neededMm > 0)) continue;
            const below = H - mm.neededMm;
            // (the printed band reads up to ~1 mm wider than planned near the line: BAND_SLACK_MM, DESIGN §8d)
            out.push({ tmpl: it.template || '', cols: bc.cols, hMm: +H.toFixed(1), belowMm: +below.toFixed(1), fails: bandFails(below + BAND_SLACK_MM, H) });
        }
    }
    return out;
}

/** The parts this role plans itself ('all' draws the chart and the sheet, as before). */
const OWN_PARTS = new Set(['all', 'chart', 'sheet']);
/** How far a band may grow (a share of its height) on a sheet whose parts the teacher changed (lf-partopts §8b): not at all -
 * the cells' own measured room is their room; the page fills with whole rows or the value is not offered. */
export const SHEET_GROW_CAP = 0.1;

/** A registered lesson part's plan: its pages in the lesson's frame (title, tab = the part's name, tags). */
function partPlan(def, input) {
    const ctx = ctxOf(input);
    const lesson = input.lesson || {};
    const target = input.targetSkill ? [input.targetSkill] : (input.skills || []).slice(0, 1);
    const frame = frameOf({ skills: target, input, tabId: def.name, score: 0, footerLeft: lesson.tagLine });
    const pages = def.plan(input, ctx, frame) || [];
    const p = assemble(ROLE_ID, input, frame, pages, { scaffoldLevel: 1, meta: { part: def.id, items: 0, fits: [{ cols: 1, rows: pages.length, line: `Fits: ${def.name} on ${pages.length} page${pages.length === 1 ? '' : 's'}.` }] } });
    p.cls = [p.cls || '', 'mq-lesson'].filter(Boolean).join(' ');
    return p;
}

function planOnce(input = {}) {
    const ctx = ctxOf(input);
    const lesson = input.lesson || {};
    const data0 = lesson.data || null;
    const main = poolItems(input, 'main');
    const example = lessonExample(input, data0, lesson.variant);
    const data = chartDataOf(fitLessonData(data0, example), example);
    const exSteps = example ? stripStepsFor(example, workedStepsOf(example), data) : [];
    const target = input.targetSkill ? [input.targetSkill] : (input.skills || []).slice(0, 1);
    const extrasList = input.extras || [];
    const states = extrasList.filter((x) => x.lessonState !== undefined);
    const draws = extrasList.filter((x) => x.lessonDraw !== undefined);
    const second = extrasList.filter((x) => x.lessonSecond !== undefined);
    // The host draws the chart and the lesson sheet as two sheets (lessons r1: the chart is L at
    // every size): `lesson.part` = 'chart' | 'sheet' ('all' draws both, as before).
    const part = lesson.part || 'all';
    const { ex2: example2, ex3: example3, ex4: example4 } = otherExamples(input, example, data);
    const finals = extrasList.filter((x) => x.lessonFinal !== undefined);
    // (lf-partopts: Vocabulary 0 - the match is measured but not drawn; a count under the measured one draws on its height)
    const vN0 = lesson.partN && Number.isFinite(lesson.partN.vocab) ? lesson.partN.vocab : null;
    const vocab = vN0 === 0 ? null : extrasList.find((x) => x.lessonVocab);
    const stepsZone = extrasList.find((x) => x.lessonSteps);
    const labels = labelStyleOf(ctx.look, input.labels);
    const tabId = `Lesson ${lesson.number || 1}`;
    const probeFrame = frameOf({ skills: target, input, tabId, score: 1, footerLeft: lesson.tagLine });
    const m = bandMetrics(ctx, layoutHeader(probeFrame.header));
    const mCont = bandMetrics(ctx, layoutHeader(probeFrame.header), { cont: true });

    /* ---- the sheet's bands, in the registry's order (lesson-pages/index.js): Vocabulary + Remember,
       Warm-up (the prerequisite skills side by side), Guided Practice ("we do") beside the Steps */
    const env = {
        input, ctx, m, mCont, data, labels, main, example, example2, example3, example4, exSteps, extrasList, vocab, stepsZone,
        groups: [], letter: 1, warmCount: 0, weDo: [], warm: { halves: [], shape: {} },
    };
    for (const b of sheetBands()) b.build(env);
    const { groups, letter, warmCount, weDo } = env;
    const { halves, shape } = env.warm;

    /* ---- the Remember strip gives way when it alone pushes the Guided band overleaf */
    const total = groups.reduce((a, g) => a + g.h, 0);
    const bandSizes = { budget: +m.budget.toFixed(1), bands: groups.map((g) => [String((g.sections[0] && g.sections[0].label) || (g.sections[0] && g.sections[0].parts && g.sections[0].parts[0] && g.sections[0].parts[0].label) || '?'), +g.h.toFixed(1)]) };
    const remember = groups.find((g) => g.sections[0] && g.sections[0].label === 'Remember:');
    if (remember && total > m.budget && total - remember.h <= m.budget) groups.splice(groups.indexOf(remember), 1);

    /* ---- pack the bands onto pages (PG-21: a band is never split) */
    const pages = [];
    let cur = { sections: [], used: 0, budget: m.budget, grows: [] };
    const VOCAB_PAD_MM = 6, VOCAB_ZOOM_MIN = 0.75;
    pages.push(cur);
    for (const g of groups) {
        if (cur.used && cur.used + g.h > cur.budget) { cur = { sections: [], used: 0, budget: mCont.budget, grows: [] }; pages.push(cur); }
        cur.sections.push(...g.sections);
        cur.used += g.h;
        if (g.grow) cur.grows.push(g.grow);
    }

    /* ---- Independent Practice: whole rows filling the last page (PT-OPN-7, H5; lesson-pages/practice.js) */
    if (vocab) vocab.zoom = 0;   // (a plan starts at full size: N1 below)
    let indep = independentBand({ input, ctx, m, data, main, example, example2, example3, example4, weDo, extrasList, cur, labels, letter });
    // (critic r2 N1: a lesson sheet never drops its Independent Practice row - the Score and the pupil's own work - for a
    // few millimetres: the Vocabulary match on that page is drawn smaller, down to VOCAB_ZOOM_MIN, to make room for one
    // row; only when that is not enough does the row go. A sheet whose row fits is unchanged. LR-17b: only on a lesson
    // record with `vocabZoom` whose Prerequisite Check is live - phase0On; every other packet prints as master did.)
    const vocabG = vocab && phase0On(data, 'vocabZoom') ? groups.find((g) => g.sections[0] && g.sections[0].label === 'Vocabulary:' && cur.sections.includes(g.sections[0])) : null;
    if (!indep.length && cur.indepShort > 0 && vocabG && vocabG.grow) {
        const content = Math.max(1, vocabG.grow.h - VOCAB_PAD_MM);
        const z = Math.floor((1 - (cur.indepShort + 1) / content) * 20) / 20;
        if (z >= VOCAB_ZOOM_MIN) {
            const save = vocabG.grow.h - (content * z + VOCAB_PAD_MM);
            const vg = vocabG.grow.grid[0];
            vg.height = `${Math.round((vocabG.grow.h - save) * 100) / 100}mm`;
            vocab.zoom = z;
            vocabG.grow.h -= save;
            cur.used -= save;
            indep = independentBand({ input, ctx, m, data, main, example, example2, example3, example4, weDo, extrasList, cur, labels, letter });
        }
    }

    /* ---- the spare height of a page goes back into its grids (at most a quarter of a cell) */
    // Lessons r1: a page with no Independent rows (they did not fit) shares its spare height more
    // widely - the vocabulary, the Warm-up and the Guided cells each up to about a third - so the
    // sheet never ends on a blank band above the footer.
    const noRows = indep.length === 0;
    for (const pg of pages) {
        const spare = pg.budget - pg.used;
        const wide = noRows || !!(data && data.growAll);
        const grows = pg.grows.filter((g) => g.grid && (g.cap > 0 || (wide && g.capIfEmpty > 0)));
        if (spare <= 2 || !grows.length) continue;
        // (`growAll`, lesson data - the detailed lesson maker, lesson 5: every band may grow as on a page with no
        // Independent rows, and a band that reaches its cap passes the rest of its share to the bands after it, so the
        // sheet does not end on a blank band; absent, as before)
        let left = spare;
        let carry = 0;   // (what a band's `maxAdd` refused, passed to the bands after it)
        for (const [gi, g] of grows.entries()) {
            const cap00 = wide && g.capIfEmpty !== undefined ? g.capIfEmpty : (g.cap !== undefined ? g.cap : 0.35);
            // (lf-partopts §8b: with the teacher's counts the height a band gave up goes first to more Independent rows
            // (practice.js), not to taller bands (SHEET_GROW_CAP 0: a band grown a tenth passed a 30 % empty band in div_facts' cells, H13);
            // a value whose sheet still cannot fill its page is not offered, sheetOffers. Absent: as before.)
            const cap0 = sheetChanged(lesson.partN) ? Math.min(cap00, SHEET_GROW_CAP) : cap00;
            const cap = data && data.growAll ? Math.max(cap0, 0.5) : cap0;
            const share = data && data.growAll ? left / (grows.length - gi) : spare / grows.length + carry;
            const add0 = Math.min(share, g.h * cap);
            let add = g.maxAdd !== undefined ? Math.min(add0, g.maxAdd) : add0;
            carry = data && data.growAll ? 0 : add0 - add;
            // (ROW-STRETCH CAP, layout.rowCapMm: a band of declared templates - `tmpls`, its `rows` - grows at most their writing
            // room past its drawn height; what the cap refuses is not carried to the bands after it: it stays white at the foot)
            // (on a `growAll` sheet too: the refused part leaves `left`, so the bands after it do not take it)
            const addPre = add;
            if (g.tmpls) add = Math.min(add, Math.max(0, rowCapMm(g.h, g.tmpls, g.rows || 1) - g.h));
            left -= data && data.growAll ? addPre : add;
            pg.grown = (pg.grown || 0) + add;
            for (const part of g.grid) part.height = `${Math.round(((parseFloat(part.height) || g.h) + add) * 100) / 100}mm`;
            if (g.box) g.box.html = g.box.html.replace(/height:[\d.]+mm/, `height:${(g.h + add).toFixed(2)}mm`);
        }
    }

    /* ---- what each sheet page's band strips PRINT past the heights the bands were planned with (lf-engine fillfix, 2026-11-20):
       the bands are laid out with one-line strips (the Independent band with compose.js stripExtraMm's full-width guess), so a
       Guided strip that wraps beside its Steps printed 5.8 mm more than planned and an Independent strip planned on two lines
       printed on one, 5.7 mm less (identify M We Do off: planned 0.894, printed 0.839). The sheet's USED height - the offer gate's
       fill and free height, sheetOffers - counts the strips as stripWrapMm reads them on the printed page; the layout is unchanged.
       (ws-partopts-unit FILL-PRINT: plan vs print over the partopts cases; DESIGN §8d) */
    const fullW = LIVE_W_MM - 1;
    const rowW = (widths, i) => { const mm = (widths || []).map((w) => (/mm$/.test(String(w)) ? parseFloat(w) : null)); return mm[i] !== null && mm[i] !== undefined ? mm[i] : fullW - mm.reduce((a, v) => a + (v || 0), 0); };
    const stripErr = (sec, w) => (sec && sec.kind === 'band' && sec.label
        ? stripWrapMm(ctx, sec.label, sec.instr || '', w) - (sec.label === 'Independent Practice:' ? stripExtraMm(ctx, sec.label, sec.instr || '') : 0) : 0);
    for (const pg of pages) {
        pg.stripErr = pg.sections.reduce((a, sec) => a + (sec && sec.kind === 'row' && Array.isArray(sec.parts)
            ? Math.max(0, ...sec.parts.map((p, i) => stripErr(p, rowW(sec.widths, i)))) : stripErr(sec, fullW)), 0);
    }
    const usedOf = (pg) => pg.used + (pg.grown || 0) + (pg.stripErr || 0);

    const score = warmCount + slotScore(indep);   // (answer slots: a chart window its empty squares - critic r1 F6)
    const frame = frameOf({ skills: target, input, tabId, score, footerLeft: lesson.tagLine });
    const out = [];
    let zoom = 0;
    let secondShown = 0;
    let chartSizing = null;
    let chartDesigned = 0, chartMin = 0;
    if (states.length && part !== 'sheet') {
        const chartOf = (sec, fin) => chartPage(input, ctx, data, example, states.filter((s) => s.lessonState !== undefined), draws, sec, extrasList.find((x) => x.lessonTail), fin, extrasList.find((x) => x.lessonTailPanel), extrasList.find((x) => x.lessonHead));
        // (lf-partopts: `lesson.partN.chart` - n worked examples, 1 .. the chart's own design; the design is the chart laid
        // out uncapped, so the Parts table's range never moves with the teacher's choice)
        const cN = lesson.partN && Number.isFinite(lesson.partN.chart) ? Math.max(1, lesson.partN.chart) : null;
        let chart = chartOf(second, finals);
        chartDesigned = 1 + (chart.second || 0);
        // (a count is offered only where the chart laid out with that many examples keeps its planned size - sizing.ok: the
        // fewer examples of a grid chart can leave its panels taller than the page holds, lesson 7 D1)
        const capped = (k) => chartOf(k >= 2 && chart.mode === 'row' ? second : [], k >= 2 ? finals.slice(0, k - 1) : []);
        chartMin = chartDesigned;
        for (let k = 1; k < chartDesigned; k++) { const c = capped(k); if (c.sizing && c.sizing.ok && 1 + (c.second || 0) === k) { chartMin = k; break; } }
        if (cN !== null && cN < chartDesigned) { const c = capped(Math.max(cN, chartMin)); if (c.sizing && c.sizing.ok) chart = c; }
        zoom = chart.zoom;
        secondShown = chart.second;
        chartSizing = chart.sizing;
        out.push({ header: chart.header, sections: chart.sections });
        // (CELL-FITS: the panels that run on - each further chart page a wall-chart page of its own, under the chart's full
        // header: lf-engine chart-name, every anchor chart page prints frame.js pageHeader's Name / Date line and title)
        for (const secs of chart.more || []) out.push({ header: chart.header, sections: secs });
    }
    if (part !== 'chart') pages.forEach((pg, i) => out.push({
        header: i === 0 ? frame.header : undefined,
        sections: (i > 0 ? [{ kind: 'html', html: '<i class="mq-cont" hidden></i>' }] : []).concat(pg.sections),
    }));
    const plan0 = assemble(ROLE_ID, input, frame, out, {
        scaffoldLevel: 1,
        meta: {
            items: warmCount + weDo.length + indep.length, scoreOutOf: score, warmUp: warmCount, guided: weDo.length, independent: indep.length,
            states: states.length, chartZoom: zoom, example: example ? String((example.q && example.q.text) || '') : '',
            example2: secondShown && example2 ? String((example2.q && example2.q.text) || '') : '', part, chartSizing,
            example2Found: example2 ? String((example2.q && example2.q.text) || '') : '',
            example3: example3 ? String((example3.q && example3.q.text) || '') : '', example4: example4 ? String((example4.q && example4.q.text) || '') : '', bandSizes,
            // (lf-partopts: each part's own fit before the teacher's counts - print-sheet.js reports it as res.lesson.partFit)
            // (lf-partopts: each sheet page's used share after the bands grew - sheetOffers reads it; We Do's ink check)
            sheetFill: part === 'chart' ? [] : pages.map((pg) => +(usedOf(pg) / pg.budget).toFixed(3)), weDoSideOk: env.weDoSideOk, weDoStretch: env.weDoStretch,
            // (critic A r2 N1: the last sheet page's free height and the height one Independent row with its head takes)
            sheetFreeMm: part === 'chart' || !pages.length ? null : +Math.max(0, pages[pages.length - 1].budget - usedOf(pages[pages.length - 1])).toFixed(1),
            indepRowMm: pages.length ? pages[pages.length - 1].indepRowMm || null : null,
            // (A r3: every We Do and lesson-row cell as planned - its height and the empty band its measured ink leaves, EB-BAND)
            cellBands: part === 'chart' ? [] : cellBandsOf([env.weDoCells, ...pages.flatMap((pg) => pg.bandCells || [])]),
            partFit: { chart: chartDesigned, chartMin, wedo: env.weDoFit !== undefined ? env.weDoFit : weDo.length, wedoMin: env.weDoMin, rows: cur.indepFit ? cur.indepFit.rows : 0, perRow: cur.indepFit ? cur.indepFit.ic : 0, remember: lesson.partN && lesson.partN.remember === false ? !!(data && data.concepts && data.concepts[0]) : groups.some((g) => g.sections[0] && (g.sections[0].label === 'Remember:' || g.sections[0].label === 'Rule:')) },
            // the chart's items themselves (the detailed lesson maker reads its scripts' numbers from them)
            exampleQs: [example, example2, example3, example4].filter(Boolean).map((x) => x.q),
            // (lane lf-hosts, lesson player slice 2: the Warm-up items per prerequisite skill and the Guided (We do) items as this
            // sheet deals them - the player plays these, so its Warm-up and We do are the printed packet's own, P-ON-5)
            warmQs: ((env.warm && env.warm.items) || []).map((list) => list.map((x) => x.q)), weDoQs: weDo.map((x) => x.q),
            warmInstr: (env.warm && env.warm.instr) || [], weDoInstr: weDo.length ? instructionText(instructionKeyOf(weDo, input.skills), weDo) : '',
            fits: [{ cols: 1, rows: out.length, line: `Fits: an anchor chart of ${states.length} steps, ${warmCount} warm-up, ${weDo.length} guided and ${indep.length} independent on ${out.length} page${out.length > 1 ? 's' : ''}.` }],
            notes: data0 ? [] : ['No lesson data for this skill yet: the warm-up uses the skills listed before it, with no vocabulary.'],
        },
    });
    // The anchor chart page is no pupil page: the teaching sheet's first page carries the full
    // header, the pages after it the continuation header (HD-20).
    plan0.pages = plan0.pages.map((pg, i) => (i > 0 && !out[i].header && pg.header === frame.header ? Object.assign({}, pg, { header: frame.contHeader }) : pg));
    plan0.cls = [plan0.cls || '', 'mq-lesson'].filter(Boolean).join(' ');
    if (halves.some((id) => shape[id].split)) Object.defineProperty(plan0, '_warmSplit', { value: true, enumerable: false });
    return plan0;
}

/* ========================================================================= the packet */

/**
 * The parts of a lesson packet, in print order (the host builds each through its own role).
 * @param {{practicePages?: number, mixed?: boolean}} o
 */
export function packetParts({ practicePages = 1, mixed = false } = {}) {
    const n = Math.max(0, Math.min(10, Math.floor(Number(practicePages) || 0)));
    return [
        { part: 'teach', role: ROLE_ID },
        ...(n ? [{ part: 'practice', role: 'independent', pages: n }] : []),
        ...(mixed ? [{ part: 'mixed', role: 'mixed-practice' }] : []),
    ];
}

/**
 * The lesson's tag line for the teacher footer (HD-30): skill id, grade, CCSS, EE - the codes
 * from standards.js, never invented; a Pre-K skill has no CCSS and prints none.
 */
export function tagLine({ skillId, grade, ccss = [], ee = [] } = {}) {
    const g = grade === undefined || grade === null || grade === '' ? '' : `Grade ${String(grade).toUpperCase()}`;
    return [skillId, g, ccss.length ? ccss.join(', ') : '', ee.length ? `EE ${ee.join(', ')}` : ''].filter(Boolean).join(' · ');
}

/* =========================================================================== the styles */

export default {
    ROLE_ID, PROBE, sources, measureCols, counts, extras, plan, pickExample, pickWeDo, pickSecond, CASE_TESTS, stateGroups, stateItems, namedSteps,
    stripHtml, stripItem, vocabItem, packetParts, tagLine, chartLayout,
};

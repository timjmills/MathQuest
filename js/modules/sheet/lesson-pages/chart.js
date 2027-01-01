// js/modules/sheet/lesson-pages/chart.js
// LESSON PAGE BUILDER "chart" (design/LESSON_LIBRARY_PLAN.md §8c; PAGE_TYPES 7.2): the ANCHOR CHART - the worked example
// picked, drawn step by step in panels, the other cases whole, the Say line and the chant (was: Worked example /
// scripted Model). The archetype draws the states (sheet/lesson-arch/*); this builder is the same for every one.
// Shared by the lesson packet and, through the role lane's adapters, by any skill's Practice / Quiz paper; the skill
// supplies the data (design/SKILL_CELL_CONTRACT.md §3.9). Moved verbatim from roles/lesson.js (lessons-phase0 0.5: the
// sample lessons and the detailed lessons render byte-identical). Pure module (SCC-01): no window, no DOM, no Math.random.

import { frameOf, layoutHeader, bandMetrics, planItem, gridPart, poolItems, answerOf, oralFrameOf, operandsOf, esc, stepsKindOf } from '../roles/compose.js';
import { resolveCtx } from '../index.js';
import { workedStepsOf, stepTemplateOf, unslot, easeScore } from '../anchors.js';
import { evenGridState } from '../cells/mult-grid.js';
import { stepIcon } from '../lesson-icons.js';
import { numberWords } from '../cells/words.js';
import { CASE_TESTS } from '../lesson-arch/index.js';
import { factMarks, panelHops } from '../lesson-arch/fact.js';
import { timesMarks } from '../lesson-arch/times.js';
import { checkStackOf } from '../lesson-arch/column.js';
import { roundState, isRound, chartLineMmOf } from '../lesson-arch/line.js';
import { pvNumberOf, isExpand, expandState } from '../lesson-arch/pv.js';
import { isWordBar, chartStepsOf, barState, msOf, twoState, isWordSentence, sentenceState } from '../lesson-arch/story.js';
import { EXAMPLE_KEYS, sigOf, digitsOfOps, stateGroups, namedSteps, stepMarker, hOf } from './common.js';

/**
 * The worked example: an item of the skill whose provider steps show the strategy the lesson
 * teaches (`example.match`), with as many steps as the lesson's step list (so step n of the list
 * is state n of the Model), and ordinary numbers - the lower third of the candidates by size (the
 * research: easy numbers first, but never the trivial 1 + 1).
 */
export function pickExample(items, data, opt = {}) {
    // (critic blanks B2: a lesson's teaching sheet works the chart page's example - the host deals it first, pinned)
    const pinned = items.find((it) => it && it.q && it.q.cwExample);
    if (pinned) return pinned;
    const re = data && data.example && data.example.match ? new RegExp(data.example.match, 'i') : null;
    const want = data && Array.isArray(data.steps) ? data.steps.length : 0;
    const all0 = items.map((it, i) => ({ it, i, steps: workedStepsOf(it) })).filter((x) => x.steps.length >= 2);
    // (an item its generator marks `noModel` is never the worked example while another can be - the compare "=" and a pair
    // the ones place decides, which the M6 error also gets right: lf-placevalue compare r4, critic r2 N4; as the Guided,
    // Opener and Scripted Model pages read it)
    // (a page of ticked levels with decimals models a decimal pair: the step list is written for the point)
    const isDecP = (x) => !!(x.it.q && x.it.q.pv && Number(x.it.q.pv.dp) > 0);
    const isDec = (x) => !!(x.it.q && x.it.q.pv && x.it.q.pv.levelMix && Number(x.it.q.pv.dp) > 0);
    // (and one the missing 0 decides - 46.5 and 46.53 - when the lesson teaches "No digit there? It is 0."; critic r8 D2)
    const isPad = (x) => isDecP(x) && !!x.it.q.pv.pad;
    const allL = all0.some(isPad) ? all0.filter(isPad) : all0.some(isDec) ? all0.filter(isDec) : all0;
    const all1 = allL.some((x) => !(x.it.q && x.it.q.noModel)) ? allL.filter((x) => !(x.it.q && x.it.q.noModel)) : allL;
    // PT 2.3 (round-cap r3, lf-placevalue critic live1 r2 N6): the Guided cells are the example's kind (we-do.js), so the example
    // is of a kind the pool deals enough of for a Guided set - the example and three more (or the most any kind has): a lone
    // "fifty" among two-word names left its Guided cells to another kind. A one-kind pool is unchanged.
    // (distinct problems a kind: a band that deals "one hundred" four times has ONE hundreds problem, not a Guided set of them)
    const seen = new Map();
    for (const it of items) { const k = stepsKindOf(it); if (!seen.has(k)) seen.set(k, new Set()); seen.get(k).add(String(answerOf(it))); }
    const kc = new Map([...seen].map(([k, v]) => [k, v.size]));
    const enough = Math.min(4, Math.max(0, ...kc.values()));
    const all2 = kc.size > 1 ? all1.filter((x) => kc.get(stepsKindOf(x.it)) >= enough) : all1;
    // (no worked example of two steps or more in a well-dealt kind - names to 100 in H T O boxes are worked in ONE step - the
    // first item of the best-dealt kind models, as the fall-back below takes the first item: never the lone "one hundred")
    if (kc.size > 1 && !all2.length) return items.find((it) => kc.get(stepsKindOf(it)) >= enough && !(it.q && it.q.noModel)) || items[0] || null;
    const all = all2;
    const tiers = [
        all.filter((x) => (!re || re.test(x.steps.map((s) => s.text).join(' '))) && (!want || x.steps.length === want)),
        all.filter((x) => !re || re.test(x.steps.map((s) => s.text).join(' '))),
        all,
    ];
    let pool = tiers.find((t) => t.length) || [];
    if (!pool.length) return items[0] || null;
    // `example.test`: the case the first example models (the second example models the other).
    const caseTest = data && data.example && CASE_TESTS[data.example.test];
    if (caseTest && pool.some((x) => caseTest(x.it))) pool = pool.filter((x) => caseTest(x.it));
    // Every step shows on the chart: the example whose steps make the most marks (a subtraction
    // whose tens answer is 0 leaves its tens step with nothing drawn).
    const marks = (x) => x.steps.filter((s) => (s.marks || []).length).length;
    const most = Math.max(...pool.map(marks));
    pool = pool.filter((x) => marks(x) === most);
    // `example.prefer`: the lesson's own taste in examples (rounding: a ones digit of 6-8, so the
    // move to the nearer ten is seen, not a 1-tick hop from 79).
    const pref = data && data.example && data.example.prefer ? new RegExp(data.example.prefer) : null;
    if (pref && pool.some((x) => pref.test(String((x.it.q && x.it.q.text) || '')))) pool = pool.filter((x) => pref.test(String((x.it.q && x.it.q.text) || '')));
    // CROSS-GIVEAWAY (critic blanks B2): a chart window example prints its answers, so it holds none of the squares the pool's
    // other windows leave empty
    const cwOf = (q) => (q && q.chartWindow && Array.isArray(q.keyParts) ? { rows: q.chartWindow.rows, cols: q.chartWindow.cols, gaps: q.keyParts.map(Number) } : null);
    const cwFree = (x) => { const c = cwOf(x.it.q); return !c || items.every((o) => { const w = o === x.it ? null : cwOf(o.q); return !w || !w.gaps.some((n) => c.rows.includes(Math.floor((n - 1) / 10)) && c.cols.includes((n - 1) % 10)); }); };
    if (pool.some((x) => cwOf(x.it.q)) && pool.some(cwFree)) pool = pool.filter(cwFree);
    // LESSON-OPENER-SAME (lf-engine, owner's grade-3 review 2026-11-19): a times-table lesson (every fact of the pool shares
    // one factor - mult_facts {constant: [6]}) is modelled on an ordinary fact of ITS OWN table. The widest-operands rule below
    // is a column skill's; on a fixed table it picked 10 / 11 / 12 x the table for every lesson ("11 x 6", "11 x 9": the edge
    // fact, and 11 is another lesson's table). The other factor is one of 3-9 and moves with the lesson's `variant` (its WRM
    // step number), so two consecutive steps do not open on the same fact.
    const tableX = fixedTableOf(pool);
    if (tableX) return tableX;
    const sorted = pool.slice().sort((a, b) => easeScore(a.it.q) - easeScore(b.it.q) || a.i - b.i);
    // Two digits beat one for a column skill: the example has the widest operands the skill deals.
    const widest = Math.max(...sorted.map((x) => digitsOfOps(x.it).split(',').reduce((s, d) => s + Number(d || 0), 0)));
    const wide = sorted.filter((x) => digitsOfOps(x.it).split(',').reduce((s, d) => s + Number(d || 0), 0) === widest);
    const list = wide.length ? wide : sorted;
    return list[Math.min(list.length - 1, Math.floor(list.length / 3))].it;

    // (the fixed-table model above: null when the pool is not one table's multiplication facts)
    function fixedTableOf(cands) {
        const facts = cands.filter((x) => x.it.q && x.it.q.cell && x.it.q.cell.template === 'fact' && /^[×x*]$/.test(String((x.it.q.cell.payload || {}).op || '').trim()));
        if (facts.length < 3 || facts.length !== cands.length) return null;
        const ops = facts.map((x) => operandsOf(x.it.q).map(Number));
        if (ops.some((o) => o.length !== 2 || !o.every(Number.isFinite))) return null;
        const table = [...new Set(ops[0])].find((v) => ops.every((o) => o.includes(v)));
        if (table === undefined || table < 2) return null;
        const ORD = [3, 4, 5, 6, 7, 8, 9].filter((f) => f !== table);
        const v = Number.isFinite(Number(opt.variant)) ? Math.abs(Math.floor(Number(opt.variant))) : 0;
        const want = ORD[v % ORD.length];
        // the table SECOND: "5 × 6 is 5 groups of 6", and the worked steps count by 6 (the provider counts by the second
        // factor - "6 × 7" counted by 7, the 7 table, in a 6 times-table lesson)
        const score = (o) => {
            const other = o[1] === table ? o[0] : o[1];
            const edge = other < 3 || other > 9 ? 100 : 0;
            return edge + (o[1] === table ? 0 : 50) + Math.abs(other - want) * 2;
        };
        let best = 0;
        for (let k = 1; k < facts.length; k++) if (score(ops[k]) < score(ops[best])) best = k;
        return facts[best].it;
    }
}

/**
 * The example of a lesson (the chart page's and the lesson sheet's are one). A times-table lesson (`example.groups`: how many
 * groups each step of a run opens on) takes it from its own pool, `xexample`: `variant` picks the groups, and a lesson of the
 * 6 times-table never opens on 6 x 6, where the groups and the group size look alike.
 */
export function lessonExample(input, data, variant) {
    const main = poolItems(input, 'main');
    const runs = data && data.example && Array.isArray(data.example.groups) ? data.example.groups : null;
    const own = data && data.timesTable ? poolItems(input, 'xexample').filter((it) => workedStepsOf(it).length >= 2) : [];
    if (!own.length) return pickExample(main, data, { variant });
    if (!runs) return own[0];
    const groupsOf = (it) => Number(operandsOf(it.q || {})[0]);
    const v = Number.isFinite(Number(variant)) ? Math.abs(Math.floor(Number(variant))) : 0;
    const t = Number(data.timesTable);
    const want = [runs[v % runs.length], ...[...runs].sort((a, b) => a - b)].filter((g) => g !== t);
    return own.find((it) => groupsOf(it) === want[0]) || own.find((it) => groupsOf(it) !== t) || own[0];
}

/**
 * The chart's SECOND worked example (lessons r1): the other case the practice pages deal - the big
 * number second, a 0 in the ones, a number that rounds down - with as many steps as the first.
 */
export function pickSecond(items, example, data, which = 'second', avoid = []) {
    const test = data && data[which] && CASE_TESTS[data[which].test];
    if (!test || !example) return null;
    items = items.filter((it) => !avoid.includes(it));
    const n = workedStepsOf(example).length;
    const re = data.example && data.example.match ? new RegExp(data.example.match, 'i') : null;
    const ex = sigOf(example);
    // Never the example's own numbers turned round (4 + 3 then 3 + 4 teaches nothing new).
    const nums = (it) => operandsOf((it && it.q) || {}).map(Number).sort((a, b) => a - b).join(',');
    const same = nums(example);
    const ok = items.filter((it) => it !== example && sigOf(it) !== ex && test(it) && workedStepsOf(it).length === n && (!same || nums(it) !== same));
    const strat = ok.filter((it) => !re || re.test(workedStepsOf(it).map((st) => st.text).join(' ')));
    const pool = strat.length ? strat : ok;
    if (!pool.length) return null;
    const sorted = pool.slice().sort((a, b) => easeScore(a.q) - easeScore(b.q));
    return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length / 3))];
}

/**
 * The chart's other examples (lessons r1-r3): the second, third and fourth cases of the lesson
 * data, each from the main pool or its own case pool (`x<key>`), never one another.
 */
export function otherExamples(input, example, data) {
    const cands = poolItems(input, 'main').concat(...EXAMPLE_KEYS.map((k) => poolItems(input, `x${k}`)));
    const out = [];
    for (const k of EXAMPLE_KEYS) {
        if (k !== 'second' && !out[0]) break;
        out.push(pickSecond(cands, example, data, k, out.filter(Boolean)));
    }
    return { ex2: out[0] || null, ex3: out[1] || null, ex4: out[2] || null };
}

/**
 * `chartRowFit` panels (lf-ops sizes N-round): the panel's inner width (186 mm less the cell's 2 x 4 mm padding), the gap and the
 * words column's floor beside the drawing (lesson-css .mq-crowfit). The drawing takes what is left: ROWFIT_DRAW_MM at zoom 1.
 */
const ROWFIT_INNER_MM = 178, ROWFIT_GAP_MM = 5, ROWFIT_SIDE_MM = 50;
const ROWFIT_DRAW_MM = ROWFIT_INNER_MM - ROWFIT_GAP_MM - ROWFIT_SIDE_MM;
/** The width (mm, zoom 1) of the example's drawing as the chart draws it: its template's footprint at the chart's size. */
function drawWMm(example, size) {
    const t = example && stepTemplateOf(example);
    if (!t || typeof t.footprint !== 'function') return 0;
    try { return Number(t.footprint(Object.assign({}, example.q.cell.payload || {}), resolveCtx({ size, state: 'blank', scaffoldLevel: 3 })).wMm) || 0; } catch (e) { return 0; }
}

/** The drawing of state k of the example (no slots: the Model is never scored, AK-1). */
export function stateDrawing(it, steps, groups, k, c) {
    if (msOf({ q: it.q }) && steps.length === 4 && groups.length === 3) return unslot(twoState(it, k, c));
    if (isWordSentence(it) && groups.length >= 2) return unslot(sentenceState(it, groups, k, c));
    if (isWordBar(it) && steps.length && /^bar-step-/.test((((steps[0] || {}).marks || [])[0] || {}).slot || '')) return unslot(barState(it, k, c));
    const merged = groups.map((g) => ({ marks: g.marks }));
    // (`cellLiveMm`, lf-ops-props: the panel's own width travels past resolveCtx, which keeps only the kit's own keys)
    const ctx = Object.assign(resolveCtx(Object.assign({}, c, { state: 'blank', scaffoldLevel: 3, metrics: undefined })), Number(c.cellLiveMm) > 0 ? { cellLiveMm: Number(c.cellLiveMm) } : {});
    // (a merged panel - `chartMaxStates` - shows the state after its LAST step)
    if (isRound(it) && steps.length === 4 && groups.length < 4) k = groups[k].steps[groups[k].steps.length - 1];
    if (isRound(it)) return unslot(roundState(it, k, ctx, Number(c.chartLineMm) > 0 ? Number(c.chartLineMm) : ({ S: 44, M: 52, L: 58 }[c.size] || 58)));
    if (isExpand(it)) return unslot(expandState(it, merged, k, c));
    // (an even-products window, detailed lesson 4: its own step states - the rows, then the columns, then odd x odd)
    if (it.q && it.q.cell && it.q.cell.template === 'mult-grid' && merged.some((g) => (g.marks || []).some((m) => m && m.slot === 'even-rows'))) {
        let html = '';
        try { html = it.render(Object.assign({}, ctx, { gridSteps: evenGridState(it.q.cell.payload || {}, merged, k) }), { cols: 2 }); } catch (e) { html = ''; }
        return unslot(html);
    }
    const t = stepTemplateOf(it);
    if (t) {
        const payload = Object.assign({}, it.q.cell.payload || {});
        // (`chartWorkLast`, lesson data - lf-ops sizes r3 area, critic F2 / F3: the area model's add lines are drawn only from the step
        // that adds; empty in every panel before it, they cost each a third of its height and the chart a third page)
        if (c.chartWorkLast && it.q.cell.template === 'area-model' && !merged.slice(0, k + 1).some((g) => (g.marks || []).some((m) => m && m.slot === 'total'))) payload.noWork = true;
        if (it.q.cell.template === 'fact' && !payload.pt) payload.pt = ctx.metrics.digitPt;
        // (critic cbt r1 D8: a count row in a full-width chart panel takes two lines - count-row arcsGeom `twoLines`)
        if (it.q.cell.template === 'count-row' && c.chartTwoLines) payload.twoLines = true;
        // (the ten-times chart stands over its sentence at every zoom: beside it at zoom 1 and under it once grown, the panel was
        // measured short and its last line ran onto the rule. `chartStack`: only the lesson with no record of its own, roles/lesson.js)
        if (it.q.cell.template === 'pv-times' && c.chartStack) payload.stacked = true;
        let html = t.stepState(payload, merged, k, Object.assign({}, ctx, { step: k }));
        if (it.q.cell.template === 'fact') html = factMarks(html, it, steps, groups, k, !!c.hops);
        // (`timesTable`, lesson data: a times-table lesson's example is worked on its array - lesson-arch/times.js)
        if (it.q.cell.template === 'fact' && c.timesTable) html = timesMarks(html, it, groups, k, c.timesTable, { cols: c.timesCols });
        return unslot(html);
    }
    // A count row (F5, lf-algebra r8 via the lead): state k draws the marks of steps 1..k in trace (`traceSlots`, as the Scripted
    // Model's states do, PT-MOD-1; a provider's mark `blankN` is the row's slot `bN`), never a blank row then the answer.
    // (a chart window's squares the same way: chart_120 critic r2 N1 - panel 2 "Write 94." drew an empty square)
    if (it.q && it.q.cell && (it.q.cell.template === 'count-row' || it.q.cell.template === 'chartwindow') && merged.some((g) => (g.marks || []).length)) {
        const acc = {};
        const idOf = (m) => String(m.slot).replace(/^blank(\d+)$/, 'b$1');
        merged.slice(0, k).forEach((g) => (g.marks || []).forEach((m) => { if (m && m.slot !== undefined) acc[idOf(m)] = String(m.value); }));
        // (only what state k adds is grey, the earlier marks black - PT-MOD-1, critic r5b D2)
        const fresh = [];
        ((merged[k] || {}).marks || []).forEach((m) => { if (m && m.slot !== undefined) { const id = idOf(m); if (acc[id] !== String(m.value)) fresh.push(id); acc[id] = String(m.value); } });
        let html = '';
        try { html = it.render(ctx, { cols: 2, payload: Object.assign({}, it.q.cell.payload || {}, { traceSlots: acc, traceNew: fresh }, c && c.chartTwoLines ? { twoLines: true } : {}) }); } catch (e) { html = ''; }
        return unslot(html);
    }
    // A template with no step states: the problem blank, then answered in grey on the last state.
    const ans = answerOf(it);
    const last = k === groups.length - 1;
    let html = '';
    try { html = last && ans ? it.render(ctx, { cols: 2, shown: ans, ink: 'trace' }) : it.render(ctx, { cols: 2 }); } catch (e) { html = ''; }
    return unslot(html);
}

/** The chart layout by state count: 4 -> 2 x 2 panels; 2 or 3 -> full-width rows. */
/** The longest expression (characters) that keeps to one line of a `chartRowFit` panel's words column (ROWFIT: 50 mm at least). */
export const JOIN_MAX = 20;
/** WRAP-OP: the number sentences of a step's words joined with no-break spaces, so a line never ends or starts at a sign; a sentence
 *  too long for one line of the column breaks as before. */
export const joinExpr = (w) => String(w || '').replace(/\d[\d,.]*(?: [+×÷=−-] \d[\d,]*)+/g, (x) => (x.length <= JOIN_MAX ? x.replace(/ /g, '\u00a0') : x));

export const chartLayout = (n, data = null) => (data && data.chartRowFit ? { cols: 1, rows: n, variant: 'col', rowFit: true } : data && data.chartWide ? { cols: 1, rows: n, variant: data.chartRow ? 'row' : 'col' }
    : n >= 4 ? { cols: data && data.chartFull ? 1 : 2, rows: data && data.chartFull ? n : Math.ceil(n / 2), variant: 'col' } : { cols: 1, rows: n, variant: 'row' });
// `chartRowFit` (lesson data - lf-ops sizes N-round, critic r2 N5): a drawing too wide for a half panel and too tall for two
// full-width panels a page (the area model). Each panel is full width: its step head(s) on top, then the drawing at its own width
// (zoomed, flex auto) with the step's words BESIDE it, so a panel is head + drawing, not head + drawing + words; the panels run on
// over as few chart pages as fit, balanced (chartPage). Nothing else of the lesson changes (`chartWide` also turns the Guided rows full width).
// `chartFull` (roles/lesson.js chartDataOf, CELL-FITS 2026-11-20): an authored lesson whose example needs the full width - four
// panels one a row instead of 2 x 2; nothing else of the lesson changes.
// `chartWide` (lesson data; the detailed lesson maker, 2026-10-16): a drawing too wide for half the
// page (expanded form, 3 boxes) - every panel is a full-width row, the step head above its drawing.

/**
 * The ANCHOR CHART's state items (owner ruling 2026-09-25: "the I Do example should be like an
 * anchor chart they can use for the rest of the problems"): each panel is one step - a big step
 * header (numeral, icon, the step's name), the problem drawn as it looks after that step (the
 * newest marks grey, earlier ones black, P-LC-9), and the provider's words for THIS problem.
 * Host-shaped so the host measures them; `drawOnly` measures the drawing alone (for its zoom).
 */
export function stateItems(example, data) {
    const ws = data && Array.isArray(data.chartSteps) && isWordBar(example) ? chartStepsOf(example, data) : workedStepsOf(example);
    // `tailLast` (lesson data; the detailed lesson maker): the closing step ("Read it with plus")
    // writes nothing new - it is the line under the panels, not a panel of its own.
    const steps = data && data.tailLast ? ws.map((st, i) => (i === ws.length - 1 ? Object.assign({}, st, { marks: [] }) : st)) : ws;
    if (!steps.length) return [];
    // `headFirst` (lesson data - lead ruling 2026-11-14, cbt r3 E7): an opening step that writes nothing ("Read the jump") is a
    // NUMBERED HEAD LINE above the panels, the way `tailLast` draws the closing step under them: every step keeps its own
    // numbered line (P-1) and the panels stay as many as the row's working size allows (CHART-WIDTH).
    const head = data && data.headFirst && steps.length > 1 && !((steps[0] && steps[0].marks) || []).length ? [0] : [];
    // (`chartMaxStates`, lesson data - critic cbt r1 D8: a count row with its times labels or 15 jumps draws in TWO panels, the
    // look step joining the step it prepares, so the row keeps the chart's working size)
    const groups0 = stateGroups(head.length ? steps.slice(1) : steps, data && Number(data.chartMaxStates) > 0 ? Number(data.chartMaxStates) : 4);
    const groups = head.length ? groups0.map((g) => Object.assign({}, g, { steps: g.steps.map((i) => i + 1) })) : groups0;
    const named = namedSteps(steps, data);
    const { variant } = chartLayout(groups.length, data);
    const drawing = (k, c) => stateDrawing(example, steps, groups, k, data && (data.chartWorkLast || data.timesTable) ? Object.assign({}, c, data.chartWorkLast ? { chartWorkLast: true } : {}, data.timesTable ? { timesTable: data.timesTable } : {}) : c);
    // Lessons r1: a closing step that draws nothing ("Check: add back") is not squeezed into the
    // last panel: it gets a line of its own under the panels, its words beside its name.
    const marked = (i) => ((steps[i] && steps[i].marks) || []).length > 0;
    const lastMark = steps.map((_, i) => i).filter(marked).pop();
    const tail = lastMark === undefined ? [] : steps.map((_, i) => i).filter((i) => i > lastMark && !marked(i));
    const headSteps = (g) => g.steps.filter((i) => !tail.includes(i));
    const base = {
        q: null, key: { value: '', display: '', slots: {} }, drawsAnswer: true, visual: false,
        footprint: { wMm: 40, hMm: null, measure: true, maxCols: 4 }, fclass: 'standard', measureLevel: 3,
        template: 'lesson-state', skill: example.skill || '', pool: 'extra',
        // A panel lays itself out per column count on purpose (its heading wraps): not a collapse.
        colsLayout: true,
    };
    const panels = groups.map((g, k) => Object.assign({}, base, {
        lessonState: k,
        cellCls: `mq-cstatecell mq-cstate-${variant}cell${data && data.chartRowFit ? ' mq-crowfitcell' : ''}`,
        render: (c, o) => {
            const z = Number(c.chartZoom) > 0 ? Number(c.chartZoom) : 1;
            // Lessons r2: a 3-column chart (the panels share the grid with the other examples)
            // stacks every panel as a column, its number line as long as the narrower panel.
            const cols = (o && o.cols) || 0;
            const v = cols >= 3 ? 'col' : variant;
            // A rounding panel draws its number line across the panel (the line IS the picture).
            if (isRound(example) && !c.chartLineMm) c = Object.assign({}, c, { chartLineMm: chartLineMmOf(v, cols, c.size) });
            const iconMm = { S: 7, M: 8.5, L: 10 }[c.size] || 10;
            const heads = headSteps(g).map((i) => `<div class="mq-chead">${stepMarker(i + 1)}${stepIcon(named[i].icon, c.size, { mm: iconMm })}<b>${esc(named[i].name)}</b></div>`).join('');
            const words = headSteps(g).map((i) => named[i].words).filter(Boolean);
            const notes = headSteps(g).map((i) => named[i].note).filter(Boolean);
            const sum = headSteps(g).some((i) => steps[i] && steps[i].sum);
            const oneExpr = (w) => (data && data.chartRowFit ? joinExpr(w) : w);
            const wordsHtml = words.length || notes.length ? `<div class="mq-cwords">${words.map((w) => `<div>${esc(oneExpr(w))}</div>`).join('')}${notes.map((w) => `<div class="mq-cnote">${esc(w)}</div>`).join('')}</div>` : '';
            // Lessons r3: a panel whose step counts on draws the hops beside its words (the side
            // column has the room; under the fact they would push the panels past the page).
            const hops = v === 'row' ? panelHops(example, steps, groups, k) : '';
            // (lf-ops-props, EB-EDGE: the drawing is measured at the PANEL's own width - a count row in a 2 x 2 panel took the
            // page's 186 mm and ran 39 mm across the panel's border. `cellLiveMm`, read by count-row, is that width at zoom 1.)
            // (critic cbt r1 D8: a `chartWide` panel is the page's full width - read as half (cols unset -> 2), the times=each and
            // 15-jump rows wrapped into 77 mm at 13 pt, 60 % of the panel)
            const rowFit = v === 'col' && cols <= 1 && !!(data && data.chartRowFit);
            const cellLiveMm = ((rowFit ? ROWFIT_DRAW_MM : v === 'row' ? 186 * 0.42 - 4 : 186 / Math.max(1, cols || (data && data.chartWide ? 1 : 2)) - 16)) / z;
            const cz = Object.assign({}, c, { cellLiveMm }, v === 'row' ? {} : { hops: true }, data && data.chartWide ? { chartTwoLines: true } : {}, data && data.chartStack ? { chartStack: true } : {});
            const draw = `<div class="mq-cdraw" style="zoom:${z}">${drawing(k, cz)}</div>`;
            return v === 'row'
                ? `<div class="mq-cstate mq-cstate-row">${draw}<div class="mq-cside"><div class="mq-cheads">${heads}</div>${wordsHtml}${hops}</div></div>`
                // (`chartHeadSide`: six panels of one step each, the step's name beside its drawing over its words, so three lie on a page)
                : rowFit && data.chartHeadSide ? `<div class="mq-cstate mq-cstate-col mq-cstate-rowfit mq-cstate-headside"><div class="mq-crowfit">${draw}<div class="mq-cwords"><div class="mq-cheads">${heads}</div>${wordsHtml}</div></div></div>`
                : rowFit ? `<div class="mq-cstate mq-cstate-col mq-cstate-rowfit"><div class="mq-cheads">${heads}</div><div class="mq-crowfit">${draw}${wordsHtml}</div></div>`
                // (a step with a `sum`: the working stands large under the drawing, and the parts share the panel's height - no empty band, H13)
                : `<div class="mq-cstate mq-cstate-col${cols >= 3 ? ' mq-cstate-n' : ''}"${sum ? ' style="flex:1 1 auto;justify-content:space-evenly"' : ''}><div class="mq-cheads">${heads}</div>${draw}${sum ? wordsHtml.replace('class="mq-cwords"', 'class="mq-cwords" style="font-size:1.5em;font-weight:700"') : wordsHtml}</div>`;
        },
    }));
    const draws = groups.map((g, k) => Object.assign({}, base, {
        lessonDraw: k, cellCls: 'mq-cdrawcell',
        render: (c) => `<div class="mq-cdraw">${drawing(k, c)}</div>`,
    }));
    const lineOf = (idx, c) => `<div class="mq-ctail">${idx.map((i) => `<div class="mq-chead">${stepMarker(i + 1)}${stepIcon(named[i].icon, c.size, { mm: { S: 7, M: 8.5, L: 10 }[c.size] || 10 })}<b>${esc(named[i].name)}</b>`
        + `${named[i].words ? `<span class="mq-ctailw">${esc(named[i].words)}</span>` : ''}</div>`).join('')}</div>`;
    const heads0 = head.length ? [Object.assign({}, base, {
        lessonHead: true, cellCls: 'mq-ctailcell mq-cheadcell', footprint: { wMm: 186, hMm: null, measure: true, maxCols: 1 },
        render: (c) => lineOf(head, c),
    })] : [];
    const tails = tail.length ? [Object.assign({}, base, {
        lessonTail: true, cellCls: 'mq-ctailcell', footprint: { wMm: 186, hMm: null, measure: true, maxCols: 1 },
        // (`tailRead`, lesson data - the detailed lesson maker, lesson 7: the closing line is read, not worked: a reading cell)
        render: (c) => `<div class="mq-ctail"${data && data.tailRead ? ' data-read' : ''}>${tail.map((i) => `<div class="mq-chead">${stepMarker(i + 1)}${stepIcon(named[i].icon, c.size, { mm: { S: 7, M: 8.5, L: 10 }[c.size] || 10 })}<b>${esc(named[i].name)}</b>`
            + `${named[i].words ? `<span class="mq-ctailw">${esc(named[i].words)}</span>` : ''}</div>`).join('')}</div>`,
    })] : [];
    // Lessons r2: the same closing step as a PANEL, for the 3-column chart (its words in the
    // panel's big type, under its name).
    // A subtraction's check ("add back") is drawn as the column addition it is, its answer grey
    // (the step's newest mark), so the panel teaches the check the practice cells ask for.
    const checkDraw = checkStackOf(example);
    const tailPanels = tail.length ? [Object.assign({}, base, {
        lessonTailPanel: true, cellCls: 'mq-cstatecell mq-ctailpcell', tailDraws: !!checkDraw,
        render: (c, o) => {
            const z = Number(c.chartZoom) > 0 ? Number(c.chartZoom) : 1;
            const narrow = ((o && o.cols) || 0) >= 3;
            const iconMm = { S: 7, M: 8.5, L: 10 }[c.size] || 10;
            const heads = tail.map((i) => `<div class="mq-chead">${stepMarker(i + 1)}${stepIcon(named[i].icon, c.size, { mm: iconMm })}<b>${esc(named[i].name)}</b></div>`).join('');
            // The drawing IS the check's words (49 + 18 = 67): a panel with it carries no line.
            const words = checkDraw ? [] : tail.map((i) => named[i].words).filter(Boolean);
            const draw = checkDraw ? `<div class="mq-cdraw" style="zoom:${z}">${checkDraw(c)}</div>` : '';
            return `<div class="mq-cstate mq-cstate-col mq-ctailp${narrow ? ' mq-cstate-n' : ''}"><div class="mq-cheads">${heads}</div>${draw}`
                + `${words.length ? `<div class="mq-cwords">${words.map((w) => `<div>${esc(w)}</div>`).join('')}</div>` : ''}</div>`;
        },
    })] : [];
    return panels.concat(draws, tails, tailPanels, heads0);
}

/**
 * The chart's OTHER EXAMPLES, whole (lessons r2): each one drawn as it looks when every step is
 * done (all black), under its case ("0 ones? Regroup a ten.", "4 or less? Round down."), so the
 * chart shows every case the practice pages deal. `list`: [{it, label}].
 */
export function finalItems(list) {
    return list.filter((x) => x && x.it).map((x, j) => ({
        q: null, key: { value: '', display: '', slots: {} }, drawsAnswer: true, visual: false,
        footprint: { wMm: 40, hMm: null, measure: true, maxCols: 4 }, fclass: 'standard', measureLevel: 3,
        template: 'lesson-final', skill: x.it.skill || '', pool: 'extra', lessonFinal: j, lessonFinalOf: x.it, colsLayout: true, scalesWithCols: true,
        cellCls: 'mq-cfinalcell',
        render: (c, o) => {
            const z = Number(c.chartZoom) > 0 ? Number(c.chartZoom) : 1;
            const cols = (o && o.cols) || 2;
            // The line as long as the column allows (two across: 70 mm; three across, lessons r3:
            // the 90s -> 100 beside the other two, 38 mm) - drawn to the width on purpose.
            const c1 = x.table ? Object.assign({}, c, { timesTable: x.table, timesCols: cols }) : c;
            const c2 = isRound(x.it) ? Object.assign({}, c1, { chartLineMm: chartLineMmOf('col', cols, c.size) }) : c1;
            return `<div class="mq-cfinal"><div class="mq-cfinal-h"><b>Another example:</b>${x.label ? ` <span>${esc(x.label)}</span>` : ''}</div>`
                + `<div class="mq-cdraw" style="zoom:${z}">${finalDrawing(x.it, c2)}</div></div>`;
        },
    }));
}

/** An example drawn with every step done, all in black (the chart's other examples). */
function finalDrawing(it, c) {
    const steps = workedStepsOf(it);
    const groups = stateGroups(steps);
    const ctx = resolveCtx(Object.assign({}, c, { state: 'blank', scaffoldLevel: 3, metrics: undefined }));
    if (isRound(it)) return unslot(roundState(it, 4, ctx, Number(c.chartLineMm) > 0 ? Number(c.chartLineMm) : 58));
    // An expanded-form example with a 0 place (the detailed lesson, critic r2): the newest (grey)
    // mark is its 0 part - the part the panel teaches - every other part black.
    if (isExpand(it)) {
        const parts = (it.q.cell.payload.parts || []).map(Number);
        const zeros = parts.map((v, i) => (v === 0 ? `part${i}` : null)).filter(Boolean);
        if (zeros.length) {
            const all = parts.map((v, i) => ({ slot: `part${i}`, value: String(v) }));
            const merged = [{ marks: all.filter((m) => !zeros.includes(m.slot)) }, { marks: all.filter((m) => zeros.includes(m.slot)) }];
            return unslot(expandState(it, merged, 1, c));
        }
    }
    const t = stepTemplateOf(it);
    if (t && it.q.cell.template !== 'fact') {
        const merged = groups.map((g) => ({ marks: g.marks })).concat([{ marks: [] }]);
        const html = t.stepState(Object.assign({}, it.q.cell.payload || {}), merged, groups.length, Object.assign({}, ctx, { step: groups.length }));
        // (a times-table lesson's division fact: the same array, its rows counted)
        return unslot(c.timesTable ? timesMarks(html, it, groups, groups.length - 1, c.timesTable, { cols: c.timesCols }) : html);
    }
    return stateDrawing(it, steps, groups, groups.length - 1, c);
}

/**
 * The SECOND example's drawings (lessons r1): each state of it, small, with its step numerals
 * over it - one row on the chart under the panels ("Another example: ...").
 */
export function secondItems(example2) {
    const steps = workedStepsOf(example2);
    if (!steps.length) return [];
    const groups = stateGroups(steps);
    return groups.map((g, k) => ({
        q: null, key: { value: '', display: '', slots: {} }, drawsAnswer: true, visual: false,
        footprint: { wMm: 40, hMm: null, measure: true, maxCols: 4 }, fclass: 'standard', measureLevel: 3,
        template: 'lesson-second', skill: example2.skill || '', pool: 'extra', lessonSecond: k, lessonSecondOf: groups.length,
        cellCls: 'mq-c2cell',
        render: (c) => `<div class="mq-c2"><div class="mq-c2nums">${g.steps.map((i) => stepMarker(i + 1)).join('')}</div>`
            + `<div class="mq-cdraw">${stateDrawing(example2, steps, groups, k, Object.assign({}, c, { hops: true }))}</div></div>`,
    }));
}

/** The example's fact in the other div_facts Mix forms, as chart examples (roles/lesson.js extras). */
export function sameFactForms(ex) {
    const [a, b] = operandsOf(ex.q || {}).map(Number);
    if (!b || a % b) return [];
    const Q = a / b;
    const cells = {
        standard: { template: 'equation', payload: { a, b, op: '/', result: Q, digits: 2, fact: true } },
        long: { template: 'division', payload: { dividend: a, divisor: b, quotient: Q, workRows: 0, fact: true } },
        fraction: { template: 'equation', payload: { a, b, op: '/', result: Q, notation: 'fraction', digits: 2, fact: true } },
    };
    const names = { standard: 'the same fact across', long: 'the same fact as long division', fraction: 'the same fact as a fraction' };
    return Object.keys(cells).filter((f) => f !== ex.q.divForm).map((f) => ({
        it: Object.assign({}, ex, { template: cells[f].template, q: Object.assign({}, ex.q, { divForm: f, cell: Object.assign({ v: 1 }, cells[f]) }) }),
        label: names[f],
    }));
}

/**
 * The ANCHOR CHART page (PAGE_TYPES 7.2, owner ruling 2026-09-25): a standalone reference - the
 * title, the worked example step by step in big panels, the other case(s) the practice pages
 * deal, the Say line and the lesson's chant. Nothing on it is written, so it has no Name, Date or
 * Score (PT-FRM-4) and is its own key (PT-KEY-7). The host draws it at L at every packet size.
 *
 * Lessons r2: the other examples are RESERVED before the panels are enlarged (the chart that
 * shows one case is no anchor for the rest of the problems). The first layout that fits wins:
 *   row    the panels (zoom >= 1) + the second example's row of states under them;
 *   final  the panels (zoom >= 0.85) + the other examples whole, side by side under them;
 *   grid3  one 3-column grid: the panels, the closing step as a panel, the other examples whole
 *          (zoom >= 0.8);
 *   one    the panels alone (the old fallback: no other example fits at a readable size).
 * The drawing is enlarged (PT-ANC-1's poster exception: nothing is written on it) until the
 * panels fill the body left over, never above 2 x (rows) / 1.6 x (2 x 2) or the panel's width,
 * and a panel grows past its content by a quarter at most, the content centred in it (H13).
 */
export function chartPage(input, ctx, data, example, states, draws, second, tailItem, finals = [], tailPanel = null, headItem = null) {
    const target = input.targetSkill ? [input.targetSkill] : (input.skills || []).slice(0, 1);
    const lesson = input.lesson || {};
    const f = frameOf({ skills: target, input, tabId: 'Anchor chart', score: 0, footerLeft: lesson.tagLine });
    // THE NAME / DATE LINE (lf-engine chart-name, owner 2026-11-14): the chart prints the header of every page - frame.js
    // pageHeader's own Name / Date fields under the teacher's header options, the same type and the same 2.25 pt rule (the
    // page renders it through page() -> pageHeader). Score is off: a chart has no graded slot (frameOf, score 0); a chart that
    // ever deals one passes its count there and the Score field follows. The header's height does not move (the row is 11 mm
    // with or without its fields, layoutHeader), so the chart's sizing is unchanged. EVERY anchor chart, a detailed lesson's
    // too (lead ruling 2026-11-14: no exception).
    const header = f.header;
    const m = bandMetrics(ctx, layoutHeader(header));
    const n = states.length;
    // CELL-FITS (lead via lf-engine 2026-11-20): the 2 x 2 chart whose panels do not fit the page even at zoom 1, and whose
    // drawings the host measured to fit one across but not two (two_step_letter_equation: story, bars and "= n" equation), was
    // drawn at zoom 1 anyway - squeezed into half-width panels, past the page edge into the Say band and the footer, while its
    // sizing said ok. It takes `chartFull`, one full-width panel a row (the panels run onto further chart pages below when
    // needed). A 2 x 2 chart that fits is unchanged, whatever its drawings measure.
    const lay0 = chartLayout(n, data);
    const halfTooNarrow = (d) => !!(d && d.measured && d.measured[2] && d.measured[2].fits === false && d.measured[1] && d.measured[1].fits !== false);
    const room0 = m.body - m.say - (data && data.chant ? { S: 13, M: 15, L: 17 }[ctx.size] + 1.5 : 0) - 2 - (tailItem ? Math.max(12, hOf(tailItem, 1)) + 4 * lay0.rows : 0);
    const overfull2 = lay0.cols === 2 && lay0.rows * Math.max(...states.map((st) => hOf(st, 2) + 1)) > room0;
    const lay = overfull2 && draws.some(halfTooNarrow) ? chartLayout(n, Object.assign({}, data || {}, { chartFull: true })) : lay0;
    const chant = data && data.chant ? data.chant : '';
    const chantH = chant ? { S: 13, M: 15, L: 17 }[ctx.size] + 1.5 : 0;
    const cols = lay.cols === 2 ? 2 : 1;
    // (`headFirst`: the head line above the panels takes its height as the tail line does)
    const tailH = (tailItem ? Math.max(12, hOf(tailItem, 1)) : 0) + (headItem ? Math.max(12, hOf(headItem, 1)) : 0);
    const availAll = m.body - m.say - chantH - 2;
    const avail = availAll - tailH;
    // The second example's row: one cell per state, sized to its tallest drawing.
    const k2 = second.length;
    const h2 = k2 ? Math.max(20, ...second.map((x) => hOf(x, Math.min(4, k2)))) : 0;
    const band2 = k2 ? m.strip + h2 : 0;
    // A panel at zoom z: its measured content (header, drawing, words) plus the drawing's growth.
    const base = states.map((st) => hOf(st, cols) + 1);
    const dH = states.map((st, k) => Math.max(1, hOf(draws[k], 2) - 6));
    const dLast = dH[dH.length - 1] || 1;
    const zW = states.map((st, k) => {
        const d = draws[k];
        const fitCols = [4, 3, 2, 1].find((c) => d && d.measured && d.measured[c] && d.measured[c].fits !== false) || 1;
        const boundW = isRound(example) ? 84 : 186 / fitCols - 6;
        const panelW = lay.variant === 'row' ? 186 * 0.42 : 186 / cols - 8;
        return panelW / boundW;
    });
    // (`chartMaxZoom`, lesson data - lane lf-ops sizes fix 2026-11-20: the panels grow to fill the page exactly, so a drawing the
    // measure under-reads by a millimetre - a times fact in the stack, tiles=null on the long-multiplication lesson - ran out of
    // its panel by 0.6 mm. A lesson may cap the growth; never under 1, absent nothing moves.)
    const zCap = data && Number(data.chartMaxZoom) >= 1 ? Number(data.chartMaxZoom) : Infinity;
    // (`chartRowFit`: the drawing at zoom z beside the side column's floor - its width caps the zoom, which may be under 1)
    const rowFit = !!lay.rowFit;
    const wD = rowFit ? drawWMm(example, 'L') : 0;
    const zMax = rowFit && wD > 0 ? Math.min(1.6, zCap, ROWFIT_DRAW_MM / wD) : Math.max(1, Math.min(lay.variant === 'row' ? 2 : 1.6, zCap, ...zW));
    const H = (z) => Math.max(...states.map((st, k) => base[k] + (z - 1) * dH[k]));
    // The largest zoom in [lo, hi] at which `total(z)` fits `room`; 0 when not even `lo` does.
    const solve = (total, room, lo, hi) => {
        if (total(hi) <= room) return hi;
        if (total(lo) > room) return 0;
        let a = lo, b = hi;
        for (let i = 0; i < 24; i++) { const mid = (a + b) / 2; if (total(mid) <= room) a = mid; else b = mid; }
        return Math.floor(a * 100) / 100;
    };
    const fin = finals.slice(0, 2);
    const fits3 = (x) => !!(x && x.measured && x.measured[3] && x.measured[3].fits !== false);
    let mode = 'one';
    let z = 0;
    let hF = 0;
    // 1. row: the second example's states under the panels, the panels at zoom 1 or more.
    const wide = !!(data && data.chartWide);
    if (k2 && !wide && lay.rows * H(1) + band2 <= avail) { mode = 'row'; z = solve((q) => lay.rows * H(q), avail - band2, 1, zMax); }
    // 2. final: the other examples whole, side by side - three across where a third case fits
    //    (lessons r3: rounding's 90s -> 100), else two; the panels a little smaller.
    let finShown = fin;
    let finCols = 2;
    // `chartWide` (one drawing a row): the other examples whole, one under the other.
    for (const [list, c] of wide ? [[fin, 1], [fin.slice(0, 1), 1]] : [[finals.slice(0, 3), 3], [fin, 2]]) {
        if (mode !== 'one' || (!wide && (lay.cols !== 2 || list.length !== c || (c === 3 && !list.every(fits3)))) || !list.length) continue;
        const hF1 = wide ? list.reduce((a, x) => a + hOf(x, 1), 0) : Math.max(...list.map((x) => hOf(x, c)));
        const HF = (q) => hF1 - (1 - q) * dLast;
        const zb = solve((q) => lay.rows * H(q) + HF(q), avail, 0.85, 1);
        if (zb) { mode = 'final'; z = zb; hF = HF(zb); finShown = list; finCols = c; }
    }
    // 3. grid3: the panels, the closing step and the other examples share one 3-column grid.
    const cells3 = states.concat(tailPanel ? [tailPanel] : [], fin);
    const dOf = (x) => { const k = states.indexOf(x); return k >= 0 ? dH[k] : fin.includes(x) || (x && x.tailDraws) ? dLast : 0; };
    const rows3 = Math.ceil(cells3.length / 3);
    // Each row as tall as its own tallest cell (a panel whose name wraps sets only its own row).
    const rowsAt = (q) => Array.from({ length: rows3 }, (_, r) => Math.max(...cells3.slice(r * 3, r * 3 + 3).map((x) => hOf(x, 3) + 1 + (q - 1) * dOf(x))));
    const sum = (a) => a.reduce((t, v) => t + v, 0);
    if (mode === 'one' && fin.length && cells3.length <= 6 && cells3.every(fits3)) {
        const zc = solve((q) => sum(rowsAt(q)), availAll, 0.8, 1);
        if (zc) { mode = 'grid3'; z = zc; }
    }
    // (a chart with a step-n band under its panels - lesson 3a r4, critic r2 D1: the panels never overflow into the
    // band; below zoom 1 the drawing shrinks a little rather than spill past the grid's rule)
    // (the band's grid takes its own frame rule: a panel measured one-up may still wrap its name - leave it 4 mm a row)
    const availP = tailItem ? avail - 4 * lay.rows : avail;
    // (lesson 7 D1: when even zoom 1 does not fit, the old fallback drew the chart at 0.7-1 silently - its stories at
    // 12-13 pt. It is now REPORTED: sizing.fallback, and sizing.ok false when the zoom is under 1, so the host fails the
    // build result and the compiler refuses the chart. The drawing itself is unchanged.)
    let fallback = false;
    // CELL-FITS (lead via lf-engine 2026-11-20): panels that do not fit one page even at zoom 1 were drawn at zoom 1 anyway
    // and ran over the Say band, the footer and the page edge (sizing said ok: the zoom was 1). Without a tail band they now
    // run onto as many chart pages as they need, at full size (`perPage` panel rows a page); nothing shrinks. Only a chartFull
    // chart (above): a chart whose measured panels merely read taller than the page prints as before (its measure over-reads
    // its render - add_wp_10, fact_family_sort ... are inside their page by CELL-FITS).
    let perPage = 0;
    let rowFitPack = null;
    if (mode === 'one') {
        // (`chartMinZoom`, lesson data - lane lf-ops sizes: a long-multiplication grid - top number, two rows, the sum and their
        // carry boxes - is ~20 mm too tall for two panel rows at zoom 1; it may draw down to this zoom, never under LR-15's 0.8,
        // rather than run over the Say band. Absent, the floor stays 1 and no chart moves.)
        const zMin = data && Number(data.chartMinZoom) >= 0.8 && Number(data.chartMinZoom) < 1 ? Number(data.chartMinZoom) : 1;
        const z1 = zMax >= zMin ? solve((q) => lay.rows * H(q), availP, zMin, zMax) : 0;
        if (z1) z = z1;
        else if (rowFit && !tailItem && zMax >= zMin && H(zMin) <= availP && lay.rows > 1) {
            // (`chartRowFit`, lf-ops sizes N-round, critic r2 N5 - CHART-PAGES / CHART-FILL: the run-on chart took 3 pages, the last two
            // one panel each and 40-45 % blank. The fewest pages first, then the largest zoom with that count, then the panels
            // shared evenly - the last page holds the Say and Rule bands under its panels)
            // (each panel its own height: its heads - a merged panel holds two or three - and its drawing at the zoom)
            const hk = (k, q) => base[k] + (q - 1) * dH[k];
            const R1 = availP + m.say + chantH, R2 = availP;
            const packAt = (q) => {
                const h = states.map((_, k) => hk(k, q));
                const sumOf = (a, b) => h.slice(a, b).reduce((t, v) => t + v, 0);
                let bestP = null;
                const walk = (start, cuts) => {
                    if (start === n) return;
                    for (let end = start + 1; end <= n; end++) {
                        const last = end === n;
                        if (sumOf(start, end) > (last ? R2 : R1)) break;
                        const next = cuts.concat([[start, end]]);
                        if (last) {
                            // the fewest pages; then the most even fill of the pages after the first (their white, CHART-FILL)
                            const white = Math.max(0, ...next.slice(1).map(([a, b], i) => 1 - sumOf(a, b) / (i === next.length - 2 ? R2 : R1)));
                            if (!bestP || next.length < bestP.cuts.length || (next.length === bestP.cuts.length && white < bestP.white)) bestP = { cuts: next, white, h };
                        } else walk(end, next);
                    }
                };
                walk(0, []);
                return bestP;
            };
            let best = null;
            for (let q = Math.floor(zMax * 100) / 100; q >= zMin - 1e-9; q = Math.round((q - 0.01) * 100) / 100) { const pk = packAt(q); if (pk && (!best || pk.cuts.length < best.pk.cuts.length)) best = { pk, q }; }
            if (best) { z = best.q; perPage = 1; rowFitPack = best.pk; } else { fallback = true; z = zMin; }
        }
        else if (lay !== lay0 && !tailItem && H(1) <= availP && lay.rows > 1) {
            z = 1; perPage = Math.max(1, Math.floor((availP + m.say + chantH) / H(1)));
            // (`chartMinZoom`, lane lf-ops sizes A9: an area-model chart printed ONE full-width panel a chart page - 4 pages, each
            // ~40 % blank; when a zoom down to the lesson's floor puts one more panel row on each page, it takes the largest such zoom)
            if (zMin < 1) {
                const rowsAt = (q) => Math.floor((availP + m.say + chantH) / H(q));
                const zz = rowsAt(zMin) > perPage ? solve((q) => (rowsAt(q) > perPage ? 0 : 1), 0, zMin, 1) : 0;
                if (zz) { z = zz; perPage = rowsAt(zz); }
            }
        }
        else { fallback = true; z = tailItem ? solve((q) => lay.rows * H(q), availP, 0.7, 1) || 0.7 : 1; }
    }
    const withZoom = (x, c) => Object.assign(planItem(Object.assign({}, x, { render: (cc, o) => x.render(Object.assign({}, cc, { chartZoom: z }), o) }), { cols: c, nolabel: true }), { cls: x.cellCls });
    const sections = [];
    const more = [];   // (the chart pages after the first, when its panels run on: perPage)
    let rowH;
    let room;
    if (perPage) {
        room = availP;
        // (lf-ops sizes r2, critic r1 F8: the rows are as tall as the panels AT THE ZOOM they draw - `chartMinZoom` took a zoom
        // under 1 to put a second row on the page, but the rows stayed H(1) tall: 2 x 129.7 mm in a 239 mm body, the chart
        // 22 mm into the footer on area_model_2by2 / 3by2 M and L; ws-cell-checks OVERFLOW lesson)
        rowH = H(z);
        // (a page before the last has the Say and Rule bands' room too: perPage rows; the last page holds what fits above them)
        const per = perPage * cols;
        const lastPer = Math.max(1, Math.floor(availP / H(z))) * cols;
        const cuts = [];
        if (rowFitPack) {
            for (const [a, b] of rowFitPack.cuts) cuts.push(states.slice(a, b));
        } else {
            for (let k = 0; k < states.length; k += per) cuts.push(states.slice(k, k + per));
            const tail0 = cuts[cuts.length - 1];
            if (tail0.length > lastPer) cuts.splice(cuts.length - 1, 1, tail0.slice(0, tail0.length - lastPer), tail0.slice(tail0.length - lastPer));
        }
        for (const [k, chunk] of cuts.entries()) {
            // (`chartRowFit`: each page's rows take its room - a quarter taller than the panel at most, the drawing centred in it)
            const grid = gridPart(chunk.map((st) => withZoom(st, cols)), { cols, rows: Math.ceil(chunk.length / cols), cellH: rowH, labels: 'none', cls: 'mq-chartgrid' });
            if (rowFitPack) {
                // (each row as tall as its own panel, the page's room shared out - a quarter taller at most, the drawing centred)
                const roomK = (k === cuts.length - 1 ? availP : availP + m.say + chantH) - 1;
                const hs = chunk.map((st) => rowFitPack.h[states.indexOf(st)]);
                const kk = Math.min(1.25, Math.max(1, roomK / hs.reduce((t, v) => t + v, 0)));
                grid.rowsTpl = hs.map((h) => `${Math.round(h * kk * 10) / 10}fr`).join(' ');
                grid.height = `${Math.round(hs.reduce((t, v) => t + v * kk, 0) * 100) / 100}mm`;
            }
            (k === 0 ? sections : (more[more.length] = [])).push(grid);
        }
    } else if (mode === 'grid3') {
        room = availAll;
        const hr = rowsAt(z);
        const tot = sum(hr);
        // The spare height goes to the rows in proportion (a row grows by a quarter at most).
        const k = Math.min(1.25, room / tot);
        // (`chartEqualRows`, lesson data - the detailed lesson maker, lesson 5: every row of the grid one height, PG-11)
        const rowsMm = data && data.chartEqualRows ? hr.map(() => Math.max(...hr) * Math.min(1.25, room / (Math.max(...hr) * hr.length))) : hr.map((h) => h * k);
        rowH = Math.max(...rowsMm);
        const grid = gridPart(cells3.map((x) => withZoom(x, 3)), { cols: 3, rows: rows3, labels: 'none', cls: 'mq-chartgrid' });
        grid.rowsTpl = rowsMm.map((h) => `${Math.round(h * 10) / 10}fr`).join(' ');
        grid.height = `${Math.round(sum(rowsMm) * 100) / 100}mm`;
        sections.push(sum(rowsMm) >= room - 2 ? Object.assign(grid, { cls: 'mq-chartgrid', height: '' }) : grid);
    } else {
        room = avail - (mode === 'row' ? band2 : mode === 'final' ? hF : 0);
        rowH = Math.max(H(z), Math.min(room / lay.rows, H(z) * 1.25));
        // The panels take the body left over (by flex: the header's real height is only known to
        // the page) whenever they already use all of it, or when they are rows (the side column
        // spreads).
        const fill = lay.variant === 'row' || lay.rows * rowH >= room - 2;
        if (headItem) sections.push(gridPart([Object.assign(planItem(headItem, { cols: 1, nolabel: true }), { cls: headItem.cellCls })], { cols: 1, rows: 1, cellH: Math.max(12, hOf(headItem, 1)), labels: 'none', cls: 'mq-ctailgrid mq-cheadgrid' }));
        const grid = gridPart(states.map((st) => withZoom(st, cols)), { cols, rows: lay.rows, cellH: rowH, labels: 'none', cls: 'mq-chartgrid' });
        // (`chartMaxStates` - critic cbt r1 D8: a merged panel holds two step heads, the next one; equal rows left a 38 % band
        // under the shorter. Each one-column panel is as tall as ITS content, a quarter more at most, the rest under the grid)
        if (cols === 1 && data && Number(data.chartMaxStates) > 0 && lay.rows === states.length) {
            const own = states.map((_, k) => base[k] + (z - 1) * dH[k]);
            const kk = Math.min(1.25, Math.max(1, room / own.reduce((a, b) => a + b, 0)));
            const rowsMm = own.map((h) => h * kk);
            grid.rowsTpl = rowsMm.map((h) => `${Math.round(h * 10) / 10}fr`).join(' ');
            grid.height = `${Math.round(rowsMm.reduce((a, b) => a + b, 0) * 100) / 100}mm`;
            sections.push(grid);
        } else
        sections.push(fill ? Object.assign(grid, { cls: 'mq-chartgrid', height: '' }) : grid);
        if (tailItem) sections.push(gridPart([Object.assign(planItem(tailItem, { cols: 1, nolabel: true }), { cls: tailItem.cellCls })], { cols: 1, rows: 1, cellH: Math.max(12, hOf(tailItem, 1)), labels: 'none', cls: 'mq-ctailgrid' }));
        // Height still spare after the panels: the other examples take it, up to a third more.
        const spare = Math.max(0, room - lay.rows * rowH);
        if (mode === 'row') {
            const label = data && data.second && data.second.label ? data.second.label : '';
            sections.push({
                kind: 'band', label: 'Another example:', instr: label,
                content: gridPart(second.map((x) => Object.assign(planItem(x, { cols: Math.min(4, k2), nolabel: true }), { cls: x.cellCls })), { cols: k2, rows: 1, cellH: h2 + Math.min(spare, h2 * 0.3), labels: 'none' }),
            });
        }
        if (mode === 'final') {
            const fr = Math.max(1, Math.ceil(finShown.length / finCols));
            sections.push(gridPart(finShown.map((x) => withZoom(x, finCols)), { cols: finCols, rows: fr, cellH: (hF + Math.min(spare, hF * 0.3)) / fr, labels: 'none', cls: 'mq-cfinalgrid' }));
        }
    }
    // `sayWords` (lesson data; the detailed lesson maker): the Say line reads the example's number
    // name, so the chart shows the number in all three forms (numeral, expanded, words).
    const sayN = data && data.sayWords ? pvNumberOf(example) : null;
    // (`chartSay(q)`, lesson data - the detailed lesson maker, lesson 5 r3: the chart's Say in the lesson's own words, In / Out)
    const ownSay = data && typeof data.chartSay === 'function' && example ? (() => { try { return data.chartSay(example.q); } catch (e) { return ''; } })() : '';
    const last = more.length ? more[more.length - 1] : sections;
    last.push({ kind: 'say', frame: ownSay || (sayN !== null ? `${sayN} is ${numberWords(sayN)}.` : oralFrameOf(example || {}, { fill: true })), digits: 2 });
    if (chant) last.push({ kind: 'html', html: `<div class="ws-band mq-cchantband" style="height:${chantH - 1.5}mm"><div class="mq-cchant"><b>Rule:</b><span>${esc(chant)}</span></div></div>` });
    const shown = mode === 'row' ? 1 : mode === 'final' ? finShown.length : mode === 'grid3' ? fin.length : 0;
    return {
        header, sections, more, zoom: z, second: shown, mode,
        // `ok`: drawn at its planned size - a fallback zoom under 1 is a FAILURE (lesson 7 D1; print-sheet chartSizing)
        sizing: { mode, zoom: z, fallback, ok: !(fallback && z < 1), ...(perPage ? { pages: 1 + more.length } : {}), avail: +avail.toFixed(1), room: +room.toFixed(1), rowH: +rowH.toFixed(1), base: base.map((v) => +v.toFixed(1)), dH: dH.map((v) => +v.toFixed(1)), zMax: +zMax.toFixed(2), h2: +h2.toFixed(1), k2, hF: +hF.toFixed(1), h3: cells3.map((x) => +hOf(x, 3).toFixed(1)), fits3: cells3.map(fits3), why3: cells3.map((x) => (x.measureWhy && x.measureWhy[3]) || '') },
    };
}

/** The anchor chart's sizing as a build result reports it (lesson 7 D1): {mode, zoom, fallback, ok}, or null. */
export function chartSizingOf(chartRes) {
    const sz = chartRes && chartRes.plan && chartRes.plan.meta && chartRes.plan.meta.chartSizing;
    if (!sz) return null;
    return { mode: sz.mode, zoom: sz.zoom, fallback: !!sz.fallback, ok: sz.ok !== false };
}

export default { chartSizingOf, pickExample, lessonExample, pickSecond, otherExamples, stateDrawing, chartLayout, stateItems, finalItems, finalDrawing, secondItems, sameFactForms, chartPage };

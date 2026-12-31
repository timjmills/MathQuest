// js/modules/lesson-player/plan.js
// THE LESSON PLAYER'S PLAN (design/cards/lesson-player/lesson-player.md, lane lf-hosts). Pure: no DOM, no window, no state,
// no Math.random, so node gates (tests/scripts/ws-lesson-player.mjs --unit) read exactly what the screen plays.
//
//   PLAYER_PARTS                 the five player parts in their fixed order (P-1, P-ON-1); `built` says which parts this
//                                slice plays - the others open as a navigable "coming soon" stage (D11: never locked)
//   partOf(id)                   a part by id (null for an unknown id)
//   resolveLessonId(idOrSlug)    the library id of a lesson id or slug ('add-within-10' -> 'Y1.B2.S9'), or null
//   lessonSeedOf(id)             D2: the packet seed S of a lesson - the seed the lesson's White Rose print screen deals it
//                                with (wrm-links.js wrmLessonSeed of its step id), so the screen = the printed packet
//   lessonVariantOf(id)          the lesson's variant (wrmLessonVariant), which moves a times-table example with it
//   chartRequest(id, seed)       the buildSheet request that deals the lesson's ANCHOR CHART: the player takes its I do
//                                example from that build (res.lesson.chart.exampleQs[0]), never re-deals it (D2, P-ON-5)
//   parseLaunch(search)          ?lesson=&part=&s=&mode= -> {lesson, part, seed, mode} (D8, D11)
//   launchSearch(l)              the inverse: the query string of a launch (the part bar keeps the URL in step)
//   planIdo(exampleQ, data)      the I do part of one example: one STATE per worked step (P-LC-9), each with the routine's
//                                step name (the Steps strip), the provider's own words for THIS example (L6) and the
//                                drawing state it shows; the filled Say line (sayLineOf, P-17) and the routine's chant
//   planLesson(id, {seed, mode, example})   the whole plan: {id, slug, title, seed, variant, mode, parts:[...]} - one
//                                entry per PLAYER_PARTS id; every part's items are planned here (and D12's
//                                itemsFor(req)), never in the screen module.
//   dealPractice(part, S, ...)   the You do's six and the Exit ticket's three questions (D2 seeds), none met before

import { lessonById, lessonIdOf, lessonData, practiceRef } from '../lessons/library.js';
import { workedStepsOf, sayLineOf } from '../sheet/anchors.js';
import { stateGroups, namedSteps } from '../sheet/lesson-pages/common.js';
import { fitLessonData } from '../sheet/roles/lesson.js';
import { wrmLessonSeed, wrmLessonVariant } from '../wrm-links.js';

export const PLAYER_PARTS = Object.freeze([
    Object.freeze({ id: 'warmup', name: 'Warm-up', built: true, slice: 2 }),
    Object.freeze({ id: 'ido', name: 'I do', built: true, slice: 1 }),
    Object.freeze({ id: 'wedo', name: 'We do', built: true, slice: 2 }),
    Object.freeze({ id: 'youdo', name: 'You do', built: true, slice: 3 }),
    Object.freeze({ id: 'exit', name: 'Exit ticket', built: true, slice: 3 }),
]);
export const PART_IDS = Object.freeze(PLAYER_PARTS.map((p) => p.id));
export const DEFAULT_PART = 'ido';
export const MODES = Object.freeze(['board', 'pupil']);
// The modes the player plays (slice 2 builds pupil mode: self-paced, saves the part reached, D4).
export const BUILT_MODES = Object.freeze(['board', 'pupil']);
/** The most Warm-up cells (one per prerequisite skill, card §2) and the We do items (2-3, P-LC-7). */
export const WARM_MAX = 3;
export const WEDO_MIN = 2;
export const WEDO_MAX = 3;
/** D2: the seed of item i of a part dealt by the player itself: Warm-up S+100+i, We do S+200+i, You do S+300+i, Exit S+900+i. */
const PART_OFFSET = Object.freeze({ warmup: 100, wedo: 200, youdo: 300, exit: 900 });
export const partSeed = (S, part, i = 0) => ((Number(S) >>> 0) + (PART_OFFSET[part] || 0) + (Number(i) || 0)) >>> 0;
/** The You do and Exit ticket items (card §2). */
export const YOUDO_N = 6;
export const EXIT_N = 3;
/** The words of We do rung 3 (card §2: "'What comes next?' + Steps row highlighted"). */
export const RUNG3_WORDS = 'What comes next?';

export const partOf = (id) => PLAYER_PARTS.find((p) => p.id === id) || null;

export const resolveLessonId = (idOrSlug) => lessonIdOf(idOrSlug);

export function lessonSeedOf(id) {
    const lid = lessonIdOf(id);
    return lid ? wrmLessonSeed({ step: lid, key: lid }) : 0;
}

export function lessonVariantOf(id) {
    const lid = lessonIdOf(id);
    return lid ? wrmLessonVariant({ step: lid, key: lid }) : 0;
}

/** The anchor chart's build request (the lesson print screen's request, chart part, at L as the chart always prints). */
export function chartRequest(id, seed) {
    const lid = lessonIdOf(id);
    const ref = lid ? practiceRef(lid) : null;
    return {
        role: 'lesson', lessonId: lid,
        sections: [{ skills: ref ? [ref] : [] }],
        practicePages: 1, mixed: false, parts: ['chart'],
        size: 'M', look: 'auto', paper: 'A4', header: { name: true, date: true, score: true, title: true }, key: false,
        seed: Number(seed) >>> 0, lessonVariant: lessonVariantOf(lid),
    };
}

/** ?lesson=&part=&s=&mode= (unknown part -> I do; a mode this slice does not play (pupil) -> board, BUILT_MODES). */
export function parseLaunch(search = '') {
    let p;
    try { p = new URLSearchParams(String(search || '')); } catch (e) { return null; }
    const raw = p.get('lesson');
    if (!raw) return null;
    const lesson = lessonIdOf(raw);
    const partRaw = String(p.get('part') || DEFAULT_PART).toLowerCase();
    const part = PART_IDS.includes(partRaw) ? partRaw : DEFAULT_PART;
    const sRaw = p.get('s');
    const seed = sRaw !== null && sRaw !== '' && Number.isFinite(Number(sRaw)) ? Number(sRaw) >>> 0 : (lesson ? lessonSeedOf(lesson) : 0);
    const modeRaw = String(p.get('mode') || 'board').toLowerCase();
    const mode = BUILT_MODES.includes(modeRaw) ? modeRaw : 'board';
    // (D4: a pupil link without ?part= resumes at the last part reached - `partGiven` tells the screen whether to look)
    return { raw, lesson, part, seed, mode, board: p.get('board') === '1', partGiven: p.has('part') && PART_IDS.includes(partRaw) };
}

export function launchSearch({ raw, lesson, part, seed, mode, board }) {
    const p = new URLSearchParams();
    p.set('lesson', raw || lesson);
    p.set('part', part || DEFAULT_PART);
    p.set('s', String(Number(seed) >>> 0));
    p.set('mode', mode || 'board');
    if (board) p.set('board', '1');
    return `?${p.toString()}`;
}

/**
 * The I do of one example. A provider with fewer than 2 worked steps gives ONE state (the problem answered in grey):
 * the player never invents steps (M-LP1).
 */
export function planIdo(exampleQ, data0 = null) {
    if (!exampleQ) return null;
    const it = { q: exampleQ };
    const steps = workedStepsOf(it);
    const data = fitLessonData(data0, it);
    const groups = steps.length ? stateGroups(steps) : [];
    const named = steps.length ? namedSteps(steps, data) : [];
    const groupOf = (i) => Math.max(0, groups.findIndex((g) => g.steps.includes(i)));
    const say = sayLineOf(it);
    const states = steps.map((s, i) => ({
        n: i + 1,
        name: (named[i] && named[i].name) || s.text,
        icon: (named[i] && named[i].icon) || '',
        words: (named[i] && named[i].words) || s.text,
        note: (named[i] && named[i].note) || '',
        group: groupOf(i),
        marks: (s.marks || []).map((m) => ({ slot: m && m.slot, value: m && m.value !== undefined ? String(m.value) : '' })),
    }));
    return {
        part: 'ido',
        example: { text: String(exampleQ.text || ''), ans: exampleQ.ans, categoryId: exampleQ.categoryId || '', skillId: exampleQ.skillId || '', seed: exampleQ.seed },
        steps: states,
        groups: groups.map((g) => g.steps.slice()),
        say,
        chant: (data && data.chant) || '',
        worked: steps.length >= 2,
    };
}

/** A dealt question as the plan keeps it (plain data: the gates JSON-compare plans). */
const qRef = (q) => ({ text: String((q && q.text) || ''), ans: q ? q.ans : '', seed: q ? q.seed : undefined, categoryId: (q && q.categoryId) || '', skillId: (q && q.skillId) || '' });

/**
 * The Warm-up (card §2): one cell per prerequisite skill, at most WARM_MAX - the FIRST item of each skill the printed
 * lesson sheet's Warm-up band deals (`warmQs`, one list per skill; P-ON-5: screen = paper), each with its library
 * instruction and, where the lesson's Prerequisite Check routes that skill, its "If missed" lesson.
 */
/**
 * "Show me" after two wrong Checks (P-ON-7, SP-40): the item's worked steps in words from step `from`, at most two; the step
 * that writes the answer is never one of them (P-ON-8).
 */
const ansStep = (s) => (s.marks || []).some((m) => m && /^(ans|answer)/.test(String(m.slot || '')));
/** A worked step's words for the screen: the only box is the answer's, so working that paper writes is said here. */
const said = (s, t = s.text) => (ansStep(s) ? String(t || '') : String(t || '').replace(/(^|[.:] )Write\b/g, '$1Say'));
// (a step that ends in the answer asks for it: "10 − 4 = ?")
function showOf(steps, from = 0, q = {}) {
    const ans = String(q.ans === undefined ? '' : q.ans).replace(/\W/g, '');
    // (a number the question itself gives is never hidden, though it may equal the answer: 6 = ? + 3)
    const given = (String(q.text || '').replace(/<[^>]*>/g, ' ').match(/\d+/g) || []).includes(ans);
    const hide = ans ? new RegExp(`(${given ? '=' : '(?:=|\\bis|\\bare)'}\\s*)${ans}(?!\\d)`, 'g') : null;
    return (steps || []).slice(from).filter((s) => !ansStep(s) && s.text).slice(0, 2)
        .map((s) => (hide ? said(s).replace(hide, '$1?').replace(/\?\./g, '?') : said(s))).join(' ');
}

export { showOf };

export function planWarmup(warmQs = [], data = null, instr = [], stepsOf = () => []) {
    const pre = (data && Array.isArray(data.prereqs) ? data.prereqs : []);
    const items = [];
    (warmQs || []).forEach((list, k) => {
        const q = (list || [])[0];
        if (!q || items.length >= WARM_MAX) return;
        const key = `${q.categoryId}:${q.skillId}`;
        const keyOf = (p) => p.key || (p.ref ? `${p.ref.categoryId}:${p.ref.skillId}` : '');
        const route = pre.find((p) => p && keyOf(p) === key && p.lesson) || null;
        const why = ((data && data.skills) || []).find((s) => s && s.key === key);
        items.push(Object.assign(qRef(q), { instr: String(instr[k] || ''), why: (why && why.why) || '', ifMissed: route ? { lesson: route.lesson, title: route.title || '' } : null, show: showOf(stepsOf(q), 0, q) || (route && route.title ? `Ask your teacher for help with “${route.title}”.` : 'Ask your teacher for help.') }));
    });
    return { part: 'warmup', items };
}

/** The Steps strip of one We do item: its OWN step names (a name may carry the item's numbers), the answer never told. */
function namesOf(q, steps, data0) {
    let named = [];
    try { named = steps.length ? namedSteps(steps, fitLessonData(data0, { q })) : []; } catch (e) { named = []; }
    const ans = String(q && q.ans !== undefined ? q.ans : '').trim();
    // (told = the answer's number stands in the step more often than in the question itself: 144 ÷ 12 already shows a 12)
    const times = (t) => (String(t || '').replace(/<[^>]*>/g, ' ').match(/\d+/g) || []).filter((x) => x === ans).length;
    return steps.map((s, i) => {
        const name = (named[i] && named[i].name) || s.text || '';
        return /\d/.test(name) && (ansStep(s) || times(name) > times(q && q.text)) ? 'Write the answer.' : said(s, name).replace(/\u00a0/g, ' ');
    }).filter((x, i, a) => x && x !== a[i - 1]);
}

/**
 * The We do (card §2, P-LC-7, P-ON-7): the printed Guided cells (`weDoQs`), 2-3 of them, item i opening at rung i+1
 * (1 = the next step's working marks grey + its sentence, 2 = its sentence, 3 = "What comes next?" + its Steps row). The
 * next step is the item's first worked step (the pupil starts each item at the beginning); its sentence is the provider's
 * own words for THIS item (L6). A step that only writes the answer is never the hint (P-ON-8: no hint gives the answer).
 */
export function planWeDo(weDoQs = [], stepsOf = () => [], instr = '', data = null) {
    const items = (weDoQs || []).slice(0, WEDO_MAX).map((q, i) => {
        const steps = stepsOf(q) || [];
        let h = steps.findIndex((s) => !ansStep(s));
        if (h < 0) h = 0;
        return Object.assign(qRef(q), { rung: Math.min(3, i + 1), hintStep: h, sentence: steps[h] ? said(steps[h]) : '', steps: steps.length, show: showOf(steps, h + 1, q) || (steps[h] ? said(steps[h]) : ''), names: namesOf(q, steps, data) });
    });
    return { part: 'wedo', items, instr: String(instr || '') };
}

/**
 * Deal a part of the practice skill: item i at partSeed(S, part, i), dealt again (its seed + 1000 each time) while it repeats
 * a question of `met` or of this part, or - `wants`, one test per item: the lesson's cases - is not the case asked. A small
 * skill may have too few different questions: then a question met in another part, never one of this part, then any.
 * `again`: the Exit ticket's earlier tries - each new try asks new questions.
 * `deal(seed, k)` -> question or null; `keyOf(q)` -> its identity.
 */
export function dealPractice(part, S, n, { deal, keyOf, met = [], wants = null, again = 0, tries = wants ? 90 : 24 }) {
    const out = [], mine = new Set(), old = new Set(met);
    for (let i = 0; i < n; i++) {
        let best = null, rank = 0;
        for (let t = 0; t < tries && rank < 4; t++) {
            // (a later try moves 7 places on in the skill's own order of kinds, so no kind is out of reach)
            const q = deal((partSeed(S, part, i) + 1000 * t + 100000 * again) >>> 0, i + 7 * t);
            if (!q) continue;
            const key = keyOf(q);
            const r = mine.has(key) ? 1 : old.has(key) ? 2 : wants && wants[i] && !wants[i](q) ? 3 : 4;
            if (r > rank) { best = q; rank = r; }
        }
        if (best) { mine.add(keyOf(best)); out.push(best); }
    }
    return out;
}

/** The You do / Exit ticket items: the practice skill's instruction; the You do may show its first steps on request (P-ON-7). */
export function planSet(part, qs = [], instr = '', stepsOf = () => []) {
    return { part, items: (qs || []).map((q) => Object.assign(qRef(q), { instr: String(instr || ''), show: part === 'youdo' ? showOf(stepsOf(q), 0, q) : '' })) };
}

/** The whole plan of a lesson. `example`: the anchor chart's example question (from chartRequest's build). */
export function planLesson(id, { seed, mode = 'board', example = null, title = '', warmQs = null, weDoQs = null, warmInstr = [], weDoInstr = '', youDoQs = null, exitQs = null, setInstr = '', stepsOf = null } = {}) {
    const lid = lessonIdOf(id);
    if (!lid) return null;
    const l = lessonById(lid);
    const S = seed === undefined || seed === null ? lessonSeedOf(lid) : Number(seed) >>> 0;
    const data = lessonData(lid);
    const ido = planIdo(example, data);
    // (a pupil alone reads a note as an instruction for THIS sum: the equal-numbers note shows only where the numbers are equal;
    // on the board the teacher says it, as the printed chart does)
    if (ido && mode === 'pupil') {
        const m = /(\d+)\s*\+\s*(\d+)/.exec(String((example && example.text) || '').replace(/<[^>]*>/g, ' '));
        if (m && m[1] !== m[2]) ido.steps.forEach((s) => { if (/^Same numbers\?/.test(s.note)) s.note = ''; });
    }
    return {
        id: lid, slug: l.slug || '', title: title || '',
        seed: S, variant: lessonVariantOf(lid), mode: MODES.includes(mode) ? mode : 'board',
        practice: practiceRef(lid),
        parts: PLAYER_PARTS.map((p) => (p.id === 'ido'
            ? Object.assign({ name: p.name, built: true }, ido || { part: 'ido', steps: [], say: '', chant: '', worked: false })
            : p.id === 'warmup' ? Object.assign({ name: p.name, built: true }, planWarmup(warmQs || [], data, warmInstr, stepsOf || ((q) => workedStepsOf({ q }))))
                : p.id === 'wedo' ? Object.assign({ name: p.name, built: true }, planWeDo(weDoQs || [], stepsOf || ((q) => workedStepsOf({ q })), weDoInstr, data))
                    : Object.assign({ name: p.name, built: true }, planSet(p.id, (p.id === 'exit' ? exitQs : youDoQs) || [], setInstr, stepsOf || ((q) => workedStepsOf({ q })))))),
    };
}

export default { PLAYER_PARTS, PART_IDS, partSeed, planWarmup, planWeDo, planSet, dealPractice, partOf, resolveLessonId, lessonSeedOf, lessonVariantOf, chartRequest, parseLaunch, launchSearch, planIdo, planLesson };

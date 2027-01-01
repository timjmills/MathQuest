// js/modules/lessons/prereqs.js
// BACK-COMPAT VIEW of the lesson library (design/LESSON_LIBRARY_PLAN.md §2): the lesson data keyed
// by SKILL ('category:skill'), as the first sample lessons were. The data itself now lives in the
// library - a ROUTINE (the teaching) and a LESSON (routine + practice skill + Warm-up + Mixed
// partners + Prerequisite Check) in lessons/families/*.js, merged by lessons/library.js; read
// lessons/schema.js for the shapes and design/LESSON_RULES.md (its NEW LESSON CHECKLIST) before
// adding one. lessonFor() returns, for every skill, exactly the record this file held before the
// move (2026-10-30; lead decision D3: every packet byte-identical) - the library's own fields
// (archetype, cases, caps) and the Prerequisite Check (`prereqs`, read by lesson id through
// library.js lessonData) are not in it.
//
// For each lesson skill the record names what the Warm-up reviews - the prerequisite SKILLS
// (drawn from their own generators through generateQuestionFor), the CONCEPTS and the
// VOCABULARY - and how the lesson's steps are made memorable (numbered steps, one icon per
// action, and a chant only where one genuinely helps).
//
// THE SHAPE, and how it grows into the vertical-alignment map the vision asks for:
//
//   'category:skill' -> {
//     skills:   [{key: 'category:skill', opts?, why}]   prerequisite skills, nearest first
//                                                      (the "prerequisite of" edges of the map)
//     concepts: [{id, text}]                           the ideas the skill leans on (concept nodes)
//     vocab:    [{word, meaning, picture}]              <= 3 words (P-LG-6), each with a line-art
//                                                      picture the lesson draws (lesson.js VOCAB_PICTURES)
//     steps:    [{icon, text}]                          the lesson's general steps: 2-5 words each where
//                                                      that is enough (P-5: 10 at most). Their count
//                                                      equals the skill's worked steps for the
//                                                      example, so step n of the list IS state n of
//                                                      the worked example (one icon per action)
//     chant:    '...' | ''                              a short rule to say together, or none
//     format:   {kind, why}                             the memorable-step format chosen, and why
//     example:  {match}                                 the worked example: a /regex/ its provider
//                                                      steps must contain (the strategy taught)
//     mixWith:  [{key, opts?}]                          Mixed practice partners (earlier skills)
//   }
//
// Later, the full map adds `leadsTo` / `buildsOn` edges between skills and concept nodes; this
// file keeps the same keys so a lesson reads the map instead of a hand list without changing.
//
// Pure (no DOM, no state). Every skill key must be a live skill (ws-lesson-coverage checks); every
// standard a lesson prints comes from js/modules/standards.js (standardsFor), never from this file.

import { LESSONS as LIBRARY_LESSONS, engineRecord, lessonData, lessonIdOf } from './library.js';

/** The action icons a step may use (drawn by sheet/lesson-icons.js). */
export const STEP_ICONS = Object.freeze(['look', 'start', 'count', 'write', 'regroup', 'subtract', 'subOnes', 'subTens', 'ends', 'decide', 'check', 'say', 'part1', 'part2', 'part3', 'part4', 'row1', 'row2', 'add', 'turn']);

/**
 * The lesson data by practice skill: each skill's default lesson (library defaultLessonForSkill: the
 * one marked `defaultFor`, else the first), as the engine record (library.js engineRecord).
 */
export const LESSONS = (() => {
    const out = {};
    const ids = Object.keys(LIBRARY_LESSONS);
    for (const id of ids.filter((i) => LIBRARY_LESSONS[i].defaultFor).concat(ids)) {
        const key = LIBRARY_LESSONS[id].practice && LIBRARY_LESSONS[id].practice.skill;
        if (key && !out[key]) out[key] = engineRecord(id);
    }
    return Object.freeze(out);
})();

/** The lesson entry an option set picks (`byOption`, lane lf-ops critic r1): {forms: {1: {...}, unit: {...}}} - a set
 *  option holding ONE value takes that value's entry; forms 2 and 3 (times 1, times 0) alone or together take `unit`;
 *  any other mix takes `mixed`. */
export function optionLesson(data, opts) {
    if (!data || !data.byOption || !opts) return data;
    let out = data;
    for (const [id, table] of Object.entries(data.byOption)) {
        let v = opts[id];
        // (lane lf-ops sizes fix 2026-11-20: a null value - `tiles: null`, the tables facts - picks the table's 'null' entry;
        // a table with none takes no entry, as before)
        if (v === undefined || (v === null && !table.null)) continue;
        const list = Array.isArray(v) ? [...new Set(v.map(String))] : [String(v)];
        const hit = list.length === 1 && table[list[0]] ? table[list[0]]
            : table.unit && list.length && list.every((x) => x === '2' || x === '3') ? table.unit
                : list.length > 1 && table.mixed ? table.mixed : null;
        if (hit) out = Object.assign({}, out, hit);
    }
    return out;
}

/** The lesson data of a skill, or null (a skill with no authored lesson yet); `opts` picks a `byOption` entry. */
export function lessonFor(categoryId, skillId, opts = null) {
    const d = LESSONS[`${categoryId}:${skillId}`] || null;
    return d && d.byOption ? optionLesson(d, opts) : d;
}

/** The lesson data of a lesson id or slug (library.js lessonData: with its `prereqs`), or null. */
export function lessonDataById(idOrSlug) {
    return lessonIdOf(idOrSlug) ? lessonData(idOrSlug) : null;
}

/** `{categoryId, skillId, opts?}` of a 'category:skill' key. */
export function skillRef(entry) {
    const [categoryId, skillId] = String(entry.key || '').split(':');
    const ref = entry.opts ? { categoryId, skillId, opts: Object.assign({}, entry.opts) } : { categoryId, skillId };
    // `minOperand` (lessons r2): the packet's floor on every operand (2-digit addition only).
    if (entry.minOperand !== undefined) ref.minOperand = entry.minOperand;
    // `noTurnaround` (opt-in, multiply_three_numbers): a Warm-up of two sources never prints a fact twice, turned round or not.
    if (entry.noTurnaround) { ref.noTurnaround = true; ref.crossTurn = true; }
    return ref;
}

/** The earlier steps (Warm-up and Mixed review) of a skill set to SMALL numbers, or null. Without this the skills listed before it in
 *  its category are taken at their own size: "Divide a 1-digit number by 10" warmed up on 958,304. Held by ws-lesson-numbers. */
export function earlierByOption(categoryId, skillId, opts) {
    // (a ten frame kept to 4 and 5 warmed up on "3 tens" and 10 + 3; a count kept to 10 to 13, on 20 objects)
    const only = opts && opts.only && opts.only !== 'any' ? opts.only : '';
    const count = (o) => ({ categoryId: 'counting', skillId: 'count_objects', opts: o });
    if (only && skillId === 'ten_frame_build') return [count({ only }), count({ only, objects: 'dice' })];
    if (only === '10-13' && skillId === 'count_sequence') return [count({ only: '9-10' }), { categoryId: 'counting', skillId: 'count_sequence', opts: { band: 10 } }];
    if (`${categoryId}:${skillId}` !== 'placevalue:place_value_10x' || !opts || !opts.digits || opts.digits === 'any') return null;
    const facts = opts.op === '/' ? { categoryId: 'division', skillId: 'div_facts', opts: { constant: [10] } }
        : { categoryId: 'multiplication', skillId: 'mult_facts', opts: { constant: [10] } };
    return [facts, { categoryId: 'placevalue', skillId: 'value', opts: { band: 99 } }];
}

export default { LESSONS, STEP_ICONS, earlierByOption, lessonFor, optionLesson, lessonDataById, skillRef };

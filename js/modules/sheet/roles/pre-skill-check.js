// js/modules/sheet/roles/pre-skill-check.js
// PRE-SKILL CHECK (design/PAGE_TYPES.md 2.10): a short check of the prerequisite sub-skills
// before a ladder starts. Two forms. No supports (level 0).
//
//   Quadrants   four boxed quadrants, one prerequisite skill each, each with its own strip (the
//               skill's instruction) and its own small score "__/4" (PT-PRE-1, P-25)
//   Grid        2 x 2 in a quadrant (cells about 46 mm wide) when the skill's cell fits that
//               width; otherwise the page stacks four full-width bands of up to 4 cells, and a
//               band that does not fit moves whole to the next page (PT-ENG-8)
//   Skills      the ladder's pre-skill list is not modelled yet (P-AT-1), so the prerequisites are
//               the skills just before this one in its category; a teacher-given set of 2 to 4
//               skills is used as it is (PT-PRE-3). A skill with no earlier skill checks itself.
//   Title       "Pre-skill check: <topic>" (HD-13); tab "Check A" / "Check B"; Score = all items
//   Routes      optional `input.routes` [{lesson, title, checks}] per question (design/LESSON_LIBRARY_PLAN.md §8b,
//               lead decision D1, lessons-phase0): a small teacher tag under that question's band, "If missed ->
//               Lesson <id> <title>" (class mq-lpretag, data-ws-teacher, inside its band, its height taken from the
//               band so no cell shrinks below its floor), and the key ends with the ROUTING TABLE page
//               (`routePlan`: question numbers, what each asks - `checks` -, the answers, what to teach first, room
//               for the names of the pupils who missed it, and the rule for one / two or more misses). Its styles
//               are classes (LESSON_ROUTE_CSS, lesson-css.js) that travel only in a routed page, so a page without
//               routes is drawn exactly as before (critic r1 D15).
//               The routed page is ONE grid (critic r1 D4 / D9): its question bands follow each other with the
//               band gap only, single-item questions that fit half the width pair two-up, and the spare height
//               grows the rows (each up to the H13 cap); a question deals `perQuestion` items (the lesson's
//               `items`, 2 by default - LESSON_RULES LR-17) and drops to 1 when the page would not hold it.
//               The DETAILED lesson's T6 is a different teacher table (its own columns: the T2 atom per question)
//               and does not use `routingTableHtml` (critic r1 D14: the earlier "same table" claim was wrong).
//
// Pure module (SCC-01).

import { LESSON_ROUTE_CSS } from '../lesson-css.js';
import { getProvider, toScreenInstruction } from '../contract.js';
import { estimateTitleLines } from './practice.js';
import {
    ctxOf, frameOf, layoutHeader, bandMetrics, hMinAt, fitsAt, planItem, gridPart, instructionKeyOf,
    instructionText, assemble, poolItems, topicOf, labelStyleOf, rng, shuffle, deriveSeed, stripExtraMm, textEm,
} from './compose.js';
import { slotScore } from '../paginate.js';
import { rowCapMm, cellWidthMm, LIVE_W_MM } from '../layout.js';
import { hasCell } from '../registry.js';
import { roleCapacity } from '../role-capacity.js';

export const ROLE_ID = 'pre-skill-check';
const PER_QUAD = 4;
/** The characters a strip keeps between its instruction and a shared strip's scores (the gap, the blanks' width, a margin). */
export const STRIP_SCORE_PAD = 8;

/** PSC-REVIEW (card design/cards/psc-review): the Quick review's domain rotation, its instruction and the pool id of one candidate. */
export const REVIEW_DOMAINS = Object.freeze(['CC', 'OA', 'NBT', 'NF', 'MD-m', 'MD-d', 'G']);
export const REVIEW_INSTRUCTION_KEY = 'quick-review';
const REVIEW_POOL = /^rv\|/;
export function sources(skills, { earlier, review, preSkillsOf } = {}) {
    const checks = checkSources(skills, { earlier, preSkillsOf });
    // (the Quick review: one pool of one item per candidate skill, per domain - the bridge's `review` lists them, passed skills
    // first, never the lesson skill nor a prerequisite; a lesson's routed check takes none)
    if (typeof review !== 'function' || skills.length !== 1) return checks;
    const cand = review(skills[0], checks.flatMap((p) => p.skills)) || {};
    const out = checks.slice();
    for (const d of REVIEW_DOMAINS) for (const [k, c] of (cand[d] || []).entries()) {
        out.push({ id: `rv|${d}|${k}`, skills: [{ categoryId: c.categoryId, skillId: c.skillId }], probe: 1, review: { domain: d, k, tag: c.tag, short: c.short || '', skill: `${c.categoryId}:${c.skillId}`, allowed: REVIEW_DOMAINS.filter((x) => cand[x]) } });
    }
    return out;
}
function checkSources(skills, { earlier, preSkillsOf }) {
    let list;
    if (skills.length >= 2) list = skills.slice(0, 4);
    else {
        // (a provider may name the skills to check - `preSkills`, nearest first; lf-vocab r9 - else the skill's lesson
        // names them - `preSkillsOf`, lessons/library.js lessonPreSkills: critic sizes F9, a size preset checks the size below - else
        // the earlier skills)
        const sk = skills[0] || {};
        let own = null;
        try { const pv = getProvider(sk.categoryId || '', sk.skillId || ''); own = typeof pv.preSkills === 'function' ? pv.preSkills(sk) : null; } catch (e) { own = null; }
        if (!(Array.isArray(own) && own.length) && typeof preSkillsOf === 'function') own = preSkillsOf(sk);
        const prev = Array.isArray(own) && own.length ? own.slice(0, 4) : earlier(skills[0], 4);
        list = prev.length ? prev.slice().reverse() : [skills[0]];
    }
    // One quadrant per prerequisite, up to four. A skill with fewer earlier skills checks fewer
    // quadrants (a first skill checks itself once) rather than repeating one skill four times.
    return list.slice(0, 4).map((sk, i) => ({ id: `q${i}`, skills: [sk] }));
}
/**
 * REVIEW-INSTR (lf-roles critic qreview r1, 2026-11-21): a Quick review item prints its OWN short prompt at the top of its cell -
 * its skill's library instruction (instructionKeyOf / instructionText, never label text: PSC-INSTR), since the band's line
 * "Quick review. Solve each one." says nothing of "Shade", "Is it a fact family?" or "Circle a.m. or p.m.". A pure compute
 * instruction (REVIEW_PROMPT_PLAIN) relies on the band line. The prompt is drawn by the item's render, so the bridge MEASURES it
 * into the cell's height and ink (the content is never shrunk); it starts right of the number tab (TAB-CLEAR). The screen
 * takes the screen verb (toScreenInstruction). '' when the item needs none.
 */
export const REVIEW_PROMPT_PLAIN = /^(?:Solve|Add|Subtract|Multiply|Divide)\.(?:\s+Write the answer\.)?$/;
export function reviewPromptOf(it, skills) {
    let text = '';
    try { text = String(instructionText(instructionKeyOf([it], skills || []), [it]) || '').trim(); } catch (e) { text = ''; }
    return !text || REVIEW_PROMPT_PLAIN.test(text) ? '' : text;
}
/**
 * A skill's library instruction covers every task form it deals ("Write the fraction, or circle the model that shows it."), and the band
 * prints ONE item: the prompt of its own form, '' when the skill's instruction already says it (critic qreview r4 F1; REVIEW-FORM reads
 * the whole pool). Pure.
 */
export function formPrompt(template, p) {
    if (template === 'frac-model') {
        if (p.task === 'pick') return 'Circle the model that shows the fraction.';
        if (p.task === 'part') return `Write the ${p.part === 'd' ? 'denominator' : 'numerator'}.`;
        if (p.task === 'write') return 'Write the fraction.';
    }
    if (template === 'coins' && p.kind === 'order') return `Write 1, 2, 3${(p.notes || []).length === 4 ? ', 4' : ''} under the notes. Start with the least.`;
    if (template === 'timeline' && p.mode === 'earlier') return 'Use the time line. Write the start time.';
    return '';
}
/** The three numbers of the fact an item is built on, as one key ('' when it is not one fact): a band never prints a fact twice (r4 F2). Pure. */
export function reviewFact(q) {
    const n = [...new Set((`${(q && q.text) || ''} ${JSON.stringify((q && q.ans) ?? '')}`.match(/\d+/g) || []).map(Number))].sort((x, y) => x - y);
    return n.length === 3 && (n[0] + n[1] === n[2] || n[0] * n[1] === n[2]) ? n.join(',') : '';
}
/** One answer, one number: a prompt that says "numbers" / "each number" over a single gap is said in the singular (critic qreview r2 F6). Pure. */
export function onePrompt(text, it) {
    const q = (it && it.q) || {};
    const p = (q.cell && q.cell.payload) || {};
    // (critic qreview r3: a sign answer names its signs - "Complete the number sentence." left < and > open beside a key of \u2260)
    if (/= or \u2260/.test(String(q.text || '')) && !/\u2260/.test(text)) return text.replace(/Complete the number sentence\./, 'Write =\u00a0or\u00a0\u2260.');
    const form = formPrompt(q.cell && q.cell.template, p);
    if (form) return form;
    // (one graph question on a band item; the equal / not-equal signs never part at a line end)
    text = text.replace('Answer the questions.', p.question ? 'Answer the question.' : 'Answer the questions.').replace('= or \u2260', '=\u00a0or\u00a0\u2260');
    const slots = q.keyParts || p.blanks || p.chips || [];
    if (!Array.isArray(slots) || slots.length !== 1) return text;
    return text.replace('Write the missing numbers', 'Write the missing number').replace('Mark each number', 'Mark the number');
}
/**
 * A review item the band never prints (critic qreview r2; the band deals ANY live skill, so a cell's own fault lands on this page):
 * a column story with its unit-word bank (filler words the story never says, VQ-3, and a write line no prompt explains), and one ten
 * under "One rod is one ten." (the rule says the answer, over "1 tens"). Pure.
 */
export function reviewBarred(q) {
    const c = (q && q.cell) || {};
    const p = c.payload || {};
    if (c.template === 'word-work' && !p.layout && Array.isArray(p.bank) && p.bank.length) return true;
    // (and "Count the coins" over ONE coin: the total is printed on it)
    if (c.template === 'coins' && p.kind === 'count' && (p.coins || []).length + (p.notes || []).length === 1) return true;
    return p.kind === 'tens' && Number(p.ans) === 1;
}
const promptEsc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** The bridge's per-item hook: a review pool's item (info.review) takes its prompt; every other item is returned untouched. */
export function prepare(it, info = {}) {
    if (!info || !info.review || !it || typeof it.render !== 'function') return it;
    if (reviewBarred(it.q)) return null;
    // (a two-way choice never parts at a line end: "yes or / no", critic qreview r5 F1)
    const text = onePrompt(reviewPromptOf(it, info.skills), it).replace(/\b(yes) or (no)\b|(a\.m\.) or (p\.m\.)/gi, (m) => m.replace(/ /g, '\u00a0'));
    if (!text) return it;
    const r0 = it.render;
    it.render = (c, o) => {
        const mt = (c && c.metrics) || {};
        const tab = Number.isFinite(mt.tabMm) ? mt.tabMm : 5;
        const words = c && c.mode === 'screen' ? toScreenInstruction(text) : text;
        // (the words in their own span: the bridge reads a cell's ink from its LEAVES, so the stretched line box would have read as
        // ink across the whole cell and let a one-sided item past the side rule - EB-SIDE 35.9 % on number_word_form, div_facts M)
        return `<div class="ws-revprompt" data-review-prompt style="align-self:stretch;margin:0 0 1.5mm ${(2 * tab - 1).toFixed(1)}mm;font-size:${mt.textPt || 13}pt;line-height:1.25;text-align:left;color:#000;"><span>${promptEsc(words)}</span></div>${r0(c, o)}`;
    };
    it.reviewPrompt = text;
    it.cellCls = [it.cellCls || '', 'mq-revcell'].join(' ').trim();
    return it;
}
// (lead ruling A24 item 1a, 2026-11-21: a 3-column choice for the stacked check bands and the Quick review rows)
export const measureCols = () => [1, 2, 3, 4];
/** A stacked check band's columns: the widest that fit; 3 only when it takes fewer rows than 2 (4 items stay 2 + 2, never 3 + 1).
 *  A lesson's check (perQuestion) keeps 4 / 2 / 1. Pure. */
export function checkColsOf(q0, ctx, perQuestion) {
    const n = q0.length;
    for (const c of [4, 3, 2, 1]) {
        if (c === 3 && (perQuestion || !(Math.ceil(n / 3) < Math.ceil(n / 2)))) continue;
        if (fitsAt(q0, c, ctx)) return c;
    }
    return 1;
}
/** A check draws its items at level 0 (PAGE_TYPES 2.10: no supports), so it measures them at level 0 too (critic r1 D8). */
export const MEASURE_LEVEL = () => 0;
// The detailed lesson's check grows its rows to fill the body (critic r3 R7: no bordered empty strip
// under the last row). Its items are centred in their cells (mq-lvcenter), so a cell keeps no empty
// band of 30 % (H13) up to about 2.5 x its content; 2 x the measured minimum stays well inside that.
const GROW_MAX = 2;
// `input.perQuestion` (the detailed lesson's Prerequisite Check, V22 §9.1: 3-4 questions, up to 8
// items): items per prerequisite when a caller asks; PER_QUAD otherwise.
// (An array gives each question its own count, in order.)
const perQuad = (input, i = 0) => {
    const v = input && Array.isArray(input.perQuestion) ? input.perQuestion[i] : input && input.perQuestion;
    return Number(v) >= 1 && Number(v) <= PER_QUAD ? Number(v) : PER_QUAD;
};
/* ------------------------------------------------------------------ routing (§8b, D1) */

/** THE title of a lesson's Prerequisite Check (critic r1 D13: one spelling, used by every page and table). */
export const PREREQ_CHECK_TITLE = 'Prerequisite Check';
/** The routing page's title (a teacher page: never an "I Can" title, critic r1 D12). */
export const ROUTE_PAGE_TITLE = `${PREREQ_CHECK_TITLE}: where next`;

// The routed plan's numbers (critic r1 D16), named:
const PT_MM = 25.4 / 72;
/** The teacher tag's type: 9 pt at 1.3 leading, 2 mm of padding. */
export const ROUTE_TAG_PT = 9;
export const ROUTE_TAG_LEADING = 1.3;
export const ROUTE_TAG_PAD_MM = 2;
/** One 9 pt Andika character is about 1.6 mm wide; a tag keeps 8 mm of its band for its padding. */
export const ROUTE_CHAR_MM = 1.6;
export const ROUTE_TAG_INSET_MM = 8;
/** An instruction character is about half an em wide (a strip that wraps takes a second line). */
export const INSTR_CHAR_EM = 0.5;
/** The live width (mm) of a full band and of a half (a pair two-up). */
export const FULL_W_MM = 186;
export const HALF_W_MM = 93;
/** A routed row grows at most this much past its measured height: the measured cell is already up to ~15 % taller
 *  than what it draws, and an item starts at the top of its box (CL-4b), so more growth is an empty band (H13). */
export const ROUTE_GROW = 1.05;
/** Two single-item questions pair two-up when the shorter is at least this share of the taller. */
export const PAIR_ALIKE = 0.6;
/** The default items a routed question deals, and its FLOOR (LESSON_RULES LR-17a (2): two, so one slip is not a route). */
export const ROUTE_ITEMS = 2;
/** When a question counts as missed (LR-17a (2), P-25; critic r2 N3): printed under the routing table. */
export const ROUTE_MISSED_RULE = 'A question is missed when any one of its items is wrong (its score is under full marks).';

/** The teacher tag's height (mm) at one line. */
export const ROUTE_TAG_MM = ROUTE_TAG_PT * PT_MM * ROUTE_TAG_LEADING + ROUTE_TAG_PAD_MM;
/** A question's route, or null: {lesson, title, checks?}. */
const routeOf = (input, i) => {
    const r = input && Array.isArray(input.routes) ? input.routes[i] : null;
    return r && (r.lesson || r.title) ? r : null;
};
const escT = (t) => String(t === undefined || t === null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** The words of a route's tag. */
export const routeText = (r) => `If missed → Lesson ${r.lesson || ''}${r.title ? ` ${r.title}` : ''}`.replace(/\s+/g, ' ').trim();
/** A tag's height (mm) at `lines` lines. */
export const routeTagMm = (lines = 1) => ROUTE_TAG_PT * PT_MM * ROUTE_TAG_LEADING * Math.max(1, lines) + ROUTE_TAG_PAD_MM;
/** The lines a route's tag wraps to in a band `wMm` wide (never clipped, TY-12). */
export const routeTagLines = (r, wMm) => (r ? Math.max(1, Math.ceil((routeText(r).length * ROUTE_CHAR_MM) / Math.max(20, wMm - ROUTE_TAG_INSET_MM))) : 1);
/** The teacher tag under a question: classes only (LESSON_ROUTE_CSS); its height is the band's geometry. */
export const routeTagHtml = (r, lines = 1) => `<p class="mq-lpretag" data-ws-teacher style="height:${routeTagMm(lines).toFixed(2)}mm">${r ? escT(routeText(r)) : ''}</p>`;
/** The routed page's stylesheet, carried by that page alone (no other page changes, critic r1 D15). */
export const routeCssHtml = () => `<style data-mq-route-css>${LESSON_ROUTE_CSS}</style>`;

/**
 * THE ROUTING TABLE - the one builder of the "where next" table (the lesson packet's Prerequisite Check key; critic r1
 * D14). `rows`: [{letters, checks, answers?, lesson, title}]. `rowMm`: each row's height (the names column is the
 * teacher's writing room).
 */
export function routingTableHtml(rows, { rowMm = 0 } = {}) {
    const h = rowMm > 0 ? ` style="height:${rowMm.toFixed(2)}mm"` : '';
    const body = rows.map((r) => `<tr${h}><td class="mq-lroute-q">${escT(r.letters)}</td><td>${escT(r.checks || '')}</td>`
        + `<td class="mq-lroute-a">${escT(r.answers || '')}</td>`
        + `<td><b>Lesson ${escT(r.lesson || '')}</b>${r.title ? ` ${escT(r.title)}` : ''}</td><td class="mq-lroute-names"></td></tr>`).join('');
    return `<div class="mq-lroute">${routeCssHtml()}`
        + `<table><thead><tr><th>Question</th><th>What it asks</th><th>Answers</th><th>If missed, teach first</th><th>Pupils who missed it</th></tr></thead><tbody>${body}</tbody></table>`
        + `<p class="mq-lroute-rule"><b>${ROUTE_MISSED_RULE}</b></p>`
        + '<ul><li><b>All correct:</b> start this lesson with its anchor chart.</li>'
        + '<li><b>One question missed:</b> teach that lesson first, then come back to this lesson.</li>'
        + '<li><b>Two or more missed:</b> start with the earliest one missed (the lowest number), then the next, then come back to this lesson.</li></ul></div>';
}

/** The routing table's fixed margins (mm): the table's top and bottom rules and padding and the list's margins. */
export const ROUTE_TABLE_FIXED_MM = 24;
/** The text under the routing table, in em: the table head, the miss rule and the three rule lines with their leading. */
export const ROUTE_TEXT_EM = 16;

/** The key's routing page (a teacher page: no Name, Date or Score, never an "I Can" title), or null without routes. */
export function routePlan(input, rows) {
    if (!rows.length) return null;
    const lesson = input.lesson || {};
    const ctx = ctxOf(input);
    const target = input.checkFor ? [input.checkFor] : input.targetSkill ? [input.targetSkill] : (input.skills || []).slice(0, 1);
    const f = frameOf({ skills: target, input, tabId: 'Check key', score: 0, footerLeft: lesson.tagLine, title: ROUTE_PAGE_TITLE });
    const header = Object.assign({}, f.header, { name: false, date: false, score: false, title: ROUTE_PAGE_TITLE });
    // (the rows share the body: the table head, the rule list and the band's strip take the rest - critic r1 D12, a
    // half-blank teacher page)
    const m = bandMetrics(ctx, layoutHeader(header));
    const em = ((ctx.s && ctx.s.textPt) || 14) * PT_MM;
    // (the rest of the body: the table head (2 lines), the miss rule (2 lines, critic r2 N3) and the three rule lines -
    // about 10 lines with their leading, 13 em - plus 3 em for rows whose words wrap past their share, 16 em in all, and
    // the table and list margins, ROUTE_TABLE_FIXED_MM - critic r1 D16; P1c: at 10 em the sub L routing page ran 14 mm
    // into its footer once the miss rule printed)
    const rowMm = Math.max(12, (m.budget - m.strip - ROUTE_TEXT_EM * em - ROUTE_TABLE_FIXED_MM - em) / rows.length);
    const section = { kind: 'band', label: '', instr: '', html: routingTableHtml(rows, { rowMm }) };
    return assemble(ROLE_ID, input, Object.assign({}, f, { header }), [{ header, sections: [section] }], { scaffoldLevel: 1, meta: { items: 0, part: 'prereq-route' } });
}

// (a lesson's routed check is dealt a whole row's worth - up to PER_QUAD - and `plan` keeps what one page holds)
const routedCheck = (input) => !!(input && input.perQuestion && Array.isArray(input.routes) && input.routes.some(Boolean));
// (lf-roles PSC fill, lead ruling 1c 2026-11-20): a stacked check fills each page to its declared ceiling (role-capacity.js,
// a SHORT check: 12 at M / 8 at L) while the next row fits, so each prerequisite deals more than its base PER_QUAD - up
// to twice its share of the ceiling (one prerequisite: the whole ceiling), plus a row's spare for items passed over. `plan` keeps only what each page holds.
export const ceilingOf = (ctx) => { const c = roleCapacity(ROLE_ID); return (c && (c[ctx.size] || c.M)) || PER_QUAD * 4; };
const fillDeal = (input, n) => { const cap = ceilingOf(ctxOf(input)); return Math.max(PER_QUAD, Math.min(cap, Math.ceil((2 * cap) / Math.max(1, n)))) + PER_QUAD; };
export const counts = (pools, input) => { const all = Object.keys(pools); const ids = all.filter((id) => !REVIEW_POOL.test(id)); const rv = Object.fromEntries(all.filter((id) => REVIEW_POOL.test(id)).map((id) => [id, 1])); return Object.assign(rv,  Object.fromEntries(ids.map((id) => [id, routedCheck(input) ? PER_QUAD : input && input.perQuestion ? perQuad(input, Number(String(id).replace(/\D/g, '')) || 0) : fillDeal(input, ids.length)]))); };

export function plan(input = {}) {
    if (!(Array.isArray(input.routes) && input.routes.some(Boolean))) return planCheck(input, 1);
    // A lesson's routed check (perQuestion): each question deals its items (2 by default, LR-17); while the page cannot
    // hold them, the last question above its floor (2, ROUTE_ITEMS) gives one up (the check is one page, PT 2.10).
    if (input.perQuestion) {
        // A lesson's routed check: each question deals a ROW of items - as many as lie side by side (at most PER_QUAD),
        // never fewer than it asks (`perQuestion`, 2 by default, LR-17) - so a narrow item never sits alone in a wide
        // cell (critic r1 D9); while the page cannot hold them, the last question above its floor of 2 gives one up
        // (the check is one page, PT 2.10).
        const ctx = ctxOf(input);
        const n = input.routes.length;
        const asked = (i) => (Array.isArray(input.perQuestion) ? Number(input.perQuestion[i]) || 1 : Number(input.perQuestion) || 1);
        const per = Array.from({ length: n }, (_, i) => {
            const its = poolItems(input, `q${i}`);
            const row = [PER_QUAD, 3, 2].find((k) => its.length >= k && fitsAt(its.slice(0, k), k, ctx)) || 1;
            return Math.min(its.length || 1, Math.max(asked(i), row));
        });
        // (a count is whole rows only: k items at the most columns they lie at, every row full - never a lone item
        // stretched across a row its neighbours share)
        const whole = (i, k) => { const its = poolItems(input, `q${i}`).slice(0, k); const c = [4, 3, 2, 1].filter((x) => x <= k).find((x) => fitsAt(its, x, ctx)) || 1; return k === 1 || k % c === 0; };
        // (critic r2 N2: a question NEVER prints one item - one item is a coin flip, LR-17a (2), P-25: the floor is
        // ROUTE_ITEMS, or the question's own pool when it holds fewer; the page holds the floor by its rows, ROUTE_GROW)
        const floor = (i) => Math.max(1, Math.min(ROUTE_ITEMS, poolItems(input, `q${i}`).length || 1));
        const down = (i) => { for (let k = per[i] - 1; k >= floor(i); k--) if (whole(i, k)) return k; return floor(i); };
        for (let i = 0; i < n; i++) if (!whole(i, per[i])) per[i] = down(i);
        let p = planCheck(Object.assign({}, input, { perQuestion: per.slice() }), 1);
        for (let guard = 0; guard < 4 * n && (p.pages.length > 1 || !p.meta.fitsPage); guard++) {
            const k = per.map((v, i) => [v, i]).filter(([v, i]) => v > floor(i)).sort((a, b) => b[0] - a[0] || b[1] - a[1]).map(([, i]) => i)[0];
            if (k === undefined) break;
            per[k] = down(k);
            p = planCheck(Object.assign({}, input, { perQuestion: per.slice() }), 1);
        }
        // (then each question, most basic first, takes back an item while the page still holds it)
        const want = per.map((v, i) => Math.min(PER_QUAD, poolItems(input, `q${i}`).length));
        for (let changed = true; changed && p.pages.length === 1;) {
            changed = false;
            for (let i = 0; i < n; i++) {
                if (per[i] >= want[i]) continue;
                const tryPer = per.slice();
                let up = per[i] + 1;
                while (up <= want[i] && !whole(i, up)) up++;
                if (up > want[i]) continue;
                tryPer[i] = up;
                const q = planCheck(Object.assign({}, input, { perQuestion: tryPer }), 1);
                if (q.pages.length === 1 && q.meta.fitsPage && (q.meta.foot || 0) < (p.meta.foot || 0)) { per[i] = up; p = q; changed = true; }
            }
        }
        return p;
    }
    // With routes, the tags never cost the check a page: a stacked check that would run onto another page
    // keeps fewer rows a band (each band still at least one row; every cell at its measured size).
    const plain = planCheck(Object.assign({}, input, { routes: undefined }), 1).pages.length;
    let p = null;
    for (const cut of [1, 0.85, 0.7, 0.55]) { p = planCheck(input, cut); if (p.pages.length <= plain) break; }
    return p;
}

/**
 * The stacked Pre-skill Check's pages (lead ruling R13, 2026-11-13): whole bands in order, every prerequisite kept. One page
 * when the bands fit it; otherwise every page has the full body (each page prints the full header) and two pages split as
 * evenly as the bands allow (2 + 2 for four prerequisites), never leaving one page a single item. `bands` [{h, n, sec}].
 */
export function paginateBands(bands, budget, gap = 0) {
    const hOf = (bs) => bs.reduce((t, b, i) => t + b.h + (i ? gap : 0), 0);
    const nOf = (bs) => bs.reduce((t, b) => t + b.n, 0);
    const page = (bs) => ({ sections: bs.map((b) => b.sec), used: hOf(bs), budget, fullHeader: true });
    if (hOf(bands) <= budget) return [Object.assign(page(bands), { fullHeader: false })];
    let best = null;
    for (let k = 1; k < bands.length; k++) {
        const a = bands.slice(0, k), b = bands.slice(k);
        if (hOf(a) > budget || hOf(b) > budget) continue;
        const score = [nOf(a) < 2 || nOf(b) < 2 ? 1 : 0, Math.abs(a.length - b.length), Math.abs(hOf(a) - hOf(b))];
        const d = best ? score.findIndex((v, i) => v !== best.score[i]) : -1;
        if (!best || (d > -1 && score[d] < best.score[d])) best = { k, score };
    }
    if (best) return [page(bands.slice(0, best.k)), page(bands.slice(best.k))];
    const out = [];
    let cur = [];
    for (const b of bands) { if (cur.length && hOf(cur.concat([b])) > budget) { out.push(page(cur)); cur = []; } cur.push(b); }
    if (cur.length) out.push(page(cur));
    return out;
}

/**
 * The stacked check's fill (lf-roles PSC fill, lead request 2026-11-20), in place: on each page of `pgs` (the bands' indexes
 * into `bands`, as paginateBands left them - R13's split is kept), the band with the fewest rows takes its next row of items
 * (from `more`, its deal past the base) while the page holds the new row (every cell at its measured size, never shrunk) and
 * the page stays within its ceiling `cap` (items). Pure.
 */
export function fillBands(pgs, bands, m, tag, ctx, cap) {
    // (a band under its neighbour's shared strip has no strip of its own: `strip` 0 - critic d2d5 r1 D-1)
    const heightOf = (b) => (b.strip === undefined ? m.strip : b.strip) + tag + Math.ceil(b.its.length / b.cols) * b.rowH;
    for (const pg of pgs) {
        const on = pg.sections.map((j) => bands[j]);
        const done = new Set();
        let used = on.reduce((t, b) => t + b.h, 0);
        let items = on.reduce((t, b) => t + b.its.length, 0);
        for (let guard = 0; guard < 200; guard++) {
            // (an item too wide for the band's columns is passed over, never squeezed: the band keeps its columns)
            // ... and so is one whose ink is narrower than the band's narrowest base item at these columns: its cell would have
            // an empty side the base never had (EB-SIDE, lead ruling 2 2026-11-20: div_facts M "0 ÷ 8" at 30.8 %; ink widths
            // from the bridge's measure, measured[cols].inkMm)
            const inkOf = (it, c) => { const w = it && it.measured && it.measured[c] && it.measured[c].inkMm; return w > 0 ? w : null; };
            for (const b of on) if (b.more.length && !b.fitted) {
                const base = b.its.map((it) => inkOf(it, b.cols));
                const floor = base.every((w) => w !== null) ? Math.min(...base) : 0;
                b.more = b.more.filter((it) => fitsAt([it], b.cols, ctx) && !(floor && inkOf(it, b.cols) !== null && inkOf(it, b.cols) < floor - 0.5));
                b.fitted = true;
            }
            const cand = on.filter((b) => !done.has(b) && b.more.length).sort((a, b) => Math.ceil(a.its.length / a.cols) - Math.ceil(b.its.length / b.cols))[0];
            if (!cand) break;
            // (whole rows only: a lone item in a row of a multi-column band draws a full-width cell, half of it empty -
            // EB-SIDE, lead ruling 2 2026-11-20; a band that cannot take a whole row is done)
            const k = cand.cols - (cand.its.length % cand.cols);
            if (k > cand.more.length || k > cap - items) { done.add(cand); continue; }
            const its = cand.its.concat(cand.more.slice(0, k));
            const rowH = Math.max(cand.rowH, hMinAt(its, cand.cols, ctx));
            const h = (cand.strip === undefined ? m.strip : cand.strip) + tag + Math.ceil(its.length / cand.cols) * rowH;
            const rest = on.filter((b) => b !== cand).reduce((t, b) => t + b.h, 0);
            if (!fitsAt(its, cand.cols, ctx) || rest + h > m.budget) { done.add(cand); continue; }
            cand.its = its; cand.more = cand.more.slice(k); cand.rowH = rowH; cand.h = heightOf(cand);
            used = rest + h; items += k;
        }
        pg.used = used;
    }
    return pgs;
}

// PSC-DEAL (critic D4, 2026-11-20): a prerequisite's items, in their seeded order, keeping no answer a third time and no
// turnaround of an item already kept (a + b after b + a). A sign answer (<, >, =) shares by nature. Pure, so reproducible.
const SIGN_ANS = /^"?(?:[<>=]|true|false|yes|no)"?$/i;
const factOf = (it) => { const m = /(\d+)\s*([+\u00d7x*])\s*(\d+)/.exec(String((it && it.q && it.q.text) || '')); return m ? `${m[2] === '+' ? '+' : 'x'}|${m[1]}|${m[3]}` : null; };
export function dedupeDeal(items) {
    const seen = new Map();
    const facts = new Set();
    // (lead A10 sign floor: a compare item never makes one sign three in a row, nor a second of the only sign so far)
    const signs = [];
    const isSign = (a) => /^"[<>=]"$/.test(a);
    return (items || []).filter((it) => {
        const a = JSON.stringify(it && it.q ? it.q.ans : null);
        if (isSign(a)) {
            const n = signs.length;
            if (n >= 2 && signs[n - 1] === a && signs[n - 2] === a) return false;
            if (n >= 1 && signs.every((x) => x === a)) return false;
            signs.push(a);
            return true;
        }
        const f = factOf(it);
        const turn = f ? f.split('|') : null;
        if (turn && turn[1] !== turn[2] && facts.has(`${turn[0]}|${turn[2]}|${turn[1]}`)) return false;
        if (!SIGN_ANS.test(a) && (seen.get(a) || 0) >= 2) return false;
        seen.set(a, (seen.get(a) || 0) + 1);
        if (f) facts.add(f);
        return true;
    });
}

// (lead A10 sign floor, critic d2d5 r1 M1): a compare band's items (every answer a sign) in an order that never shows one
// sign three in a row and opens with two different signs. Run on a band's FINAL items - after Form B's shuffle and the
// fill - so no shuffle undoes it. The earliest such order in the items' own order (a search, so "> < < <" becomes
// "< > < <"): an order that already keeps the floor comes back unchanged; none possible, the items as they came. Pure.
const signOf = (it) => { const a = JSON.stringify(it && it.q ? it.q.ans : null); return /^"[<>=]"$/.test(a) ? a : null; };
export function signOrder(items) {
    const all = (items || []).slice();
    if (all.length < 3 || !all.every(signOf)) return all;
    const ok = (seq, g, rest) => {
        const n = seq.length;
        if (n >= 2 && seq[n - 1] === g && seq[n - 2] === g) return false;
        return !(n >= 1 && seq.every((x) => x === g) && rest.some((o) => signOf(o) !== g));
    };
    const go = (rest, seq, out) => {
        if (!rest.length) return out;
        const tried = new Set();
        for (let i = 0; i < rest.length; i++) {
            const g = signOf(rest[i]);
            if (tried.has(g)) continue;
            tried.add(g);
            const left = rest.slice(0, i).concat(rest.slice(i + 1));
            if (!ok(seq, g, left)) continue;
            const r = go(left, seq.concat([g]), out.concat([rest[i]]));
            if (r) return r;
        }
        return null;
    };
    return go(all, [], []) || all;
}

// (critic d2d5 r1 M2) twin pools (one skill, two or more pools) merge into one band ALTERNATING their items, so the band
// keeps both pools' kinds (div_facts_long: partitive and quotitive) whatever share of it a page prints. Pure.
export function interleave(lists) {
    const out = [];
    const ls = lists.map((l) => (l || []).slice());
    for (let k = 0; ls.some((l) => k < l.length); k++) for (const l of ls) if (k < l.length) out.push(l[k]);
    return out;
}

/** What a title's second line takes off the body (HD-14). */
export const TITLE_LINE_MM = 6;
/** The check reads its title's lines from the bridge's measure: not a teacher's own title (fitted already), nor a lesson's check (one line). */
const titleMeasured = (input) => { const h = input.header || {}; return !input.perQuestion && !h.titleCustom && h.title === undefined && typeof input.titleLinesOf === 'function'; };
/**
 * A check whose title takes two lines and whose page has no Quick review is laid again under the fixed title "Pre-skill check", and
 * keeps it when the line it frees holds the review (as the Review drops its topic when it does not fit one line). A long title that
 * does print on one line gives its page TITLE_LINE_MM more than the letter count allowed: where the check's fill would spend that on
 * one more row and leave no room for the review, the fill leaves it and the review stays. No page is added either way.
 */
function planCheck(input, cut) {
    const p = planCheckAs(input, cut);
    if (!titleMeasured(input) || p.meta.review || !(input.pools || []).some((x) => x && x.review)) return p;
    if (estimateTitleLines(p.header.title, ctxOf(input).size) < 2) return p;
    const other = planCheckAs(Object.assign({}, input, p.header.titleLines > 1 ? { shortTitle: true } : { fillHoldMm: TITLE_LINE_MM }), cut);
    return other.meta.review && other.pages.length <= p.pages.length ? other : p;
}
function planCheckAs(input, cut) {
    const ctx = ctxOf(input);
    const form = String(input.form || 'A').toUpperCase() === 'B' ? 'B' : 'A';
    // (the base items a prerequisite starts from, as before; `extra0` the rest of its deal, which the stacked page's fill
    // takes row by row while the next row fits - lf-roles PSC fill; a lesson's check, perQuestion, takes none)
    const extra0 = [];
    const quads0 = [0, 1, 2, 3].map((i) => {
        const pool = input.perQuestion ? poolItems(input, `q${i}`) : dedupeDeal(poolItems(input, `q${i}`));
        let its = pool.slice(0, perQuad(input, i));
        let more = input.perQuestion ? [] : pool.slice(PER_QUAD);
        if (form === 'B') its = shuffle(rng(deriveSeed(input.seed === undefined ? 0 : input.seed, ROLE_ID, 'B', i)), its);
        if (form === 'B' && more.length) more = shuffle(rng(deriveSeed(input.seed === undefined ? 0 : input.seed, ROLE_ID, 'B+', i)), more);
        extra0.push(more);
        return its;
    });
    // (lead A10, 2026-11-20, PSC-TWIN: two pools that deal ONE skill - a preset and its host, vocab_pick3_words and
    // vocab_grade_pictures - are one band: the later pool's items join the first's, its counts summed; a lesson's routed
    // check keeps one question per route)
    if (!input.perQuestion) {
        const keyOf = (q) => (q[0] && q[0].skill) || '';
        for (let i = 0; i < quads0.length; i++) {
            if (!quads0[i].length || !keyOf(quads0[i])) continue;
            const twins = [];
            for (let j = i + 1; j < quads0.length; j++) if (quads0[j].length && keyOf(quads0[j]) === keyOf(quads0[i])) twins.push(j);
            if (!twins.length) continue;
            quads0[i] = dedupeDeal(interleave([i, ...twins].map((j) => quads0[j])));
            extra0[i] = dedupeDeal(interleave([i, ...twins].map((j) => extra0[j] || [])));
            for (const j of twins) { quads0[j] = []; extra0[j] = []; }
        }
    }
    const quads = quads0.filter((q) => q.length);
    // (each band's question index, for its route; a route's tag takes TAG mm of its band)
    const qIndex = quads0.map((q, i) => (q.length ? i : -1)).filter((i) => i >= 0);
    const routed = !!(input.routes && quads.some((q, j) => routeOf(input, qIndex[j])));
    const TAG = routed ? ROUTE_TAG_MM : 0;
    const routeRows = [];
    const all = quads.flat();
    // (a lesson's Prerequisite Check, LR-17: titled by the lesson it prepares - `checkFor`, the lesson skill's meta)
    const target = (routed && input.checkFor && input.checkFor.iCan) || (input.targetSkill && input.targetSkill.iCan) || ((input.skills || [])[0] || {}).iCan || '';
    // (critic r1 D13: one title spelling; the topic only while the title stays on one line)
    const titleOf = () => {
        if (!(routed && input.checkFor)) return input.shortTitle ? 'Pre-skill check' : `Pre-skill check: ${topicOf(target)}`;
        const t = `${PREREQ_CHECK_TITLE}: ${topicOf(target)}`;
        return estimateTitleLines(t, ctx.size) <= 1 ? t : PREREQ_CHECK_TITLE;
    };
    const skillsDealt = (input.skills || []).filter((s) => all.some((it) => it.q && it.q.skillId === s.skillId && (!it.q.categoryId || it.q.categoryId === s.categoryId)));
    // (PSC-FOOT-SKILLS, critic sizes r5: a preset's items name their host skill, so a page of presets - area models - matched none and
    // fell back on EVERY pool, the Quick review's candidates too: "+53" in a three-line footer. The fallback is the pools dealt here.)
    const from = new Set((input.pools || []).filter((p) => p && !p.review && all.some((it) => it.pool === p.id)).flatMap((p) => p.of || []));
    const skillsOn = skillsDealt.length ? skillsDealt : (input.skills || []).filter((s) => from.has(`${s.categoryId}:${s.skillId}`));
    // (PSC-TITLE-FIT, 2027-01-01: the title's lines are MEASURED, as the Review's are. Guessed from its letter count, 211 of 277 long
    // titles that print on one line gave up 6 mm for a second, and some the Quick review with it)
    const header0 = titleMeasured(input) ? Object.assign({}, input.header || {}, { titleLines: input.titleLinesOf(titleOf()) }) : input.header;
    const frameFor = (score) => frameOf({ skills: skillsOn.length ? skillsOn : input.skills || [], input: Object.assign({}, input, { form, header: header0 }),
        tabId: `Check ${form}`, title: titleOf(), score, twoLine: false });
    const frame = frameFor(slotScore(all));
    const m = bandMetrics(ctx, layoutHeader(frame.header));
    const mCont = bandMetrics(ctx, layoutHeader(frame.header), { cont: true });
    const labels = labelStyleOf(ctx.look, input.labels);
    const scoreTag = (n) => `<span class="mq-quadscore">__/${n}</span>`;
    let start = 1;
    let bandNo = 0;
    // (the cell's own label: a black number tab on every look, CL-11a)
    const letterOf = (k) => String(k);
    // (an item's answer as the routing table prints it: "B", "70 and 80", "40, 60, 70")
    const answerOf = (it) => { const a = it && it.q ? it.q.ans : ''; return Array.isArray(a) ? a.join(', ') : a && typeof a === 'object' ? Object.values(a).join(', ') : String(a === undefined || a === null ? '' : a); };
    const band = (its, cols, rows, cellH, pageCols, tagLines = 1) => {
        const qi = qIndex[bandNo++];
        // (the sign floor on the band's final items, after any shuffle - critic d2d5 r1 M1; a lesson's check deals as before)
        if (!input.perQuestion) its = signOrder(its);
        const instr = instructionText(instructionKeyOf(its, input.skills), its);
        // (the detailed lesson's check centres each item in its grown cell, H13; a lesson's routed check keeps CL-4b's top
        // start - its rows grow only to the H13 cap, ROUTE_GROW)
        const centre = input.perQuestion && !routed;
        const grid = gridPart(its.map((it) => planItem(centre ? Object.assign({}, it, { cellCls: [it.cellCls || '', 'mq-lvcenter'].join(' ').trim() }) : it, { cols: pageCols, level: 0 })), { cols, rows, cellH, labels, start });
        const r = routed ? routeOf(input, qi) : null;
        const b = {
            // (a routed question carries its own score, __/n - P-25, critic r2 N3: the routing table reads it)
            kind: 'band', label: '', instr, pscSkill: (its[0] && its[0].skill) || '', pscFirst: start, pscN: slotScore(its), pscItems: its.map((it) => ({ pool: it.pool, text: String((it.q && it.q.text) || ''), ans: it.q ? it.q.ans : null })), extra: input.perQuestion && !routed ? '' : scoreTag(slotScore(its)),
            // (the detailed lesson's check centres each item in its grown cell, H13)
            content: routed ? { kind: 'col', cls: 'mq-lprecol', parts: [grid, { kind: 'html', html: (bandNo === 1 ? routeCssHtml() : '') + routeTagHtml(r, tagLines) }] } : grid,
        };
        if (r) routeRows.push({ letters: its.length > 1 ? `${letterOf(start)}\u2013${letterOf(start + its.length - 1)}` : letterOf(start), checks: r.checks || instr, answers: its.map(answerOf).join('; '), lesson: r.lesson, title: r.title });
        start += its.length;
        return b;
    };
    const pages = [];
    let kept = 0;
    let reviewMeta = null;
    let reviewN = 0;
    let reviewFit = null;
    let routedFoot = null;
    let routedUnits = null;
    let routedFits = true;
    // (critic d2d5 r1 D-1: a quadrant has a strip of its own, so neighbouring quadrants of one instruction would print it twice;
    // such a check stacks its bands instead, where neighbours of one instruction share one strip - a lesson's check as before)
    const instrOf = (q) => instructionText(instructionKeyOf(q, input.skills), q);
    const sameNext = !input.perQuestion && quads.some((q, i) => i && instrOf(q) === instrOf(quads[i - 1]));
    const quadFits = quads.length === 4 && !sameNext && quads.every((q) => fitsAt(q, 4, ctx));
    if (quadFits) {
        // Two rows of two quadrants; each quadrant a band over a 2 x 2 grid (PT-PRE-2 at L).
        const quadH0 = (m.body - 2 - 3) / 2;
        const cellH0 = (quadH0 - m.strip - TAG) / 2;
        const need = Math.max(...quads.map((q) => hMinAt(q, 4, ctx)));
        // ROW-STRETCH CAP (stage 2, critic lf-engine-rowcap r1 F4: one engine rule, layout.rowCapMm): a quadrant's rows are held to
        // what they draw + their writing room, and the quadrant to its rows; the spare stays at the foot of the page
        const cellH = Math.min(cellH0, Math.max(need - 2, rowCapMm(need - 2, quads.flat())));
        const quadH = Math.min(quadH0, m.strip + TAG + 2 * cellH);
        if (need <= cellH0) {
            const rowPart = (a, b) => ({ kind: 'row', widths: ['1fr', '1fr'], cls: 'mq-quadrow', height: `${quadH.toFixed(2)}mm`, parts: [band(a, 2, 2, cellH, 4), band(b, 2, 2, cellH, 4)] });
            pages.push({ sections: [rowPart(quads[0], quads[1]), rowPart(quads[2], quads[3])] });
        }
    }
    if (!pages.length) {
        // Stacked full-width bands, whole bands per page. A check is short (PT 2.10): each band
        // keeps the whole rows its share of one page holds (at least one row), so four wide
        // pictures print one page of four one-row bands instead of four pages.
        let cur = { sections: [], used: 0, budget: m.budget };
        // (the stacked Pre-skill Check's bands, paginated below - lead ruling R13)
        const stacked = [];
        // `perQuestion` (the detailed lesson's Prerequisite Check, V22 §9.1): the bands fill the body
        // (flex weights by content), each cell growing to at most 1.45 x its content so no empty band
        // reaches 30 % (H13). Absent on every other check.
        let grow = 1;
        let whole = false;
        if (input.perQuestion) {
            const own = quads.map((q0) => { const c = [4, 2, 1].find((cc) => fitsAt(q0, cc, ctx)) || 1; return { h: hMinAt(q0, c, ctx), rows: Math.ceil(q0.length / c) }; });
            const need = own.reduce((a, o) => a + m.strip + TAG + o.rows * o.h, 0);
            const rowsH = own.reduce((a, o) => a + o.rows * o.h, 0);
            if (need < m.budget && rowsH > 0) grow = Math.min(GROW_MAX, 1 + (m.budget - need - 1) / rowsH);
            // (every item the description asks for prints when the whole check fits one page - critic D15)
            whole = need <= m.budget;
        }
        if (routed && input.perQuestion) {
            // A lesson's Prerequisite Check (LR-17): ONE grid (critic r1 D4 / D9) - routedLayout() pairs single items two-up
            // and lays each question's items side by side where they fit; the bands follow each other with the band gap
            // only; the spare height grows the rows, each up to the H13 cap (ROUTE_GROW,
            // CL-4b top start). What the rows cannot take is left at the foot (reported in meta.foot).
            const lay = routedLayout(quads, qIndex, input, ctx, m);
            lay.units.forEach((u) => {
                const uh = u.fixed + u.rows * u.h + (cur.sections.length ? m.gap : 0);
                if (cur.sections.length && cur.used + uh > cur.budget + 0.5) { pages.push(cur); cur = { sections: [], used: 0, budget: mCont.budget }; }
                cur.used += uh;
                if (u.qs.length === 2) cur.sections.push({ kind: 'row', widths: u.qs.map((q) => `${q.length}fr`), cls: 'mq-quadrow mq-lprerow', parts: u.qs.map((q) => band(q, q.length, 1, u.h, u.cols, u.tagLines)) });
                else cur.sections.push(band(u.qs[0], u.cols, u.rows, u.h, u.cols, u.tagLines));
                kept += u.qs.reduce((t, q) => t + slotScore(q), 0);
            });
            routedFoot = lay.foot;
            routedFits = lay.fits;
            routedUnits = lay.units.map((u) => ({ qs: u.qs.map((q) => q.length), cols: u.cols, rows: u.rows, h0: +u.h0.toFixed(1), cap: +u.cap.toFixed(1), h: +u.h.toFixed(1), slack: u.slack }));
        } else for (const [j, q0] of quads.entries()) {
            const cols = checkColsOf(q0, ctx, input.perQuestion);
            // (ROW-STRETCH CAP stage 2: the grown row never passes what it draws + its writing room, layout.rowCapMm; hMinAt is the
            // measure + 2 mm, the cell draws its measure)
            const h0 = hMinAt(q0, cols, ctx);
            const h = Math.min(h0 * grow, Math.max(h0 - 2, rowCapMm(h0 - 2, q0)));
            const share = (m.budget / quads.length - m.strip - TAG) * cut;
            const q = whole ? q0 : q0.slice(0, Math.min(q0.length, cols * Math.max(1, Math.floor(share / Math.max(1, h)))));
            kept += slotScore(q);
            const rows = Math.ceil(q.length / cols);
            const bandH = m.strip + TAG + rows * h;
            if (!input.perQuestion) { kept -= slotScore(q); stacked.push({ h: bandH, n: q.length, sec: j, its: q, cols, rowH: h, instr: instrOf(q0), more: q0.slice(q.length).concat(extra0[qIndex[j]] || []) }); continue; }
            if (cur.sections.length && cur.used + bandH > cur.budget) { pages.push(cur); cur = { sections: [], used: 0, budget: mCont.budget }; }
            // (the detailed lesson's check never lays a band out in more columns than it has items: one item in a two-up
            // band left an empty bordered half - lesson 4 critic r2 D9; the item keeps its measured size, centred)
            cur.sections.push(band(q, input.perQuestion ? Math.max(1, Math.min(cols, q.length)) : cols, rows, h, cols));
            cur.used += bandH;
        }
        // (gap 0: the bands stand edge to edge, as the one-page sum always counted them)
        if (stacked.length) {
            // (critic d2d5 r1 D-1: a band of its neighbour's instruction shares that strip, so it is counted without one; a page
            // that would open with such a band gives it back its strip and is laid again)
            for (const [j, b] of stacked.entries()) if (j && b.instr && b.instr === stacked[j - 1].instr) { b.strip = 0; b.h -= m.strip; }
            let pgs = paginateBands(stacked, m.budget, 0);
            for (let guard = 0; guard < stacked.length; guard++) {
                const open = pgs.map((pg) => stacked[pg.sections[0]]).find((b) => b && b.strip === 0);
                if (!open) break;
                delete open.strip; open.h += m.strip;
                pgs = paginateBands(stacked, m.budget, 0);
            }
            fillBands(pgs, stacked, input.fillHoldMm ? Object.assign({}, m, { budget: m.budget - input.fillHoldMm }) : m, TAG, ctx, ceilingOf(ctx));
            // PSC-REVIEW (card design/cards/psc-review): the Quick review rows under the check - on the LAST page first; then (lead
            // A24 item 1b, 2026-11-21) on page 1 of a two-page check whose page 1 is still over REVIEW_PAGE_WHITE empty, from the
            // domains the last page did not take (one domain cycle over the sheet). Chosen before the bands are drawn, so the
            // numbering runs on in page order.
            const reviewAt = new Map();
            if (!routed && pgs.length) {
                const lastPg = pgs[pgs.length - 1];
                const fitOut = {};
                const rv = reviewRows(Object.assign({}, input, { reviewFitOut: fitOut }), ctx, m, m.budget - (lastPg.used || 0));
                reviewFit = fitOut.fit || null;
                if (rv) reviewAt.set(lastPg, rv);
                const p0 = pgs[0];
                if (pgs.length === 2 && (m.budget - (p0.used || 0)) / m.budget > REVIEW_PAGE_WHITE) {
                    const taken = rv ? rv.items.map((it) => it.reviewDomain) : [];
                    const rv0 = reviewRows(Object.assign({}, input, { reviewSkipDomains: taken }), ctx, m, m.budget - (p0.used || 0));
                    if (reviewFit) reviewFit.page1 = { room: +(m.budget - (p0.used || 0)).toFixed(1), items: rv0 ? rv0.items.length : 0 };
                    if (rv0) reviewAt.set(p0, rv0);
                }
            }
            const reviewItems = [];
            let rStart = start + pgs.reduce((t, pg) => t + pg.sections.reduce((u, j) => u + stacked[j].its.length, 0), 0);
            // (the bands are drawn only now, in order, at their filled counts: numbering runs on across the pages)
            // (critic d2d5 r1 D-1: two neighbouring bands of one instruction SHARE one strip - one instruction for one task
            // kind, never a label tail; the later band's grid joins the earlier band under it, each keeping its own score)
            for (const pg of pgs) {
                const secs = [];
                for (const j of pg.sections) {
                    const b = stacked[j];
                    kept += slotScore(b.its);
                    const sec = band(b.its, b.cols, Math.ceil(b.its.length / b.cols), b.rowH, b.cols);
                    const prev = secs[secs.length - 1];
                    if (prev && b.strip === 0) { prev.joined = (prev.joined || [prev]).concat([sec]); continue; }
                    secs.push(sec);
                }
                for (const sec of secs) if (sec.joined) {
                    sec.contents = sec.joined.map((x) => x.content);
                    delete sec.content;
                    // (each prerequisite keeps its own score, named by its items - "1-4 __/4  5-8 __/4" - while the strip holds them
                    // on one line with its instruction (PSC-STRIP1: the page counts one line); else the strip's one score, the sum)
                    const ranged = sec.joined.map((x) => `${x.pscItems.length > 1 ? `${x.pscFirst}\u2013${x.pscFirst + x.pscItems.length - 1}` : x.pscFirst} __/${x.pscN}`).join('\u2003');
                    const oneLine = stripExtraMm(ctx, '', `${sec.instr}${' '.repeat(STRIP_SCORE_PAD)}${ranged}`) === 0;
                    sec.extra = `<span class="mq-quadscore">${oneLine ? ranged : `__/${sec.joined.reduce((t, x) => t + x.pscN, 0)}`}</span>`;
                    sec.pscParts = sec.joined;
                    delete sec.joined;
                }
                pg.sections = secs;
                // (the page's Quick review band, whole rows only; each band scores its own items, "Review __/k")
                const rv = reviewAt.get(pg);
                if (rv) {
                    // (PSC-REVIEW-ORDER, critic qreview r1: the review is numbered after the LAST check item, even on page 1 of a
                    // two-page check - rStart, not the running check number)
                    const grids = rv.rows.map((r) => { const g = gridPart(r.its.map((it) => planItem(Object.assign({}, it, { keyTag: (it.keyTagAt && it.keyTagAt.text) || it.reviewTag, keyTagAt: it.keyTagAt }), { cols: r.cols, level: 0 })), { cols: r.cols, rows: 1, cellH: r.h, labels, start: rStart }); rStart += r.its.length; return g; });
                    reviewItems.push(...rv.items);
                    pg.sections.push({ kind: 'band', label: '', instr: instructionText(REVIEW_INSTRUCTION_KEY, rv.items), instructionKey: REVIEW_INSTRUCTION_KEY, cls: 'mq-pscreview', reviewBand: true, extra: `<span class="mq-quadscore">Review __/${slotScore(rv.items)}</span>`, contents: grids });
                    pg.used = (pg.used || 0) + rv.used;
                }
            }
            if (reviewItems.length) {
                reviewMeta = reviewItems.map((it) => ({ skill: it.reviewSkill, domain: it.reviewDomain, n: slotScore([it]), tag: it.reviewTag, ...(it.keyTagAt ? { label: it.keyTagAt } : {}) }));
                reviewN = slotScore(reviewItems);
                // (the check's own score names it, "Check __/n", when the check prints under one strip - PSC-SCORES S1)
                const checkBands = pgs.flatMap((pg) => pg.sections).filter((x) => x.kind === 'band' && x.cls !== 'mq-pscreview');
                if (checkBands.length === 1) checkBands[0].extra = `<span class="mq-quadscore">Check __/${kept}</span>`;
            }
            pages.push(...pgs);
        }
        if (cur.sections.length) pages.push(cur);
        // The detailed lesson's check: the last band takes the page's spare height (one unruled
        // trailing area inside the frame, V22 §8.12.4), so the body is not blank at its foot.
        // (only when the rows could not grow to the body: an empty bordered strip under the last row reads
        // as a missing item - critic r2 R7)
        if (input.perQuestion && !routed && grow >= GROW_MAX) for (const pg of pages) { const last = pg.sections[pg.sections.length - 1]; if (last) last.grow = true; }
    }
    // (kept and n count answer slots - a chart window its empty squares, critic r1 F6; one a cell for every other template)
    // (PSC-INSTR: the bands in page order, a quadrant row's two included; meta.bands lists them for ws-psc-lint)
    let pscBands = [];
    {
        const bs = [];
        const walk = (sec) => { if (!sec) return; if (sec.kind === 'band') bs.push(sec); for (const x of sec.parts || []) walk(x); };
        for (const pg of pages) for (const sec of pg.sections) walk(sec);
        // (one row a prerequisite band; a band under a shared strip prints no instruction of its own - `shared`)
        for (const b of bs) for (const [k, x] of (b.pscParts || [b]).entries()) pscBands.push({ instr: k ? '' : b.instr, shared: k > 0, skill: x.pscSkill || '', items: x.pscItems || [] });
        for (const b of bs) for (const x of (b.pscParts || [b])) { delete x.pscItems; delete x.pscSkill; delete x.pscFirst; delete x.pscN; }
        for (const b of bs) delete b.pscParts;
    }
    const n = kept || slotScore(all);
    // (with a Quick review the header's Score is the whole page: the check and the review - PSC-SCORES)
    const finalFrame = n === slotScore(all) && !reviewN ? frame : frameFor(n + reviewN);
    const rp = routed ? routePlan(input, routeRows) : null;
    // (lead ruling R13: a check that runs to a second page prints the FULL header on every page - name, date, score, title)
    return assemble(ROLE_ID, Object.assign({}, input, { form }), finalFrame, pages.map((p, i) => (p.fullHeader && i > 0 ? { header: finalFrame.header, sections: p.sections } : { sections: p.sections })), {
        scaffoldLevel: 0,
        meta: Object.assign({ bands: pscBands, foot: routedFoot, units: routedUnits, fitsPage: routedFits, items: n, scoreOutOf: n + reviewN, form,
            prereqs: [...new Set(quads.flat().map((it) => it.skill).filter(Boolean))], ...(reviewMeta ? { review: reviewMeta, reviewItems: reviewN } : {}), ...(reviewFit ? { reviewFit } : {}), quadrants: quadFits && pages.length === 1, fits: [{ cols: quadFits ? 2 : 4, rows: 2, line: `Fits: ${quads.length} prerequisite skills, ${all.length} items.` }] },
            rp ? { routePlan: rp, routes: routeRows } : {}),
    });
}

/**
 * PSC-REVIEW (card design/cards/psc-review, signed 2026-11-20): the Quick review's rows in `room` mm, or null. Items come from the
 * review pools (one item a candidate skill, `input.pools[].review`), at most ONE per domain (REVIEW_DOMAINS, the grade's allowed
 * ones), so no domain repeats before every allowed domain has appeared. A row is whole: 4, 3 or 2 cells of like height (within
 * REVIEW_ROW_SPREAD), each fitting its column width with ink across most of it (REVIEW_INK_MIN, EB-SIDE), at its measured height
 * - never stretched, never shrunk. A cell too tall for the room is passed over. The rows chosen hold the most items, then fill
 * the most room, then use the earliest candidates (8/10-passed skills first). The rows print in domain order. Pure, so seeded
 * and reproducible.
 */
export const REVIEW_ROW_SPREAD = 1.25;
/** Page 1 of a two-page check takes review rows too when more than this share of its body is empty (EB-PAGE's 30 %). */
export const REVIEW_PAGE_WHITE = 0.3;
/** A review row's room over its measure (hMinAt is the measure + 2 mm): 1 mm more keeps the ink off the row's rule (EB-CLIP) and
 *  stays within the row-stretch cap (drawn + 3 mm). */
export const REVIEW_ROW_PAD_MM = 1;
/** A review cell's ink fills at least this share of its cell's inner width at the band's columns (EB-SIDE: no side band of 30 %),
 *  when the bridge did not read the ink's side room (slackMm). */
export const REVIEW_INK_MIN = 0.72;
/** ... and, where it did, the WIDER of the two empty sides beside the ink (the cell's width less the ink and the narrower side,
 *  from the bridge's measure) stays under this share of the cell's width: EB-SIDE's own 30 % with 3 points to spare. A centred
 *  fact (26 mm of ink in a 46.5 mm cell, 10 mm a side) passes; the same ink pinned to one side does not. (lead A24 item 1, the
 *  white filled with review items.) */
export const REVIEW_SIDE_MAX = 0.27;
/** ... and the cell's horizontal white in all (both sides beside the ink) stays under half its width (lf-roles critic qreview r1:
 *  the 27 % side rule alone lets a narrow centred item stand in 26 % + 26 % of white - half an empty cell reads as a missing part). */
export const REVIEW_EMPTY_MAX = 0.5;
// (templates the review passes over: a legacy cell is no kit cell (card: each item its own kit cell); word-work at L draws its
// number tab 1.6 mm from the story (TAB-CLEAR, also red on sub_wp_20's own L check on master - a template defect, not this band's)
// (a review label is two digits - 9 to 20 - and these cells draw into a two-digit tab's gutter: fraction_number_line's line
// touches tab "14" at M, TAB-CLEAR; a template fix, not this band's)
// (the fraction wall's "1 whole" bar draws into a two-digit tab's gutter - TAB-CLEAR 0.0 mm on tab "13" at L, measured
// 2026-11-21 when the side rule let composing:compose_whole into the review; a template fix, routed with the others)
const REVIEW_SKIP_TEMPLATES = { M: new Set(['legacy', 'frac-wall']), L: new Set(['legacy', 'word-work', 'frac-wall']) };
const REVIEW_SKIP_SKILLS = new Set(['composing:fraction_number_line']);
const REVIEW_KEEP_PER_SET = 3;
/**
 * KEYLABEL-CLEAR (lead A24 item 5, 2026-11-21): where a review answer's grey key label lies - in the clear strip UNDER the ink
 * (the cell's foot, critic qreview r2 F5: one place on the whole key), with REVIEW_LABEL_GAP_MM to spare - from the bridge's measure of the ink's top and bottom in the blank and the answered cell (measured[cols]
 * .inkTopMm / inkBotMm) in a cell `h` mm tall. {at: 'bottom', off} (mm from that edge, inside the border), or null when
 * the foot does not hold it (the review passes the item over: the cell's content is never moved for its label). An item the bridge
 * did not measure keeps the foot. The label's width is estimated at REVIEW_LABEL_EM of its letter size a character. Pure.
 */
export const REVIEW_LABEL_GAP_MM = 0.2;
export const REVIEW_LABEL_EM = 0.52;
// (critic qreview r1: the key's measured foot under the ink, in the DOM, was 0.4-0.5 mm less than the bridge's measure on
// fact_family_sort, equiv_frac_visual and time_hour at L - 0.6 mm comes off; KEYLABEL-CLEAR proves each label in the DOM)
export const REVIEW_LABEL_DRAW_MM = 1.6;
export const REVIEW_LABEL_TAIL_EM = 0.28;
export const REVIEW_LABEL_SIDE_MM = 3;
export const REVIEW_BAND_MAX = 0.27;
// the letters' tails hang below a line-height 1 box (Andika's descent): the box stands 0.28 em above the cell's border
const labelFootOff = (lineMm) => +Math.max(0.3, REVIEW_LABEL_TAIL_EM * lineMm).toFixed(2);
/** The room a review cell takes over its measured minimum so that its key label's one line fits under the ink (critic qreview r2 F5:
 *  every label in the foot, one place on the whole key), never under REVIEW_ROW_PAD_MM. Pure. */
export function reviewPadMm(it, cols, hMin, ctx) {
    const me = it && it.measured && it.measured[cols];
    if (!me || !Number.isFinite(me.inkBotMm)) return REVIEW_ROW_PAD_MM;
    const lineMm = (((ctx && ctx.s) || {}).letterPt || 9) * PT_MM;
    const need = REVIEW_LABEL_DRAW_MM + lineMm + labelFootOff(lineMm) + REVIEW_LABEL_GAP_MM + 0.05;
    return Math.max(REVIEW_ROW_PAD_MM, need - (hMin - me.inkBotMm));
}
export function keyTagPlace(it, cols, h, ctx) {
    // (lf-roles critic qreview r1 KEYLABEL-WORDS, lead ruling A32-2: the label is ONE line in the foot strip
    // - never a side column, where 11-12 mm widths broke "Operat/ions"; the full "<domain> · <skill>" first, then the
    // short tag (the domain name alone); an item the foot cannot hold is passed over. Widths on Andika's advance widths (textEm) + 5 %.)
    const me = it && it.measured && it.measured[cols];
    const s = (ctx && ctx.s) || {};
    const pt = s.letterPt || 9;
    const lineMm = pt * PT_MM;
    const texts = [String(it.reviewTag || it.keyTag || ''), String(it.reviewShort || '')].filter(Boolean);
    const wOf = (t) => textEm(t) * pt * PT_MM * 1.05;
    const nominal = cellWidthMm(cols, LIVE_W_MM, ctx && ctx.look).nominal;
    const border = 0.3;
    const G = REVIEW_LABEL_GAP_MM;
    const footOff = labelFootOff(lineMm);
    const footW = nominal - 3 - 2 * border;
    // (the drawn cell stands up to 0.5 mm shorter than its row and its content up to 0.8 mm lower than the measure read it -
    // measured on div_facts L, Analog and Digital Time: REVIEW_LABEL_DRAW_MM comes off the foot's strip)
    const footFree = me && Number.isFinite(me.inkBotMm) ? h - me.inkBotMm - REVIEW_LABEL_DRAW_MM : null;
    for (const text of texts) {
        const w = wOf(text);
        // (an item the bridge did not measure keeps the foot, on one line where it fits the width)
        if (footFree === null) { if (w <= footW) return { at: 'bottom', off: 0.8, text }; continue; }
        // (the foot's label stands `footOff` above the cell's bottom edge, so the strip under the ink less that and the gap holds it)
        // (at 0.3 mm the letters' tails sat on the cell's border and ws-cell-checks read OVERFLOW on every key)
        if (w <= footW && footFree - lineMm - footOff >= G) return { at: 'bottom', off: footOff, text };
    }
    return null;
}
export function reviewRows(input, ctx, m, room) {
    const pools = (input.pools || []).filter((p) => p && p.review && REVIEW_POOL.test(p.id));
    // (the fit record says the room even when it is too small for the band's strip: ws-psc-review reads a page with no room as ruled)
    if (pools.length && input.reviewFitOut && !(room > m.strip)) input.reviewFitOut.fit = { room: +room.toFixed(1), strip: +m.strip.toFixed(1), cands: [] };
    if (!pools.length || !(room > m.strip)) return null;
    // (a second review band - page 1 of a two-page check - takes only the domains the first did not: lead A24 item 1b)
    const skipD = new Set(input.reviewSkipDomains || []);
    const allowed = (pools[0].review.allowed || REVIEW_DOMAINS).filter((d) => REVIEW_DOMAINS.includes(d) && !skipD.has(d));
    const cands = [];
    for (const p of pools.slice().sort((a, b) => REVIEW_DOMAINS.indexOf(a.review.domain) - REVIEW_DOMAINS.indexOf(b.review.domain) || a.review.k - b.review.k)) {
        const it = poolItems(input, p.id)[0];
        if (it && allowed.includes(p.review.domain)) cands.push(Object.assign({}, it, { reviewSkill: p.review.skill, reviewDomain: p.review.domain, reviewTag: p.review.tag, reviewShort: p.review.short || '', reviewRank: p.review.k }));
    }
    const space = room - m.strip;
    const skipT = REVIEW_SKIP_TEMPLATES[ctx.size] || REVIEW_SKIP_TEMPLATES.M;
    const tplOf = (it) => { const c = it && it.q && it.q.cell; return c && c.template && hasCell(c.template) ? c.template : 'legacy'; };
    const fit = { room: +room.toFixed(1), strip: +m.strip.toFixed(1), cands: cands.map((it) => ({ skill: it.reviewSkill, d: it.reviewDomain, tag: it.reviewTag, ans: it.q ? String(it.q.ans) : '', cell: it.q && it.q.cell ? JSON.stringify(it.q.cell.payload || '').slice(0, 200) : '', tpl: tplOf(it),
        h4: fitsAt([it], 4, ctx) ? +hMinAt([it], 4, ctx).toFixed(1) : null, h3: fitsAt([it], 3, ctx) ? +hMinAt([it], 3, ctx).toFixed(1) : null, h2: fitsAt([it], 2, ctx) ? +hMinAt([it], 2, ctx).toFixed(1) : null,
        bot2: it.measured && it.measured[2] && Number.isFinite(it.measured[2].inkBotMm) ? +(hMinAt([it], 2, ctx) + REVIEW_ROW_PAD_MM - it.measured[2].inkBotMm).toFixed(1) : null, top2: it.measured && it.measured[2] && Number.isFinite(it.measured[2].inkTopMm) ? +it.measured[2].inkTopMm.toFixed(1) : null,
        ink3: it.measured && it.measured[3] && it.measured[3].inkMm ? +it.measured[3].inkMm.toFixed(1) : null, ink2: it.measured && it.measured[2] && it.measured[2].inkMm ? +it.measured[2].inkMm.toFixed(1) : null })) };
    if (input.reviewFitOut) input.reviewFitOut.fit = fit;
    // 1. the rows that can be drawn: per set of domains, the few earliest-ranked rows of distinct height
    const factOf = new Map(cands.map((it) => [it, reviewFact(it.q)]));
    const sameFact = (a, b) => !!factOf.get(a) && factOf.get(a) === factOf.get(b);
    const rowsBySet = new Map();
    for (const cols of [4, 3, 2]) {
        const { inner, nominal } = cellWidthMm(cols, LIVE_W_MM, ctx.look);
        const hOf = (it) => { const h0 = hMinAt([it], cols, ctx); return h0 + reviewPadMm(it, cols, h0, ctx); };
        const ok = cands.filter((it) => {
            if (skipT.has(tplOf(it)) || REVIEW_SKIP_SKILLS.has(it.reviewSkill) || !fitsAt([it], cols, ctx) || hOf(it) > space) return false;
            // (KEYLABEL-CLEAR: its key label must have a clear strip at its own height - a taller row only adds room at the foot)
            if (!keyTagPlace(it, cols, hOf(it), ctx)) return false;
            const me = it.measured && it.measured[cols];
            const w = me && me.inkMm;
            if (!(w > 0)) return true;
            // (and the two empty sides TOGETHER under REVIEW_EMPTY_MAX: two 26 % sides each pass EB-SIDE yet leave half the cell white)
            if (Number.isFinite(me.slackMm) && me.slackMm >= 0) return nominal - w - me.slackMm < REVIEW_SIDE_MAX * nominal && nominal - w < REVIEW_EMPTY_MAX * nominal;
            return w >= REVIEW_INK_MIN * inner;
        });
        const pick = (from, k, acc) => {
            if (acc.length === k) {
                const hs = acc.map(hOf);
                if (Math.max(...hs) > Math.min(...hs) * REVIEW_ROW_SPREAD) return;
                const h = Math.max(hMinAt(acc, cols, ctx) + REVIEW_ROW_PAD_MM, ...hs);
                if (h > space) return;
                // (EB-BAND, measured 2026-11-21 on mult_facts M: a 20.5 mm equation cell under a 3 mm row room left 33.9 % empty under its
                // ink - every cell of the row keeps its empty band under REVIEW_BAND_MAX of the row, from the measured ink bottom)
                if (acc.some((it) => { const me = it.measured && it.measured[cols]; return me && Number.isFinite(me.inkBotMm) && h - me.inkBotMm >= REVIEW_BAND_MAX * h; })) return;
                const key = acc.map((it) => it.reviewDomain).join('+');
                const list = rowsBySet.get(key) || [];
                list.push({ its: acc.slice(), cols, h, domains: acc.map((it) => it.reviewDomain), rank: acc.reduce((t, it) => t + it.reviewRank, 0) });
                rowsBySet.set(key, list);
                return;
            }
            for (let i = from; i < ok.length; i++) {
                if (acc.some((x) => x.reviewDomain === ok[i].reviewDomain || sameFact(x, ok[i]) || REVIEW_DOMAINS.indexOf(x.reviewDomain) > REVIEW_DOMAINS.indexOf(ok[i].reviewDomain))) continue;
                acc.push(ok[i]); pick(i + 1, k, acc); acc.pop();
            }
        };
        pick(0, cols, []);
        fit[`ok${cols}`] = ok.map((it) => it.reviewSkill.split(":")[1]).join(" ");
    }
    const rows = [];
    for (const list of rowsBySet.values()) {
        list.sort((a, b) => a.rank - b.rank || a.h - b.h);
        const kept = [];
        for (const r of list) if (kept.length < REVIEW_KEEP_PER_SET && !kept.some((k) => Math.abs(k.h - r.h) < 2)) kept.push(r);
        rows.push(...kept);
    }
    fit.rows = rows.length;
    fit.body = +Number(m.budget).toFixed(1);
    // 2. the best set of rows with no domain twice: most items, then the most room filled, then the earliest candidates
    let best = null;
    const better = (a, b) => (!b || a.n > b.n || (a.n === b.n && (a.used > b.used + 0.05 || (Math.abs(a.used - b.used) <= 0.05 && a.rank < b.rank))));
    const dfs = (from, chosen, used, n, rank, seen) => {
        const cur = { rows: chosen.slice(), n, used, rank };
        if (n && better(cur, best)) best = cur;
        for (let i = from; i < rows.length; i++) {
            const r = rows[i];
            if (used + r.h > space || r.domains.some((d) => seen.has(d)) || chosen.some((c) => c.its.some((x) => r.its.some((y) => sameFact(x, y))))) continue;
            r.domains.forEach((d) => seen.add(d)); chosen.push(r);
            dfs(i + 1, chosen, used + r.h, n + r.its.length, rank + r.rank, seen);
            chosen.pop(); r.domains.forEach((d) => seen.delete(d));
        }
    };
    dfs(0, [], 0, 0, 0, new Set());
    if (!best) return null;
    const ordered = best.rows.slice().sort((a, b) => REVIEW_DOMAINS.indexOf(a.domains[0]) - REVIEW_DOMAINS.indexOf(b.domains[0]))
        .map((r) => Object.assign({}, r, { its: r.its.map((it) => Object.assign({}, it, { keyTagAt: Object.assign({ cols: r.cols, h: +r.h.toFixed(1), inkTop: it.measured && it.measured[r.cols] ? it.measured[r.cols].inkTopMm : null, inkBot: it.measured && it.measured[r.cols] ? it.measured[r.cols].inkBotMm : null, inkR: it.measured && it.measured[r.cols] ? it.measured[r.cols].inkRightMm : null }, keyTagPlace(it, r.cols, r.h, ctx) || { at: 'bottom', off: 0.8, text: it.reviewShort || it.reviewTag }) })) }));
    return { rows: ordered, n: best.n, used: best.used + m.strip, items: ordered.flatMap((r) => r.its) };
}

/**
 * The routed check's layout (critic r1 D4 / D9 / D16), pure: units (a question alone, or two single-item questions
 * paired two-up), each with its columns, rows, row height and tag lines; the height used and the foot left blank.
 *   - a question's items lie side by side where they fit (at most its item count across), else in rows;
 *   - two consecutive single-item questions that each fit half the width, of like height (PAIR_ALIKE), share a row;
 *   - every band is its strip (a second line when its instruction wraps) + its rows + its tag;
 *   - the spare height grows the rows in proportion, each row up to ROUTE_GROW x its measured height (H13).
 */
export function routedLayout(quads, qIndex, input, ctx, m) {
    const em = ((ctx.s && ctx.s.textPt) || 14) * PT_MM;
    const instrOf = (q) => String(instructionText(instructionKeyOf(q, input.skills), q) || '');
    const extraLines = (q, w) => Math.max(0, Math.ceil((instrOf(q).length * INSTR_CHAR_EM * em) / Math.max(30, w - 10)) - 1);
    const colsOf = (q) => [4, 3, 2, 1].filter((c) => c <= q.length).find((c) => fitsAt(q, c, ctx)) || 1;
    const units = [];
    for (let j = 0; j < quads.length; j++) {
        const a = quads[j], b = quads[j + 1];
        // (two questions share a row when all their items lie side by side at the row's column count - at most 4 - and
        // are of like height: four narrow items across, never a full-width band each with its items pinned to the
        // middle, critic r1 D9)
        const across = b ? a.length + b.length : 0;
        const alike = () => { const ha = hMinAt(a, across, ctx), hb = hMinAt(b, across, ctx); return Math.min(ha, hb) >= PAIR_ALIKE * Math.max(ha, hb); };
        if (b && across <= 4 && fitsAt(a, across, ctx) && fitsAt(b, across, ctx) && alike()) { units.push({ qs: [a, b], qi: [qIndex[j], qIndex[j + 1]], cols: across, rows: 1 }); j++; }
        else { const c = colsOf(a); units.push({ qs: [a], qi: [qIndex[j]], cols: c, rows: Math.ceil(a.length / c) }); }
    }
    for (const u of units) {
        const two = u.qs.length === 2;
        const w = two ? (FULL_W_MM * u.qs[0].length) / u.cols : FULL_W_MM;
        const hs = u.qs.map((q) => hMinAt(q, u.cols, ctx));
        u.h0 = Math.max(...hs);
        // (a legacy cell is measured taller than it draws - its own text and answer line: it keeps its measured height)
        const legacy = u.qs.some((q) => q.some((it) => it.legacy));
        // (ROW-STRETCH CAP stage 2, critic lf-engine-rowcap r1 F4: and never past what it draws + its writing room, layout.rowCapMm)
        u.cap = legacy ? u.h0 : Math.min(u.h0 * ROUTE_GROW, Math.max(u.h0 - 2, rowCapMm(u.h0 - 2, u.qs.flat())));
        u.tagLines = Math.max(...u.qi.map((qi, x) => routeTagLines(routeOf(input, qi), two ? (x ? FULL_W_MM - w : w) : FULL_W_MM)));
        u.fixed = m.strip + Math.max(0, ...u.qs.map((q, x) => extraLines(q, two ? (x ? FULL_W_MM - w : w) : FULL_W_MM))) * em * 1.25 + routeTagMm(u.tagLines);
        u.h = u.h0;
    }
    const gaps = Math.max(0, units.length - 1) * m.gap;
    const used0 = units.reduce((t, u) => t + u.fixed + u.rows * u.h, 0) + gaps;
    let spare = m.budget - used0 - 1;
    for (let pass = 0; pass < 8 && spare > 0.5; pass++) {
        const open = units.filter((u) => u.h < u.cap - 0.05);
        if (!open.length) break;
        const w = open.reduce((t, u) => t + u.rows * u.h, 0);
        let took = 0;
        for (const u of open) { const add = Math.min(u.cap - u.h, (spare * u.h) / w); u.h += add; took += add * u.rows; }
        spare -= took;
    }
    const used = units.reduce((t, u) => t + u.fixed + u.rows * u.h, 0) + gaps;
    return { units, used, foot: +(Math.max(0, m.budget - used) / m.budget).toFixed(3), fits: used <= m.budget + 0.5 };
}

export default { ROLE_ID, sources, measureCols, counts, plan, routeText, routeTagHtml, routingTableHtml, routePlan, routedLayout, ROUTE_TAG_MM, PREREQ_CHECK_TITLE };

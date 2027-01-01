// js/modules/sheet/roles/compose.js
// The shared vocabulary of the P7.2b page roles: the frame words of a role (title, tab, footer),
// the height budget of a banded page, the plan items, the strips and frames a thinking cell is
// built from, and the few skill-derived strings (oral frames, general steps) the default
// adapters leave empty.
//
// A role module (guided.js, review.js, test.js, ...) exports
//   ROLE_ID
//   sources(skills, helpers)   -> [{id, skills}]      which item pools the host generates
//   measureCols(ctx)           -> number[]            the column counts the host measures cells at
//   prepare(item, info)        -> item | null         the role's own cell around the skill's cell
//                                                     (the host measures THIS, so the layout sees
//                                                     the real composite height); null = unusable
//   counts(pools, ctx)         -> {poolId: n}         how many items a page needs, from the probe
//   plan(input)                -> PagePlan            one plan renders the pupil page AND the key
//
// The host (`js/modules/print-sheet.js`) generates and measures; this module and the roles are
// pure (SCC-01): no `window`, no DOM, no `Math.random`, no app import.
//
// A host item draws the skill's cell through `render(ctx, {cols, shown, ink})`:
//   shown  a value written INTO the cell's own answer slot in both states - the shown work of
//          Error analysis, a True or False? statement, the A and B of Reason It
//   ink    'trace' writes it in trace grey (a Model or first Guided cell, scaffold level 3)

import {
    esc, blank, getProvider, instructionFor, INSTRUCTION_LIBRARY, JUDGE_LABELS,
    SIZES, DEFAULT_SIZE, LOOKS, DEFAULT_LOOK, deriveSeed, rng, shuffle,
} from '../index.js';
import { paperOf, bodyHeightMm, instructionMm, resolveSectionLayout, fitsLine, LIVE_W_MM, itemCap } from '../layout.js';
import {
    skillWords, mixNote, withMix, levelLine, gradeWords, instructionHtml, estimateTitleLines, styleBlock, hookClasses,
    STRAND_BY_CATEGORY, sectionInstructionKey, resolveInstruction, varsOfItems,
} from './practice.js';

export { esc, blank, instructionHtml, styleBlock, deriveSeed, rng, shuffle, resolveSectionLayout, fitsLine, LIVE_W_MM };

/* ======================================================================= the context */

/** Size, look and paper of a plan input, with the role's default look (PAGE_TYPES appendix 4). */
export function ctxOf(input = {}, defaultLook = 'ican') {
    const c = input.ctx || {};
    const size = SIZES[c.size] ? c.size : DEFAULT_SIZE;
    const look = LOOKS[c.look] ? c.look : (LOOKS[defaultLook] ? defaultLook : DEFAULT_LOOK);
    const paper = paperOf(c.paper).id;
    return { size, look, paper, photocopySafe: !!c.photocopySafe, s: SIZES[size] };
}

/** The label style of a look (CL-10 / CL-30), or the dialog's override (CL-20). */
export const labelStyleOf = (look, labels) =>
    (labels === 'letter' ? 'tab' /* CL-11a */ : labels === 'none' || labels === 'tab' ? labels : (LOOKS[look] || LOOKS[DEFAULT_LOOK]).label);

/* ==================================================================== the frame words */

const GERUND_SKIP = new Set(['i', 'can']);

/** "I Can subtract two-digit numbers" -> "subtracting two-digit numbers" (HD-13 fixed titles). */
export function topicOf(iCan) {
    let t = String(iCan || '').replace(/^I Can\s+/i, '').trim();
    t = t.replace(/^work on\s+/i, '');
    // "skip count ..." names its activity as the noun phrase "skip counting ..." (critic skip-count r1 D4: never "skiping count")
    const sc = /^skip[\s-]count(?:ing)?\b(.*)$/i.exec(t);
    if (sc) return `skip counting${sc[1]}`;
    const m = /^([a-z]+)\b(.*)$/i.exec(t);
    if (!m) return t;
    const v = m[1].toLowerCase();
    const verbs = new Set(['add', 'subtract', 'multiply', 'divide', 'count', 'compare', 'order', 'round', 'estimate',
        'read', 'write', 'tell', 'measure', 'find', 'make', 'build', 'show', 'solve', 'name', 'use', 'draw', 'identify', 'sort']);
    if (!verbs.has(v) || GERUND_SKIP.has(v)) return t;
    const gerund = (w) => (/e$/.test(w) && !/ee$/.test(w) ? `${w.slice(0, -1)}ing` : /^(?:[^aeiou]*[aeiou])[^aeiouwxy]$/.test(w) && w.length <= 3 ? `${w}${w.slice(-1)}ing` : `${w}ing`);
    // "draw and count the next term" -> "drawing and counting ...", never "drawing and count" (lf-roles, growing review)
    const rest = m[2].replace(/^(\s+and\s+)([a-z]+)\b/i, (all, and, w) => (verbs.has(w.toLowerCase()) ? `${and}${gerund(w.toLowerCase())}` : all));
    return `${gerund(v)}${rest}`;
}

/**
 * The frame of one role's sheet.
 * @param {Object} o
 * @param {Object[]} o.skills        skill metadata rows {categoryId, skillId, label, grade, ccss, iCan}
 * @param {Object} o.input           the role input (header options)
 * @param {string} o.tabId           the tab's last line (PT-FRM-9)
 * @param {string} [o.title]         a fixed title (HD-13) - else the skills' "I Can" line
 * @param {boolean} [o.twoLine]      the two-line tab of a sheet with no single strand
 * @param {number} [o.score]         scored cells on the whole sheet; 0 = no Score (PT-FRM-4)
 * @param {string} [o.footerRight]   the footer's right part (form, seed, source note)
 * @param {string} [o.footerLeft]    replaces the skill-id / grade / CCSS line
 */
export function frameOf({ skills = [], input = {}, tabId, title, twoLine = false, score = 0, footerRight, footerLeft }) {
    const h = input.header || {};
    const words = skills.map(skillWords);
    const titles = [...new Set(words.map((w) => w.iCan).filter(Boolean))];
    const derived = title || (titles.length === 1 ? titles[0] : titles.length ? 'Mixed practice' : 'I Can practise');
    const finalTitle = typeof h.title === 'string' && h.title.trim() ? h.title.trim() : derived;
    const strands = [...new Set(words.map((w) => w.strand).filter(Boolean))];
    const level = levelLine(skills.flatMap((s) => s.grades || [s.grade]));
    // (`tabStrand`: the pack's own strand on every sheet - the detailed lesson maker)
    const tabLines = Array.isArray(h.tab) && h.tab.length ? h.tab.map(String)
        : h.tabStrand ? [h.tabLevel ? String(h.tabLevel) : level, String(h.tabStrand), tabId]
        : !twoLine && strands.length === 1 ? [level, strands[0], tabId] : [level, tabId];
    const ids = [...new Set(skills.map((s) => s.skillId).filter(Boolean))];
    const idText = ids.length > 3 ? `${ids.slice(0, 3).join(', ')} +${ids.length - 3}` : ids.join(', ');
    const codes = [...new Set(skills.flatMap((s) => String(s.ccss || '').split(/[,;]\s*/)).map((c) => c.trim()).filter(Boolean))];
    const ccss = codes.length > 9 ? `${codes.slice(0, 9).join(', ')} +${codes.length - 9}` : codes.join(', ');
    // A lesson packet prints its own tags on every sheet (header.footerLeft, roles/lesson.js).
    const left0 = footerLeft || (typeof h.footerLeft === 'string' && h.footerLeft) || [idText, gradeWords(skills.flatMap((s) => s.grades || [s.grade])), ccss].filter(Boolean).join(' · ');
    // Several ticked levels of one option: the teacher line names the mix (`skills[].levelMix`, or a lesson's `header.levelMix`)
    const left = withMix(left0, mixNote(skills, h.levelMix));
    const on = (k) => h[k] !== false;
    const tab = h.tab === false ? false : tabLines;
    const size = (input.ctx && SIZES[input.ctx.size]) ? input.ctx.size : DEFAULT_SIZE;
    const titleText = h.title === false ? '' : finalTitle;
    const titleLines = titleText ? ((h.titleLines && Number(h.titleLines)) || estimateTitleLines(titleText, size)) : 0;
    const header = {
        name: on('name'), date: on('date'),
        score: on('score') && score > 0 ? score : false,
        tab, title: titleText, titleNote: h.titleNote || '', titleLines,
    };
    // the teacher's page-title option (lf-roles 2026-11-13): placement and "custom words", only when set (frame.js pageHeader)
    if (titleText && h.titlePos === 'above') header.titlePos = 'above';
    if (titleText && h.titleCustom) header.titleCustom = true;
    const contTab = tab ? (tab.length > 1 ? [tab.slice(0, -1).join(' · '), tab[tab.length - 1]] : tab.slice()) : false;
    const contHeader = { name: on('name'), date: false, score: false, title: '', tab: contTab };
    // Wave 5.2: the reference number line under the header of every page (the host reserved its
    // height: it rides in `header.refBandMm`, which layoutHeader passes to every body budget).
    if (h.refBand && Number(h.refBandMm) > 0) {
        header.refBand = contHeader.refBand = String(h.refBand);
        header.refBandMm = contHeader.refBandMm = Number(h.refBandMm);
    }
    const seed = input.seed;
    const form = input.form || 'A';
    const right = footerRight !== undefined ? footerRight
        : [form ? `Form ${form}` : '', seed !== undefined && seed !== null && seed !== '' ? `seed ${seed}` : ''].filter(Boolean).join(' · ');
    return { header, contHeader, footer: { left, right }, words, title: titleText, tabLines, level, strands };
}

/** The header the layout sees (only what changes its height). */
export const layoutHeader = (header) => ({ tab: header.tab, title: header.title, titleLines: header.titleLines, refBandMm: Number(header.refBandMm) || 0 });

/* ================================================================= banded-page budget */

/**
 * Heights of the parts of a banded page (PT-ENG-3), in mm. The strip is BD-3's; every band adds
 * its 2.25 pt top rule, the Say band is Hw + 3 (PT-OPN-9). `body` is the body under the header;
 * `budget` keeps the standard's 4 mm (bodyH - 4 = 232 on A4 with a full header).
 */
export function bandMetrics(ctx, header, { cont = false } = {}) {
    const s = SIZES[ctx.size] || SIZES[DEFAULT_SIZE];
    const body = bodyHeightMm(ctx.paper, header, { cont });
    return {
        body,
        budget: body - 4,
        strip: s.stripMm + 1.5,          // strip + its rule + the band's own border
        instr: instructionMm(ctx.size),
        say: s.writeMm + 3 + 1.5,
        gap: 3,
        writeMm: s.writeMm,
        checkMm: s.checkMm,
        textPt: s.textPt,
        pitch: { S: 5, M: 6, L: 6.9 }[ctx.size] || 6.9,
    };
}

/**
 * The extra height (mm) a band strip takes when its label and instruction wrap past one line
 * (critic guided-r1: a two-line "Circle groups of the second number. Write the quotient and the
 * remainder." pushed a Review 4 mm past its page). A width estimate, 0.5 em a character.
 */
export function stripExtraMm(ctx, label, text) {
    const s = SIZES[ctx.size] || SIZES[DEFAULT_SIZE];
    const em = s.textPt * (25.4 / 72);
    const labelW = label ? String(label).length * 0.55 * em + 4 : 0;
    const room = Math.max(40, LIVE_W_MM - 10 - labelW);
    const lines = Math.max(1, Math.ceil((String(text || '').length * 0.5 * em) / room));
    return (lines - 1) * em * 1.25;
}

/** Andika's advance widths (hundredths of an em) for ' ' .. '~', regular and bold - read with canvas measureText in the app. */
const ANDIKA_W = '27,37,50,59,59,75,60,30,39,39,50,59,32,42,31,49,59,59,59,59,59,59,59,59,59,59,31,32,59,59,59,51,83,68,63,66,70,57,56,69,72,48,47,64,53,88,73,71,58,72,64,57,62,70,67,102,65,64,60,39,49,39,42,62,28,56,56,50,58,53,37,55,57,28,29,51,28,82,58,56,57,55,43,47,41,58,52,76,53,52,51,49,34,49,54'.split(',').map(Number);
const ANDIKA_WB = '27,38,53,61,61,76,66,31,42,42,51,59,32,44,35,53,61,61,61,61,61,61,61,61,61,61,35,35,59,59,59,53,85,73,68,68,73,59,59,72,74,51,50,70,55,91,75,73,62,75,67,61,62,73,72,104,67,67,61,42,53,42,43,63,31,61,59,50,62,54,39,58,60,31,33,56,31,86,61,57,60,59,49,51,43,61,54,77,58,54,52,51,34,51,54'.split(',').map(Number);
/** A string's width in em (Andika; any other character as a digit). */
/** A text's width in em of Andika's own advance widths (exported for a one-line label's fit - pre-skill-check keyTagPlace). */
export const textEm = (t, bold) => emWidth(t, bold);
const emWidth = (t, bold) => { const tab = bold ? ANDIKA_WB : ANDIKA_W; let w = 0; for (const c of String(t)) { const i = c.charCodeAt(0) - 32; w += i >= 0 && i < 95 ? tab[i] : 59; } return w / 100; };

/**
 * The extra height (mm) a band strip `widthMm` wide PRINTS past its one-line height - a word wrap on Andika's own advance widths
 * (lf-engine fillfix, 2026-11-20), checked on 444 lesson-sheet strips of every live lesson at M and L read in the print-emulated
 * document: 443 line counts right (stripExtraMm's 0.5 em a character over the full width calls 7 of 314 full-width strips wrong
 * and every Guided strip beside its Steps one line short). The room is the strip's width less 4 mm and the bold label + its
 * 3 mm gap; a line is 1.25 em, two lines print 2 x 1.25 em + 0.45 mm. It MEASURES, it never lays out: roles/lesson.js reads it
 * for the sheet's used height (the offer gate's fill and free height), so no page moves with it.
 */
export function stripWrapMm(ctx, label, text, widthMm = LIVE_W_MM - 1) {
    const s = SIZES[ctx.size] || SIZES[DEFAULT_SIZE];
    const em = s.textPt * (25.4 / 72);
    const room = widthMm - 4 - (label ? emWidth(label, true) * em + 3 : 0);
    const sp = emWidth(' ') * em;
    let n = 1, x = 0;
    for (const w of String(text || '').split(/\s+/).filter(Boolean)) {
        const ww = emWidth(w) * em;
        if (x === 0) x = ww; else if (x + sp + ww <= room) x += sp + ww; else { n++; x = ww; }
    }
    return n > 1 ? Math.max(0, n * 1.25 * em + 0.45 - s.stripMm) : 0;
}

/* ======================================================================== plan items */

/** A host item's measured (or static) height at `cols`, the tallest of a set. */
export function hMinAt(items, cols, ctx) {
    if (!items.length) return 0;
    const L = resolveSectionLayout({ role: 'independent', columns: cols, count: items.length, gridH: 400, target: { cols, rows: 1 }, ceiling: 1000 },
        items, ctx.paper, LIVE_W_MM, { size: ctx.size, look: ctx.look });
    // + 1 mm: a grid's 1.5 pt frame and 0.75 pt interior rules come out of its height, so a row
    // of cellH holds a cell about 0.5 mm shorter than cellH (PG-12's safety, per cell).
    return L.cols === cols ? L.hMin + 1 : Infinity;
}

/**
 * The item as a MODEL's pane holds it (a footprint's opt-in, `paneCols`: the part-whole cell): its numbers are read or traced there, so
 * its boxes may close to their numbers and it takes that many columns; where a pupil writes, its own cap (maxCols, hardCap) stands.
 */
export const inPane = (it) => (it && it.footprint && it.footprint.paneCols
    ? Object.assign({}, it, { footprint: Object.assign({}, it.footprint, { hardCap: false, maxCols: it.footprint.paneCols }) }) : it);

/** Do all these items fit `cols` columns of the live width (measured, DN-10)? */
export function fitsAt(items, cols, ctx) {
    return items.every((it) => {
        // The item's own column cap first (a word problem is one column, PT-WPR-1, however
        // narrow its wrapped text measures), then the host's measurement (DN-10).
        const fp = it.footprint || {};
        // The item's cap as the practice roles read it (layout.itemCap; LESSONS_LEARNED L1/L2):
        // a measured cell by its measurement - the widest count at which nothing overflowed,
        // clipped or shrank (DN-10) - and, below L, a static-width cell by its own computed
        // width. The author's `maxCols` alone held a Review of ordinal rows to one column at L
        // where the Independent page of the same rows is 2 x 4 (k2-r1 critic).
        const size = (ctx && ctx.size) || '';
        const staticW = !fp.measure && !fp.factLike && Number.isFinite(fp.wMm);
        const cap = fp.maxCols && !fp.hardCap && (staticW || (fp.measure && it.measured))
            ? itemCap({ fp, measured: staticW ? null : it.measured, size }) : fp.maxCols;
        if (cap && cols > cap) return false;
        if (cols > 1 && (it.fclass === 'word' || it.fclass === 'wide')) return false;
        const m = it.measured && it.measured[cols];
        return m ? m.fits !== false : true;
    });
}

/**
 * Wave 1 lane D r12c (RUBRIC H13): the problems of a set that fit two columns and those that fit
 * only one (an area model of three parts at M), or null when the set is one width. A Test or a
 * Review band prints the two in groups of their own (practice.js splitWide), never the narrow
 * ones in full-width cells.
 */
export function splitByWidth(items, ctx) {
    if (!items || items.length < 3) return null;
    const narrow = items.filter((it) => fitsAt([it], 2, ctx));
    const wide = items.filter((it) => !fitsAt([it], 2, ctx));
    if (!wide.length || narrow.length < 2) return null;
    return { narrow, wide };
}

/** The largest column count in `options` (descending) at which every item fits. */
export function bestCols(items, options, ctx) {
    for (const c of options) if (fitsAt(items, c, ctx)) return c;
    return options[options.length - 1] || 1;
}

/**
 * One plan item from one role item. `render` is the role's draw function `(ctx, {cols}) => html`
 * (the SAME function draws the pupil page and the key, AK-1); `key` the answer key the slots are
 * filled from.
 */
export function planItem(it, { cols, level = 1, render, key, model = false, nolabel = false, visual } = {}) {
    const draw = render || it.render;
    // A Model or Guided cell draws at its own scaffold level (PT-GDP-1: grey supports at level 2,
    // the traced answer at 3). Levels 0 and 1 draw at 1: structural supports never drop (PT-TST-2).
    const lift = level >= 2 ? (c) => Object.assign({}, c, { scaffoldLevel: level }) : (c) => c;
    return {
        q: it.q || null,
        render: typeof draw === 'function' ? (c) => draw(lift(c), { cols }) : undefined,
        key: key !== undefined ? key : it.key,
        skill: it.skill || '',
        visual: visual !== undefined ? visual : !!it.visual,
        drawsAnswer: it.drawsAnswer !== undefined ? it.drawsAnswer : true,
        answerWords: it.answerWords,
        cls: [it.cellCls || '', hookClasses(it, level)].filter(Boolean).join(' '),
        style: it.cellStyle || '',
        model, nolabel,
        ...(it.keyTag ? { keyTag: it.keyTag } : {}),
        ...(it.keyTag && it.keyTagAt ? { keyTagAt: it.keyTagAt } : {}),
    };
}

/** A grid part with fixed height (PT-ENG-6: one cell height for the section). */
/**
 * The fact pages (lf-ops facts-roles task, RUBRIC H13): a page whose skills are all basic-fact skills. The Guided and
 * Scripted Model roles size their rows to these short fact cells (guided.js, scripted-model.js); every other skill's page
 * is unchanged.
 */
const FACT_ROW_SKILLS = new Set(['addition:add_facts', 'subtraction:sub_facts', 'multiplication:mult_facts', 'division:div_facts_long', 'division:div_facts']);
export function factRows(input) {
    const s = (input && input.skills) || [];
    return s.length > 0 && s.every((k) => k && FACT_ROW_SKILLS.has(`${k.categoryId}:${k.skillId}`));
}

export function gridPart(items, { cols, rows, cellH, labels = 'none', start = 1, cls = '', unlabelled, relay } = {}) {
    const r = rows || Math.max(1, Math.ceil(items.length / cols));
    return Object.assign({
        kind: 'grid', cols, rows: r, labels, start,
        cls: ['fixed', cls].filter(Boolean).join(' '),
        height: cellH ? `${Math.round(r * cellH * 100) / 100}mm` : '',
        items, unlabelled,
    }, relay === false ? { relay: false } : {});
}

/** A library instruction line (BD-10). Unknown keys fall back to the neutral default. */
export function instructionPart(key, vars = {}) {
    // `vars` may be the section's items: their {n}, when they all agree (SCC-P17); a key whose
    // placeholder cannot be filled takes its plain fallback ("Write the missing number.").
    const r = Array.isArray(vars) ? resolveInstruction(key, vars) : resolveInstruction(key, [], vars);
    return { kind: 'html', html: instructionHtml(r.key, r.text), key: r.key, text: r.text };
}

/** The instruction key of a set of items (BD-13), from the skills' own keys. */
export function instructionKeyOf(items, skills) {
    const keys = items.map((it) => {
        if (it.instructionKey) return it.instructionKey;
        const q = it.q || {};
        // (a preset's item names its host as skillId and itself as presetId: match the preset first)
        const own = (id) => (skills || []).find((k) => k.skillId === id && (!q.categoryId || k.categoryId === q.categoryId));
        const s = (q.presetId && own(q.presetId)) || own(q.skillId);
        return s ? (s.instructionKey || skillWords(s).instructionKey) : '';
    });
    return sectionInstructionKey(keys);
}

/** The library text of an instruction key, for a band strip. */
export function instructionText(key, items) {
    return resolveInstruction(key, items || [], items ? undefined : {}).text;
}

/* =================================================================== answer handling */

/** A plain, printable answer of a host item ('' when the answer is not one value). */
export function answerOf(it) {
    const k = it.key || {};
    const q = it.q || {};
    if (q.ans !== undefined && q.ans !== null && typeof q.ans !== 'object') return String(q.ans);
    // A several-part answer (a cloze's two parts): its parts in order, comma separated - the
    // form the host writes into a cell's boxes one part per box.
    if (Array.isArray(q.ans) && q.ans.length && q.ans.every((v) => v !== null && typeof v !== 'object')) {
        // (L-KEY: an order / pick answer keyed by the generator's tile or option ids - "t3", "opt1" - reads as their labels,
        // never as the ids; when an id has no label the item has no one-line answer)
        const idLike = (v) => /^(t|opt)\d+$/.test(String(v));
        if (q.ans.some(idLike)) {
            const labelOf = (id) => {
                for (const arr of [q.tiles, q.options, q.items, q.choices]) {
                    if (!Array.isArray(arr)) continue;
                    const hit = arr.find((x) => x && typeof x === 'object' && String(x.id) === String(id));
                    if (hit) return String(hit.label ?? hit.text ?? hit.name ?? '');
                }
                return '';
            };
            const labs = q.ans.map(labelOf);
            return labs.every(Boolean) ? labs.join(', ') : '';
        }
        return q.ans.map(String).join(', ');
    }
    if (k.value !== undefined && k.value !== null && typeof k.value !== 'object') return String(k.value);
    return '';
}

/**
 * A SENTENCE answer ("The ones digits go 0, 2, 4, 6, 8.", "Every number is even."): three or more words. A role never
 * writes one into a write line (PAGE_TYPES 6.1 "number blanks only"; ws-roles-unit KEYJOIN-ROLE, lf-roles 2026-11-13).
 * It starts with a word: "8 R 5", "1 h 15 min", "2 hundreds 3 tens 5 ones" (a unit form, written on its line) or "Even"
 * are not sentences.
 */
export const isProseAnswer = (v) => {
    const s = String(v === undefined || v === null ? '' : v).trim();
    return /^[A-Za-z]{2,}\b/.test(s) && (s.match(/[A-Za-z]{2,}/g) || []).length >= 3;
};

/**
 * The parts of a several-value answer ("12, 15, 18" -> ['12', '15', '18']: a number pattern's terms, a function table's
 * outputs), or null for one value or a sentence. A role writes them one part a box, never joined in one slot (RUBRIC H1,
 * ws-cell-checks KEYJOIN / ws-roles-unit KEYJOIN-ROLE).
 */
export function answerListOf(v) {
    const s = String(v === undefined || v === null ? '' : v).trim();
    if (!/,\s/.test(s) || isProseAnswer(s)) return null;
    const parts = s.split(/,\s+/).map((x) => x.trim());
    return parts.length >= 2 && parts.every((x) => x && /\d/.test(x)) ? parts : null;
}

/**
 * A role's answer frame place ("The answer is ____."): `kind` 'one' (one write line), 'list' (one line a part, joined by
 * commas) or 'none' for a sentence (the frame row is left out; the judgement is the answer). `slots` are its key entries.
 */
// (inline, not in the engine stylesheet: the stylesheet travels on every page, and a page with no list stays byte-identical)
export const answerFrameCls = (place, maxMm = 0) => (place.kind === 'list' || place.word
    ? `mq-frame mq-framelist" style="flex-wrap:wrap;row-gap:3mm;white-space:normal${maxMm ? `;max-width:${maxMm}mm` : ''}` : 'mq-frame');
/**
 * An answer that ends in a RING of two printed choices (the ten-times items: "30, 300, one tenth of"): its numbers and its
 * choices, or null. The pupil fixes it the way the item asks - a number in each place, one choice ringed - never by copying
 * the words onto a line.
 */
export function ringPartsOf(it, correct) {
    const p = (it && it.template === 'pv-times' && it.q && it.q.cell && it.q.cell.payload) || null;
    if (!p || p.story || !Array.isArray(p.choices) || !p.choices.length) return null;
    const parts = String(correct).split(/,\s+/);
    const ring = parts.pop();
    if (!p.choices.includes(ring)) return null;
    const comma = (v) => (/^\d{4,}$/.test(v) ? Number(v).toLocaleString('en-US') : v);
    // (one width for every number of the item: the line never tells how long its value is)
    const digits = Math.max(2, ...(p.rows || []).map((r) => String(r.n).replace(/\D/g, '').length));
    return { numbers: parts.map(comma), digits, choices: p.choices.map(String), ring };
}
/** The ring choices of `ringPartsOf` as printed words, each its own place (`<id>-c0` ...). */
export const ringChoicesHtml = (ring, id, ctx, key) => ring.choices.map((w, i) => {
    const on = ctx.state === 'answered' && String(((slotOnly(key, `${id}-c${i}`) || {}).slots || {})[`${id}-c${i}`]?.value || '') === w;
    return `<span data-ws-slot="${id}-c${i}" data-ws-shape="ring" data-ws-graded="0"${on ? ' data-ws-ink="solid"' : ''} style="display:inline-block;white-space:nowrap;font-weight:700;padding:0.6mm 2.4mm;border-radius:999px;border:1.5pt solid ${on ? '#000' : 'transparent'};">${esc(w)}</span>`;
}).join('');

export function answerPlace(id, correct, it = null, others = []) {
    const ring = ringPartsOf(it, correct);
    if (ring) {
        const slots = Object.fromEntries(ring.numbers.map((v, i) => [`${id}-${i}`, v]));
        ring.choices.forEach((w, i) => { slots[`${id}-c${i}`] = w === ring.ring ? w : ''; });
        return { kind: 'list', slots, parts: ring.numbers, digits: ring.numbers.map(() => ring.digits), ring };
    }
    // (a WORD answer - "hundreds", "tens" - takes the widest line, the same for every word so the line never tells which; it was 2
    // digits wide and the key's "hundreds" ran past it: lf-roles r10, identify Reason It key)
    const width = (v) => (/[0-9]/.test(String(v)) || !/[a-z]/i.test(String(v)) ? Math.max(2, Math.min(6, String(v).replace(/[^0-9]/g, '').length || 2)) : 6);
    if (isProseAnswer(correct)) return { kind: 'none', slots: {}, parts: null };
    // (a mixed-number partition, lead ruling 2026-12-31 on critic r1 D5 / MN6: "3 + 1/2" or "1 3/4 = 1 + 3/4" is written in boxes, the
    // shape Error Analysis fixes it in - on a 20 mm line the pupil had no room and the key's fraction was 9 pt)
    const pwCell = it && it.q && it.q.cell && it.q.cell.template === 'frac-model' && it.q.cell.payload && it.q.cell.payload.task === 'partition';
    if (pwCell) {
        const v = [...String(correct).matchAll(/([=+])?\s*(\d+)(?:\s*\/\s*(\d+))?/g)].map((m) => ({ sign: m[1] || '', a: m[2], b: m[3] || '' }));
        const slots = {};
        v.forEach((t, i) => { slots[`${id}-${i}`] = t.a; if (t.b) slots[`${id}-${i}d`] = t.b; });
        return { kind: 'one', slots, parts: null, boxes: v };
    }
    const parts = answerListOf(correct);
    // numbers joined by unit words ("2 hundreds 9 tens 7 ones"): a line a number, its word printed after it - one value a
    // line (critic precritic r2: unit_form Reason It key wrote the whole unit form on one 2-digit line, off the cell)
    const tok = String(correct).trim().split(/(\d[\d,.]*)/);
    const nums = tok.filter((_, i) => i % 2 === 1);
    const glue = tok.filter((_, i) => i % 2 === 0);
    if (!parts && nums.length >= 2 && !glue[0].trim() && glue.slice(1).every((g) => /^\s*[A-Za-z]+(?:\s[A-Za-z]+)?\s*$/.test(g))) {
        const slots = {};
        nums.forEach((v, i) => { slots[`${id}-${i}`] = v; });
        // the word printed after a line never tells its value: "1 ten" would give the 1 away (lf-placevalue G5, FIX-WORDS), so
        // every unit word prints in its plural, the way the item prints its place names
        const plural = (w) => w.split(' ').map((x, k, a) => (k === a.length - 1 && !/s$/i.test(x) ? `${x}s` : x)).join(' ');
        return { kind: 'list', slots, parts: nums, digits: nums.map(width), words: glue.slice(1).map((g) => plural(g.trim())) };
    }
    // (a word answer's line may drop under "The answer is" in a narrow response column - identify Reason It at L)
    // (a number line holds the longer of the right and the wrong answer - sized to the right one, a 2-digit line ruled out a shown
    // 141 against 29: critic r6d E1; ws-roles-unit LINE-TELL)
    if (!parts) return Object.assign({ kind: 'one', slots: { [id]: correct }, parts: null, digits: Math.max(width(correct), ...(others || []).filter((v) => v !== undefined && v !== null && v !== '').map(width)) }, width(correct) === 6 && !/[0-9]/.test(String(correct)) ? { word: true } : {});
    const slots = {};
    parts.forEach((v, i) => { slots[`${id}-${i}`] = v; });
    // LIST-HOMOGENEOUS (lf-roles critic r2 N1): a list whose LAST part is another kind - a count row's rule after its missing
    // terms ("13, 15, 17, 19, 21, 2") - names that part with the item's own words ("Rule: add [ ] each time."), never a sixth
    // unlabelled blank
    const rb = it && it.q && it.q.cell && it.q.cell.payload && it.q.cell.payload.ruleBox;
    const tail = rb && parts.length >= 2 && String(rb.value) === parts[parts.length - 1] ? { pre: String(rb.pre || 'Rule:'), post: String(rb.post || '') } : null;
    return { kind: 'list', slots, parts, digits: parts.map(width), tail };
}

/** Every "n/d" in the TEXT of `html` (never in a tag or attribute) stacked over its bar (TY-7) at 0.7 of the line's size (the class's
 * 0.55 em printed the key's digits at 7.1 pt, TY-11); html with none is returned as is. */
export function stackSlashFracs(html) {
    const s = String(html);
    if (!/>[^<]*\d\s*\/\s*\d/.test(s)) return s;
    return s.replace(/>([^<]*)</g, (m, t) => `>${t.replace(/(\d+)\s*\/\s*(\d+)/g, '<span class="mq-frac" style="font-size:.7em;vertical-align:middle;margin:0 .3mm"><span>$1</span><span>$2</span></span>')}<`);
}

/** The write line(s) of an `answerPlace` ('' for 'none'); a list carries its own closing full stop. */
export function answerPlaceHtml(place, id, ctx, key) {
    if (place.kind === 'none') return '';
    if (place.boxes) {
        // (a row of ones and the fraction, four boxes at L: 15 mm each, so the row stays one line)
        const w = place.boxes.length > 3 ? 15 : { M: 16, L: 18 }[ctx.size] || 16;
        const box = (sid) => blank({ id: sid, kind: 'number', shape: 'box', widthMm: w, graded: false }, ctx, slotOnly(key, sid));
        const html = place.boxes.map((t, i) => (t.sign ? `<span class="mq-fixglue mq-fixsym">${t.sign}</span>` : '')
            + (t.b ? `<span class="mq-frac mq-fixfrac"><span>${box(`${id}-${i}`)}</span><span>${box(`${id}-${i}d`)}</span></span>` : box(`${id}-${i}`)));
        // one line, but "1 3/4 | = 1 + 3/4" may break before its "=" and a row of ones before a "+"
        const groups = [];
        const ones = place.boxes.length > 3 && !place.boxes.some((t) => t.sign === '=');
        place.boxes.forEach((t, i) => { if (!groups.length || t.sign === '=' || (ones && t.sign)) groups.push(html[i]); else groups[groups.length - 1] += html[i]; });
        return `<span class="mq-boxans" style="display:inline-flex;flex-wrap:wrap;align-items:center;gap:3mm 1.5mm;min-width:0">${groups.map((g) => `<span class="mq-fixpat">${g}</span>`).join('')}</span>`;
    }
    // (TY-7, lf-algebra mixed_numbers_intro r3: a key answer that holds a fraction - "3 + 1/2" - prints it stacked over its bar,
    // never with a slash; a line with no slash fraction in its text is unchanged, byte for byte)
    if (place.kind === 'one') return stackSlashFracs(writeLine(id, ctx, key, place.digits));
    // a part and its comma never part; the list wraps under the frame's words in a narrow cell (.mq-framelist)
    const n = place.parts.length;
    if (place.ring) {
        return place.parts.map((_, i) => `<span class="mq-framepart" style="display:inline-flex;align-items:flex-end;gap:0.5mm;white-space:nowrap">${writeLine(`${id}-${i}`, ctx, key, place.digits[i])},</span>`).join('')
            + `<span class="mq-framepart" style="display:inline-flex;align-items:center;white-space:nowrap">${ringChoicesHtml(place.ring, id, ctx, key)}</span>`;
    }
    if (place.tail) {
        const k = n - 1;
        const terms = place.parts.slice(0, k).map((_, i) => `<span class="mq-framepart" style="display:inline-flex;align-items:flex-end;gap:0.5mm;white-space:nowrap">${writeLine(`${id}-${i}`, ctx, key, place.digits[i])}${i < k - 1 ? ',' : '.'}</span>`).join('');
        return terms + `<span class="mq-framepart" style="display:inline-flex;align-items:flex-end;gap:1mm;white-space:nowrap;margin-left:2mm;max-width:100%">${esc(place.tail.pre)} ${writeLine(`${id}-${k}`, ctx, key, place.digits[k])}${place.tail.post ? ` ${esc(place.tail.post)}` : ''}.</span>`;
    }
    const after = (i) => (place.words ? `<span style="margin-left:1mm">${esc(place.words[i])}${i < n - 1 ? '' : '.'}</span>` : (i < n - 1 ? ',' : '.'));
    return place.parts.map((_, i) => `<span class="mq-framepart" style="display:inline-flex;align-items:flex-end;gap:0.5mm;white-space:nowrap${place.words ? ';margin-right:1.5mm' : ''}">${writeLine(`${id}-${i}`, ctx, key, place.digits[i])}${after(i)}</span>`).join('');
}

/**
 * The misconception-based wrong answer of a question, through its provider (SCC 3.8):
 * `{value, display, misconception, slot, slots, explain}`. The value keeps the answer's shape
 * (a number, "8 R 5", ["14", "3"] -> "14, 3", "20, 20, 15, 5"); null when there is none or it
 * equals the answer.
 */
export function wrongOf(it) {
    const q = it.q || {};
    let w = null;
    try {
        const p = getProvider(q.categoryId || '', q.skillId || '');
        w = typeof p.wrongAnswer === 'function' ? p.wrongAnswer(q) : null;
    } catch (e) { w = null; }
    if (!w || w.value === undefined || w.value === null) return null;
    let v;
    if (Array.isArray(w.value)) {
        if (!w.value.length || w.value.some((x) => x === null || typeof x === 'object')) return null;
        v = w.value.map(String).join(', ');
    } else if (typeof w.value === 'object') return null;
    else v = String(w.value);
    const norm = (t) => String(t).replace(/\s+/g, '').toLowerCase();
    if (!v.trim() || norm(v) === norm(answerOf(it))) return null;
    // ONE error an item (lead ruling N9, 2026-11-13; ws-roles-unit FIX-MINIMAL): a several-part wrong answer that differs from the
    // right one in more than one part keeps its FIRST error only - the later parts follow the correct rule, so the pupil's fix is
    // one part, never a rewrite of every term after it. Its own slots no longer match, so they are dropped.
    const cParts = answerListOf(answerOf(it));
    const wParts = cParts ? answerListOf(v) : null;
    if (cParts && wParts && wParts.length === cParts.length) {
        const at = wParts.findIndex((x, i) => x !== cParts[i]);
        if (at >= 0 && wParts.some((x, i) => i > at && x !== cParts[i])) {
            const one = cParts.map((x, i) => (i === at ? wParts[i] : x)).join(', ');
            return Object.assign({}, w, { value: one, display: one, slots: undefined, oneError: true });
        }
    }
    return Object.assign({}, w, { value: v, display: w.display !== undefined ? String(w.display) : v });
}

/** The worked steps of a question, through its provider (SCC-P4); at most `max`. */
export function workedStepsOf(it, max = 6) {
    const q = it.q || {};
    try {
        const p = getProvider(q.categoryId || '', q.skillId || '');
        const st = typeof p.workedSteps === 'function' ? p.workedSteps(q) : [];
        return (Array.isArray(st) ? st : []).map((s) => ({ text: String(s.text || '').trim(), marks: s.marks || [] })).filter((s) => s.text).slice(0, max);
    } catch (e) { return []; }
}

/** The skill's strings (whatsNew, oralFrame, vocabulary) through its provider. */
export function stringsOf(it) {
    const q = it.q || {};
    try {
        const p = getProvider(q.categoryId || '', q.skillId || '');
        const raw = typeof p.strings === 'function' ? p.strings({ categoryId: q.categoryId, skillId: q.skillId, label: q.skillLabel, q }) : p.strings;
        return raw || {};
    } catch (e) { return {}; }
}

/**
 * PT 2.3, "the Steps on a page fit EVERY item on that page" (lf-placevalue round-cap r3, critic live1 r2 N3 / N6): the kind of
 * problem an item is, for a Model and Steps set over it - the Steps its provider writes for THIS item. Two items are one kind
 * when their Steps are the same. A skill whose Steps never change with the item is one kind throughout.
 */
export function stepsKindOf(it) {
    try { return JSON.stringify((stringsOf(it || {}) || {}).steps || null); } catch (e) { return ''; }
}

/**
 * The ONE place a role takes its Model's kind for its worked and guided items (opener, lesson We Do, guided): the pool
 * reordered, stably, so the items of one kind come first - `lead`'s kind when a lead (the Model) is given, else the kind the
 * pool deals most (ties: the kind dealt first). A pool of one kind is returned as it was.
 */
export function oneKindFirst(pool, lead = null) {
    if (!Array.isArray(pool) || pool.length < 2) return pool;
    const keys = pool.map(stepsKindOf);
    if (new Set(keys).size < 2) return pool;
    let top = lead ? stepsKindOf(lead) : keys[0];
    if (!lead) {
        const n = new Map();
        keys.forEach((k) => n.set(k, (n.get(k) || 0) + 1));
        for (const [k, c] of n) if (c > n.get(top)) top = k;
    }
    return [...pool.filter((_, i) => keys[i] === top), ...pool.filter((_, i) => keys[i] !== top)];
}

/** True when two items are the same kind of problem (stepsKindOf). */
export const sameKind = (a, b) => stepsKindOf(a) === stepsKindOf(b);

/** A deterministic 40-60% "wrong" pattern over n items (PT-ERR-1, PT-TOF-1). */
export function wrongPattern(n, seed, tag) {
    const r = rng(deriveSeed(seed === undefined ? 0 : seed, tag || 'wrong', n));
    const want = Math.max(1, Math.round(n / 2));
    const idx = shuffle(r, Array.from({ length: n }, (_, i) => i)).slice(0, want);
    return Array.from({ length: n }, (_, i) => idx.includes(i));
}

/* ========================================================== operation-aware strings */

const OPS = {
    '+': 'add', '-': 'subtract', '−': 'subtract', '×': 'multiply', 'x': 'multiply', '*': 'multiply', '÷': 'divide', '/': 'divide',
};

/** add | subtract | multiply | divide | '' - from the question's operator or its category. */
export function opOf(q = {}) {
    if (q.op && OPS[q.op]) return OPS[q.op];
    const pop = q.cell && q.cell.payload && q.cell.payload.op;
    if (pop && OPS[pop]) return OPS[pop];
    const c = String(q.categoryId || '');
    if (c === 'addition') return 'add';
    if (c === 'subtraction') return 'subtract';
    if (c === 'multiplication') return 'multiply';
    if (c === 'division') return 'divide';
    return '';
}

const GLYPH = { add: '+', subtract: '−', multiply: '×', divide: '÷' };
export const opGlyphOf = (op) => GLYPH[op] || '';

/** The operands of an operation question, as numbers ([] when it has none). */
export function operandsOf(q = {}) {
    const p = (q.cell && q.cell.payload) || {};
    const num = (v) => (v === undefined || v === null || v === '' ? NaN : Number(String(v).replace(/,/g, '')));
    const tries = [p.operands, [p.a, p.b], q.operands, [q.a, q.b], [q.num1, q.num2]];
    for (const raw of tries) {
        if (!Array.isArray(raw)) continue;
        const out = raw.map(num);
        if (out.length >= 2 && out.every(Number.isFinite)) return out;
    }
    // Last resort: the question's own text, "7 × 3 = ?" / "46 − 18".
    // A chain of one operator ("13 + 72 + 8 = ?", column addition of several addends) keeps
    // every operand.
    const plain = String(q.text || '').replace(/<[^>]*>/g, ' ');
    const chain = /(-?[\d,]+)((?:\s*([+\-−×x*÷/])\s*-?[\d,]+)+)/.exec(plain);
    if (chain) {
        const rest = [...chain[2].matchAll(/\s*([+\-−×x*÷/])\s*(-?[\d,]+)/g)];
        if (rest.every((r) => r[1] === rest[0][1])) return [num(chain[1]), ...rest.map((r) => num(r[2]))];
        return [num(chain[1]), num(rest[0][2])];
    }
    return [];
}

/**
 * The "a op b = " stem a frame may restate the problem with, ONLY when that equation is true of the answer: one number equal to
 * the operands combined by the operation (TOF-STEM, lf-ops critic-cbt-r2 E1: count_by_tables printed "3 x 12 = 12, 18, 24, 30,
 * 36"; a missing-part or 3-addend item printed "49 + 49 = 4"). '' when it is not, and the caller uses its plain stem.
 */
export function equationStemOf(q = {}, correct = '') {
    const ops = operandsOf(q);
    const op = opOf(q);
    const g = opGlyphOf(op);
    const s = String(correct === undefined || correct === null ? '' : correct).trim();
    if (ops.length < 2 || !g || !/^-?[\d,]+(\.\d+)?$/.test(s)) return '';
    const f = { add: (a, b) => a + b, subtract: (a, b) => a - b, multiply: (a, b) => a * b, divide: (a, b) => a / b }[op];
    const val = ops.reduce((a, b) => f(a, b));
    return Math.abs(val - Number(s.replace(/,/g, ''))) < 1e-9 ? `${ops.join(` ${g} `)} = ` : '';
}

const isWhole = (v) => /^-?\d+$/.test(String(v).replace(/,/g, '').trim());

/**
 * PEDAGOGY_STANDARD.md 10.5: the oral frame of the `Say:` band, by operation or category.
 * `fill` writes this problem's numbers into it (the Scripted Model closes with the frame filled).
 */
export function oralFrameOf(it, { fill = false } = {}) {
    const str = stringsOf(it);
    const q = it.q || {};
    // SCC 3.8: a real provider fills its own frame ("__ tens and __ ones is __." does not take
    // the operands in order, so the role never fills a provider's frame itself).
    if (fill && typeof str.sayFill === 'function') {
        try { const v = str.sayFill(q); if (v) return String(v); } catch (e) { /* fall through */ }
    }
    let frame = str.say || str.oralFrame || '';
    const own = !!frame;
    const op = opOf(q);
    const ops = operandsOf(q);
    const ans = answerOf(it);
    if (!frame) {
        if (op === 'add') frame = '__ plus __ equals __.';
        else if (op === 'subtract') frame = '__ minus __ equals __.';
        else if (op === 'multiply') frame = '__ times __ equals __.';
        else if (op === 'divide') frame = '__ divided by __ equals __.';
        else if (/^count/.test(String(q.skillId || '')) || q.categoryId === 'counting') frame = 'I count __.';
        else if (/:/.test(ans) && /time|clock/i.test(`${q.skillId} ${q.categoryId}`)) frame = 'The time is __.';
        else frame = 'The answer is __.';
    }
    if (!fill) return frame;
    // A provider's frame without sayFill keeps its blanks (it may not take the operands in
    // order); only the role's own operation frames are filled here.
    if (own) return frame;
    const vals = op && ops.length >= 2 ? [ops[0], ops[1], ans] : [ans];
    let k = 0;
    return frame.replace(/__/g, () => { const v = vals[k++]; return v === undefined ? '__' : String(v); });
}

/** A provider's steps as a list of short strings (an array, or one string of lines). */
function stepList(raw) {
    if (Array.isArray(raw)) return raw.map((s) => String(s && typeof s === 'object' ? s.text || '' : s || '').trim()).filter(Boolean);
    if (typeof raw !== 'string' || !raw.trim()) return [];
    return raw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
}

/**
 * The Steps band's steps (PT-OPN-3), from the SKILL only (SCC 3.8): the provider's
 * `strings.steps` (general steps right for this skill), else its own authored `workedSteps(q)`.
 * A skill with no provider steps gets [] - no Steps box - never generic operation steps, which
 * were wrong for half the skills (regrouping steps on a basic-facts sheet, "Write the sum" on a
 * missing-part item).
 */
export function generalSteps(it) {
    const own = stepList(stringsOf(it).steps);
    if (own.length) return own.slice(0, 6);
    return providerWorkedSteps(it, 6).map((s) => s.text);
}

/** The provider's authored `workedSteps(q)`; [] when the skill has none (the default adapter's are not used). */
export function providerWorkedSteps(it, max = 6) {
    const q = it.q || {};
    try {
        const p = getProvider(q.categoryId || '', q.skillId || '');
        if (!p || !Array.isArray(p.real) || !p.real.includes('workedSteps') || typeof p.workedSteps !== 'function') return [];
        const st = p.workedSteps(q);
        // (`short` / `draw`: a Scripted Model state's short step text and the grey marks the step draws, providers' drawStep)
        return (Array.isArray(st) ? st : []).map((s) => Object.assign({ text: String((s && s.text) || '').trim(), marks: (s && s.marks) || [] },
            s && s.short ? { short: String(s.short) } : {}, s && s.hint ? { hint: String(s.hint) } : {}, s && Array.isArray(s.draw) ? { draw: s.draw } : {})).filter((s) => s.text).slice(0, max);
    } catch (e) { return []; }
}

/**
 * The values of an instruction's placeholders (`{n}`) for a set of items, from the provider's
 * `strings.instructionVars(q)` (SCC-P17): "Circle groups of {n}." takes the first item's n.
 */
export function instructionVarsOf(items) {
    return varsOfItems(items);
}

/* ===================================================================== small drawings */

/** A check box with its label, on one line (section 6: box 5 / 6 / 7 mm). */
export function checkLine(id, text, ctx, key, { graded = true } = {}) {
    return `<span class="mq-checkline">${blank({ id, kind: 'check', shape: 'check', graded }, ctx, slotOnly(key, id))}<span>${esc(text)}</span></span>`;
}

/** A write line of `digits` width (B(n)). */
export function writeLine(id, ctx, key, digits = 3, { graded = true } = {}) {
    return blank({ id, kind: 'number', shape: 'line', digits, graded }, ctx, slotOnly(key, id));
}

/**
 * ONE judgement made of several marks: Correct / Fix it, True / False, "There are more" /
 * "I found them all". The pupil checks one box, so the group - not each box - is the scored
 * slot (`data-ws-slot` on the wrapper; the boxes inside are ungraded parts of it). On the key the
 * group carries its check mark, and the box that stays empty is the answer too (AK-2).
 */
export const judgeGroup = (id, inner, cls = '') =>
    `<div class="mq-judge-row ${cls}" data-ws-slot="${id}" data-ws-shape="open">${inner}</div>`;

/**
 * The key of ONE slot. `blank()` falls back to the key's `display` for a slot the key does not
 * list, which would print "6 answers shown" inside an empty check box; a role's own slots are
 * therefore always drawn from their own entry, or left empty.
 */
export function slotOnly(key, id) {
    if (!key || typeof key !== 'object') return key;
    const e = key.slots && key.slots[id];
    return { value: e ? e.value : '', display: e ? e.value : '', slots: { [id]: e || { value: '', graded: true } } };
}

/** The Steps list with outlined circle markers (BD-4). */
export const stepsHtml = (list, { cls = '' } = {}) =>
    `<ol class="ws-steps ${cls}">${list.map((s, i) => `<li><em>${i + 1}</em><span>${esc(s)}</span></li>`).join('')}</ol>`;

/** Slot-key helper: {slots: {id: {value}}} with an overall display. */
export function slotKey(slots, display = '') {
    const out = { value: display, display, slots: {} };
    for (const [id, v] of Object.entries(slots)) out.slots[id] = { value: v === undefined || v === null ? '' : String(v), graded: true };
    return out;
}

/* ======================================================================== the plan */

/**
 * Assemble a PagePlan from pages of parts. The engine stylesheet travels on page 1 of every
 * sheet (identical in both states), and pages 2+ carry the continuation marker (HD-20).
 */
export function assemble(role, input, frame, pages, extra = {}) {
    const ctx = ctxOf(input, extra.defaultLook);
    const withStyle = pages.map((pg, i) => {
        const sections = (pg.sections || []).slice();
        if (i === 0) sections.unshift({ kind: 'html', html: styleBlock() });
        if (i > 0 && !pg.header) sections.unshift({ kind: 'html', html: '<i class="mq-cont" hidden></i>' });
        return { header: pg.header || (i === 0 ? frame.header : frame.contHeader), sections, note: pg.note || '' };
    });
    const out = {
        role,
        ctx: { look: ctx.look, size: ctx.size, paper: ctx.paper, mode: 'print', scaffoldLevel: extra.scaffoldLevel !== undefined ? extra.scaffoldLevel : 1, photocopySafe: ctx.photocopySafe },
        cls: ctx.paper === 'letter' ? 'mq-paper-letter' : '',
        form: input.form || 'A',
        seed: input.seed,
        header: frame.header,
        contHeader: frame.contHeader,
        footer: frame.footer,
        pages: withStyle,
        meta: Object.assign({ role, pages: withStyle.length, title: frame.title, tab: frame.header.tab, notes: [] }, extra.meta || {}),
    };
    if (extra.nothingToAnswer) out.nothingToAnswer = true;
    return out;
}

/**
 * How a page writes this item's whole numbers in RUNNING TEXT - the True or False? sentence, "The answer is", the short key
 * (lf-ops-sizes critic r1 F14, NUM-FMT): a provider that declares `groupText` gets the comma of its own step text ("24,976"); any other
 * item keeps the text as it is. Never used for a digit track or an answer box.
 */
export function runningText(it) {
    const q = (it && it.q) || {};
    let on = false;
    try { on = getProvider(q.categoryId || '', q.skillId || '').groupText === true; } catch (e) { on = false; }
    return on ? (v) => String(v).replace(/(?<![\d.,])\d{4,}(?![\d,])/g, (d) => Number(d).toLocaleString('en-US')) : (v) => v;
}

/**
 * The item whose wrong answer a thinking role draws, with the role's choice of error (`wrongPick`, lf-ops-sizes critic r2 N4): a provider
 * that reads it shows that kind of error; every other provider ignores it.
 */
export const pickWrong = (it, k) => Object.assign({}, it, { q: Object.assign({}, it.q, { wrongPick: k }) });

/** Items of one pool, in order. */
export const poolItems = (input, id) => (input.items || []).filter((it) => (it.pool || 'main') === id);

export default {
    ctxOf, labelStyleOf, topicOf, frameOf, layoutHeader, bandMetrics, hMinAt, fitsAt, bestCols, planItem,
    gridPart, instructionPart, instructionKeyOf, instructionText, answerOf, wrongOf, workedStepsOf, stringsOf,
    wrongPattern, opOf, opGlyphOf, operandsOf, oralFrameOf, generalSteps, providerWorkedSteps, instructionVarsOf, checkLine, writeLine, stepsHtml,
    slotKey, assemble, poolItems, isWhole, JUDGE_LABELS, STRAND_BY_CATEGORY,
};
export { isWhole, JUDGE_LABELS, STRAND_BY_CATEGORY };

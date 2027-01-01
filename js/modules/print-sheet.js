// js/modules/print-sheet.js
// THE APP BRIDGE to the sheet engine: generate the items, measure the cells the kit cannot size
// on its own, hand everything to a page role, render the pupil sheet and its facsimile key.
//
//   buildSheet(req)            -> {pupilHtml, keyHtml, pageCount, keyPageCount, fits, items, plan}
//   sheetDocument(html, title) -> a standalone printable HTML document (A4, margins 0, Andika)
//
// WHY THIS LAYER EXISTS. The kit (`js/modules/sheet/`) is pure: it cannot call the generators,
// read `data.js` or touch the DOM. Three things need the app, and all three live here:
//   1. GENERATION through `generateQuestionFor` - seeded, the skill's own options honoured - never
//      bare `generateQuestion`. Duplicates are retried under a new seed.
//   2. MEASUREMENT (SKILL_CELL_CONTRACT.md SCC-A6). A skill that has no registered cell template
//      prints through the kit's `legacy` template, which wraps the app's existing per-item print
//      HTML; its height cannot be known statically, so every cell is rendered once off-screen at
//      each column count the layout may choose, in the real stylesheets, and its height and
//      whether it fits (no overflow, no clipping, no picture shrunk to fit - DN-10) go into the
//      layout. The layout itself stays measure-free (`sheet/layout.js`).
//   3. The skill METADATA the frame prints: label, level, strand, instruction key.
//
// Layer 6 (print-*): imports generate-question.js, data.js, print-generate.js and the kit.
// Importing print-generate.js also installs the kit's legacy adapters (it calls
// `installLegacyAdapters` at module load), which is what lets the `legacy` template reach the
// app's print branches.

import { generateQuestionFor as _generateQuestionFor, configuredItem } from './generate-question.js';
import { resetPageDeals, setDealPin, retryPlace, clickAllKey } from './page-deal.js';
import { rng as seededRng } from './sheet/rng.js';
import { chartOfQ, cwKey, cwExt, chartGivesAway, setChartSheet, setChartEdge, setChartPageGrid, setChartLesson, setChartPart, setChartAsked, setChartPiece, setChartPrior, chartSentences, setChartSentence } from './chart-giveaway.js';
import { solvePracticeFromPack } from './lessons/pack-solve.js';
import { repeatKeysOf as dlRepeatKeys, practiceUnits as dlPracticeUnits } from './sheet/lesson-rules.js';
// Print keeps a review item's asked-for pair (critic nl-r5 D1: live items carry their real category).
const generateQuestionFor = (req) => configuredItem(_generateQuestionFor(req), req && req.category);
import { levelSetLabel, factSetTitle, optionsFor, normalizeOptions, numberLineFits, divFactsMaxDividend, DIV_ARRAY_MAX, optsForRole, factTableTop } from './skill-options.js';
import { mergedSkillFor } from './skill-aliases.js';
import { mergedLine } from './refline-screen.js';
import { opsRoutedSkill } from './gen-operations.js';
import { getSkillGrade, getSkillPrintSize, SKILL_FULL_LABELS, cleanSkillLabel, SKILLS, isMixedMetaSkill, getMixedPoolSkills, DOMAINS } from './data.js';
import { SKILL_STANDARDS } from './standards.js';
import { REDESIGN_PASSED } from './redesign-passed.js';
import { kitCellSpec } from './print-generate.js';
import { applySheetTags, ebItemOf } from './sheet/index.js';
import { renderCell, cellAnswerKey, cellFootprint, resolveCtx, SIZES, INSTRUCTION_LIBRARY, getProvider, roleOptions, cellMinSize, sizeFloor, nlResolveLine, nlLineNumbers, nlStepName as stepName, refLineHTML, legacyReadFig, hasCell, getCell } from './sheet/index.js';
import { plan as independentPlan } from './sheet/roles/independent.js';
import { plan as morePracticePlan, letterSeed } from './sheet/roles/more-practice.js';
import { normKeyOptions, shortKeyRows, renderShortKey, tagKeyAnswers, answerText } from './sheet/roles/key-short.js';
import { composePractice, renderPlan, SHEET_ENGINE_CSS, skillWords, splitCellH, splitPairH, fineSplit, GRID_BORDERS_MM } from './sheet/roles/practice.js';
import { onePageRows, setOnePagePaper, ONE_PAGE_ITEMS } from './count-rows.js';
import { resolveSectionLayout, resolveBandedLayout, cellWidthMm, LIVE_W_MM, bodyHeightMm, instructionMm, autoFitsAt, itemInfo, itemCap, DENSE_MAX_COLS_AT, DENSE_MAX_COLS, groupByHeight, packByHeight, measuredH, NO_STRETCH_ROOM, crowdsLevels, stallsLevels } from './sheet/layout.js';
import { paginate } from './sheet/paginate.js';
import { ROLE_MODULES, ROLE_ALIASES } from './sheet/roles/index.js';
import { tagLine as lessonTagLine, CASE_TESTS as LESSON_CASE_TESTS } from './sheet/roles/lesson.js';
import { practiceSection, practiceStackShapes, practiceRequest, practiceBlocksOf, practiceBlockSections } from './sheet/lesson-pages/practice.js';
import { mixedRequest } from './sheet/lesson-pages/mixed.js';
import { lessonPart, lessonPartIds, buildPluggedParts, orderParts } from './sheet/lesson-pages/index.js';
import { guidedRowsOf } from './sheet/lesson-pages/we-do.js';
import { chartSizingOf } from './sheet/lesson-pages/chart.js';
import { PREREQ_CHECK_TITLE } from './sheet/roles/pre-skill-check.js';
import { normalizePartOpts, partOptsEmpty, lessonPartN, PRACTICE_GROW_CAP, practiceSplit } from './sheet/part-opts.js';
import { lessonFor, optionLesson, skillRef } from './lessons/prereqs.js';
import { lessonById, lessonData as libraryLessonData, practiceRef, defaultLessonForSkill, prereqCheckLive, lessonPreSkills } from './lessons/library.js';
import { detailedLessonFor, validateDescription, fillPlaceholders } from './lessons/detailed/index.js';
import { teacherBands, paginateTeacher, renderTeacherPage, measureShell, wordProblemPlan, exitSlipPlan, numberSensePlan, DETAILED_PUPIL_CSS, LIFT_MAX_CHARS, TEACHER_BODY_MM } from './sheet/roles/detailed-lesson.js';
import { TEACHER_CSS, RCDWS_CSS, teacherParts, numberWords, pageRepeats, factOf, stackRegroups, stackCarryTop } from './sheet/index.js';
const { tBand } = teacherParts;
import { planItem as composePlanItem, operandsOf as composeOperandsOf, opOf as composeOpOf, opGlyphOf as composeGlyphOf, oralFrameOf as composeOralFrameOf, answerOf as composeAnswerOf, instructionKeyOf as composeInstrKeyOf, instructionText as composeInstrText } from './sheet/roles/compose.js';
import {
    normaliseAnchors, ANCHOR_ROLES, anchorEligible, anchorItem, anchorHeightMm, sideFit, SIDE_COLS, side4Cols, SIDE4_BAND, SIDE_BAND_ONLY, easeScore, ineligibleNote,
    blockPlan, sideItems, pickDistinct,
} from './sheet/anchors.js';
import {
    allocateSupports, alternativesOf, TOUCH_IDS, normCoverage, normMix, TOUCH_MIN_PT,
    canDraw, supportNeeds, supportOpKey as opKey, fadeTo, fadeLevel,
} from './sheet/index.js';

/* ======================================================================== constants */

const PX_PER_MM = 96 / 25.4;
const PRACTICE_ROLES = new Set(['independent', 'more-practice']);
/** Every role buildSheet composes: the two practice roles plus the P7.2b role modules. */
export const SHEET_ROLES = Object.freeze(['independent', 'more-practice', ...Object.keys(ROLE_MODULES)]);
const ROLES = new Set(SHEET_ROLES);
const LETTERS = 'ABCDEFGHIJ';
const MAX_ITEMS = 160;            // ten More Practice pages of 16 one-symbol items
/**
 * The OWNER's per-skill page ceiling (design/STATUS.md 2, 2026-10-09), by print size: the most
 * problems one page of a single-skill section holds when the page decides the count. The page is
 * then filled by the problems' size (rows grow), never by adding more of them (critic r8 D8-2:
 * dot_array_mult dealt 16 arrays at S and 9 at L when short arrays left height).
 */
const PAGE_CAP = Object.freeze({
    'multiplication:dot_array_mult': { S: 8, M: 6, L: 6 },
    // (r11, critic r8 D8-3) number families: the owner's S 8-12 / M 8 / L 6, at the counts the page
    // already deals (+/-: 12 / 9 / 6, x/÷: 8 / 9 / 6); the rows now share the grid, so the M page no
    // longer ends over a 17 % strip (fill 0.83)
    'addition:number_families_add': { S: 12, M: 9, L: 6 },
    'multiplication:number_families_mult': { S: 8, M: 9, L: 6 },
    // (multiply-three card Q8: two short lines a cell, M 10 / L 8 in generous rows; `?mtForm=` names the host skill's option)
    'multiplication:mult_three_missing_factor': { S: 10, M: 10, L: 8 },
    'multiplication:multiply_three_numbers?mtForm=missing': { S: 10, M: 10, L: 8 },
    // (the two ways stand one under the other, clearly apart: two rows a page, card Q8)
    'multiplication:mult_three_two_ways': { S: 4, M: 4, L: 4 },
    'multiplication:multiply_three_numbers?mtForm=both': { S: 4, M: 4, L: 4 },
});
/**
 * A div_facts across fact printed over its answer line (equation.js acrossBelow reads the payload's `mix`: paper only,
 * the screen keeps the line beside) - critic r5 R5-2 / R5-6.
 */
function factUnder(g, extra = { under: true }) {
    const c = g && g.q && g.q.cell;
    if (!c || c.template !== 'equation' || !c.payload || !c.payload.fact) return g;
    return Object.assign({}, g, { q: Object.assign({}, g.q, { cell: Object.assign({}, c, { payload: Object.assign({}, c.payload, { mix: true }, extra) }) }) });
}
/**
 * div_facts' fade packet (owner 2026-11-08, critic r5 R5-6 / facts card F4): every stage prints the fact over its line (one
 * answer form) left-anchored at one x (`left`); the bare last stage puts the line at the cell foot (`under`) as the
 * supports-off page does.
 */
function factFade(g, sec, fw) {
    const sup = sec && sec.skills && sec.skills[0] && sec.skills[0].opts && sec.skills[0].opts.support;
    // (critic r7 R7-2: a bare stage whose facts start under the number tab - `underTab`, L - keeps the fact-to-line gap of
    // the packet's other pages: its line follows the fact, never pushed to the cell foot; its rows are 1.1 x the footprint)
    return factUnder(g, Object.assign({ left: true, fw }, (Array.isArray(sup) && sup.length) || (sec && sec.divBareUnderTab) ? {} : { under: true }));
}
/** The em width of a stage's widest fact sentence ("a ÷ b ="), so every fact block of the stage, and its line, is one width. */
function fadeFactEm(gen) {
    let w = 0;
    for (const g of gen) {
        const p = g && g.q && g.q.cell && g.q.cell.payload;
        if (p && p.fact) w = Math.max(w, 0.56 * (String(p.a).length + String(p.b).length) + 2 * 0.8 + 3 * 0.18);
    }
    return Math.round(w * 100) / 100 || null;
}
/**
 * div_facts critic r6 R6-2 (CL-8): on the grid pages the critic graded, a div_facts across fact keeps its answer line beside
 * it only when the line fits right of the number tab's keep-out (`keepout`, equation.js acrossBelow); else the line goes under.
 * Other roles keep their geometry (the shared guided / lesson pages are pinned).
 */
const KEEPOUT_ROLES = new Set(['independent', 'more-practice', 'test', 'review']);
function factKeepout(g) {
    const c = g && g.q && g.q.cell;
    if (!c || c.template !== 'equation' || !c.payload || !c.payload.fact || c.payload.notation || g.q.skillId !== 'div_facts') return g;
    return Object.assign({}, g, { q: Object.assign({}, g.q, { cell: Object.assign({}, c, { payload: Object.assign({}, c.payload, { keepout: true }) }) }) });
}
/**
 * Owner ruling 2026-11-09 (a), div_facts aids r8: at L a div_facts fact too wide for its column next to the number tab
 * ("1xx ÷ 1x =", 50 mm of ink beside the w2 tab inset of 9.7 mm and the 3 mm CL-8 pad, in a 61.5 mm column: the skip page
 * 2.35 mm from the rule, the fade packet's bare page in 2 x 5) starts UNDER the number tab - a taller row, 3 columns kept
 * (css/sheet-kit.css `data-ws-undertab`). Judged on the section's options (its widest fact: the largest ticked table and
 * its largest dividend), so every cell of the section - and every page of a fade packet - keeps one x. div_facts only, on
 * the sections that draw a support or fade one (the supports-off page keeps its own layout).
 */
function divUnderTabSection(sec, size) {
    if (size !== 'L') return false;
    const sk = sec && Array.isArray(sec.skills) && sec.skills.length === 1 ? sec.skills[0] : null;
    if (!sk || sk.categoryId !== 'division' || sk.skillId !== 'div_facts') return false;
    let o;
    try { o = normalizeOptions('division', 'div_facts', sk.opts || {}); } catch (e) { return false; }
    if (o.divForm !== 'standard') return false;
    if (!sec.divFade && divFactsPlainSection(sec)) return false;
    // (a sign box alone draws a 14 mm pane under the fact, so the fact's own glyphs keep the CL-8 pad beside the tab - EB-PAD
    // green - and the taller row would only cost the page a row: ws-print-lint --supports boxsign L H13 32 %)
    const sup = Array.isArray(o.support) ? o.support : [];
    if (!sec.divFade && sup.length && sup.every((v) => v === 'boxsign')) return false;
    const top = factTableTop(o.band);
    let t = o.constant;
    if (typeof t === 'number' || typeof t === 'string') t = [t];
    const ticked = (Array.isArray(t) && t.length ? t.map(Number) : Array.from({ length: top + 1 }, (_, i) => i)).filter((v) => v > 0 && v <= top);
    if (!ticked.length) return false;
    const b = Math.max(...ticked);
    return String(b * top).length + String(b).length >= 5;
}
function factUnderTab(g) {
    const c = g && g.q && g.q.cell;
    if (!c || c.template !== 'equation' || !c.payload || !c.payload.fact || c.payload.notation || g.q.skillId !== 'div_facts') return g;
    return Object.assign({}, g, { q: Object.assign({}, g.q, { cell: Object.assign({}, c, { payload: Object.assign({}, c.payload, { underTab: true }) }) }) });
}
/** Is this section div_facts alone, in its Standard (across) form, with no support drawn on any fact? */
function divFactsPlainSection(sec) {
    const sk = sec && Array.isArray(sec.skills) && sec.skills.length === 1 ? sec.skills[0] : null;
    if (!sk || sk.categoryId !== 'division' || sk.skillId !== 'div_facts') return false;
    let o;
    try { o = normalizeOptions('division', 'div_facts', sk.opts || {}); } catch (e) { return false; }
    if (o.divForm !== 'standard') return false;
    const sup = (Array.isArray(o.support) ? o.support : []).filter((v) => !(v === 'array' && divFactsMaxDividend(o) > DIV_ARRAY_MAX));
    return sup.length === 0;
}
/** The page ceiling of a section (Infinity when its skill has none). */
function pageCapOf(sec, size) {
    const sk = sec && Array.isArray(sec.skills) && sec.skills.length === 1 ? sec.skills[0] : null;
    const id = sk && `${sk.categoryId}:${sk.skillId}`;
    // (the three-number presets: the ceiling follows the form the page prints, not the preset's name - "both ways" set to one way kept
    // its one problem a row, ws-options-verify --render H13)
    const form3 = sk && sk.opts && sk.opts.mtForm && /^multiplication:(multiply_three_numbers|mult_three_(two_ways|missing_factor))$/.test(id) ? sk.opts.mtForm : null;
    const c = sk && (form3 ? PAGE_CAP[`multiplication:multiply_three_numbers?mtForm=${form3}`] : PAGE_CAP[id]);
    const v = c && Number(c[String(size || 'L').toUpperCase()]);
    return v > 0 ? v : Infinity;
}
const RETRIES = 40;               // duplicate retries per item before a duplicate is accepted (12 let a 20-fact pool repeat at 18, round 4 D-B)

/** The stylesheets a sheet document renders with, in the app's cascade order. */
const SHEET_STYLESHEETS = Object.freeze([
    'css/brand.css', 'css/variables.css', 'css/base.css', 'css/ui-components.css', 'css/word-problem-visuals.css',
    'css/print-worksheet.css', 'css/fonts/andika.css', 'css/sheet-kit.css',
]);

/* ================================================================ request normalising */

const clampInt = (v, lo, hi, d) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : d; };

/** 'mixed' | 'sections' | 'per-page' from a request's `arrangement` ('' when none was asked). */
export function normaliseArrangement(v) {
    const t = String(v === undefined || v === null ? '' : v).toLowerCase().replace(/[^a-z]/g, '');
    if (t === 'mixed' || t === 'shuffled' || t === 'mix') return 'mixed';
    if (t === 'sections' || t === 'section' || t === 'grouped') return 'sections';
    if (t === 'perpage' || t === 'single' || t === 'singleskill') return 'per-page';
    return '';
}

/**
 * A Mixed practice page's `fill` (owner ruling 2026-10-23, "fill the page or not"): true (the
 * default) fills a share the unique facts cannot fill with turnarounds, then repeats; false prints
 * unique facts only and lets the page end early.
 */
export function normaliseFill(v) {
    if (v === false || v === 0) return false;
    return !/^(off|false|no|0|unique)$/i.test(String(v === undefined || v === null ? '' : v).trim());
}

/** A Mixed practice page's `families`: 'allow' lets related facts share a page (8 x 10 / 80 / 10); else 'off'. */
export function normaliseFamilies(v) {
    return v === true || /^(allow|on|true|yes|1)$/i.test(String(v === undefined || v === null ? '' : v).trim()) ? 'allow' : 'off';
}

/** True when a list of skill refs prints the count_by_tables "All rows on one page" sheet, which buildSheet draws in the
 *  compact layout (COMPACT_LABEL) whatever size is asked: every size control shows that one label instead of M / L. */
export function printsCompactOnePage(skills) {
    return (skills || []).some((k) => {
        try { return !!k && !k.leftOut && k.skillId === 'count_by_tables' && !!normalizeOptions(k.categoryId, k.skillId, k.opts || {}).onePage; } catch (e) { return false; }
    });
}
function normaliseRequest(req = {}) {
    const asked = ROLE_ALIASES[req.role] || req.role;
    const role = ROLES.has(asked) ? asked : 'independent';
    const size = ['S', 'M', 'L'].includes(req.size) ? req.size : 'L';
    // PT-LOOK-1 / PAGE_TYPES appendix 4: 'auto' takes the role's own default look - I Can on the
    // lesson roles, Daily on the fact layouts and Mixed practice; the dialog may choose either.
    const mod = ROLE_MODULES[role];
    const look = req.look === 'daily' || req.look === 'ican' ? req.look : ((mod && mod.DEFAULT_LOOK) || 'ican');
    const paper = /letter/i.test(String(req.paper || '')) ? 'Letter' : 'A4';
    const seed = Number.isFinite(Number(req.seed)) && req.seed !== null && req.seed !== ''
        ? (Number(req.seed) >>> 0) : (Math.floor(Math.random() * 900000) + 100000);
    const sections = (Array.isArray(req.sections) ? req.sections : [])
        .map((s) => ({
            // (`twoAcross`, lf-ops-props D-MP-1 / D-MP-3: the page's size and look travel on each ref, so the dealer can keep an
            // array and its turn to a pair two of which stand across a row - turnFitsTwo)
            // (a support that follows the role - provider `roleOpts`: identify's place heads off on Review / Test / the
            // pre-skill check, lead ruling PEDAGOGY 4.1a 2026-11-13; every other skill's opts pass through unchanged)
            skills: (s && Array.isArray(s.skills) ? s.skills : []).filter((k) => k && k.categoryId && k.skillId)
                .map((k) => { const o = roleOptions(role, k.categoryId, k.skillId, k.opts); return Object.assign({}, k, o === k.opts ? {} : { opts: o }, { twoAcross: { size, look } }); }),
            count: s && s.count !== undefined && s.count !== null && s.count !== 'auto' ? clampInt(s.count, 1, MAX_ITEMS, null) : null,
            pages: s && s.pages ? clampInt(s.pages, 1, 10, 1) : null,
            columns: s && s.columns && s.columns !== 'auto' ? clampInt(s.columns, 1, 10, 'auto') : 'auto',
            instructionKey: s && s.instructionKey,
            // Cells sized to their content (layout.js dense packing); `dense: false` keeps the
            // plain 12.1 grid.
            // (An object {S, M, L} is the section's own dense ceiling: a lesson practice page asks
            // for whole rows of three within 12.1's 16, lessons r1.)
            dense: s && s.dense && typeof s.dense === 'object' ? Object.assign({}, s.dense) : req.dense !== false && !(s && s.dense === false),
            // A grid height the caller caps (the lesson's practice page); the page's body otherwise.
            gridH: s && Number(s.gridH) > 0 ? Number(s.gridH) : undefined,
            // (a caller's own page ceiling - a detailed lesson's Practice sheet holds its shape's count, R2; a skill's
            // owner PAGE_CAP below still wins)
            pageCap: s && Number(s.pageCap) > 0 ? Number(s.pageCap) : undefined,
            capH: !!(s && Number(s.gridH) > 0),
            // A lesson practice page (lessons r1): the rows share the whole grid (no FILL_CAP row
            // gaps) - the caller has chosen a count whose cells stay under H13's band.
            noCap: !!(s && s.noCap),
            // (`fillClamped`, a lesson's Practice page: a column clamp alone still fills the page - layout.js PAGE FILL, LESSON-FILL)
            ...(s && s.fillClamped ? { fillClamped: true } : {}),
            // (`capFillCont`, lesson 3a P1d - E12: a page-capped sheet over two pages fills its continuation page to the FIRST
            // page's grid height too, so every cell keeps one height; absent: unchanged)
            capFillCont: !!(s && s.capFillCont),
            // A single-skill page held short by its own pool, laid in fewer, longer columns
            // (buildSheet): two columns may take any row count, not only CL-2's 2/3/4/5/8.
            freeRows: !!(s && s.freeRows),
            // fact rows (facts-print-fix r3): the digit tracks the section's skills can REACH and its + − × answers' digits,
            // from the caller's probe - one column count and digit size on every page and set of the print
            tracks: s && Number(s.tracks) > 0 ? clampInt(s.tracks, 1, 7, 0) : 0,
            ansTracks: s && Number(s.ansTracks) > 0 ? clampInt(s.ansTracks, 1, 7, 0) : 0,
            // ... and whether the section's skills mix ÷ (the sign's own form) with + − × (MIXED-ALL-OPS, owner 2026-11-14): every
            // page of it is laid as the mixed page, a page that dealt ÷ facts only too
            ...(s && s.signMix ? { signMix: true } : {}),
            // ... and the section's one row stretch for the whole print (PG-11: at most 1.3, owner 2026-11-05)
            stretch: s && Number(s.stretch) >= 1 ? Math.min(1.3, Number(s.stretch)) : 0,
            // ... and the largest digit size a section may take (facts-print-fix r4: sections sharing a page take one size)
            maxPt: s && Number(s.maxPt) > 0 ? Number(s.maxPt) : 0,
            // ... and whether the Size caps the digits too (the simple print, facts-print-fix r5 D-R5-6)
            sizeCap: !!(s && s.sizeCap),
            // (`blockShare`, a lesson's `practiceBlocks`: the section's weight when several sections share one page under a
            // step strip - the strip's body is split by these weights; absent everywhere else)
            ...(s && Number(s.blockShare) > 0 ? { blockShare: Number(s.blockShare) } : {}),
        }))
        .filter((s) => s.skills.length);
    // Lead ruling 2026-11-13 (chartwindow card §7a, role-scoped hidden): an option value the ROLE hides (`hiddenOnRoles`,
    // grid whole / rows on Lesson, Guided, Test) falls back to the option's default, so the role never deals or draws it.
    for (const sec of sections) {
        sec.skills = sec.skills.map((k) => {
            let o;
            try { o = optsForRole(k.categoryId, k.skillId, k.opts || {}, role); } catch (e) { o = k.opts; }
            return o === k.opts || (o && k.opts === undefined && !Object.keys(o).length) ? k : { ...k, opts: o };
        });
    }
    // (critic r8 D8-2) a skill held to the owner's page ceiling (PAGE_CAP) fills its page by the
    // problems' size: its rows share the whole grid instead of leaving a strip under capped rows.
    // The ceiling is the section's own dense ceiling too, so the grid is laid for that count.
    for (const sec of sections) {
        if (!Number.isFinite(pageCapOf(sec, size))) continue;
        sec.noCap = true;
        sec.pageCap = pageCapOf(sec, size);
        if (sec.dense) sec.dense = { S: pageCapOf(sec, 'S'), M: pageCapOf(sec, 'M'), L: pageCapOf(sec, 'L') };
    }
    // div_facts critic r5 R5-2 (facts card F1 / RUBRIC H13, ink-measured): a section of BARE div_facts facts (no support
    // drawn: none ticked, or the array past 50) prints each fact over its answer line (the Test's form, DN-22), so the
    // one-line fact no longer sits in a row of 22-28 mm with half of it empty (54 % at S). div_facts only: the passed
    // add / sub / mult fact pages keep their layout.
    // (a sheet with worked examples keeps its own layout: the anchors' blocks size its rows, ws-sibling-compare ex-group L)
    if ((role === 'independent' || role === 'review' || role === 'more-practice') && (!req.anchors || req.anchors === 'off')) {
        // (the rows then take what the page holds of the two-line cell, up to DN-1's 30 / 24 / 20: at L 15 in 42 mm rows
        // left 34 % under the line, 18 in 37 mm rows leave 25 %)
        for (const sec of sections) {
            if (!divFactsPlainSection(sec)) continue;
            sec.divUnder = true;
            // (ws-empty-band EB-FOOT / EB-BAND, lf-checks L25: the rows are the facts' measured height and 1.1 x room, never
            // stretched to the grid, so the drawn cell is the footprint and no band of 30 % is left under the line)
            // (Auto columns only: a teacher's column count keeps its page fill - ws-sibling-compare more-cols2 PAGEFILL)
            // (and on the engine's own re-lay of a pool-capped page, `freeRows` + a column count: div_facts {constant: [3]} at L)
            if (!sec.columns || sec.columns === 'auto' || sec.freeRows) sec.noStretch = 1.1;
            if (sec.dense === true && sec.columns === 'auto') sec.dense = { S: 36, M: 24, L: 20 };
        }
    }
    // Owner 2026-10-02: a count-by section with "All 12 tables on one page" is exactly twelve rows on ONE
    // page in one column, drawn at the compact S token (COMPACT_LABEL; lead ruling 2026-11-13: at M, Letter holds 11 rows).
    let onePage = false;
    for (const sec of sections) {
        let rowCount = ONE_PAGE_ITEMS;
        const on = sec.skills.some((k) => {
            try {
                if (k.skillId !== 'count_by_tables') return false;
                const o = normalizeOptions(k.categoryId, k.skillId, k.opts || {});
                // wave 1 C2: with rows chosen the sheet prints THOSE rows once each, in order, as many as the paper holds, else x 1 to x 12
                if (o.onePage && o.rows && o.rows.length) rowCount = onePageRows(o.rows).length;
                return !!o.onePage;
            } catch (e) { return false; }
        });
        if (on) {
            sec.count = rowCount; sec.pages = 1; sec.columns = 1; onePage = true;
        }
    }
    // IMPROVEMENT_PLAN 3.3 (Q-M1, owner 2026-10-23): how a sheet of several skills is arranged -
    // 'mixed' (Mixed practice: the skills interleaved on the page), 'sections' (one section per
    // skill, the engine's GROUPED) or 'per-page' (Single skill with several skills: each skill on
    // its own pages). The default is 'mixed' on a Mixed practice page of 2+ skills, EXCEPT practice
    // printed from a lesson (`leadHalf`, the lesson packet's and the detailed lesson's Mixed page:
    // the lesson's skills are new), which stays 'sections'; every other page keeps 'sections'
    // (Independent and More practice already print a section per skill). In M1 only the Mixed
    // practice role reads it; a Mixed practice page asked for examples (anchors 'sections' /
    // 'side') prints in sections until the examples modes for mixed pages come (M4), and 'on'
    // means none there (anchors.js).
    const skillKeys = new Set(sections.flatMap((sec) => sec.skills.map((k) => `${k.categoryId}:${k.skillId}`)));
    const arrAsked = normaliseArrangement(req.arrangement);
    let arrangement = arrAsked || (role === 'mixed-practice' && skillKeys.size >= 2 && !req.leadHalf ? 'mixed' : 'sections');
    const anchors = ANCHOR_ROLES.includes(role) ? normaliseAnchors(req.anchors, { role, arrangement }) : 'off';
    const arrangementNotes = [];
    if (arrangement === 'mixed' && role === 'mixed-practice' && anchors !== 'off') {
        arrangement = 'sections';
        arrangementNotes.push('Mixed practice with examples prints in sections for now.');
    }
    return {
        role, size: onePage ? 'S' : size, look, paper, seed, sections, arrangement, arrangementNotes,
        // Mixed practice (owner ruling 2026-10-23): fill the page (default) or stop when the
        // unique facts run out; related facts only when allowed (off by default).
        fill: normaliseFill(req.fill), families: normaliseFamilies(req.families),
        form: req.role === 'test-b' || String(req.form || 'A').toUpperCase() === 'B' ? 'B' : 'A',
        key: req.key !== false,
        header: Object.assign({}, req.header || {}),
        labels: req.labels,
        lesson: req.lesson || (req.header && req.header.lesson),
        letters: Array.isArray(req.letters) ? req.letters.map((l) => String(l).toUpperCase()).filter((l) => LETTERS.includes(l)) : null,
        photocopySafe: !!req.photocopySafe,
        // S6: step-by-step anchor problems - 'off' | 'side' | 'sections' (only the practice roles
        // and Mixed practice take them; 'on' means the role's default, sections).
        anchors,
        // S2: how the supports each skill carries are spread over the sheet. null = each skill's
        // own `cover` / `mix` option (the default: every problem, clashing supports by section).
        coverage: req.coverage ? normCoverage(req.coverage) : null,
        mix: req.mix ? normMix(req.mix) : null,
        testHints: req.testHints === true,
        // The lesson packet (role 'lesson'): Independent pages after the teaching sheet, and the
        // optional Mixed practice page.
        practicePages: req.practicePages !== undefined && req.practicePages !== null ? clampInt(req.practicePages, 0, 10, 1) : 1,
        mixed: !!req.mixed,
        // The look the request asked for ('auto' when none): a lesson's Mixed practice page keeps
        // the lesson's I Can look unless the teacher chose Daily.
        lookAsked: req.look === 'daily' || req.look === 'ican' ? req.look : 'auto',
        // A practice page's step reminder (the lesson's anchor chart in one strip): {html, hMm}.
        stepStrip: req.stepStrip && req.stepStrip.html && Number(req.stepStrip.hMm) > 0 ? { html: String(req.stepStrip.html), hMm: Number(req.stepStrip.hMm) } : null,
        // The strand tab's last line, when a packet names its part ("Practice 1", lessons r1).
        tabId: typeof req.tabId === 'string' && req.tabId.trim() ? req.tabId.trim().slice(0, 16) : '',
        // Mixed practice's unit lattice, when a packet fixes it (lessons r1).
        latticeN: [4, 6, 8, 10].includes(Number(req.latticeN)) ? Number(req.latticeN) : 0,
        // A lesson's Mixed page (lessons r3): its first skill holds at least half the placed items.
        leadHalf: !!req.leadHalf,
        // (live-pm r2: a library lesson's Mixed page - band-safe fill, no lone continuation shelf; mixed-practice.js)
        ...(req.lessonFit === true ? { lessonFit: true } : {}),
        // (the detailed lesson maker, lesson 2 r4: `leadHalf` may drop a partner's only shelf or narrow it)
        leadDrop: !!req.leadDrop,
        // (LESSON-MIXED, lead ruling A11: a chart lesson's lead counts the items it could deal)
        ...(req.leadDealt ? { leadDealt: true } : {}),
        // The detailed lesson maker: no Steps strip on the lesson's Mixed page (critic D18).
        mixedStrip: req.mixedStrip === false ? false : undefined,
        // The detailed lesson maker (lessons/detailed/*): a lesson's chart / sheet data in the
        // prereqs.js LESSONS shape, used INSTEAD of lessonFor() when given (null otherwise, so
        // every standard lesson renders exactly as before).
        lessonData: req.lessonData && typeof req.lessonData === 'object' ? req.lessonData : null,
        // A lesson packet by LESSON id (lessons/library.js, plan phase 0.4): the lesson's own practice skill
        // and options (buildSheet sets the section), its library record. '' = by skill (its default lesson).
        lessonId: req.role === 'lesson' && req.lessonId ? String(req.lessonId) : '',
        // LESSON-OPENER-SAME (lf-engine 2026-11-19): which lesson of a run this packet is (the WRM screen sends the step number,
        // wrm-links.js wrmLessonVariant). The worked example of a times-table lesson moves with it (chart.js pickExample), so two
        // consecutive steps on one skill never open on the same model. Absent (null): the packet exactly as before.
        lessonVariant: req.role === 'lesson' && req.lessonVariant !== undefined && req.lessonVariant !== null && req.lessonVariant !== '' && Number.isFinite(Number(req.lessonVariant)) ? Math.abs(Math.floor(Number(req.lessonVariant))) : null,
        // The lesson's PARTS to print (LR-18, plan §8e): a subset of LESSON_PARTS, null = the packet as
        // practicePages / mixed describe it. And each part's own seed (`lessonSeeds`, lessonPartSeed): a part
        // refreshed with new numbers changes alone.
        parts: req.role === 'lesson' && Array.isArray(req.parts) ? lessonPartIds().filter((x) => req.parts.includes(x)) : null,
        lessonSeeds: req.role === 'lesson' && req.lessonSeeds && typeof req.lessonSeeds === 'object'
            ? Object.fromEntries(lessonPartIds().filter((x) => req.lessonSeeds[x] !== undefined && req.lessonSeeds[x] !== null && req.lessonSeeds[x] !== '' && Number.isFinite(Number(req.lessonSeeds[x]))).map((x) => [x, Number(req.lessonSeeds[x]) >>> 0]))
            : null,
        // lf-partopts (design/partopts/DESIGN.md): the teacher's per-part counts, only the values that differ from the
        // standard packet (sheet/part-opts.js normalizePartOpts); null = the packet exactly as before.
        partOpts: req.role === 'lesson' && req.partOpts && typeof req.partOpts === 'object' && !partOptsEmpty(req.partOpts) ? normalizePartOpts(req.partOpts, null) : null,
        perQuestion: Array.isArray(req.perQuestion) ? req.perQuestion.map(Number) : Number(req.perQuestion) >= 1 ? Math.floor(Number(req.perQuestion)) : undefined,
        // A Prerequisite Check's routes (pre-skill-check.js, plan §8b, lessons-phase0 D1): per question
        // {lesson, title, checks?} - its "If missed" teacher tag and the key's routing table. Absent otherwise.
        routes: Array.isArray(req.routes) && req.routes.length ? req.routes.map((r) => (r && typeof r === 'object' ? { lesson: String(r.lesson || ''), title: String(r.title || ''), checks: r.checks ? String(r.checks) : undefined } : null)) : undefined,
        // The detailed lesson: the Mixed page's partners and the Practice last-row rule (absent otherwise).
        mixedSkills: Array.isArray(req.mixedSkills) && req.mixedSkills.length ? req.mixedSkills : null,
        mixedLattice: [4, 6, 8, 10].includes(Number(req.mixedLattice)) ? Number(req.mixedLattice) : 0,
        // (`mixed.leadDrop` on a description - lesson 2 r4: the lesson skill reaches half the Mixed page by
        // dropping or narrowing a partner's only shelf; absent elsewhere)
        mixedLeadDrop: !!req.mixedLeadDrop,
        growLast: !!req.growLast,
        practiceSheets: Array.isArray(req.practiceSheets) && req.practiceSheets.length ? req.practiceSheets : null,
        tagLine: typeof req.tagLine === 'string' && req.tagLine ? req.tagLine : '',
        packTab: Array.isArray(req.packTab) ? req.packTab.map(String) : null,
        edgeLast: req.edgeLast && Number(req.edgeLast.per) > 0 ? { per: Number(req.edgeLast.per), cols: Number(req.edgeLast.cols) || 1 } : null,
        // fact rows (facts-print-fix r3 D1): each request section its own section on ONE page (÷ after + − ×)
        factSections: role === 'fact-rows' && req.factSections === true && sections.length > 1,
    };
}

/* ======================================================================= generation */

/**
 * A question's identity for de-duplication: what the pupil would see as "the same problem".
 * Exported, and stamped on every host item as `sig` (round 9): the kit's More Practice role reads
 * `it.sig` rather than keeping a copy of this rule (the kit may not import the app, SCC-01).
 */
export function signature(q) {
    // a generator's own duplicate key (`q.dupKey`: the same numbers in another order are the same item, critic r1 F9)
    if (q && typeof q.dupKey === 'string' && q.dupKey) return `dup:${q.dupKey}`;
    // A template that knows when two items are the same problem in another order (a number
    // family: 4, 5, 20 = 5, 4, 20; critic r5 D5-1) supplies an order-free `dedupeKey`.
    try {
        const spec = (q.cell && q.cell.template && q.cell.template !== 'legacy') ? q.cell : numberFamilySpec(q);
        const t = spec && spec.template ? getCell(spec.template) : null;
        const dk = t && typeof t.dedupeKey === 'function' ? t.dedupeKey(spec.payload || {}) : '';
        if (dk) return `dk|${dk}`;
    } catch (e) { /* fall through to the drawn identity */ }
    const payload = q.cell && q.cell.payload ? JSON.stringify(q.cell.payload) : '';
    // (a "click ALL" item's answer is the ids of its places: the same choices in another order are the same item)
    const ans = clickAllKey(q) || (typeof q.ans === 'object' ? JSON.stringify(q.ans) : String(q.ans));
    return `${String(q.text || '').replace(/\s+/g, ' ').trim()}|${ans}|${payload}`;
}

/**
 * The skills of a section, dealt into `count` slots by weight (largest remainder), grouped in
 * the order the teacher listed them (DN-34: one type per run, never silently mixed).
 */
function dealSkills(skills, count) {
    const w = skills.map((s) => Math.max(0, Number(s.weight || s.percent) || 0));
    const total = w.reduce((a, b) => a + b, 0);
    const shares = total > 0 ? w.map((x) => (x / total) * count) : skills.map(() => count / skills.length);
    const base = shares.map(Math.floor);
    let left = count - base.reduce((a, b) => a + b, 0);
    const order = shares.map((s, i) => [s - Math.floor(s), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    for (const [, i] of order) { if (left <= 0) break; base[i]++; left--; }
    const out = [];
    skills.forEach((s, i) => { for (let k = 0; k < base[i]; k++) out.push(s); });
    return out;
}

/**
 * Generate `count` items for one run. Item i is generated under `baseSeed + i` (the same seed
 * reprints the same page); a duplicate retries under `baseSeed + i + 7919 * k`. `itemIndex`
 * counts only the items of that skill that were KEPT (generateQuestionFor's contract).
 */
/**
 * What one skill's share of a Mixed practice page must not repeat (critic M1 r1 D3): the answer,
 * and for + and x the fact turned round (3 + 7 after 7 + 3). Keys, never shown.
 */
function repeatKeys(q) {
    if (!q) return [];
    const keys = [`ans:${typeof q.ans === 'object' ? JSON.stringify(q.ans) : String(q.ans)}`];
    const p = (q.cell && q.cell.payload) || {};
    const op = opKeyOf(p.op || q.op);
    const ops = refOperands(q);
    if ((op === '+' || op === '*') && ops.length === 2) keys.push(`turn:${op}:${ops.slice().sort((a, b) => a - b).join(',')}`);
    // critic M1 r2: the related facts of - and / (13 - 6 / 13 - 7, 12 / 3 / 12 / 4) in one share
    const fam = familyKey(q);
    if (fam && (op === '-' || op === '/')) keys.push(`rel:${fam}`);
    return keys;
}

/**
 * What a Mixed practice PAGE may never print twice (critic M1 r3 D1): the same fact, and for + and
 * x the same fact turned round (3 + 7 after 7 + 3). Kept page-wide, never relaxed.
 */
function exactKeys(q) {
    if (!q) return [];
    const p = (q.cell && q.cell.payload) || {};
    const op = opKeyOf(p.op || q.op);
    const ops = refOperands(q);
    if (ops.length !== 2 || !op) return [`text:${String(q.text || '')}`];
    const keys = [`ex:${op}:${ops.join(',')}`];
    if (op === '+' || op === '*') keys.push(`turn:${op}:${ops.slice().sort((a, b) => a - b).join(',')}`);
    return keys;
}

const opKeyOf = (o) => ({ '+': '+', '-': '-', '\u2212': '-', '*': '*', 'x': '*', '\u00d7': '*', '/': '/', '\u00f7': '/' }[String(o || '')] || String(o || ''));

/**
 * The fact family of a two-number + - x / item, the same for every fact of the family
 * (8 x 10, 10 x 8, 80 / 10, 80 / 8 -> "x:8,10"; 6 + 7, 13 - 6, 13 - 7 -> "+:13:6,7"), or '' when
 * the item is not such a fact. A Mixed practice page holds each family once (critic M1 r2).
 */
function familyKey(q) {
    const p = (q && q.cell && q.cell.payload) || {};
    const op = opKeyOf(p.op || (q && q.op));
    const [a, b] = refOperands(q);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return '';
    const pair = (x, y) => [x, y].sort((m, n) => m - n).join(',');
    if (op === '+') return `+:${a + b}:${pair(a, b)}`;
    if (op === '-') return `+:${a}:${pair(b, a - b)}`;
    if (op === '*') return `x:${pair(a, b)}`;
    if (op === '/' && b !== 0 && a % b === 0) return `x:${pair(b, a / b)}`;
    return '';
}

/** The numeric operands of a generated item (its cell payload's, else its own a / b). */
function refOperands(q) {
    const p = (q && q.cell && q.cell.payload) || {};
    // (an array and its turn, lesson 3a: its rows and its row length)
    if (q && q.cell && q.cell.template === 'arrays-turn') return [Number(p.rows), Number(p.cols)].filter(Number.isFinite);
    const raw = Array.isArray(p.operands) ? p.operands : p.a !== undefined ? [p.a, p.b] : [q.a, q.b];
    return raw.filter((v) => v !== undefined && v !== null && v !== '').map((v) => Number(String(v).replace(/,/g, ''))).filter(Number.isFinite);
}

/**
 * A lesson skill ref's floors (lessons r2-r3), each a promise the packet makes:
 *   minOperand     every operand at least this (no + 0 in "add 1-3"; 2-place partner addition)
 *   minTop         the first operand at least this (no 11 - 6 in 2-place regrouping)
 *   maxTop         the first operand at most this (no 100 - 47 in a 2-place lesson)
 *   maxBottom      the second operand at most this (a one-place take-away example)
 *   zeroOnes       the first operand ends in 0 (a 0 in the ones)
 *   distinctFirst  no two items share a first operand (36 - 29, 36 - 18)
 *   distinctAnswer no two items share an answer (21 - 4, 22 - 5)
 *   noTurnaround   no two items are the same numbers turned round (1 + 9, 9 + 1)
 *   maxSmall       at most this many items with a one-place second operand
 *   avoidTexts     never an item another page of the packet printed
 */
function refAccepts(sk, cand, key, seen, kept, pg = '', row = '', words = true) {
    const ops = refOperands(cand);
    if (sk.minOperand !== undefined && ops.some((v) => v < Number(sk.minOperand))) return false;
    if (sk.minTop !== undefined && !(ops[0] >= Number(sk.minTop))) return false;
    if (sk.maxTop !== undefined && !(ops[0] <= Number(sk.maxTop))) return false;
    if (sk.maxBottom !== undefined && !(ops[1] <= Number(sk.maxBottom))) return false;
    if (sk.zeroOnes && !(ops[0] % 10 === 0)) return false;
    // `minN`: a rounding item's number at least this (the 90s -> 100 example).
    if (sk.minN !== undefined && !(Number(cand.cell && cand.cell.payload && cand.cell.payload.n) >= Number(sk.minN))) return false;
    if (sk.distinctFirst && seen.has(`first:${key}:${ops[0]}`)) return false;
    if (sk.distinctAnswer && seen.has(`ans:${key}:${refAnswer(cand)}`)) return false;
    // (`avoidKeys` refs - the detailed lesson maker: no two answers alike on the page across its skills, LR-6)
    if (sk.avoidKeys && seen.has(`ansAll${pg}:${dlAns(cand).replace(/[^0-9a-z<>=]/gi, '')}`)) return false;
    // (LR-6 near twins, critic r3 N1: no two one-number items of a skill on a page within 2 - 405 and 406)
    if (sk.avoidKeys && nearKeyOf(cand) !== null) { const v = nearKeyOf(cand); for (let dv = -2; dv <= 2; dv++) if (dv && seen.has(`near:${key}:${v + dv}`)) return false; }
    // (LR-6 for + and − items and stories - lesson 2 r4, critic r2 D2: E24b now reads them too)
    // (`words`: true = every LR-6 rule; false = the story words and turn-around preference dropped; 'none' = LR-6
    // dropped, LR-5 and the answers still held - the tiers an `lr6` ref falls through before its soft floors go)
    if (sk.lr6 && words !== 'none' && !lr6Ok(cand, key, seen, pg, row, words === true || words === 'names' ? words : false)) return false;
    if (sk.noTurnaround && ops.length >= 2 && seen.has(`pair:${key}:${ops.slice().sort((x, y) => x - y).join(',')}`)) return false;
    if (sk.maxSmall !== undefined && ops.length >= 2 && ops[1] < 10 && (kept.get(`small:${key}`) || 0) >= Number(sk.maxSmall)) return false;
    // (`factorCap` n, lesson 3a: no factor on more than n items of a page - a facts page that leans on 7s)
    if (sk.factorCap !== undefined && [...new Set(ops)].some((f) => (kept.get(`fac:${key}:${f}`) || 0) >= Number(sk.factorCap))) return false;
    if (Array.isArray(sk.avoidTexts) && sk.avoidTexts.includes(refText(cand))) return false;
    // (lesson 7 D2: a `repeatKey` ref holds a family and a story frame once in the pack - this page and every page before it)
    if (sk.repeatKey && dlRepeatKeys(cand).some((k) => seen.has(k) || (Array.isArray(sk.avoidKeys) && sk.avoidKeys.includes(k)))) return false;
    // (`nearLook`, R8 lf-checks LP-NUMBERS - lesson 6: no two numbers of 4+ digits on a page with the same length and first
    // two digits unless one is a digit turn of the other - 92,163 and 92,715 look alike to a pupil; absent on every other ref)
    if (sk.nearLook) {
        const mine = nearLookKeys(cand);
        if (mine.some((a, i) => mine.some((b, j) => j > i && a.head === b.head && a.digits !== b.digits))) return false;
        if (mine.some((a) => [...seen].some((x) => typeof x === 'string' && x.startsWith(`nl:${a.head}:`) && x !== `nl:${a.head}:${a.digits}`))) return false;
    }
    // The detailed lesson maker (LR-5, V22 §9.5): `avoidKeys` - never an item (its fact key) another
    // page of the pack dealt; `minNum` / `maxNum` - the item's number (or answer) in range; `edge`
    // with `edgeTest` - only the lesson's edge cases (roles/lesson.js CASE_TESTS). Absent on every
    // other request.
    // (`gridApart`, lesson 4: a window ref keeps its keys on every place, so no window near-twins another on its page)
    if (sk.avoidKeys || sk.minNum !== undefined || sk.maxNum !== undefined || sk.edge || sk.boardOnly || sk.gridApart) {
        const k = factKeyOf(cand);
        if (k === null) return false;
        if (sk.avoidKeys && sk.avoidKeys.includes(k)) return false;
        // (`spreadMax` with `q.spreadKey`, lesson 6 r2: no more than n items of the pack share a spread key - one digit -
        // counted over the pack's keys and this page's; absent on every other ref)
        if (sk.spreadMax && typeof cand.spreadKey === 'string' && [...(sk.avoidKeys || []), ...[...seen].map((x) => String(x).replace(/^key:/, ''))]
            .filter((x) => String(x).startsWith(`${cand.spreadKey}:`)).length >= Number(sk.spreadMax)) return false;
        // (and at most one a page while the page can be dealt - lead ruling, lesson 6 r2 n11; `seen` is this page's)
        if (sk.spreadMax && sk.lr6 && typeof cand.spreadKey === 'string' && [...seen].some((x) => String(x).replace(/^key:/, '').startsWith(`${cand.spreadKey}:`))) return false;
        // (a function table: no shared (In, Out) pair, no rule on a third table - across the pack and on this page; lesson 5 r3)
        if (ftParts(k) && ftClash(k, (sk.avoidKeys || []).concat([...seen].filter((x) => /^key:ft/.test(x))))) return false;
        // (a + fact's identity across the pack is its unordered pair - 7 + 5 and 5 + 7 are one fact: lead ruling and
        // E24, 2026-10-17. Only + keys turn, so every other pack deals as before.)
        if (sk.avoidKeys && plusTurn(k) && (sk.avoidKeys.includes(plusTurn(k)) || seen.has(`key:${plusTurn(k)}`))) return false;
        // (`allTest`, the detailed lesson maker - lesson 3a: a case test EVERY place of the ref passes)
        if (sk.allTest && LESSON_CASE_TESTS[sk.allTest] && !LESSON_CASE_TESTS[sk.allTest]({ q: cand })) return false;
        // (an array's turned pair, lesson 3a: 4 x 3 after 3 x 4 draws the same two arrays - never on another page either)
        if (sk.avoidKeys && turnedKeyOf(cand) !== null && sk.avoidKeys.includes(turnedKeyOf(cand))) return false;
        // (a x fact's identity is its unordered pair, whatever its sign glyph - lesson 3a r2, critic D6)
        if (sk.avoidKeys && mulUsed(k, sk.avoidKeys)) return false;
        // (a mult-grid window that is a near twin of one on this page or another page of the pack - lesson 4)
        if (gridKeyOf(k) && (gridNear(k, sk.avoidKeys || [], true) || gridNear(k, seen))) return false;
        // (`gridApart` windows, lesson 4 critic r1 D5 - lead ruling r4: two windows of one page share AT MOST HALF their boxes,
        // turned boxes counted; a Practice window (`lr6`) is never a copy of another page's window - all its boxes inside one)
        if (gridKeyOf(k) && sk.gridApart && (gridOverHalf(k, [...seen].filter((x) => /^key:grid/.test(x))) || (sk.lr6 && gridCopy(k, sk.avoidKeys || [])))) return false;
        // (`gridRevisit` on a Practice ref, lesson 4 r4: Practice revisits the lesson sheet's ground - each window holds more
        // than half of, or lies more than half inside, an earlier page's window, never a copy - so the FRESH windows are left
        // for the exit slip and the Check Question, which must be fresh against every page)
        if (gridKeyOf(k) && sk.gridRevisit && sk.lr6 && !gridOverHalf(k, sk.avoidKeys || [], true)) return false;
        // (r5, critic r2: first a revisit that can be DRAWN without a block of an earlier window in the same orientation -
        // as dealt or turned; the later passes (story words relaxed) take any revisit, then drawn turned where that helps)
        if (gridKeyOf(k) && sk.gridRevisit && sk.lr6 && words === true && Array.isArray(sk.gridShown) && cand.cell && cand.cell.payload) {
            const pl = cand.cell.payload, tq = { cell: { template: 'mult-grid', payload: { rows: pl.cols, cols: pl.rows } } };
            if (gridBlock(gridShownOf(cand), sk.gridShown) && gridBlock(gridShownOf(tq), sk.gridShown)) return false;
        }
        if (!refHardOk(sk, cand)) return false;
        if (sk.edge) { const t = LESSON_CASE_TESTS[sk.edgeTest || 'pvEdge']; if (t && !t({ q: cand })) return false; }
        if (seen.has(`key:${k}`)) return false;
        const tk = turnedKeyOf(cand);
        if (tk !== null && seen.has(`key:${tk}`)) return false;
    }
    return true;
}

/**
 * A lesson ref's HARD bounds (the detailed lesson maker): `minNum` / `maxNum` on the item's number
 * and `boardOnly` (numbers shown on the board only: never an item's number or its answer). Unlike
 * the soft floors these are never relaxed, not even on a ref's last try (critic r3 S1: the last try
 * "took what it got" and printed 1,000 on a pupil page past `maxNum: 999`).
 */
/**
 * lf-ops-props (critic lf-ops r1 D-MP-1 / D-MP-3; lead ruling 2026-11-12): an `arrays-turn` order pair (two arrays side by
 * side) is dealt only when two such pairs stand across a row at the page's size - at L a 4 x 5 pair (93 mm) or 5 x 5
 * (102 mm) is wider than a two-column cell (92.3 mm), so the page planned one-column rows for every pair and stretched them
 * (27 empty bands at L). The split array, the facts-only item and a ref without `twoAcross` deal as before.
 */
export function turnFitsTwo(cand, sk) {
    const ta = sk && sk.twoAcross;
    const spec = cand && cand.cell;
    if (!ta || !spec || spec.template !== 'arrays-turn') return true;
    const p = spec.payload || {};
    if (p.type === 'split' || p.draw === 'none' || p.type === 'missing') return true;
    const fp = cellFootprint(cand, { size: ta.size, look: ta.look, mode: 'print' });
    return !(Number(fp && fp.wMm) > cellWidthMm(2, LIVE_W_MM, ta.look).inner);
}
export const refHasHard = (sk) => !!sk && (!!sk.allHard || sk.minNum !== undefined || sk.maxNum !== undefined || (Array.isArray(sk.boardOnly) && sk.boardOnly.length > 0) || sk.partMin !== undefined || Array.isArray(sk.noPart) || !!sk.crossTen || Array.isArray(sk.onlyKeys) || Array.isArray(sk.hardAvoid));
export function refHardOk(sk, cand) {
    if (!refHasHard(sk)) return true;
    // (`allHard`, lesson 4 r3: the ref's `allTest` is a HARD bound - a window never takes a 10 row on a relaxed try)
    if (sk.allHard && sk.allTest && LESSON_CASE_TESTS[sk.allTest] && !LESSON_CASE_TESTS[sk.allTest]({ q: cand })) return false;
    const v = itemNumberOf(cand);
    if (sk.minNum !== undefined && !(v !== null && v >= Number(sk.minNum))) return false;
    if (sk.maxNum !== undefined && !(v !== null && v <= Number(sk.maxNum))) return false;
    // (`partMin` / `noPart`: a two-operand item's parts - the detailed lesson maker, lesson 2: no part of 1 or 10)
    if (sk.partMin !== undefined || Array.isArray(sk.noPart) || sk.crossTen) {
        const o = composeOperandsOf(cand).map(Number);
        if (o.length < 2 || !o.every(Number.isFinite)) return false;
        if (sk.partMin !== undefined && o.some((x) => x < Number(sk.partMin))) return false;
        if (Array.isArray(sk.noPart) && o.some((x) => sk.noPart.map(Number).includes(x))) return false;
        // (`crossTen`: both parts 9 or less and the whole past 10 - counting on across ten -, unless the
        // whole is one of `crossTenExcept` (lesson 2: a whole of exactly 20, its edge case))
        if (sk.crossTen && !(o[0] <= 9 && o[1] <= 9 && o[0] + o[1] >= 11) && !(Array.isArray(sk.crossTenExcept) && sk.crossTenExcept.map(Number).includes(o[0] + o[1]))) return false;
    }
    // (`onlyKeys`, lesson 2 E24b attempt 2: the facts a Practice place may deal - its zone of the page's SOLVED set,
    // solveStoryFacts; absent on every other ref: unchanged)
    if (Array.isArray(sk.onlyKeys) && !sk.onlyKeys.includes(factKeyOf(cand))) return false;
    // (`hardAvoid`, lesson 2 E24b solve-first: the facts solved for Practice 1 before the pack - and their turn-arounds - a HARD bound
    // on every other ref of the pack, so no relaxed last try (the lesson sheet's pool, the chart examples drawn from it) takes one;
    // absent on every other ref: unchanged)
    if (Array.isArray(sk.hardAvoid)) { const hk = factKeyOf(cand); if (hk !== null && (sk.hardAvoid.includes(hk) || sk.hardAvoid.includes(plusTurn(hk)))) return false; }
    if (Array.isArray(sk.boardOnly) && sk.boardOnly.length) {
        const bo = sk.boardOnly.map(Number);
        const a = String(dlAns(cand)).replace(/,(?=\d{3})/g, '');
        if (v !== null && bo.includes(v)) return false;
        if ((a.match(/\d+/g) || []).some((x) => bo.includes(Number(x)))) return false;
    }
    return true;
}

/**
 * The one whole number a place-value / number-name item is about (305 for "three hundred five",
 * "Write 305 in expanded form.", "300 + 5 = ?"), or null. Used by the detailed lesson maker's
 * pool (LR-5) and by its self-check.
 */
export function itemNumberOf(q) {
    if (!q) return null;
    const p = (q.cell && q.cell.payload) || {};
    if (q.pv && Number.isFinite(Number(q.pv.n))) return Number(q.pv.n);
    if (Number.isFinite(Number(p.n))) return Number(p.n);
    // (a number pattern, lesson 5: its first number - the ref floors minNum / maxNum read it)
    if (q.pattern && Array.isArray(q.pattern.values) && Number.isFinite(Number(q.pattern.values[0]))) return Number(q.pattern.values[0]);
    // (an array and its turn, lesson 3a: its product - the ref floors minNum / maxNum read it)
    if (q.cell && q.cell.template === 'arrays-turn' && Number.isFinite(Number(p.rows) * Number(p.cols))) return Number(p.rows) * Number(p.cols);
    const a = typeof q.ans === 'object' ? null : String(q.ans).replace(/,/g, '').trim();
    if (a !== null && /^\d+$/.test(a)) return Number(a);
    const t = refText(q).replace(/,(?=\d{3})/g, '');
    const m = t.match(/\b\d{2,4}\b/);
    return m ? Number(m[0]) : null;
}

/** An arrays-turn item's turned fact key (4 x 3 for 3 x 4), else null: a page never prints both (LR-6 twins). */
/** A + fact key turned round ("7+5" -> "5+7"); null for anything else (lesson 2 r5, V22 LR-5 turn-arounds). */
/**
 * A Practice page's story facts SOLVED before it is dealt (lesson 2 E24b, owner ruling 2026-11-07: the greedy deal spent the
 * spread facts on its first places and left near twins - 7 + 4 / 8 + 5 at seed 4242 - for the last). `rule` {partMin, noPart,
 * sums}: the crossing-ten + facts (both parts partMin..9, never a noPart) and the edge wholes; `avoid`: the pack's keys so far
 * (a fact or its turn-around in it is spent); `n` the page's non-edge places. Returns {at, edge}: `at` n facts as written -
 * pairwise no near twins (both numbers within 2), every first addend and every whole different (so ANY order the dealer
 * lays them in keeps LR-6) - and `edge` one equal-parts fact clear of them and of their wholes, plus every edge whole
 * (`sums`) in both orders that is no near twin of them; null when no such set exists (the page then deals as before).
 * The search starts at a seeded offset, so seeds vary. Pure.
 */
export function solveStoryFacts(rule, avoid, n, seed) {
    const pm = Number(rule.partMin) || 1, no = (rule.noPart || []).map(Number), sums = (rule.sums || []).map(Number);
    const spent = new Set(avoid || []);
    const free = (a, b) => !spent.has(`${a}+${b}`) && !spent.has(`${b}+${a}`);
    const facts = [], squares = [];
    for (let a = pm; a <= 9; a++) for (let b = a; b <= 9; b++) if (a + b >= 11 && !no.includes(a) && !no.includes(b) && free(a, b)) (a === b ? squares : facts).push([a, b]);
    if (!facts.length || !squares.length) return null;
    const off = (Number(seed) >>> 0) % facts.length;
    const order = facts.slice(off).concat(facts.slice(0, off));
    const twin = (x, y) => Math.abs(x[0] - y[0]) <= 2 && Math.abs(x[1] - y[1]) <= 2;
    const okWith = (o, x) => o.every((y) => !twin(x, y) && y[0] !== x[0] && y[0] + y[1] !== x[0] + x[1]) && !sums.includes(x[0] + x[1]);
    let out = null;
    const rec = (start, picked) => {
        if (picked.length === n) {
            const sq = squares.slice().reverse().find((q) => okWith(picked, q) || picked.every((y) => !twin(q, y) && y[0] + y[1] !== q[0] + q[1]));
            if (sq) { out = { picked, sq }; return true; }
            return false;
        }
        for (let j = start; j < order.length; j++) for (const x of ((Number(seed) >>> 3) % 2 ? [order[j], [order[j][1], order[j][0]]] : [[order[j][1], order[j][0]], order[j]])) if (okWith(picked, x) && rec(j + 1, picked.concat([x]))) return true;
        return false;
    };
    if (!rec(0, [])) return null;
    const edge = [`${out.sq[0]}+${out.sq[1]}`];
    for (const w of sums) for (let a = pm; a <= w - pm; a++) if (a !== w - a && !no.includes(a) && !no.includes(w - a) && free(a, w - a) && !twin([a, w - a], out.sq) && out.picked.every((y) => !twin([a, w - a], y))) edge.push(`${a}+${w - a}`);
    return { at: out.picked.map((x) => `${x[0]}+${x[1]}`), edge };
}
export const plusTurn = (k) => { const m = String(k === null || k === undefined ? '' : k).match(/^(\d+)\+(\d+)$/); return m && m[1] !== m[2] ? `${m[2]}+${m[1]}` : null; };
/** A x fact key's identity across the pack, the unordered pair ("2×8", "8x2" -> "2x8"); null for any other key
 *  (lesson 3a r2, critic D6: P0 wrote "2×8", an array "2x8" - one fact. Only x keys, so no other pack deals differently). */
export const mulId = (k) => { const m = String(k === null || k === undefined ? '' : k).match(/^(\d+)\s*[x×]\s*(\d+)$/); return m ? [+m[1], +m[2]].sort((a, b) => a - b).join('x') : null; };
const mulUsed = (k, keys) => { const id = mulId(k); if (!id) return false; for (const u of keys) if (mulId(u) === id) return true; return false; };
export const turnedKeyOf = (q) => (q && q.cell && q.cell.template === 'arrays-turn' && q.cell.payload ? `${Number(q.cell.payload.cols)}x${Number(q.cell.payload.rows)}` : null);

/** Two mult-grid windows of one task that share more than half the smaller one's boxes (lesson 4: a near twin -
 *  the same products again). `k` a factKeyOf grid key; `keys` any keys (strings; 'key:' prefixes are read too). */
const gridKeyOf = (k) => { const m = String(k || '').replace(/^key:/, '').match(/^grid(\d+)-(\d+)x(\d+)-(\d+)(?::(\w+))?$/); return m ? { r0: +m[1], r1: +m[2], c0: +m[3], c1: +m[4], t: m[5] || '' } : null; };
/** The unordered boxes {r, c} of a window key (a turned box is the same box): lesson 4 critic r1 D5. */
const gridBoxes = (k) => { const g = gridKeyOf(k); const out = new Set(); if (!g) return out; for (let r = g.r0; r <= g.r1; r++) for (let c = g.c0; c <= g.c1; c++) out.add(`${Math.min(r, c)},${Math.max(r, c)}`); return out; };
/** Does window `k` share any box (turned boxes counted) with a window of one task in `keys`? */
export const gridShares = (k, keys) => { const a = gridKeyOf(k); if (!a) return false; const A = gridBoxes(k);
    for (const u of keys) { const b = gridKeyOf(u); if (!b || b.t !== a.t) continue; for (const x of gridBoxes(u)) if (A.has(x)) return true; } return false; };
/** The cells of a window key as unordered boxes, one entry a cell (a window may hold a box and its turn: two cells). */
const gridCells = (k) => { const g = gridKeyOf(k); const out = []; if (!g) return out; for (let r = g.r0; r <= g.r1; r++) for (let c = g.c0; c <= g.c1; c++) out.push(`${Math.min(r, c)},${Math.max(r, c)}`); return out; };
/** Lead ruling (lesson 4 r4): do window `k` and a window of one task in `keys` share MORE than half the cells of either -
 *  a cell shared when its box (turned boxes counted) is in the other window? Exported for the gate's twin. */
export const gridOverHalf = (k, keys, anyTask = false) => { const a = gridKeyOf(k); if (!a) return false; const ca = gridCells(k), A = new Set(ca);
    for (const u of keys) { const b = gridKeyOf(u); if (!b || (b.t !== a.t && !anyTask)) continue; const cb = gridCells(u), B = new Set(cb);
        if (ca.filter((x) => B.has(x)).length * 2 > ca.length || cb.filter((x) => A.has(x)).length * 2 > cb.length) return true; }
    return false; };
/** Is window `k` a copy of a window (any task) in `keys` - every one of its boxes (turned counted) inside that one window? */
export const gridCopy = (k, keys) => { const a = gridKeyOf(k); if (!a) return false; const ca = gridCells(k);
    for (const u of keys) { const b = gridKeyOf(u); if (!b) continue; const B = new Set(gridCells(u)); if (ca.every((x) => B.has(x))) return true; }
    return false; };
/** A mult-grid window as it is DRAWN - "grid r0-r1 x c0-c1", printed rows first - unlike factKeyOf, which keys a window and
 *  its turn as one (lesson 4 r5); null for anything else. */
export const gridShownOf = (q) => { const p = q && q.cell && q.cell.template === 'mult-grid' && q.cell.payload; if (!p || !Array.isArray(p.rows) || !Array.isArray(p.cols) || !p.rows.length || !p.cols.length) return null;
    return `grid${p.rows[0]}-${p.rows[p.rows.length - 1]}x${p.cols[0]}-${p.cols[p.cols.length - 1]}`; };
/** Does drawn window `k` (gridShownOf) hold a block of two boxes or more of a drawn window in `keys` in the SAME orientation -
 *  its rows and columns overlapping that window's rows and columns in two cells or more? (lesson 4 r5: a revisit is turned) */
export const gridBlock = (k, keys) => { const a = gridKeyOf(k); if (!a) return false;
    const ov = (x0, x1, y0, y1) => Math.max(0, Math.min(x1, y1) - Math.max(x0, y0) + 1);
    for (const u of keys) { const b = gridKeyOf(u); if (b && ov(a.r0, a.r1, b.r0, b.r1) * ov(a.c0, a.c1, b.c0, b.c1) >= 2) return true; }
    return false; };
export const gridNear = (k, keys, sameShape = false, anyTask = false) => {
    const a = gridKeyOf(k);
    if (!a) return false;
    const n = (g) => (g.r1 - g.r0 + 1) * (g.c1 - g.c0 + 1);
    for (const u of keys) {
        const b0 = gridKeyOf(u);
        if (!b0 || (b0.t !== a.t && !anyTask)) continue;
        // (a window turned round - rows for columns - holds the same products: a turn-around twin)
        for (const b of [b0, { r0: b0.c0, r1: b0.c1, c0: b0.r0, c1: b0.r1 }]) {
            // (across pages only a window of the same shape, either way round: a 2 x 3 exit window always sits inside a bigger one)
            if (sameShape && !((b.r1 - b.r0 === a.r1 - a.r0 && b.c1 - b.c0 === a.c1 - a.c0) || (b.r1 - b.r0 === a.c1 - a.c0 && b.c1 - b.c0 === a.r1 - a.r0))) continue;
            const ov = Math.max(0, Math.min(a.r1, b.r1) - Math.max(a.r0, b.r0) + 1) * Math.max(0, Math.min(a.c1, b.c1) - Math.max(a.c0, b.c0) + 1);
            if (ov * 2 > Math.min(n(a), n(b))) return true;
        }
    }
    return false;
};
/**
 * An item's FACT key for the pack's pool (LR-5): an operation item is its operands and sign
 * ("7+6"); anything else is its number (305). null when neither can be read.
 */
export function factKeyOf(q) {
    if (!q) return null;
    // (`q.factKey`, lesson 6: a generator that names the fact the pupil produces - the digit and the place pair of a
    // "10 times" item, either direction one fact - keys it so; absent on every other item)
    if (typeof q.factKey === 'string' && q.factKey) return q.factKey;
    // An array (arrays-turn, lesson 3a): keyed rows x cols, so 3 x 4, 4 x 3 and 2 x 6 are three facts. The
    // pictured arrays stop at 5 x 5 (RP-21): one key per turned pair would leave a pack ten arrays, and it
    // needs about fourteen. The turned pair is kept off ONE page instead (turnedKeyOf, refAccepts).
    if (q.cell && q.cell.template === 'arrays-turn' && q.cell.payload) return `${Number(q.cell.payload.rows)}x${Number(q.cell.payload.cols)}`;
    // (an `arrays` picture - lesson 3a r2, the Prerequisite Check: its rows x cols too, so a P0 array and a lesson array
    // are one fact - D6; no other lesson deals arrays_groups)
    if (q.cell && q.cell.template === 'arrays' && q.cell.payload && Number(q.cell.payload.rows) > 0 && Number(q.cell.payload.cols) > 0) return `${Number(q.cell.payload.rows)}x${Number(q.cell.payload.cols)}`;
    // (a mult-grid window - lesson 4: its rows and columns and its task, so one window is one item of the pool)
    if (q.cell && q.cell.template === 'mult-grid' && q.cell.payload && Array.isArray(q.cell.payload.rows) && Array.isArray(q.cell.payload.cols)
        && q.cell.payload.rows.length < 10) { const p = q.cell.payload;
        // (turned round - rows for columns - it is the same window of products: one key, the smaller side first)
        const a = `${p.rows[0]}-${p.rows[p.rows.length - 1]}`, b = `${p.cols[0]}-${p.cols[p.cols.length - 1]}`;
        const [x, y] = p.rows[0] < p.cols[0] || (p.rows[0] === p.cols[0] && p.rows.length <= p.cols.length) ? [a, b] : [b, a];
        return `grid${x}x${y}${q.chartTask ? ':' + q.chartTask : ''}`; }
    // (a function table - lesson 5: its rule and its In numbers, so one table is one item of the pool)
    if (q.cell && q.cell.template === 'function-table' && q.cell.payload && Array.isArray(q.cell.payload.rule) && Array.isArray(q.cell.payload.rows)) {
        const p = q.cell.payload;
        return `ft${p.task}${p.rule.map((r) => `${r.op}${r.n}`).join('')}:${p.rows.map((r) => `${r.x}>${r.y}`).join(',')}`;
    }
    // (a number pattern - lesson 5's Number sense and Mixed: its kind, step and start)
    if (q.pattern && Array.isArray(q.pattern.values) && q.pattern.values.length) return `pat${q.pattern.kind}${q.pattern.step}:${q.pattern.values[0]}`;
    const op = composeOpOf(q);
    const ops = op ? composeOperandsOf(q) : [];
    if (op && ops.length >= 2) return ops.join(composeGlyphOf(op) || op);
    const v = itemNumberOf(q);
    return v === null ? null : String(v);
}

/**
 * A function table's identity across the pack (lesson 5 r3, critic r1 D1): its rule and its (In, Out) pairs. Two tables
 * clash when they share a pair, or when the rule is already on `ruleMax` tables (2: no rule on more than two tables).
 * Only `ft` keys; every other key is never a clash.
 */
export const ftParts = (k) => { const m = String(k === null || k === undefined ? '' : k).replace(/^key:/, '').match(/^ft[a-z]+([^:]+):(.+)$/); return m ? { rule: m[1], pairs: m[2].split(',') } : null; };
export function ftClash(k, keys, ruleMax = 2) {
    const a = ftParts(k);
    if (!a) return false;
    let same = 0;
    for (const u of keys) { const b = ftParts(u); if (!b) continue; if (b.pairs.some((x) => a.pairs.includes(x))) return true; if (b.rule === a.rule) same++; }
    return same >= ruleMax;
}

/** An edge case of a numbers-to-1000 lesson: a 0 in the tens or ones, a teen ending, or 1000 (not
 *  when the lesson declares it `boardOnly`: then it is never dealt, so never an edge case). */
export const isEdgeNumber = (v, boardOnly = []) => !boardOnly.map(Number).includes(v) && (v === 1000 || (v >= 100 && (Math.floor(v / 10) % 10 === 0 || v % 10 === 0 || Math.floor(v / 10) % 10 === 1)));

/**
 * LR-6 near twins (V22 2983, as written): two items of one sign whose numbers are each within 2 of the
 * other's, place by place (51 − 44 / 53 − 45; 7 + 8 / 8 + 6). Lesson 2 r5 (critic r3): V22's rule, not a
 * narrowed one. Read in EITHER order of the parts it leaves at most 3 crossing-ten stories (parts 3-9) on a
 * page - a 6-item Practice page cannot be dealt - so it is applied place by place, as V22's examples are.
 */
export const nearPair = (op, da, db) => Math.abs(da) <= 2 && Math.abs(db) <= 2;
/**
 * LR-6 (V22 2981) for a + / − item and a story, the detailed lesson maker only (refs with
 * `avoidKeys`; lesson 2 r4, critic r2 D2): its sign and two numbers from its fact key ("7+6"), and a
 * story's first name and unit word. On one page: no first addend twice (of one skill), no number
 * taken away twice, no near twins (the same sign, both numbers within 2 of the other's: 5 + 7 and
 * 5 + 6), and no story name or unit word twice. `seen` is the page's own set.
 */
export function lr6Of(q) {
    const k = factKeyOf(q);
    const m = k === null ? null : String(k).match(/^(\d+)([+−])(\d+)$/);
    const p = (q && q.cell && q.cell.payload) || {};
    // (every person of the story: the first word of each sentence but the question - "Leo has 9.", "Mia has 11.")
    const ls = Array.isArray(p.lines) ? p.lines.slice(0, -1).map(String) : [];
    const names = [...new Set(ls.map((l) => (l.match(/^([A-Z][a-z]+)\b/) || [])[1]).filter((w) => w && !/^(There|The|A|An|Each|Now|Then)$/.test(w)))];
    return {
        op: m ? m[2] : null, a: m ? Number(m[1]) : null, b: m ? Number(m[3]) : null,
        name: names[0] || '', names, unit: Array.isArray(p.lines) ? String(p.unit || '') : '',
    };
}
function lr6Ok(q, key, seen, pg = '', row = '', words = true) {
    const x = lr6Of(q);
    // (× - lead ruling 2026-10-17, lesson 3a r4: no first factor twice in one grid row; only x keys, so + / − packs deal as before)
    const mx = String(factKeyOf(q) || '').match(/^(\d+)[x×](\d+)$/);
    if (mx && row && seen.has(`lr6x${pg}${row}:${key}:${mx[1]}`)) return false;
    // (a mult-grid window - lesson 4 r2, lead: the × rule for windows - no two windows in one grid row with the same rows or columns)
    const gw = String(factKeyOf(q) || '').match(/^grid(\d+-\d+)x(\d+-\d+)/);
    if (gw && row && (seen.has(`lr6g${pg}${row}:${gw[1]}`) || seen.has(`lr6g${pg}${row}:${gw[2]}`))) return false;
    if (x.op === '+' && seen.has(`lr6f${pg}${row}:${key}:${x.a}`)) return false;
    if (x.op === '−' && seen.has(`lr6s${pg}:${x.b}`)) return false;
    if (x.op) for (let da = -2; da <= 2; da++) for (let db = -2; db <= 2; db++) if (nearPair(x.op, da, db) && seen.has(`lr6p${pg}:${x.op}:${x.a + da}:${x.b + db}`)) return false;
    // (a story's name and unit word: kept apart while the deal can - `words` false on a ref's last strict pass;
    // 'names' keeps every person of the story apart and drops only the unit word - lesson 2 r5, critic r3 m3: Mia twice)
    // (EVERY person of the story, not only the first: "Leo has 3. Mia has 9." after "Mia has 7." - critic r3 m3)
    if ((words === 'names' || words === true) && x.names.some((nm) => seen.has(`lr6n${pg}:${nm}`))) return false;
    if (words === true && x.unit && seen.has(`lr6u${pg}:${x.unit}`)) return false;
    return true;
}
function lr6Record(q, key, seen, pg = '', row = '') {
    const x = lr6Of(q);
    const mx = String(factKeyOf(q) || '').match(/^(\d+)[x×](\d+)$/);
    if (mx && row) seen.add(`lr6x${pg}${row}:${key}:${mx[1]}`);
    const gw = String(factKeyOf(q) || '').match(/^grid(\d+-\d+)x(\d+-\d+)/);
    if (gw && row) { seen.add(`lr6g${pg}${row}:${gw[1]}`); seen.add(`lr6g${pg}${row}:${gw[2]}`); }
    if (x.op === '+') seen.add(`lr6f${pg}${row}:${key}:${x.a}`);
    if (x.op === '−') seen.add(`lr6s${pg}:${x.b}`);
    if (x.op) seen.add(`lr6p${pg}:${x.op}:${x.a}:${x.b}`);
    for (const nm of x.names) seen.add(`lr6n${pg}:${nm}`);
    if (x.unit) seen.add(`lr6u${pg}:${x.unit}`);
}

/**
 * `shortQuestion` on a lesson's story ref (the detailed lesson maker, lesson 2 r4 - critic r2 D4,
 * AX-3 / SF-50): the question sentence in its short library form, so every sentence of the story
 * fits ONE line of its cell ("How many books does Mia have now?" -> "How many books now?",
 * "How many books do they have in all?" -> "How many books in all?"). The story's own text and its
 * cell's lines change together; the numbers never do. Absent on every other ref.
 */
const SHORT_Q = [[/How many (\w+) does [A-Z][a-z]+ have now\?/, 'How many $1 now?'], [/How many (\w+) do they have in all\?/, 'How many $1 in all?']];
const shortQ = (t) => SHORT_Q.reduce((a, [re, to]) => a.replace(re, to), String(t));
function shortStoryQ(q) {
    if (!q) return q;
    const out = Object.assign({}, q, { text: shortQ(q.text || '') });
    const p = q.cell && q.cell.payload;
    if (p && Array.isArray(p.lines)) out.cell = Object.assign({}, q.cell, { payload: Object.assign({}, p, { lines: p.lines.map(shortQ) }) });
    return out;
}

/** A one-number item's number for LR-6's near-twin rule (an operation item: null). */
// (an array and its turn is a pair of factors, not one number: never a near twin by its product - lesson 3a)
const nearKeyOf = (q) => (composeOpOf(q) || turnedKeyOf(q) !== null ? null : itemNumberOf(q));

/** Records what `refAccepts` checks the next items against. */
function refRecord(sk, q, key, seen, kept, pg = '', row = '') {
    const ops = refOperands(q);
    if (sk.factorCap !== undefined) for (const f of new Set(ops)) kept.set(`fac:${key}:${f}`, (kept.get(`fac:${key}:${f}`) || 0) + 1);
    if (sk.distinctFirst) seen.add(`first:${key}:${ops[0]}`);
    if (sk.distinctAnswer) seen.add(`ans:${key}:${refAnswer(q)}`);
    if (sk.avoidKeys) seen.add(`ansAll${pg}:${dlAns(q).replace(/[^0-9a-z<>=]/gi, '')}`);
    if (sk.avoidKeys && nearKeyOf(q) !== null) seen.add(`near:${key}:${nearKeyOf(q)}`);
    if (sk.lr6) lr6Record(q, key, seen, pg, row);
    if (sk.repeatKey) for (const k of dlRepeatKeys(q)) seen.add(k);
    if (sk.nearLook) for (const a of nearLookKeys(q)) seen.add(`nl:${a.head}:${a.digits}`);
    if (sk.noTurnaround && ops.length >= 2) seen.add(`pair:${key}:${ops.slice().sort((x, y) => x - y).join(',')}`);
    if (sk.maxSmall !== undefined && ops.length >= 2 && ops[1] < 10) kept.set(`small:${key}`, (kept.get(`small:${key}`) || 0) + 1);
    if (sk.avoidKeys || sk.minNum !== undefined || sk.maxNum !== undefined || sk.edge || sk.boardOnly || sk.gridApart) { const k = factKeyOf(q); if (k !== null) seen.add(`key:${k}`); }
}

/** The numbers of 4+ digits an item prints: {head: length + first two digits, digits: its digits sorted} (`nearLook`). */
const nearLookKeys = (q) => (refText(q).match(/\d[\d,]*\d/g) || []).map((t) => t.replace(/,/g, '')).filter((t) => t.length >= 4)
    .map((t) => ({ head: `${t.length}:${t.slice(0, 2)}`, digits: t.split('').sort().join('') }));
const refAnswer = (q) => String(q && q.ans !== undefined ? (typeof q.ans === 'object' ? JSON.stringify(q.ans) : q.ans) : '');
/** An item's text as a packet compares it ("67 − 9 = ?"), tags and spaces removed. */
export const refText = (q) => String((q && q.text) || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

/** The counting & cardinality categories whose mixed pools are dealt in the kit look only. */
const K2_POOL_CATS = new Set(['counting', 'comparing', 'composing', 'counting_mixed']);
/** Round 8 (critic r6 D6-2): every mixed pool page is one look, not only the K-2 pools above. */
const POOL_ONE_LOOK = true;
/** How many draws a pool slot passes over a legacy-look member before it keeps one. */
const POOL_LEGACY_TRIES = 16;
/** Is the item drawn by a kit cell on paper (its own template, or one the host redraws it with)? */
const kitDrawn = (q) => !!(q && ((q.cell && q.cell.template && q.cell.template !== 'legacy') || kitCellSpec(q) || numberFamilySpec(q)));

/* CROSS-GIVEAWAY (chart_120 critic r1 F4 / F9; r2 N2): the window rule lives in chart-giveaway.js, shared with the screen deal
 * (the online worksheet and the quiz), so paper and screen never repeat a window's squares. */
export { chartGivesAway };

/**
 * `want(q, sk)` (wave 1 lane D round 7): the page asks for an item of one KIND - a mixed pool's
 * column work, to fill that group's last row (buildSheetOnce, whole rows). A draw of another kind
 * is passed over for the next derived seed while tries remain (deterministic: the same seeds in
 * the same order); the first draw is kept if no try gives the kind.
 */
function generateRun(skills, count, baseSeed, { startIndex = 0, seen = new Set(), kept = new Map(), itemCount = null, want = null } = {}) {
    const cwRun = `${_cwPart}|${baseSeed}:${startIndex}`;
    _cwSheet.set(cwRun, new Set());
    const slots = dealSkills(skills, startIndex + count).slice(startIndex);
    // (a short chart's practice page: its sentences are planned together, against the squares the chart leaves empty)
    let _sentences = null;
    const sentenceAt = (sk, i) => {
        if (!_sentences) {
            _sentences = chartSentences({ top: Number(sk.chartTop), gaps: shortGaps(seen), count: Number(sk.chartCount), step: Number(sk.opts && sk.opts.step) || 0, rnd: seededRng((baseSeed ^ 0x5bd1e995) >>> 0) });
        }
        return _sentences[i % _sentences.length];
    };
    // S2: a ticked support LEVEL fades down the page. With the section's count known it is dealt
    // in equal blocks of that count; otherwise two items a level (supports.js fadeRung). The same
    // count for the probe and the final run, so an item is the same item in both.
    const perSkill = itemCount ? new Map(dealSkills(skills, itemCount).map((s) => [`${s.categoryId}:${s.skillId}`, 0])) : null;
    if (perSkill) for (const s of dealSkills(skills, itemCount)) { const k = `${s.categoryId}:${s.skillId}`; perSkill.set(k, perSkill.get(k) + 1); }
    // (an `lr6` run - the detailed lesson maker, lesson 2 r5: a greedy deal can corner itself, 7 + 8 and 4 + 8 leaving
    // no third story that is not a near twin though 44 sets of four exist. So a run whose + / − item had to drop an
    // LR-6 rule is dealt again under the next seed, up to 12 times, keeping the deal whose first such item comes
    // latest. Attempt 0 is the run's own seed: a run with nothing dropped deals exactly as before.)
    const lr6Run = slots.some((sk) => sk.lr6 && sk.avoidKeys);
    const seen0 = lr6Run ? new Set(seen) : null, kept0 = lr6Run ? new Map(kept) : null;
    let best = null;
    for (let att = 0; att < (lr6Run ? 12 : 1); att++) {
    if (att) { seen.clear(); for (const x of seen0) seen.add(x); kept.clear(); for (const [a, b] of kept0) kept.set(a, b); }
    const runSeed = (baseSeed + att * 104729) >>> 0;
    const relaxedAt = [];
    const out = [];
    // `edgeLast.first` (the detailed lesson maker, lesson 2 r4): the ★★★ places are dealt FIRST, so the
    // page's other items keep LR-6 against them (every equal-parts story is a near twin of 7 + 8, so a
    // 7 + 8 dealt first left the last row no equal parts it could take - critic r2 D2). Each item still
    // prints at its own place. Absent on every other ref (the order is the places' own, as before).
    const isEdgeAt = (sk, i) => !!sk.edgeLast && (i % sk.edgeLast.per) >= sk.edgeLast.per - sk.edgeLast.cols;
    const order = slots.map((_, j) => j);
    if (slots.some((sk) => sk.edgeLast && sk.edgeLast.first)) order.sort((x, y) => (isEdgeAt(slots[x], startIndex + x) ? 0 : 1) - (isEdgeAt(slots[y], startIndex + y) ? 0 : 1) || x - y);
    const placed = new Array(slots.length);
    order.forEach((j) => {
        const sk = slots[j];
        const i = startIndex + j;
        const key = `${sk.categoryId}:${sk.skillId}`;
        const itemIndex = kept.get(key) || 0;
        let q = null;
        // A lesson ref's floors can need many tries to meet (a 0 in the ones AND a one-place
        // bottom number): `tries` raises the budget for that ref only.
        // (LESSON-MIXED: most draws of a Mixed page's chart window repeat an answer an earlier page asked, so it is drawn longer)
        const tries = Math.max(RETRIES, _cwMixPrior && CW_SKILLS.has(`${sk.categoryId}:${sk.skillId}`) ? 400 : 0, Math.min(600, Number(sk.tries) || 0));
        // The detailed lesson (V22 §9.5, ★★★): `edgeLast` {per, cols} makes the last `cols` places
        // of every `per` places edge cases only (the last row of each Practice page).
        // `wants` [case per edge place] names the case test of each place of that row (1,000 first);
        // such a place tries the item rotations in turn (a generator deals its cases off itemIndex).
        const edgeAt = sk.edgeLast ? (i % sk.edgeLast.per) - (sk.edgeLast.per - sk.edgeLast.cols) : -1;
        // (`lr6` refs, the detailed lesson maker: LR-6 holds per PAGE - a Practice page is `edgeLast.per` places)
        const pg = sk.lr6 && sk.edgeLast ? `@${Math.floor(i / sk.edgeLast.per)}` : '';
        // (and the first-addend rule per ROW of the grid, as V22 states it)
        const rowK = sk.lr6 && sk.edgeLast ? `r${Math.floor((i % sk.edgeLast.per) / Math.max(1, sk.edgeLast.cols))}` : '';
        const edgeWant = edgeAt >= 0 && Array.isArray(sk.edgeLast.wants) ? sk.edgeLast.wants[edgeAt] : '';
        // A ref with HARD bounds (refHasHard: the detailed lesson maker) never relaxes them: its last
        // try is strict too; failing that, a second pass rotates the generator's case (itemIndex - a
        // case-dealing generator gives every seed the same case at one index, so seeds alone cannot
        // escape it), and only then are the SOFT floors relaxed, the hard bounds still held. A ref
        // without them deals exactly as before (the standard lesson maker is unchanged).
        const hard = refHasHard(sk);
        // (`onlyKeysAt` / `onlyKeysEdge`, lesson 2 E24b attempt 2: a solved page - the places above the last row deal only the
        // solved facts, the last row only its edge facts - the sheet's FIRST page, the one the set was solved for (a probe's longer deal past it
        // deals as before); absent on every other ref: skH is sk)
        const skH = Array.isArray(sk.onlyKeysAt) && sk.edgeLast && i < Number(sk.edgeLast.per) ? Object.assign({}, sk, { onlyKeys: edgeAt >= 0 ? sk.onlyKeysEdge : sk.onlyKeysAt }) : sk;
        // (chart blanks r8 N1: a band-100 practice grid's search throws quietly; only an item no try could deal logs it)
        let _rowsErr = null;
        const pass = (rotate, relaxLast, soft, words = true) => {
            let got = null, altCw = null, turned = null, unseen = null, unseenTurned = null;
            // (`turnSpare`: a fact is known by its two numbers in order - `cellPayload` is merged after the deal, so a kept fact's
            // signature is not its candidate's)
            const factKey = (c) => `fact:${key}:${refOperands(c).join(',')}`;
            const held = (c) => seen.has(signature(c)) || (!!sk.turnSpare && seen.has(factKey(c)));
            for (let k = 0; k <= tries; k++) {
                // (`seedShift`, a times-table lesson: the step's own place in the run, so two lessons of one table deal different facts)
                const seed = (runSeed + i + 7919 * k + 1009 * (Number(sk.seedShift) || 0)) >>> 0;
                let cand = null;
                // (Lane D r6) A page dealer (page-deal.js) gives a kept item the same slot on every retry, so a
                // slot whose choice the page already holds (a number family's block of 6 pairs dealt a second
                // time: critic r5 D5-1) repeats however the seed moves. After half the retries the item is
                // asked for at a later page position, which deals from a fresh block.
                const at = retryPlace(itemIndex, k, tries / 2);
                // (`pageFresh`, lesson 2 R1 - see dealOne1: each try opens its own page, so a page constant - the story
                // schema, the story's person and noun walk - is drawn from the try's seed, not held from the slot's first)
                if (sk.pageFresh && k > 0) resetPageDeals();
                // (`onlyKeys` with a `dealPin` key - lesson 2 E24b attempt 2: the generator is asked for the zone's solved pairs
                // only, so a place deals one of them on its first try; absent on every other ref: no pin)
                const pin = skH !== sk && skH.dealPin ? skH.onlyKeys.map((x) => String(x).split('+').map(Number)) : null;
                if (pin) setDealPin(skH.dealPin, pin);
                // (the sheet's kept chart windows: a window dealt now blanks their gaps and prints none of them - chart-giveaway.js)
                // (critic blanks B2: the teaching sheet's worked example IS the chart page's - dealt first and SHOWN, so every
                // window the sheet deals after it keeps its gaps off the example's squares; pickExample takes the pinned item)
                if (_cwForceFirst && i === 0 && _cwPart === 'sheet' && key === _cwForceFirst.key) return Object.assign({}, _cwForceFirst.q, { cwExample: true });
                setChartSheet(_cwAll(seen));
                setChartPiece(sk.chartPiece);
                if (sk.chartUse) setChartSentence(sentenceAt(sk, i));
                if (_cwMixPrior) setChartAsked(k < 200 ? _cwMixAsked : null);
                try { cand = generateQuestionFor(Object.assign({ category: sk.categoryId, skill: sk.skillId, opts: CW_SKILLS.has(`${sk.categoryId}:${sk.skillId}`) && (_cwRoleTiles || (_cwEdge && _cw120(sk))) ? Object.assign({}, sk.opts, { tiles: _cwRoleTiles || 3 }) : _cwLessonFew && CW_SKILLS.has(`${sk.categoryId}:${sk.skillId}`) && !(sk.opts && sk.opts.tiles) ? Object.assign({}, sk.opts, { tiles: _cwLessonFew }) : sk.opts, seed, itemIndex: edgeWant || rotate ? itemIndex + k : at, itemCount: perSkill ? perSkill.get(key) : undefined }, sk.range ? { range: sk.range } : {})); } catch (e) { cand = null; if (e && /rows-of-ten grid/.test(String(e.message))) _rowsErr = String(e.message); } finally { if (pin) setDealPin(null); setChartSheet(null); setChartPiece(null); setChartSentence(null); }
                if (!cand) continue;
                if (!_cwMixOk(cand, seen, k)) continue;
                if (sk.chartTop && !chartPartnerOk(cand, sk, seen)) continue;
                if (_cwModelGaps && k < tries && _cwModelGaps === String((chartOfQ(cand) || { gaps: [] }).gaps)) continue;
                // A lesson's skill ref (lessons r2-r3): floors on what the packet deals. Not skill
                // options - the packet's; the last try takes what it gets (a hard bound excepted).
                const skR = edgeAt >= 0 ? Object.assign({}, sk, { edge: true }, edgeWant ? { edgeTest: edgeWant } : {}) : sk;
                const strict = soft && !(relaxLast && k === tries);
                if (hard && !refHardOk(skH, cand)) continue;
                // (lf-ops-props D-MP-1 / D-MP-3: a pictured array and its turn too wide for two across a row is dealt again - the
                // DEALT factor range is capped at the page's size, the drawing never shrinks; the last try keeps what it gets)
                // (a detailed pack's sheet - `edgeLast` / `onlyKeys`: its places are solved for its edge case, the square that ends
                // the page, E24b - keeps its own deal; the pack's rows are laid by its own shape)
                if (k < tries && !sk.edgeLast && !Array.isArray(skH.onlyKeys) && !turnFitsTwo(cand, sk)) { if (!got) got = cand; continue; }
                if (strict && !refAccepts(skR, cand, key, seen, kept, pg, rowK, words)) {
                    // (`turnSpare`, a times-table lesson: eleven facts a table, so the twelfth place of a page takes a fact turned
                    // round - 6 x 4 after 4 x 6 - never the same fact again)
                    if (sk.turnSpare && !turned && !held(cand) && refAccepts(Object.assign({}, skR, { noTurnaround: false }), cand, key, seen, kept, pg, rowK, words)) turned = cand;
                    // (none left: a fact an earlier page printed still beats one this page already holds)
                    if (sk.turnSpare && !held(cand)) {
                        if (!unseen && refAccepts({ minOperand: sk.minOperand, noTurnaround: true }, cand, key, seen, kept, pg, rowK, words)) unseen = cand;
                        if (!unseenTurned && refAccepts({ minOperand: sk.minOperand }, cand, key, seen, kept, pg, rowK, words)) unseenTurned = cand;
                    }
                    continue;
                }
                // (R5, lf-engine P1b: when a detailed pack's pool is spent and the soft floors are dropped, a chart example -
                // or its turn - and an item already on this page are still the last thing taken: lesson 3a dealt the chart's
                // 2 x 3 again, turned, on Practice 1 at 7 of 25 seeds. `chartKeys`: the chart's keys, a detailed pack only.)
                if (!strict && Array.isArray(sk.chartKeys) && k < tries) {
                    const fk = factKeyOf(cand), tk = turnedKeyOf(cand);
                    if (fk !== null && (sk.chartKeys.includes(fk) || mulUsed(fk, sk.chartKeys) || (tk !== null && sk.chartKeys.includes(tk)) || seen.has(`key:${fk}`) || (tk !== null && seen.has(`key:${tk}`)) || (plusTurn(fk) && sk.chartKeys.includes(plusTurn(fk))))) { if (!got) got = cand; continue; }
                }
                // A MIXED POOL page is one look (wave 1 lane D, critic 2026-10-03; round 8, critic r6 D6-2):
                // a member drawn in the legacy look (no kit cell: a long "Answer:" line, a chart with
                // nothing to write; two answer places, H8) is passed over for another draw while a few
                // tries remain; the last try keeps it (a member the host redraws as a kit cell -
                // kitCellSpec, a number family - is a kit cell here).
                if (k < Math.min(tries, K2_POOL_CATS.has(sk.categoryId) ? 8 : POOL_LEGACY_TRIES) && (K2_POOL_CATS.has(sk.categoryId) || POOL_ONE_LOOK) && isMixedMetaSkill(sk.skillId) && !kitDrawn(cand)) { if (!got) got = cand; continue; }
                // `want` (lane D round 7): the page asks for an item of one KIND (a pool's column work)
                if (want && k < tries && !want(cand, sk)) { if (!got) got = cand; continue; }
                // (a case the last row WANTS is kept for it: no other place of the page deals it)
                if (strict && edgeAt < 0 && sk.edgeLast && Array.isArray(sk.edgeLast.wants) && sk.edgeLast.wants.some((w) => w && LESSON_CASE_TESTS[w] && LESSON_CASE_TESTS[w]({ q: cand }))) continue;
                // (CROSS-GIVEAWAY: a window that would print another window's answer is passed over while tries remain)
                if (k < tries && chartGivesAway(cand, _cwAll(seen))) {
                    // (a NEW window that only overlaps a kept one is the fallback: never a repeat of a kept window)
                    if (!altCw && !seen.has(signature(cand)) && !chartGivesAway(cand, seen, { same: true })) altCw = cand;
                    if (!got) got = cand;
                    continue;
                }
                got = cand;
                if (!held(cand)) break;
            }
            turned = turned || unseen || unseenTurned;
            if (turned && (!got || held(got) || !refAccepts(sk, got, key, seen, kept, pg, rowK, words))) got = turned;
            if (altCw && got && got !== altCw && (seen.has(signature(got)) || chartGivesAway(got, seen))) got = altCw;
            // (lead ruling 2026-11-14: a window that prints another window's missing number is never dealt, the last try too)
            if (got && chartGivesAway(got, _cwAll(seen))) got = null;
            return got;
        };
        // (a detailed lesson's ref - `avoidKeys` - rotates the generator's case before it relaxes: a
        // case-dealing generator can give every seed one sum at an index, and LR-6 then rejects them
        // all - lesson 2 r4, critic r2 D2: the relaxed last try printed a repeat and a twin answer)
        // (an `lr6` ref then drops only the story-words rule before it relaxes the soft floors)
        // (an `lr6` story ref first drops the unit word only, keeping the story's people apart - lesson 2 r5)
        const wordsOff = () => (sk.lr6 ? (sk.lr6Names ? pass(true, false, true, 'names') : null) || pass(true, false, true, false) || pass(true, false, true, 'none') : null);
        q = hard ? (pass(false, false, true) || pass(true, false, true) || wordsOff() || pass(true, false, false))
            : sk.avoidKeys ? (pass(false, false, true) || pass(true, false, true) || wordsOff() || pass(true, true, true)) : pass(false, true, true);
        if (!q) { if (_rowsErr) console.error(_rowsErr); return; }
        // (CROSS-GIVEAWAY: every try drew a window of squares already on the sheet - a one-window chart, or more items than the
        // chart has windows - so this item is not dealt)
        if (!q.cwExample && chartGivesAway(q, _cwAll(seen))) return;
        // A lesson's practice page (lessons r1): `check` on the skill ref puts the Check line
        // ("Check: add back") under every subtraction stack. Not a skill option - the page's.
        // `cellPayload` on a lesson's ref (the detailed lesson maker): fields merged into the item's
        // kit payload (lesson 2: the word-work cell's compact `layout: 'bar'`). Absent elsewhere.
        if (sk.cellPayload && q.cell && q.cell.payload) q = Object.assign({}, q, { cell: Object.assign({}, q.cell, { payload: Object.assign({}, q.cell.payload, sk.cellPayload) }) });
        // (`gridRevisit`, lesson 4 r5 - critic r2: a revisit that shows a block of an earlier page's window in the SAME
        // orientation is drawn turned - rows for columns: the same boxes and products, a different picture)
        if (sk.gridRevisit && q.cell && q.cell.template === 'mult-grid' && q.cell.payload && Array.isArray(q.cell.payload.rows) && !((q.cell.payload.blanks || []).length) && !q.cell.payload.hdr && q.chartTask !== 'fill') {
            const pl = q.cell.payload, shown = sk.gridShown || [];
            const qt = Object.assign({}, q, { cell: Object.assign({}, q.cell, { payload: Object.assign({}, pl, { rows: pl.cols.slice(), cols: pl.rows.slice() }) }) });
            if (gridBlock(gridShownOf(q), shown) && !gridBlock(gridShownOf(qt), shown)) q = qt;
        }
        if (sk.instructionKey && q) q = Object.assign({}, q, { instructionKey: sk.instructionKey });
        if (sk.shortQuestion) q = shortStoryQ(q);
        if (sk.check && q.cell && q.cell.template === 'stack') q.cell = Object.assign({}, q.cell, { payload: Object.assign({}, q.cell.payload, { check: true }) });
        // (`sectionLabel` on the ref: the Mixed page names the item's band by it - the detailed lesson maker)
        if (sk.sectionLabel) q = Object.assign({}, q, { sectionLabel: String(sk.sectionLabel) });
        seen.add(signature(q));
        if (sk.turnSpare) seen.add(`fact:${key}:${refOperands(q).join(',')}`);
        if (sk.chartTop && !sk.chartUse) { const id = partnerKey(q, sk); if (id) seen.add(id); }
        { const cw = chartOfQ(q); if (cw && !(q.cwExample && _cwModelGaps)) { const k = cwKey(cw, !!q.cwExample || (_cwShowFirst && !_cwAll(seen).size)); seen.add(k); _cwSheet.get(cwRun).add(k); } }
        // (an `lr6Names` ref counts a story person twice on the page as relaxed too, so the next seed is tried)
        if (lr6Run && sk.lr6 && lr6Of(q).op && !refAccepts(sk, q, key, seen, kept, pg, rowK, sk.lr6Names ? 'names' : false)) relaxedAt.push(j);
        refRecord(sk, q, key, seen, kept, pg, rowK);
        kept.set(key, itemIndex + 1);
        placed[j] = { q, skill: sk };
    });
    for (const x of placed) if (x) out.push(x);
    const firstRelax = relaxedAt.length ? Math.min(...relaxedAt) : Infinity;
    if (!best || firstRelax > best.firstRelax) best = { out, firstRelax, seen: lr6Run ? new Set(seen) : null, kept: lr6Run ? new Map(kept) : null };
    if (firstRelax === Infinity) break;
    }
    if (lr6Run) { seen.clear(); for (const x of best.seen) seen.add(x); kept.clear(); for (const [a, b] of best.kept) kept.set(a, b); }
    return best.out;
}

/* =================================================================== the cell of one item */

const FACT_FORMAT_RE = /-facts-(vertical|horizontal|fraction|long)$/;

/**
 * The instruction a skill's section prints (BD-13), while the skill's provider still has only
 * the default strings: computation formats take "Add." / "Subtract." / "Multiply." / "Divide.",
 * counting takes "Count. Write the number.", a ten frame to fill takes "Draw counters to show
 * the number.". Every key is from the controlled library; nothing is composed here.
 */
/** The library key of a K-2 skill whose provider has not named one yet (never "Solve."). */
const SKILL_INSTRUCTION_FALLBACK = Object.freeze({
    count_objects: 'count-write', ten_frame_build: 'draw-count', base10_build: 'draw-blocks',
    compare_groups: 'check-groups', share_into_groups: 'ring-groups', number_bonds: 'missing',
});

function instructionKeyFor(q, words) {
    // An item that names its own library key (a skill whose task turns on a dealt option:
    // number_word_form, words to numeral or numeral to words) wins.
    if (q && typeof q.instructionKey === 'string' && INSTRUCTION_LIBRARY[q.instructionKey]) return q.instructionKey;
    if (words && words.instructionKey && !/^default-/.test(words.instructionKey)) return words.instructionKey;
    if (SKILL_INSTRUCTION_FALLBACK[q.skillId]) return SKILL_INSTRUCTION_FALLBACK[q.skillId];
    const f = String(q.printFormat || '');
    const cat = String(q.categoryId || '');
    if (/^column-add|add-facts/.test(f)) return 'add';
    if (/^column-sub|sub-facts/.test(f)) return 'subtract';
    if (/^column-mult|mult-facts/.test(f)) return 'multiply';
    if (/long-div|div-facts|bracket/.test(f)) return 'divide';
    if (q.answerType === 'ten-frame-build' || /ten-frame-build/.test(f)) return 'draw-count';
    if (cat === 'counting' && /^count_/.test(String(q.skillId || '')) && q.answerType === 'number') return 'count-write';
    // An item that prints its own "Check one box" is answered with a check mark, so a "Write the
    // answer." line above it would contradict it. The library has no bare "Check one box.", so
    // the neutral default holds the place until the skill's provider names its own key.
    if (/check one box/i.test(`${q.text || ''} ${q.printText || ''} ${q.visual || ''}`)) return 'default-solve';
    return (words && words.instructionKey) || 'default-write';
}

/**
 * Some legacy print branches leave a `<div>` open (the add word-problem visuals do). Inside a
 * sheet that swallows every following cell into this one, and the grid breaks. The legacy
 * markup cannot be fixed here (print-generate.js is frozen until its family migrates), so the
 * cell closes what it opened: the missing closers go at the end of the cell's own markup.
 */
function balanceDivs(html) {
    const open = (html.match(/<div\b/g) || []).length;
    const close = (html.match(/<\/div>/g) || []).length;
    return open > close ? html + '</div>'.repeat(open - close) : html;
}

/**
 * The legacy fact branch draws its own black number tab ("1" in every cell, because it is handed
 * one item at a time). The kit's grid already labels the cell (CL-10 / CL-30), so a second tab
 * inside the cell is dropped: one label per cell, in the kit's own place.
 */
const LEGACY_TAB_RE = /<span class="ws-tab" data-ws-label="tab" style="position:absolute;[^"]*">[^<]*<\/span>/g;
const legacyClean = (html) => balanceDivs(String(html).replace(LEGACY_TAB_RE, ''));

/** Registered K-2 templates that pack as one-symbol answers (a ten frame, a number track, a chart window). */
// 'short-division' (div_zero_in_quotient, wave 1 lane D): a one-digit bus stop is 46 mm tall and 60 mm
// wide, so fifteen stand on a page (3 x 5) where the standard ceiling stopped at twelve and left a
// strip of a fifth of the page empty.
const SHORT_TEMPLATES = new Set(['tenframe', 'seqstrip', 'chartwindow', 'short-division']);

/** A fact drawn across ("a ÷ b = ___"): the fact template in its horizontal notation. */
function isAcrossFact(q, template) {
    const p = (q.cell && q.cell.payload) || {};
    return template === 'fact' && (p.notation === 'horiz' || p.notation === 'horizontal');
}

/** PT 2.4 footprint classes: long procedures, one-symbol answers, word problems. */
function footprintClass(q, template, size) {
    const f = String(q.printFormat || '');
    // The word-work cell (every whole-number story) is MEASURED: small numbers stand in 2 columns,
    // wider work goes to the full-width group (practice.js splitWide), never a forced one column.
    if (template === 'word-work') return 'standard';
    if (size === 'spacious' || /word/.test(f)) return 'word';
    // The K-2 picture templates hold one small picture and one short answer: they pack like
    // one-symbol answers (2 x 4 and up), not like 6-per-page stacks.
    if (SHORT_TEMPLATES.has(template) || q.answerType === 'ten-frame-build') return 'short';
    // A horizontal fact ("24 ÷ 6 = ___") is one line with one short answer (critic round 2, H5:
    // six division facts filled a page, every cell 80% empty).
    if (isAcrossFact(q, template)) return 'short';
    // div_facts' Long-division and Fraction forms (payload `fact`): a recalled fact with one
    // short answer, no work rows - packed with the page's other fact forms, never as long work.
    if ((template === 'division' || template === 'equation') && q.cell && q.cell.payload && q.cell.payload.fact) return 'short';
    // The same holds for the kit's one-line equation with one box ("[ ] + 2 = 11"): 2 x 8 fits where
    // the dense standard ceiling stopped at 2 x 5 (kit lint PAGEFILL, 2026-10-02). The ÷ bracket
    // and fraction-bar notations are taller and keep the standard class.
    if (template === 'equation') {
        const en = String(((q.cell && q.cell.payload) || {}).notation || '');
        if (en !== 'bracket' && en !== 'fraction') return 'short';
    }
    const operands = (q.cell && q.cell.payload && q.cell.payload.operands) || [q.a, q.b];
    if (/long-div|long_div/.test(f) || template === 'division') return 'long';
    // (critic sizes r3 F3 / F4, H13: the long-multiplication grid draws its own partial rows, so its row's spare height is no
    // working space - only the legacy column-mult format, worked on blank paper, is a long procedure)
    if (/^column-mult/.test(f) && template !== 'long-multiplication' && Number(operands[1]) >= 10) return 'long';
    const stacked = template === 'stack' || template === 'fact' || /column|stack|facts|division/.test(f) || FACT_FORMAT_RE.test(f);
    const ans = String(typeof q.ans === 'object' ? '' : q.ans).trim();
    const oneSymbol = /^(?:\d{1,2}|[<>=]|[A-Za-z]|yes|no|true|false)$/i.test(ans);
    const written = ['number', 'text', 'multiple-choice', ''].includes(String(q.answerType || ''));
    if (!stacked && oneSymbol && written) return 'short';
    return 'standard';
}

/* ------------------------------------------------------------- the legacy cell's key */

const STAMP_RE = /<div class="ws-legacy-answer" data-ws-stamp="1"[^>]*>[\s\S]*?<\/span><\/div>/;
const SOLID_STYLE = 'font-weight:700;color:#000;';

/**
 * P8: the base-10 model a build item's key draws, {place: count}. `base10_regroup` shows the
 * mat AFTER the trade its prompt asks for (one ten fewer, ten ones more).
 */
function drawModelFor(q) {
    if (!q) return null;
    const target = Math.floor(Number(q && (q.target !== undefined ? q.target : q.ans)));
    if (!Number.isFinite(target) || target < 0) return null;
    const places = Array.isArray(q.places) && q.places.length ? q.places : (target >= 100 ? [100, 10, 1] : [10, 1]);
    const out = {};
    let rest = target;
    for (const p of places.slice().sort((a, b) => b - a)) { out[p] = Math.floor(rest / p); rest -= out[p] * p; }
    if (q.skillId === 'base10_regroup' && out[10] > 0 && out[1] !== undefined) { out[10] -= 1; out[1] += 10; }
    return out;
}

/** P8: `n` quick-draw symbols for one place (RP-31): a square, a stick or a circle. */
function quickDraw(place, n) {
    const sym = place === 100
        ? '<svg width="8mm" height="8mm" viewBox="0 0 10 10" style="display:block"><rect x="1" y="1" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1"/></svg>'
        : place === 10
            ? '<svg width="2.4mm" height="14mm" viewBox="0 0 4 24" style="display:block"><line x1="2" y1="1" x2="2" y2="23" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
            : '<svg width="4mm" height="4mm" viewBox="0 0 6 6" style="display:block"><circle cx="3" cy="3" r="2.2" fill="none" stroke="currentColor" stroke-width="0.9"/></svg>';
    return Array.from({ length: Math.max(0, n) }, () => sym).join('');
}

/**
 * AK-1 / AK-2 for a LEGACY cell: write the answer into the slot the pupil writes in, the way a
 * pupil would, instead of the stamp under the cell. The legacy markup has a handful of slot
 * shapes shared by many print branches; each is filled only when the cell holds EXACTLY ONE of
 * them and the answer has the matching shape, and nothing about any box, rule or width changes.
 * Anything else keeps the adapter's stamp (answer-key.js reports it as a gap), which is honest.
 * This is a bridge until the family's registered template draws its own key (P8).
 *
 * @returns {string|null} the filled html, or null when no slot could be filled with certainty
 */
export function legacyKeyFill(html, q, key, { ink = 'solid', shown = false } = {}) {
    // `ink: 'trace'` writes the value in the single grey (a Model or first Guided cell, INK-3);
    // the default is the pupil's solid ink of a key or of shown work (Error analysis).
    const INK_STYLE = ink === 'trace' ? 'font-weight:700;color:#949494;' : SOLID_STYLE;
    const inkAttr = ink === 'trace' ? 'trace' : 'solid';
    const raw = key && key.value !== undefined && key.value !== null && typeof key.value !== 'object' ? String(key.value) : '';
    const display = key && key.display !== undefined ? String(key.display) : raw;
    if (!raw && !display) return null;
    const digits = raw.replace(/,/g, '').trim();

    // P8 0a. Boxed slots, one per blank (a fact family's four facts, the empty cells of a
    // number strip, a hundred-chart window's one gap): each box gets its own answer (AK-2). The
    // answers come from `q.keyParts` when the generator names them (its `q.ans` has to stay one
    // number for the single-answer checkers), else from an array key, else from the key itself
    // (one box) or its comma list (several).
    const boxSlots = html.match(/<span class="blank-box" data-ws-slot="[^"]*" data-ws-shape="box"[^>]*><\/span>/g) || [];
    if (boxSlots.length >= 1) {
        // a number family's boxes, in reading order (each equation's missing places, left to right)
        const nf = q && q.numberFamilyData && Array.isArray(q.numberFamilyData.equations) && Array.isArray(q.numberFamilyData.missingPositions)
            ? q.numberFamilyData.equations.flatMap((eq, i) => [...(q.numberFamilyData.missingPositions[i] || [])].sort((x, y) => x - y).map((p) => eq.nums[p]))
            : null;
        const parts = (nf ? nf.map(String) : Array.isArray(q && q.keyParts) ? q.keyParts.map(String)
            : key && Array.isArray(key.value) ? key.value.map(String)
                : boxSlots.length === 1 ? [display || raw] : raw.split(','))
            .map((t) => String(t).trim()).filter((t) => t !== '');
        if (parts.length === boxSlots.length) {
            let k = 0;
            return html.replace(/(<span class="blank-box" data-ws-slot="[^"]*" data-ws-shape="box"[^>]*>)(<\/span>)/g,
                (m, open, close) => `${open.replace(/>$/, ` data-ws-ink="${inkAttr}">`)}<b style="${INK_STYLE}">${escText(parts[k++])}</b>${close}`);
        }
    }

    // P8 0b. A stacked answer row drawn by the operations generator (`_wsStack`): one box per
    // digit track, marked `data-ws-shape="boxes"`, filled right-aligned (VA-3).
    const boxRows = html.match(/<div data-ws-slot="answer" data-ws-shape="boxes"[^>]*>[\s\S]*?<\/div>/g) || [];
    if (boxRows.length === 1 && /^\d+$/.test(digits)) {
        const row = boxRows[0];
        const boxes = row.match(/<span data-ws-box="1"[^>]*><\/span>/g) || [];
        if (boxes.length >= digits.length) {
            let k = 0;
            const skip = boxes.length - digits.length;
            const filled = row
                .replace(/^<div data-ws-slot="answer" data-ws-shape="boxes"/, `<div data-ws-slot="answer" data-ws-shape="boxes" data-ws-ink="${inkAttr}"`)
                .replace(/<span data-ws-box="1"([^>]*)><\/span>/g, (m, attrs) => {
                    const d = k >= skip ? digits[k - skip] : '';
                    k++;
                    return d ? `<span data-ws-box="1"${attrs.replace(/height:1\.15em;/, 'height:1.15em;line-height:1.15em;')}><b style="${INK_STYLE}font-size:0.8em;">${d}</b></span>` : m;
                });
            return html.replace(row, filled);
        }
    }

    // P8 0c. A place-value quick-draw mat (base-10 build): the key DRAWS the model the pupil
    // draws — sticks for tens, small squares for hundreds, circles for ones — in the same zones,
    // instead of restating the target number under it (AK-1, AK-4).
    if (/class="ws-draw-mat" data-ws-slot="answer" data-ws-shape="draw"/.test(html)) {
        const model = drawModelFor(q);
        if (model) {
            let out = html.replace('class="ws-draw-mat" data-ws-slot="answer" data-ws-shape="draw"',
                `class="ws-draw-mat" data-ws-slot="answer" data-ws-shape="draw" data-ws-ink="${inkAttr}"`);
            for (const place of Object.keys(model)) {
                const zoneRe = new RegExp(`(<div data-ws-zone="${place}" style="[^"]*")(><\\/div>)`);
                out = out.replace(zoneRe, (m, open, close) => `${open.replace(/"$/, ';display:flex;flex-wrap:wrap;align-content:flex-start;justify-content:center;gap:1.2mm;padding:2mm;box-sizing:border-box;"')}>${quickDraw(Number(place), model[place])}</div>`);
            }
            return out;
        }
    }

    // P8 0d. An empty ten frame to draw in: the key fills it with solid counters, left to
    // right, top row first, the first frame full before the second is started (RP-11).
    const frames = html.match(/<svg class="ws-tenframe"[^>]*>[\s\S]*?<\/svg>/g) || [];
    if (frames.length && /^\d+$/.test(digits) && /data-ws-shape="draw"/.test(html)) {
        let left = Math.min(Number(digits), frames.length * 10);
        let out = html.replace(/(data-ws-slot="answer" data-ws-shape="draw")/, `$1 data-ws-ink="${inkAttr}"`);
        for (const fr of frames) {
            const n = Math.min(10, left);
            left -= n;
            let dots = '';
            for (let i = 0; i < n; i++) {
                const cx = 5 + (i % 5) * 10, cy = 5 + Math.floor(i / 5) * 10;
                dots += `<circle cx="${cx}" cy="${cy}" r="3.4" fill="currentColor"/>`;
            }
            out = out.replace(fr, fr.replace(/<\/svg>$/, `${dots}</svg>`));
        }
        return out;
    }

    // 1. A stacked answer row: one `.blank` per digit track, filled right-aligned (VA-3).
    const stacks = html.match(/<div class="stack-answer"[^>]*>[\s\S]*?<\/div>/g) || [];
    // 1a. The same row with a printed point (decimals in columns): the digits line up on the point, every place after it filled
    // (4.18 + 6.32 is written 10.50). Right-aligned without the point, the key wrote 5.2 + 4.8 = 10 as "1.0".
    const pointRow = stacks.length === 1 && /data-ws-point="1"/.test(stacks[0]);
    if (pointRow) {
        const row = stacks[0];
        const [left, right] = row.split(/<span class="digit" data-ws-point="1">/);
        const count = (s) => (s.match(/<span class="blank"[^>]*><\/span>/g) || []).length;
        const nInt = count(left), nDec = count(right);
        const [ip, fp = ''] = digits.split('.');
        if (!/^\d+(?:\.\d+)?$/.test(digits) || ip.length > nInt || fp.length > nDec) return null;
        const chars = (ip.padStart(nInt, ' ') + fp.padEnd(nDec, '0')).split('');
        let k = 0;
        return html.replace(row, row.replace(/<span class="blank"([^>]*)><\/span>/g, (m, attrs) => {
            const d = chars[k++].trim();
            return d ? `<span class="blank"${attrs} data-ws-ink="${inkAttr}" style="${INK_STYLE}">${d}</span>` : m;
        }));
    }
    if (stacks.length === 1 && /^\d+$/.test(digits)) {
        const row = stacks[0];
        const blanks = row.match(/<span class="blank"[^>]*><\/span>/g) || [];
        if (blanks.length >= digits.length) {
            let k = 0;
            const skip = blanks.length - digits.length;
            const filled = row.replace(/<span class="blank"([^>]*)><\/span>/g, (m, attrs) => {
                const d = k >= skip ? digits[k - skip] : '';
                k++;
                return d ? `<span class="blank"${attrs} data-ws-ink="${inkAttr}" style="${INK_STYLE}">${d}</span>` : m;
            });
            return html.replace(row, filled);
        }
    }

    // 2. A vertical fact's open write row: three tracks under the rule, digits right-aligned.
    const factRows = html.match(/<span class="ws-fact-write" style="([^"]*)"><\/span>/g) || [];
    if (factRows.length === 1 && /^\d+$/.test(digits)) {
        const style = /style="([^"]*)"/.exec(factRows[0])[1];
        const h = (/height:\s*([\d.]+mm)/.exec(style) || [])[1] || '8mm';
        // The write row spans the stack's own tracks: one digit per track, right-aligned, so a
        // two-digit sum of one-digit addends puts its tens digit in the operator's track instead
        // of wrapping to a new row (the pupil page has no other place for it, AK-1).
        const at = html.indexOf(factRows[0]);
        const tracks = [...html.slice(0, at).matchAll(/grid-template-columns:\s*repeat\((\d+),/g)].map((m) => Number(m[1])).pop() || 3;
        if (digits.length > tracks) return null;
        const cells = digits.padStart(tracks, ' ').split('').map((d) => `<span data-ws-ink="${inkAttr}" style="height:${h};line-height:${h};display:flex;align-items:center;justify-content:center;${INK_STYLE}">${d.trim()}</span>`).join('');
        return html.replace(factRows[0], cells);
    }

    // 2b. A horizontal equation's own write slot ("36 ÷ 4 = ____"): one empty `.ws-slot` line or
    // box, the value written on it.
    const eqSlots = html.match(/<span class="ws-slot" data-ws-shape="(?:line|box)"[^>]*><\/span>/g) || [];
    if (eqSlots.length === 1 && display && /style="[^"]*"><\/span>$/.test(eqSlots[0])) {
        return html.replace(eqSlots[0], eqSlots[0].replace(/"><\/span>$/, `;display:inline-flex;align-items:flex-end;justify-content:center;" data-ws-ink="${inkAttr}"><b style="${INK_STYLE}line-height:1;">${escText(display)}</b></span>`));
    }

    // 3. One "Answer:" line: a label, then a ruled blank that stretches (28+ print branches).
    const lineRe = /(Answer:\s*<\/span>\s*<span style="[^"]*border-bottom:[^"]*">)(?:&nbsp;|\s)*(<\/span>)/g;
    const lines = html.match(lineRe) || [];
    if (lines.length === 1 && display) {
        const fl = /^(\d+)\s*\/\s*(\d+)$/.exec(display.trim());
        const v = fl ? `<span class="mq-frac" style="font-size:1em;"><span>${fl[1]}</span><span>${fl[2]}</span></span>` : escText(display);
        return html.replace(lineRe, (m, open, close) => `${open}<b data-ws-ink="${inkAttr}" style="${INK_STYLE}">${v}</b>${close}`);
    }

    // 3b. ONE empty inline write place with no "Answer:" label - a ruled underline ("Perimeter =
    // ____ units", a question's own answer rule, a bar-graph answer rule) or the empty box between
    // two fractions: the value is written ON it (AK-1), so the key is a facsimile and Error
    // analysis can show the pupil's work in the pupil's own slot (critic round 4: these skills
    // had no Check it page at all).
    const openRe = /(<(span|div) style="([^"]*(?:border-bottom:\s*2px solid #000|border:\s*2px solid #000)[^"]*)">)(?:&nbsp;|\s)*(<\/\2>)/g;
    const opens = html.match(openRe) || [];
    // Shown work only (`shown`): a key keeps its answer stamp until the cell names its slot, so
    // the pupil page and the key count the same answer places (AK-4).
    if (shown && opens.length === 1 && display && !/Answer:/.test(html) && display.length <= 24) {
        // a fraction is written stacked over its bar, never with a slash (TY-7); the place is at
        // least 14 mm wide (SL-1)
        const fm = /^(\d+)\s*\/\s*(\d+)$/.exec(display.trim());
        const val = fm ? `<span class="mq-frac" style="font-size:1em;"><span>${fm[1]}</span><span>${fm[2]}</span></span>` : escText(display);
        return html.replace(openRe, (m, open, tag, style, close) => `<${tag} style="${style};text-align:center;min-width:14mm;" data-ws-ink="${inkAttr}"><b style="${INK_STYLE}">${val}</b>${close}`);
    }

    // 4. The K-2 check-box list: the box beside the answer's label gets a check mark (AK-2).
    const want = [q && q.printAnswer, raw, `Group ${raw}`].filter(Boolean).map((s) => String(s).trim().toLowerCase());
    const tickRe = /(<span style="min-width:6\.5em;">)([^<]+)(<\/span><span style="display:inline-block;width:1\.15em;height:1\.15em;[^"]*")(><\/span>)/g;
    const ticks = [...html.matchAll(tickRe)];
    const hits = ticks.filter((m) => want.includes(m[2].trim().toLowerCase()));
    if (ticks.length >= 2 && hits.length === 1) {
        const target = hits[0][0];
        const checked = target.replace(tickRe, (m, a, label, b, c) =>
            `${a}${label}${b.replace(/"$/, `;display:inline-flex;align-items:center;justify-content:center;line-height:1;${INK_STYLE}"`)} data-ws-ink="${inkAttr}">✓</span>`);
        return html.replace(target, checked);
    }
    return null;
}

/**
 * The number sentence a skill's provider asks for under its picture (`strings.sentence(q)` ->
 * {parts: ['20', '÷', '5', '=', '4'], blanks: [0, 2, 4]}), or null.
 */
function sentenceOf(q) {
    try {
        const p = getProvider(q.categoryId || '', q.skillId || '');
        const str = typeof p.strings === 'function' ? p.strings({ categoryId: q.categoryId, skillId: q.skillId, q }) : p.strings;
        const s = str && typeof str.sentence === 'function' ? str.sentence(q) : null;
        return s && Array.isArray(s.parts) && s.parts.length ? s : null;
    } catch (e) { return null; }
}

/** The sentence as write lines: every blank an ungraded line the key fills (the picture's answer is the scored slot). */
function sentenceHtml(sf, c, ink) {
    const blanks = new Set(sf.blanks || []);
    // The key writes the sentence; a traced (Model / worked) cell writes it in trace grey.
    const mode = ink === 'trace' ? 'trace' : c.state === 'answered' ? 'solid' : '';
    return `<div class="mq-sframe">${sf.parts.map((p, i) => {
        if (!blanks.has(i)) return `<span>${escText(String(p))}</span>`;
        const v = mode ? escText(String(p)) : '';
        return `<span class="ws-line${mode === 'trace' ? ' ws-trace' : ''}" data-ws-slot="sf-${i}" data-ws-shape="line" data-ws-graded="0"${v ? ` data-ws-ink="${mode}"` : ''} style="--w:${Math.max(14, String(p).length * 6 + 8)}mm">${v}</span>`;
    }).join('')}</div>`;
}

/**
 * D1 (wave 1 lane D round 4): a legacy cell that answers in its own option list - the
 * multi-select print branch's `.opt-list` ("Circle ALL sums that equal 1") - when the question
 * says which options are right, so its key can ring them.
 */
function selfAnswering(html, q) {
    return /<div class="opt-list[^"]*">/.test(html) && Array.isArray(q && q.options) && q.options.some((o) => o && o.correct);
}

/** The option list as the cell's one slot; `ink` rings the right options (the key, or traced). */
function markOptions(html, q, ink) {
    const out = html.replace(/<div class="(opt-list[^"]*)">/, '<div class="$1" data-ws-slot="answer" data-ws-shape="open">');
    if (!ink) return out;
    const style = ink === 'trace' ? 'font-weight:700;color:#949494;' : SOLID_STYLE;
    let i = 0;
    return out.replace(/<span class="opt">([\s\S]*?)<\/span>(?=<span class="opt">|<\/div>)/g, (m, inner) => {
        const o = q.options[i++];
        if (!o || !o.correct) return m;
        // (r11, merged answer-key options INK-31) the ring is the answer and the printed option a
        // given: no inner element the pupil page lacks, or the key would ink the option's text too
        return `<span class="opt" data-ws-ink="${ink}" style="outline:0.6mm solid currentColor;outline-offset:0.8mm;border-radius:999px;${style}">${inner}</span>`;
    });
}

/**
 * D10 (wave 1 lane D round 4, LESSONS L1): a number family (+/- or x/÷) is drawn on paper by the
 * kit's `number-family` cell, sized from the sheet's metrics, instead of the legacy branch's fixed
 * px (which printed the same 2 x 2 at S as at L). The screen hosts are not affected.
 */
function numberFamilySpec(q) {
    const d = q && q.numberFamilyData;
    if (!d || !/^number-family-(add-sub|mult-div)$/.test(String(q.printFormat || '')) || !hasCell('number-family')) return null;
    if (!Array.isArray(d.equations) || !Array.isArray(d.missingPositions) || d.equations.some((e) => !e || !Array.isArray(e.nums) || e.nums.length !== 3)) return null;
    return {
        template: 'number-family',
        payload: {
            nums: [d.a, d.b, d.c].filter((v) => v !== undefined && v !== null),
            eqs: d.equations.map((e) => ({ nums: e.nums.slice(), op: e.op })),
            miss: d.equations.map((_, i) => (Array.isArray(d.missingPositions[i]) ? d.missingPositions[i].slice() : [])),
        },
    };
}

/* ============================================================= S2 · the supports model */

/**
 * The supports one item COULD carry (design/SUPPORTS.md §S2): the render-time values of its
 * skill's unified `support` set that this item's cell can draw. null when there are none. The item
 * is measured with all of them (the worst case); the allocator later says which it draws, and the
 * rest are drawn invisibly, so the geometry never changes between measurement and print.
 */
function supportPlanFor(sk, q, template, size, mix = null) {
    if (!sk || !q || !q.cell || template === 'legacy') return null;
    let def = null;
    try { def = optionsFor(sk.categoryId, sk.skillId).find((d) => d.id === 'support' && d.supportsModel) || null; } catch (e) { def = null; }
    if (!def) return null;
    const o = normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {});
    let chosen = (Array.isArray(o.support) ? o.support : []).filter((v) => def.render.includes(v));
    if (!chosen.length) return null;
    const p = q.cell.payload || {};
    // Facts card F2 (owner 2026-11-07; critic laned-restart r4 R4-2): div_facts' array is a TRUE array, offered only
    // while every dividend of the section is 50 or less (the options' reach, skill-options.js divFactsMaxDividend); past
    // it the support is not drawn on any fact (arrayDropNote names them in the fits line). Kept, it is drawn on EVERY
    // fact in one frame for the section: the largest divisor's columns by the band's top quotient's rows.
    const divArr = sk.categoryId === 'division' && sk.skillId === 'div_facts' && opKey(p.op) === '/' && chosen.includes('array');
    const arrayOff = divArr && divFactsMaxDividend(o) > DIV_ARRAY_MAX;
    // (dropped, it is no alternative either: the clashing supports are dealt as if it had not been ticked)
    if (arrayOff) chosen = chosen.filter((x) => x !== 'array');
    if (!chosen.length) return null;
    const frameP = divArr && !arrayOff ? Object.assign({}, p, { arrayFrame: true }) : p;
    let worst = chosen.filter((id) => !(arrayOff && id === 'array') && canDraw(id, frameP, template));
    if (!worst.length) return null;
    // Section by section across a page of several sections, a section only ever carries ITS
    // alternative (supports.js deals mixKey % alternatives), so that is all it keeps room for.
    const mixMode = n_mix(mix) || o.mix || 'section';
    if (mix && mix.count >= 2 && mixMode === 'section') {
        const alts = alternativesOf(chosen);
        if (alts.length > 1) {
            const alt = alts[(Number.isFinite(mix.alt) ? mix.alt : mix.key) % alts.length];
            worst = worst.filter((x) => alt.includes(x));
            if (!worst.length) return null;
        }
    }
    const need = Object.fromEntries(worst.map((id) => [id, supportNeeds(id, p, template)]));
    const touch = worst.some((x) => TOUCH_IDS.includes(x));
    // Touch dots need 24 pt digits: a stack or a sentence at M / S is drawn at L (owner ruling); a
    // fact takes the fact ladder, capped at 6 columns (24 pt) by its footprint.
    // (critic laned-restart r4 SCC-T10, one geometry a page: the sub-sections of a support split share the page, so when
    // ANY of its alternatives carries touch dots every sub-section is drawn at that size - one digit size, one answer place)
    const splitTouch = mix && Number.isFinite(mix.alt) && chosen.some((x) => TOUCH_IDS.includes(x) && canDraw(x, p, template));
    const forceL = (touch || splitTouch) && template !== 'fact' && (SIZES[size] || SIZES.L).digitPt < TOUCH_MIN_PT;
    const extra = {};
    const op = opKey(p.op);
    if (op === '*' && Array.isArray(o.constant)) {
        const a = Number(p.a), b = Number(p.b), cs = o.constant;
        if (cs.includes(a) !== cs.includes(b)) extra.table = cs.includes(a) ? a : b;
    }
    // ÷: the tally row is the same length for every item of the section: 12 on a 12s set.
    if (op === '/') extra.tally = Number(o.band) >= 144 ? 12 : 10;
    if (divArr && !arrayOff && worst.includes('array')) extra.arrayFrame = { cols: extra.tally, rows: Math.max(1, divFactsMaxDividend(o) / extra.tally) };   // (facts card §5.9: landscape, the divisor's rows)
    return {
        chosen, worst, need, forceL, extra,
        cover: o.cover || 'whole', mix: o.mix || 'section',
    };
}

/**
 * S2: one section of one skill whose ticked supports clash, mixed by section, split into one
 * sub-section per alternative (dealt like a grouped section: counts by share, or a page shared).
 */
function splitBySupports(sec, gi, n) {
    if (sec.group || !sec.skills || sec.skills.length !== 1) return [sec];
    const sk = sec.skills[0];
    let def = null;
    try { def = optionsFor(sk.categoryId, sk.skillId).find((d) => d.id === 'support' && d.supportsModel) || null; } catch (e) { def = null; }
    if (!def) return [sec];
    const o = normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {});
    if ((n.mix || o.mix || 'section') !== 'section') return [sec];
    // (facts card F2: div_facts' array past dividends of 50 is drawn nowhere, so it makes no sub-section of its own)
    const arrOff = sk.categoryId === 'division' && sk.skillId === 'div_facts' && divFactsMaxDividend(o) > DIV_ARRAY_MAX;
    const chosen = (Array.isArray(o.support) ? o.support : []).filter((v) => def.render.includes(v) && !(arrOff && v === 'array'));
    const alts = alternativesOf(chosen);
    // Up to four alternatives. A page-driven split is checked once its parts are measured (buildSheet
    // undoes it when one row of each does not fit a page, or when it holds fewer problems than the
    // one section). Beyond four the alternatives are dealt in blocks inside the one section.
    if (alts.length < 2 || alts.length > 4) return [sec];
    // Lane D R4c (L-DENSITY PG-23, the fade packet: div_facts --fade packet --pages 3, S / M / L): a FADED sheet of
    // several pages is not split. The parts flow on one after another, so the first part filled page 1, the second
    // took page 2 with one row of the third, and the third's last problems ran onto page 3 alone (1-2 problems, at
    // every count: a part's capacity is its share of one page). Unsplit, the one section is dealt page by page in
    // whole rows (the Auto fill), and its alternatives fall in blocks down the packet as the supports fade.
    if ((n.coverage || o.cover) === 'fade' && (Number(sec.pages) || 1) > 1) return [sec];
    const k = alts.length;
    const counts = sec.count ? alts.map((_, i) => Math.floor(sec.count / k) + (i < sec.count % k ? 1 : 0)) : null;
    return alts.map((_, i) => Object.assign({}, sec, {
        count: counts ? counts[i] || null : null,
        group: { id: `sup${gi}`, share: 1 / k },
        supportAlt: i,
    })).filter((x) => !counts || x.count);
}

/** Facts card F2: is div_facts' array asked for this item's section and NOT drawn (a dividend past 50)? */
function arrayDroppedFor(sk, q) {
    if (!sk || sk.categoryId !== 'division' || sk.skillId !== 'div_facts' || !q || !q.cell) return false;
    const p = q.cell.payload || {};
    if (opKey(p.op) !== '/') return false;
    const o = normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {});
    return (Array.isArray(o.support) ? o.support : []).includes('array') && divFactsMaxDividend(o) > DIV_ARRAY_MAX;
}
/** The fits line's words for the facts that carry no array (facts card F2), each named as it prints. */
function arrayDropNote(items) {
    const facts = [];
    let o = null;
    for (const it of items || []) {
        if (!it || !it.arrayDropped) continue;
        const p = (it.q && it.q.cell && it.q.cell.payload) || {};
        const a = p.a !== undefined ? p.a : p.dividend, b = p.b !== undefined ? p.b : p.divisor;
        if (a === undefined || b === undefined) continue;
        const t = `${a} ÷ ${b}`;
        if (!facts.includes(t)) facts.push(t);
        if (!o && it.skillRef) o = normalizeOptions('division', 'div_facts', it.skillRef.opts || {});
    }
    if (!facts.length) return '';
    return `Array support not drawn: every dividend must be ${DIV_ARRAY_MAX} or less (these tables go to ${divFactsMaxDividend(o || {})}). No array on ${facts.join(', ')}.`;
}

/**
 * Facts card F4: one faded section of k >= 2 pages and one skill with supports, as k one-page sections, page j carrying
 * the supports of fade level fadeLevel(j, k) (3 all, 2 the light part, 1 none) - every problem of a page alike, so the
 * packet never adds help back (L-FADE-ORDER). A level whose supports clash keeps its fullest alternative. null: not a
 * faded packet.
 */
function fadeStages(sec, n) {
    if (!sec || sec.group || !sec.skills || sec.skills.length !== 1 || sec.count) return null;
    const k = Math.floor(Number(sec.pages) || 1);
    if (k < 2) return null;
    const sk = sec.skills[0];
    let def = null;
    try { def = optionsFor(sk.categoryId, sk.skillId).find((d) => d.id === 'support' && d.supportsModel) || null; } catch (e) { def = null; }
    if (!def) return null;
    const o = normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {});
    if ((n.coverage || o.cover) !== 'fade') return null;
    // (div_facts' array past dividends of 50 is not drawn at all: it takes no stage of its own)
    const arrOff = sk.categoryId === 'division' && sk.skillId === 'div_facts' && divFactsMaxDividend(o) > DIV_ARRAY_MAX;
    const chosen = (Array.isArray(o.support) ? o.support : []).filter((v) => def.render.includes(v) && !(arrOff && v === 'array'));
    if (!chosen.length) return null;
    const stage = (level) => {
        const alts = alternativesOf(fadeTo(chosen, level));
        return alts.length ? alts.reduce((a, b) => (b.length > a.length ? b : a)) : [];
    };
    // (owner 2026-11-08, div_facts r5 R5-6: div_facts' packet prints one answer form - the fact over its line - with the fact
    // left-anchored at one x, and its rows are never stretched past what they hold: `divFade`, `noStretch`)
    const divFade = sk.categoryId === 'division' && sk.skillId === 'div_facts';
    // (the bare last stage at S takes the supports-off page's 4 columns: left-anchored S facts in a third of the page left
    // a 37-42 % band right of the line, H13)
    // (and keeps the page's row fill - its line sits at the cell foot, so the taller row is writing room, not an H13 band;
    // 12 unstretched S rows used 28 % of the page, PG-23, and a larger count breaks DN-2's half-of-the-fullest-page)
    const bareCols = (j) => (divFade && n.size === 'S' && (!sec.columns || sec.columns === 'auto') && !stage(fadeLevel(j, k)).length ? { columns: 4, noStretch: false } : {});
    const out = Array.from({ length: k }, (_, j) => Object.assign({}, sec, divFade ? { divFade: true, noStretch: true } : {}, bareCols(j), {
        pages: 1,
        fadeStage: fadeLevel(j, k),
        skills: [Object.assign({}, sk, { opts: Object.assign({}, sk.opts || {}, { support: stage(fadeLevel(j, k)), cover: 'whole' }) })],
    }));
    // (critic r7 R7-2, ws-empty-band EB-GAP: the bare stage of a packet whose facts start under the number tab at L keeps the
    // packet's one fact-to-line gap - the line follows the fact, factFade - and its rows are the footprint and 1.1 x room up
    // to the supports-off page's ceiling (DN-1's 36 / 24 / 20), so page 3 holds what the Independent page of bare facts holds)
    for (const s of out) {
        if (!s.divFade || stage(s.fadeStage).length || !divUnderTabSection(s, n.size)) continue;
        s.divBareUnderTab = true;
        s.noStretch = 1.1;
        if (s.dense === true) s.dense = { S: 36, M: 24, L: 20 };
    }
    return out;
}

/** The sheet-level mix, when the request sets one. */
const n_mix = (mix) => (mix && mix.sheet) || null;

/** A fact cell spec for a two-number fact the legacy path draws, when its skill ticks a support. */
const KIT_OP = { '+': '+', '-': '-', '−': '-', '×': '*', 'x': '*', '*': '*', '÷': '/', '/': '/' };
function supportFactSpec(sk, q) {
    if (!sk || !q || !Number.isInteger(Number(q.a)) || !Number.isInteger(Number(q.b)) || !KIT_OP[q.op]) return null;
    if (q.notation === 'fraction' || String(q.a).length > 2 || String(q.b).length > 2 || (q.answerType && q.answerType !== 'number')) return null;
    let def = null;
    try { def = optionsFor(sk.categoryId, sk.skillId).find((d) => d.id === 'support' && d.supportsModel) || null; } catch (e) { def = null; }
    if (!def) return null;
    const o = normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {});
    if (!(Array.isArray(o.support) ? o.support : []).some((v) => def.render.includes(v))) return null;
    const op = KIT_OP[q.op];
    return { template: 'fact', payload: { a: Number(q.a), b: Number(q.b), op, notation: q.notation === 'across' ? 'horiz' : 'vertical', digits: 2 } };
}

/**
 * Deal the supports over a sheet's items (supports.js allocateSupports), in page order, grouped
 * by section (a Mixed practice shelf is its pool). Writes each item's box, which its draw reads.
 */
function allocateHostSupports(items, n) {
    const list = items.filter((it) => it && it.supportsBox && it.supportsBox.plan);
    if (!list.length) return;
    // A More Practice set's letters are ONE sheet (coordinator, 2026-09-25): a skill fades down the
    // whole set, and its section is dealt across the letters, A before B.
    // (facts card F4: each stage of a faded packet is a section of its own with its own supports, so it is dealt apart)
    const skillKey = (it) => (it.supportsBox && it.supportsBox.stage ? `${it.skill}@fade${it.supportsBox.stage}` : it.skill);
    const chosen = {}, cover = {}, mix = {};
    for (const it of list) {
        const pl = it.supportsBox.plan;
        chosen[skillKey(it)] = pl.chosen;
        cover[skillKey(it)] = n.coverage || pl.cover;
        mix[skillKey(it)] = n.mix || pl.mix;
    }
    // A section is a section of the sheet (every More Practice letter of it), or a Mixed practice
    // pool.
    const keys = new Map();
    const keyOf = (it) => {
        const k = it.pool !== undefined && it.pool !== null ? `p${it.pool}` : `s${it.section || 0}`;
        if (!keys.has(k)) keys.set(k, keys.size);
        return keys.get(k);
    };
    const alloc = allocateSupports(list.map((it) => ({
        section: keyOf(it), skill: skillKey(it), can: it.supportsBox.plan.worst, need: it.supportsBox.plan.need, mixKey: it.supportsBox.mixKey,
    })), chosen, { coverage: cover, mix });
    list.forEach((it, i) => {
        const b = it.supportsBox;
        const r = alloc[i];
        // Everything the item could carry that it does not draw is reserved (drawn invisibly).
        const reserve = b.plan.worst.filter((x) => !r.on.includes(x));
        b.cur = Object.assign({}, b.plan.extra, { on: r.on, reserve });
        b.level = r.level;
    });
}

/**
 * Turn one generated question into a host item: the question carrying its cell spec, a draw
 * function (the SAME one for the pupil page, the key and the measurement), the key, and the
 * class tokens the role writes onto the cell.
 */
/** F7 (live-fix 2026-11-13): a rounding lesson's Practice cells centre their one line (print-sheet buildLesson tagSheets). */
/** F5 (live-fix 2026-11-13): a lesson's Mixed / Practice fact and count cells centre down a row sized for a taller kind. */
const MIXED_FACT_CSS = '<style data-mq-lmixfact>.ws-page:is([data-ws-sheet="lesson-mixed"],[data-ws-sheet="lesson-practice"]) .ws-grid>.ws-cell:is([data-ws-cell="fact"],[data-ws-cell="counters"]){justify-content:center !important}</style>';
/** live-pm r2 (critic lf-engine-live-pm findings 1, 2, 4, 5): EVERY cell of a lesson's Practice / Mixed page centres its
 *  content down a row sized for a taller kind - equation and missing-factor cells (53 % band), word problems at S (37 %),
 *  rounding cells on Mixed (not reached by the Practice-only rule above), fact cells at S Practice (47 %). `safe` keeps a
 *  full cell top-anchored; a library lesson's pages only (a detailed lesson keeps its own, byte-identical). */
const LESSON_PM_SEL = '.ws-page:is([data-ws-sheet="lesson-mixed"],[data-ws-sheet="lesson-practice"]) .ws-grid>.ws-cell';
// (a fact over its answer line - `.ws-eq-below`, div_facts in a tall row - takes the owner's "under" look, 2026-11-08: the
// line at the foot of the cell, the room above it the writing room, no empty band: S Practice 47 %)
const LESSON_PM_CENTRE_CSS = `<style data-mq-lpmcentre>${LESSON_PM_SEL}:not(.blankrun){justify-content:safe center !important}`
    + `${LESSON_PM_SEL}>.ws-eq-below[data-ws-across]:not([data-ws-notation]){flex:1 1 auto;align-self:stretch}`
    + `${LESSON_PM_SEL}>.ws-eq-below[data-ws-across]:not([data-ws-notation])>[data-ws-slot]{margin-top:auto}`
    // (TAB-CLEAR, finding 4: the number tab >= 2 mm clear of the ink. A Mixed row is sized to its content, and at L the
    // place-value cells ("T|O 78 -> __" runs the cell's width; the T O heads of an identify cell sit in the tab's corner) start
    // under the tab - at M / S they clear it sideways, and a 22 mm row has no room to drop them. Practice rows are tall:
    // their centred content clears the tab already.)
    + `.ws-page.ws-L[data-ws-sheet="lesson-mixed"] .ws-grid>.ws-cell:has(>.ws-tab)>.pv-cell{margin-top:calc(var(--ws-tab, 5mm) - 0.5mm)}</style>`;
// (CL-4b, L-TOPSTART - lf-ops sizes 2026-12-31: a long multiplication is written DOWN from its two numbers, so its Practice cell starts
// at the top of its box like every other page's; the working goes under it. Carried only by a page that draws one.)
const LESSON_LONGMULT_TOP_CSS = `<style data-mq-lpmtop>${LESSON_PM_SEL}[data-ws-cell="long-multiplication"]:not(.blankrun){justify-content:flex-start !important}`
    // (H13: 2.6 mm more over it, inside L-TOPSTART's 3 mm, so the working room under it is not a third of the cell)
    + `${LESSON_PM_SEL}[data-ws-cell="long-multiplication"]:not(.blankrun)>:not(.ws-tab){margin-top:2.6mm}</style>`;
const ROUND_PRACTICE_CSS = '<style data-mq-lpracround>.ws-page[data-ws-sheet="lesson-practice"] .ws-grid>.ws-cell:has(>.pv-round1){justify-content:center !important}</style>';

/**
 * CL-4b per SECTION (owner ruling 2026-10-24; VA-10, AX-4): when any stack of a section regroups,
 * every stack of the section is told so (`sectionWriteAbove`), and each one that draws a regroup
 * row is centred like the regrouping ones - the cells of a row start together, and where an item
 * sits never gives away whether it regroups. Called once a section's items are dealt.
 */
export function markSectionWriteAbove(items) {
    const stacks = (items || []).filter((it) => it && it.q && it.q.cell && it.q.cell.template === 'stack' && it.q.cell.payload);
    const any = stacks.some((it) => stackRegroups(it.q.cell.payload));
    // F6 (live-fix 2026-11-13, H15): the section's sums carry no higher than `carryTop`, so no stack of it draws a carry
    // box over a place none of them reaches (the hundreds box over sums < 100 was a dead part the key never filled).
    const carryTop = Math.max(0, ...stacks.map((it) => stackCarryTop(it.q.cell.payload)));
    for (const it of stacks) it.q.cell.payload = Object.assign({}, it.q.cell.payload, { sectionWriteAbove: any || undefined }, carryTop > 0 && it.q.cell.payload.op === '+' ? { carryTop } : {});
    return items;
}

function hostItem(g, sectionIndex, size, { supports: withSupports = true, mix = null } = {}) {
    const q0 = g.q;
    // S2: a legacy-drawn fact (sub_facts' vertical fact) that carries supports is drawn by the kit's
    // fact template, which can draw them - the same upgrade the old fact cue made in the generator.
    const resolved = kitCellSpec(q0) || numberFamilySpec(q0) || (withSupports ? supportFactSpec(g.skill, q0) : null);
    const q = Object.assign({}, q0);
    let template;
    if (resolved) {
        template = resolved.template;
        // (`cellPayload` on a lesson's ref whose cell is built here, not by its generator: a times-table lesson's facts)
        q.cell = { template, payload: !q0.cell && g.skill && g.skill.cellPayload ? Object.assign({}, resolved.payload, g.skill.cellPayload) : resolved.payload, v: 1 };
    } else {
        template = 'legacy';
        const cls = getSkillPrintSize(q0.skillId || '', q0.printFormat || '');
        q.cell = { template: 'legacy', v: 1 };
        q.__sizeCategory = cls;
        q.__factLike = FACT_FORMAT_RE.test(String(q0.printFormat || '')) || /^(add|sub|mult|div)_facts$/.test(String(q0.skillId || ''));
    }
    const legacy = template === 'legacy';
    const printSize = getSkillPrintSize(q0.skillId || '', q0.printFormat || '');
    // S2: the supports this item may carry. Until the sheet is allocated it draws the worst case
    // (every support it could carry), which is what it is measured at; the allocation then swaps
    // what it does not draw for invisible reserve, so the geometry is the one measured.
    const supportsBox = { plan: withSupports ? supportPlanFor(g.skill, q, template, size, mix) : null, cur: null, level: 3, mixKey: mix ? mix.key : undefined, stage: mix && mix.stage ? mix.stage : undefined };
    if (supportsBox.plan) supportsBox.cur = Object.assign({}, supportsBox.plan.extra, { on: supportsBox.plan.worst.slice(), reserve: [] });
    const forceL = !!(supportsBox.plan && supportsBox.plan.forceL);
    // The item's floor size (owner ruling 2026-09-26, LESSON_LIBRARY_PLAN.md 8a): the page's size
    // wherever the item can be drawn at it, else the size its template declares as its floor
    // (`minSize`) - the item keeps its floor and the rest of the page keeps the chosen size. S2
    // touch dots force L the same way.
    const floor = forceL ? 'L' : (sizeFloor(size, cellMinSize(q)) || size);
    const up = floor !== size;
    const atL = (c) => (up && sizeFloor(c.size, floor) !== c.size ? Object.assign({}, c, { size: floor, metrics: resolveCtx({ size: floor, look: c.look }).metrics }) : c);
    // The draw function. `cols` is the section's final column count, handed in by the role:
    // the legacy template picks its size class from it, the fact ladder its digit size.
    const key = cellAnswerKey(q);
    const scalar = (v) => (v === undefined || v === null || typeof v === 'object' ? '' : String(v));
    // A several-part answer (a cloze's parts) is written one part per box, comma separated - the
    // same form as the roles' answerOf (compose.js).
    const parts = (v) => (Array.isArray(v) && v.length && v.every((x) => x !== null && typeof x !== 'object') ? v.map(String).join(', ') : '');
    const answer = scalar(q0.ans) || parts(q0.ans) || scalar(key && key.value);
    /**
     * The draw function. `cols` is the section's final column count; `shown` is a value written
     * INTO the cell's own answer slot in both states (the finished work of Error analysis, a
     * True or False? statement, Reason It's A and B), and `ink: 'trace'` writes it in trace grey
     * (a Model or first Guided cell, scaffold level 3). A registered template draws `shown`
     * through its own `traced` / `wrong` states; a legacy cell through `legacyKeyFill`. When no
     * slot can hold it, the value prints on an answer line under the cell - in both states, so
     * the geometry is still identical (AK-1).
     */
    const render = (c, { cols = 2, shown, ink, prompt, shownSlots, payload } = {}) => {
        let html0 = draw(c, { cols, shown, ink, shownSlots, payload });
        // SCC 3.8 `strings.sentence(q)`: a picture skill that asks for its number sentence
        // ("20 ÷ 5 = 4" under the rings of share-into-groups) gets it as one line of write lines
        // under the picture - never on finished work (a thinking page shows the work only).
        const sf = sentenceOf(q0);
        const hasShown = shown !== undefined && shown !== null && shown !== '';
        if (sf && (!hasShown || ink === 'trace')) html0 += sentenceHtml(sf, c, hasShown ? ink : undefined);
        // The cell's own instruction line goes when the page's instruction line already says it
        // (BD-10: one instruction per section), or when the role asks (`prompt: false`: Error
        // analysis and the thinking roles print their own instruction over finished work).
        return (prompt === false || item.stripPrompt) && cellPrompt ? stripPrompt(html0) : html0;
    };
    const draw = (c, { cols = 2, shown, ink, shownSlots, payload } = {}) => {
        const hasShown = shown !== undefined && shown !== null && shown !== '';
        let st = c.state;
        let wrong = c.wrong;
        if (hasShown) {
            const v = String(shown);
            if (ink === 'trace' && v === answer) st = 'traced';
            else { st = 'wrong'; wrong = { value: v, slots: Object.assign({}, shownSlots || {}) }; }
        }
        const ctx = Object.assign({}, atL(c), { state: legacy && hasShown ? 'blank' : st, wrong, columns: cols, wrapToCell: !!item.wrapToCell, tightRows: !!item.tightRows, guided: !!item.guided, ...(item.lessonSheet ? { lessonSheet: true } : {}), ...(item.reviewSheet ? { reviewSheet: true } : {}), ...(item.openerSheet ? { openerSheet: true } : {}), options: Object.assign({}, c.options || {}, { factColumns: cols }) });
        // `payload`: a role asks the template for a variant of this cell (Error analysis asks a drawn
        // model for its redraw zone, `fix: 'draw'`); the item itself is never changed. S2: the
        // item's supports ride in the payload the same way (`supports`), so the pupil page, the key
        // and the measurement all draw what the allocator dealt.
        const sp = !legacy && supportsBox.cur ? { supports: supportsBox.cur } : null;
        const pl = sp ? Object.assign({}, sp, payload || {}) : payload;
        const qd = pl && !legacy && q.cell && q.cell.payload ? Object.assign({}, q, { cell: Object.assign({}, q.cell, { payload: Object.assign({}, q.cell.payload, pl) }) }) : q;
        // S2: touch dots need 24 pt digits, so a forced section draws its problems at L inside a
        // smaller page (the preset's custom properties re-set on a wrapper; the page stays M / S).
        const html0 = legacy ? legacyClean(renderCell(q, ctx)) : renderCell(qd, ctx);
        // Critic r3 R3-1: a supported problem that stands full-width (its supports beside it, the fact
        // left-anchored at one x, SCC-T10) keeps that width through the forced-size wrapper; a
        // shrink-wrapped wrapper re-centred each row by its own content, so the fact moved row to row.
        const wideSup = /class="ws-supported"[^>]*style="align-self:stretch;width:100%"/.test(html0);
        const html = up && sizeFloor(c.size, floor) !== c.size ? `<div class="ws-${floor}" data-ws-force-size="${floor}"${wideSup ? ' style="align-self:stretch;width:100%;display:flex;flex-direction:column;align-items:center"' : ''}>${html0}</div>` : html0;
        if (legacy && hasShown) {
            const v = String(shown);
            // A wrong value is written as a pupil would have written it: a place-value mat draws
            // the WRONG model, boxed slots take the wrong value, never the right parts.
            const asQ = v === answer ? q0 : Object.assign({}, q0, { ans: v, target: v, keyParts: undefined, printAnswer: undefined, numberFamilyData: undefined });
            const filled = legacyKeyFill(html.replace(STAMP_RE, ''), asQ, { value: v, display: v }, { ink: ink === 'trace' ? 'trace' : 'solid', shown: true });
            if (filled !== null) return filled;
            return html + shownLine(v, ink);
        }
        // Wave 1 lane D round 4 (D1, H8): a legacy "Circle ALL ..." item answers in its own option
        // list, so it never also carries the adapter's "Answer: ____" row (two answer places). The
        // list is the item's one slot on the pupil page and the key; the key rings the right options.
        if (legacy && STAMP_RE.test(html) && selfAnswering(html, q0)) {
            const ink = ctx.state === 'answered' ? 'solid' : ctx.state === 'traced' ? 'trace' : '';
            return markOptions(html.replace(STAMP_RE, ''), q0, ink);
        }
        // 2026-10-02 (L-KEY AK-4): the pupil page draws the adapter's writing row only where the key
        // cannot write into the cell's own slot - the very test the key applies below - so a key and
        // its pupil page always carry the same named slots.
        if (legacy && ctx.state === 'blank' && STAMP_RE.test(html)) {
            const bare = html.replace(STAMP_RE, '');
            return legacyKeyFill(bare, q0, key) !== null ? bare : html;
        }
        if (!legacy || ctx.state !== 'answered') return html;
        // The legacy key: the answer in the pupil's own slot when there is one, else the stamp.
        const filled = legacyKeyFill(html.replace(STAMP_RE, ''), q0, key);
        return filled === null ? html : filled;
    };
    /** Can a value be written into this cell's own slot? (A legacy cell may have no single slot.) */
    let showable = null;
    const canShow = () => {
        if (!answer) return false;
        if (!legacy) return true;
        if (showable === null) {
            try {
                const blankHtml = legacyClean(renderCell(q, resolveCtx({ mode: 'print', size, look: 'ican', state: 'blank' }))).replace(STAMP_RE, '');
                showable = legacyKeyFill(blankHtml, null, { value: answer, display: answer }, { shown: true }) !== null;
            } catch (e) { showable = false; }
        }
        return showable;
    };
    let fp;
    const qFoot = supportsBox.cur ? Object.assign({}, q, { cell: Object.assign({}, q.cell, { payload: Object.assign({}, q.cell.payload, { supports: supportsBox.cur }) }) }) : q;
    try { fp = cellFootprint(qFoot, resolveCtx({ mode: 'print', size: floor, look: 'ican' })); } catch (e) { fp = { wMm: 93, hMm: null, measure: true, maxCols: 2 }; }
    if (legacy) {
        // SCC-A6: a legacy cell is sized by measurement. Its size class caps the columns only for
        // word problems (PT-WPR-1); everything else is decided by what the measurement shows.
        // A long procedure (long division, multi-row multiplication) is at most two columns on
        // every page (PT 2.4's 2 x 2): its legacy markup reflows rather than overflowing when it is
        // squeezed, so the measurement alone would let a divisor wrap above its bracket.
        const long = footprintClass(q, template, printSize) === 'long';
        fp = Object.assign({}, fp, { measure: true, hMm: null, maxCols: printSize === 'spacious' ? 1 : long ? 2 : 6, size: printSize });
    }
    // The cell's own leading instruction line (legacy markup prints the question's stem first:
    // "Write the missing number.", "Add.", "Count. Write how many."). Only an item-independent
    // imperative is a candidate - no digits, no question - so "Draw 9 counters ..." stays.
    let cellPrompt = null;
    if (legacy) {
        try {
            const blankHtml = legacyClean(renderCell(q, resolveCtx({ mode: 'print', size, look: 'ican', state: 'blank' })));
            const m = PROMPT_RE.exec(blankHtml);
            if (m && isGenericPrompt(m[2])) cellPrompt = m[2].trim();
        } catch (e) { cellPrompt = null; }
    }
    // div_facts' fact forms (Long division and Fraction, and Mix's across form, payload `fact`)
    // are measured exactly like the across fact, so a Mix page packs all three in one grid.
    if (isAcrossFact(q, template) || ((template === 'division' || template === 'equation') && q.cell && q.cell.payload && q.cell.payload.fact)) {
        // Its static footprint is the VERTICAL fact's cell height plus a stack's pads (50 mm at
        // L), for one line about 17 mm tall: the measurement is the truth for this one.
        fp = Object.assign({}, fp, { measure: true, hMm: null, tracks: undefined, factLike: false });
    }
    const item = {
        q, render, template, legacy,
        cellPrompt,
        promptKey: cellPrompt ? libraryKeyOf(cellPrompt) : '',
        stripPrompt: false,
        section: sectionIndex,
        skill: `${q.categoryId || ''}:${q.skillId || ''}`,
        answerType: q.answerType || '',
        visual: !!q.visual,
        footprint: fp,
        fclass: footprintClass(q, template, printSize),
        // (`mqt--<template>`, as the page's cell carries it: the measuring cell meets the same CL-40 tab inset, sheet-kit.css)
        cellCls: (legacy ? 'mq-legacy' : '') + (q.cell && q.cell.payload && q.cell.payload.compact ? ' ws-cell-compact' : '') + (template ? ` mqt--${template}` : ''),
        key,
        canShow,
        // S2: the supports box (shared by every clone a role makes of this item) and what it holds.
        supportsBox,
        // facts card F2: div_facts' array asked but past dividends of 50, so not drawn (the fits line names the fact)
        arrayDropped: withSupports && arrayDroppedFor(g.skill, q),
        skillRef: g.skill,
    };
    return item;
}

/**
 * The lesson player's host item of an already dealt question (lane lf-hosts, design/cards/lesson-player D2): the SAME
 * item shape the anchor chart draws its states from (template, render, cellPrompt), so the I do on screen is the chart's
 * own example drawn by the chart's own state renderer. No supports (the chart draws none).
 */
export function lessonPlayerItem(q, skill = null) {
    return hostItem({ q, skill: skill || { categoryId: q.categoryId, skillId: q.skillId } }, 0, 'L', { supports: false });
}

/* ------------------------------------------------------ the cell's own instruction line */

/** The first stem line of a legacy cell: a plain `<div>` straight after `.problem-content`. */
const PROMPT_RE = /(<div class="problem-content"[^>]*>\s*)<div (?:class="p-prompt"[^>]*|style="font-size:1rem;margin-bottom:8px;")>([^<]*)<\/div>/;
const stripPrompt = (html) => html.replace(PROMPT_RE, '$1');
const normText = (t) => String(t || '').replace(/_/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

/** An instruction that is the same for every item: an imperative, no digits, not a question. */
function isGenericPrompt(text) {
    const t = String(text || '').trim();
    if (!t || /\d|\?/.test(t) || t.split(/\s+/).length > 12) return false;
    return /^(Add|Subtract|Multiply|Divide|Write|Count|Circle|Draw|Check|Fill in|Find|Solve|Use|Read|Look|Trace|Shade|Mark|Match|Measure|Complete|Finish|Show|Make|Say)\b/.test(t);
}

/**
 * The library key whose string the stem says (P-14: page code never composes an instruction; it
 * can only ask for a key). A few legacy stems say a library instruction in other words.
 */
const PROMPT_SYNONYMS = Object.freeze({
    'count. write how many.': 'count-write',
    'count. write the number.': 'count-write',
    'complete the fact family.': '',
});
function libraryKeyOf(text) {
    const n = normText(text);
    if (Object.prototype.hasOwnProperty.call(PROMPT_SYNONYMS, n)) return PROMPT_SYNONYMS[n];
    for (const [k, v] of Object.entries(INSTRUCTION_LIBRARY)) if (!/\{/.test(v) && normText(v) === n) return k;
    return '';
}

/**
 * BD-10 for the items of one section: when the cell's stem IS a library instruction, the
 * section's instruction line prints it (the item's `instructionKey`) and the cell drops it; when
 * the section already prints the skill's own (non-default) instruction, the stem repeats it and
 * is dropped too. A stem the page line does not cover stays in the cell.
 */
function settlePrompts(items, sectionKey) {
    for (const it of items) {
        if (!it.cellPrompt) continue;
        if (it.promptKey) { it.instructionKey = it.promptKey; it.stripPrompt = true; }
        else if (sectionKey && !/^default-/.test(sectionKey)) it.stripPrompt = true;
    }
    return items;
}

/**
 * The fallback place for a shown value when the cell has no single slot to hold it: the legacy
 * answer line at the foot of the cell, drawn exactly where the key's answer stamp sits (it costs
 * no layout, and the measurement already reserves its line, SCC-A6), in both states.
 */
function shownLine(value, ink) {
    const style = ink === 'trace' ? 'color:#949494;' : 'color:#000;';
    return `<div class="ws-legacy-answer mq-shown" data-ws-shown="1"><span class="ws-zone">Answer: </span><b data-ws-ink="${ink === 'trace' ? 'trace' : 'solid'}" style="${style}">${escText(value)}</b></div>`;
}

/* ======================================================================= measurement */

function ensureEngineStyle(doc) {
    if (!doc || doc.querySelector('style[data-mq-sheet-engine-host]')) return;
    const st = doc.createElement('style');
    st.setAttribute('data-mq-sheet-engine-host', '');
    st.textContent = SHEET_ENGINE_CSS;
    (doc.head || doc.documentElement).appendChild(st);
}

/**
 * SCC-A6: measure every item at every column count the layout may choose. The cell is drawn in
 * a hidden `.ws-sheet` root at the exact inner width it will have in the printed grid, with its
 * label, in both states (the key's answer stamp costs no layout, but its height is reserved so
 * it never covers the problem). Records, per column count:
 *   hMm   the whole cell's height (pads, label and stamp reserve included)
 *   fits  false when anything overflows the cell's content box, is clipped by an ancestor,
 *         or is a picture drawn narrower than it is at one column (DN-10: content never shrinks
 *         with columns)
 */
/** Why a column count did not fit, kept on the item (the dialog note and the tests read it). */
function why(it, c, reason) {
    it.measureWhy = it.measureWhy || {};
    if (!it.measureWhy[c]) it.measureWhy[c] = String(reason).slice(0, 80);
}

/**
 * The ink and the height a cell's content needs, read in the page (S3 rebuild). `need` runs from
 * the cell's TOP to its lowest in-flow box (a twin's Say line closes its box under its last ink)
 * plus the cell's bottom padding: the space above the first ink (the Model tab's clearance, a
 * stack's headroom) is part of the height - an ink-top measure planned a twin 3 mm short, and its
 * Say line ran into the 2 mm bottom pad (critic anchors-r2, the grid's bottom frame).
 */
function cellInk(cell, PX_PER_MM) {
    const getComputedStyle = (el) => el.ownerDocument.defaultView.getComputedStyle(el);
    const r = cell.getBoundingClientRect();
    const cs = getComputedStyle(cell);
    let lo = Infinity, hi = -Infinity, bot = -Infinity, inside = true, labelR = r.left;
    for (const el of cell.querySelectorAll('*')) {
        if (el.closest('.ws-letter,.ws-tab,.ws-label,.ws-modeltab')) { if (el.matches('.ws-letter,.ws-tab,.ws-label,.ws-modeltab')) labelR = Math.max(labelR, el.getBoundingClientRect().right); continue; }
        if (el.parentElement && el.parentElement.closest('svg')) continue;
        if (getComputedStyle(el).position === 'absolute') continue;
        const er = el.getBoundingClientRect();
        if (!er.height) continue;
        bot = Math.max(bot, er.bottom);
        if (el.children.length && el.tagName.toLowerCase() !== 'svg') continue;
        if (!er.width) continue;
        lo = Math.min(lo, er.left); hi = Math.max(hi, er.right);
        // (inside the cell's border with a 1 mm margin: a subtraction's wide ones box overhangs its
        // stack on purpose, into the padding)
        if (er.right > r.right - PX_PER_MM || er.left < r.left + PX_PER_MM) inside = false;
    }
    // (a box wider than the cell - a chart's frame - runs past it even when its text does not)
    if (cell.scrollWidth > cell.clientWidth + PX_PER_MM) inside = false;
    const need = bot > r.top ? bot - r.top + (parseFloat(cs.paddingBottom) || 0) : 0;
    return { w: hi > lo ? hi - lo : 0, inside, need, label: labelR - r.left, padX: (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) };
}

/**
 * "Print-media measurement" (S3 task 1; critic anchors-r2, E4 "drift"): the side pairs are measured
 * only once the sheet's font is loaded - Andika at 400 and 700, for the glyphs the steps use. A
 * pair measured while the font was still loading (the first sheet of a session) was planned
 * 3-4 mm off what it prints, a row too many or too few. Resolves to the document to measure in.
 */
async function printMeasureDoc() {
    if (typeof document === 'undefined' || !document.body) return null;
    try {
        if (document.fonts) {
            const sample = '0123456789 +\u2212\u00d7\u00f7= ,.:? Say Ones Tens Write Regroup';
            await Promise.all(['12pt Andika', 'bold 12pt Andika'].map((f) => document.fonts.load(f, sample).catch(() => null)));
            await document.fonts.ready;
        }
    } catch (e) { /* measure as is */ }
    return document;
}

/**
 * The document the cells are measured in (speed, whole-grade print 2026-10-30). A forced layout in
 * the app page costs ~33 ms (5,700 nodes and its :has() rules re-checked on every write); the same
 * cell in a hidden same-origin frame that carries the SAME stylesheets, in the same order, at the
 * same viewport width, with the page's html / body classes, costs ~0.4 ms. So the cells measure
 * exactly as they did (the Grade 1 / 3 / 5 papers are byte-identical) in a fraction of the time.
 * The frame is kept and re-synced before each build; any failure measures in the app page as before.
 */
let MEASURE_FRAME = null;
let MEASURE_SIG = '';
let MDOC = null;
async function measureDocument() {
    if (typeof document === 'undefined' || !document.body || typeof window === 'undefined') return null;
    try {
        let f = MEASURE_FRAME;
        if (!f || !f.isConnected || !f.contentDocument || !f.contentDocument.body) {
            f = document.createElement('iframe');
            f.setAttribute('aria-hidden', 'true');
            f.setAttribute('tabindex', '-1');
            f.setAttribute('data-mq-measure', '');
            document.body.appendChild(f);
            const d0 = f.contentDocument;
            d0.open(); d0.write('<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>'); d0.close();
            MEASURE_FRAME = f; MEASURE_SIG = '';
        }
        f.style.cssText = `position:fixed !important;left:-20000px !important;top:0 !important;display:block !important;width:${window.innerWidth}px !important;height:${window.innerHeight}px !important;border:0 !important;visibility:hidden !important;pointer-events:none !important;`;
        const d = f.contentDocument;
        for (const [src, dst] of [[document.documentElement, d.documentElement], [document.body, d.body]]) {
            for (const a of [...dst.attributes]) if (!src.hasAttribute(a.name)) dst.removeAttribute(a.name);
            for (const a of [...src.attributes]) if (dst.getAttribute(a.name) !== a.value) dst.setAttribute(a.name, a.value);
        }
        // (a link with no href yet - the lazily loaded pupil stylesheets - fires neither load nor error: waiting for it held every
        // session's first print for the full 4 s below; it joins the signature, and the frame, once it has an href)
        const sheets = [...document.querySelectorAll('link[rel~="stylesheet"], style')].filter((n) => !d.contains(n) && (n.tagName !== 'LINK' || n.getAttribute('href')));
        const sig = sheets.map((n) => (n.tagName === 'LINK' ? `L${n.href}|${n.media}|${n.disabled}` : `S${n.media}|${n.textContent}`)).join('\n');
        if (sig !== MEASURE_SIG) {
            for (const n of [...d.head.querySelectorAll('link, style')]) n.remove();
            const loads = [];
            for (const n of sheets) {
                const c = n.cloneNode(true);
                if (n.tagName === 'LINK') {
                    c.href = n.href;
                    loads.push(new Promise((r) => { c.onload = c.onerror = () => r(); setTimeout(r, 4000); }));
                }
                d.head.appendChild(c);
            }
            await Promise.all(loads);
            MEASURE_SIG = sig;
        }
        if (d.fonts) {
            const sample = '0123456789 +\u2212\u00d7\u00f7= ,.:? Say Ones Tens Write Regroup';
            await Promise.race([
                Promise.all(['12pt Andika', 'bold 12pt Andika'].map((ft) => d.fonts.load(ft, sample).catch(() => null))).then(() => d.fonts.ready),
                new Promise((r) => setTimeout(r, 3000)),
            ]);
        }
        if (!d.defaultView || !(d.defaultView.innerWidth > 0)) return null;
        return d;
    } catch (e) { return null; }
}

/** A hidden sheet root to measure in: the print-measure document when given, else the app page. */
function measureHost(size, look, mdoc) {
    const doc = mdoc && mdoc.body ? mdoc : document;
    if (doc === document) ensureEngineStyle(document);
    const s = SIZES[size] || SIZES.L;
    const host = doc.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:absolute;left:-10000px;top:0;width:220mm;visibility:hidden;pointer-events:none;contain:layout;';
    host.innerHTML = `<div class="ws-sheet ws-${size} ws-${look} ws-tab${s.tabMm}" style="display:block;max-width:none;width:${LIVE_W_MM}mm;overflow:visible"></div>`;
    doc.body.appendChild(host);
    return { root: host.firstChild, done: () => host.remove() };
}

/**
 * SIDE BY SIDE, two columns (S3 task 1; critic anchors-r2: the 50/50 pair put a 5-digit problem
 * in a 92 mm column and the twin under its own steps - one pair a page at L). The pair's columns
 * are sized from content: the PUPIL's column is the widest problem's ink + its two 3 mm pads + the
 * label box; the twin takes the rest (`minmax(0,1fr) <pupil>mm`), so its steps stand beside its
 * state where they can. Each [twin | problem] pair is then drawn in those columns and measured as
 * it prints. Writes on each twin: `cols2` (the template), `pairMm` (its tallest pair, mm, read by
 * anchors.js anchorHeightMm(a, 2) and sideFit), and `measured[2]` (its own height there and
 * whether it fits its column), so the layout neither estimates nor rejects two columns from an
 * equal half. `tpl` reuses a section's template (the probe's) when given.
 */
function measureSide2(pairs, { size, look, tpl = '', mdoc = null }) {
    if (typeof document === 'undefined' || !document.body || !pairs.length) return '';
    const { root, done } = measureHost(size, look, mdoc);
    const PX_PER_MM = 96 / 25.4;
    const ctx = (lvl) => resolveCtx({ mode: 'print', look, size, paper: 'A4', scaffoldLevel: Number.isFinite(lvl) ? lvl : 1, state: 'blank' });
    const cellHtml = (x) => { let b = ''; try { b = x.render(ctx(Number.isFinite(x.measureLevel) ? x.measureLevel : 1), { cols: 2 }); } catch (e) { b = ''; } return `<div class="ws-cell ${x.cellCls || ''}" style="height:auto;min-height:0;"><span class="ws-letter">m.</span>${b}</div>`; };
    try {
        if (!tpl) {
            // the pupil's column: the widest problem at its own width (a max-content column)
            let col = 0;
            for (const it of new Set(pairs.map((p) => p[1]))) {
                root.innerHTML = `<div class="ws-grid fixed" style="grid-template-columns:minmax(0,1fr) max-content;grid-template-rows:auto;height:auto;align-items:start"><div class="ws-cell"></div>${cellHtml(it)}</div>`;
                const ink = cellInk(root.firstChild.children[1], PX_PER_MM);
                col = Math.max(col, ink.w + ink.padX + ink.label);
            }
            tpl = `minmax(0,1fr) ${Math.ceil(col / PX_PER_MM)}mm`;
        }
        for (const [twin] of pairs) { twin.pairMm = 0; twin.measured = Object.assign({}, twin.measured, { 2: { hMm: 0, fits: true } }); }
        for (const [twin, it] of pairs) {
            root.innerHTML = `<div class="ws-grid fixed" style="grid-template-columns:${tpl};grid-template-rows:auto;height:auto;align-items:start">${cellHtml(twin)}${cellHtml(it)}</div>`;
            const g = root.firstChild;
            const a = cellInk(g.children[0], PX_PER_MM), b = cellInk(g.children[1], PX_PER_MM);
            const fits = a.inside && b.inside && g.scrollWidth <= g.clientWidth + PX_PER_MM;
            twin.pairMm = Math.max(twin.pairMm, Math.ceil(Math.max(a.need, b.need) / PX_PER_MM * 10) / 10);
            const m2 = twin.measured[2];
            twin.measured[2] = { hMm: Math.max(m2.hMm, Math.ceil(a.need / PX_PER_MM * 10) / 10), fits: m2.fits && fits };
            twin.cols2 = tpl;
        }
        return tpl;
    } finally { done(); }
}

/**
 * Owner ruling A (critic anchors-r1): a side page whose [twin | problem] pairs fill under about
 * half of the two-column row prints FOUR columns, [twin | problem | twin | problem] (H13: no cell
 * an island in a wide cell). Chosen by rule, never by skill:
 *   1. each pair is drawn in the two-column side grid; it is LOW FILL when a cell's empty band
 *      left or right of its content is SIDE4_BAND (H13's 30 %) or more - the pair fills under
 *      half of the row however the width is shared;
 *   2. the pairs are then drawn two to a row in the four-column grid at the cells' own drawing
 *      width; that layout is taken only if every cell's content stays inside its cell.
 * Returns {ok, hMm (the tallest four-column row), h2Mm (the tallest two-column row), fill}.
 * anchors.js sideFit takes it only when a page holds at least as many pairs as in two columns.
 */
function measureSide4(pairs, { size, look, mdoc = null }) {
    const out = { ok: false, hMm: 0, h2Mm: 0, fill: 1, band: 0 };
    if (typeof document === 'undefined' || !document.body || !pairs.length) return out;
    const { root, done } = measureHost(size, look, mdoc);
    const getComputedStyle = (el) => el.ownerDocument.defaultView.getComputedStyle(el);
    const PX_PER_MM = 96 / 25.4;
    const ctx = (lvl) => resolveCtx({ mode: 'print', look, size, paper: 'A4', scaffoldLevel: Number.isFinite(lvl) ? lvl : 1, state: 'blank' });
    const cellHtml = (x) => { let b = ''; try { b = x.render(ctx(Number.isFinite(x.measureLevel) ? x.measureLevel : 1), { cols: 2 }); } catch (e) { b = ''; } return `<div class="ws-cell ${x.cellCls || ''}" style="height:auto;min-height:0;"><span class="ws-letter">m.</span>${b}</div>`; };
    // the content's ink extent in a cell, and whether it stays inside the cell's padding box
    const ink = (cell) => {
        const r = cell.getBoundingClientRect();
        const cs = getComputedStyle(cell);
        let lo = Infinity, hi = -Infinity, top = Infinity, bot = -Infinity, inside = true;
        for (const el of cell.querySelectorAll('*')) {
            if (el.closest('.ws-letter,.ws-tab,.ws-label') || (el.parentElement && el.parentElement.closest('svg'))) continue;
            if (getComputedStyle(el).position === 'absolute') continue;
            if (el.children.length && el.tagName.toLowerCase() !== 'svg') continue;
            const er = el.getBoundingClientRect();
            if (!er.width || !er.height) continue;
            lo = Math.min(lo, er.left); hi = Math.max(hi, er.right);
            top = Math.min(top, er.top); bot = Math.max(bot, er.bottom);
            // (inside the cell's border with a 1 mm margin: a subtraction's wide ones box overhangs its
            // stack on purpose, into the padding)
            if (er.right > r.right - PX_PER_MM || er.left < r.left + PX_PER_MM) inside = false;
        }
        // the height the content needs: from the cell's top to its lowest box, and the bottom pad
        // (cellInk; an ink-top measure planned a twin 3 mm short - S3 rebuild); and a box wider
        // than its cell (a hundreds chart's frame in a 45 mm twin column) is not inside
        const ci = cellInk(cell, PX_PER_MM);
        const need = ci.need;
        if (!ci.inside && cell.scrollWidth > cell.clientWidth + PX_PER_MM) inside = false;
        return { w: hi > lo ? hi - lo : 0, inside, band: hi > lo ? Math.max(lo - r.left, r.right - hi) / r.width : 1, need };
    };
    try {
        let fill = 0, band = 0, h2 = 0, wP = 0;
        for (const [twin, it] of pairs) {
            root.innerHTML = `<div class="ws-grid fixed" style="grid-template-columns:${SIDE_COLS};grid-template-rows:auto;height:auto;align-items:start">${cellHtml(twin)}${cellHtml(it)}</div>`;
            const g = root.firstChild;
            const [a, b] = g.children;
            const ia = ink(a), ib = ink(b);
            fill = Math.max(fill, (ia.w + ib.w) / g.getBoundingClientRect().width);
            band = Math.max(band, ia.band, ib.band);
            wP = Math.max(wP, ib.w / PX_PER_MM);
            h2 = Math.max(h2, g.getBoundingClientRect().height / PX_PER_MM);
        }
        out.fill = Math.round(fill * 1000) / 1000;
        out.band = Math.round(band * 1000) / 1000;
        out.h2Mm = Math.ceil(h2 * 10) / 10;
        if (!(band >= SIDE4_BAND)) return out;
        // The problem columns as wide as the widest problem's ink + 4 mm a side (a subtraction's
        // wide ones box overhangs its stack); the twins share the rest.
        const tpl = side4Cols(Math.ceil(wP + 8));
        let h = 0;
        for (let i = 0; i < pairs.length; i += 2) {
            const two = [pairs[i], pairs[i + 1] || pairs[0]];
            root.innerHTML = `<div class="ws-grid fixed" style="grid-template-columns:${tpl};grid-template-rows:auto;height:auto;align-items:start">${two.map(([t, it]) => cellHtml(t) + cellHtml(it)).join('')}</div>`;
            const g = root.firstChild;
            if ([...g.children].some((c) => !ink(c).inside) || g.scrollWidth > g.clientWidth + PX_PER_MM) return out;
            h = Math.max(h, ...[...g.children].map((c) => ink(c).need / PX_PER_MM));
        }
        out.ok = true;
        out.tpl = tpl;
        out.hMm = Math.ceil(h * 10) / 10;
        return out;
    } finally { done(); }
}

/**
 * Round 9 (critic r7 D7-2: a pool page spent 95 % of its build time here, one forced layout per
 * item, column count and state, so a page dealt again and again froze the app). Two things make
 * it cheap without changing a single figure:
 *   - BATCHED: the cells of one column count and state are laid out TOGETHER, each in its own
 *     block (cells never touch one another's geometry), so the browser lays out once and the
 *     rest is reads. A batch whose markup does not parse into one cell per item falls back to
 *     the cell-by-cell measure.
 *   - REMEMBERED: a cell drawn exactly the same at every column count and state (a re-deal, a
 *     re-count and the next sheet deal many of the same problems) takes the figures it was
 *     measured at before. The drawings ARE the key, so a different drawing is measured afresh.
 */
const MEASURE_CACHE = new Map();
const MEASURE_CACHE_MAX = 5000;
/** cyrb53: a 53-bit string hash (the cache key of a cell's drawings). */
function hash53(str, seed = 0) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
const MEASURE_STATES = Object.freeze(['blank', 'answered']);

function measureItems(items, { size, look, colsList, serial = false, noCache = false }) {
    if (typeof globalThis.document === 'undefined' || !globalThis.document.body || !items.length) return;
    const document = MDOC && MDOC.body ? MDOC : globalThis.document;   // the measuring frame (measureDocument)
    const t0 = nowMs();
    BUILD_STATS.measured += items.length;
    try {
        ensureEngineStyle(document);
        const cols = [...new Set([1, ...colsList])].sort((a, b) => a - b);
        const ctxCache = new Map();
        // (an item's own drawing flags - wrapToCell, tightRows - are part of its context and its key)
        const ctxOf = (state, level, it = null) => {
            const wrap = !!(it && it.wrapToCell), tight = !!(it && it.tightRows), guided = !!(it && it.guided), sheet = !!(it && it.lessonSheet), review = !!(it && it.reviewSheet), opener = !!(it && it.openerSheet);
            const k = `${state}|${level}|${wrap ? 1 : 0}${tight ? 1 : 0}${guided ? 1 : 0}${sheet ? 1 : 0}${review ? 1 : 0}${opener ? 1 : 0}`;
            if (!ctxCache.has(k)) ctxCache.set(k, Object.assign(resolveCtx({ mode: 'print', look, size, paper: 'A4', scaffoldLevel: level, state }), wrap ? { wrapToCell: true } : {}, tight ? { tightRows: true } : {}, guided ? { guided: true } : {}, sheet ? { lessonSheet: true } : {}, review ? { reviewSheet: true } : {}, opener ? { openerSheet: true } : {}));
            return ctxCache.get(k);
        };
        // every drawing, at every column count and state (string work, no layout)
        const bodies = new Map();
        for (const it of items) {
            bodies.set(it, cols.map((c) => MEASURE_STATES.map((state) => {
                try { return it.render(ctxOf(state, (Number.isFinite(it.measureLevel) ? it.measureLevel : 1), it), { cols: c }); } catch (e) { return ''; }
            })));
        }
        // a cell measured before Andika has loaded (fontsReady gives up after 3 s) is never
        // remembered: the next sheet measures it again in the real face
        let faceReady = true;
        try { faceReady = !document.fonts || !document.fonts.check || (document.fonts.check('400 28px Andika') && document.fonts.check('700 28px Andika')); } catch (e) { faceReady = false; }
        const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
        const keyOf = (it) => {
            if (noCache || !faceReady || Array.isArray(it.judgeModes) || it.colsLayout) return null;
            const flags = [dpr, it.cellCls || '', it.legacy ? 1 : 0, it.scalesWithCols ? 1 : 0, it.supportsBox && it.supportsBox.plan ? 1 : 0, it.footprint && it.footprint.restacks ? 1 : 0, (Number.isFinite(it.measureLevel) ? it.measureLevel : 1)].join('|');
            const text = `${size}|${look}|${cols.join(',')}|${flags}|${bodies.get(it).map((b) => b.join('\u0001')).join('\u0002')}`;
            return `${hash53(text)}:${text.length}`;
        };
        const fresh = [];
        const keys = new Map();
        for (const it of items) {
            const k = keyOf(it);
            keys.set(it, k);
            const hit = k ? MEASURE_CACHE.get(k) : null;
            if (!hit) { fresh.push(it); continue; }
            BUILD_STATS.measureHits++;
            it.measured = it.measured || {};
            for (const [c, m] of Object.entries(hit.measured)) it.measured[c] = JSON.parse(JSON.stringify(m));
            for (const [c, w] of Object.entries(hit.why)) why(it, c, w);
        }
        if (fresh.length) measureFresh(fresh, { size, look, cols, bodies, ctxOf, serial });
        for (const it of fresh) {
            const k = keys.get(it);
            if (!k) continue;
            if (MEASURE_CACHE.size >= MEASURE_CACHE_MAX) MEASURE_CACHE.delete(MEASURE_CACHE.keys().next().value);
            const measured = {};
            const whyC = {};
            for (const c of cols) {
                if (it.measured && it.measured[c]) measured[c] = JSON.parse(JSON.stringify(it.measured[c]));
                if (it.measureWhy && it.measureWhy[c]) whyC[c] = it.measureWhy[c];
            }
            MEASURE_CACHE.set(k, { measured, why: whyC });
        }
    } finally {
        BUILD_STATS.measureMs += nowMs() - t0;
    }
}

/** Lay out and read the cells not measured before (measureItems); `serial` measures one cell at a time. */
/**
 * div_facts critic r6 R6-2 / R6-3 (WDS CL-8, the fact's 3 mm side pad): the measuring cell carries a one-letter label, so it
 * misses the page's number tab keep-out (a two-digit tab is 1.4 tab sides + 1 mm) and passed "110 ÷ 10 =" in 4 columns at M
 * (0.7 mm from the right rule) and "48 ÷ 4 =" in 4 columns at L (1.5 mm). A div_facts fact (payload `fact`, across) is too
 * wide for a column when its sentence's ink (Andika digits 0.58 em, the 0.8 em operator tracks, measured 5.07 em for
 * "108 ÷ 12 =") from the two-digit tab's keep-out plus the 3 mm right pad passes the cell. div_facts only.
 */
function divFactTooWide(it, size, innerMm) {
    const q = it && it.q;
    const p = q && q.skillId === 'div_facts' && q.cell && q.cell.template === 'equation' && q.cell.payload;
    if (!p || !p.fact || p.notation) return false;
    const s = SIZES[size] || SIZES.L;
    const em = (s.digitPt / 72) * 25.4;
    const digits = String(p.a).length + String(p.b).length;
    // (owner ruling 2026-11-09 (a): a fact that starts under the number tab has the cell's 3 mm pad on its left, not the inset)
    if (p.underTab) return em * (0.58 * digits + 2 * 0.8 + 3 * 0.18) + 3 + 3 > innerMm;
    // (OPEN at L, lead question: "1xx ÷ 1x =" at 28 pt is 50 mm of ink, so beside a page past 9's w2 tab inset (9.7 mm) a
    // third of the page (61.5 mm) cannot hold it with its 3 mm pad - the guard would put every 3-digit band's L page in 2
    // columns of 92 mm cells, 31 % empty beside the fact (EB-SIDE). L keeps its 3 columns for those facts until ruled.)
    if (size === 'L' && digits >= 5) return false;
    const ink = em * (0.58 * digits + 2 * 0.8 + 3 * 0.18);
    // (the left inset of a page numbered past 9 - sheet-kit.css "grid past 9": the w2 tab's keep-out + 0.3 mm - and the 3 mm pad)
    return ink + Math.max(s.tabMm * 1.4 + 1.3, s.tabMm + 1.3) + 3 > innerMm;
}
function measureFresh(items, { size, look, cols, bodies, ctxOf, serial = false }) {
    // every DOM use in the measuring frame's document (measureDocument; main 2026-10-30), read with that frame's window
    const document = MDOC && MDOC.body ? MDOC : globalThis.document;
    const getComputedStyle = (el) => el.ownerDocument.defaultView.getComputedStyle(el);
    const s = SIZES[size] || SIZES.L;
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:absolute;left:-10000px;top:0;width:220mm;visibility:hidden;pointer-events:none;contain:layout;';
    // Wave 1 lane D r12c: each cell is measured where the page draws it - a cell of a `.ws-grid`
    // inside a `.ws-page` - so every page-scoped cell rule applies to the measured box too. The
    // CL-40 label keep-out (sheet-kit.css: `.ws-page .ws-grid > .ws-cell:has(> .ws-tab, > .ws-letter)`
    // pads the top to the label side + 1 mm) did not match a bare `.ws-sheet`, so every measured
    // cell read 3 mm of top padding where it prints with tab + 1 mm (2 / 3 / 4 mm short at S / M / L),
    // and a row sized to the measurement ran its content past the row (area_model_div_2by1 Review M).
    // The page and grid boxes themselves are neutralised inline (no paper size, frame or gap).
    host.innerHTML = `<div class="ws-page ws-${size} ws-${look} ws-tab${s.tabMm}" style="display:block;max-width:none;width:220mm;height:auto;min-height:0;margin:0;padding:0;overflow:visible;break-after:auto">`
        + '<div class="ws-grid" style="display:block;height:auto;min-height:0;border:0;background:none;gap:0;overflow:visible"></div></div>';
    document.body.appendChild(host);
    const root = host.firstChild.firstChild;
    const baseW = new Map();          // item -> Map(svg index -> width at 1 column)
    const baseLeaves = new Map();     // item -> widths of its grid / table leaves at 1 column
    const best = new Map(items.map((it) => [it, { hMm: 0, fits: true }]));
    const cellHtml = (it, inner, body) => `<div class="ws-cell ${it.cellCls || ''}" style="width:${inner}mm;height:auto;min-height:0;">`
        + `<span class="ws-letter">m.</span>${body}</div>`;
    const parser = document.createElement('div');
    /** Put the cells of `list` in the root, each parsed on its own (a cell's stray markup stays its own). */
    const place = (list) => {
        root.textContent = '';
        const cells = [];
        for (const [, html] of list) {
            parser.innerHTML = html;
            cells.push(parser.firstChild);
            while (parser.firstChild) root.appendChild(parser.firstChild);
        }
        return cells;
    };
    /** Read one laid-out cell: the same reads, in the same order, as the cell-by-cell measure. */
    const readCell = (it, cell, c, state, ctx) => {
        const r = cell.getBoundingClientRect();
        const cs = getComputedStyle(cell);
        const padL = parseFloat(cs.paddingLeft) || 0;
        const padR = parseFloat(cs.paddingRight) || 0;
        let hPx = r.height;
        let fits = true;
        let contentBottom = r.top;
        let stampH = 0;
        let slackPx = Infinity;
        let inkLo = Infinity, inkHi = -Infinity;   // (lf-partopts: the ink's width - its leftmost to rightmost leaf)
        const pics = [];
        const leaves = [];
        for (const el of cell.querySelectorAll('*')) {
            const er = el.getBoundingClientRect();
            if (!er.width && !er.height) continue;
            const ecs = getComputedStyle(el);
            if (ecs.position === 'absolute') {
                if (el.classList.contains('ws-legacy-answer')) stampH = Math.max(stampH, er.height);
                continue;
            }
            if (el.closest('.ws-legacy-answer')) continue;
            contentBottom = Math.max(contentBottom, er.bottom);
            // CL-8: how near the drawing comes to the cell's side borders (its leaves,
            // the label aside) - a role choosing columns keeps 3 mm (critic R4 R-4)
            if ((!el.children.length || el.tagName === 'svg') && !el.closest('.ws-letter') && !(el.parentElement && el.parentElement.closest('svg'))) {
                slackPx = Math.min(slackPx, er.left - r.left, r.right - er.right);
                inkLo = Math.min(inkLo, er.left); inkHi = Math.max(inkHi, er.right);
            }
            if (er.right > r.right - padR + 1 || er.left < r.left + padL - 1) { fits = false; why(it, c, `x ${el.tagName}.${el.className} +${((er.right - (r.right - padR)) / PX_PER_MM).toFixed(1)}mm w${(er.width / PX_PER_MM).toFixed(1)} of ${((r.width - padL - padR) / PX_PER_MM).toFixed(1)}`); }
            // A clip under 1 mm is a stroke or a line box, not hidden content.
            if ((ecs.overflowX === 'hidden' || ecs.overflowX === 'clip') && el.scrollWidth > el.clientWidth + PX_PER_MM) { fits = false; why(it, c, `ox ${el.tagName}.${el.className}`); }
            if ((ecs.overflowY === 'hidden' || ecs.overflowY === 'clip') && el.scrollHeight > el.clientHeight + PX_PER_MM) { fits = false; why(it, c, `oy ${el.tagName}.${el.className}`); }
            // (a drawing that REDRAWS per column - `data-ws-natural`: its own width in mm, e.g. a K picture group
            // drawn as a five-frame in a column - is held to its own width, never to the 1-column drawing's)
            const nat = el.tagName === 'svg' ? Number(el.getAttribute('data-ws-natural')) : 0;
            if (nat > 0) { if (er.width < nat * PX_PER_MM * 0.98 - 0.5) { fits = false; why(it, c, 'shrunk picture'); } }
            else if (el.tagName === 'svg' || el.tagName === 'IMG' || el.tagName === 'CANVAS') pics.push(er.width);
            // A chart or table squeezed into a narrow column: its numbers touch the
            // cell walls and run together ("100110"). A leaf of a grid or table is
            // cramped when it is narrower than it is at one column AND its text now
            // fills it (a box drawn exactly two digits wide at every width is not).
            if (state === 'blank' && !el.children.length && el.textContent.trim().length >= 2) {
                const pd = el.parentElement ? getComputedStyle(el.parentElement).display : '';
                if (/grid|table/.test(pd) || /table-cell/.test(ecs.display)) {
                    const k = leaves.length;
                    leaves.push(er.width);
                    const w1 = (baseLeaves.get(it) || [])[k];
                    if (c !== cols[0] && w1 && er.width < w1 * 0.9) {
                        const rg = document.createRange();
                        rg.selectNodeContents(el);
                        const tw = rg.getBoundingClientRect().width;
                        if (tw > er.width - 0.8 * PX_PER_MM) { fits = false; why(it, c, `cramp ${el.tagName} ${el.textContent.trim()}`); }
                    }
                }
            }
        }
        // The key's answer stamp sits at the foot of the cell and costs no layout
        // (AK-1); its line is reserved under the content so it never covers it.
        if (stampH) hPx = Math.max(hPx, contentBottom - r.top + 1 * PX_PER_MM + stampH + 1.5 * PX_PER_MM);
        if (state === 'blank') {
            if (c === cols[0]) { baseW.set(it, pics); baseLeaves.set(it, leaves); }
            else {
                // DN-10: a picture never shrinks to fit a narrower column. A registered
                // visual is held to that exactly; a legacy picture declares no minimum
                // size (RP-3's minimums belong to the templates that replace it), so a
                // scale-down of up to 10% is read as the same picture.
                const tol = it.legacy ? 0.9 : 0.98;
                const b = baseW.get(it) || [];
                // (A lesson chart's other example draws its number line to the
                // column on purpose, `scalesWithCols`: not a shrunk picture.)
                if (!it.scalesWithCols && pics.some((w, k) => b[k] && w < b[k] * tol - 0.5)) { fits = false; why(it, c, 'shrunk picture'); }
            }
        }
        // (lf-partopts A r3: the pupil cell's NEEDED height - its lowest ink from the cell's top plus its bottom padding and border,
        // read by ws-empty-band measureCells' own ink rule (text runs, a drawing, a stroked box, an answer slot; labels aside).
        // A cell drawn H tall leaves H - neededMm empty under its ink: the lesson's offer gate predicts EB-BAND with it.)
        let neededPx = 0;
        // (KEYLABEL-CLEAR, lead A24 item 5: the ink's top and bottom from the cell's top, in BOTH states - the key's answered cell
        // too - so a role can lay a key label in the clear strip above or under the ink without moving the cell's content)
        let inkTopPx = Infinity, inkBotPx = -Infinity, inkLeftPx = Infinity, inkRightPx = Infinity;
        {
            const isSvg = (d) => d.namespaceURI === 'http://www.w3.org/2000/svg';
            let inkB = -Infinity, inkT = Infinity, inkL = Infinity, inkR = -Infinity;
            const take = (q) => { inkB = Math.max(inkB, q.bottom); inkT = Math.min(inkT, q.top); inkL = Math.min(inkL, q.left); inkR = Math.max(inkR, q.right); };
            for (const d of cell.querySelectorAll('*')) {
                if (d.closest('[data-ws-label], .ws-letter, .ws-tab')) continue;
                const st = getComputedStyle(d);
                if (st.display === 'none' || parseFloat(st.opacity || '1') <= 0.05) continue;
                const ownText = [...d.childNodes].some((nd) => nd.nodeType === 3 && nd.textContent.trim());
                if (ownText) { const rg = d.ownerDocument.createRange(); rg.selectNodeContents(d); for (const q of rg.getClientRects()) if (q.width && q.height) take(q); continue; }
                const stroked = (parseFloat(st.borderTopWidth) > 0 && st.borderTopStyle !== 'none') || (parseFloat(st.borderBottomWidth) > 0 && st.borderBottomStyle !== 'none') || (parseFloat(st.borderLeftWidth) > 0 && st.borderLeftStyle !== 'none');
                const drawn = isSvg(d) ? d.tagName.toLowerCase() === 'svg' : /^(img|canvas|input)$/i.test(d.tagName);
                if (drawn || stroked || d.hasAttribute('data-ws-slot')) { const q = d.getBoundingClientRect(); if (q.width && q.height) take(q); }
            }
            if (inkB > -Infinity && state === 'blank') { const cs0 = getComputedStyle(cell); neededPx = (inkB - r.top) + parseFloat(cs0.paddingBottom || 0) + parseFloat(cs0.borderBottomWidth || 0); }
            if (inkB > -Infinity) { inkTopPx = inkT - r.top; inkBotPx = inkB - r.top; inkLeftPx = inkL - r.left; inkRightPx = r.right - inkR; }
        }
        return { fits, hPx, rH: r.height, padL, padR, ctx, slackPx, inkPx: inkHi > inkLo ? inkHi - inkLo : 0, neededPx, inkTopPx, inkBotPx, inkLeftPx, inkRightPx };
    };
    /** Fold one cell's reading into the item's figures (and measure its judge modes, which re-lay the root). */
    const fold = (it, c, inner, m) => {
        const b0 = best.get(it);
        // A role that places part of the cell in one of several ways (error analysis,
        // AX-4: the Correct / Fix-it block in ONE place on every cell of a page) names
        // them in `judgeModes`; each is drawn and measured here, and the role picks the
        // one the whole page can use. null: that way does not fit (or does not apply).
        const vary = {};
        const inkW = b0.inkW || {};
        if (m.fits && Array.isArray(it.judgeModes)) {
            const grow = (Math.max(m.hPx, m.rH) - m.rH) / PX_PER_MM;
            for (const mode of it.judgeModes) {
                let mb = '';
                try { mb = it.render(m.ctx, { cols: c, judge: mode }); } catch (e) { mb = ''; }
                if (!mb || !String(mb).includes(`data-judge-mode="${mode}"`)) { vary[mode] = null; continue; }
                root.innerHTML = cellHtml(it, inner, mb);
                const mc = root.firstChild;
                const cr = mc.getBoundingClientRect();
                let over = false;
                // the ink's width: the leftmost to the rightmost drawn thing (a text run, a
                // box, a picture), so the role can tell a one-line item in a full-width
                // cell (half of it empty) from one that fills it (critic EA r5, H13 W)
                let lo = Infinity, hi = -Infinity;
                for (const el of mc.querySelectorAll('*')) {
                    const er = el.getBoundingClientRect();
                    if ((!er.width && !er.height) || getComputedStyle(el).position === 'absolute') continue;
                    if (er.right > cr.right - m.padR + 1 || er.left < cr.left + m.padL - 1) { over = true; break; }
                    const leaf = !el.children.length || el.tagName.toLowerCase() === 'svg';
                    if (leaf && !el.closest('.ws-letter') && !(el.parentElement && el.parentElement.closest('svg'))) { lo = Math.min(lo, er.left); hi = Math.max(hi, er.right); }
                }
                vary[mode] = over ? null : cr.height / PX_PER_MM + grow;
                if (!over && hi > lo) inkW[mode] = Math.max(inkW[mode] || 0, (hi - lo) / PX_PER_MM);
            }
        }
        const modes = Object.assign({}, b0.modes || {});
        for (const mode of Object.keys(vary)) modes[mode] = vary[mode] === null || modes[mode] === null ? null : Math.max(modes[mode] || 0, vary[mode]);
        best.set(it, { hMm: Math.max(b0.hMm, m.hPx / PX_PER_MM), fits: b0.fits && m.fits, modes, inkW,
            slackMm: Math.min(b0.slackMm === undefined ? Infinity : b0.slackMm, m.slackPx / PX_PER_MM), inkMm: Math.max(b0.inkMm || 0, (m.inkPx || 0) / PX_PER_MM), neededMm: Math.max(b0.neededMm || 0, (m.neededPx || 0) / PX_PER_MM),
            inkTopMm: Math.min(b0.inkTopMm === undefined ? Infinity : b0.inkTopMm, Number.isFinite(m.inkTopPx) ? m.inkTopPx / PX_PER_MM : Infinity),
            inkBotMm: Math.max(b0.inkBotMm === undefined ? -Infinity : b0.inkBotMm, Number.isFinite(m.inkBotPx) ? m.inkBotPx / PX_PER_MM : -Infinity),
            inkLeftMm: Math.min(b0.inkLeftMm === undefined ? Infinity : b0.inkLeftMm, Number.isFinite(m.inkLeftPx) ? m.inkLeftPx / PX_PER_MM : Infinity),
            inkRightMm: Math.min(b0.inkRightMm === undefined ? Infinity : b0.inkRightMm, Number.isFinite(m.inkRightPx) ? m.inkRightPx / PX_PER_MM : Infinity) });
    };
    try {
        cols.forEach((c, ci) => {
            const { inner } = cellWidthMm(c, LIVE_W_MM, look);
            MEASURE_STATES.forEach((state, si) => {
                const list = items.map((it) => [it, cellHtml(it, inner, bodies.get(it)[ci][si])]);
                let cells = serial ? null : place(list);
                // every cell must parse into a .ws-cell of its own, else this batch is measured cell by cell
                if (cells && !cells.every((el) => el && el.nodeType === 1 && el.classList.contains('ws-cell') && el.parentNode === root)) cells = null;
                if (cells) {
                    BUILD_STATS.layouts++;
                    const readings = items.map((it, i) => readCell(it, cells[i], c, state, ctxOf(state, (Number.isFinite(it.measureLevel) ? it.measureLevel : 1), it)));
                    items.forEach((it, i) => fold(it, c, inner, readings[i]));
                } else {
                    items.forEach((it, i) => {
                        root.innerHTML = list[i][1];
                        BUILD_STATS.layouts++;
                        fold(it, c, inner, readCell(it, root.firstChild, c, state, ctxOf(state, (Number.isFinite(it.measureLevel) ? it.measureLevel : 1), it)));
                    });
                }
            });
            for (const it of items) {
                const b = best.get(it);
                it.measured = it.measured || {};
                it.measured[c] = { hMm: Math.ceil(b.hMm * 10) / 10, fits: b.fits && !divFactTooWide(it, size, inner) };
                if (Number.isFinite(b.slackMm)) it.measured[c].slackMm = Math.floor(b.slackMm * 10) / 10;
                // (lf-partopts: the widest the ink drew at this column width - the We Do and lesson rows read it before they
                // offer fewer, wider cells: a cell much wider than its ink has an empty side, EB-SIDE)
                if (b.inkMm > 0) it.measured[c].inkMm = Math.ceil(b.inkMm * 10) / 10;
                // (lf-partopts A r3: the blank cell's needed height - its ink's bottom and bottom padding; the offer gate's EB-BAND)
                if (b.neededMm > 0) it.measured[c].neededMm = Math.floor(b.neededMm * 10) / 10;
                // (KEYLABEL-CLEAR: the ink's top and bottom from the cell's top over both states - a key label's clear strips)
                if (Number.isFinite(b.inkTopMm) && Number.isFinite(b.inkBotMm)) { it.measured[c].inkTopMm = Math.floor(b.inkTopMm * 10) / 10; it.measured[c].inkBotMm = Math.ceil(b.inkBotMm * 10) / 10; }
                if (Number.isFinite(b.inkLeftMm) && Number.isFinite(b.inkRightMm)) { it.measured[c].inkLeftMm = Math.floor(b.inkLeftMm * 10) / 10; it.measured[c].inkRightMm = Math.floor(b.inkRightMm * 10) / 10; }
                if (b.modes && Object.keys(b.modes).length) {
                    it.measured[c].modes = {};
                    for (const [mode, h] of Object.entries(b.modes)) it.measured[c].modes[mode] = h === null ? null : Math.ceil(h * 10) / 10;
                    it.measured[c].inkW = {};
                    for (const [mode, w] of Object.entries(b.inkW || {})) it.measured[c].inkW[mode] = Math.ceil(w * 10) / 10;
                    it.measured[c].innerMm = inner;
                }
                best.set(it, { hMm: 0, fits: true });
            }
        });
        // A MINIMUM COLUMN WIDTH for legacy markup that reflows instead of overflowing (an area
        // model whose part boxes wrap into a pile, a chart window whose rows break): when a
        // narrower column makes the cell much taller than it is at one column, the content has
        // collapsed, and that column count does not fit (DN-10: content never shrinks or
        // re-arranges to fit). A wrapped line of text costs a few mm and is not a collapse.
        for (const it of items) {
            // S2: a support stands BESIDE its problem where the cell is wide enough and under it
            // where it is not, so a wide cell is shorter by design, not a collapse.
            if (it.supportsBox && it.supportsBox.plan) continue;
            if (it.colsLayout) continue;   // a role that lays the cell out per column count on purpose (Error analysis)
            // A template that re-stacks its zones by width on purpose (the word-work cell puts
            // its answer beside the columns at full width, under them in a column) is not a collapse.
            if (it.footprint && it.footprint.restacks) continue;
            const m = it.measured || {};
            const base = m[cols[0]] && m[cols[0]].hMm;
            if (!base) continue;
            for (const c of cols.slice(1)) {
                if (m[c] && m[c].hMm > base * 1.3 && m[c].hMm - base > 12) { m[c].fits = false; why(it, c, 'reflow'); }
            }
        }
    } finally {
        host.remove();
    }
}

/** HD-14: how many lines the title takes at the preset size, measured in Andika 700. */
function measureTitleLines(text, size) {
    if (!text || typeof globalThis.document === 'undefined' || !globalThis.document.body) return 1;
    const document = MDOC && MDOC.body ? MDOC : globalThis.document;
    const s = SIZES[size] || SIZES.L;
    const span = document.createElement('span');
    span.style.cssText = `position:absolute;left:-10000px;top:0;visibility:hidden;white-space:nowrap;font-family:'Andika',sans-serif;font-weight:700;font-size:${s.titlePt}pt;font-feature-settings:"cv04" 1;`;
    span.textContent = text;
    document.body.appendChild(span);
    const wMm = span.getBoundingClientRect().width / PX_PER_MM;
    span.remove();
    return wMm <= LIVE_W_MM - 0.6 ? 1 : 2;
}

/**
 * The teacher's own page title (owner request 2026-11-13, PT-DLG-20), fitted to the header band. The title keeps the size's
 * title token (HD-14: it never shrinks); it wraps to at most TWO lines at the live width (the layout already takes the
 * second line's 6 mm off the body, HEADER_PARTS_MM.titleWrap); past two lines it is cut at the last whole word that
 * still fits with "…", and `truncated` tells the dialog to warn. Measured in Andika 700 with the kit's custom-title rule
 * (css/sheet-kit.css [data-ws-title="custom"]: line-height 7 mm, overflow-wrap anywhere). The fit is taken at the size the
 * page prints (at least M, the size a lesson packet prints when S is asked), so every page of the job prints the same words.
 * @returns {{asked: string, text: string, lines: number, truncated: boolean, size: string}}
 */
export const TITLE_MAX_LINES = 2;
export const TITLE_MAX_CHARS = 200;
export function fitTitle(asked, size = 'L') {
    // (a title over TITLE_MAX_CHARS is far past two lines at any size: it is measured from its first TITLE_MAX_CHARS)
    const text0 = String(asked || '').replace(/\s+/g, ' ').trim().slice(0, TITLE_MAX_CHARS).trim();
    const sz = size === 'S' ? 'M' : (SIZES[size] ? size : 'L');
    const res = { asked: text0, text: text0, lines: text0 ? 1 : 0, truncated: false, size: sz };
    if (!text0 || typeof globalThis.document === 'undefined' || !globalThis.document.body) return res;
    const document = MDOC && MDOC.body ? MDOC : globalThis.document;
    const s = SIZES[sz];
    const box = document.createElement('div');
    box.style.cssText = `position:absolute;left:-10000px;top:0;visibility:hidden;width:${LIVE_W_MM - 0.6}mm;white-space:normal;overflow-wrap:anywhere;text-align:center;line-height:7mm;font-family:'Andika',sans-serif;font-weight:700;font-size:${s.titlePt}pt;font-feature-settings:"cv04" 1;`;
    document.body.appendChild(box);
    const lineMm = 7;
    const linesOf = (t) => { box.textContent = t; return Math.max(1, Math.round(box.getBoundingClientRect().height / PX_PER_MM / lineMm)); };
    try {
        res.lines = linesOf(text0);
        if (res.lines <= TITLE_MAX_LINES) return res;
        // the longest run of whole words that fits two lines with the ellipsis
        const words = text0.split(' ');
        let lo = 1, hi = words.length - 1, best = 0;
        while (lo <= hi) {
            const mid = (lo + hi) >> 1;
            if (linesOf(`${words.slice(0, mid).join(' ').replace(/[\s,;:.\-–—]+$/, '')}…`) <= TITLE_MAX_LINES) { best = mid; lo = mid + 1; } else hi = mid - 1;
        }
        let cut = best ? `${words.slice(0, best).join(' ').replace(/[\s,;:.\-–—]+$/, '')}…` : '';
        // one word longer than two lines on its own: cut inside it (overflow-wrap anywhere)
        if (!cut) { let n = words[0].length; while (n > 1 && linesOf(`${words[0].slice(0, n)}…`) > TITLE_MAX_LINES) n--; cut = `${words[0].slice(0, n)}…`; }
        res.text = cut;
        res.lines = linesOf(cut);
        res.truncated = true;
        return res;
    } finally { box.remove(); }
}

/**
 * The page-title option on a request (`req.header.titleText`, `req.header.titlePos`) turned into the header every role
 * already reads: `title` (the fitted words), `titleLines` (their measured lines, which the layout reserves), `titleCustom`
 * and `titlePos`. A request with neither option (or with them at the defaults: no text, 'below') is returned UNCHANGED, so
 * its pages are byte-identical to the pages before the option existed (ws-frame-title TITLE-IDENT).
 */
async function withTitleOption(req) {
    const h = req && req.header;
    if (!h || typeof h !== 'object' || (!('titleText' in h) && !('titlePos' in h))) return { req, fit: null };
    const text = typeof h.titleText === 'string' ? h.titleText.replace(/\s+/g, ' ').trim() : '';
    const pos = h.titlePos === 'above' ? 'above' : 'below';
    const header = Object.assign({}, h);
    delete header.titleText;
    delete header.titlePos;
    if (pos === 'above') header.titlePos = 'above';
    let fit = null;
    if (text && header.title !== false) {
        await fontsReady();
        // (a lesson packet prints its teaching sheet at L whatever size is asked: its title is fitted at L, so every page
        // of the packet prints the same words)
        fit = fitTitle(text, req.role === 'lesson' ? 'L' : String(req.size || 'L').toUpperCase());
        header.title = fit.text;
        header.titleLines = fit.lines;
        header.titleCustom = true;
    }
    return { req: Object.assign({}, req, { header }), fit };
}

/* ==================================================================== the one entry point */

async function fontsReady() {
    // document.fonts.ready only waits for faces ALREADY loading: on a page's first print the
    // Andika faces the measurement host uses had not been requested yet, so the first sheet was
    // measured in the fallback font and dealt a different count than every later sheet with the
    // same seed (critic 2026-10-03: the lint sweep and a single-skill run disagreed). The faces
    // are requested explicitly before anything is measured.
    try {
        if (typeof document !== 'undefined' && document.fonts) {
            const faces = ['400 28px Andika', '700 28px Andika', 'italic 400 28px Andika', 'italic 700 28px Andika'];
            const load = Promise.all(faces.map((f) => (document.fonts.load ? document.fonts.load(f, '0123456789') : null)).filter(Boolean)).catch(() => {});
            await Promise.race([load.then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 3000))]);
        }
    } catch (e) { /* print anyway */ }
}

/** The column counts a section's layout may choose, so each gets measured. */
function candidateCols(columns, size) {
    // Dense packing (layout.js) may take an Auto section up to DENSE_MAX_COLS_AT[size] columns, so
    // every count it may choose is measured (an unmeasured count would be read as fitting: facts
    // at S in 5 columns stuck out of their 36.8 mm cells by 0.5 mm, critic guided-r1 lint).
    if (columns === 'auto') return Array.from({ length: Math.max(4, DENSE_MAX_COLS_AT[size] || DENSE_MAX_COLS) }, (_, i) => i + 1);
    return Array.from({ length: Math.max(1, columns) }, (_, i) => i + 1);
}

// The teacher footer prints each skill's primary CCSS code (HD-6: codes appear only there). The
// map lives in standards.js, which is loaded on the first print rather than at boot.
let standardsMod = null;
async function loadStandards() {
    if (standardsMod) return standardsMod;
    try { standardsMod = await import('./standards.js'); } catch (e) { standardsMod = null; }
    return standardsMod;
}
function primaryCcss(sk) {
    try {
        if (!standardsMod) return '';
        const code = standardsMod.primaryStandard(sk.categoryId, sk.skillId, { short: true });
        if (code) return code;
        // A skill tagged to its CLOSEST standard (temperature: CCSS names no thermometer) still
        // prints that code, marked as the closest - never a footer with no standard at all
        // (critic EA r5, D).
        const e = standardsMod.standardsEntry(sk.categoryId, sk.skillId);
        if (e && e.approx && e.ccss && e.ccss.length) {
            const short = String(e.ccss[0]).replace(/\.([A-Z])\.(\d+)$/, '.$2');
            return `≈ ${short}`;
        }
    } catch (e) { return ''; }
    return '';
}

/**
 * The levels a skill printed as "M" (every level) really spans: the grades of its CCSS codes, or
 * of the skills its review pool deals. A page is never tabbed "All levels" / "Grade mixed" when its
 * content has a level (critic EA r5, D: number_chart_fill, mixed_placevalue).
 */
function spanGrades(sk) {
    const G = ['K', '1', '2', '3', '4', '5', '6'];
    const gradeOfCode = (c) => { const m = /^(K|\d)\./i.exec(String(c)); return m ? m[1].toUpperCase() : ''; };
    const out = new Set();
    try {
        const e = standardsMod && standardsMod.standardsEntry(sk.categoryId, sk.skillId);
        (e && e.ccss ? e.ccss : []).map(gradeOfCode).filter((g) => G.includes(g)).forEach((g) => out.add(g));
        if (!out.size && isMixedMetaSkill(sk.skillId)) {
            for (const id of getMixedPoolSkills(sk.categoryId, sk.skillId) || []) {
                const g = String(getSkillGrade(id, sk.categoryId) || '').toUpperCase();
                if (G.includes(g)) out.add(g);
            }
        }
    } catch (e) { /* keep none */ }
    return [...out].sort((a, b) => G.indexOf(a) - G.indexOf(b));
}

/**
 * The words a Mixed practice note names a pool by (critic M1 r5): the option the skill's chosen
 * values deal, not the host label - "Addition Facts, + 2 only", never "Addition Facts (within 20)".
 * Without a ticked fact set the skill's own label stands.
 */
function mixedNoteLabel(sk, label, its) {
    let set = '';
    let def = null;
    try {
        set = factSetTitle(sk.categoryId, sk.skillId, sk.opts || {});
        def = optionsFor(sk.categoryId, sk.skillId).find((d) => d.id === 'constant') || null;
    } catch (e) { set = ''; }
    if (!set) return label;
    const base = String(label).replace(/\s*\([^)]*\)\s*$/, '');
    const verb = def ? String(def.titleVerb || def.label || '') : '';
    const f = (its || []).map((it) => factOf(it.q)).find(Boolean);
    const sign = f ? ({ '+': '+', '-': '\u2212', '*': '\u00d7', '/': '\u00f7' }[f.op] || f.op) : '';
    const rest = verb && set.startsWith(verb) && !(def && def.zeroTitle && /,/.test(set)) ? set.slice(verb.length).trim() : '';
    const what = sign && rest ? `${sign} ${rest}` : `${set.charAt(0).toLowerCase()}${set.slice(1)}`;
    return `${base}, ${what} only`;
}

/**
 * The "I Can" title a fact drill's OPTIONS give it (P-31, OPTIONS-CRITIC-R2 §5 #15), or '' to
 * keep the skill's own. A ticked fact set names the page ("I Can add 6"), and a fact band other
 * than the default is said too ("I Can add 6 (facts to 10)", "I Can add facts to 10").
 * factSetTitle() owns the set's name, so the header, the cell label and the key agree.
 */
function optionTitleBase(sk, baseICan) {
    let set = '', bandDef = null, band;
    try {
        set = factSetTitle(sk.categoryId, sk.skillId, sk.opts || {});
        if (set || optionsFor(sk.categoryId, sk.skillId).some((d) => d.id === 'constant')) {
            bandDef = optionsFor(sk.categoryId, sk.skillId).find((d) => d.id === 'band') || null;
            band = bandDef ? normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {}).band : undefined;
        }
    } catch (e) { return ''; }
    const bandMoved = bandDef && band !== undefined && band !== null && band !== bandDef.default;
    const hit = bandMoved ? (bandDef.values || []).find((x) => x.v === band) : null;
    const bandPhrase = hit ? `${String(bandDef.label).toLowerCase()} ${hit.l}` : '';
    if (set) return `I Can ${set.charAt(0).toLowerCase()}${set.slice(1)}${bandPhrase ? ` (${bandPhrase})` : ''}`;
    if (!bandPhrase) return '';
    // A mixed page: the skill's own title with its default bound swapped for the chosen one
    // ("I Can add facts to 20" -> "to 10"; the ×/÷ tables name their largest factor).
    const tok = (v) => (v === 144 ? '12' : v === 225 && bandDef.default === 144 ? '15' : v === 100 && bandDef.default === 144 ? '10' : String(v));
    const re = new RegExp(`\\bto ${tok(bandDef.default)}\\b`);
    return re.test(baseICan) ? baseICan.replace(re, `to ${tok(band)}`) : `${baseICan} (${bandPhrase})`;
}

/** The page title for the chosen options; a count-by row of 15 jumps says so; the tables stay 1 to 12 (wave 1 lane C). */
function optionTitle(sk, baseICan) {
    // (lane lf-ops critic r1 D-CB-2, count-row card §9 Q6: the 15-jump row no longer adds "(15 jumps)" - an option value is
    // never part of the I Can line)
    return optionTitleBase(sk, baseICan);
}

/**
 * A page of ticked levels (skill-options.js level sets): `levelMix` names a mix on the teacher line, and Compare Numbers takes
 * the level and standard of what is ticked - a page of decimals is grade 4 / 5 (4.NF.7, 5.NBT.3b), not the host's grade 2.
 * One whole-number level, as every saved page has, is left as it was.
 */
function applyLevelTags(meta, sk) {
    let mix = '', o = null;
    try { mix = levelSetLabel(sk.categoryId, sk.skillId, sk.opts || {}); o = normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {}); } catch (e) { return; }
    if (mix) { meta.levelMix = mix; meta.levelOpts = o; }
    if (sk.categoryId !== 'placevalue' || !Array.isArray(o.dp) || !Array.isArray(o.band)) return;
    if (!mix && !o.dp.some((d) => Number(d) > 0)) return;
    const tags = [];
    if (o.dp.includes(0)) for (const b of o.band) tags.push(b <= 99 ? ['1', '1.NBT.3'] : b <= 999 ? ['2', '2.NBT.4'] : ['4', '4.NBT.2']);
    if (o.dp.some((d) => d === 1 || d === 2)) tags.push(['4', '4.NF.7']);
    if (o.dp.includes(3)) tags.push(['5', '5.NBT.3b']);
    meta.grades = [...new Set(tags.map((t) => t[0]))].sort();
    meta.grade = meta.grades[0];
    meta.ccss = [...new Set(tags.map((t) => t[1]))].join(', ');
    meta.levelTags = { ccss: [...new Set(tags.map((t) => t[1]))], ee: o.dp.includes(0) };   // (the lesson's own tag line)
}

/** A page with fewer problems than ticked levels (Reason It at L holds two) names the levels it prints, not every one ticked. */
function nameDealtLevels(skills, items) {
    skills.forEach((meta, i) => {
        if (!meta || !meta.levelMix || !meta.levelOpts) return;
        const mixes = items.filter((it) => it && it.q && it.q.pv && it.q.pv.levelMix && String(it.skill || '').split(':').pop() === meta.skillId).map((it) => it.q.pv.levelMix);
        const keys = [...new Set(mixes.map((m) => m.key))];
        if (!keys.length || keys.length >= mixes[0].of) return;
        const has = (at, v) => keys.some((k) => Number(k.split('|')[at]) === Number(v));
        const o = Object.assign({}, meta.levelOpts, { band: meta.levelOpts.band.filter((v) => has(0, v)), dp: meta.levelOpts.dp.filter((v) => has(1, v)) });
        const m = Object.assign({}, meta, { levelMix: '' });
        applyLevelTags(m, { categoryId: meta.categoryId, skillId: meta.skillId, opts: o });
        skills[i] = m;
    });
}

// (+ mixed_numbers_intro, lf-algebra 2026-11-20: its title and instruction follow mnTask - compose / name write the mixed number)
const TITLE_FROM_OPTS = new Set(['count_by_tables', 'mult_properties', 'arrays_groups', 'mixed_numbers_intro']);
/** Skill metadata the frame prints: label, level, and the strings the role reads. */
function skillMeta(sk, q) {
    // A ranged + / − id whose band (or regrouping, on a _mixed id) is set below its own name
    // deals a lower rung: the page is titled and labelled by that rung, never by a band it is not
    // printing (OPTIONS-CRITIC-R2 §5 #15). Every other skill names itself.
    let nameId = sk.skillId;
    try { nameId = opsRoutedSkill(sk.categoryId, sk.skillId, sk.opts || {}) || sk.skillId; } catch (e) { nameId = sk.skillId; }
    if (nameId !== sk.skillId && !SKILL_FULL_LABELS[nameId]) nameId = sk.skillId;
    const label = SKILL_FULL_LABELS[nameId] || (q && q.skillLabel) || sk.skillId;
    let grade = null;
    try { grade = getSkillGrade(sk.skillId, sk.categoryId); } catch (e) { grade = null; }
    const meta = { categoryId: sk.categoryId, skillId: sk.skillId, label, grade: grade === null || grade === undefined ? '' : String(grade), ccss: sk.ccss || primaryCcss(sk) };
    if (!/^(K|[1-6])$/i.test(meta.grade)) {
        const span = spanGrades(sk);
        if (span.length) { meta.grades = span; meta.grade = span[0]; }
    }
    // (Q-A: an item that carries its own standards - a vocabulary page dealt from one lesson's word set - prints them)
    applySheetTags(meta, q);
    applyLevelTags(meta, sk);
    // Wave 1 lane C2: count_by_tables titles itself from its options (a typed step, counting back, a typed start).
    let titleOpts = {};
    // (lane lf-ops critic r1 D-MP-8: mult_properties' title, Rule and vocabulary follow the property dealt - its `forms` -
    // so its strings read the options as count_by_tables' do; arrays_groups names arrays or equal groups the same way)
    if (TITLE_FROM_OPTS.has(sk.skillId)) {
        try {
            const no = normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {});
            // the one-page sheet prints only the rows that fit: the title names those, in the order they print
            if (no.onePage && no.rows && no.rows.length) no.rows = onePageRows(no.rows);
            titleOpts = { opts: no };
        } catch (e) { titleOpts = {}; }
    }
    // chart_120 (card chartwindow §3, L28): the chart's I Can follows its band (band 120: "a chart to 120"), read from the options
    // (and the charts to 20, 30, 40 and 50: no hundreds chart is on the page)
    if (sk.skillId === 'hundreds_chart_fill' && sk.opts && [20, 30, 40, 50, 120].includes(Number(sk.opts.band))) titleOpts = { opts: { band: Number(sk.opts.band) } };
    const words = skillWords(Object.assign({ answerType: q && q.answerType, printFormat: q && q.printFormat }, meta, titleOpts, { skillId: nameId }));
    meta.iCan = sk.iCan || optionTitle(sk, words.iCan) || words.iCan;
    meta.instructionKey = q ? instructionKeyFor(q, words) : words.instructionKey;
    // (a lesson ref's own library key - the detailed lesson maker, lesson 2 - wins on every band)
    if (typeof sk.instructionKey === 'string' && INSTRUCTION_LIBRARY[sk.instructionKey]) meta.instructionKey = sk.instructionKey;
    return meta;
}

/**
 * A problem that only ever prints one column (a word problem, a wide picture, a three-clock row,
 * a time line). practice.js `splitWide` puts such problems in a full-width group at the bottom
 * of a section whose other problems keep their columns (owner ruling 2026-09-25).
 */
function oneColumnOnly(it, n) {
    try { return it.fclass === 'word' || it.fclass === 'wide' || itemCap(itemInfo(it, { size: n.size, look: n.look, paper: n.paper, mode: 'print' })) < 2; } catch (e) { return false; }
}

/**
 * One-section layout for a set of host items, exactly as the role will compute it. A practice
 * section that mixes problems of both kinds (a review pool: Mixed Time deals clock faces and time
 * lines) is split by the role, so its capacity is the split page's: the narrow problems in their
 * columns, the full-width ones under them, one row each (2026-09-25, AP4: Mixed Time printed three
 * clocks a page in one column because two of its nine skills are full width).
 */
/**
 * HEIGHT CLASSES (critic 2026-10-24 D2). A legacy cell's measurement is normally not trusted to size
 * a row to (layout.js measuredH: its markup reflows), so a pool of legacy problems prints on a
 * uniform grid sized for its tallest member. A ONE-skill section whose first measured run (the
 * probe) is all legacy and spreads over 1.6 x in height is a pool of very different drawings
 * (mixed_coordinates); when its tallest problem also takes over half the grid (so the uniform grid
 * holds one row a page), its items are marked `hClass`, measuredH reads their measured heights, and
 * the role pages them by height class. Decided once per section, from its first measure (the probe).
 */
const HCLASS_SPREAD = 1.6;
function heightClassOf(sec, items, gridMm) {
    if (!sec || !items || !items.length) return;
    if (sec.heightClass === undefined) {
        const hOf = (it) => { const m = it && it.measured; if (!m) return 0; const c = Object.keys(m).map(Number).sort((a, b) => a - b)[0]; return (m[c] && m[c].hMm) || 0; };
        const hs = items.map(hOf);
        // Local: only a pool whose TALLEST problem takes over half the grid, i.e. the uniform grid
        // holds one row a page and a short problem would print alone in a page-tall cell.
        sec.heightClass = (sec.skills || []).length === 1 && items.length >= 2 && hs.every((h) => h > 0)
            && items.every((it) => it.legacy || it.template === 'legacy') && Math.max(...hs) > HCLASS_SPREAD * Math.min(...hs)
            && Number(gridMm) > 0 && Math.max(...hs) > Number(gridMm) / 2
            // ... and only a pool with read-only figures (sheet/adapters.js legacyReadFig): the cells
            // CL-4b starts at the top, so a page-tall row leaves its whole spare height under them.
            && items.some((it) => it.q && legacyReadFig(it.q));
    }
    if (sec.heightClass) for (const it of items) if (it) it.hClass = true;
}

const layoutBase = (role, section, items) => ({ role, columns: section.columns, count: items.length, floor: section.floor, gridH: section.gridH, sharedPage: section.sharedPage, dense: section.dense, maxCols: section.maxCols, noCap: section.noCap, pageCap: section.pageCap, freeRows: section.freeRows, ...(section.noStretch ? { noStretch: section.noStretch } : {}), ...(section.fillClamped ? { fillClamped: true } : {}) });

/**
 * The column-work group a practice page splits off (practice.js fineSplit), exactly as the role
 * splits it, or null: {mid, fine, cols}. layoutOf counts the page with it, and buildSheetOnce's
 * whole-rows check fills that group's last row with column work (wave 1 lane D round 7).
 */
function fineSplitOf(role, section, items, n, ctx) {
    if (!(role === 'independent' || role === 'more-practice') || (n.anchors && n.anchors !== 'off') || section.gridH || items.length < 2) return null;
    if (section.columns && section.columns !== 'auto') return null;
    const narrow0 = items.filter((it) => !oneColumnOnly(it, n));
    return fineSplit(Object.assign({}, layoutBase(role, section, items), { floor: null }), narrow0, ctx.paper, LIVE_W_MM, { size: n.size, look: n.look });
}

function layoutOf(role, section, items, n, ctx) {
    const base = layoutBase(role, section, items);
    const opts = { size: n.size, look: n.look, header: ctx.header };
    // (S6 sections: the columns are also tried on the grid net of the anchor band - layout.js resolveBandedLayout)
    const whole = resolveBandedLayout(base, section.anchorMm || 0, items, ctx.paper, LIVE_W_MM, opts);
    // HEIGHT CLASSES (critic 2026-10-24 D2): a one-skill legacy pool whose problems differ a lot in
    // height (mixed_coordinates: 95 mm read-only grids beside 217 mm transform choices) is paged by
    // each problem's OWN measured height (heightClassOf), as the CL-41 split pages full-width
    // problems apart: a page holds as many of the run as pack onto it, tallest class first
    // (groupByHeight + packByHeight, the role's own pagination), so a short read-only grid is
    // never one problem alone in a row sized for the tallest item of the pool.
    if ((role === 'independent' || role === 'more-practice') && !(n.anchors && n.anchors !== 'off') && !section.gridH
        && items.length && items.every((it) => it && it.hClass)) {
        const maxRows = Math.max(1, Math.floor(whole.ceiling / whole.cols), whole.rows);
        let cap = 0;
        for (let k = 1; k <= Math.min(items.length, MAX_ITEMS); k++) {
            const ch = packByHeight(groupByHeight(items.slice(0, k), whole.cols), whole.cols, { gridFirstMm: whole.gridH, gridContMm: whole.gridHCont, maxRows, cellH: whole.cellH, force: true });
            if (!ch || ch.length > 1) break;
            cap = k;
        }
        if (cap > whole.perPage) return Object.assign({}, whole, { perPage: cap, heightClass: true });
        return whole;
    }
    if (!(role === 'independent' || role === 'more-practice') || (n.anchors && n.anchors !== 'off') || section.gridH || items.length < 2) return whole;
    const wide = items.filter((it) => oneColumnOnly(it, n));
    const narrow0 = items.filter((it) => !oneColumnOnly(it, n));
    // the column problems of a mixed section in a group of their own (practice.js fineSplit)
    const fs = fineSplitOf(role, section, items, n, ctx);
    const narrow = fs ? fs.mid : narrow0;
    if (!fs && (!wide.length || !narrow.length)) return whole;
    const Ln = resolveSectionLayout(Object.assign({}, base, { count: narrow.length, floor: floorOf(narrow) }), narrow, ctx.paper, LIVE_W_MM, opts);
    if (!fs && Ln.cols <= whole.cols) return whole;
    const Lw = wide.length ? resolveSectionLayout(Object.assign({}, base, { columns: 1, count: wide.length, floor: null }), wide, ctx.paper, LIVE_W_MM, opts) : null;
    const Lf = fs ? resolveSectionLayout(Object.assign({}, base, { columns: fs.cols, count: fs.fine.length, floor: null }), fs.fine, ctx.paper, LIVE_W_MM, opts) : null;
    // How many of the run a page holds: the items come in the order they are dealt (the probe is
    // the start of the run), so the first N are counted exactly; past the probe, the probe's share
    // of each group is assumed. Each group's rows are drawn at its layout's cell height; the
    // split-off groups share the section's instruction line (paginate.js placeSections).
    const G = Ln.gridH;
    // Wave 5.2 (critic nl-r4 D1 / D2): a page with the number-line band and no column-work group
    // counts its two parts with the band's squeeze (splitPairH), as main does; otherwise the lane's
    // three-group count (narrow / wide / column work, wave 1 lane D round 7 - r12d) below.
    if (!fs && Lw && Number(ctx.header && ctx.header.refBandMm) > 0) {
        const hN = splitCellH(Ln), hW = splitCellH(Lw);
        const isWide = items.map((it) => oneColumnOnly(it, n));
        const f = wide.length / items.length;
        const count = (Gm, a, b, Lna, Lwa, squeeze) => {
            let n = 1;
            for (let N = 2; N <= 40; N++) {
                const nw = N <= items.length ? isWide.slice(0, N).filter(Boolean).length : Math.round(N * f);
                const nn = N - nw;
                const rowsN = Math.ceil(nn / Lna.cols);
                if (rowsN * a + nw * b > Gm - 0.99 && !(squeeze && splitPairH(a, Lna.hMin, rowsN, b, Lwa.hMin, nw, Gm - 1.01))) break;
                n = N;
            }
            return n;
        };
        let best = count(G, hN, hW, Ln, Lw, false);
        // Wave 5.2 (critic nl-r4 D1 / D2): with the number-line band the two parts' rows give up their
        // slack (practice.js splitPairH, as the role lays them out), up to the count the page holds
        // without the band - never more, so the band never packs a page tighter than its absence.
        if (Number(ctx.header && ctx.header.refBandMm) > 0) {
            const opts0 = Object.assign({}, opts, { header: Object.assign({}, ctx.header, { refBandMm: 0 }) });
            const Ln0 = resolveSectionLayout(Object.assign({}, base, { count: narrow.length, floor: floorOf(narrow) }), narrow, ctx.paper, LIVE_W_MM, opts0);
            const Lw0 = resolveSectionLayout(Object.assign({}, base, { columns: 1, count: wide.length, floor: null }), wide, ctx.paper, LIVE_W_MM, opts0);
            if (Ln0.cols === Ln.cols) {
                const off = count(Ln0.gridH, splitCellH(Ln0), splitCellH(Lw0), Ln0, Lw0, false);
                best = Math.max(best, Math.min(off, count(G, hN, hW, Ln, Lw, true)));
            }
        }
        return Object.assign({}, Ln, { perPage: best, splitWide: true });
    }
    const hW = Lw ? splitCellH(Lw) : 0, hF = Lf ? splitCellH(Lf) : 0;
    const fineSet = new Set(fs ? fs.fine : []);
    const kind = items.map((it) => (oneColumnOnly(it, n) ? 'w' : fineSet.has(it) ? 'f' : 'n'));
    const share = (k) => kind.filter((x) => x === k).length / items.length;
    let best = 1;
    for (let N = 2; N <= 40; N++) {
        const cnt = (k) => (N <= items.length ? kind.slice(0, N).filter((x) => x === k).length : Math.round(N * share(k)));
        const nw = cnt('w'), nf = cnt('f'), nn = N - nw - nf;
        const rN = Math.ceil(nn / Ln.cols);
        // every row of a split-off group holds its tallest problem and its grid's borders
        // r12d: never under the row a split part PRINTS (practice.js partCellH: its tallest problem's
        // measured row + the grid's borders + 2 mm, within its cell). With the true cell heights
        // (r12c) the old estimate had no hidden slack left, so pool deals counted ~3 mm a row short
        // ran onto a second page (mixed_addition M More Practice letter A: 3 problems where B had 7).
        const partH = (L) => (L ? Math.min(L.cellH, L.hMin + 1 + GRID_BORDERS_MM + 2) : 0);
        const hWr = Lw ? Math.max(hW, Lw.hMin + GRID_BORDERS_MM, partH(Lw)) : 0;
        const groups = (rN > 0 ? 1 : 0) + (nw > 0 ? 1 : 0) + (nf > 0 ? 1 : 0);
        const h = rN * Math.max(splitCellH(Ln, fs ? rN : 0), partH(Ln)) + nw * hWr + (Lf ? Math.ceil(nf / Lf.cols) * Math.max(hF, partH(Lf)) : 0) + Math.max(0, groups - 1) * GRID_BORDERS_MM;
        if (h > G - 0.99) break;
        best = N;
    }
    return Object.assign({}, Ln, { perPage: best, splitWide: true });
}

/**
 * The measured worst case of a set of items, per column count: the tallest cell, and whether all
 * fit. With `ctx` ({size, look, paper}) it also records whether all fit with the AUTO margins
 * (`autoFits`, DN-15). Without it, an Auto section sized from its probe (say 3 columns, because
 * one probed stacked item is too wide for 4 under the Auto slack) could be laid out again from
 * the few items finally kept (all narrow facts, so 4 columns): the count was dealt for 3 columns,
 * the grid drew 4, and a blank run appeared after the last item (PT-ENG-9, PG-15).
 */
function floorOf(items, ctx = null) {
    const out = {};
    // A mixed section's full-width problems are split off into a group of their own (practice.js
    // splitWide), so they do not set the floor of the problems that keep their columns.
    if (ctx && items.length > 1) {
        const narrow = items.filter((it) => !oneColumnOnly(it, ctx));
        if (narrow.length && narrow.length < items.length) items = narrow;
    }
    for (const it of items) {
        for (const [c, m] of Object.entries(it.measured || {})) {
            const f = out[c] || (out[c] = { hMm: 0, fits: true });
            f.hMm = Math.max(f.hMm, m.hMm || 0);
            f.fits = f.fits && m.fits !== false;
            if (ctx) f.autoFits = f.autoFits !== false && autoFitsAt(it, Number(c), { size: ctx.size, look: ctx.look, paper: ctx.paper, availableWidthMm: LIVE_W_MM });
        }
    }
    return out;
}

/* ================================================================ S5 / S6 anchor problems */

const ANCHOR_FIRST = 6;           // candidates generated before the page capacity is known
const ANCHOR_MAX = 48;            // candidates per skill at most (side by side on a long run)

/**
 * The worked examples of ONE skill (design/SUPPORTS.md S5-S6). Candidates are generated under
 * their OWN seeds (never a pupil item's seed), sorted easy-first (research: easy numbers first),
 * drawn as anchors and measured, so the page reserves a band that holds any of them.
 * `take(pupilItems, count)` then picks examples that are none of the pupil's problems (review
 * note 5: an anchor is a sibling item, never the same item).
 */
function anchorSet(sk, si, n, { variant, colsList, twinCols, level }) {
    const cands = [];
    const seen = new Set();
    let next = 0;
    let eligible = null;
    let post = null;            // (side by side: measures fresh twins in their pairs, measureSide2)
    const base = ((n.seed ^ 0x2545F491) + si * 65537) >>> 0;
    const isShort = (a) => !!(a.source.footprint && a.source.footprint.exampleShort);
    // (and one whose wholes and top number differ, and shaded and white parts too, so the pupil sees which number goes where: 1 3/4 before 1 1/2, 1 2/4)
    const short = (a) => { const p = isShort(a) && a.source.q.cell && a.source.q.cell.payload; return p ? 2 * Math.round(anchorHeightMm(a, 1) / 2) + (p.w === p.n || 2 * p.n === p.d ? 1 : 0) : 0; };
    const grow = (want) => {
        const fresh = [];
        while (cands.length < Math.min(want, ANCHOR_MAX) && next < ANCHOR_MAX * 3) {
            const seed = (base + next * 7919) >>> 0;
            next++;
            let q = null;
            try { q = generateQuestionFor({ category: sk.categoryId, skill: sk.skillId, opts: sk.opts, seed, itemIndex: 0 }); } catch (e) { q = null; }
            if (!q || seen.has(signature(q))) continue;
            seen.add(signature(q));
            const it = hostItem({ q, skill: sk }, si, n.size, { supports: false });
            if (eligible === null) eligible = anchorEligible(it);
            if (!eligible) return;
            const a = anchorItem(it, level === undefined ? { variant, twinCols } : { variant, twinCols, level, greyNewest: true });
            cands.push(a);
            fresh.push(a);
        }
        if (fresh.length) measureItems(fresh, { size: n.size, look: n.look, colsList });
        if (fresh.length && post) post(fresh);
        // Easy numbers first; a stable order, so the same seed reprints the same examples.
        // (`exampleShort` on a template's footprint, opt-in: a mixed number with more wholes draws more bars, and the band kept the height of
        // the tallest of its first three while the shortest printed - 30 mm white under it and one problem a page; ws-page-rules EXAMPLE-ONE)
        cands.sort((x, y) => short(x) - short(y) || easeScore(x.source.q) - easeScore(y.source.q) || signature(x.source.q).localeCompare(signature(y.source.q)));
    };
    grow(ANCHOR_FIRST);
    if (cands.length && cands.every(isShort)) grow(ANCHOR_FIRST * 3);   // (enough short ones that a pupil problem never takes the last)
    return {
        get eligible() { return !!eligible; },
        get items() { return cands; },
        grow,
        /** A measure run on every candidate generated from now on (and on those already there). */
        set post(fn) { post = fn; if (fn && cands.length) fn(cands.slice()); },
        /** The band height every candidate fits in (mm). */
        // The easiest few are the ones a page uses; a later, taller one is never picked into a
        // band that cannot hold it (see `take` callers).
        heightMm: (cols = 1) => Math.max(0, ...(cands.length && cands.every(isShort) ? cands.filter((a) => anchorHeightMm(a, cols) <= anchorHeightMm(cands[0], cols) + 2) : cands.slice(0, 3)).map((a) => anchorHeightMm(a, cols))),
        /** `count` examples that are none of the pupil items (cycled if the skill runs out). */
        take(pupil, count) {
            const sigs = new Set(pupil.filter((it) => it && it.q).map((it) => signature(it.q)));
            const sigOf = (a) => signature(a.source.q);
            // (CROSS-GIVEAWAY, lead 2026-11-14: an anchor shows its answers, so a chart anchor holds none of the squares a pupil
            // window on the sheet leaves empty - the anchors join the sheet's chart deal (chart-giveaway.js) at their pick)
            const pupilCw = pupil.map((it) => it && it.q && chartOfQ(it.q)).filter(Boolean);
            // (the whole packet is one sheet - critic blanks B2: the pupil windows of its other pages count too)
            for (const k of _cwAll(new Set())) { const [, r, c, g, fl = ''] = k.split(':'); if (!fl.includes('s')) pupilCw.push({ rows: r.split('.').map(Number), cols: c.split('.').map(Number), gaps: g ? g.split('.').map(Number) : [] }); }
            const cwOk = (a) => { const c = a && a.source && chartOfQ(a.source.q); return !c || !pupilCw.some((p) => p.gaps.some((g) => c.rows.includes(Math.floor((g - 1) / 10)) && c.cols.includes((g - 1) % 10))); };
            const free = () => cands.filter((a) => !sigs.has(sigOf(a)) && cwOk(a)).length;
            if (free() < count) grow(cands.length + count - free() + 2);
            const pool = pupilCw.length && free() >= count ? cands.filter(cwOk) : cands;
            const picked = pickDistinct(pool, sigs, count, sigOf, (a) => String((a.source.q && a.source.q.text) || '').replace(/[^0-9]/g, ''));
            // (the chosen chart examples join the sheet as SHOWN windows: every later window of the packet keeps its gaps off them)
            const shownKeys = new Set(picked.map((a) => a && a.source && chartOfQ(a.source.q)).filter(Boolean).map((c) => cwKey(c, true)));
            if (shownKeys.size) _cwSheet.set(`anchors:${si}:${(n.lessonInput && n.lessonInput.part) || ''}:${variant}`, shownKeys);
            return picked;
        },
    };
}

/** What a build did with anchors, for the dialog and the tests: the mode, each example, the notes. */
function anchorSummary(mode, list, notes) {
    const seen = new Set();
    const examples = [];
    for (const a of list) {
        if (!a || !a.source || seen.has(a)) continue;
        seen.add(a);
        examples.push({ section: a.section, pool: a.pool, variant: a.anchor, skill: a.skill, text: String(a.source.q.text || ''), ans: a.source.q.ans, sig: signature(a.source.q), measured: a.measured, pairMm: a.pairMm, pair4Mm: a.pair4Mm, pair2Mm: a.pair2Mm, side4: a.side4 });
    }
    return { mode, examples, notes: notes.slice() };
}

/**
 * Build a sheet.
 *
 * @param {Object} req
 * @param {string} req.role                 any of SHEET_ROLES: 'independent', 'more-practice', and the
 *        P7.2b roles 'opener', 'scripted-model', 'guided', 'error-analysis', 'review', 'test'
 *        ('test-b' = Form B), 'pre-skill-check', 'word-problems', 'fact-rows', 'fact-probe',
 *        'mixed-practice', 'true-false', 'reason-it', 'stretch' (the print screen's names in
 *        ROLE_ALIASES are accepted too). A fact layout asked of a non-fact skill throws an
 *        Error with `unsupported: true` and the reason, which the print screen shows.
 * @param {{skills: {categoryId, skillId, opts?, weight?}[], count?: number|'auto', pages?: number,
 *          columns?: 'auto'|number, instructionKey?: string}[]} req.sections
 * @param {'S'|'M'|'L'} [req.size]           default 'L'
 * @param {'auto'|'ican'|'daily'} [req.look] default 'auto' (= I Can on these roles)
 * @param {'A4'|'Letter'} [req.paper]        default 'A4'
 * @param {Object} [req.header]              {name, date, score, tab, title, lesson}; false hides a part
 * @param {number} [req.seed]                the same seed reprints the same sheet
 * @param {string} [req.form]                'A'
 * @param {boolean} [req.key]                default true
 * @param {string[]} [req.letters]           More Practice: which letters (default from the count)
 * @returns {Promise<{pupilHtml, keyHtml, pageCount, keyPageCount, fits, items, plan, seed, notes}>}
 */
/**
 * Wave 5.2: the number line a sheet asks for - the first skill on it that offers the line
 * (skill-options.js numberLineFits) with it ticked on. null when none does. `sections` = the
 * sections whose numbers the line must cover (every section of a skill that asked for it).
 */
// Wave 5.2: the check pages that carry no hint scaffold by default (P-SC-5: hints on tests are
// the teacher's option, `req.testHints`).
const NO_HINT_ROLES = new Set(['test', 'pre-skill-check', 'fact-probe']);
/**
 * Draw the line from the page's own items into the band reserved for it (`nline.hMm`) and put it
 * on `header`. ONE line per page, shared by every section that asked for it (a mixed page draws
 * one line covering all their numbers): one reference in one place, one reserved height, so the
 * capacity of every section is decided once and a pupil never meets two different scales.
 */
function drawNumberLine(nline, items, size, header) {
    // The skill's own line (one per skill and options, every role alike: critic nl-r1 D6), widened
    // only by the page's items; several skills share one merged line (D8).
    let spec = mergedLine(nline.reqs, items.map((it) => it.q));
    let band = refLineHTML(spec, { size, widthMm: LIVE_W_MM, hMm: nline.hMm });
    if (band.natural > nline.hMm + 0.05) {
        spec = mergedLine(nline.reqs.map((r) => Object.assign({}, r, { opts: Object.assign({}, r.opts, { nlStep: stepName(nline.spec0.step) }) })), items.map((it) => it.q));
        band = refLineHTML(spec, { size, widthMm: LIVE_W_MM, hMm: nline.hMm });
    }
    header.refBand = band.html;
    return { from: spec.from, to: spec.to, step: stepName(spec.step), covers: spec.covers, missing: spec.missing, hMm: nline.hMm, notes: band.notes.concat(spec.notes || []), warn: spec.warn };
}

/**
 * Wave 5.2 (critic nl-r4 D1, nl-r5 D2): the page-count rule's last resort. While the plan runs
 * past the `wanted` pages, the section with the most items gives up its last one and the page is
 * planned again (`replan(items)` -> plan). `items` is changed in place. Returns {plan, trimmed}.
 */
export function trimToPages(plan, items, wanted, replan) {
    let trimmed = 0;
    for (let guard = 0; plan.pages.length > wanted && guard < 24; guard++) {
        const bySec = new Map();
        items.forEach((it, i) => { const si = Number(it.section) || 0; if (!bySec.has(si)) bySec.set(si, []); bySec.get(si).push(i); });
        const donor = [...bySec.entries()].filter(([, ix]) => ix.length > 1).sort((x, y) => y[1].length - x[1].length)[0];
        if (!donor) break;
        items.splice(donor[1][donor[1].length - 1], 1);
        trimmed++;
        plan = replan(items);
    }
    return { plan, trimmed };
}

/**
 * Wave 5.2: the skills of a sheet that ask for the number line (skill-options.js numberLineFits,
 * ticked on), the sections they hold, and the band reserved for their ONE merged line before any
 * capacity is worked out. null when none asks.
 */
function numberLineRequest(n) {
    const reqs = [];
    const sections = new Set();
    const keys = new Set();
    n.sections.forEach((sec, si) => {
        for (const sk of sec.skills) {
            if (!numberLineFits(sk.categoryId, sk.skillId)) continue;
            const o = normalizeOptions(sk.categoryId, sk.skillId, sk.opts || {});
            if (!o.nlOn) continue;
            sections.add(si);
            const k = `${sk.categoryId}:${sk.skillId}`;
            if (!keys.has(k)) reqs.push({ categoryId: sk.categoryId, skillId: sk.skillId, opts: sk.opts || {} });
            keys.add(k);
        }
    });
    if (!reqs.length) return null;
    const spec0 = mergedLine(reqs, []);
    if (!spec0) return null;
    const band0 = refLineHTML(spec0, { size: n.size, widthMm: LIVE_W_MM });
    return { reqs, sections, keys, spec0, hMm: band0.hMm, html: band0.html };
}

/**
 * Round 9 (critic r7 D7-2): every deal starts in a task of its own, so a sheet that is dealt
 * several times never blocks the page for the whole search, and the work is counted (`stats`).
 */
/**
 * Each grid cell of a plan carries its item's index in the bridge's returned `items` (critic eb-r5 m1): `ebItem` on the plan
 * item, written by the kit's grid as data-eb-item on the cell. ws-empty-band EB-FOOT pairs each cell with ITS OWN item's
 * measured footprint by it (a page that reorders its items is never judged against another item's footprint). Matched by the
 * item's question object; a plan item with no match carries nothing. Nothing draws from it.
 */
/* ============================================ mixed-class boundary re-deal (lf-ops-props r5, lead ruling (b') 2026-11-13) */
/**
 * Lead ruling (b'): a row of `noStretch` cells (arrays, arrays-turn, count-row - answered in place, top-started, a row at most
 * NO_STRETCH_ROOM x its shortest) that MIXES height classes - its tallest cell over NO_STRETCH_ROOM x its shortest, so the short
 * cell keeps a band over 20 % whatever the row does - has its BOUNDARY item(s) dealt again: each is swapped, in its own place,
 * for an item of the page's MAJORITY height class (the NO_STRETCH_ROOM height window holding most of that grid's cells) from
 * the SAME ladder step (`ladderStep`: its template, kind, task and drawing). Nothing is dropped, the count and the ladder order
 * are kept; a pass whose swaps would change the page count is undone and its rows are reported (`stuck`), never forced.
 * No allowance: a row the swaps cannot even out stays reported. Every other page deals exactly as before.
 */
export const ladderStep = (q) => {
    const c = q && q.cell;
    const p = (c && c.payload) || {};
    return [c && c.template, p.kind || '', p.type || '', p.ask ? 'ask' : '', p.draw || '', q && q.skillId].join('|');
};
/** Every grid of a plan with its page number (1-based): [{page, grid}]. */
function planGrids(plan) {
    const out = [];
    let page = 0;
    const walk = (s) => {
        if (!s || typeof s !== 'object') return;
        if (s.kind === 'grid') out.push({ page, grid: s });
        if (Array.isArray(s.contents)) s.contents.forEach(walk);
        if (s.content) walk(s.content);
        if (Array.isArray(s.parts)) s.parts.forEach(walk);
    };
    for (const sh of (plan && plan.sheets && plan.sheets.length ? plan.sheets : [plan || {}])) {
        for (const pg of (sh.pages && sh.pages.length ? sh.pages : [{ sections: sh.sections || [] }])) { page++; (pg.sections || []).forEach(walk); }
    }
    return { grids: out, pages: page };
}
/** The NO_STRETCH_ROOM window [lo, hi] (mm) holding the most of `hs`; a tie takes the shorter window (it never adds a page). */
function majorityWindow(hs) {
    let best = null;
    for (const b of [...new Set(hs)].sort((x, y) => x - y)) {
        const n = hs.filter((h) => h >= b - 0.05 && h <= b * NO_STRETCH_ROOM + 0.05).length;
        if (!best || n > best.n) best = { n, lo: b, hi: b * NO_STRETCH_ROOM };
    }
    return best;
}
/** The mixed noStretch rows of a plan: [{page, cols, row: [item index], hs, win, boundary: [item index]}]. */
export function mixedNoStretchRows(plan, items) {
    const idx = new Map((items || []).map((it, i) => [it && it.q, i]).filter(([q]) => q));
    const { grids } = planGrids(plan);
    const out = [];
    for (const { page, grid } of grids) {
        const cols = Math.floor(Number(grid.cols) || 1);
        const list = grid.items || [];
        if (cols < 2 || list.length < 2) continue;
        const ix = list.map((pi) => (pi && idx.has(pi.q) ? idx.get(pi.q) : -1));
        if (ix.some((i) => i < 0) || !ix.every((i) => items[i].footprint && items[i].footprint.noStretch)) continue;
        const hs = ix.map((i) => measuredH(items[i], cols));
        if (hs.some((h) => !(h > 0))) continue;
        const win = majorityWindow(hs);
        for (let r = 0; r < ix.length; r += cols) {
            const row = ix.slice(r, r + cols), rh = hs.slice(r, r + cols);
            if (row.length < 2 || !(Math.max(...rh) > NO_STRETCH_ROOM * Math.min(...rh) + 0.05)) continue;
            const inWin = (h, w) => h >= w.lo - 0.05 && h <= w.hi + 0.05;
            const w = rh.some((h) => inWin(h, win)) ? win : majorityWindow(rh);
            out.push({ page, cols, row, hs: rh, win: w, boundary: row.filter((_, k) => !inWin(rh[k], w)) });
        }
    }
    return out;
}
/**
 * Swap the boundary items of every mixed noStretch row (see above) and plan again; at most three passes. `replan(items)` plans
 * the same input with the new items; `n` the normalised request (seed, size, look). Returns {plan, swaps, stuck}.
 */
function evenMixedRows(plan, items, replan, n) {
    const swaps = [], stuck = [];
    const REDEAL_TRIES = 80;
    for (let pass = 0; pass < 3; pass++) {
        const rows = mixedNoStretchRows(plan, items);
        if (!rows.length) break;
        const before = planGrids(plan).pages;
        const seen = new Set(items.map((it) => it && it.q && signature(it.q)));
        const undo = [];
        let salt = 0;
        for (const r of rows) {
            for (const i of r.boundary) {
                const it = items[i];
                const sk = it && it.skillRef;
                salt++;
                if (!sk || it.twin || it.wrong || it.legacy) { stuck.push({ page: r.page, item: i + 1, why: 'not re-dealable (twin, wrong answer or legacy cell)' }); continue; }
                const step = ladderStep(it.q);
                const colsList = Object.keys(it.measured || {}).map(Number).filter(Number.isFinite);
                let nu = null;
                for (let k = 0; k < REDEAL_TRIES && !nu; k++) {
                    const seed = ((Number(n.seed) >>> 0) + 7349 * (i + 1) + 104723 * (pass + 1) + 15485863 * k + 31 * salt) >>> 0;
                    let q = null;
                    try { q = generateQuestionFor(Object.assign({ category: sk.categoryId, skill: sk.skillId, opts: sk.opts, seed, itemIndex: 9000 + 13 * i + k }, sk.range ? { range: sk.range } : {})); } catch (e) { q = null; }
                    if (!q || ladderStep(q) !== step || seen.has(signature(q)) || !turnFitsTwo(q, sk)) continue;
                    let cand;
                    try { cand = hostItem({ q, skill: sk }, it.section, n.size, { mix: null }); } catch (e) { continue; }
                    settlePrompts([cand], it.instructionKey);
                    for (const key of Object.keys(it)) if (!(key in cand) && key !== 'measured' && key !== 'measureWhy') cand[key] = it[key];
                    measureItems([cand], { size: n.size, look: n.look, colsList: colsList.length ? colsList : [r.cols] });
                    const h = measuredH(cand, r.cols);
                    if (h >= r.win.lo - 0.05 && h <= r.win.hi + 0.05) nu = cand;
                }
                if (!nu) { stuck.push({ page: r.page, item: i + 1, why: `no item of the ${Math.round(r.win.lo)}-${Math.round(r.win.hi)} mm class from ladder step ${step} in ${REDEAL_TRIES} deals` }); continue; }
                undo.push([i, it]);
                seen.add(signature(nu.q));
                items[i] = nu;
                swaps.push({ page: r.page, item: i + 1, from: Math.round(measuredH(it, r.cols) * 10) / 10, to: Math.round(measuredH(nu, r.cols) * 10) / 10, step });
            }
        }
        if (!undo.length) break;
        const next = replan(items);
        if (planGrids(next).pages !== before) {
            for (const [i, it] of undo) items[i] = it;
            for (const [i] of undo) { const s = swaps.findIndex((x) => x.item === i + 1); if (s >= 0) swaps.splice(s, 1); stuck.push({ page: rows.find((r) => r.row.includes(i)).page, item: i + 1, why: `the swap changes the page count (${before} -> ${planGrids(next).pages})` }); }
            break;
        }
        plan = next;
    }
    return { plan, swaps, stuck };
}

    // (critic cbt r1 m1: a count-by page is titled by the rows it DEALT, not the rows option - a one-page count of the default
    // rows deals 2s to 7s and was titled "I Can count by 2s to 12s". The rows the page prints, in print order, title it.)
function retitleByDealt(skills, hostItems, n) {
    for (let si = 0; si < skills.length; si++) {
        const m = skills[si];
        if (!m || m.skillId !== 'count_by_tables' || n.sections.some((sec) => sec.skills.some((k) => k.skillId === 'count_by_tables' && k.iCan))) continue;
        const its = hostItems.filter((it) => it && it.q && it.q.skillId === 'count_by_tables' && it.q.countBy);
        if (!its.length) continue;
        const rows = [];
        for (const it of its) { const c = it.q.countBy; const dir = c.dir === 'down' ? 'down' : 'up'; if (!rows.some((r) => r.step === c.step && r.dir === dir)) rows.push({ step: c.step, start: 'step', dir }); }
        rows.sort((a, b) => a.step - b.step);
        try {
            const sk0 = n.sections.flatMap((sec) => sec.skills).find((k) => k.skillId === 'count_by_tables') || {};
            const no = Object.assign({}, normalizeOptions('multiplication', 'count_by_tables', sk0.opts || {}), { rows });
            const w = skillWords(Object.assign({}, m, { iCan: undefined, opts: no }));
            if (w && w.iCan) skills[si] = Object.assign({}, m, { iCan: w.iCan });
        } catch (e) { /* keep the options' title */ }
    }
}

/** The dealt items a plan places (each item whose question object the plan's pages hold), in dealt order. */
function placedItems(plan, items) {
    const qs = new Set();
    const seen = new Set();
    const walk = (o, d) => {
        if (!o || typeof o !== 'object' || seen.has(o) || d > 40) return;
        seen.add(o);
        if (o.q && typeof o.q === 'object') qs.add(o.q);
        for (const v of Array.isArray(o) ? o : Object.values(o)) if (v && typeof v === 'object' && !(v.countBy && v === o.q)) walk(v, d + 1);
    };
    for (const sh of (plan && plan.sheets && plan.sheets.length ? plan.sheets : [plan || {}])) walk(sh.pages || sh.sections || [], 0);
    return (items || []).filter((it) => it && it.q && qs.has(it.q));
}

function tagItemIndex(plan, items) {
    const idx = new Map((items || []).map((it, i) => [it && it.q, i]).filter(([q]) => q));
    const walk = (s) => {
        if (!s || typeof s !== 'object') return;
        // (a plan item that holds several questions - `qs` - carries the list of their indices: data-eb-item="3,4")
        // (critic ebitem-r1 m2: one that matched only SOME of them also carries ebPartial "k/n": data-eb-partial, an EB-FOOT note)
        if (s.kind === 'grid') for (const pi of s.items || []) {
            if (!pi) continue;
            const t = ebItemOf(pi, idx);
            if (t.ebItem !== undefined) pi.ebItem = t.ebItem;
            if (t.ebPartial) pi.ebPartial = t.ebPartial;
        }
        if (Array.isArray(s.contents)) s.contents.forEach(walk);
        if (s.content) walk(s.content);
        if (Array.isArray(s.parts)) s.parts.forEach(walk);
    };
    for (const sh of (plan && plan.sheets && plan.sheets.length ? plan.sheets : [plan || {}])) for (const pg of (sh.pages && sh.pages.length ? sh.pages : [{ sections: sh.sections || [] }])) (pg.sections || []).forEach(walk);
}

const BUILD_STATS = { deals: 0, dealMs: 0, checks: 0, checkMs: 0, measured: 0, measureHits: 0, measureMs: 0, layouts: 0 };
const nowMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
/** Resolve in a NEW macrotask (the page paints and answers input in between). */
function nextTask() {
    return new Promise((res) => {
        if (typeof window === 'undefined') { res(); return; }
        if (typeof MessageChannel === 'function') {
            const ch = new MessageChannel();
            ch.port1.onmessage = () => { ch.port1.close(); res(); };
            ch.port2.postMessage(0);
        } else if (typeof setTimeout === 'function') setTimeout(res, 0);
        else res();
    });
}
async function buildSheetOnce(req = {}) {
    await nextTask();
    const t0 = nowMs();
    BUILD_STATS.deals++;
    try { return await buildSheetDeal(req); } finally { BUILD_STATS.dealMs += nowMs() - t0; }
}

/**
 * SF-34: touch numerals never print under 24 pt, so on an S / M page the touch cells are raised
 * (stacks and sentences to L, 28 pt; facts to 24 pt or more). The fit line says so instead of
 * naming the page's own digit size alone.
 */
function touchFitLine(line, html, size) {
    // (critic r5 R5-7: a ÷ fact's touch support is a tally row that carries no ws-tn, and the fact prints at L's digits)
    if (size !== 'L' && !/ws-tn/.test(html || '') && /data-ws-support-on="touch"/.test(html || '')) return line.replace(/Digits (\d+) pt\./, (m, pt) => `Digits ${pt} pt; touch-dot facts ${SIZES.L.digitPt} pt.`);
    if (size === 'L' || !/ws-tn/.test(html || '')) return line;
    const stack = /class="ws-stack/.test(html), fact = /class="ws-fact/.test(html);
    const what = stack && fact ? 'touch-dot cells 24-28 pt' : stack ? 'touch-dot cells 28 pt' : 'touch-dot facts 24 pt or more';
    return line.replace(/Digits (\d+) pt\./, (m, pt) => `Digits ${pt} pt; ${what}.`);
}

async function buildSheetDeal(req = {}) {
    setOnePagePaper(req.paper);      // before the request is read: it counts the one-page rows the paper holds
    const n = normaliseRequest(req);
    // `ebItem: false` (ws-empty-band EB-ITEMPARITY, critic ebitem-r1 m3): the same sheet with no data-eb-item tags, to prove the
    // tags change nothing else in the pupil page or its key
    n.ebTag = req.ebItem !== false;
    if (!n.sections.length) throw new Error('buildSheet: no section has a skill');
    await fontsReady();
    await loadStandards();
    MDOC = await measureDocument();
    const paper = n.paper;

    // The frame words decide the header height, which decides gridH (HD-12 / HD-14): resolve the
    // title first, from the first item of each skill.
    const firstQ = new Map();
    const metaOf = (sk) => {
        const key = `${sk.categoryId}:${sk.skillId}`;
        if (!firstQ.has(key)) {
            let q = null;
            try { q = generateQuestionFor({ category: sk.categoryId, skill: sk.skillId, opts: sk.opts, seed: n.seed, itemIndex: 0 }); } catch (e) { q = null; }
            firstQ.set(key, skillMeta(sk, q));
        }
        return firstQ.get(key);
    };
    if (n.role === 'lesson') return buildLesson(n, metaOf);
    if (!PRACTICE_ROLES.has(n.role)) return buildRoleSheet(n, metaOf);
    // (a practice page - a lesson's practice page among them: its step strip / lesson tab marks it; lead ruling (a), band 120 = 3)
    _cwPart = n.role || '';
    _cwLessonPractice = !!(n.stepStrip || n.lesson || /^Practice/.test(String(n.tabId || '')));
    if (_cwLessonPractice) for (const k of [..._cwSheet.keys()]) if (String(k).startsWith(`${_cwPart}|`)) _cwSheet.delete(k);

    // DN-31 / DN-34: a section of several skills is GROUPED, never silently mixed - one
    // sub-section per skill, in the order the teacher listed them, each with its own library
    // instruction. A counted section is dealt into the sub-sections by weight; a page-driven one
    // shares its page(s) between them (see `shareRows` below).
    n.sections = n.sections.flatMap((sec, gi) => {
        if (sec.skills.length < 2) return [Object.assign({}, sec, { group: null })];
        const dealt = sec.count ? dealSkills(sec.skills, sec.count) : null;
        const w = sec.skills.map((k) => Math.max(0, Number(k.weight || k.percent) || 0));
        const tw = w.reduce((a, b) => a + b, 0);
        return sec.skills.map((k, i) => Object.assign({}, sec, {
            skills: [k],
            count: dealt ? dealt.filter((x) => x === k).length || null : null,
            instructionKey: undefined,
            group: { id: gi, share: tw > 0 ? w[i] / tw : 1 / sec.skills.length },
        })).filter((x) => !dealt || x.count);
    });
    // S2: a sheet of ONE section whose skill ticks supports that clash, mixed section by section,
    // becomes one sub-section per alternative (section A touch dots, section B dot tiles). Each
    // sub-section lays out and reserves room for its OWN support only, so a page is as full as it
    // is without supports, less that support's own size.
    // Facts card F4 (owner 2026-11-07; critic laned-restart r4 R4-5): a FADED PACKET of several pages is dealt in support
    // order, one stage a page (all, then the light part, then none: supports.js fadeTo / fadeLevel), each page its own
    // section, so its rows are sized to the supports THAT page carries - never to the first page's reserved room.
    if (n.sections.length === 1 && n.role === 'independent' && n.anchors === 'off') {
        const staged = fadeStages(n.sections[0], n);
        if (staged) { n.sections = staged; n.coverage = undefined; }
    }
    const unsplit = n.sections;
    if (n.sections.length === 1 && n.role === 'independent' && n.anchors === 'off') n.sections = n.sections.flatMap((sec, gi) => splitBySupports(sec, gi, n));

    const skills = n.sections.flatMap((s) => s.skills.map(metaOf));
    const titles = [...new Set(skills.map((s) => s.iCan))];
    const title = typeof n.header.title === 'string' && n.header.title.trim() ? n.header.title.trim()
        : titles.length === 1 ? titles[0] : 'Mixed practice';
    const header = Object.assign({}, n.header, { titleLines: n.header.title === false ? 0 : n.header.titleCustom && n.header.titleLines ? Number(n.header.titleLines) : measureTitleLines(title, n.size) });
    const layoutHeader = { tab: n.header.tab === false ? false : ['Level', 'Strand', 'Id'], title: n.header.title === false ? '' : title, titleLines: header.titleLines };
    const lctx = { paper, header: layoutHeader };
    // Wave 5.2: the number line at the top of the page. Its band is reserved NOW, from a seeded
    // sample of the skill, so the capacity below is decided with it (no split cell, rebalanced
    // last page); the line itself is drawn from the page's real items once they exist.
    const nline = numberLineRequest(n);
    if (nline) {
        header.refBandMm = layoutHeader.refBandMm = nline.hMm;
        header.refBand = nline.html;
    }
    // A lesson's step reminder strip sits above the grid on every page: the grid is that much
    // shorter (the strip's height comes off the body, never off a cell).
    // (a lesson's `practiceBlocks`: two or three sections on ONE page, under the strip when it prints, share its body by
    // their `blockShare` weights, each under its own instruction line)
    const blk = n.sections.filter((sec) => !sec.gridH && sec.blockShare > 0);
    if (blk.length > 1) {
        const room = bodyHeightMm(paper, layoutHeader) - blk.length * instructionMm(n.size) - (n.stepStrip ? n.stepStrip.hMm : 0) - 1;
        const tw = blk.reduce((a, sec) => a + sec.blockShare, 0);
        for (const sec of blk) sec.gridH = Math.floor(room * sec.blockShare / tw * 1000) / 1000;
    }
    if (n.stepStrip) {
        for (const sec of n.sections) if (!sec.gridH) sec.gridH = Math.floor((bodyHeightMm(paper, layoutHeader) - instructionMm(n.size) - n.stepStrip.hMm) * 1000) / 1000;
    }

    // S5 / S6: the worked examples of each section's skill, generated and measured BEFORE the
    // page capacity is decided, so the capacity reserves their band (sections) or their half of
    // every row (side by side). A skill with no real worked steps gets none, and the dialog says so.
    const anchorMode = n.anchors;
    // Owner ruling B (critic anchors-r1): a side twin is drawn at the pupil's own scaffold level
    // (practice.js composeSheet: level 1 on Independent and More Practice), so it has exactly the
    // heads row and answer row the problem beside it has - same drawing, same scaffolds; and
    // (ruling C, S5) its newest marks are grey (anchors.js anchorHtml greyNewest).
    // (owner ruling, 2026-10-24: the sections band too - every worked example on every page type)
    const PUPIL_LEVEL = 1;
    const anchorNotes = [];
    const instrMm = instructionMm(n.size);
    const askedCols = n.sections.map((sec) => ({ columns: sec.columns, maxCols: sec.maxCols }));
    // (side by side: the pairs are measured in a print-like document - printMeasureDoc)
    const mdoc = anchorMode === 'side' ? await printMeasureDoc() : null;
    const anchorSets = anchorMode === 'off' ? [] : n.sections.map((sec, si) => {
        const sk = sec.skills[0];
        const set = anchorSet(sk, si, n, anchorMode === 'side'
            ? { variant: 'side', colsList: [1, 2], twinCols: 2, level: PUPIL_LEVEL } : { variant: 'band', colsList: [1], twinCols: 4, level: PUPIL_LEVEL });
        if (!set.eligible) { anchorNotes.push(ineligibleNote(metaOf(sk).label)); return null; }
        if (anchorMode === 'side') sec.columns = 2;
        else { sec.maxCols = 4; sec.anchorMm = set.heightMm(1); }
        return set;
    });
    /** A section's items as the layout sees them: side by side puts a twin before each. */
    const withTwins = (si, items) => {
        const set = anchorMode === 'side' ? anchorSets[si] : null;
        if (!set || !set.items.length) return items;
        return sideItems(items, items.map((_, i) => set.items[i % set.items.length]));
    };
    /** Pupil problems a page of this section holds, from its layout (anchors taken off). */
    const capFromL = (sec, si, L) => {
        if (anchorMode === 'sections' && anchorSets[si]) {
            const body = sec.gridH ? sec.gridH + instrMm : bodyHeightMm(paper, layoutHeader);
            return blockPlan({ cols: L.cols, hMin: L.hMin, cellH: L.cellH, bodyMm: body, instrMm, anchorMm: sec.anchorMm, count: sec.count || undefined }).perPage;
        }
        if (anchorMode === 'side' && anchorSets[si] && anchorSets[si].items.length) return Math.max(1, Math.floor((L.cols === 1 ? sideFit(Object.assign({}, L, { rows: Math.max(2, L.rows - (L.rows % 2)) }), anchorSets[si].items).rows : sideFit(L, anchorSets[si].items).perPage) / 2));
        return Math.min(L.perPage, pageCapOf(sec, n.size));
    };
    const floorWith = (si, items) => floorOf(anchorMode === 'side' && anchorSets[si] ? items.concat(anchorSets[si].items) : items, n);

    const build = (sectionIdx, sec, count, baseSeed, extra = {}) => {
        const gen0 = generateRun(sec.skills, count, baseSeed, Object.assign({ itemCount: sec.count || null }, extra));
        const gen1 = sec.divFade ? gen0.map((g, _i, all) => factFade(g, sec, fadeFactEm(all))) : gen0.map((g) => (sec.divUnder ? factUnder(g, { plain: true }) : KEEPOUT_ROLES.has(n.role) ? factKeepout(g) : g));
        const gen2 = divUnderTabSection(sec, n.size) ? gen1.map(factUnderTab) : gen1;
        // (an example above the problems: the two ways of mult_three_two_ways side by side, one problem a row - equation.js `beside`)
        const besideOk = anchorMode === 'sections';
        const gen = besideOk ? gen2.map((g) => { const cl = g && g.q && g.q.cell; return cl && cl.payload && cl.payload.chain && (cl.payload.form === 'both' || cl.payload.form === 'missing')
            ? Object.assign({}, g, { q: Object.assign({}, g.q, { cell: Object.assign({}, cl, { payload: Object.assign({}, cl.payload, { beside: true }) }) }) }) : g; }) : gen2;
        const mix = { key: sectionIdx, count: n.sections.length, sheet: n.mix, alt: sec.supportAlt, stage: sec.fadeStage };
        return gen.map((g) => settlePrompts([hostItem(g, sectionIdx, n.size, { mix })], sec.instructionKey || metaOf(g.skill).instructionKey)[0]);
    };

    // Critic anchors-r1 (3): an example and one of its problems must share a page (PG-21). Side by
    // side falls back to the twin above its problem (one column, practice.js layoutSheet), and a
    // band to the compact band; a pair taller than the page even so (a whole multiplication chart
    // above a chart) gets no example, and the dialog says so.
    const bandInstead = [];
    const bandChosen = [];      // (of those: the band holds more problems, the twin is not too wide)
    anchorSets.forEach((set, si) => {
        if (!set || !set.items.length) return;
        const sec = n.sections[si];
        const G = (sec.gridH ? sec.gridH : bodyHeightMm(paper, layoutHeader) - instrMm) - 1;
        const probe = build(si, sec, 4, (n.seed + si * 100003) >>> 0);
        measureItems(probe, { size: n.size, look: n.look, colsList: [1] });
        // (`exampleShort`: two problems must follow the example - one alone is copying, critic layouts-r2 LY6; at L two do not fit, so the
        // page prints two problems without it and the note says so)
        const least = set.items.every((a) => a.source.footprint && a.source.footprint.exampleShort) ? 2 : 1;
        if (least > 1 && anchorMode === 'side') { bandInstead.push(metaOf(sec.skills[0]).label); return; }   // (its bars and diagram take the full width)
        const pr = least * Math.max(0, ...probe.map((it) => (it.measured && it.measured[1] && Number.isFinite(it.measured[1].hMm) ? it.measured[1].hMm + 1 : 0)));
        if (!(pr > 0)) return;
        const twinMm = (s) => (anchorMode === 'side' ? Math.min(...s.items.map((a) => anchorHeightMm(a, 1))) : s.heightMm(1));
        if (twinMm(set) + pr <= G) {
            // Owner ruling A: pairs that fill under half of the two-column row print four columns
            // (anchors.js sideFit reads `side4` / `pair4Mm` on the twins).
            if (anchorMode === 'side') {
                // S3 task 1: every twin measured in its content-sized pair, now and as the set grows
                const tpl2 = measureSide2(probe.map((it) => [set.items[0], it]), { size: n.size, look: n.look, mdoc }) || '';
                const s4 = measureSide4(probe.map((it, i) => [set.items[i % set.items.length], it]), { size: n.size, look: n.look, mdoc });
                // (and every twin the set grows later carries the same two- and four-column plan, so
                // the page's capacity is never read from a twin with no measure - S3)
                set.post = (fresh) => {
                    measureSide2(fresh.map((a, i) => [a, probe[i % probe.length]]), { size: n.size, look: n.look, tpl: tpl2, mdoc });
                    for (const a of fresh) { a.side4 = s4.ok; a.pair4Mm = s4.ok ? s4.hMm : 0; a.pair2Mm = s4.h2Mm; a.cols4 = s4.tpl || ''; }
                };
                // Owner ruling (2026-10-24; S3 task 5): a pair that fills under half of its row
                // (H13's band) and does not stand four abreast either - a wide picture, a coin
                // row, a place-value chart (shade_fraction, money_count, place_value_10x) - takes
                // its worked example in a band ABOVE its problems, never beside them. The three the
                // owner named do so at every size (at L their pairs fill just over half a row).
                const key = `${sec.skills[0].categoryId}:${sec.skills[0].skillId}`;
                // (and a twin too wide for half the page whose one-column pair - twin over problem - fills more than half the
                // page: side by side would print the example and ONE problem a page, 47 % blank - visual-quality critic r1
                // F21, the sentence stories at L; the band above the problems holds the page's capacity)
                const wideTwin = set.items.every((a) => a.measured && a.measured[2] && a.measured[2].fits === false);
                const onePair = 2 * (twinMm(set) + pr) > G;
                const sentenceStory = set.items.every((a) => { const cl = a.source && a.source.q && a.source.q.cell; return !!(cl && cl.template === 'word-work' && cl.payload && cl.payload.layout === 'sentence'); });
                // (three numbers both ways: six lines beside a three-line example left half its cell white; the missing factor: the few easy
                // number sets left over gave the same two examples again and again beside five problems - critic layouts-r1 LY5)
                const chainBand = probe.every((it) => { const cl = it.q && it.q.cell; return !!(cl && cl.payload && cl.payload.chain && (cl.payload.form === 'both' || cl.payload.form === 'missing')); });
                if (chainBand) bandChosen.push(metaOf(sec.skills[0]).label);
                if (chainBand || (!s4.ok && s4.band >= SIDE4_BAND) || SIDE_BAND_ONLY.includes(key) || (wideTwin && (onePair || sentenceStory))) bandInstead.push(metaOf(sec.skills[0]).label);
            }
            return;
        }
        if (anchorMode === 'sections') {
            const compact = anchorSet(sec.skills[0], si, n, { variant: 'compact', colsList: [1], twinCols: 4, level: PUPIL_LEVEL });
            if (compact.eligible && compact.items.length && compact.heightMm(1) + pr <= G) {
                anchorSets[si] = compact;
                sec.anchorMm = compact.heightMm(1);
                return;
            }
        }
        anchorSets[si] = null;
        if (anchorMode === 'side') sec.columns = askedCols[si].columns;
        else { sec.maxCols = askedCols[si].maxCols; delete sec.anchorMm; }
        anchorNotes.push(least > 1 ? `${metaOf(sec.skills[0]).label}: a worked example and two problems are too tall to share a page at size ${n.size}, so this page prints without examples.${n.size === 'L' ? ' Size M prints the example.' : ''}`
            : `${metaOf(sec.skills[0]).label}: a worked example and its problem are too tall to share a page at size ${n.size}, so this page prints without examples.`);
    });
    if (anchorMode === 'side' && bandInstead.length) {
        const res = await buildSheetDeal(Object.assign({}, req, { anchors: 'sections' }));
        const wide = bandInstead.filter((l) => !bandChosen.includes(l));
        const note = [wide.length ? `${wide.join(', ')}: the worked example is too wide to stand beside its problem, so it prints in a band above the problems.` : '',
            bandChosen.length ? `${bandChosen.join(', ')}: the worked example prints in a band above the problems, so that more problems fit on the page.` : ''].filter(Boolean).join(' ');
        res.anchors = Object.assign({}, res.anchors, { mode: 'sections', asked: 'side', notes: ((res.anchors && res.anchors.notes) || []).concat(note) });
        res.notes = [...new Set((res.notes || []).concat(anchorNotes, note))];
        return res;
    }
    // Critic anchors-r1 (2): a sheet none of whose skills has worked steps prints no example, so
    // it is planned EXACTLY as anchors 'off' (same columns, packing and splits); the dialog keeps
    // the mode asked for and its notes.
    if (anchorMode !== 'off' && anchorSets.every((s) => !s)) {
        const res = await buildSheetDeal(Object.assign({}, req, { anchors: 'off' }));
        res.anchors = { mode: anchorMode, examples: [], notes: anchorNotes.slice() };
        res.notes = [...new Set((res.notes || []).concat(anchorNotes))];
        return res;
    }
    const notes = [];
    let hostItems = [];
    const measure = (items, sec) => { measureItems(items, { size: n.size, look: n.look, colsList: candidateCols(sec.columns, n.size) }); heightClassOf(sec, items, bodyHeightMm(paper, layoutHeader) - instrMm); };
    const PROBE = 16;

    /**
     * A page of a skill is sized by the SKILL, not by the handful of items that end up on it
     * (PT-ENG-9): PROBE items are measured first and their worst case becomes the section's
     * floor. Items are then generated for the FINAL count, because a section of several skills
     * is dealt by weight for the count it prints - a slice of a larger deal would drop the last
     * skill. A single-skill run is deterministic item by item (seed + i), so its probe is simply
     * the start of the run and is reused.
     */
    const probeRun = (sec, si, base) => {
        const seen = new Set();
        const kept = new Map();
        const items = build(si, sec, PROBE, base, { seen, kept });
        measure(items, sec);
        return { items, seen, kept };
    };
    const finalRun = (sec, si, base, count, probe) => {
        if (sec.skills.length === 1) {
            if (count <= probe.items.length) return probe.items.slice(0, count);
            const more = build(si, sec, count - probe.items.length, base, { startIndex: probe.items.length, seen: probe.seen, kept: probe.kept });
            measure(more, sec);
            probe.items = probe.items.concat(more);
            return probe.items.slice(0, count);
        }
        const items = build(si, sec, count, base);
        measure(items, sec);
        return items;
    };

    /**
     * Sub-sections of one grouped section that print "a page" share it: the body under their
     * instruction lines is split by weight, every sub-section keeps at least one row of its own
     * tallest cell, and each then lays out in its own share (`section.gridH`), so the rows come
     * from the skill's own cell height and never from a whole-page stretch (PG-11). The shares
     * sum to one body, so nothing splits and nothing shrinks (PG-20, PG-21). Returns the item
     * count of each sub-section per page, or null for a section that is not grouped.
     * SHARED PAGES (2027-01-01): asked for N pages, every page is shared out on its own (`pagePlans`: one entry a page, its
     * sections in the teacher's order, each with its own grid height and count) and `splitIntoPages` prints them so. Before, each skill's
     * N rows were placed one skill after another, a page a row: 4 skills on 2 pages printed 5 pages, the first one row tall.
     */
    const pagePlans = [];
    const sharedFill = { used: false, asked: 0, lone: new Map() };   // (asked: the pages the grouped sections were asked for; lone: the count a skill alone on its page had before it was filled)
    const shareFree = n.sections.map((sec) => !!sec.freeRows);
    // (S3: a side section's least is one ROW OF PAIRS as it prints - the twin's own measured
    // pair, two- or four-column, whichever is shorter - not the layout's hMin; a shared page
    // gave a 4-column side row 60 mm for a 100 mm pair, and its steps ran out of the cell)
    const sideRowOf = (si, layouts) => {
        if (anchorMode !== 'side' || !anchorSets[si] || !anchorSets[si].items.length || layouts[si].cols === 1) return 0;
        const tw = anchorSets[si].items;
        const two = Math.max(...tw.map((a) => anchorHeightMm(a, 2)));
        const four = tw.every((a) => a.side4 && a.pair4Mm > 0) ? Math.max(...tw.map((a) => a.pair4Mm)) : Infinity;
        return Math.min(two, four);
    };
    const shareRows = (layouts) => {
        const out = n.sections.map(() => null);
        const groups = new Map();
        n.sections.forEach((sec, si) => { if (sec.group && !sec.count) { if (!groups.has(sec.group.id)) groups.set(sec.group.id, []); groups.get(sec.group.id).push(si); } });
        const body = bodyHeightMm(paper, layoutHeader) - 1;
        const instr = instructionMm(n.size);
        // S3: side by side, the members whose least rows do not all fit one page are packed onto
        // pages in order, and each page's body is shared among the members it holds - not one
        // page's share for all (the side pairs' measured rows overran it, the last members went
        // overleaf and page 1 kept 2 problems over a 45 % empty strip: DN-2, PAGEFILL).
        const pageGroups = [];
        pagePlans.length = 0;
        for (const all of groups.values()) {
            // Lane D R4 (L-DENSITY PG-23, div_facts with three partner sections at S / M / L): DIFFERENT skills sharing a page
            // (not one skill's support split / fade parts), without side anchors too,
            // members whose least rows do not all fit one page are packed onto pages in order and each page's body is
            // shared among the members it holds. Before, the four shared ONE page's body, the last member ran overleaf
            // with its single row (2 problems, under a third of a page) and nothing grew to fill that page.
            if (anchorMode !== 'side') {
                const least0 = (si) => layouts[si].hMin + 1 + instr + (anchorMode === 'sections' && anchorSets[si] ? n.sections[si].anchorMm || 0 : 0);
                const kinds0 = new Set(all.map((j) => (n.sections[j].skills || []).map((x) => `${x.categoryId}:${x.skillId}`).join(',')));
                // (`ownPage` on a template's footprint, opt-in so no other template's page changes: rows so tall that two skills' rows and
                // instruction lines leave a third of a shared page white - a mixed-number partition at M, three rows a page alone and
                // two shared: print-lint sections L-DENSITY LONE / PAGEFILL)
                const ownPage = (si) => { const its = probesOf(si) || []; return its.length > 0 && its.every((it) => it && it.footprint && it.footprint.ownPage); };
                if (kinds0.size < 2 || !all.some(ownPage) && all.reduce((a, si) => a + least0(si), 0) <= body) { pageGroups.push({ members: all, body }); continue; }
                const bodyCont0 = bodyHeightMm(paper, layoutHeader, { cont: true }) - 1;
                let cur0 = [], used0 = 0, pb0 = body;
                for (const si of all) {
                    const nd = least0(si);
                    // (`ownPage`: the member prints on pages of its own, as a skill printed alone)
                    if (ownPage(si)) {
                        if (cur0.length) pageGroups.push({ members: cur0, body: pb0 });
                        pageGroups.push({ members: [si], body: pageGroups.length || cur0.length ? bodyCont0 : body });
                        cur0 = []; used0 = 0; pb0 = bodyCont0;
                        continue;
                    }
                    if (cur0.length && used0 + nd > pb0) { pageGroups.push({ members: cur0, body: pb0 }); cur0 = []; used0 = 0; pb0 = bodyCont0; }
                    cur0.push(si);
                    used0 += nd;
                }
                if (cur0.length) pageGroups.push({ members: cur0, body: pb0 });
                continue;
            }
            const bodyCont = bodyHeightMm(paper, layoutHeader, { cont: true }) - 1;
            const least = (si) => Math.max(layouts[si].hMin * (anchorSets[si] && anchorSets[si].items.length && layouts[si].cols === 1 ? 2 : 1), sideRowOf(si, layouts)) + 1 + instr;
            let cur = [], used = 0, pageBody = body;
            for (const si of all) {
                const nd = least(si);
                if (cur.length && used + nd > pageBody) { pageGroups.push({ members: cur, body: pageBody }); cur = []; used = 0; pageBody = bodyCont; }
                cur.push(si);
                used += nd;
            }
            if (cur.length) pageGroups.push({ members: cur, body: pageBody });
        }
        const sharePage = ({ members, body }, turn) => {
            // S6 sections: every member keeps room for its anchor band too.
            const band = (si) => (anchorMode === 'sections' && anchorSets[si] ? n.sections[si].anchorMm || 0 : 0);
            const avail = body - members.length * instr;
            // S6 side by side in ONE column: a twin sits above its problem, so a member's least is a
            // PAIR of rows (practice.js layoutSheet pages whole pairs), not one row.
            const pairOf = (si) => (anchorMode === 'side' && anchorSets[si] && anchorSets[si].items.length && layouts[si].cols === 1 ? 2 : 1);
            // (sideRowOf, S3: a side section's least is one row of pairs as it prints)
            const needOf = (si) => Math.max(layouts[si].hMin * pairOf(si), sideRowOf(si, layouts)) + 1 + band(si);
            let need = members.map(needOf);
            // S6 sections: when the members' bands and one row each do not fit one page, every
            // member takes the COMPACT band (one state, steps beside; Mixed practice's), so a page of
            // several skills stays one page instead of spilling a section overleaf.
            if (anchorMode === 'sections' && need.reduce((a, v) => a + v, 0) > avail) {
                for (const si of members) {
                    if (!anchorSets[si]) continue;
                    const compact = anchorSet(n.sections[si].skills[0], si, n, { variant: 'compact', colsList: [1], twinCols: 4, level: PUPIL_LEVEL });
                    if (!compact.eligible || !compact.items.length) continue;
                    anchorSets[si] = compact;
                    n.sections[si].anchorMm = compact.heightMm(1);
                }
                need = members.map(needOf);
            }
            const tw = members.reduce((a, si) => a + n.sections[si].group.share, 0) || 1;
            let h = members.map((si) => avail * n.sections[si].group.share / tw);
            // Every member gets at least one row; the others give up the height it lacks.
            for (let k = 0; k < members.length; k++) {
                if (h[k] >= need[k]) continue;
                const lack = need[k] - h[k];
                h[k] = need[k];
                // The lack is taken from the others' spare room, largest spare first, several donors
                // if need be (one donor alone often cannot give a whole row).
                let left = lack;
                const donors = members.map((_, j) => j).filter((j) => j !== k && h[j] > need[j]).sort((x, y) => (h[y] - need[y]) - (h[x] - need[x]));
                for (const j of donors) {
                    if (left <= 0) break;
                    const give = Math.min(left, h[j] - need[j]);
                    h[j] -= give;
                    left -= give;
                }
            }
            // (`wholeRows` on a template's footprint, opt-in so no other template's page changes - lf-vocab r9, print-lint
            // sections L-DENSITY DN-2 / LONE at S and L: a one-column member whose share held ONE row and a half took
            // the page's whole share as one tall cell, so a two-skill sheet printed one Match 3 alone on page 1. Such a
            // member takes one more whole row from the others' spare room, when they keep the rows they had.)
            members.forEach((si, k) => {
                const its = probesOf(si) || [];
                if (!its.length || !its.every((it) => it && it.footprint && it.footprint.wholeRows)) return;
                const row = layouts[si].hMin;
                if (!(row > 0)) return;
                const rowsNow = Math.max(1, Math.floor((h[k] - 1 - band(si)) / row + 1e-6));
                const want = (rowsNow + 1) * row + 1 + band(si) - h[k];
                if (want <= 0) return;
                const rowsOf = (j) => { const r = layouts[members[j]].hMin; return r > 0 ? Math.max(1, Math.floor((h[j] - 1 - band(members[j])) / r + 1e-6)) : 1; };
                const keep = (j) => rowsOf(j) * layouts[members[j]].hMin + 1 + band(members[j]);
                const spare = members.reduce((a, _, j) => a + (j === k ? 0 : Math.max(0, h[j] - Math.max(need[j], keep(j)))), 0);
                if (spare + 1e-6 < want) return;
                let left = want;
                members.forEach((_, j) => { if (j === k || left <= 0) return; const give = Math.min(left, Math.max(0, h[j] - Math.max(need[j], keep(j)))); h[j] -= give; left -= give; });
                h[k] += want;
            });
            members.forEach((si, k) => {
                const sec = n.sections[si];
                sec.freeRows = !!shareFree[si];
                sec.gridH = Math.max(need[k], Math.floor(h[k] * 1000) / 1000);
                // Lane D R4: layout.js keeps a shared grid's row inside it - for a page shared by DIFFERENT skills (a
                // support split of one skill, the fade packet's parts, keeps its own column choice)
                const skillSet = new Set(members.map((j) => (n.sections[j].skills || []).map((x) => `${x.categoryId}:${x.skillId}`).join(',')));
                if (skillSet.size > 1) sec.sharedPage = true;
                const L = resolveBandedLayout({ role: n.role, columns: sec.columns, count: 0, floor: sec.floor, gridH: sec.gridH, dense: sec.dense, maxCols: sec.maxCols, noCap: sec.noCap, pageCap: sec.pageCap, freeRows: sec.freeRows, sharedPage: sec.sharedPage }, sec.anchorMm || 0,
                    withTwins(si, probesOf(si)), paper, LIVE_W_MM, { size: n.size, look: n.look, header: layoutHeader });
                out[si] = capFromL(sec, si, L);
            });
            if (anchorMode === 'off' && !req._noFill) fillShared(members, avail, turn, out, pageGroups.some((g) => g.members[0] !== members[0] && n.sections[g.members[0]].group.id === n.sections[members[0]].group.id));
        };
        // one page after another: every page group once, then again from the first until the pages asked for are printed
        const bodyCont = bodyHeightMm(paper, layoutHeader, { cont: true }) - 1;
        sharedFill.asked = 0;
        for (const all of groups.values()) {
            const own = pageGroups.filter((g) => all.includes(g.members[0]));
            const pages = Math.max(own.length, ...all.map((si) => n.sections[si].pages || 1));
            const plans = [];
            sharedFill.asked += Math.max(...all.map((si) => n.sections[si].pages || 1));
            // (the first pages last: a section's own `gridH` is then its first page's, as on a one-page sheet)
            for (let j = pages - 1; j >= 0; j--) {
                const g = own[j % own.length];
                sharePage(j < own.length ? g : { members: g.members, body: bodyCont }, Math.floor(j / own.length));
                plans.unshift(g.members.map((si) => ({ si, count: out[si], gridH: n.sections[si].gridH, freeRows: n.sections[si].freeRows })));
            }
            // (a page filled by one skill holds at most twice the fewest problems of the group's other pages: DN-2, no page under half used)
            const held = plans.map((pg) => pg.reduce((a, x) => a + x.count, 0));
            const most = 2 * Math.min(...held);
            for (const pg of plans) for (const x of pg) {
                const f = sharedFill.lone.get(x.si);
                if (f && x.count > most) { x.count = Math.max(f.was, most - most % f.cols); out[x.si] = x.count; }   // (whole rows)
            }
            if (all.some((si) => (n.sections[si].pages || 1) > 1)) pagePlans.push(...plans);
        }
        return out;
    };
    /**
     * A page shared by DIFFERENT skills whose whole rows leave more than 15 % of it white (two skills at M: one row each, half a
     * page empty) takes more rows: first each skill's own share at its problems' measured height, then one row at a time
     * from the page's spare height, the skill furthest below its share first and, on a tie, another skill on each page (`turn`).
     */
    const fillShared = (members, avail, turn, out, morePages) => {
        // (a skill too tall to share stands alone on its page: that page is laid as the skill printed by itself - its own
        // rows, and the short problems' page fill - never as a one-skill "share", which left three short rows on a white page)
        if (members.length === 1 && morePages) {
            const si = members[0], sec = n.sections[si];
            const L = layoutOf(n.role, Object.assign({}, sec, { gridH: undefined, sharedPage: undefined }), probesOf(si), n, lctx);
            const cap = capFromL(sec, si, L);
            if (cap > out[si]) { sharedFill.lone.set(si, { was: out[si], cols: Math.max(1, L.cols) }); sec.gridH = undefined; out[si] = cap; sharedFill.used = true; }
            return;
        }
        if (new Set(members.map((j) => (n.sections[j].skills || []).map((x) => `${x.categoryId}:${x.skillId}`).join(','))).size < 2) return;
        const lay = (si, gridH, freeRows) => {
            const sec = n.sections[si];
            return resolveBandedLayout({ role: n.role, columns: sec.columns, count: 0, floor: sec.floor, gridH, dense: sec.dense, maxCols: sec.maxCols, noCap: sec.noCap, pageCap: sec.pageCap, freeRows, sharedPage: true }, 0,
                probesOf(si), paper, LIVE_W_MM, { size: n.size, look: n.look, header: layoutHeader });
        };
        const now = members.map((si) => { const sec = n.sections[si]; return { si, gridH: sec.gridH, freeRows: !!shareFree[si], L: lay(si, sec.gridH, !!shareFree[si]), cap: out[si] }; });
        const mm = (L) => L.rows * L.cellH;
        const used = () => now.reduce((a, x) => a + mm(x.L), 0);
        const full = () => used() >= 0.85 * avail;
        const take = (x, gridH, freeRows) => {
            const L = lay(x.si, gridH, freeRows);
            const cap = capFromL(n.sections[x.si], x.si, L);
            if (!(cap > x.cap) || L.clamped || used() - mm(x.L) + mm(L) > avail + 0.001) return false;
            Object.assign(x, { gridH, freeRows, L, cap });
            return true;
        };
        for (const x of now) if (!full()) take(x, x.gridH, true);
        for (let k = 0; k < 24 && !full(); k++) {
            const share = (x) => x.cap / (n.sections[x.si].group.share || 1);
            const at = (x) => (now.indexOf(x) - turn % now.length + now.length) % now.length;
            const order = now.slice().sort((a, b) => share(a) - share(b) || at(a) - at(b));
            // (a two-column grid steps 3, 4, 5, 8 rows: a step of up to three)
            if (!order.some((x) => [1, 2, 3].some((add) => take(x, Math.ceil(((x.L.rows + add) * x.L.cellH + 1) * 1000) / 1000, x.freeRows)))) break;
        }
        if (now.some((x) => x.cap > out[x.si])) sharedFill.used = true;
        for (const x of now) Object.assign(n.sections[x.si], { gridH: x.gridH, freeRows: x.freeRows }), out[x.si] = x.cap;
    };
    /** The sections as their pages print them (`pagePlans`): one section a skill a page, its items the skill's next ones. */
    const splitIntoPages = (items, anchorsIn, lineSections) => {
        if (!pagePlans.length) return { items, anchorsIn, lineSections };
        const shared = new Set(pagePlans.flat().map((x) => x.si));
        const secs = [], src = [], from = [];
        const dealt = new Map();
        const put = (si, extra) => { secs.push(Object.assign({}, n.sections[si], extra)); src.push(si); };
        const done = new Set();
        n.sections.forEach((sec, si) => {
            if (!shared.has(si)) { from.push(0); put(si, {}); return; }
            // every page of this section's request, in page order, where its first section stands
            if (done.has(sec.group.id)) return;
            done.add(sec.group.id);
            pagePlans.filter((pg) => n.sections[pg[0].si].group.id === sec.group.id).forEach((pg, j) => pg.forEach((x, k) => {
                const at = dealt.get(x.si) || 0;
                from.push(at);
                dealt.set(x.si, at + x.count);
                put(x.si, { pages: 1, gridH: x.gridH, freeRows: x.freeRows, takes: x.count, ...(j && !k ? { newPage: true } : {}) });
            }));
        });
        const out = [];
        secs.forEach((sec, k) => {
            const mine = items.filter((it) => it.section === src[k]);
            // (the last page of a skill takes what is left, so no problem is ever lost)
            const last = src.lastIndexOf(src[k]) === k;
            out.push(...(sec.takes === undefined ? mine : mine.slice(from[k], last ? undefined : from[k] + sec.takes)).map((it) => [it, k]));
        });
        out.forEach(([it, k]) => { it.section = k; });
        const anchors = anchorsIn && Object.assign({}, anchorsIn, {
            // (a later page shows the skill's next examples, not the first page's again)
            bySection: src.map((si, k) => { const l = anchorsIn.bySection[si] || []; const r = l.length ? from[k] % l.length : 0; return l.slice(r).concat(l.slice(0, r)); }),
            bandMm: src.map((si) => anchorsIn.bandMm[si]),
        });
        n.sections = secs;
        return { items: out.map(([it]) => it), anchorsIn: anchors, lineSections: lineSections && src.map((si, k) => (lineSections.includes(si) ? k : -1)).filter((k) => k >= 0) };
    };
    let probesOf = () => [];

    // Round 9 (critic r7 D7-1): ONE letter of a More Practice pool page (buildSheet deals each
    // letter as a page of its own, `_mpLetter`) is dealt exactly as an Independent pool page is -
    // the count settles on the problems it holds - under the letter's own seed (PT-MPR-2).
    const mpLetter = n.role === 'more-practice' && req._mpLetter && n.letters && n.letters.length === 1 && n.anchors === 'off' ? n.letters[0] : null;
    if (n.role === 'independent' || mpLetter) {
        const makeProbes = () => n.sections.map((sec, si) => {
            const base = ((mpLetter ? letterSeed(n.seed, mpLetter) : n.seed) + si * 100003) >>> 0;
            const probe = probeRun(sec, si, base);
            sec.floor = floorWith(si, probe.items);
            return { base, probe };
        });
        let probes = makeProbes();
        // (round 9, critic r7 D7-2) the probe's measures are the longest stretch of a deal: the
        // page gets a turn before the count is settled
        await nextTask();
        // S2: the sub-sections of a support split share the page. When one row of each does not
        // fit one page, the split is undone: the alternatives are dealt in blocks in one section.
        if (n.sections !== unsplit && n.sections.some((sec) => !sec.count)) {
            const body = bodyHeightMm(paper, layoutHeader) - 1;
            // One row of each at its TALLEST column count: a supported cell is shorter where its
            // support stands beside it, and the shared page may pick a narrower column.
            const tallest = (sec) => Math.max(0, ...Object.values(sec.floor || {}).filter((f) => f && f.fits !== false).map((f) => f.hMm || 0));
            const need = n.sections.reduce((a, sec, si) => a + instrMm + Math.max(tallest(sec), layoutOf(n.role, sec, probes[si].probe.items, n, lctx).hMin) + 1, 0);
            let undo = need > body;
            if (!undo) {
                // Keep the split only when it holds at least as many problems as the one section
                // (two instruction lines and two part-rows can cost more than the reserve saves).
                const splitSecs = n.sections;
                const splitProbes = probes;
                probesOf = (si) => splitProbes[si].probe.items;
                const splitCap = shareRows(splitSecs.map((sec, si) => layoutOf(n.role, sec, splitProbes[si].probe.items, n, lctx)))
                    .reduce((a, v) => a + (v || 0), 0);
                n.sections = unsplit.map((sec) => Object.assign({}, sec));
                const one = makeProbes();
                const oneCap = capFromL(n.sections[0], 0, layoutOf(n.role, n.sections[0], one[0].probe.items, n, lctx));
                if (oneCap >= splitCap) probes = one;
                else { n.sections = splitSecs; probes = splitProbes; }
            }
            if (undo) { n.sections = unsplit.map((sec) => Object.assign({}, sec)); probes = makeProbes(); }
        }
        probesOf = (si) => probes[si].probe.items;
        const shared = shareRows(n.sections.map((sec, si) => layoutOf(n.role, sec, withTwins(si, probes[si].probe.items), n, lctx)));
        // (a loop, not forEach: the deal yields to the page between its passes - round 9, D7-2)
        for (const [si, sec] of n.sections.entries()) {
            const { base, probe } = probes[si];
            const pagesWanted = sec.pages || 1;
            // "A page" (or N pages) when no count is given: the page decides the count. The floor
            // only grows as items are added, so the capacity can only fall; the loop settles.
            const pageCount = () => (shared[si] !== null ? shared[si] : capFromL(sec, si, layoutOf(n.role, sec, withTwins(si, probe.items), n, lctx)));
            // (SHARED PAGES: what its own pages hold, each with its own share)
            const planned = pagePlans.flat().filter((x) => x.si === si).reduce((a, x) => a + x.count, 0);
            let want = sec.count || Math.min(MAX_ITEMS, planned || pageCount() * pagesWanted);
            // (a hint that fades down the sheet - q.keepDealOrder, a mixed number's bars on its first items: those are full-width rows
            // and the rest stand two across, so the pages after the first hold twice the count that the full-width rows gave - page 2 of
            // a two-page sheet held one row, print-lint sections PAGEFILL)
            const fadeWide = !planned && pagesWanted > 1 && !sec.count && anchorMode === 'off' && probe.items.length > 1 && probe.items.every((it) => it && it.q && it.q.keepDealOrder)
                ? probe.items.filter((it) => it.footprint && Number(it.footprint.maxCols) === 1).length : 0;
            const fadeWant = fadeWide > 0 && fadeWide < probe.items.length && pageCount() >= fadeWide ? Math.min(MAX_ITEMS, fadeWide + (pageCount() * pagesWanted - fadeWide) * 2) : 0;
            if (fadeWant) want = fadeWant;
            // (facts card F4: a later stage of a faded packet holds at most twice the first stage's page - every page of
            // the packet at least half used, PG-20 / DN-2 - so the bare last page is not a crowd beside a supported first)
            // (held to the cap, the count is the page's own: its rows are spread down the page, never half of it left bare)
            if (sec.fadeCap && want > sec.fadeCap) { want = sec.fadeCap; sec.count = want; }
            let items = [];
            // A MIXED POOL (mixed_composing, counting_all ...) is one skill whose items come from
            // many templates, 25 to 110 mm tall. Its probe's tallest item sized every page, so a page
            // that was dealt short items printed three of them over a 20-35 % empty strip (kit lint
            // PAGEFILL, 2026-09-26). A pool page is sized by the items it HOLDS: the count grows or
            // shrinks with them until it settles, and the largest count that fits is kept.
            const pool = !sec.count && shared[si] === null && sec.skills.length === 1 && isMixedMetaSkill(sec.skills[0].skillId);
            let fitBest = 0;
            for (let pass = 0; pass < (pool ? 6 : 3); pass++) {
                if (pass) await nextTask();
                items = finalRun(sec, si, base, want, probe);
                if (anchorMode === 'side' && anchorSets[si]) anchorSets[si].grow(items.length + 2);
                sec.floor = floorWith(si, pool ? items : probe.items.concat(items));
                if (sec.count) break;
                const again = shared[si] !== null || fadeWant ? want : Math.min(MAX_ITEMS, sec.fadeCap || MAX_ITEMS, capFromL(sec, si, layoutOf(n.role, sec, withTwins(si, items), n, lctx)) * pagesWanted);
                if (pool) {
                    if (again >= want) fitBest = Math.max(fitBest, want);
                    if (again === want) break;
                    // grown past a count that fitted and now shrinking: settle on the one that fitted
                    const next = again > want ? again : fitBest > 0 && fitBest < want ? fitBest : again;
                    if (next === want || (next > want && fitBest >= next)) break;
                    want = next;
                    continue;
                }
                if (again >= want) break;
                want = again;
            }
            if (pool && fitBest > 0 && items.length !== fitBest) {
                items = finalRun(sec, si, base, fitBest, probe);
                sec.floor = floorWith(si, items);
            }
            // A pool's count estimate comes from the few items it has dealt (their rows); one more
            // item is tried while the page still holds it WITH ROOM FOR ONE MORE (the estimate
            // draws every row at one height; the page lays them as dealt, so the last item of a
            // count that only just fits could spill to a second page), so a page of short items
            // is filled.
            // The pool's helpers (round 9): column work, and `cnt` more problems dealt from a
            // derived stream (its start index fixes it: the same request deals the same problems).
            const poolKey = `${sec.skills[0].categoryId}:${sec.skills[0].skillId}`;
            const fineQ = (q, sk) => { try { const sp = kitCellSpec(q) || numberFamilySpec(q) || supportFactSpec(sk, q); return !!sp && (sp.template === 'stack' || sp.template === 'fact'); } catch (e) { return false; } };
            const isFine = (it) => it.template === 'stack' || it.template === 'fact';
            const dealtAt = (its, cnt, want, start) => {
                const out = build(si, sec, cnt, base, { startIndex: start, seen: new Set(its.map((it) => signature(it.q))), kept: new Map([[poolKey, its.length]]), want });
                measure(out, sec);
                return out;
            };
            const prefixOf = (its) => its.every((it, i) => probe.items[i] === it);
            if (pool && fitBest > 0) {
                const ceilP = ({ S: 30, M: 20, L: 12 })[String(n.size || 'M').toUpperCase()] || 12;
                const roomFor = (more) => {
                    sec.floor = floorWith(si, more);
                    return capFromL(sec, si, layoutOf(n.role, sec, withTwins(si, more), n, lctx)) * pagesWanted > more.length;
                };
                let alt = 0;
                for (let g = 0; g < 16 && items.length < MAX_ITEMS && items.length < ceilP * pagesWanted; g++) {
                    await nextTask();
                    if (prefixOf(items)) {
                        const more = finalRun(sec, si, base, items.length + 1, probe);
                        if (more.length > items.length && roomFor(more)) { items = more; continue; }
                    }
                    // Round 9 (critic r7 D7-1 / D7-2 fix 5): the next problem does not fit (a
                    // 12 x 12 chart dealt after one fact left a page of ONE problem), so the slot
                    // takes another draw that does, a few tries a page, before the page is closed.
                    let placed = false;
                    while (!placed && alt < POOL_SLOT_TRIES) {
                        const add = dealtAt(items, 1, null, 2000 + 101 * alt++);
                        if (add.length && roomFor(items.concat(add))) { items = items.concat(add); placed = true; }
                    }
                    if (!placed) break;
                }
                sec.floor = floorWith(si, items);
            }
            // whole rows: a page never leaves a bordered empty cell after its last problem
            // (critic 2026-10-03: counting_all S, 7 problems in 2 columns; mixed_multiplication L,
            // a lone area model beside an empty cell; round 3 D2: dot_array_mult S, a single-skill
            // page, 7 in 2 x 4). Only the problems that share the column grid count (a full-width
            // problem has its own row). The row is filled when the page still holds it (up to four
            // more problems are tried); else a single-skill page drops back to whole rows, and a
            // pool page is dealt again from a derived seed (buildSheet's reseat).
            const single = !pool && !sec.count && shared[si] === null && sec.skills.length === 1 && pagesWanted === 1 && anchorMode === 'off';
            if ((pool && fitBest > 0) || single) {
                if (pool) await nextTask();
                try {
                    const ceilF = ({ S: 30, M: 20, L: 12 })[String(n.size || 'M').toUpperCase()] || 12;
                    const holeOf = (its) => {
                        const Lr = layoutOf(n.role, sec, withTwins(si, its), n, lctx);
                        const cols = Math.max(1, Number(Lr && Lr.cols) || 1);
                        // column work (stack / fact) split off into its own grid (practice.js
                        // fineSplit) is counted there: only the other column problems share this
                        // one, and the group's own last row is `frem` short of its columns
                        const narrow = its.filter((it) => !oneColumnOnly(it, n));
                        const fs = fineSplitOf(n.role, sec, withTwins(si, its), n, lctx);
                        const narrowN = fs ? fs.mid.length : narrow.length;
                        return {
                            cols, rem: cols > 1 ? narrowN % cols : 0, cap: capFromL(sec, si, Lr) * pagesWanted,
                            fineCols: fs ? fs.cols : 0, frem: fs ? fs.fine.length % fs.cols : 0,
                        };
                    };
                    const floorFor = (its) => floorWith(si, pool ? its : probe.items.concat(its));
                    // Round 9 (critic r7: 'stack h40%' was the commonest fault of a pool deal).
                    // Column work the role cannot split into a grid of its own - one stack among
                    // word problems, or five stacks that fill no whole row - stands in a cell sized
                    // for the other problems, with a band beside it (H13). The pool deals more
                    // column work to make a group of its own, else other problems in its place.
                    if (pool) {
                        const narrowOf = (its) => its.filter((it) => !oneColumnOnly(it, n));
                        const loneFine = (its) => {
                            const nw = narrowOf(its);
                            const f = nw.filter(isFine).length;
                            return f > 0 && f < nw.length && !fineSplitOf(n.role, sec, withTwins(si, its), n, lctx);
                        };
                        if (loneFine(items)) {
                            const fits = (its) => { sec.floor = floorFor(its); const hx = holeOf(its); return hx.cap >= its.length && its.length <= ceilF * pagesWanted && !hx.frem && !loneFine(its); };
                            const fineN = narrowOf(items).filter(isFine).length;
                            let fixed = null;
                            for (let add = 1; add <= 4 && !fixed; add++) {
                                const more = items.concat(dealtAt(items, add, fineQ, 3000 + 10 * add));
                                if (more.slice(items.length).every(isFine) && fits(more)) fixed = more;
                            }
                            if (!fixed) {
                                const kept = items.filter((it) => !isFine(it) || oneColumnOnly(it, n));
                                const other = (q, sk) => !fineQ(q, sk);
                                const counts = [];
                                for (let c = fineN; c <= fineN + 2; c++) counts.push(c);
                                for (let c = fineN - 1; c >= 0; c--) counts.push(c);
                                for (const cnt of counts) {
                                    const more = cnt ? kept.concat(dealtAt(kept, cnt, other, 4000 + 10 * cnt)) : kept;
                                    if (more.length && more.slice(kept.length).every((it) => !isFine(it)) && fits(more)) { fixed = more; break; }
                                }
                            }
                            if (fixed) items = fixed;
                            sec.floor = floorFor(items);
                        }
                    }
                    let h = holeOf(items);
                    if (h.rem) {
                        let done = false;
                        for (let add = 1; add <= 4 && !done; add++) {
                            const more = !pool || prefixOf(items) ? finalRun(sec, si, base, items.length + add, probe) : items.concat(dealtAt(items, add, null, 5000 + 10 * add));
                            sec.floor = floorFor(more);
                            const hm = holeOf(more);
                            if (hm.cap < more.length || more.length > ceilF * pagesWanted) break;
                            if (!hm.rem) { items = more; done = true; }
                        }
                        // a single-skill page that cannot take the row's last problems drops back to
                        // whole rows (its rows then share the page, practice.js spreadRows)
                        if (!done && single && items.length - h.rem >= h.cols) {
                            const fewer = items.slice(0, items.length - h.rem);
                            sec.floor = floorFor(fewer);
                            if (!holeOf(fewer).rem) { items = fewer; done = true; }
                        }
                        sec.floor = floorFor(items);
                    }
                    // A MIXED POOL's column work stands in a grid of its own (practice.js
                    // fineSplit); a part-filled last row there is re-laid into wider cells (grid.js
                    // `relaid`) with bands beside the stacks (round 6: mixed_multiplication S, 3
                    // stacks in 61.5 mm cells, H13). The pool deals column work to fill that row
                    // (generateRun `want`, derived seeds: reproducible) while the page holds it;
                    // else the row's column work is dealt as other problems.
                    h = holeOf(items);
                    if (pool && !h.rem && h.frem) {
                        const dealt = (cnt, want) => dealtAt(items, cnt, want, 1000 + items.length);
                        const whole = (its) => { sec.floor = floorFor(its); const hx = holeOf(its); return hx.cap >= its.length && its.length <= ceilF * pagesWanted && !hx.rem && !hx.frem; };
                        let fixed = null;
                        // fill the row: one, then two rows' worth, of column work
                        for (let r = 0; r < 2 && !fixed; r++) {
                            const more = items.concat(dealt(h.fineCols - h.frem + r * h.fineCols, fineQ));
                            if (more.every((it, i) => i < items.length || isFine(it)) && whole(more)) fixed = more;
                        }
                        // else the short row's column work is dealt again as other problems, in
                        // whole rows of the main grid
                        if (!fixed) {
                            const fineIdx = items.map((it, i) => (isFine(it) ? i : -1)).filter((i) => i >= 0);
                            const drop = new Set(fineIdx.slice(fineIdx.length - h.frem));
                            const kept = items.filter((_, i) => !drop.has(i));
                            const other = (q, sk) => !fineQ(q, sk);
                            // as many as were dropped first, then more, then fewer
                            const counts = [];
                            for (let c = h.frem; c <= h.frem + h.cols; c++) counts.push(c);
                            for (let c = h.frem - 1; c >= 0; c--) counts.push(c);
                            for (const cnt of counts) {
                                const more = cnt ? kept.concat(dealt(cnt, other)) : kept;
                                if (more.slice(kept.length).every((it) => !isFine(it)) && whole(more)) { fixed = more; break; }
                            }
                        }
                        if (fixed) items = fixed;
                        sec.floor = floorFor(items);
                    }
                    // Wave 1 lane D r12c: a pool page whose groups are whole rows takes another whole
                    // row - of column work, else of the other problems - while the page still holds it
                    // (the true cell heights, r12c, made mixed_subtraction M a page of 2 stories and 3
                    // stacks whose rows were stretched to half full, L-DENSITY SPREAD).
                    h = holeOf(items);
                    if (pool && !h.rem && !h.frem && !ROW_FILL.off) {
                        const hadFine = h.fineCols > 0;
                        const whole = (its) => { sec.floor = floorFor(its); const hx = holeOf(its); return hx.cap >= its.length && its.length <= ceilF * pagesWanted && !hx.rem && !hx.frem && (hx.fineCols > 0) === hadFine; };
                        const other = (q, sk) => !fineQ(q, sk);
                        for (let r = 0; r < 2; r++) {
                            const hx = holeOf(items);
                            const tryRow = (cnt, want, fine, salt) => {
                                const more = items.concat(dealtAt(items, cnt, want, salt));
                                return more.length === items.length + cnt && more.every((it, i) => i < items.length || isFine(it) === fine) && whole(more) ? more : null;
                            };
                            const more = (hx.fineCols > 0 ? tryRow(hx.fineCols, fineQ, true, 6000 + 10 * r + items.length) : null) || tryRow(hx.cols, other, false, 6500 + 10 * r + items.length);
                            if (!more) break;
                            items = more;
                            ROW_FILL.used = true;
                        }
                        sec.floor = floorFor(items);
                    }
                    // A single-skill page never prints the same problem twice to fill its grid
                    // (round 4: add_sub_10s S filled 3 x 10 from a pool of about 20 facts, so 30 + 10
                    // printed three times). It holds the skill's distinct problems, in whole rows.
                    if (single) {
                        const met = new Set();
                        const uniq = items.filter((it) => { const s = signature(it.q); if (met.has(s)) return false; met.add(s); return true; });
                        if (uniq.length < items.length) {
                            const c = holeOf(uniq).cols;
                            const k = c > 1 ? uniq.length - (uniq.length % c) : uniq.length;
                            if (k >= Math.max(2, c)) { items = uniq.slice(0, k); sec.floor = floorFor(items); }
                        }
                    }
                } catch (e) { /* keep the count */ }
            }
            hostItems = hostItems.concat(markSectionWriteAbove(items));
            // (div_facts critic r6 R6-4: its bare last stage takes its page - 12 unstretched rows of the twice-cap left 129 mm
            // white at M, H5; each stage's rows are sized to its own supports, F4 - so div_facts' stages are not capped)
            if (sec.fadeStage && si === 0 && !sec.divFade) for (const s2 of n.sections.slice(1)) if (s2.fadeStage) s2.fadeCap = 2 * items.length;
        }
    } else {
        // MORE PRACTICE: each letter under its own seed (PT-MPR-2). The first letter's probe fixes
        // the page capacity; the requested count is spread over the letters like a paginated run
        // (PG-23), and each letter is generated under `letterSeed(seed, letter)`. Once every
        // letter is measured, the floor covers them all and a letter the capacity no longer
        // holds is regenerated for the smaller count, so no letter spills onto a second side.
        const firstL = (n.letters && n.letters[0]) || 'A';
        const letterBaseOf = (si) => (L) => ((letterSeed(n.seed, L) + si * 100003) >>> 0);
        const firstProbes = n.sections.map((sec, si) => {
            const pr = probeRun(sec, si, letterBaseOf(si)(firstL));
            sec.floor = floorWith(si, pr.items);
            return pr;
        });
        probesOf = (si) => firstProbes[si].items;
        const shared = shareRows(n.sections.map((sec, si) => layoutOf(n.role, sec, withTwins(si, firstProbes[si].items), n, lctx)));
        const firstLayouts = n.sections.map((sec, si) => {
            const L = layoutOf(n.role, sec, withTwins(si, firstProbes[si].items), n, lctx);
            return Object.assign({}, L, { perPage: capFromL(sec, si, L) });
        });
        n.sections.forEach((sec, si) => {
            const letterBase = letterBaseOf(si);
            const probes = new Map([[firstL, firstProbes[si]]]);
            const probeOf = (L) => { if (!probes.has(L)) probes.set(L, { items: [], seen: new Set(), kept: new Map() }); return probes.get(L); };
            const L0 = shared[si] !== null ? Object.assign({}, firstLayouts[si], { perPage: shared[si] }) : firstLayouts[si];
            let letters;
            let perLetter;
            if (n.letters && n.letters.length) {
                letters = n.letters;
                perLetter = letters.map(() => (sec.count ? Math.min(sec.count, L0.perPage) : L0.perPage));
            } else if (sec.count) {
                const chunks = paginate(sec.count, L0).slice(0, LETTERS.length);
                letters = chunks.map((_, i) => LETTERS[i]);
                perLetter = chunks.map((c) => c.count);
            } else {
                const pages = Math.min(LETTERS.length, sec.pages || 1);
                letters = LETTERS.slice(0, pages).split('');
                perLetter = letters.map(() => L0.perPage);
            }
            let byLetter = letters.map((L, k) => finalRun(sec, si, letterBase(L), perLetter[k], probeOf(L)));
            if (anchorMode === 'side' && anchorSets[si]) anchorSets[si].grow(byLetter.flat().length + 2);
            sec.floor = floorWith(si, [...probes.values()].flatMap((p) => p.items).concat(...byLetter));
            const cap = shared[si] !== null ? shared[si] : capFromL(sec, si, layoutOf(n.role, sec, withTwins(si, byLetter.flat()), n, lctx));
            if (perLetter.some((c) => c > cap)) {
                byLetter = letters.map((L, k) => (perLetter[k] > cap ? finalRun(sec, si, letterBase(L), cap, probeOf(L)) : byLetter[k]));
            }
            byLetter.forEach((items, k) => items.forEach((it) => { it.letter = letters[k]; }));
            // (CL-4b per section: the letters of a section are one section)
            markSectionWriteAbove(byLetter.flat());
            for (const items of byLetter) hostItems = hostItems.concat(items);
        });
    }

    if (mpLetter) for (const it of hostItems) it.letter = mpLetter;
    for (const it of hostItems) if (it && it.q && !it.sig) it.sig = signature(it.q);

    // S6: attach the worked examples - never one of the pupil's problems (signatures differ).
    let anchorsIn = null;
    if (anchorMode !== 'off') {
        const bySection = n.sections.map(() => []);
        const bandMm = n.sections.map(() => 0);
        n.sections.forEach((sec, si) => {
            const set = anchorSets[si];
            if (!set) return;
            const mine = hostItems.filter((it) => it.section === si);
            if (anchorMode === 'side') {
                const tw = set.take(hostItems, mine.length);
                mine.forEach((it, i) => { it.twin = tw[i] || null; });
                // (the section's REAL pairs, in the columns their own problems need - S3 task 1)
                measureSide2(mine.filter((it) => it.twin).map((it) => [it.twin, it]), { size: n.size, look: n.look, mdoc });
                // Owner ruling A: the four-column side layout, held to the section's REAL pairs
                const pairs = mine.filter((it) => it.twin).map((it) => [it.twin, it]);
                if (pairs.some(([t]) => t.side4)) {
                    const s4 = measureSide4(pairs, { size: n.size, look: n.look, mdoc });
                    for (const [t] of pairs) { t.side4 = s4.ok; t.pair4Mm = s4.ok ? s4.hMm : 0; t.pair2Mm = s4.h2Mm; t.cols4 = s4.tpl || ''; }
                }
            } else {
                // One example per block: enough for a sheet's blocks (a block holds 1-4 problems).
                const perLetter = new Map();
                for (const it of mine) perLetter.set(it.letter || '', (perLetter.get(it.letter || '') || 0) + 1);
                const need = Math.min(24, Math.max(1, ...perLetter.values()));
                bySection[si] = set.take(hostItems, need).filter((a) => anchorHeightMm(a, 1) <= sec.anchorMm + 0.05);
                bandMm[si] = bySection[si].length ? sec.anchorMm : 0;
            }
        });
        anchorsIn = { mode: anchorMode, bySection, bandMm };
    }

    // S2: deal the supports over the finished sheet (page order), before it is drawn.
    allocateHostSupports(hostItems, n);

    settleMixedGrades(skills, hostItems);
    // (a lesson's `practiceBlocks`: the blocks' shared body re-split by what each block's rows MEASURE - its rows times
    // its tallest cell - the spare shared in proportion, so a block of tall arrays over a block of short sentences keeps
    // both on the one page; absent everywhere else)
    const blkSi = n.sections.map((sec, si) => (sec.blockShare > 0 ? si : -1)).filter((si) => si >= 0);
    if (blkSi.length > 1) {
        const room = blkSi.reduce((a, si) => a + (Number(n.sections[si].gridH) || 0), 0);
        const need = blkSi.map((si) => {
            const its = hostItems.filter((it) => (Number(it.section) || 0) === si);
            const cols = Number(n.sections[si].columns) || 1;
            const h = Math.max(0, ...its.map((it) => (it.measured && it.measured[cols] && Number(it.measured[cols].hMm)) || 0));
            return its.length && h > 0 ? Math.ceil(its.length / cols) * h + 1 : NaN;
        });
        const tot = need.reduce((a, v) => a + v, 0);
        if (Number.isFinite(tot) && tot > 0 && tot <= room) blkSi.forEach((si, k) => { n.sections[si].gridH = Math.floor((need[k] + (room - tot) * need[k] / tot) * 1000) / 1000; });
        // (the blocks do not fit one page: each block takes a page of its own, whole, rather than a row a page)
        else if (Number.isFinite(tot)) {
            const full = Math.floor((bodyHeightMm(paper, layoutHeader) - instructionMm(n.size) - (n.stepStrip ? n.stepStrip.hMm : 0)) * 1000) / 1000;
            for (const si of blkSi) n.sections[si].gridH = full;
            notes.push(`The practice blocks need ${tot.toFixed(0)} mm and the page holds ${room.toFixed(0)} mm: each block prints on a page of its own.`);
        }
    }
    // Wave 5.2: draw the line from the page's own numbers, in the band reserved above.
    let numberLine = null;
    if (nline) {
        numberLine = drawNumberLine(nline, hostItems.filter((it) => nline.sections.has(Number(it.section) || 0)), n.size, header);
        if (numberLine.warn) notes.push(numberLine.warn);
    }
    retitleByDealt(skills, hostItems, n);
    const paged = n.role === 'independent' ? splitIntoPages(hostItems, anchorsIn, nline ? [...nline.sections] : null) : { items: hostItems, anchorsIn, lineSections: nline ? [...nline.sections] : null };
    hostItems = paged.items;
    const input = {
        items: hostItems,
        skills,
        anchors: paged.anchorsIn,
        sections: n.sections.map((s) => ({ columns: s.columns, instructionKey: s.instructionKey, floor: s.floor, gridH: s.gridH, sharedPage: s.sharedPage, dense: s.dense, maxCols: s.maxCols, capH: s.capH, noCap: s.noCap, pageCap: s.pageCap, freeRows: s.freeRows, ...(s.newPage ? { newPage: true } : {}), ...(s.capFillCont ? { capFillCont: true } : {}), ...(s.noStretch ? { noStretch: s.noStretch } : {}), ...(s.fillClamped ? { fillClamped: true } : {}) })),
        ctx: { size: n.size, look: n.look, paper, photocopySafe: n.photocopySafe },
        header,
        form: n.form,
        seed: n.seed,
        labels: n.labels,
        lesson: n.lesson,
        tabId: n.tabId || '',
        stepStrip: n.stepStrip ? n.stepStrip.html : '',
        // Wave 5.2: only the pages holding a section that asked for the line print it (D8).
        refSections: paged.lineSections,
    };
    // (round 9) one letter dealt by the Independent page's rules (`_mpLetter`) is composed as that page is: the deal
    // already holds distinct problems in whole rows, and buildSheet checks the printed page; the role's
    // own re-fit is for letters dealt from the first letter's sample (several skills, worked examples)
    const planOf = () => (mpLetter ? composePractice('more-practice', input) : n.role === 'more-practice' ? morePracticePlan(input) : independentPlan(input));
    let plan = planOf();
    // (lf-ops-props r5, lead ruling (b'): a mixed-class noStretch row has its boundary item(s) dealt again - evenMixedRows)
    const evenRows = evenMixedRows(plan, hostItems, (items) => { input.items = items; return planOf(); }, n);
    plan = evenRows.plan;
    // (the rows fillShared added never cost a page: a later deal can be taller than the sample the rows were counted on, and two
    // page groups planned apart may still print on one page. A sheet over the pages asked for is dealt without them too, and
    // the shorter of the two is kept)
    if (sharedFill.used && n.sections.every((sec) => sec.group && !sec.count) && plan.pages.length > (plan.sheets ? plan.sheets.length : sharedFill.asked)) {
        const bare = await buildSheetDeal(Object.assign({}, req, { _noFill: true }));
        if (bare.pageCount < plan.pages.length) return bare;
    }
    // Wave 5.2 (critic nl-r4 D1): the number line never adds a page. A page-driven Independent
    // sheet ("a page", no count) whose band pushes a part overleaf (a split section's full-width
    // group under its grid) gives up its last problems, one at a time, until it is the pages it
    // was asked for. The capacity above counts each section's grid; this counts the whole page.
    let trimmed = 0;
    if (nline && n.role === 'independent' && n.sections.every((sec) => !sec.count)) {
        const wanted = n.sections.reduce((a, sec) => a + (sec.pages || 1), 0);
        const t = trimToPages(plan, hostItems, wanted, (items) => { input.items = items; return independentPlan(input); });
        plan = t.plan; trimmed = t.trimmed;
    }
    if (n.ebTag !== false) tagItemIndex(plan, hostItems);
    const out = renderPlan(plan, { key: n.key });
    // NARROW CELLS: problems that print in a cell so much wider than they are that a third of the
    // cell is empty on each side (RUBRIC H13: a two-digit column sum in a 92 mm cell beside a
    // six-digit one). buildSheet's reseat never trades a page for a deal with more of them.
    let narrowCells = 0;
    try {
        const byQ = new Map(hostItems.map((it) => [it.q, it]));
        for (const pg of plan.pages || []) {
            for (const s of pg.sections || []) {
                if (s.kind !== 'grid' || !(s.cols > 1) || /mq-anchorgrid/.test(s.cls || '')) continue;
                for (const pi of s.items || []) {
                    const it = byQ.get(pi && pi.q);
                    if (!it) continue;
                    const span = Number((/grid-column:span (\d+)/.exec(pi.style || '') || [])[1]) || 1;
                    const w = (itemInfo(it, { size: n.size, look: n.look, paper: n.paper, mode: 'print' }).fp || {}).wMm || 0;
                    if (w > 0 && w < 0.4 * (LIVE_W_MM * span / s.cols)) narrowCells++;
                }
            }
        }
    } catch (e) { narrowCells = 0; }
    const fitsList = (plan.meta && plan.meta.fits) || [];
    const f0 = fitsList[0] || {};
    const pageCount = out.pupilPages.length;
    notes.push(...new Set((plan.meta && plan.meta.notes) || []), ...anchorNotes);
    { const an = arrayDropNote(hostItems); if (an) notes.push(an); }
    // DN-21: the dialog's "Fits:" line (it already carries the layout's own clamp note, DN-14),
    // then any note the layout line does not already say.
    const line = touchFitLine(f0.line || '', out.pupilHtml, n.size);
    const fits = {
        cols: f0.cols, rows: f0.rows, perPage: f0.perPage, pages: pageCount, trimmed,
        note: [line, ...notes.filter((t) => !line.includes(t))].filter(Boolean).join(' '),
        sections: fitsList,
    };
    return {
        pupilHtml: out.pupilHtml,
        keyHtml: n.key ? out.keyHtml : '',
        pupilPages: out.pupilPages, keyPages: n.key ? out.keyPages : [],
        mixedRows: evenRows.swaps.length || evenRows.stuck.length ? { swaps: evenRows.swaps, stuck: evenRows.stuck } : undefined,
        pageCount,
        keyPageCount: n.key ? out.keyPages.length : 0,
        fits,
        items: hostItems.map((it) => ({
            skill: it.skill, section: it.section, letter: it.letter, template: it.template,
            text: String(it.q.text || ''), ans: it.q.ans, fclass: it.fclass, measured: it.measured, measureWhy: it.measureWhy, hClass: !!it.hClass, sig: signature(it.q), ...(it.footprint && it.footprint.noStretch ? { noStretch: true } : {}),
            // (`keepCols`, additive: the re-seat below reads it - a pv compare page keeps its columns)
            ...(it.footprint && it.footprint.keepCols ? { keepCols: true } : {}),
        })),
        gaps: out.gaps,
        numberLine,
        narrowCells,
        anchors: anchorSummary(anchorMode, anchorsIn ? anchorsIn.bySection.flat().concat(hostItems.map((it) => it.twin).filter(Boolean)) : [], anchorNotes),
        floors: n.sections.map((s) => s.floor || null),
        seed: n.seed,
        role: n.role,
        title: plan.meta && plan.meta.title,
        notes,
        plan,
    };
}

/**
 * Wave 4.4 (owner 2026-10-03): the answer key options. `req.key` is `true` / `false` (today's
 * facsimile key at the end, unchanged) or `{on, placement: 'end'|'after-page', style: 'copy'|'short'}`.
 * The sheet is built exactly as before; the key pages are then restyled (short) and ordered.
 * Adds `docHtml` (pupil and key pages in print order) and `keyOptions` to the result.
 */
function keyedSheet(req, build) {
    const ko = normKeyOptions(req.key);
    return build(Object.assign({}, req, { key: ko.on })).then((res) => arrangeKey(res, ko, req));
}

/**
 * The blank back of a sheet ("Start each key on a new sheet", owner 2026-10-09): no header, tab or
 * border, and one very small line in the kit's own footer band, centre cell (regular, black, no
 * copyright line), so a pupil never takes it for a worksheet.
 */
export function blankBack(paperAttr = 'a4') {
    const letter = paperAttr === 'letter' ? ' mq-paper-letter' : '';
    return `<section class="ws-page ws-blank-back${letter}" data-ws-paper="${paperAttr}" data-ws-mode="blank" aria-label="Blank back of the sheet"><main class="ws-body"></main>`
        + '<footer class="ws-foot ws-blank-foot"><span></span><span class="ws-blank-note">This page is intentionally blank</span><span></span></footer></section>';
}

/** Restyle and order the key pages of a built sheet (exported for the lane test). */
export function arrangeKey(res, ko, req = {}) {
    res.keyOptions = ko;
    const pupil = res.pupilPages || [res.pupilHtml];
    if (!ko.on) { res.docHtml = res.pupilHtml; return res; }
    const plan0 = (res.keyPlans && res.keyPlans[0]) || res.plan || {};
    const paper = (plan0.ctx && plan0.ctx.paper) || req.paper || 'A4';
    const paperAttr = /letter/i.test(paper) ? 'letter' : 'a4';
    const decorateKey = (html, i, role) => html
        .replace(/<section ([^>]*?)class="ws-page ([^"]*)"/, (m, pre, c) => `<section ${pre}class="ws-page ${c}" data-ws-page="${i}" data-ws-paper="${paperAttr}" data-ws-role="${role}" data-ws-mode="key"`)
        .replace('<footer class="ws-foot">', '<footer class="ws-foot" data-ws-teacher>');
    let keyPages = res.keyPages || (res.keyHtml ? [res.keyHtml] : []);
    // INK-31 (critic r1, B1): only the answers take the key ink; a given claim, the made-up
    // pupil's work and every printed number keep their ink. Each key page is matched to its twin.
    // (a `ws-keyextra` page - a Prerequisite Check's routing table - has no pupil twin: it is not paired or tagged)
    const extraKey = (k) => /class="ws-page ws-keyextra /.test(String(k).slice(0, 400));
    const twinCount = keyPages.filter((k) => !extraKey(k)).length;
    let twinAt = 0;
    keyPages = keyPages.map((k) => (extraKey(k) ? k : tagKeyAnswers(pupil.length === twinCount ? pupil[twinAt++] : '', k)));
    let groupsByPage = null;
    if (ko.style === 'short') {
        const plans = res.keyPlans || (res.plan ? [res.plan] : []);
        const rows = shortKeyRows(plans);
        const head = plan0.header || {};
        const opts = {
            size: (plan0.ctx && plan0.ctx.size) || req.size || 'L', look: (plan0.ctx && plan0.ctx.look) || 'ican', paper,
            header: { tab: head.tab }, footer: { left: (plan0.footer && plan0.footer.left) || '', right: ['Key', res.seed !== undefined ? `seed ${res.seed}` : ''].filter(Boolean).join(' · ') },
        };
        const role = `${res.role || 'sheet'}`;
        // B3 / B4 (critic r1): a group is headed with the name its pupil page prints - the tab's
        // own label ("Practice A") and its page number when the sheet runs to several - and, in a
        // printout of several sections, the section ("Section 2 · Add within 20").
        const nameOf = (h) => {
            const tabBox = /<div class="ws-tabbox">([\s\S]*?)<\/div>/.exec(h || '');
            const meta = /\sdata-ws-tab="([^"]*)"/.exec(h || '');
            const spans = tabBox ? [...tabBox[1].matchAll(/<span>([^<]*)<\/span>/g)].map((m) => m[1].trim()).filter(Boolean)
                : meta ? meta[1].split('|').map((t) => t.trim()).filter(Boolean) : [];
            const foot = /<footer class="ws-foot"[^>]*>[\s\S]*?<b>([^<]*)<\/b>/.exec(h || '');
            const nn = foot && /^(\d+)\/(\d+)$/.exec(foot[1].trim());
            const name = spans.length ? spans[spans.length - 1] : '';
            return { name, n: nn ? +nn[1] : 0, of: nn ? +nn[2] : 0 };
        };
        const title0 = /<div class="ws-title">([\s\S]*?)<\/div>/.exec(pupil[0] || '');
        const titleText = title0 ? title0[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim() : '';
        const section = req.keySection ? [String(req.keySection), titleText].filter(Boolean).join(': ') : '';
        let labels = rows.length === pupil.length ? pupil.map((h, i) => {
            const { name, n, of } = nameOf(h);
            const pageBit = of > 1 ? `page ${n} of ${of}` : '';
            return [name, pageBit].filter(Boolean).join(', ') || `Page ${i + 1}`;
        }) : null;
        // two pages that print the same name (a lesson's two "Lesson 1" pages) are told apart
        if (labels) {
            const seen = {};
            const total = labels.reduce((m, l) => Object.assign(m, { [l]: (m[l] || 0) + 1 }), {});
            labels = labels.map((l) => (total[l] > 1 ? `${l}, page ${(seen[l] = (seen[l] || 0) + 1)} of ${total[l]}` : l));
            if (section) labels = labels.map((l) => `${section} · ${l}`);
        }
        opts.pageLabel = (p) => (labels && labels[p - 1]) || (section ? `${section} · Page ${p}` : `Page ${p}`);
        if (section) opts.footer.left = [String(req.keySection), opts.footer.left].filter(Boolean).join(' · ');
        if (rows.length === pupil.length) groupsByPage = rows.map((r) => renderShortKey([r], opts).map((h, j) => decorateKey(h, j + 1, role)));
        keyPages = renderShortKey(rows, opts).map((h, j) => decorateKey(h, j + 1, role));
        res.shortRows = rows.map((r) => ({
            page: r.page, heading: opts.pageLabel(r.page),
            items: r.items.map((it) => ({ label: it.label, cell: it.cell, skill: it.skill, text: answerText(it), slots: (it.key && typeof it.key === 'object' && it.key.slots) || null })),
        }));
    }
    let doc;
    if (ko.placement === 'after-page') {
        const perPage = groupsByPage || (keyPages.length === pupil.length ? keyPages.map((k) => [k]) : null);
        if (perPage) {
            // "Key n/N" on the page that follows pupil page n/N, so the dialog's run stays readable.
            const N = pupil.length;
            const keyed = perPage.map((list, i) => list.map((h, j) => h.replace(/(<footer class="ws-foot"[^>]*><span>[\s\S]*?<\/span><b>)([^<]*)(<\/b>)/,
                (m, a, c, b) => `${a}${ko.style === 'short' ? `Key ${i + 1}/${N}${list.length > 1 ? ` (${j + 1})` : ''}` : `Key ${c}`}${b}`)));
            if (ko.newSheet) {
                // "Start each key on a new sheet" (owner 2026-10-09, double-sided printing): a blank
                // back pads the run so every key starts on the front of a sheet, and the key keeps its
                // sheet whole, so the next pupil page starts on a fresh sheet too.
                const blank = blankBack(paperAttr);
                const out = [];
                const pad = () => { if (out.length % 2) out.push(blank); };
                pupil.forEach((p, i) => { pad(); out.push(p); pad(); out.push(...keyed[i]); });
                pad();
                doc = out.join('\n');
                res.blankBacks = out.filter((h) => h === blank).length;
            } else doc = pupil.map((p, i) => [p, ...keyed[i]].join('\n')).join('\n');
            keyPages = keyed.flat();
        } else {
            res.notes = (res.notes || []).concat('The key prints at the end: its pages do not match the pupil pages one to one.');
            if (ko.newSheet) {
                // critic r3 (N-3): a part that falls back to the end still keeps the sheets whole, so
                // its key starts on a front and the next section never starts on a back
                const blank = blankBack(paperAttr);
                const nPages = (list) => list.reduce((n, h) => n + (String(h).match(/<section\b[^>]*\bclass="ws-page[ "]/g) || []).length, 0);
                const out = [...pupil];
                if (nPages(out) % 2) out.push(blank);
                out.push(...keyPages);
                if (nPages(out) % 2) out.push(blank);
                doc = out.join('\n');
                res.blankBacks = out.filter((h) => h === blank).length;
            }
        }
    }
    res.keyPages = keyPages;
    res.keyHtml = keyPages.join('\n');
    res.keyPageCount = keyPages.length;
    res.docHtml = doc || [res.pupilHtml, res.keyHtml].filter(Boolean).join('\n');
    return res;
}

/* ====================================================== the P7.2b roles (roles/index.js) */

/**
 * The skills listed before `sk` in its category, nearest first: the earlier steps a Review
 * mixes in (PT-REV-3) and the prerequisites a Pre-skill check tests while the ladder's own
 * pre-skill list is not modelled (P-AT-1). Tombstones and the mixed pools are skipped.
 */
const GRADE_RANK = (g) => { const i = ['K', '1', '2', '3', '4', '5', '6'].indexOf(String(g === undefined || g === null ? '' : g).toUpperCase()); return i < 0 ? null : i; };
/**
 * A mixed pool's page is at the level of what it deals (critic guided-r1: "All levels" in the tab
 * and "Grade mixed" in the footer over a page of o'clock times, Grade 1). A skill whose own grade
 * is mixed or unknown takes the highest grade among the page's items drawn from it.
 */
function settleMixedGrades(metas, items) {
    const LEVELS = ['K', '1', '2', '3', '4', '5', '6'];
    const named = new Set(metas.map((m) => `${m.categoryId}:${m.skillId}`));
    for (const m of metas) {
        if (GRADE_RANK(m.grade) !== null) continue;
        const ranks = (items || []).map((it) => it && it.q).filter((q) => q && q.categoryId === m.categoryId
            && (q.skillId === m.skillId || !named.has(`${q.categoryId}:${q.skillId}`)))
            .map((q) => { try { return GRADE_RANK(getSkillGrade(q.skillId, q.categoryId)); } catch (e) { return null; } })
            .filter((r) => r !== null);
        if (ranks.length) m.grade = LEVELS[Math.max(...ranks)];
    }
}

// (critic cbt r1 m4, PT-REV-3: an earlier step is one the skill BUILDS ON. Listed before count_by_tables in its category are the
// multiply-by-10s skills - its Review mixed in 8 x 100 and 80 x 7. A skill named here takes these as its earlier steps.)
const EARLIER_STEPS = Object.freeze({
    // (critic cbt r2 m2: in boxes - number_seq_fill's default mixes circles and hexagons beside the count rows' boxes)
    'multiplication:count_by_tables': [{ categoryId: 'counting', skillId: 'number_seq_fill', opts: { dir: 'forward', shape: 'box' } }],
    // (critic lf-algebra r1 D6: listed before it are the count-by strips, each printing the next one's answers)
    'multiplication:multiply_three_numbers': [{ categoryId: 'multiplication', skillId: 'mult_facts', opts: { band: 100 } }, { categoryId: 'multiplication', skillId: 'mult_properties', opts: { forms: [0] } }],
    // (the two later tasks: a row of facts fits under their tall cells, a row of chains does not)
    'multiplication:mult_three_missing_factor': [{ categoryId: 'multiplication', skillId: 'multiply_three_numbers' }, { categoryId: 'multiplication', skillId: 'mult_facts', opts: { band: 100 } }],
    'multiplication:mult_three_two_ways': [{ categoryId: 'multiplication', skillId: 'mult_facts', opts: { band: 100 } }, { categoryId: 'multiplication', skillId: 'multiply_three_numbers' }],
    // (the skills listed just before it are the ten-times ones; its earlier step is the same compare on smaller numbers)
    'placevalue:compare_to_ten_million': [{ categoryId: 'placevalue', skillId: 'compare', opts: { band: [99999] } }, { categoryId: 'placevalue', skillId: 'identify', opts: { writeValue: false } }, { categoryId: 'placevalue', skillId: 'value' }],
});
function earlierSkills(sk, count = 1, { fallback = false } = {}) {
    const fixed = EARLIER_STEPS[`${sk.categoryId}:${sk.skillId}`];
    if (fixed) return fixed.slice(0, count).map((x) => Object.assign({}, x));
    // An earlier step is never a HARDER one: a category lists its skills in groups (facts, then
    // columns, then word problems), so the skill just above a Level K word problem can be a
    // 5-digit sum. Only skills at the same level or below count.
    let own = null;
    try { own = GRADE_RANK(getSkillGrade(sk.skillId, sk.categoryId)); } catch (e) { own = null; }
    const out = [];
    const ok = (s, cat) => {
        if (!s || s.v === sk.skillId || s.retired || s.tombstone || s.hidden || /^mixed_/.test(s.v)) return false;
        try { if (isMixedMetaSkill(s.v)) return false; } catch (e) { /* keep */ }
        let g = null;
        try { g = GRADE_RANK(getSkillGrade(s.v, cat)); } catch (e) { g = null; }
        return !(own !== null && (g === null || g > own));
    };
    const take = (cat, idxs) => {
        const list = Array.isArray(SKILLS[cat]) ? SKILLS[cat] : [];
        for (const i of idxs) {
            if (out.length >= count) return;
            const s = list[i];
            if (ok(s, cat) && !out.some((o) => o.categoryId === cat && o.skillId === s.v)) out.push({ categoryId: cat, skillId: s.v });
        }
    };
    const range = (a, b, step) => { const r = []; for (let i = a; step > 0 ? i < b : i > b; i += step) r.push(i); return r; };
    const list = Array.isArray(SKILLS[sk.categoryId]) ? SKILLS[sk.categoryId] : [];
    const at = list.findIndex((s) => s.v === sk.skillId);
    // 1. The skills listed before it in its category, nearest first.
    take(sk.categoryId, range(at - 1, -1, -1));
    // Critic guided-r1: a skill with no earlier step (the first of its category: compare_groups,
    // count_objects, mult_facts, perimeter_intro, bar_graph) printed a Review with no Mixed Review
    // at all. The fallback, in order: 2. the categories before it in its domain, their last
    // (hardest allowed) skills first; 3. the skills after it in its own category at its level or
    // below; 4. the categories after it in its domain.
    if (!fallback || out.length >= count) return out;
    const cats = (() => {
        for (const d of Object.values(DOMAINS || {})) {
            const ids = (d.categories || []).map((c) => c.id).filter((id) => !/mixed/.test(id));
            if (ids.includes(sk.categoryId)) return ids;
        }
        return [sk.categoryId];
    })();
    const ci = cats.indexOf(sk.categoryId);
    const lenOf = (cat) => (Array.isArray(SKILLS[cat]) ? SKILLS[cat].length : 0);
    for (let c = ci - 1; c >= 0 && out.length < count; c--) take(cats[c], range(lenOf(cats[c]) - 1, -1, -1));
    if (out.length < count) take(sk.categoryId, range(at + 1, list.length, 1));
    for (let c = ci + 1; c < cats.length && out.length < count; c++) take(cats[c], range(0, lenOf(cats[c]), 1));
    return out;
}

/**
 * PSC-REVIEW (card design/cards/psc-review, signed 2026-11-20): the Quick review's candidate skills for a Pre-skill Check of `sk`,
 * per CCSS domain - {domain: [{categoryId, skillId, domain, tag}]}, each list in pool order: the 8/10-passed skills
 * (redesign-passed.js) first, then the earlier grades nearest first, then the pupil's own grade. A skill is a candidate when it
 * is live, tagged (SKILL_STANDARDS, its primary CCSS code gives the domain), at the pupil's grade or up to two below, and is neither the
 * lesson skill nor one of `exclude` (its prerequisites: they are the check). Pure over the app's tables, so reproducible.
 */
const REVIEW_DOMAIN_NAMES = Object.freeze({ CC: 'Counting', OA: 'Operations', NBT: 'Base Ten', NF: 'Fractions', 'MD-m': 'Measurement', 'MD-d': 'Data', G: 'Geometry' });
// (the CCSS Measurement & Data clusters that are DATA, by grade: K.MD.B classify, 1.MD.C, 2.MD.D, 3-5.MD.B represent and interpret)
const MD_DATA_CLUSTER = Object.freeze({ K: 'B', 1: 'C', 2: 'D', 3: 'B', 4: 'B', 5: 'B' });
export function reviewDomainOf(categoryId, skillId) {
    const e = SKILL_STANDARDS[`${categoryId}:${skillId}`];
    const code = e && !e.approx && !e.pool && Array.isArray(e.ccss) ? e.ccss[0] : '';
    const m = /^(K|\d)\.([A-Z]+)\.([A-Z])?/.exec(String(code || '').toUpperCase());
    if (!m) return '';
    const [, g, d, c] = m;
    if (d === 'MD') return MD_DATA_CLUSTER[g] && c === MD_DATA_CLUSTER[g] ? 'MD-d' : 'MD-m';
    if (d === 'SP') return 'MD-d';
    return REVIEW_DOMAIN_NAMES[d] ? d : '';
}
const REVIEW_GRADE_SPAN = 2;
export function reviewCandidates(sk, exclude = [], perDomain = 12) {
    const own = (() => { try { return GRADE_RANK(getSkillGrade(sk.skillId, sk.categoryId)); } catch (e) { return null; } })();
    if (own === null) return {};
    const out = Object.fromEntries(Object.keys(REVIEW_DOMAIN_NAMES).map((d) => [d, []]));
    // (K has no Fractions; Fractions from grade 3 - card)
    if (own < 3) delete out.NF;
    const skip = new Set([`${sk.categoryId}:${sk.skillId}`, ...exclude.map((x) => `${x.categoryId}:${x.skillId}`)]);
    // (a prerequisite named by a provider may carry a preset or host id only: its id is passed over in every category)
    const skipIds = new Set([sk.skillId, ...exclude.flatMap((x) => [x.skillId, x.presetId]).filter(Boolean)]);
    const all = [];
    let order = 0;
    for (const [cat, list] of Object.entries(SKILLS)) {
        if (!Array.isArray(list) || /mixed/.test(cat)) continue;
        for (const s of list) {
            order++;
            if (!s || !s.v || s.retired || s.tombstone || s.hidden || /^mixed_/.test(s.v)) continue;
            const key = `${cat}:${s.v}`;
            if (skip.has(key) || skipIds.has(s.v)) continue;
            try { if (isMixedMetaSkill(s.v)) continue; } catch (e) { /* keep */ }
            let g = null;
            try { g = GRADE_RANK(getSkillGrade(s.v, cat)); } catch (e) { g = null; }
            // (lead A24 item 5, 2026-11-21: the 2-grade window - the pupil's grade down to two grades below; a domain with nothing
            // in it is skipped, so a grade-3 page takes no K counting)
            if (g === null || g > own || g < own - REVIEW_GRADE_SPAN) continue;
            const domain = reviewDomainOf(cat, s.v);
            if (!domain || !out[domain]) continue;
            all.push({ categoryId: cat, skillId: s.v, domain, rank: [REDESIGN_PASSED.has(key) ? 0 : 1, g < own ? own - g : 99, order],
                // (critic qreview r1 REVIEW-TAG-ID: the label of THIS category's skill - SKILL_FULL_LABELS is keyed by id alone, and
                // fractions:identify took placevalue:identify's "Name the Place")
                tag: `${REVIEW_DOMAIN_NAMES[domain]} \u00b7 ${String(cleanSkillLabel(s.l) || s.t || s.v).replace(/\s*\([^)]*\)/g, "").trim()}`, domainName: REVIEW_DOMAIN_NAMES[domain] });
        }
    }
    all.sort((a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1] || a.rank[2] - b.rank[2]);
    // (card: each review item keeps its own KIT cell - a skill still drawn by the legacy print path is passed over - and is never a
    // preset dealt by a prerequisite's host (sub_2d_1d under sub_100_no_regroup, PSC-TWIN-MIX); one seeded question tells, unmeasured)
    const kit = (c) => { try { const q = generateQuestionFor({ category: c.categoryId, skill: c.skillId, seed: 1 }); return !!kitCellSpec(q) && !(q && (skipIds.has(q.skillId) || skipIds.has(q.presetId)));  } catch (e) { return false; } };
    for (const c of all) if (out[c.domain].length < perDomain && kit(c)) out[c.domain].push({ categoryId: c.categoryId, skillId: c.skillId, domain: c.domain, tag: c.tag, short: c.domainName });
    return out;
}

/** Roles whose cells show a finished answer in the skill's own slot (they need `canShow`). */
const SHOWS_WORK = new Set(['error-analysis', 'true-false', 'reason-it']);

/**
 * Build a sheet of one of the P7.2b roles. The role module decides everything about the page;
 * this host only generates, prepares (the role's own cell around the skill's cell), measures and
 * renders, through the module's small protocol (roles/compose.js):
 *   sources(skills, {earlier})  -> [{id, skills, weight?}]   the item pools
 *   prepare(item, info)         -> item | null               optional
 *   measureCols(ctx)            -> number[]                  the column counts to measure
 *   counts(pools, input)        -> {poolId: n}               from the measured probe
 *   supports(items)             -> null | reason              optional (the fact layouts)
 *   plan(input)                 -> PagePlan
 */
async function buildRoleSheet(n, metaOf) {
    _cwPart = (n && n.lessonInput && n.lessonInput.part) || (n && n.role) || '';
    // (a lesson's practice page: built again for each shape it tries - its own earlier tries' windows are dropped)
    _cwLessonPractice = !!(n && (n.lesson || n.stepStrip || n.tabId === 'practice' || /^Practice/.test(String(n.tabId || ''))) && !n.lessonInput);
    if (_cwLessonPractice) for (const k of [..._cwSheet.keys()]) if (String(k).startsWith(`${_cwPart}|`)) _cwSheet.delete(k);
    const mod = ROLE_MODULES[n.role];
    const reqSkills = n.sections.flatMap((s) => s.skills);
    const pools = (mod.sources(reqSkills, { earlier: earlierSkills, review: n.perQuestion || n.routes ? null : reviewCandidates, preSkillsOf: (sk) => lessonPreSkills(sk.categoryId, sk.skillId), lesson: n.lessonInput, factSections: n.factSections ? n.sections.map((s) => s.skills) : null }) || []).filter((p) => p && p.skills && p.skills.length);
    if (!pools.length) throw new Error(`buildSheet: ${n.role} has no skill to print`);
    refuseUnknownSkills(pools.flatMap((p) => p.skills), `the ${n.role} page's own sources`);
    // (the skills a role sources for itself - a pre-skill check's earlier skills, a review's - take the role's option values
    // too: provider roleOpts, identify's place heads off on the unaided roles, lead ruling PEDAGOGY 4.1a 2026-11-13)
    for (let i = 0; i < pools.length; i++) {
        const sk2 = pools[i].skills.map((k) => { const o = roleOptions(n.role, k.categoryId, k.skillId, k.opts); return o === k.opts ? k : Object.assign({}, k, { opts: o }); });
        if (sk2.some((k, j) => k !== pools[i].skills[j])) pools[i] = Object.assign({}, pools[i], { skills: sk2 });
    }
    const allSkills = [];
    const seenSkill = new Set();
    for (const p of pools) for (const sk of p.skills) {
        const k = `${sk.categoryId}:${sk.skillId}`;
        if (!seenSkill.has(k)) { seenSkill.add(k); allSkills.push(metaOf(sk)); }
    }
    const header = Object.assign({}, n.header);
    // (a teacher's own title keeps the lines it was fitted to: frameOf reserves them - withTitleOption)
    if (!header.titleCustom) delete header.titleLines;
    // Wave 5.2: the number line, reserved before any capacity is worked out (see buildSheet).
    // A test / check page carries no hint scaffold unless the teacher allows hints on tests
    // (PEDAGOGY P-SC-5: a teacher option, `req.testHints`); every other role carries it.
    const nline = NO_HINT_ROLES.has(n.role) && !n.testHints ? null : numberLineRequest(n);
    if (nline) {
        header.refBandMm = nline.hMm;
        header.refBand = nline.html;
    }
    const ctx = { size: n.size, look: n.look, paper: n.paper, photocopySafe: n.photocopySafe };
    // (critic laned-restart r4 R4-2c: a role may measure one more column count for a section of supported problems -
    // review.js - so the sheet says when any skill ticks a support)
    const supported = n.sections.some((sec) => (sec.skills || []).some((sk) => sk && sk.opts && Array.isArray(sk.opts.support) && sk.opts.support.length));
    // (critic r7 R7-1: a div_facts Test lays out on its Independent page's grid - 5 columns of drawn arrays at S - so it says
    // when the sheet is div_facts with a support; test.js measures the 5th column then)
    const divSupported = supported && n.sections.some((sec) => (sec.skills || []).some((sk) => sk && sk.categoryId === 'division' && sk.skillId === 'div_facts'));
    const colsList = (typeof mod.measureCols === 'function' ? mod.measureCols(Object.assign({}, ctx, { supported }, divSupported ? { divSupported } : {})) : [1, 2]) || [1, 2];
    const needsShow = SHOWS_WORK.has(n.role);
    const strictShow = n.role === 'error-analysis';
    const input = {
        items: [], skills: allSkills, pools: pools.map((p) => Object.assign({ id: p.id, weight: p.weight || 1, of: (p.skills || []).map((x) => `${x.categoryId}:${x.skillId}`) }, p.review ? { review: p.review } : {})),
        ctx, header, form: n.form, seed: n.seed, labels: n.labels, lesson: n.lesson,
        // (lf-roles: the title's MEASURED lines, for a role whose title it composes itself - review.js "Review: <topic>")
        titleLinesOf: (text, size) => measureTitleLines(text, size || n.size),
        columns: (n.sections[0] && n.sections[0].columns) || 'auto',
        count: n.sections[0] && n.sections[0].count ? n.sections[0].count : undefined,
        targetSkill: metaOf(reqSkills[0]),
        floors: {},
        lesson: n.lessonInput,
        // A lesson packet's step strip (Mixed page) and page fill (lessons r1).
        stepStrip: n.stepStrip ? n.stepStrip.html : '',
        stepStripMm: n.stepStrip ? n.stepStrip.hMm : 0,
        fill: !!n.stepStrip,
        latticeN: n.latticeN || 0,
        leadHalf: !!n.leadHalf,
        leadDrop: !!n.leadDrop || undefined,
        leadDealt: n.leadDealt || undefined,
        lessonFit: n.lessonFit === true || undefined,
        // The detailed lesson's Prerequisite Check: items per question (absent otherwise).
        perQuestion: n.perQuestion || undefined,
        // (a Prerequisite Check's routes: absent on every other sheet)
        routes: n.routes || undefined,
        checkFor: n.checkFor || undefined,
        growLast: !!n.growLast || undefined,
        // IMPROVEMENT_PLAN 3.3: 'mixed' only once the probe shows the skills share a size class.
        arrangement: 'sections',
        // facts-print-fix (owner 2026-11-05): a fact-rows page asked 'mixed' interleaves its operations in the one grid
        // (owner ruling 2026-10-31; sheet/interleave.js run rules), at the page's own count.
        interleave: n.role === 'fact-rows' && n.arrangement === 'mixed' ? true : undefined,
        // fact rows (facts-print-fix r3): the reach tracks, each section's own count / columns / tracks, the one stretch
        ...(n.role === 'fact-rows' ? {
            factTracks: (n.sections[0] && n.sections[0].tracks) || 0,
            factAnsTracks: (n.sections[0] && n.sections[0].ansTracks) || 0,
            factStretch: (n.sections[0] && n.sections[0].stretch) || 0,
            factPt: (n.sections[0] && n.sections[0].maxPt) || 0,
            factSizeCap: !!(n.sections[0] && n.sections[0].sizeCap),
            ...(n.sections[0] && n.sections[0].signMix ? { factSignMix: true } : {}),
            ...(n.factSections ? { factCounts: n.sections.map((s) => s.count || 0), factSecs: n.sections.map((s) => ({ count: s.count || 0, columns: s.columns, tracks: s.tracks, ansTracks: s.ansTracks, stretch: s.stretch, maxPt: s.maxPt, sizeCap: s.sizeCap, ...(s.signMix ? { signMix: true } : {}) })) } : {}),
        } : {}),
    };
    // A Mixed practice page arranged 'mixed' keeps each cell's own instruction (B3): the page's
    // line is "Solve.", so a cell's "Add." / "Write the time." is not said twice.
    let keepPrompts = false;
    let mixDigits = 0;
    let mixedCheck = null;
    let mixedRepeats = null;
    let mixedTracks = null;
    const dealNotes = [];
    /** The digit tracks a mixed page's facts print at: the widest number dealt (critic M1 r3 D4). */
    const widestTracks = (its) => Math.max(0, ...its.map((it) => {
        const c = it.q && it.q.cell;
        if (!c || c.template !== 'fact' || !c.payload) return 0;
        const p = c.payload;
        const ans = p.ans !== undefined ? p.ans : it.q.ans;
        return Math.max(2, String(p.a ?? '').length, String(p.b ?? '').length, String(ans ?? '').length);
    }));
    /** The across count the role picks for these (probe) items, or 0 (roles/mixed-practice.js). */
    const mixedPickK = (pp) => { const c = typeof mod.mixedClass === 'function' ? mod.mixedClass(pp, input) : null; return c && c.ok && c.pick ? c.pick.k : 0; };
    const arrangementNotes = (n.arrangementNotes || []).slice();

    /**
     * `want` usable items for one pool. A pool of one skill is deterministic item by item (seed
     * + i), so the probe and the final run deal the same questions. Items the role cannot use
     * (`prepare` returns null, or the finished answer cannot be written into the cell) are
     * skipped and the run is extended; a last pass accepts an unshowable item, which then shows
     * its value on an answer line under the cell.
     */
    // (`noTurnaround` refs - a lesson Warm-up of two sources of the same facts, multiply_three_numbers: 10 x 9 came from both. A later
    // such pool keeps off the pairs an earlier one dealt; every pool without the flag deals as before)
    // (`crossTurn`, set with a Warm-up entry's own flag only: every lesson's cells carry noTurnaround, and asking for that alone changed
    // the stories of a live long lesson, g1-oa1-bar-model-wp-20; ws-lesson-baseline)
    const turnFree = (p) => p.skills.length > 0 && p.skills.every((k) => k.crossTurn) && pools.filter((x) => x.skills.every((k) => k.crossTurn)).length > 1;
    const turnedBefore = (p, dealt) => (turnFree(p) && dealt.some((its) => its && its.turnPairs) ? dealt.flatMap((its) => (its && its.turnPairs) || []) : null);
    const flagsFor = (count) => (typeof mod.wrongFlags === 'function' ? mod.wrongFlags(count, n.seed) : []);
    const dealPool = (pool, pi, want, seen0 = null, pageFam = null) => {
        const base = (n.seed + pi * 100003) >>> 0;
        const st = { seen: new Set(seen0 || []), kept: new Map() };
        // (critic qreview r3, REVIEW-VARIES: a Quick review pool deals ONE item, and a generator puts its edge case at a page's first
        // place - 12:00, 12:30, one coin, the hundreds digit - so every sheet printed that same case. The pool starts at a seeded
        // later place of the page, on a freshly opened page deal: itemIndex 0 would have opened it)
        if (pool.review) {
            resetPageDeals();
            for (const sk of pool.skills) { const k = `${sk.categoryId}:${sk.skillId}`; let h = (Number(n.seed) >>> 0) || 1; for (const ch of k) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; st.kept.set(k, 1 + ((h ^ (h >>> 15)) >>> 0) % 6); }
        }
        const flags = flagsFor(want);
        const out = [];
        let next = 0;
        // A Mixed practice page (critic M1 r1 D3 / r3 D1, L10; owner ruling 2026-10-23 "fill the
        // page or not") deals on a LADDER of rungs, five passes a rung (ten on the last):
        //   unique    no fact twice, no turnaround, no fact family twice (8 x 10 / 80 / 10, 6 + 7 /
        //             13 - 6, 13 - 6 / 13 - 7), no answer twice in the share
        //   answers   an answer may come again
        //   related   (`families: 'allow'` only) a fact of a family already on the page
        //   turn      (`fill` on, the default) the turnaround of a fact on the page (4 + 1 -> 1 + 4)
        //   repeat    (`fill` on) the same fact again - only once turnarounds have run out too
        // With `fill` off a share the unique facts cannot fill prints short (`out.short`), and the
        // host notes it. Related facts are never used to fill unless `families` allows them. Each
        // item records its rung (`out.counts`). Grouped pages keep their four passes and no rule.
        const noRepeat = keepPrompts;
        const shareSeen = new Set();
        const pageSeen = pageFam || new Set();
        const famSeen = pageFam || new Set();
        const rungs = ['unique', 'answers', ...(n.families === 'allow' ? ['related'] : []), ...(n.fill !== false ? ['turn', 'repeat'] : [])];
        // (the generator deals up to the turnaround rung; a repeat is never taken from it - a
        // random batch repeats whatever it happens to draw, critic M1 r4: "2 + 4" three times while
        // other facts came once. Repeats come only from the even cycle below.)
        const genRungs = rungs.filter((r) => r !== 'repeat');
        const passes = noRepeat ? genRungs.length * 5 + 5 : 4;
        const rungAt = (pass) => Math.min(genRungs.length - 1, Math.floor(pass / 5));
        const R = (name) => { const i = rungs.indexOf(name); return i < 0 ? Infinity : i; };
        const counts = { unique: 0, related: 0, turn: 0, repeat: 0 };
        /** Offer one generated item to the share at a rung (`cap`): true when it is taken. */
        const offer = (g0, pass, cap, cycled = false) => {
            // A Mixed practice page of fact cells (critic M1 r1 D2): every fact on the page takes
            // the page's widest answer zone, so the rules and the ones columns line up across a shelf.
            // (A + fact keeps its fact drawing: a 3-track + band would otherwise draw the carry stack.)
            // (critic M1 r3 D4: the page's count, up OR down - a band's 3-track answer zone on a
            // page whose numbers are all 1- and 2-digit prints 2 tracks)
            const pl = mixDigits && g0.q && g0.q.cell && g0.q.cell.template === 'fact' && g0.q.cell.payload;
            const g = pl && Number(pl.digits) !== mixDigits
                ? Object.assign({}, g0, { q: Object.assign({}, g0.q, { cell: Object.assign({}, g0.q.cell, { payload: Object.assign({}, pl, { digits: mixDigits }, pl.regroup === undefined ? { regroup: false } : {}) }) }) })
                : g0;
            // (critic r5 R5-2: a Review's bare div_facts facts print over their answer line, as on the Independent page)
            const gU0 = n.sections.some((sec) => sec.divUnder) && g.skill && g.skill.categoryId === 'division' && g.skill.skillId === 'div_facts' ? factUnder(g, { plain: true }) : KEEPOUT_ROLES.has(n.role) ? factKeepout(g) : g;
            // (owner ruling 2026-11-09 (a): a supported div_facts fact too wide beside the tab at L starts under it, as on Independent)
            const gU = n.sections.some((sec) => divUnderTabSection(sec, n.size)) ? factUnderTab(gU0) : gU0;
            const it = settlePrompts([hostItem(gU, 0, n.size, { mix: { key: pi, count: pools.length, sheet: n.mix } })], metaOf(g.skill).instructionKey)[0];
            if (keepPrompts) it.stripPrompt = false;
            // Error analysis never falls back to an "Answer:" line under the cell: the shown work
            // must sit in the cell's own slot, or the pupil sees two answer places (C1).
            // (one worked example on a page that ticks decimals models a decimal pair: the new thing, and what the teacher line says)
            if (n.role === 'scripted-model' && pass < 3 && !out.length && g.q && g.q.pv && g.q.pv.decimals && (!(Number(g.q.pv.dp) > 0) || String(g.q.pv.a).split('.')[0] !== String(g.q.pv.b).split('.')[0])) return false;   // (same whole part: all three steps happen)
            // (and the first problem dealt to a Guided or Opener page, which its Model is chosen from)
            if (/^(guided|opener)$/.test(n.role) && pass < 3 && !out.length && g.q && g.q.pv && g.q.pv.decimals && g.q.noModel) return false;
            // (a page that teaches "No digit there? It is 0." models a pair that needs it: 46.5 and 46.53)
            if (/^(guided|opener|scripted-model)$/.test(n.role) && pass < 2 && !out.length && g.q && g.q.pv && g.q.pv.missing && !g.q.pv.pad) return false;
            if (needsShow && (pass < 3 || strictShow) && !it.canShow()) return false;
            const rk = noRepeat ? repeatKeys(g.q) : null;
            const xk = noRepeat ? exactKeys(g.q) : null;
            const rung = cap;
            const fk = noRepeat ? familyKey(g.q) : '';
            let kind = 'unique';
            if (noRepeat) {
                // what the candidate would be on this page: a repeat, a turnaround, a related fact
                const isExact = !!xk.length && pageSeen.has(xk[0]);
                const isTurn = !isExact && xk.slice(1).some((x) => pageSeen.has(x));
                const isRel = !isExact && !isTurn && ((fk && famSeen.has(fk)) || rk.some((x) => x.startsWith('rel:') && shareSeen.has(x)));
                kind = isExact ? 'repeat' : isTurn ? 'turn' : isRel ? 'related' : 'unique';
                if (kind !== 'unique' && rung < R(kind)) return false;
                if (kind === 'repeat' && !cycled) return false;
                if (kind === 'unique' && rung < R('answers') && rk.some((x) => x.startsWith('ans:') && shareSeen.has(x))) return false;
            }
            const k = out.length;
            // (a page of several ticked levels: a role that turns items down - Reason It needs a named wrong sign - still takes
            // each level its even share, so a short page never holds one level only)
            const lm = pass < 3 && g.q && g.q.pv && g.q.pv.levelMix;
            if (lm && lm.of > 1 && out.filter((x) => x.q && x.q.pv && x.q.pv.levelMix && x.q.pv.levelMix.key === lm.key).length >= Math.ceil(want / lm.of)) return false;
            // (and the places left are kept for the levels not on the page yet: four problems of three levels never came out 2 + 2 + 0)
            if (pass < 3 && (crowdsLevels(out, g, want) || stallsLevels(out, g))) return false;
            const prepared = typeof mod.prepare === 'function'
                // (a Pre-skill Check's Quick review pool names its review and the sheet's skills: its item takes its own prompt)
                ? mod.prepare(it, Object.assign({ index: k, seed: n.seed, wrong: !!flags[k], wrongAt: (flags || []).slice(0, k).filter(Boolean).length, size: n.size, look: n.look }, pool.review ? { review: pool.review, skills: allSkills } : {}))
                : it;
            if (!prepared) return false;
            prepared.pool = pool.id;
            // A role that draws Model / Guided cells measures them at their tallest level.
            if (mod.MEASURE_LEVEL !== undefined && mod.MEASURE_LEVEL !== null) prepared.measureLevel = typeof mod.MEASURE_LEVEL === 'function' ? mod.MEASURE_LEVEL(pool.id) : mod.MEASURE_LEVEL;
            // Item 7: a role whose Model cell is narrower than the line (Opener, Scripted Model) marks the item it draws there,
            // so a template that can wrap (count-row) wraps to that cell, measured and drawn alike; every other item is untouched.
            if (typeof mod.WRAP_TO_CELL === 'function' && mod.WRAP_TO_CELL(k, pool.id)) {
                prepared.wrapToCell = true;
                // a wrapped count row redraws its arrows to the narrower pitch and takes more lines on purpose (digits keep their size)
                if (prepared.template === 'count-row') { prepared.scalesWithCols = true; prepared.colsLayout = true; }
            }
            // critic r2 N4: a role whose cells are sized to their content (the Opener) drops the one-page sheet's air round a row
            if (mod.TIGHT_ROWS && prepared.template === 'count-row') prepared.tightRows = true;
            // (lf-algebra, lead ruling 2026-11-14: a cell can tell a GUIDED page's Model and tries from the Opener's / Scripted
            // Model's at the same scaffold level - the two-step bar drops on Guided - so the Guided role marks its items; ctx.guided)
            if (mod.ROLE_ID === 'guided') prepared.guided = true;
            // (the same for the LESSON sheet, a mixed-number partition only: its Guided row shares page 1 with the Vocabulary and Warm-up)
            if (mod.ROLE_ID === 'lesson' && prepared.template === 'frac-model') prepared.lessonSheet = true;
            // (page 1 teaches the bars: a lesson sheet's item whose bars faded with its place on the page has them back, gen-fractions.js)
            const pwLesson = prepared.lessonSheet && prepared.q && prepared.q.cell && prepared.q.cell.payload;
            if (pwLesson && pwLesson.faded) Object.assign(pwLesson, { model: 'bar', faded: undefined }, pwLesson.most >= 3 && pwLesson.form !== 'ones' ? { barGrid: true } : {});
            // (and the Opener, whose Model, Steps, Say band and Guided row share one page)
            if (mod.ROLE_ID === 'opener' && prepared.template === 'frac-model') prepared.openerSheet = true;
            // (and for the Review, which shares its page with the Mixed Review row)
            if (mod.ROLE_ID === 'review' && (prepared.template === 'frac-model' || (prepared.template === 'equation' && prepared.q && prepared.q.cell && prepared.q.cell.payload && prepared.q.cell.payload.chain))) prepared.reviewSheet = true;
            prepared.section = 0;
            if (rk) for (const x of rk) shareSeen.add(x);
            if (xk) for (const x of xk) { shareSeen.add(x); pageSeen.add(x); }
            if (fk) famSeen.add(fk);
            if (noRepeat) { counts[kind]++; prepared.dealtAs = kind; }
            if (noRepeat) prepared.dealtG = g;
            out.push(prepared);
            return true;
        };
        /**
         * The turnaround of a + or x item (4 + 1 -> 1 + 4): the same question with its two numbers
         * swapped, for a share whose generator does not deal turnarounds itself (the owner's fill
         * ruling: turnarounds before any repeat). null for any other item.
         */
        const turnedOf = (g) => {
            const q = g && g.q;
            const c = q && q.cell;
            const pl = c && c.template === 'fact' && c.payload;
            if (!pl || !['+', '*', 'x', '\u00d7'].includes(String(pl.op)) || String(pl.a) === String(pl.b)) return null;
            const re = new RegExp(`\\b${pl.a}(\\s*[+\u00d7x*]\\s*)${pl.b}\\b`);
            const swap = (t) => (typeof t === 'string' ? t.replace(re, `${pl.b}$1${pl.a}`) : t);
            const q2 = Object.assign({}, q, { text: swap(q.text), cell: Object.assign({}, c, { payload: Object.assign({}, pl, { a: pl.b, b: pl.a }) }) },
                q.a !== undefined && q.b !== undefined ? { a: q.b, b: q.a } : {});
            return Object.assign({}, g, { q: q2 });
        };
        let lmOf = 0;
        for (let pass = 0; pass < passes && out.length < want; pass++) {
            const need = want - out.length;
            // (a page of several ticked levels looks further for the level it still misses: a named wrong sign is rare in some)
            const batch = pass === 0 ? need : noRepeat ? need * 3 + 6 : Math.max(need * 2 + 2, lmOf * 6);
            const gen = generateRun(pool.skills, batch, base, { startIndex: next, seen: st.seen, kept: st.kept });
            next += batch;
            lmOf = Math.max(lmOf, ...gen.map((g) => (g.q && g.q.pv && g.q.pv.levelMix && g.q.pv.levelMix.of) || 0));
            // (a mixed page sweeps the batch once a rung, up to this pass's rung: unique facts first,
            // then - only for places still open - what the next rung allows)
            const caps = noRepeat ? Array.from({ length: rungAt(pass) + 1 }, (_, i) => i) : [0];
            const taken = new Set();
            for (const cap of caps) for (const [gi, g0] of gen.entries()) {
                if (taken.has(gi)) continue;
                if (out.length >= want) break;
                if (offer(g0, pass, cap)) taken.add(gi);
            }
        }
        if (noRepeat && n.fill !== false && out.length < want && out.length) {
            // (fill on: the share's own facts turned round, for a generator that deals none itself)
            for (const it0 of out.slice()) {
                if (out.length >= want) break;
                const t = turnedOf(it0.dealtG);
                if (t) offer(t, passes, R('turn'));
            }
            // (then the EVEN CYCLE: each fact - a fact and its turnaround counted as one - comes once
            // more, in the order the facts first came, before any fact comes a third time)
            const pairs = [];
            const byKey = new Map();
            for (const it0 of out) {
                const f = factOf(it0.dealtG && it0.dealtG.q);
                const key = f ? `${f.op}:${f.op === '+' || f.op === '*' ? [f.a, f.b].sort((x, y) => x - y).join(',') : `${f.a},${f.b}`}` : `t:${it0.q && it0.q.text}`;
                if (!byKey.has(key)) { const e = { members: [], count: 0 }; byKey.set(key, e); pairs.push(e); }
                const e = byKey.get(key);
                e.members.push(it0.dealtG);
                e.count++;
            }
            for (let guard = 0; out.length < want && pairs.length && guard < want * 4; guard++) {
                const low = pairs.reduce((m, e) => (e.count < m.count ? e : m), pairs[0]);
                offer(low.members[low.count % low.members.length], passes, R('repeat'), true);
                low.count++;
            }
        }
        if (noRepeat) { out.counts = counts; out.short = Math.max(0, want - out.length); }
        if (turnFree(pool)) out.turnPairs = [...st.seen].filter((x) => String(x).startsWith('pair:'));
        return out;
    };
    // (lf-roles r9, Guided DRAWN-FIT: a role that measures at its tallest level - the Model's - may also ask, item by item
    // (`MEASURE_LO(item)` -> the lower scaffold levels it draws the item at, or null), for the height the item draws at each:
    // `measured[c].atLevel[level]`. Guided reads it for the tries of a page that would otherwise hold one story a page.
    // Measurement only: no drawing changes.)
    const measureLo = (items) => {
        if (typeof mod.MEASURE_LO !== 'function') return;
        const asks = items.map((it) => [it, it.measured ? [].concat(mod.MEASURE_LO(it) ?? []).filter((lv) => Number.isFinite(lv)) : []]).filter(([, lvs]) => lvs.length);
        const levels = [...new Set(asks.flatMap(([, lvs]) => lvs))];
        for (const lv of levels) {
            const mine = asks.filter(([, lvs]) => lvs.includes(lv)).map(([it]) => it);
            const clones = mine.map((it) => Object.assign({}, it, { measureLevel: lv, measured: undefined }));
            measureItems(clones, { size: n.size, look: n.look, colsList });
            mine.forEach((it, i) => {
                for (const [c, m] of Object.entries(clones[i].measured || {})) {
                    if (it.measured[c] && m && Number.isFinite(m.hMm)) it.measured[c].atLevel = Object.assign({}, it.measured[c].atLevel || {}, { [lv]: m.hMm });
                }
            });
        }
    };
    const measure = (items) => { measureItems(items, { size: n.size, look: n.look, colsList }); measureLo(items); };
    // A mixed page of 1 x 1 fact cells may run the whole lattice across (8 Daily / 10 I Can at S,
    // the TY-30 fact ladder; critic M1 r1 D1), so its cells are measured at 8 and 10 too.
    const measureMixed = (items) => measureItems(items, { size: n.size, look: n.look, colsList: [...new Set([...colsList, 7, 8, 9, 10])] });

    // 1. The probe: enough items to measure the skill (PT-ENG-9), per pool.
    const PROBE = mod.PROBE || { 'scripted-model': 1, stretch: 2, 'word-problems': 4, 'reason-it': 4, 'fact-probe': 20 }[n.role] || 8;
    const probe = {};
    pools.forEach((p, pi) => {
        // (a pool may ask a smaller probe - the Pre-skill Check's Quick review pools deal one item each, PSC-REVIEW)
        probe[p.id] = dealPool(p, pi, p.probe || PROBE, turnedBefore(p, Object.values(probe)));
        measure(probe[p.id]);
        input.floors[p.id] = floorOf(probe[p.id]);
    });

    // IMPROVEMENT_PLAN 3.3, M1: Mixed practice interleaves the skills when they share one size
    // class (roles/mixed-practice.js `mixedClass`); the probe is dealt again with each cell's own
    // instruction kept and measured, and checked again. Otherwise the page prints in sections and
    // the notes say why.
    if (n.role === 'mixed-practice' && n.arrangement === 'mixed' && pools.length >= 2 && typeof mod.mixedClass === 'function') {
        const first = mod.mixedClass(probe, input);
        let last = first;
        let ok = first.ok;
        let why = first.why;
        if (ok) {
            keepPrompts = true;
            mixDigits = widestTracks(pools.flatMap((p) => probe[p.id]));
            const kept = {};
            pools.forEach((p, pi) => { kept[p.id] = dealPool(p, pi, PROBE); measureMixed(kept[p.id]); });
            const again = mod.mixedClass(kept, input);
            ok = again.ok;
            why = again.why;
            last = again;
            if (ok) {
                for (const p of pools) { probe[p.id] = kept[p.id]; input.floors[p.id] = floorOf(kept[p.id]); }
            } else { keepPrompts = false; mixDigits = 0; }
        }
        if (ok) input.arrangement = 'mixed';
        else if (why) arrangementNotes.push(why);
        mixedCheck = { ok, per: (last.per || []).map((x) => ({ id: x.id, name: x.name, k: x.k, h: Math.round(x.h * 10) / 10, own: x.own })) };
    }

    // S6: Mixed practice's worked examples, one skill per pool, generated and measured before the
    // shelves are packed (sections: one anchor band per skill; side: a twin per problem).
    const anchorNotes = [];
    let anchorsIn = null;
    if (n.anchors !== 'off' && n.role === 'mixed-practice') {
        const byPool = {};
        pools.forEach((p, pi) => {
            const sk = p.skills[0];
            // The compact band (one state, steps beside): a skill's shelf band stays short.
            // (owner ruling, 2026-10-24: a worked example matches the pupil's problem on EVERY page
            // type - drawn at the practice pupil's own scaffold level, 1, like a side twin)
            const band = anchorSet(sk, pi, n, { variant: 'compact', colsList: [1], twinCols: 4, level: 1 });
            if (!band.eligible) { anchorNotes.push(ineligibleNote(metaOf(sk).label)); return; }
            const entry = { band: band.items.slice(), bandSet: band };
            if (n.anchors === 'side') {
                const side = anchorSet(sk, pi + 4099, n, { variant: 'side', colsList, twinCols: 2, level: 1 });
                entry.side = side.items.slice();
                entry.sideSet = side;
            }
            byPool[p.id] = entry;
        });
        anchorsIn = { mode: n.anchors, byPool };
        input.anchors = anchorsIn;
    }

    // 2. How many items the page needs, from the measured probe.
    let want = mod.counts(probe, input) || {};

    // 3. The final items: the probe again when it already holds them (same seeds, same items),
    //    else a fresh deal for the final count (the role's wrong/right pattern depends on it).
    //    A pool of several skills is dealt skill by skill, so the FIRST w probe items can all be
    //    one skill's: take each skill's share of w (dealSkills) from its own probe items instead,
    //    so every skill the page has room for is on it.
    const coverSlice = (p, list, w) => {
        if (!p.skills || p.skills.length < 2) return list.slice(0, w);
        const need = new Map();
        for (const s of dealSkills(p.skills, w)) { const k = `${s.categoryId}:${s.skillId}`; need.set(k, (need.get(k) || 0) + 1); }
        const used = new Map();
        const out = list.filter((it) => { const u = used.get(it.skill) || 0; if (u >= (need.get(it.skill) || 0)) return false; used.set(it.skill, u + 1); return true; });
        return out.length === w ? out : null;
    };
    let items = [];
    // (LR-6 across the skills of ONE page - the detailed lesson maker's Mixed page, refs with
    // `avoidKeys`; lesson 2 r4, critic r2 D2: no answer twice, no near twins, no story name or unit
    // word twice on the page. Each later skill is dealt against the items already placed.)
    // (and the detailed lesson's Prerequisite Check - `perQuestion`, lf-placevalue 2026-11-08, ported to the lane lf-engine 2026-11-09:
    // its questions are pools of one page, so lesson 2's count 16 and + fact 13 + 3 were twins E24b read; every other page deals as before)
    const pageLr6 = (n.role === 'mixed-practice' || (n.role === 'pre-skill-check' && n.perQuestion)) && pools.some((p) => p.skills.some((s) => s.lr6)) ? new Set() : null;
    // A Mixed practice page (critic M1 r2) is dealt pool after pool against the fact families
    // already on the page, and its answer zones follow the widest fact DEALT: should a dealt item
    // be wider than the probe's, the page is dealt again at that width (seeded, so the same items).
    const dealMixed = () => {
        const fam = new Set();
        let out = [];
        pools.forEach((p, pi) => {
            const w = Math.max(0, Math.min(MAX_ITEMS, Math.floor(Number(want[p.id]) || 0)));
            const its = dealPool(p, pi, w, null, fam);
            measureMixed(its);
            out = out.concat(its);
        });
        return out;
    };
    if (input.arrangement === 'mixed') {
        // critic M1 r3 D4: the track count follows the DEALT numbers. When the dealt page is wider
        // or narrower than the probe's count, the probe is dealt and measured again at the dealt
        // count, the across count and the counts re-picked, and the page dealt again (seeded, so
        // deterministic). At most two re-picks; should the last deal still differ, the page keeps
        // the wider count (an empty track, never a number wider than its tracks).
        const repick = (tracks) => {
            mixDigits = tracks;
            pools.forEach((p, pi) => { probe[p.id] = dealPool(p, pi, PROBE); measureMixed(probe[p.id]); input.floors[p.id] = floorOf(probe[p.id]); });
            // (the k first: the counts are the shelves of THAT k)
            input.mixK = mixedPickK(probe);
            want = mod.counts(probe, input) || {};
        };
        input.mixK = mixedPickK(probe);
        items = dealMixed();
        const tracksTried = [mixDigits];
        for (let round = 0; round < 3; round++) {
            const w = widestTracks(items);
            if (!w || w === mixDigits) break;
            if (round === 2 && w < mixDigits) break;
            repick(w);
            tracksTried.push(w);
            items = dealMixed();
        }
        // (no fixpoint - more places at the narrower count deal a 3-digit fact, fewer at the wider
        // one do not: the page keeps the wider count's k and counts, and its facts print at the
        // tracks they need - the same items, a narrower drawing in the same boxes)
        const wEnd = widestTracks(items);
        if (wEnd && wEnd < mixDigits) { mixDigits = wEnd; tracksTried.push(wEnd); items = dealMixed(); }
        mixedTracks = { tried: tracksTried, final: mixDigits, k: input.mixK };
        // The page's machine check (critic M1 r3 D1, sheet/interleave.js pageRepeats; owner ruling
        // 2026-10-23): what the page's options do not allow - a repeat or a turnaround with `fill`
        // off, a related fact without `families: 'allow'` - never prints. The deal already keeps
        // to them; should one slip through, it is dropped and the notes say so.
        const fillOn = n.fill !== false;
        const famOn = n.families === 'allow';
        const rep0 = pageRepeats(items);
        const drop = new Set([...(fillOn ? [] : [...rep0.exact, ...rep0.turnarounds]), ...(famOn ? [] : rep0.families)].map((x) => x.j));
        if (drop.size) {
            items = items.filter((_, i) => !drop.has(i));
            dealNotes.push(`Mixed practice: ${drop.size} fact${drop.size > 1 ? 's' : ''} the page's settings do not allow ${drop.size > 1 ? 'were' : 'was'} left off.`);
        }
        const rep = pageRepeats(items);
        const total = items.length;
        const per = pools.map((p) => {
            const its = items.filter((it) => it.pool === p.id);
            const c = { unique: 0, related: 0, turn: 0, repeat: 0 };
            for (const it of its) c[it.dealtAs || 'unique']++;
            return { p, its, c, w: Math.floor(Number(want[p.id]) || 0), label: mixedNoteLabel(p.skills[0], metaOf(p.skills[0]).label, its) };
        });
        for (const x of per) {
            const uniq = x.c.unique + x.c.related;
            if (x.its.length < x.w) {
                dealNotes.push(fillOn
                    ? `Mixed practice: ${x.label} could not fill its ${x.w} places, so the page has ${total} problems.`
                    : `Mixed practice: ${x.label}, has only ${uniq} different facts, so the page has ${total} problems.`);
            }
            if (x.c.turn || x.c.repeat) {
                // (the example is the pool's own: a turnaround it dealt, in its own sign)
                const tItem = x.its.find((it) => it.dealtAs === 'turn');
                const tf = tItem ? factOf(tItem.q) : null;
                const sign = tf ? ({ '+': '+', '*': '\u00d7' }[tf.op] || tf.op) : '';
                const eg = tf ? ` (${tf.b} ${sign} ${tf.a} and ${tf.a} ${sign} ${tf.b})` : '';
                const parts = [x.c.turn ? `${x.c.turn} turnaround${x.c.turn > 1 ? 's' : ''}${eg}` : '', x.c.repeat ? `${x.c.repeat} repeated fact${x.c.repeat > 1 ? 's' : ''}` : ''].filter(Boolean);
                // (literally true when a double, 2 + 2, is its own turnaround: critic M1 r5)
                const tail = x.c.repeat ? ', kept even: no fact (with its turnaround) comes back twice before every fact has come back once' : '';
                dealNotes.push(`Mixed practice: ${x.label}, has only ${uniq} different facts, so the page is filled with ${parts.join(' and ')}${tail}.`);
            }
        }
        if (rep.families.length) dealNotes.push(`Mixed practice: ${rep.families.length} related fact${rep.families.length > 1 ? 's' : ''} (such as 6 + 7 and 13 \u2212 6) on the page, as the settings allow.`);
        mixedRepeats = {
            fill: fillOn, families: famOn ? 'allow' : 'off',
            exact: rep.exact.length, turnarounds: rep.turnarounds.length, related: rep.families.length,
            pools: per.map((x) => Object.assign({ id: x.p.id, want: x.w, got: x.its.length }, x.c)),
        };
    } else pools.forEach((p, pi) => {
        const w = Math.max(0, Math.min(MAX_ITEMS, Math.floor(Number(want[p.id]) || 0)));
        let its = w <= probe[p.id].length && !mod.wrongFlags && !(pageLr6 && pi > 0) ? coverSlice(p, probe[p.id], w) : null;
        if (!its) { its = dealPool(p, pi, w, pageLr6 && pi > 0 ? pageLr6 : turnedBefore(p, pools.slice(0, pi).map((x) => probe[x.id]))); measure(its); }
        if (pageLr6) for (const it of its) { lr6Record(it.q, `pool:${pi}`, pageLr6); pageLr6.add(`ansAll:${dlAns(it.q).replace(/[^0-9a-z<>=]/gi, '')}`); }
        items = items.concat(its);
    });
    input.items = items;
    settleMixedGrades(allSkills, items);
    // S2: deal the supports over the page's items (a pool of Mixed practice is its own section).
    allocateHostSupports(items, n);
    if (anchorsIn) {
        // Never one of the pupil's problems; a band never taller than the one the packing reserved.
        for (const [id, e] of Object.entries(anchorsIn.byPool)) {
            const pupil = items.filter((it) => it.pool === id);
            const maxBand = Math.max(0, ...e.band.map((a) => anchorHeightMm(a, 1)));
            e.band = e.bandSet.take(items, 4).filter((a) => anchorHeightMm(a, 1) <= maxBand + 0.05).slice(0, 1);
            if (e.sideSet) {
                const tw = e.sideSet.take(items, pupil.length);
                pupil.forEach((it, i) => { it.twin = tw[i] || null; });
            }
        }
    }

    if (typeof mod.supports === 'function') {
        const why = mod.supports(items, { skills: reqSkills });
        if (why) {
            const err = new Error(why);
            err.unsupported = true;
            throw err;
        }
    }

    // A role that draws blocks of its own around the skill's cells (the lesson's anchor chart
    // panels, its vocabulary match and Steps zone) hands them over here to be measured, exactly as
    // the cells were: `extras(input)` -> host-shaped items, measured at every column count.
    if (typeof mod.extras === 'function') {
        const ex = (mod.extras(input) || []).filter(Boolean);
        if (ex.length) measureItems(ex, { size: n.size, look: n.look, colsList: [1, 2, 3, 4] });
        input.extras = ex;
    }

    // CL-4b per section (owner ruling 2026-10-24): each section of the role's items decides once.
    {
        const bySec = new Map();
        for (const it of items) { const k = it && it.section !== undefined ? it.section : 0; if (!bySec.has(k)) bySec.set(k, []); bySec.get(k).push(it); }
        for (const list of bySec.values()) markSectionWriteAbove(list);
    }
    const numberLine = nline ? drawNumberLine(nline, items.some((it) => nline.keys.has(String(it.skill))) ? items.filter((it) => nline.keys.has(String(it.skill))) : items, n.size, header) : null;
    if (Array.isArray(input.skills) && n.role !== 'lesson') {
        retitleByDealt(input.skills, items, n);
        nameDealtLevels(input.skills, items);
        const t = input.targetSkill && input.skills.find((x) => x && x.categoryId === input.targetSkill.categoryId && x.skillId === input.targetSkill.skillId);
        if (t && t.iCan) input.targetSkill = Object.assign({}, input.targetSkill, { iCan: t.iCan });
    }
    let plan = mod.plan(input);
    // (critic cbt r3 m1: a role that PLACES fewer count rows than it was dealt - the Opener drew 2s to 5s at M, 2s to 4s at L, of
    // the 2s to 7s handed to it - is titled by the rows it placed; the key renders from the same plan. ws-cell-checks TITLE-RANGE)
    if (Array.isArray(input.skills) && n.role !== 'lesson') {
        const placed = placedItems(plan, items);
        if (placed.length && placed.length < items.length) {
            const before = input.skills.map((x) => x && x.iCan);
            retitleByDealt(input.skills, placed, n);
            if (input.skills.some((x, i) => (x && x.iCan) !== before[i])) {
                const t = input.targetSkill && input.skills.find((x) => x && x.categoryId === input.targetSkill.categoryId && x.skillId === input.targetSkill.skillId);
                if (t && t.iCan) input.targetSkill = Object.assign({}, input.targetSkill, { iCan: t.iCan });
                plan = mod.plan(input);
            }
        }
    }
    // (lf-ops-props r5, lead ruling (b'): a mixed-class noStretch row has its boundary item(s) dealt again - evenMixedRows)
    const evenRows = evenMixedRows(plan, items, (its) => { input.items = its; return mod.plan(input); }, n);
    plan = evenRows.plan;
    if (n.ebTag !== false) tagItemIndex(plan, items);
    const out = renderPlan(plan, { key: n.key });
    // A plan's own teacher page after its key (a Prerequisite Check's routing table, `meta.routePlan`).
    if (n.key && plan.meta && plan.meta.routePlan) {
        // (`ws-keyextra`: a key page with no pupil twin - arrangeKey pairs the other key pages with their pupil pages)
        const extra = renderPlan(plan.meta.routePlan, { key: true }).keyPages.map((h) => h.replace('class="ws-page ', 'class="ws-page ws-keyextra '));
        out.keyPages = out.keyPages.concat(extra);
        out.keyHtml = [out.keyHtml, ...extra].filter(Boolean).join('\n');
    }
    const fitsList = (plan.meta && plan.meta.fits) || [];
    const f0 = fitsList[0] || {};
    const notes = [...new Set((plan.meta && plan.meta.notes) || []), ...anchorNotes, ...arrangementNotes.filter((t) => !((plan.meta && plan.meta.notes) || []).includes(t)), ...dealNotes];
    if (numberLine && numberLine.warn) notes.push(numberLine.warn);
    { const an = arrayDropNote(items); if (an) notes.push(an); }
    // SF-34: touch numerals never print under 24 pt, so on an S / M page the stacked touch cells
    // are raised to L; the fit line says so instead of the page's own digit size alone.
    const line = touchFitLine(f0.line || '', out.pupilHtml, n.size);
    return {
        pupilHtml: out.pupilHtml,
        keyHtml: n.key ? out.keyHtml : '',
        pupilPages: out.pupilPages, keyPages: n.key ? out.keyPages : [],
        mixedRows: evenRows.swaps.length || evenRows.stuck.length ? { swaps: evenRows.swaps, stuck: evenRows.stuck } : undefined,
        pageCount: out.pupilPages.length,
        keyPageCount: n.key ? out.keyPages.length : 0,
        numberLine,
        fits: { cols: f0.cols, rows: f0.rows, perPage: f0.perPage, pages: out.pupilPages.length, note: [line, ...notes.filter((t) => !line.includes(t))].filter(Boolean).join(' '), sections: fitsList },
        items: items.map((it) => ({
            skill: it.skill, section: 0, pool: it.pool, template: it.template,
            kind: (it.q && it.q.cell && it.q.cell.payload && it.q.cell.payload.kind) || undefined,
            text: String((it.q && it.q.text) || ''), ans: it.q && it.q.ans, fclass: it.fclass, dealtAs: it.dealtAs, measured: it.measured, measureWhy: it.measureWhy,
            sig: it.q ? signature(it.q) : undefined,
            thinking: it.thinking ? { isWrong: !!it.thinking.isWrong, shown: it.thinking.shown } : undefined,
        })),
        gaps: out.gaps,
        anchors: anchorSummary(n.anchors, anchorsIn ? Object.values(anchorsIn.byPool).flatMap((e) => e.band).concat(items.map((it) => it.twin).filter(Boolean)) : [], anchorNotes),
        floors: pools.map((p) => input.floors[p.id]),
        seed: n.seed,
        role: n.role,
        title: plan.meta && plan.meta.title,
        // fact rows: the skill of every printed fact (facts-print-fix D1: a page may keep fewer than it dealt)
        printedSkills: (plan.meta && plan.meta.printedSkills) || undefined,
        notes,
        // IMPROVEMENT_PLAN 3.3: how the skills were arranged ('mixed' | 'sections'), and the mixed order's record.
        arrangement: (plan.meta && plan.meta.arrangement) || n.arrangement,
        interleave: (plan.meta && plan.meta.interleave) || null,
        mixedCheck,
        // (a mixed page's own repeat check, sheet/interleave.js pageRepeats: exact / turnarounds always 0)
        mixedRepeats,
        // (the digit tracks the deal tried and kept, and the host's k - critic M1 r3 D4)
        mixedTracks,
        plan,
        extras: input.extras || [],
    };
}

/* ======================================================================= the lesson packet */

/**
 * THE LESSON PACKET (design/LESSONS_VISION.md, roles/lesson.js): the teaching sheet - the anchor
 * chart, then Vocabulary, Warm-up, Guided ("we do") and the first Independent rows - then
 * `practicePages` Independent pages (each with the chart's step strip above its grid) and, when
 * asked, a Mixed practice page with the lesson's earlier skills. Every sheet carries the lesson's
 * tags (skill, grade, CCSS, EE from standards.js) in its teacher footer. The pupil pages print
 * first, part by part, then the keys in the same order (PT-KEY-6).
 */
/** The note a lesson asked for at S carries (the print panel shows it as a warning). */
export const LESSON_SIZE_NOTE = 'A lesson prints at Medium or Large: Small is printed at Medium, because its regroup boxes, place-value letters and step words are too small to write in at Small.';

/**
 * THE LESSON'S PARTS (owner ruling 2026-09-26, plan §8e, LESSON_RULES.md LR-18), in packet order: the registry's
 * (sheet/lesson-pages/index.js) - chart, sheet, practice, mixed. Every lesson HAS every part; the teacher prints any
 * subset (`parts`) and can refresh any one with new numbers (`lessonSeeds`).
 */
export const LESSON_PARTS = Object.freeze(lessonPartIds());

/**
 * A part's seed: refresh 0 is the packet's own deal (the chart and the lesson sheet share the packet seed; Practice
 * +7919, Mixed +15838 - the seeds every packet printed before parts had, so the default packet is byte-identical);
 * refresh k > 0 is a new deal of that part alone. The Print screen passes the result in `lessonSeeds[part]`.
 */
export function lessonPartSeed(seed, part, refresh = 0) {
    const def = lessonPart(part);
    const base = ((Number(seed) >>> 0) + ((def && def.offset) || 0)) >>> 0;
    const k = Math.max(0, Math.floor(Number(refresh) || 0));
    if (!k) return base;
    // (the part's own salt from its id, so a part added to the registry never moves another part's refreshes)
    const salt = String(part).split('').reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
    let h = (base ^ Math.imul(k, 0x9e3779b1) ^ Math.imul(salt, 0x85ebca6b)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
}
/** Support options the lesson packet turns off (practice-page working space; critic visual-quality r2 N1). */
const LESSON_OFF_OPTS = ['familyChart'];

/**
 * lf-partopts (critic A r2 N3): the share of its page the LAST page of a built sheet uses, from its plan - the grids' own
 * heights and a strip per band, against the fullest page (the sheet's pages share one frame). An estimate for the screen's
 * pages note ("the last under half full"); ws-partopts-unit PO-CAP measures the printed page against it.
 */
function planLastFill(res) {
    const plan = res && Array.isArray(res.partPlans) ? null : res && res.plan;
    const pages = (plan && plan.pages) || [];
    if (pages.length < 2) return 1;
    const STRIP = 9.5;
    const hOf = (sec) => {
        if (!sec || typeof sec !== 'object') return 0;
        const c = sec.content;
        const g = c && (c.kind === 'grid' ? c : null);
        const gh = g ? (parseFloat(g.height) || (Number(g.rows) || 1) * (Number(g.cellH) || 0)) : 0;
        return sec.kind === 'band' ? STRIP + gh : 0;
    };
    const used = pages.map((pg) => (pg.sections || []).reduce((a, x) => a + hOf(x), 0));
    const top = Math.max(...used);
    return top > 0 ? +(used[used.length - 1] / top).toFixed(3) : 1;
}

async function buildLesson(n, metaOf) {
    const sk0 = n.sections[0].skills[0];
    // The lesson record (plan phase 0.4): a detailed lesson's own `lessonData`; else the library lesson asked for by
    // id, or the skill's default lesson (lessons/library.js - the same record prereqs.js lessonFor reads, plus its
    // `prereqs`); else lessonFor (a skill with no library lesson).
    const libId = n.lessonData ? '' : (n.lessonId || ((defaultLessonForSkill(sk0.categoryId, sk0.skillId) || {}).id || ''));
    const recordOf = (s1) => n.lessonData || optionLesson(libId ? libraryLessonData(libId) : null, s1.opts || null) || lessonFor(s1.categoryId, s1.skillId, s1.opts || null);
    // (opt-in `dealPracticeOpts` on a library lesson, lf-placevalue critic nwf r1 N6: a lesson asked for by its skill alone - no
    // options on the request - deals its OWN practice options (the LESSONS record's `practice.opts`), so its chant and steps
    // describe what the pages deal. Every other lesson keeps the request's options as before.)
    {
        const lib = libId ? lessonById(libId) : null;
        if (lib && lib.dealPracticeOpts && lib.practice && lib.practice.opts && !sk0.opts && lib.practice.skill === `${sk0.categoryId}:${sk0.skillId}`) {
            const sk1 = Object.assign({}, sk0, { opts: JSON.parse(JSON.stringify(lib.practice.opts)) });
            n = Object.assign({}, n, { sections: [Object.assign({}, n.sections[0], { skills: [sk1, ...n.sections[0].skills.slice(1)] }), ...n.sections.slice(1)] });
        }
    }
    const sk0b = n.sections[0].skills[0];
    const data0 = recordOf(sk0b);
    // The lesson's floor on its own operands (lessons r2: "add 1-3" never deals + 0), on every part.
    const flags = {};
    if (data0 && data0.minOperand !== undefined && sk0b.minOperand === undefined) flags.minOperand = data0.minOperand;
    if (data0 && data0.distinctFirst) flags.distinctFirst = true;
    if (data0 && data0.minTop !== undefined) flags.minTop = data0.minTop;
    if (data0 && data0.maxTop !== undefined) flags.maxTop = data0.maxTop;
    // Lessons r3: no two answers alike and at most N one-place take-aways a page, where the
    // lesson asks; never the same numbers turned round on one page (1 + 9, 9 + 1).
    if (data0 && data0.distinctAnswer) flags.distinctAnswer = true;
    if (data0 && data0.maxSmall !== undefined) flags.maxSmall = data0.maxSmall;
    if (data0) flags.noTurnaround = true;
    // (`cellPayload`, lesson data: fields of the lesson's own cells - a times-table lesson's arrays count by its table)
    if (data0 && data0.cellPayload) flags.cellPayload = data0.cellPayload;
    if (data0 && data0.turnSpare) flags.turnSpare = true;
    const runStep = data0 && data0.timesTable ? Number(n.lessonVariant !== null && n.lessonVariant !== undefined ? n.lessonVariant : data0.variant) || 0 : 0;
    if (runStep) flags.seedShift = runStep;
    const stepped = (ref) => (runStep ? Object.assign({}, ref, { seedShift: runStep }) : ref);
    let sk = Object.keys(flags).length ? Object.assign({}, sk0b, flags) : sk0b;
    // Practice-page supports a lesson never draws (critic visual-quality r2 N1): the blank family chart is working
    // space for the practice pages; on the lesson's model, steps and guided frames it crowds the step column off
    // the sheet. The lesson draws the bare family-check cell; the option stays on the skill for every other role.
    // (lane lf-ops: lesson data may name more - `offOpts`: the x / ÷ story lessons leave the practice bar model off, whose
    // full-width bar ran their chart off the page, ws-cell-checks OVERFLOW)
    const offOpts = LESSON_OFF_OPTS.concat(data0 && Array.isArray(data0.offOpts) ? data0.offOpts : []);
    if (sk.opts && offOpts.some((k) => sk.opts[k] === true)) {
        sk = Object.assign({}, sk, { opts: Object.assign({}, sk.opts, Object.fromEntries(offOpts.map((k) => [k, false]))) });
    }
    if (sk !== sk0b) n = Object.assign({}, n, { sections: [Object.assign({}, n.sections[0], { skills: [sk] }), ...n.sections.slice(1)] });
    const meta = metaOf(sk);
    const data1 = recordOf(sk);
    // (`atVariant`, a times-table lesson: fields one step of a run takes instead, by its step number)
    const own = data1 && data1.atVariant ? data1.atVariant[n.lessonVariant !== null && n.lessonVariant !== undefined ? n.lessonVariant : data1.variant] : null;
    const data = own ? Object.assign({}, data1, own) : data1;
    // LR-17 (plan §8b, lead D1): a lesson whose record declares `prereqs` opens with its PREREQUISITE CHECK - one
    // question per prerequisite, drawn by sheet/roles/pre-skill-check.js with each question's route - and its
    // lesson sheet drops the Warm-up (the check is the warm-up). Every other lesson keeps its Warm-up.
    // (the LR-17 switch: a record with `prereqsLive: false` keeps its Warm-up - library.js prereqCheckLive)
    const prereqsAll = !n.lessonData && prereqCheckLive(data) ? data.prereqs : null;
    // (lf-partopts: `partOpts.prereq.n` - the first n questions; the routing table routes only the printed ones)
    const po = n.partOpts || null;
    const prereqs = prereqsAll && po && po.prereq && Number.isFinite(po.prereq.n) ? prereqsAll.slice(0, Math.max(1, Math.min(prereqsAll.length, po.prereq.n))) : prereqsAll;
    // (PARTNER-RANGE: on a lesson whose chart stops at 20 to 50, the earlier skills beside it stop there too)
    const chartBand = CW_SKILLS.has(`${sk.categoryId}:${sk.skillId}`) ? Number(sk.opts && sk.opts.band) : 0;
    const withinChart = (list) => (chartBand > 0 && chartBand < 100 ? list.map((w) => Object.assign({}, w, { chartTop: chartBand })) : list);
    const warmSkills = prereqs ? [] : data ? data.skills.map(skillRef).map(stepped) : withinChart(earlierSkills(sk, 2));
    let st = { ccss: [], ee: [], approx: false };
    try { if (standardsMod) st = standardsMod.standardsFor(sk.categoryId, sk.skillId); } catch (e) { /* no tags */ }
    // The lesson's tags: the PRIMARY CCSS code (an approximate mapping is no tag) and its EEs.
    const ccss = meta.levelTags ? meta.levelTags.ccss : !st.approx && st.ccss && st.ccss[0] ? [st.ccss[0].short || st.ccss[0].code] : [];
    const ee = meta.levelTags && !meta.levelTags.ee ? [] : (st.ee || []).map((r) => r.code).slice(0, 2);
    // `tagLine` (the detailed lesson maker): the LESSON's tags, validated against standards.js by
    // the caller, printed on every sheet instead of the skill's own.
    const tagLine = n.tagLine || lessonTagLine({ skillId: sk.skillId, grade: meta.levelTags && meta.grades.length > 1 ? `${meta.grades[0]}-${meta.grades[meta.grades.length - 1]}` : meta.grade, ccss, ee });
    const header = Object.assign({}, n.header, { footerLeft: tagLine }, meta.levelMix ? { levelMix: meta.levelMix } : {}, Array.isArray(n.packTab) ? { tabStrand: n.packTab[1], tabLevel: n.packTab[0] } : {});
    // (A chunked detailed lesson numbers its sheets '1a', '1b': V22 Chunked Flow.)
    const lessonNo = /^\d+[a-z]$/.test(String(n.lesson || '')) ? String(n.lesson) : Math.max(1, Number(n.lesson) || 1);

    // Lessons r1: a lesson packet never prints below M (the regroup scaffold, the place-value
    // letters and the step words are unreadable at S), and its ANCHOR CHART is a wall chart: L type
    // at every size. S is printed as M and says so in the notes.
    const size = n.size === 'S' ? 'M' : n.size;
    // (Shown in the print panel beside the Size control, not only under "Why?": lessons r2.)
    const sizeNote = size !== n.size ? [LESSON_SIZE_NOTE] : [];
    const nz = Object.assign({}, n, { size });
    const lessonInput = { data, warmSkills, tagLine, number: lessonNo };
    if (n.lessonVariant !== null && n.lessonVariant !== undefined) lessonInput.variant = n.lessonVariant;
    // (a library lesson of a run printed by its id: its own place in the run)
    else if (data && Number.isFinite(data.variant)) lessonInput.variant = data.variant;
    // (lf-partopts: the counts the lesson role reads - chart examples, vocabulary words, Remember, We Do cells, rows)
    const partN = lessonPartN(po);
    if (partN) lessonInput.partN = partN;
    // (the chart to 30 holds three windows whose answers barely repeat: one Guided and a row of two, as the chart to 20 prints)
    if (sk.skillId === 'hundreds_chart_fill' && chartBand === 30 && size === 'M' && ((sk.opts && sk.opts.gaps) || 'scatter') === 'scatter' && !(partN && partN.wedo !== undefined)) lessonInput.partN = Object.assign({}, partN, { wedo: 1 });
    // THE PARTS (LR-18): what prints, what is built, and each part's seed. Without `parts` or `lessonSeeds` the
    // request's practicePages / mixed decide, exactly as before. A part printed alone is the same page it is in the
    // whole packet, so the parts before it are built too (they are what it avoids); a REFRESHED part (its seed not the
    // packet's own) is dealt last, avoiding every other part's problems.
    const PART_IDS = lessonPartIds();
    const seeds = Object.fromEntries(PART_IDS.map((x) => [x, n.lessonSeeds && n.lessonSeeds[x] !== undefined ? n.lessonSeeds[x] : lessonPartSeed(n.seed, x)]));
    const refreshed = PART_IDS.filter((x) => seeds[x] !== lessonPartSeed(n.seed, x));
    const printed = (n.parts || PART_IDS.filter((x) => { const d = lessonPart(x); return !d.inPacket || d.inPacket(Object.assign({}, n, { prereqCheck: !!prereqs })); }))
        .filter((x) => x !== 'prereq' || prereqs);
    const partsMode = !!(n.parts || refreshed.length);
    const lastAt = Math.max(PART_IDS.indexOf('sheet'), ...printed.concat(refreshed).map((x) => PART_IDS.indexOf(x)));
    const built = partsMode ? PART_IDS.slice(0, lastAt + 1) : printed;
    const practicePages = partsMode ? Math.max(1, n.practicePages) : n.practicePages;

    // (LESSON-BANDS, 2026-12-31: a chart of 10 to 50 has too few squares for one packet that never prints an earlier page's answer -
    // the practice page came out with no window on it. There each PAGE is its own sheet: no window gives another on its page away)
    const _cwb = Number(sk.opts && sk.opts.band);
    const cwShort = CW_SKILLS.has(`${sk.categoryId}:${sk.skillId}`) && _cwb > 0 && _cwb < 100;
    if (cwShort) { setChartLesson('page'); _cwLessonFew = n.size === 'L' ? (_cwb >= 20 && ((sk.opts && sk.opts.gaps) || 'scatter') === 'scatter' ? 4 : _cwb === 20 ? 4 : 3) : 0; }
    // (its pages are dealt as pieces of the chart that share no square: gen-counting.js SHORT_CHART. A run or a pattern keeps its own windows)
    const cwPieces = cwShort && _cwb >= 20 && ((sk.opts && sk.opts.gaps) || 'scatter') === 'scatter';
    _cwOwnOnly = cwPieces;
    if (cwPieces) setChartPart('model');
    // 1. The anchor chart (always L) and the teaching sheet: Vocabulary, Warm-up, Guided, Independent.
    let chart = await buildRoleSheet(Object.assign({}, nz, {
        size: 'L', role: 'lesson', header, look: 'ican', lessonInput: Object.assign({}, lessonInput, { part: 'chart' }),
    }), metaOf);
    // (critic blanks B2: the packet is one sheet - the chart page prints only its worked examples, so they, not the run's
    // other dealt items, are its windows, and they are SHOWN: every later window keeps its gaps off their squares)
    for (const k of [..._cwSheet.keys()]) if (String(k).startsWith('chart|')) _cwSheet.delete(k);
    const chartEx = (chart.plan && chart.plan.meta && chart.plan.meta.exampleQs) || [];
    { const ex = chartEx.map(chartOfQ).filter(Boolean); if (cwShort) _cwSheet.clear(); else if (ex.length) _cwSheet.set('lesson-examples', new Set(ex.map((c) => cwKey(c, true)))); }
    // (B2: the teaching sheet works the chart page's own example - one shown window for the packet, dealt before any pupil
    // window of the sheet, so none of them leaves a square of it empty; band 120's 30 squares cannot spare two shown windows)
    _cwForceFirst = (!cwShort || cwPieces) && chartEx[0] && chartOfQ(chartEx[0]) && CW_SKILLS.has(`${sk.categoryId}:${sk.skillId}`) ? { key: `${sk.categoryId}:${sk.skillId}`, q: chartEx[0] } : null;
    // (short charts: the Model is the chart page's; its answers are not the pupil's, and it bars none of their squares)
    _cwModelGaps = cwPieces && _cwForceFirst ? String(chartOfQ(chartEx[0]).gaps) : '';
    _cwEdge = !!_cwForceFirst && _cw120(sk); setChartEdge(_cwEdge);
    let teach;
    // (at L three rows leave no room for Independent: the charts to 30 and 50 cut two-row windows there, as the chart to 40 does)
    setChartPart(cwPieces && (_cwb === 30 || _cwb === 50) && size === 'L' ? 'teach-two' : 'teach');
    try {
        teach = await buildRoleSheet(Object.assign({}, nz, {
            role: 'lesson', header, look: 'ican', lessonInput: Object.assign({}, lessonInput, { part: 'sheet' }),
        }), metaOf);
    } finally { _cwForceFirst = null; setChartPart(null); }
    // (critic blanks B2: the teaching sheet's worked examples are SHOWN windows too, registered before the practice pages deal)
    { const ex = ((teach.plan && teach.plan.meta && teach.plan.meta.exampleQs) || []).map(chartOfQ).filter(Boolean); if (cwShort) _cwSheet.clear(); else if (ex.length) _cwSheet.set('lesson-examples-sheet', new Set(ex.map((c) => cwKey(c, true)))); }
    // LESSON-EMPTY-FIRST (lf-engine, owner's grade-3 review 2026-11-19): a lesson with no anchor-chart states (no lesson
    // record, or an example with no worked steps) plans NO chart page - roles/lesson.js draws the chart only from states -
    // and its chart part printed a header over an empty body as the packet's first page. That part is dropped: the lesson
    // sheet, which carries the full header on its first page, opens the packet. A lesson with a chart is unchanged.
    const chartEmpty = !(chart.plan && chart.plan.meta && Number(chart.plan.meta.states) > 0);
    let parts = chartEmpty ? [{ part: 'teach', role: 'lesson', res: teach }] : [{ part: 'chart', role: 'lesson', res: chart }, { part: 'teach', role: 'lesson', res: teach }];
    // The Prerequisite Check (LR-17): first in the packet; its key ends with the routing table.
    const buildPrereq = (seed, avoid = (r) => r) => buildRoleSheet(Object.assign({}, nz, {
        // (LR-17: each question deals its `items`, ROUTE_ITEMS = 2 by default and its floor - the role gives a question's extra items up, never below 2,
        // when the page would not hold it; `checks` is what the question asks, the routing table's words - critic r1 D12)
        seed, role: 'pre-skill-check', header, look: 'ican', perQuestion: prereqs.map((p) => Number(p.items) || 2), checkFor: meta,
        // (critic r2 N4: the check holds LR-6 on its page - no answer twice, no near twins, no subtrahend or first addend twice)
        sections: [{ skills: prereqs.map((p) => avoid(Object.assign({ lr6: true, distinctAnswer: true }, p.ref))) }],
        routes: prereqs.map((p) => ({ lesson: p.lesson, title: p.title || '', checks: p.checks || '' })),
        lessonInput: undefined,
    }), metaOf);
    if (prereqs && built.includes('prereq')) parts.unshift({ part: 'prereq', role: 'pre-skill-check', res: await buildPrereq(lessonPartSeed(n.seed, 'prereq')) });

    // 2. Massed practice: Independent pages with the chart's step strip, the grid filling the page
    // body in ONE frame (CL-1; lessons r1: no blank band above the footer, no gutters).
    const common = {
        size, look: 'ican', paper: n.paper, key: n.key, labels: n.labels, lesson: lessonNo,
        photocopySafe: n.photocopySafe, header,
    };
    const strip = (teach.extras || []).find((x) => x.lessonStrip);
    const stripH = strip && strip.measured && strip.measured[1] ? strip.measured[1].hMm + 0.5 : 0;
    const stripHtml = strip && stripH ? strip.render(resolveCtx({ size, look: 'ican', mode: 'print' })) : '';
    // A rounding item ("27 -> ___") is a one-number answer on one line, like a fact.
    // A div_facts fact in any written form (across or fraction on the equation cell, the bracket)
    // is a one-number answer too (critic R1 D8: Long / Fraction practice pages printed 2 x 3).
    const oneLine = (it) => it.template === 'fact' || (it.template === 'pv' && it.kind === 'round')
        || ((it.template === 'equation' || it.template === 'division') && /div_facts/.test(String(it.skill || '')));
    const facts = (teach.items || []).filter((it) => it.pool === 'main').every(oneLine);
    // The skill ref of the practice pages: a subtraction lesson gives step 5 ("Check: add back")
    // its room, a Check line under every problem.
    let practiceSk = data && data.checkRow ? Object.assign({}, sk, { check: true }) : sk;
    // The detailed lesson maker (LR-5): a ref that carries `avoidNums` never deals, on Practice or
    // Mixed, a number the chart or the lesson sheet dealt. (Standard lessons carry no avoidNums.)
    const planKeys = (res) => { const out = []; for (const pl of res.keyPlans || [res.plan]) for (const pg of (pl && pl.pages) || []) { const walk = (part) => { if (!part) return; if (part.kind === 'grid') (part.items || []).forEach((it) => { const k = it && it.q ? factKeyOf(it.q) : null; if (k !== null) out.push(k); if (sk.repeatKey && it && it.q) out.push(...dlRepeatKeys(it.q)); }); if (part.content) walk(part.content); (part.contents || []).forEach(walk); (part.parts || []).forEach(walk); }; (pg.sections || []).forEach(walk); } return out; };
    const chartQs = (chart.plan && chart.plan.meta && chart.plan.meta.exampleQs) || [];
    const packNums = Array.isArray(sk.avoidKeys) ? [...sk.avoidKeys, ...planKeys(chart), ...chartQs.map(factKeyOf).filter((k) => k !== null), ...planKeys(teach)] : null;
    // (the detailed lesson maker: a chart example's turn-around is never dealt either - V22 LR-5, lesson 2 r5)
    if (packNums) packNums.push(...[...planKeys(chart), ...chartQs.map(factKeyOf)].map(plusTurn).filter(Boolean));
    // (lesson 7 D2: the chart examples' families and story frames too, on a `repeatKey` ref)
    if (packNums && sk.repeatKey) packNums.push(...chartQs.flatMap(dlRepeatKeys));
    // (`lr6`: the detailed lesson maker's printed pages hold LR-6 for + / − items and stories - lesson 2 r4)
    // (R5: the chart's own keys, the last thing a spent pool deals again - generateRun)
    const chartKeys = packNums ? [...planKeys(chart), ...chartQs.map(factKeyOf)].filter((k) => k !== null) : null;
    if (packNums) practiceSk = Object.assign({}, practiceSk, { avoidKeys: packNums, lr6: true, chartKeys }, n.edgeLast ? { edgeLast: n.edgeLast } : {});
    // One-line answers: the engine fills the page (PAGE FILL, DN-1) - one frame, no row gaps,
    // because the count is the page's own. Taller problems: 12.1's six a page, 2 x 3, each cell
    // with its working space and Check line.
    // Lessons r2-r3: a rounding cell ("27 -> ___") is short and narrow: M prints three across like
    // L, and the lesson's own 15 at every size (never 12.1's 16 ceiling passed).
    const rounding = (teach.items || []).some((it) => it.pool === 'main' && it.template === 'pv');
    // div_facts: a practice page of one-number facts holds what its stand-alone Independent page
    // does at L (16, 2 x 8 for the across facts - critic R3 N-2: 15 printed 2 x 5 of tall cells)
    const divFactsOnly = (teach.items || []).filter((it) => it.pool === 'main').every((it) => /div_facts/.test(String(it.skill || '')));
    // ... and keeps the lesson's one across look (critic R3 N-2): no column count at which a
    // division fact's line would go under its sentence (a cell markedly taller there than in one column).
    const mainIts = (teach.items || []).filter((it) => it.pool === 'main');
    const reflow = (c) => mainIts.some((it) => it.template === 'equation' && it.measured && it.measured[1] && it.measured[c]
        && Number.isFinite(it.measured[1].hMm) && Number.isFinite(it.measured[c].hMm) && it.measured[c].hMm > it.measured[1].hMm * 1.25);
    const besideCap = [4, 3, 2].find((c) => !reflow(c)) || 1;
    // The practice section and its grid shapes (sheet/lesson-pages/practice.js, the shared builder, §8c).
    const section = practiceSection({ skill: practiceSk, facts, rounding, divFactsOnly, besideCap });
    const stackShapes = practiceStackShapes(data, size);
    // Lessons r3: fifteen rounding cells fill an M page with cells three times their content (a
    // 33 % empty band); the same fifteen print at L type, which fills them - the page holds the
    // same count either way, so the pupil gets the bigger digits.
    const practiceSize = rounding ? 'L' : size;
    // `practiceBlocks` (lesson data, 1-3 blocks [{shape: [count, cols], opts?}]): the Practice page prints one section per
    // block, in order - the lesson's practice skill with the block's opts merged over its own, the block's own grid
    // shape, the step strip once at the top (sheet/lesson-pages/practice.js practiceBlockSections). Absent: as before.
    // (a lesson on a chart of 20 to 50, critic mixed r2 F2 / F3: the whole chart once, in rows of ten, then the three moves
    // as sentences - 1 more, 10 more, 10 less - which the pupil reads off it, so the page is full and no number is asked twice)
    // [rows of sentences, across]: what is left of the page under the charts holds
    const useShape = size === 'L' ? { 20: [6, 1], 30: [6, 1], 40: [4, 1], 50: [2, 1] }[_cwb] : { 20: [4, 3], 30: [4, 3], 40: [3, 4], 50: [2, 4] }[_cwb];
    const chartUse = { categoryId: 'placevalue', skillId: 'more_less_10', chartTop: _cwb, chartUse: true, chartCount: useShape ? useShape[0] * useShape[1] : 0, iCan: metaOf(sk).iCan,
        opts: { band: _cwb <= 20 ? 20 : 50, ...(useShape && useShape[0] * useShape[1] < 4 ? { step: 10 } : {}) } };
    // (at 50 the pieces are three rows and two: a block each, so the shorter one's cell is no taller than its rows)
    const gridBlocks = _cwb === 50 ? [0, 1].map((k) => ({ shape: [1, 1], skill: Object.assign({}, practiceSk, { chartPiece: k }) })) : [{ shape: [_cwb >= 40 ? 2 : 1, 1] }];
    const blocks = cwPieces ? [...gridBlocks, { shape: [useShape[0] * useShape[1], useShape[1]], skill: chartUse }]
        : practiceBlocksOf(data);
    const ownBlocks = blocks;   // (the default of practiceReq's own `blocks`)
    const practiceReq = (pages, withStrip, shape = stackShapes[stackShapes.length - 1], seed = (n.seed + 7919) >>> 0, sec = section, blocks = ownBlocks) => practiceRequest({
        common, size, practiceSize, lessonNo, section: sec, facts, pages, withStrip, shape,
        seed, strip, stripH, stripHtml,
        ...(blocks ? { blocks: practiceBlockSections(blocks, sec.skills[0]) } : {}),
    });
    const practiceTried = [];
    const practiceTexts = [];
    // `practiceSheets` (the detailed lesson maker, V22 §9.5): each Practice page its OWN sheet -
    // tab "Practice k", letters from a, its own Score - with its own skill ref and grid shape
    // [count, cols]; the step strip on the lesson skill's sheets only. Absent: the pages below.
    if (Array.isArray(n.practiceSheets) && n.practiceSheets.length) {
        let k = 0;
        for (const ps of n.practiceSheets) {
            k++;
            // (`solved`, lesson 2 E24b solve-first: the set solved before the pack - its keys and turn-arounds are in the pack's
            // avoid list, and this sheet alone is exempt from them)
            const preKeys = ps.solved ? new Set([...ps.solved.at, ps.solved.edge[0]].flatMap((x) => [x, plusTurn(x)]).filter(Boolean)) : null;
            const avoidOwn = packNums ? (preKeys ? packNums.filter((x) => !preKeys.has(x)) : packNums.slice()) : null;
            const own00 = ps.skill ? Object.assign({}, ps.skill, ps.solved ? { hardAvoid: undefined } : {}, packNums ? { avoidKeys: avoidOwn, tries: Math.max(300, Number(ps.skill.tries) || 0), lr6: true, chartKeys } : {}) : practiceSk;
            // (`solve`, lesson 2 E24b attempt 2: the page's story facts SOLVED from the facts left before it is dealt, and each
            // ZONE of the page - the places above the last row, the last row - held to its part of the set, in any order; the
            // set is chosen so every order keeps LR-6. Absent on every other description: as before.)
            const shape0 = Array.isArray(ps.shape) ? ps.shape : stackShapes[stackShapes.length - 1];
            const el0 = ps.edgeLast || n.edgeLast || { per: shape0[0], cols: shape0[1] };
            const solved = ps.solved && packNums ? Object.assign({}, ps.solved, { edge: ps.solved.edge.filter((x, i) => i === 0 || !avoidOwn.includes(x)) }) : ps.solve && packNums ? solveStoryFacts(ps.solve, packNums, Number(el0.per) - Number(el0.cols), (n.seed + 7919 * k) >>> 0) : null;
            const own0 = solved ? Object.assign({}, own00, { onlyKeysAt: solved.at, onlyKeysEdge: solved.edge, dealPin: ps.solve.dealPin }) : own00;
            // (`gridRevisit`, lesson 4 r5: the windows as the chart and the lesson sheet DRAW them, so a revisit is drawn turned)
            const planQs = (res) => { const out = []; for (const pl of res.keyPlans || [res.plan]) for (const pg of (pl && pl.pages) || []) { const walk = (part) => { if (!part) return; if (part.kind === 'grid') (part.items || []).forEach((it) => { if (it && it.q) out.push(it.q); }); if (part.content) walk(part.content); (part.contents || []).forEach(walk); (part.parts || []).forEach(walk); }; (pg.sections || []).forEach(walk); } return out; };
            const own = ps.skill && ps.skill.gridRevisit ? Object.assign({}, own0, { gridShown: [...planQs(chart), ...chartQs, ...planQs(teach)].map(gridShownOf).filter(Boolean) }) : own0;
            const shape = Array.isArray(ps.shape) ? ps.shape : stackShapes[stackShapes.length - 1];
            const sk1 = Object.assign({}, own, n.edgeLast || ps.edgeLast ? { edgeLast: ps.edgeLast || { per: shape[0], cols: shape[1] } } : {});
            const withStrip = (!ps.skill || ps.steps) && stripHtml;   // (`steps`: a sheet with its own skill ref keeps the lesson's Steps - lesson 4 r2)
            // (Lane D port: inside a queued build, a lesson's own sheets are built without the queue - buildSheet
            // queues builds one at a time, so a nested buildSheet would wait for itself)
            const res = await keyedSheet(Object.assign({}, common, {
                size: practiceSize, role: 'independent', tabId: `Practice ${k}`,
                // (the pack's own tab: every Practice sheet names the lesson's strand)
                header: Object.assign({}, common.header, Array.isArray(n.packTab) ? { tab: [...n.packTab, `Practice ${k}`] } : {}),
                // (`pageCap`, R2 - since 6bc3cbd8 layout.js packs rows of NEARLY one height by their own heights (r12c
                // nearPack): a 4 x 1 sheet laid 5 rows for its 4 items left a fifth of the page blank. The sheet's shape is its
                // page: at most its count, and the rows it keeps share the whole grid.)
                sections: [{ skills: [sk1], count: shape[0], columns: shape[1], noCap: true, pageCap: shape[0], ...(ps.equalPages ? { capFillCont: true } : {}) }],
                seed: (seeds.practice + 7919 * (k - 1)) >>> 0,
                // (`strip`: another chunk's step strip - the words sheet carries the words steps.)
                stepStrip: ps.strip && ps.strip.html ? ps.strip : withStrip ? { html: stripHtml, hMm: stripH } : undefined,
            }), buildSheetCounted);
            parts.push({ part: 'practice', role: 'independent', res, strip: /data-mq-lesson-strip/.test(res.pupilHtml), sheet: k });
            for (const it of res.items || []) practiceTexts.push(refText(it));
            if (packNums) packNums.push(...planKeys(res));
        }
    }
    // (lf-partopts: the Practice page's fit - the problems a page holds, its columns, and the fewest whole rows whose cells,
    // grown to fill the page, stay under PRACTICE_GROW_CAP - read from the standard page; `partOpts.practice.n` then prints
    // that many a page, in whole rows. Block and detailed-lesson pages keep their own shapes: no fit, the row is fixed.)
    let practiceFit = null;
    const pCap = po && po.practice && Number.isFinite(po.practice.n) ? po.practice.n : null;
    const fitOfPractice = (r) => {
        const pages = Math.max(1, Number(r.pageCount) || 1);
        const per = Math.ceil((r.items || []).length / pages);
        const f0 = r.fits && r.fits.sections && r.fits.sections[0];
        const cols = Math.max(1, Math.min(per || 1, Number(r.fits && r.fits.cols) || 1));
        const rows = Math.max(1, Math.ceil(per / cols));
        const G = f0 && Number(f0.cellH) > 0 ? rows * Number(f0.cellH) : 0;
        const minRows = f0 && Number(f0.hMin) > 0 && G ? Math.min(rows, Math.max(1, Math.ceil(G / (Number(f0.hMin) * PRACTICE_GROW_CAP)))) : rows;
        return per > 0 ? { perPage: per, cols, rows, minRows } : null;
    };
    const buildPractice = async (seed, sec) => {
        const r0 = await buildPracticeOwn(seed, sec);
        if (blocks) return r0;
        practiceFit = fitOfPractice(r0);
        const f = practiceFit;
        if (f) f.pages = practicePages;
        // (lf-partopts §8a: `partOpts.practice.n` is the TOTAL - P equal pages of k problems, k whole rows; the pages follow
        // from it. A total that is not P x k of this page prints the standard pages.)
        const sp = pCap !== null && f ? practiceSplit(pCap, f) : null;
        if (!sp || (sp.per === f.perPage && sp.pages === practicePages)) return r0;
        const withStrip = /data-mq-lesson-strip/.test(r0.pupilHtml);
        const k = sp.per;
        const capSec = facts ? (k >= f.perPage ? sec : Object.assign({}, sec, { pageCap: k, dense: { S: k, M: k, L: k } })) : Object.assign({}, sec, { pageCap: k });
        const r = await buildSheetInner(practiceReq(sp.pages, withStrip, [k, f.cols], seed, capSec));
        // (a total that would not print as asked prints the standard pages)
        return r && r.pageCount === sp.pages && (r.items || []).length === pCap ? r : r0;
    };
    const buildPracticeOwn = async (seed, sec) => {
        let res = null;
        // (`practiceBlocksNext`, lesson data: the same blocks in fewer columns, tried in order when the numbers are too wide for
        // the first ones - 4-digit to 7-digit compare lines left four half-empty Practice pages without their Steps)
        for (const bl of blocks && data && Array.isArray(data.practiceBlocksNext) ? [data.practiceBlocks, ...data.practiceBlocksNext] : []) {
            const r = await buildSheetInner(practiceReq(practicePages, true, undefined, seed, sec, practiceBlocksOf({ practiceBlocks: bl })));
            const cut = ((r.fits && r.fits.sections) || []).some((f) => f && f.clamped === true);
            practiceTried.push({ blocks: bl.map((b) => b.shape), pages: r.pageCount, clamped: cut });
            if (r.pageCount <= practicePages && !cut) { res = r; break; }
        }
        if (res) return res;
        for (const shape of facts || blocks ? [null] : stackShapes) {
            const r = await buildSheetInner(practiceReq(practicePages, true, shape || undefined, seed, sec));
            const f0 = r.fits && r.fits.sections && r.fits.sections[0];
            // (LESSON-FILL, lf-engine vocabfix item 2: the LAST shape clamped to fewer columns only - no overflow - is whole: its
            // page fills, fillClamped; a denser shape before it still gives way to the next)
            const lastShape = shape === stackShapes[stackShapes.length - 1];
            const whole = f0 ? f0.clamped !== true || (lastShape && !facts && !blocks && f0.overflow === false) : true;
            practiceTried.push({ shape, pages: r.pageCount, clamped: !whole, hMin: f0 && f0.hMin, cellH: f0 && f0.cellH, stripH: +stripH.toFixed(1) });
            if (r.pageCount <= practicePages && whole) { res = r; break; }
        }
        // The strip never pushes a page overleaf: without room for it the page prints without it.
        if (!res) res = await buildSheetInner(practiceReq(practicePages, false, undefined, seed, sec));
        return res;
    };
    if (!(Array.isArray(n.practiceSheets) && n.practiceSheets.length) && built.includes('practice')) {
        // (lead ruling 2026-11-14 fallback, taken 2026-11-20 - critic blanks r2 R2-1: the band-120 lesson's practice page prints
        // the three rows of ten as one grid, its gaps every square the packet's other windows leave free; an internal page form,
        // not the pupil's `grid` value)
        // (critic blanks r4 F2: the band-100 lesson's practice page prints rows of ten too - 1-30, 71-100 and one more - on the
        // bands its teaching windows leave fresh)
        const cw100 = (CW_SKILLS.has(`${sk.categoryId}:${sk.skillId}`) && !_cw120(sk) && (!sk.opts || !sk.opts.band || Number(sk.opts.band) === 100));
        if (cwPieces) setChartPageGrid('rows');
        if ((_cwEdge && _cw120(sk)) || cw100) {
            setChartPageGrid('rows', n.size === 'L' ? 6 : 9);   // (DN-1: at most 20 answers a page at L)
            // (the grid is dealt against the windows the packet PRINTS - the worked examples, shown, and the pupil windows on its
            // pages - not a run's probe deals that never reached the paper, which barred every free square)
            const printedKeys = new Set();
            for (const res0 of [chart, teach]) for (const pl of res0.keyPlans || [res0.plan]) for (const pg of (pl && pl.pages) || []) {
                const walk = (x) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(walk); return; } if (x.kind === 'grid') (x.items || []).forEach((it) => { const c = it && it.q ? chartOfQ(it.q) : null; if (c) printedKeys.add(cwKey(c, !!(it.anchor || it.model))); }); for (const k of ['sections', 'parts', 'content', 'contents']) if (x[k]) walk(x[k]); };
                walk(pg);
            }
            for (const q of [...((chart.plan && chart.plan.meta && chart.plan.meta.exampleQs) || []), ...((teach.plan && teach.plan.meta && teach.plan.meta.exampleQs) || [])]) { const c = chartOfQ(q); if (c) printedKeys.add(cwKey(c, true)); }
            _cwSheet.clear(); _cwSheet.set('lesson-printed', printedKeys);
        }
        let res;
        setChartPart('practice');
        try { res = await buildPractice(lessonPartSeed(n.seed, 'practice'), section); } finally { setChartPageGrid(null); setChartPart(null); }
        parts.push({ part: 'practice', role: 'independent', res, strip: /data-mq-lesson-strip/.test(res.pupilHtml) });
        for (const it of res.items || []) practiceTexts.push(refText(it));
        if (packNums) packNums.push(...planKeys(res));
    }

    // (a short chart's Mixed page: a chart to 20 or 30 has two or three tens to count, and the Warm-up counts one of them, so it
    // takes the teen numbers alone; no question of the Warm-up comes back - critic short r1 F3)
    const warmAsked = [];
    if (cwPieces) for (const pl of teach.keyPlans || [teach.plan]) walkItems(pl, (it) => { const id = it.q && !chartOfQ(it.q) && partnerKey(it.q, { skillId: it.q.requestedSkillId || it.q.skillId }); if (id) warmAsked.push(id); });
    const shortPartners = (list) => (_cwb <= 30 ? list.filter((w) => w.skillId !== 'tens_foundation_visual') : list).map((w) => Object.assign({}, w, { partnerAvoid: warmAsked }));
    // 3. Mixed practice (optional): the lesson skill with EARLIER skills only (lessons r1), each
    // skill its own section, the page filled in one frame per section.
    const buildMixed = (seed, avoid = (r) => r, avoidTexts = practiceTexts) => {
        const withSkills0 = n.mixedSkills || (data && data.mixWith ? data.mixWith.map(skillRef).map(stepped) : withinChart(cwPieces ? shortPartners(earlierSkills(sk, 2)) : earlierSkills(sk, 2)));
        const withSkills = (packNums ? withSkills0.map((w) => Object.assign({}, w, { avoidKeys: packNums.slice(), tries: Math.max(200, Number(w.tries) || 0), lr6: true })) : withSkills0).map(avoid);
        // (`mixedOpts`, lesson data: options the lesson's skill takes on its Mixed page alone - a times-table lesson's arrays stop here)
        const mixedSk = data && data.mixedOpts ? Object.assign({}, practiceSk, { opts: Object.assign({}, practiceSk.opts, data.mixedOpts) }) : practiceSk;
        // The mixed page (sheet/lesson-pages/mixed.js, the shared builder, §8c).
        const mixedOf = (partners) => buildSheetInner(mixedRequest({
            common, lookAsked: n.lookAsked, lead: mixedSk, partners, practiceTexts: avoidTexts, packNums,
            mixedLattice: n.mixedLattice, mixedLeadDrop: n.mixedLeadDrop, seed,
            stripHtml, stripH, packTab: n.packTab, lessonFit: !n.lessonData,
            // (a chart lesson at L: with the Steps strip a second row of windows missed the page by 3 to 8 mm and left a quarter of it empty)
            // (the chart to 40's windows are two rows tall: there the strip fits; the charts to 20 and 30 need its room)
            mixedStrip: (cwPieces && _cwb === 40 ? false : n.size === 'L' || (cwPieces && _cwb <= 30)) && CW_SKILLS.has(`${practiceSk.categoryId}:${practiceSk.skillId}`) ? false : n.mixedStrip,
            leadDropAlways: CW_SKILLS.has(`${practiceSk.categoryId}:${practiceSk.skillId}`),
            // (a chart of 20 or 30 holds two windows that share no square: their 8 to 10 answers are the lesson's half of the page)
            leadHalf: !(cwPieces && _cwb <= 30),
        }));
        // (`mixedOnePage`, lesson data - lf-ops sizes critic r3: a second partner that only starts a second page, most of it blank,
        // gives way: the lesson skill and its nearest partner fill one page)
        if (!(data && data.mixedOnePage && withSkills.length > 1)) return mixedOf(withSkills);
        return mixedOf(withSkills).then((r) => (r.pageCount > 1 ? mixedOf(withSkills.slice(0, 1)).then((r1) => (r1.pageCount === 1 ? r1 : r)) : r));
    };
    if (built.includes('mixed')) {
        // (LR-5: the Mixed page never repeats a Prerequisite Check item - its partners are the same earlier skills; a lesson
        // without a check avoids exactly what it did before)
        const preTexts = (((parts.find((p) => p.part === 'prereq') || {}).res || {}).items || []).map(refText).filter(Boolean);
        // (lead ruling A11, LESSON-MIXED: the Mixed page's chart windows are dealt as the skill's own windows - its default
        // tiles, not the band-120 teaching sheet's edge columns of 3 - against every window the packet printed before it)
        const edge0 = _cwEdge;
        // (the earlier pages are other pages: the Mixed page's windows are judged against them by _cwMixOk - no twin, no near
        // twin, no repeated answer set, at most one re-asked answer a window - and give nothing away only among themselves; an
        // earlier answer printed as a given is lead ruling A13's case)
        const sheet0 = new Map(_cwSheet);
        // (read off the pages the packet built - every part before this one, as the practice page's printedKeys are)
        const priorW = [];
        for (const pt of parts) for (const pl of (pt.res && (pt.res.keyPlans || [pt.res.plan])) || []) for (const pg of (pl && pl.pages) || []) {
            const walk = (x) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(walk); return; } if (x.kind === 'grid') (x.items || []).forEach((it) => { const c = it && it.q && !(it.anchor || it.model) ? chartOfQ(it.q) : null; if (c) priorW.push(c); }); for (const k of ['sections', 'parts', 'content', 'contents']) if (x[k]) walk(x[k]); };
            walk(pg);
        }
        _cwMixPrior = cwShort ? null : priorW.concat([..._cwAll(new Set())].map(cwParse).filter((w) => w && !w.shows));
        const few0 = _cwLessonFew;
        if (n.size === 'L') _cwLessonFew = 4;
        _cwMixAsked = _cwMixPrior ? new Set(_cwMixPrior.flatMap((w) => w.gaps)) : null;
        _cwSheet.clear();
        _cwEdge = false; setChartEdge(false); setChartPart('mixed');
        if (cwPieces) { const pw = []; for (const pl of teach.keyPlans || [teach.plan]) walkItems(pl, (it) => { const w = it.q && !it.anchor && !it.model && chartOfQ(it.q); if (w) pw.push(w.gaps); }); setChartPrior(pw); }
        let res;
        try { res = await buildMixed(lessonPartSeed(n.seed, 'mixed'), undefined, preTexts.length ? practiceTexts.concat(preTexts) : practiceTexts); } finally { _cwLessonFew = few0; _cwEdge = edge0; setChartEdge(edge0); setChartPart(null); setChartPrior(null); _cwMixPrior = null; _cwMixAsked = null; setChartAsked(null); _cwSheet.clear(); for (const [k, v] of sheet0) _cwSheet.set(k, v); }
        parts.push({ part: 'mixed', role: 'mixed-practice', res });
        // (lf-partopts §8a: `partOpts.mixed.n` is the total - a whole number of Mixed pages, each its own sheet that fills its page,
        // each dealt avoiding the pages before it)
        const mN = po && po.mixed && Number.isFinite(po.mixed.n) ? po.mixed.n : null;
        const per = (res.items || []).length;
        const mPages = mN && per ? Math.max(1, Math.min(2, Math.round(mN / per))) : 1;
        const seen = (preTexts.length ? practiceTexts.concat(preTexts) : practiceTexts).concat((res.items || []).map(refText));
        for (let k = 2; k <= mPages; k++) {
            const rk = await buildMixed((lessonPartSeed(n.seed, 'mixed') + 7919 * (k - 1)) >>> 0, (r) => Object.assign({}, r, { avoidTexts: seen.concat(Array.isArray(r.avoidTexts) ? r.avoidTexts : []) }), seen);
            parts.push({ part: 'mixed', role: 'mixed-practice', res: rk, sheet: k });
            seen.push(...(rk.items || []).map(refText));
        }
    }
    // A part the registry adds (lesson-pages/index.js registerLessonPart, role 'lesson'): drawn by the lesson role.
    const lessonRolePart = (x, seed, extra = {}) => buildRoleSheet(Object.assign({}, nz, {
        seed, size: (lessonPart(x) || {}).size || nz.size, role: 'lesson', header, look: 'ican',
        lessonInput: Object.assign({}, lessonInput, { part: x }, extra.lessonInput || {}),
    }, extra.sections ? { sections: extra.sections } : {}), metaOf);
    // Every other registered part (critic r1 D18): its own build hook, or the lesson role (lesson-pages/index.js).
    const partApi = { n: nz, header, lessonInput, lessonRolePart, buildRoleSheet: (req) => buildRoleSheet(Object.assign({}, nz, { header, look: 'ican' }, req), metaOf) };
    parts.push(...await buildPluggedParts(built, Object.assign({}, partApi, { seedOf: (x) => lessonPartSeed(n.seed, x) })));

    // REFRESHED parts (LR-18): each dealt again with its own seed, avoiding every OTHER part's problems (soft:
    // `avoidTexts`, the dealer relaxes it only when a skill runs out) - the other parts never change.
    const keyOfPart = (x) => (x === 'sheet' ? 'teach' : x);
    const textsOf = (res) => {
        const out = [];
        for (const pl of res.keyPlans || [res.plan]) for (const pg of (pl && pl.pages) || []) {
            const walk = (part) => { if (!part) return; if (part.kind === 'grid') (part.items || []).forEach((it) => { if (it && it.q) out.push(refText(it.q)); }); if (part.content) walk(part.content); (part.contents || []).forEach(walk); (part.parts || []).forEach(walk); };
            (pg.sections || []).forEach(walk);
        }
        for (const q of (res.plan && res.plan.meta && res.plan.meta.exampleQs) || []) out.push(refText(q));
        for (const it of res.items || []) if (res.plan && res.plan.role !== 'lesson') out.push(refText(it));
        return out.filter(Boolean);
    };
    for (const x of refreshed) {
        const key = keyOfPart(x);
        const at = parts.findIndex((p) => p.part === key);
        if (at < 0 || (x === 'practice' && Array.isArray(n.practiceSheets) && n.practiceSheets.length)) continue;
        const others = [...new Set(parts.filter((p) => p.part !== key).flatMap((p) => textsOf(p.res)))];
        const avoid = (r) => Object.assign({}, r, { avoidTexts: others.concat(Array.isArray(r.avoidTexts) ? r.avoidTexts : []) });
        let res;
        const dx = lessonPart(x);
        if (dx && !dx.core && typeof dx.build === 'function') res = await dx.build(Object.assign({}, partApi, { part: dx, seed: seeds[x], avoid }));
        else if (x === 'prereq') res = await buildPrereq(seeds.prereq, avoid);
        else if (x === 'chart' || x === 'sheet' || parts[at].role === 'lesson') {
            res = await lessonRolePart(x, seeds[x], { lessonInput: { warmSkills: warmSkills.map(avoid) }, sections: [Object.assign({}, nz.sections[0], { skills: [avoid(sk)] }), ...nz.sections.slice(1)] });
            if (x === 'chart') chart = res;
            if (x === 'sheet') teach = res;
        } else if (x === 'practice') {
            res = await buildPractice(seeds.practice, practiceSection({ skill: avoid(practiceSk), facts, rounding, divFactsOnly, besideCap }));
        } else res = await buildMixed(seeds.mixed, avoid, others);
        parts[at] = Object.assign({}, parts[at], { res }, key === 'practice' ? { strip: /data-mq-lesson-strip/.test(res.pupilHtml) } : {});
    }

    // Each part is a sheet of its own (its own header, Score and page count), and the anchor chart
    // is a sheet apart from the lesson pages: `data-ws-sheet` says so on every page, so a page is
    // only ever compared with the pages of its own sheet.
    const tagSheets = (html, first, rest) => {
        const out0 = tagSheets0(html, first, rest);
        // live-pm r2 (findings 1, 2, 4, 5): a library lesson's Practice / Mixed pages centre every cell kind (additive)
        return !n.lessonData && (first === 'lesson-mixed' || first === 'lesson-practice') && /<main class="ws-body">/.test(out0) ? out0.replace(/<main class="ws-body">/g, `<main class="ws-body">${LESSON_PM_CENTRE_CSS}${/data-ws-cell="long-multiplication"/.test(out0) ? LESSON_LONGMULT_TOP_CSS : ''}`) : out0;
    };
    const tagSheets0 = (html, first, rest) => {
        let k = 0;
        const out = String(html || '').replace(/<section class="ws-page/g, (m) => `<section data-ws-sheet="${k++ === 0 ? first : rest}" class="ws-page`);
        // F7 (lf-engine pc critic r3, live-fix 2026-11-13): a rounding Practice cell ("27 -> ___") is one short line in a
        // row the page's fill made tall - drawn at the top it left a 49 % band under it in all 15 cells (H13). The cells of
        // a rounding lesson's Practice sheet centre their line down the cell (additive: only these pages carry the rule).
        if (first === 'lesson-practice' && rounding && /pv-round1/.test(out)) return out.replace(/<main class="ws-body">/g, `<main class="ws-body">${ROUND_PRACTICE_CSS}`);
        // F5 (same round): a Mixed row of vertical facts shares the page's row height with a taller kind (the bond row
        // below), so its facts sat on a 55 % band; one-line facts and count rows centre down the cell instead (Mixed and
        // Practice sheets that draw one - PM-H13 found the same 30 % band on the add S Practice and the L count row).
        return (first === 'lesson-mixed' || first === 'lesson-practice') && /data-ws-cell="(fact|counters)"/.test(out) ? out.replace(/<main class="ws-body">/g, `<main class="ws-body">${MIXED_FACT_CSS}`) : out;
    };
    const sheetIds = (p) => (p.part === 'teach' ? ['lesson-sheet', 'lesson-sheet'] : [`lesson-${p.part}`, `lesson-${p.part}`]);
    // (LR-18: every part built, each with its own pupil and key HTML; only the printed ones go on paper, in packet order)
    const idOfPart = (p) => (p.part === 'teach' ? 'sheet' : p.part);
    const partHtml = {};
    for (const p of parts) {
        const e = partHtml[idOfPart(p)] || (partHtml[idOfPart(p)] = { pupil: [], key: [] });
        e.pupil.push(tagSheets(p.res.pupilHtml, ...sheetIds(p)));
        if (n.key) e.key.push(tagSheets(p.res.keyHtml || '', ...sheetIds(p)));
    }
    for (const e of Object.values(partHtml)) { e.pupil = e.pupil.join('\n'); e.key = e.key.join('\n'); }
    // (every part in registry order - a plugged part registered between two core parts prints between them)
    parts = orderParts(parts, idOfPart);
    const allParts = parts;
    parts = partsMode ? allParts.filter((p) => printed.includes(idOfPart(p))) : allParts;
    const pupilHtml = parts.map((p) => tagSheets(p.res.pupilHtml, ...sheetIds(p))).join('\n');
    const keyHtml = n.key ? parts.map((p) => tagSheets(p.res.keyHtml || '', ...sheetIds(p))).join('\n') : '';
    const pageCount = parts.reduce((a, p) => a + (p.res.pageCount || 0), 0);
    const keyPageCount = n.key ? parts.reduce((a, p) => a + (p.res.keyPageCount || 0), 0) : 0;
    const notes = [...new Set(sizeNote.concat(parts.flatMap((p) => p.res.notes || [])))];
    const PART_NAME = { prereq: PREREQ_CHECK_TITLE, chart: 'Anchor chart', teach: 'Lesson', practice: 'Practice', mixed: 'Mixed' };
    const line = parts.map((p) => `${PART_NAME[p.part] || (lessonPart(p.part) || {}).name || p.part}: ${p.res.pageCount} page${p.res.pageCount === 1 ? '' : 's'}`).join(' · ');
    const tagPages = (list, p) => { const ids = sheetIds(p); return (list || []).map((h, i) => tagSheets(h, i === 0 ? ids[0] : ids[1], ids[1])); };
    return {
        pupilHtml, keyHtml, pageCount, keyPageCount,
        // (lesson 7 D1: the anchor chart's sizing - {mode, zoom, fallback, ok}; ok false = a fallback zoom under 1, a
        // FAILURE the compiler refuses and the gates report; null without a chart)
        chartSizing: chartSizingOf(chart),
        pupilPages: parts.flatMap((p) => tagPages(p.res.pupilPages, p)),
        keyPages: n.key ? parts.flatMap((p) => tagPages(p.res.keyPages, p)) : [],
        keyPlans: parts.flatMap((p) => p.res.keyPlans || [p.res.plan]),
        // Each part's plans (the detailed lesson maker reads the printed items from them).
        partPlans: parts.map((p) => Object.assign({ part: p.part, plans: p.res.keyPlans || [p.res.plan] }, p.sheet !== undefined ? { sheet: p.sheet } : {})),
        fits: { cols: teach.fits.cols, rows: teach.fits.rows, pages: pageCount, note: [`${line}.`, teach.fits.note].filter(Boolean).join(' '), sections: teach.fits.sections },
        items: parts.flatMap((p) => (p.res.items || []).map((it) => Object.assign({ part: p.part }, it))),
        // The problems the pupil does (lessons r3: the print panel counted every dealt pool item,
        // "46 problems" for 13): the teaching sheet's lettered items, then each page's own.
        problemCount: parts.reduce((a, p) => a + (p.part === 'chart' ? 0
            : p.part === 'teach' ? Number((p.res.plan && p.res.plan.meta && p.res.plan.meta.items) || 0)
                : (p.res.items || []).length), 0),
        gaps: parts.flatMap((p) => p.res.gaps || []),
        anchors: teach.anchors,
        floors: teach.floors,
        // The practice step strip (a chunked detailed lesson hands chunk 2's to its words sheet).
        strip: stripHtml ? { html: stripHtml, hMm: stripH } : null,
        seed: n.seed,
        role: 'lesson',
        title: teach.title,
        notes,
        plan: teach.plan,
        lesson: {
            id: libId, skill: `${sk.categoryId}:${sk.skillId}`, tags: { ccss, ee, line: tagLine },
            // LR-17: the Prerequisite Check's questions and routes (null without one).
            prereqCheck: prereqs ? prereqs.map((p) => ({ lesson: p.lesson, title: p.title || '', why: p.why || '', checks: p.checks || '', skill: `${p.ref.categoryId}:${p.ref.skillId}` })) : null,
            prerequisites: data
                ? { skills: data.skills.map((s) => s.key), concepts: data.concepts.map((c) => c.text), vocab: data.vocab.map((v) => v.word) }
                : { skills: warmSkills.map((s) => `${s.categoryId}:${s.skillId}`), concepts: [], vocab: [] },
            steps: data ? data.steps.map((s) => s.text) : [], chant: data ? data.chant : '', format: data ? data.format : null,
            parts: parts.map((p) => ({ part: p.part, role: p.role, pages: p.res.pageCount, keyPages: p.res.keyPageCount, strip: p.strip })),
            // LR-18: the parts built (a printed part's earlier parts are built too), printed and refreshed, each part's
            // seed, and each part's own pupil / key HTML.
            partsBuilt: [...new Set(allParts.map(idOfPart))], printed: partsMode ? printed : [...new Set(allParts.map(idOfPart))], refreshed, seeds, partHtml,
            example: chart.plan && chart.plan.meta ? chart.plan.meta.example : '',
            chart: chart.plan && chart.plan.meta ? { zoom: chart.plan.meta.chartZoom, example2: chart.plan.meta.example2, example2Found: chart.plan.meta.example2Found, sizing: chart.plan.meta.chartSizing, example3: chart.plan.meta.example3, example4: chart.plan.meta.example4, exampleQs: chart.plan.meta.exampleQs || [] } : null,
            practiceTried,
            teach: teach.plan && teach.plan.meta ? { bands: teach.plan.meta.bandSizes, guided: teach.plan.meta.guided, warmQs: teach.plan.meta.warmQs || [], weDoQs: teach.plan.meta.weDoQs || [], warmInstr: teach.plan.meta.warmInstr || [], weDoInstr: teach.plan.meta.weDoInstr || '', independent: teach.plan.meta.independent, fill: teach.plan.meta.sheetFill, weDoSideOk: teach.plan.meta.weDoSideOk, freeMm: teach.plan.meta.sheetFreeMm, rowMm: teach.plan.meta.indepRowMm, cellBands: teach.plan.meta.cellBands,
                // (lf-partopts A r3, ws-partopts-unit EB-ROWFIT: the bridge's measured heights, at 1-4 across, of the problems the
                // lesson rows draw - the level-1 twins of the lesson's main pool - not the planner's figures)
                indepH: Object.fromEntries([1, 2, 3, 4].map((c) => [c, (teach.extras || []).filter((x) => x && x.lessonIndepOf && x.measured && x.measured[c] && x.measured[c].fits !== false).map((x) => x.measured[c].hMm)])) } : null,
            // lf-partopts (sheet/part-opts.js partLimits): each part's fit at this size, measured by its own planner before the
            // teacher's counts - the Parts table's ranges. null: the lesson has no such part (or it was not built).
            partFit: (() => {
                const cm = (chart.plan && chart.plan.meta && chart.plan.meta.partFit) || {};
                const tm = (teach.plan && teach.plan.meta && teach.plan.meta.partFit) || {};
                // (lf-partopts §8b-c: the lesson sheet's parts - the values each may take with the others as asked, probed by the
                // role: a value whose sheet would not fill its page is not offered)
                const of = (teach.plan && teach.plan.meta && teach.plan.meta.partOffer) || {};
                const mixedRes = (allParts.find((p) => p.part === 'mixed') || {}).res;
                return {
                    prereq: prereqsAll ? { total: prereqsAll.length } : null,
                    chart: cm.chart ? { designed: cm.chart, min: cm.chartMin || cm.chart } : null,
                    vocab: of.vocab ? { words: of.vocab.dflt, values: of.vocab.values, canOff: of.vocab.canOff } : null,
                    remember: { has: !!tm.remember, canOff: !!(of.remember && of.remember.canOff) },
                    wedo: of.wedo ? { fit: of.wedo.dflt, values: of.wedo.values, canOff: of.wedo.canOff } : null,
                    rows: of.rows ? Object.assign({ fit: of.rows.dflt, perRow: of.rows.perRow || 1, values: of.rows.values, canOff: of.rows.canOff }, of.rows.none ? { noRoom: of.rows.noRoom !== false } : {}) : null,
                    practice: practiceFit,
                    mixed: mixedRes ? Object.assign({ count: (mixedRes.items || []).length, pages: Number(mixedRes.pageCount) || 1 }, Number(mixedRes.pageCount) > 1 ? { lastFill: planLastFill(mixedRes) } : {}) : null,
                    // (critic A r2 N3: the pages the lesson sheet prints on and its last page's used share - the screen's caption)
                    sheet: teach.plan && teach.plan.meta && Array.isArray(teach.plan.meta.sheetFill) && teach.plan.meta.sheetFill.length ? { pages: teach.plan.meta.sheetFill.length, lastFill: teach.plan.meta.sheetFill[teach.plan.meta.sheetFill.length - 1] } : null,
                };
            })(),
            size,
        },
    };
}

/* ================================================================== the detailed lesson */

/**
 * THE DETAILED LESSON MAKER (Atomisation Lesson Planner V22, Appendix I;
 * design/lesson-planner/DETAILED_MAKER.md): the whole teacher + pupil pack of one lesson of
 * js/modules/lessons/detailed/, in V22 pack order -
 *
 *   T1 · T2 (+ continuation) · T2b · T3 · T4 · T5 · P0 · P1 · P2 · P3 · P4 x n (+ Mixed) · P5 · P6 (2-up)
 *   · the keys of every pupil page in packet order (anchor chart included) · T6 routing
 *
 * The pupil pages REUSE the site's roles (Owner default Q1): P0 `pre-skill-check`, P2 + P3 + P4 + Mixed
 * the standard lesson packet (`buildLesson`, fed the description's chart data as `lessonData`), P1 an
 * `independent` Daily-look page of two five-item bands. P5 and P6 and the teacher pages are drawn by
 * sheet/roles/detailed-lesson.js. ONE seed drives every page; every item is dealt by
 * generateQuestionFor through the skill refs, with the pack's avoid set (LR-5: a number dealt on one
 * page is never dealt again) and the last-row rule (★★★ edge cases).
 *
 * req = {role: 'detailed-lesson', lessonId, seed, paper: 'A4'|'Letter', year?}
 * -> {pages: [{id, kind: 'teacher'|'pupil'|'key', html}], html (one document), pool, notes, title, seed, items}
 */
const DL_FADE0 = { P0: '★★', P1: '★★', P5: '★', P6: '★★★' };
/** Every cell a plan prints, with its page, grid and row: [{page, grid, row, q}] (plan order). */
function planCells(plan) {
    const out = [];
    const plans = plan && plan.sheets && plan.sheets.length ? plan.sheets : (plan ? [plan] : []);
    let pageNo = 0;
    for (const p of plans) for (const pg of (p.pages && p.pages.length ? p.pages : [{ sections: p.sections || [] }])) {
        pageNo++;
        let gridNo = 0;
        const walk = (part) => {
            if (!part) return;
            if (part.kind === 'grid') {
                const cols = part.cols || 2;
                (part.items || []).forEach((it, i) => { if (it && it.q) out.push({ page: pageNo, grid: gridNo, row: Math.floor(i / cols), q: it.q }); });
                gridNo++;
                return;
            }
            if (part.content) walk(part.content);
            (part.contents || []).forEach(walk);
            (part.parts || []).forEach(walk);
        };
        (pg.sections || []).forEach(walk);
    }
    return out;
}
/** An item's representation for the pool (LR-5): its skill id. */
// (an arrays-turn item adds its task, lesson 3a: an array and its turn, a known fact, facts only are three
// forms of one skill - three Practice sheets' cells are compared each among their own, PG-11)
const dlRep = (q) => String((q && q.skillId) || '') + (q && q.cell && q.cell.template === 'arrays-turn' && q.cell.payload && q.cell.payload.type ? `:${q.cell.payload.type}` : '');
const dlTag = (html, id, kind) => String(html).replace(/<section (data-ws-sheet="[^"]*" )?class="ws-page/, (m, sh) => `<section data-dl-page="${id}" data-dl-kind="${kind}" ${sh || ''}class="ws-page`);
// (a tap / shade item - lesson 4's windows: its printed answer, the shaded numbers, never its option ids)
// (`dealAnswer`, lesson 6: an item whose answer is one of two words - a ring - names what tells it apart, so two
// ring items of one page are not "the same answer"; absent on every other item)
const dlAns = (q) => (q && typeof q.dealAnswer === 'string' ? q.dealAnswer : q && q.answerType === 'multi-select-check' && q.printAnswer ? String(q.printAnswer) : q && typeof q.ans === 'object' ? (Array.isArray(q.ans) ? q.ans.join(', ') : JSON.stringify(q.ans)) : String(q && q.ans !== undefined ? q.ans : ''));
/** A `want`: a case test of roles/lesson.js (bigFirst, pvZeroTens, ...); '' or unknown = any item. */
// (a list of names: every test must pass - lesson 2 r4, the exit slip's situation AND its case)
const dlWant = (want) => (Array.isArray(want) ? (want.every((w) => LESSON_CASE_TESTS[w]) && want.length ? (it) => want.every((w) => LESSON_CASE_TESTS[w](it)) : null) : (want && LESSON_CASE_TESTS[want]) || null);

/** One question of `ref` that passes `want`, never a fact key in `used`; seeded, so reproducible. */
function dealOne(ref, seed, used, want, avoidAns = null, near = null, names = null, lessonKeys = null) {
    // (`fresh` - lesson 2 r5, critic r3 D3: first an item that is not a lesson page's item turned round (`lessonKeys`:
    // the chart, lesson sheet, Practice and word-problem facts), then any - V22: a turn-around when the pool is spent)
    if (ref.fresh && lessonKeys) { try { return dealOne1(ref, seed, used, want, avoidAns, near, names, lessonKeys); } catch (e) { /* the pool is spent */ } }
    if (ref.pageGroup && !ref.gridFresh) { try { return dealOne1(Object.assign({}, ref, { gridFresh: true }), seed, used, want, avoidAns, near, names, null); } catch (e) { /* none left: the same shape only */ } }
    // (a fresh window of a page group - the exit slip, lesson 4 r4 - first shares NO box with the slip's other windows; else
    // at most half of them, the lead ruling for any two windows of one page)
    if (ref.pageGroup && ref.gridFresh) { try { return dealOne1(Object.assign({}, ref, { gridDisjoint: true }), seed, used, want, avoidAns, near, names, null); } catch (e) { /* none disjoint: at most half */ } }
    return dealOne1(ref, seed, used, want, avoidAns, near, names, null);
}
const DL_GROUPS = new WeakMap();
const DL_SPREAD = new WeakMap();
function dealOne1(ref, seed, used, want, avoidAns, near, names, fresh) {
    const ok = dlWant(want);
    // (why each candidate was turned away: named in the error when none is left)
    const why = { want: 0, used: 0, fresh: 0, ans: 0, hard: 0, near: 0, names: 0 };
    // (`dealTries`, lesson 2 r5: a rare case - a put-together story, big part first, a whole of 14 or more - is about
    // one try in a hundred; the first 600 seeds are the same as before, so a ref without it deals as before)
    const T = Math.max(600, Math.min(6000, Number(ref.dealTries) || 0));
    for (let k = 0; k < T; k++) {
        let q = null;
        // (`itemSpread`, lesson 2 r5: a story's name and noun follow the item index, so it runs through all of them, not six)
        // (`pageFresh`, lesson 2 R1: a page constant - the story schema of a set within 20, word-work.js since 944afb79 - is
        // drawn once a page; an `itemSpread` ref never re-opens its page (item 0 only), so every try told the first try's
        // schema and a put-together want never met. Each try opens its own page: the schema is drawn from that try's seed.)
        if (ref.pageFresh && k > 0) resetPageDeals();
        try { q = generateQuestionFor(Object.assign({ category: ref.categoryId, skill: ref.skillId, opts: ref.opts, seed: (seed + 7919 * k) >>> 0, itemIndex: ref.itemSpread ? k : k % 6 }, ref.range ? { range: ref.range } : {})); } catch (e) { q = null; }
        if (!q) continue;
        if (ref.cellPayload && q.cell && q.cell.payload) q = Object.assign({}, q, { cell: Object.assign({}, q.cell, { payload: Object.assign({}, q.cell.payload, ref.cellPayload) }) });
        if (ref.instructionKey && q) q = Object.assign({}, q, { instructionKey: ref.instructionKey });
        if (ref.shortQuestion) q = shortStoryQ(q);
        const key = factKeyOf(q), v = itemNumberOf(q);
        if (key === null || (ok && !ok({ q }))) { why.want++; continue; }
        if (used.has(key)) { why.used++; continue; }
        if (ref.spreadMax && typeof q.spreadKey === 'string' && [...used].filter((x) => String(x).startsWith(`${q.spreadKey}:`)).length >= Number(ref.spreadMax)) { why.used++; continue; }
        // (`spreadPage`, lesson 6 r3: the refs of one page - the exit slip - hold one spread key each)
        const spg = ref.spreadPage && typeof q.spreadKey === 'string' ? (DL_SPREAD.get(used) || DL_SPREAD.set(used, new Map()).get(used)) : null;
        if (spg && (spg.get(ref.spreadPage) || []).includes(q.spreadKey)) { why.near++; continue; }
        // (a function table's rule and pairs across the pack - lesson 5 r3: `ftRuleMax` 1 keeps a rule off every other table)
        if (ftParts(key) && ftClash(key, used, ref.ftRuleMax || 2)) { why.used++; continue; }
        // (a + fact turned round is the same fact across the pack - E24's unordered identity)
        if (plusTurn(key) && used.has(plusTurn(key))) { why.used++; continue; }
        if (fresh && plusTurn(key) && fresh.has(plusTurn(key))) { why.fresh++; continue; }
        // (an array's turned pair is the same two pictures: not dealt again unless the ref allows it - the Check
        // Question on the board may turn a Guided array, lesson 3a `turnedOk`)
        if (!ref.turnedOk && turnedKeyOf(q) !== null && used.has(turnedKeyOf(q))) continue;
        // (a x fact's unordered pair, any glyph: the Prerequisite Check's 2 × 8 is the array 8 x 2 - lesson 3a r2, D6)
        if (!ref.turnedOk && mulUsed(key, used)) continue;
        // (`gridFresh`, an exit window's first try: no window of ANY shape it mostly repeats - it is not inside a Practice one)
        // (a fresh window is fresh against every task's window too: the Prerequisite Check's fill windows - critic r1 D3)
        if (gridNear(key, used, !ref.gridFresh, !!ref.gridFresh)) { why.used++; continue; }
        // (lead ruling r4: fresh means no window of any page, any task, holds more than half its boxes - turned boxes counted)
        if (ref.gridFresh && gridOverHalf(key, used, true)) { why.used++; continue; }
        // (`pageGroup`, lesson 4: the refs of one page - the exit slip - keep its windows apart, any shape)
        const grp = ref.pageGroup ? (DL_GROUPS.get(used) || DL_GROUPS.set(used, new Map()).get(used)) : null;
        if (grp && (gridNear(key, grp.get(ref.pageGroup) || []) || (ref.gridDisjoint ? gridShares : gridOverHalf)(key, grp.get(ref.pageGroup) || []))) { why.near++; continue; }
        // (and no two windows of one grid row with the same rows or columns, either way round - the window form of LR-6's × rule)
        const spans = (k) => (String(k).match(/^grid(\d+-\d+)x(\d+-\d+)/) || []).slice(1);
        // (one grid row of the slip is two windows: `pageCols`, default 2)
        const gl = grp ? grp.get(ref.pageGroup) || [] : [], pc = Number(ref.pageCols) || 2, rowMates = gl.slice(gl.length - (gl.length % pc));
        if (grp && spans(key).some((sp) => rowMates.some((u) => spans(u).includes(sp)))) { why.near++; continue; }
        if (avoidAns && avoidAns.has(dlAns(q))) { why.ans++; continue; }
        if (!refHardOk(ref, q)) { why.hard++; continue; }
        // (lesson 7 D2: a `repeatKey` ref - its family and story frame once in the pack)
        const rks = ref.repeatKey ? dlRepeatKeys(q) : [];
        if (rks.some((x) => used.has(x))) { why.used++; continue; }
        // (`near`: the page's one-number items by skill - LR-6 no near twins, critic r3 N1)
        const nv = near ? nearKeyOf(q) : null;
        if (nv !== null && [-2, -1, 1, 2].some((dv) => near.has(`${ref.skillId}:${nv + dv}`))) { why.near++; continue; }
        // (`near` is the page's LR-6 set: + / − items and stories too - lesson 2 r4, critic r2 D2;
        // `names`: story names already used by the pack's other dealt stories - critic r2 n6)
        if (near && !lr6Ok(q, ref.skillId, near)) { why.near++; continue; }
        const nms = names ? lr6Of(q).names : [];
        if (nms.some((x) => names.has(x))) { why.names++; continue; }
        if (nv !== null) near.add(`${ref.skillId}:${nv}`);
        if (near) lr6Record(q, ref.skillId, near);
        for (const x of nms) names.add(x);
        for (const x of rks) used.add(x);
        used.add(key);
        if (spg) spg.set(ref.spreadPage, (spg.get(ref.spreadPage) || []).concat([q.spreadKey]));
        if (grp) grp.set(ref.pageGroup, (grp.get(ref.pageGroup) || []).concat([key]));
        return { q, v, key };
    }
    throw new Error(`detailed lesson: no ${ref.skillId} item for "${want || 'any'}" (turned away: ${Object.entries(why).filter((e) => e[1]).map((e) => e.join(' ')).join(', ')})${ref.gridFresh ? ' windows: ' + [...used].filter((u) => /^grid/.test(u)).join(' ') : ''}`);
}

/**
 * The placeholder values of ONE dealt item, from the kit's own readers (compose.js): its number,
 * answer, operands and sign, the filled oral frame, the number's name; then the description's own
 * `vars(q, base)` hook adds the lesson's names (place-value parts, story roles ...). No family
 * code lives here.
 */
function dlItemVars(q, d) {
    if (!q) return null;
    const n = itemNumberOf(q);
    const ops = composeOperandsOf(q);
    const base = {
        n: n === null ? '' : n, ans: dlAns(q), text: refText(q), a: ops[0], b: ops[1], op: composeGlyphOf(composeOpOf(q)),
        say: composeOralFrameOf({ q }, { fill: true }) || '', words: n !== null && n >= 0 && n <= 1000 ? numberWords(n) : '',
        Words: n !== null && n >= 0 && n <= 1000 ? numberWords(n).replace(/^./, (c) => c.toUpperCase()) : '',
    };
    // `wrong`: the item's own wrong answers, from its provider, by misconception id without dashes
    // ({x.wrong.MV9} = 83039 for 839): a script or mistake row quotes an error form of a DEALT item,
    // never a typed one (critic r3 S3: "300407 for three hundred seven" was typed and wrong).
    base.wrong = dlWrongs(q);
    let extra = {};
    try { extra = typeof d.vars === 'function' ? d.vars(q, base) || {} : {}; } catch (e) { extra = {}; }
    return Object.assign(base, extra);
}

/** {misconceptionId (dashes removed): display} of one item, from its provider (wrongAnswers, else wrongAnswer rotated). */
function dlWrongs(q) {
    const out = {};
    let p = null;
    try { p = getProvider(q.categoryId || '', q.skillId || ''); } catch (e) { p = null; }
    if (!p) return out;
    const right = dlAns(q);
    const put = (w) => { if (!w || w.display === undefined || !w.misconception || w.correct) return; const k = String(w.misconception).replace(/[^A-Za-z0-9]/g, ''); if (!(k in out) && String(w.display) !== right) out[k] = String(w.display); };
    let all = null;
    try { all = typeof p.wrongAnswers === 'function' ? p.wrongAnswers(q) : null; } catch (e) { all = null; }
    if (Array.isArray(all)) all.forEach(put);
    for (let s = 0; typeof p.wrongAnswer === 'function' && s < 24; s++) { let w = null; try { w = p.wrongAnswer(Object.assign({}, q, { seed: s })); } catch (e) { w = null; } put(w); }
    return out;
}

/**
 * The Check Question's options (V22 Appendix I): the main skill provider's wrong answers. The
 * provider names each by its misconception; the description's mistakes claim an option letter by
 * that name (`option`, `misconception`). Distinct wrong answers are collected by asking the
 * provider on copies of the item that differ only in their seed (its rotation start).
 */
function dlCheckQuestion(q, d) {
    let right = dlAns(q);
    const wrongs = [];
    let p = null;
    try { p = getProvider(q.categoryId || '', q.skillId || ''); } catch (e) { p = null; }
    // A provider that lists EVERY misconception (`wrongAnswers`, with the right answer written the
    // same way as `correct: true`) gives the options directly; else the one `wrongAnswer`, rotated.
    let all = null;
    try { all = p && typeof p.wrongAnswers === 'function' ? p.wrongAnswers(q) : null; } catch (e) { all = null; }
    if (Array.isArray(all) && all.length) {
        const r = all.find((w) => w.correct);
        if (r) right = String(r.display);
        for (const w of all) if (!w.correct && w.display !== undefined && !wrongs.some((x) => x.display === String(w.display))) wrongs.push({ display: String(w.display), misconception: w.misconception || '' });
    }
    const fromAll = wrongs.length > 0;
    for (let s = 0; p && !fromAll && typeof p.wrongAnswer === 'function' && s < 40 && wrongs.length < 6; s++) {
        let w = null;
        try { w = p.wrongAnswer(Object.assign({}, q, { seed: s })); } catch (e) { w = null; }
        if (!w || w.display === undefined) continue;
        const disp = String(w.display);
        if (disp === right || wrongs.some((x) => x.display === disp)) continue;
        wrongs.push({ display: disp, misconception: w.misconception || '' });
    }
    const cq = d.checkQuestion || {};
    const correct = cq.correct || 'D';
    const letters = ['A', 'B', 'C', 'D'];
    const out = {}, why = [];
    const claimed = (d.mistakes || []).filter((m) => m.option && m.misconception);
    for (const m of claimed) {
        const w = wrongs.find((x) => x.misconception === m.misconception && !Object.values(out).includes(x.display));
        if (w && m.option !== correct) { out[m.option] = w.display; why.push(`${m.option}: ${m.name}`); }
    }
    out[correct] = right;
    for (const L of letters) if (!out[L]) { const w = wrongs.find((x) => !Object.values(out).includes(x.display)); if (w) out[L] = w.display; }
    for (const L of letters) if (!out[L]) out[L] = '—';
    // (`checkQuestion.show(value, q)`, lesson 3a: each option written as the fact a pupil reads, not a bare value)
    if (typeof cq.show === 'function') { for (const L of letters) if (out[L] !== '—') out[L] = cq.show(out[L], q); right = cq.show(right, q); }
    return Object.assign({ right: `${correct} ${right}`, why: why.join(' · ') || 'each wrong option is a mistake from T2.' }, out);
}

/**
 * Measure teacher blocks (mm) at the teacher body width, in an off-screen frame that loads EXACTLY
 * the printed document's stylesheets (sheetDocument): the app page's own CSS (tables, lists) would
 * measure them taller than they print.
 */
async function measureTeacherBlocks(bandsList) {
    if (typeof document === 'undefined' || !document.body) return bandsList.map((bands) => bands.map((b) => b.blocks.map(() => 20)));
    const css = `<style data-dl-css>${TEACHER_CSS}${RCDWS_CSS}${DETAILED_PUPIL_CSS}</style>`;
    const shell = '<section class="ws-page ws-L ws-ican dl-page dl-teacher" style="height:auto;overflow:visible"><main class="ws-body dl-body" style="flex:none"></main></section>';
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:absolute;left:-12000px;top:0;width:900px;height:1200px;visibility:hidden;border:0;';
    document.body.appendChild(frame);
    try {
        await new Promise((res) => { frame.onload = res; frame.srcdoc = sheetDocument(css + shell, 'measure'); setTimeout(res, 8000); });
        const fd = frame.contentDocument;
        try { if (fd.fonts) await Promise.race([fd.fonts.ready, new Promise((r) => setTimeout(r, 3000))]); } catch (e) { /* measure anyway */ }
        const body = fd.querySelector('main');
        const mm = (el) => (el ? el.getBoundingClientRect().height : 0) / PX_PER_MM;
        body.innerHTML = tBand('Lesson flow:', '');
        const over = mm(body.firstElementChild);
        return bandsList.map((bands) => bands.map((b) => b.blocks.map((html) => {
            if (!html) return 0;
            body.innerHTML = measureShell(html);
            // (every element of the block, first top to last bottom: a block may be a table AND its foot line)
            const bi = body.firstElementChild.firstElementChild;
            const kids = bi ? [...bi.children] : [];
            if (!kids.length) return mm(body.firstElementChild);
            const top = Math.min(...kids.map((k) => k.getBoundingClientRect().top)), bot = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
            return (bot - top) / PX_PER_MM;
        })).map((hs) => Object.assign(hs, { over })));
    } finally { frame.remove(); }
}

/**
 * R4 (lf-engine P1b): at some seeds a late item's case - lesson 6's exit "tenTimesMid", lesson 4's "chartOddOdd" - finds every
 * item of its kind spent by the pages dealt before it, and the pack did not build (a teacher who reprints with another seed got
 * an error). The pack is then built again with that item RESERVED (dealt before any page, its rules all held - see `reserve`),
 * one late item more each time, until it builds. A seed that built before builds exactly as it did (no retry is taken).
 */
async function buildDetailedLesson(req = {}) {
    const late = new Set();
    for (;;) {
        try { return await buildDetailedLesson1(req, late); } catch (e) {
            if (!e || !e.dlLate || late.has(e.dlLate) || late.size >= 6) throw e;
            late.add(e.dlLate);
        }
    }
}

async function buildDetailedLesson1(req = {}, late = new Set()) {
    // (`description`: a description object built elsewhere - a unit's compiled description, lessons/units/*.js DETAILED - in
    // place of the registry's; the proof of lesson 7 D2 builds the compiled lesson 7 this way)
    const d = req.description && typeof req.description === 'object' ? req.description : detailedLessonFor(req.lessonId);
    if (!d) throw new Error(`buildSheet: no detailed lesson "${req.lessonId}"`);
    const errs = validateDescription(d);
    if (errs.length) throw new Error(`detailed lesson ${d.id}: ${errs.join('; ')}`);
    const seed = Number.isFinite(Number(req.seed)) && req.seed !== null && req.seed !== '' ? (Number(req.seed) >>> 0) : 4242;
    const paper = /letter/i.test(String(req.paper || '')) ? 'Letter' : 'A4';
    const notes = [];

    // ---------------------------------------------------------------- tags
    // The LESSON's tags (the description), each validated against standards.js: a CCSS code must be
    // a SKILL_STANDARDS tag (either form, 2.NBT.A.3 / 2.NBT.3) of one of the lesson's skills, an EE
    // one of their EEs. A tag that fails is dropped and named in the notes.
    const st0 = await loadStandards();
    MDOC = await measureDocument();   // the measuring frame, re-synced (measureDocument)
    const lessonSkills = [d.skill, ...(d.mixed ? d.mixed.skills : []), ...((d.practiceSheets || []).map((x) => x.skill).filter(Boolean))];
    const recs = { ccss: [], ee: [] };
    for (const sk of lessonSkills) { try { const st = st0 ? st0.standardsFor(sk.categoryId, sk.skillId) : null; if (st) { recs.ccss.push(...(st.ccss || [])); recs.ee.push(...(st.ee || [])); } } catch (e) { /* none */ } }
    const ccssOf = (c) => { const r = recs.ccss.find((x) => x.code === c || x.short === c); return r ? (r.code || r.short) : null; };
    const tags = { ccss: d.ccss.map(ccssOf).filter(Boolean), ee: d.ee.filter((c) => recs.ee.some((r) => r.code === c)) };
    for (const c of d.ccss) if (!ccssOf(c)) notes.push(`Tag check: ${c} is not a SKILL_STANDARDS tag of the lesson's skills: dropped.`);
    for (const c of d.ee) if (!tags.ee.includes(c)) notes.push(`Tag check: ${c} is not an EE of the lesson's skills: dropped.`);
    // V22 §8.7: the full code on every page (owner Q5, 2026-10-16).
    // (the pack is named by its lesson id, not one of its skills - critic N2)
    const tagLine = lessonTagLine({ skillId: d.id, grade: d.grade, ccss: tags.ccss, ee: tags.ee });
    const year = req.year || new Date().getFullYear();
    const tab = (id) => [`Level ${d.level}`, d.strand, id];
    const header = (id, extra = {}) => Object.assign({ title: d.title, footerLeft: tagLine, tab: tab(id), year }, extra);
    const used = new Set();
    // `boardOnly` (critic r3 S1): numbers the lesson shows on the board only - every ref of the pack
    // carries them as a HARD bound (refHardOk), so no pupil page or key ever deals one.
    const boardOnly = Array.isArray(d.boardOnly) ? d.boardOnly.map(Number).filter(Number.isFinite) : [];
    let hardAvoid = null;   // (lesson 2 solve-first: Practice 1's solved facts, a hard bound on every other ref - set below)
    const bo = (r) => { const r1 = r && boardOnly.length ? Object.assign({}, r, { boardOnly }) : r; return r1 && hardAvoid ? Object.assign({}, r1, { hardAvoid }) : r1; };
    const withAvoid = (r) => Object.assign({}, bo(r), { avoidKeys: [...used], tries: 300 });
    // (lesson 7 D2: a description with `repeatKey` records each dealt item's family and story frame too)
    const recordPlan = (plan) => { for (const c of planCells(plan)) { const k = factKeyOf(c.q); if (k !== null) used.add(k); if (d.repeatKey) for (const x of dlRepeatKeys(c.q)) used.add(x); } };
    const partPlan = (part) => ((lesson && lesson.partPlans) || []).filter((x) => x.part === part).flatMap((x) => x.plans);
    const record = (res) => { for (const pp of res.partPlans || []) for (const pl of pp.plans) recordPlan(pl); if (res.plan) recordPlan(res.plan); };
    const shape = (d.lessonData && d.lessonData.practiceShape) || [6, 2];
    // (`reserve`, lesson 2 R1: the pack's late items with hard cases - the word problem, the Check Question, an exit item -
    // can find every fact of a small pool (lesson 2: 15 crossing-ten + facts) spent by the pages dealt before them, the
    // Prerequisite Check last of all. A `reserve: true` item is dealt FIRST, before any page, with the seed and the story
    // names it has in turn; its fact and turn-around go into `used`, so no page deals it, and it prints in its own place.
    // Absent on every other lesson: dealt in turn, as before.)
    // (`solve` FIRST, lesson 2 E24b at every seed - lead's order 2026-11-08: Practice 1's stories are SOLVED before the reserved
    // items and the chart, from the whole pool, and their facts (and turn-arounds) go into `used`, so every later deal avoids them;
    // Practice 1 is exempt from its own set (buildLesson, `solved`). Attempt 2 solved them from the facts LEFT after the chart,
    // Guided, the slip and the Check Question: at seeds 1-3 no valid page was left. Absent on every other description: as before.)
    const ps1 = (d.practiceSheets || [])[0];
    const el1 = ps1 && ps1.solve ? (ps1.edgeLast || { per: (ps1.shape || shape)[0], cols: (ps1.shape || shape)[1] }) : null;
    // (owner ruling 2026-11-08: Practice 1's set is taken from a WHOLE-PACK solution - lessons/pack-solve.js: every place that
    // draws from the pool, LR-5 and LR-6 - so the facts left keep a valid chart, Guided, word problem, slip and Check Question;
    // solveStoryFacts alone when the pack has no solution)
    const solved1 = el1 ? (solvePracticeFromPack(d, ps1.solve, [...used], (seed + 7919) >>> 0) || solveStoryFacts(ps1.solve, [...used], Number(el1.per) - Number(el1.cols), (seed + 7919) >>> 0)) : null;
    if (solved1) for (const k of [...solved1.at, solved1.edge[0]]) { used.add(k); if (plusTurn(k)) used.add(plusTurn(k)); }
    if (solved1) hardAvoid = [...solved1.at, solved1.edge[0]];
    const reserved = new Map(), resNames = new Set();
    const reserve = (k, ref, s1, want) => { const x = dealOne(bo(ref), s1, used, want, null, null, resNames, null); if (plusTurn(x.key)) used.add(plusTurn(x.key)); reserved.set(k, x); };
    // (`late`: the items a failed build named - buildDetailedLesson - reserved as if the description said so)
    if (d.wordProblem && (d.wordProblem.reserve || late.has('wp'))) reserve('wp', d.wordProblem.ref, (seed + 307) >>> 0, d.wordProblem.want);
    if (d.checkQuestion && (d.checkQuestion.reserve || late.has('cq'))) reserve('cq', d.checkQuestion.ref || d.skill, (seed + 601) >>> 0, d.checkQuestion.want || '');
    for (const [i, e] of (d.exit || []).entries()) if (e && (e.reserve || late.has(`exit${i}`))) reserve(`exit${i}`, e.ref, (seed + 401 + 97 * i) >>> 0, e.want);

    // ---------------------------------------------------------------- Chunked Flow (V22): chunks 2..n
    // A description with `chunks` teaches its routine in paired I Do / We Do cycles. Chunk 1 is the
    // description's own skill and chart data (the packet below); every further chunk is its own
    // anchor chart and lesson sheet (no practice of its own), built first so its step strip can head
    // the Practice sheet that names it (`practiceSheets[k].chunk`).
    const chunks = Array.isArray(d.chunks) && d.chunks.length > 1 ? d.chunks : null;
    const chunkRes = [];
    for (const [ci, ch] of (chunks ? chunks.slice(1) : []).entries()) {
        const r = await buildSheet({
            role: 'lesson', sections: [{ skills: [withAvoid(Object.assign({ edgeTest: d.edgeTest }, ch.skill))] }], lessonData: ch.lessonData, size: 'L', paper, seed: (seed + 53 * (ci + 1)) >>> 0, key: true,
            practicePages: 0, mixed: false, header: { title: d.title, year }, tagLine, packTab: [`Level ${d.level}`, d.strand], lesson: `1${ch.id}`,
        });
        record(r);
        // (lesson 7 D2: a chunk chart's examples - step panels, not plan cells - hold their family and frame too)
        if (d.repeatKey) for (const q of ((r.lesson && r.lesson.chart && r.lesson.chart.exampleQs) || []).filter(Boolean)) for (const x of dlRepeatKeys(q)) used.add(x);
        chunkRes.push({ ch, r });
    }
    const chunkStrip = (id) => { const c = chunkRes.find((x) => x.ch.id === id); return c && c.r.strip ? c.r.strip : null; };

    // ---------------------------------------------------------------- P2 · P3 · P4 · Mixed
    // The standard lesson packet, fed the description's chart data (prereqs.js untouched).
    const lesson = await buildSheet({
        role: 'lesson', sections: [{ skills: [withAvoid(Object.assign({ edgeTest: d.edgeTest }, d.skill))] }], lessonData: d.lessonData, size: 'L', paper, seed, key: true,
        practicePages: d.practicePages || 1, practiceSheets: d.practiceSheets ? d.practiceSheets.map((ps, i) => Object.assign({}, ps, ps.skill ? { skill: bo(ps.skill) } : {}, ps.chunk ? { strip: chunkStrip(ps.chunk) } : {}, i === 0 && solved1 ? { solved: solved1 } : {})) : null,
        mixed: !!d.mixed, mixedSkills: d.mixed ? d.mixed.skills.map(bo) : null, mixedLattice: d.mixed && d.mixed.lattice, mixedLeadDrop: !!(d.mixed && d.mixed.leadDrop), mixedStrip: d.mixed && d.mixed.strip === false ? false : undefined,
        ...(chunks ? { lesson: `1${chunks[0].id}` } : {}),
        header: { title: d.title, year }, tagLine, packTab: [`Level ${d.level}`, d.strand], edgeLast: req.edgeLast || { per: shape[0], cols: shape[1] },
    });
    record(lesson);
    // (the chart's board examples too - lesson 2's add-to story is written on the board, not printed - so no
    // later page deals one: LR-5, E24 "chart examples never return")
    // (and their turn-arounds: a chart example never returns turned round either - V22 LR-5, lesson 2 critic r3 D1)
    for (const q of ((lesson.lesson && lesson.lesson.chart && lesson.lesson.chart.exampleQs) || []).filter(Boolean)) { const k = factKeyOf(q); if (k !== null) { used.add(k); if (plusTurn(k)) used.add(plusTurn(k)); } if (d.repeatKey) for (const x of dlRepeatKeys(q)) used.add(x); }

    // ---------------------------------------------------------------- P0 Prerequisite Check
    const p0 = await buildSheet({
        role: 'pre-skill-check', sections: [{ skills: d.prerequisites.map((p) => Object.assign(withAvoid(p.ref), { lr6: true })) }], perQuestion: d.prerequisites.map((p) => p.items || 2),
        size: 'L', paper, seed: (seed + 101) >>> 0, key: true, header: header('Prerequisite'),
    });
    record(p0);
    // (the chart's examples are step panels, not plan cells: no later dealt item repeats one - V22 LR-5, lesson
    // 3a; arrays only, the one kind whose few facts the pack can run out of - every other pack deals as before)
    for (const q of ((lesson.lesson && lesson.lesson.chart && lesson.lesson.chart.exampleQs) || []).filter(Boolean)) { const k = turnedKeyOf(q) !== null ? factKeyOf(q) : null; if (k !== null) used.add(k); }

    // ---------------------------------------------------------------- P1 Number sense (Daily look)
    const frameP = (id, score) => ({
        header: { name: true, date: true, score, tab: tab(id), title: d.title },
        footer: { left: tagLine, right: `Form A · seed ${seed}`, year }, seed, form: 'A',
    });
    const nsAns = new Set(), nsNear = new Set();
    const nsBands = ['A', 'B'].map((k, bi) => {
        const ns = d.numberSense[k];
        // `items` (V22 §9.2, critic D11): five bank TYPES, one a row, the same order in A and B, each
        // row its item's own library instruction; else one ref five times (`ref`, `wants`).
        const refs = Array.isArray(ns.items) ? ns.items : Array.from({ length: 5 }, () => ns.ref);
        // (LR-6: no two answers alike on the page - critic r2, 29 and 29)
        const dealt = refs.map((r, i) => { const x = dealOne(bo(r), (seed + 211 + 1009 * bi + 131 * i) >>> 0, used, r.want || (ns.wants || [])[i] || ns.want || '', nsAns, nsNear); nsAns.add(dlAns(x.q)); return x; });
        const its = dealt.map((x, i) => hostItem({ q: x.q, skill: Object.assign({}, refs[i]) }, 0, 'L'));
        for (const it of its) if (Array.isArray(ns.items)) it.nsInstr = composeInstrText(composeInstrKeyOf([it], refs), [it]);
        return { label: `Number sense: ${k}`, instr: ns.instruction, its };
    });
    const nsAll = nsBands.flatMap((b) => b.its);
    measureItems(nsAll, { size: 'L', look: 'daily', colsList: [1] });
    const nsOwn = Math.max(14, ...nsAll.map((it) => (it.measured && it.measured[1] && Number.isFinite(it.measured[1].hMm) ? it.measured[1].hMm : 18)));
    // Ten rows share the body (V22 §9.2: about 22 mm each): a cell measured taller (a fact cell's
    // working room) still prints at the share - P1 rows are one-line items.
    const nsShare = (236 - 2 * 11 - 4) / 10;
    const nsCellH = Math.min(nsShare, Math.max(nsOwn, Math.min(nsOwn * 1.3, nsShare)));
    const p1Plan = numberSensePlan({ bands: nsBands.map((b) => ({ label: b.label, instr: b.instr, items: b.its.map((it) => Object.assign(composePlanItem(it, { cols: 1, level: 1 }), it.nsInstr ? { instr: it.nsInstr } : {})) })), cellH: nsCellH }, frameP('Number sense', 10));
    const p1r = renderPlan(p1Plan, { key: true });
    const p1 = { pupilPages: p1r.pupilPages, keyPages: p1r.keyPages, plan: p1Plan };

    // ---------------------------------------------------------------- dealt items for P5, P6, scripts
    // (lesson 2 r4, critic r2 D2 / n6: the exit slip is ONE page for LR-6 - no answer twice, no near
    // twins, no first addend twice; P5, the slip and the Check Question tell stories of different people)
    const storyNames = new Set(), exAns = new Set(), exNear = new Set();
    // (`lessonKeys`: the facts the chart, the lesson sheet and Practice teach, for a `fresh` ref - lesson 2 r5)
    const lessonKeys = new Set([...['chart', 'teach', 'practice'].flatMap((pt) => partPlan(pt).flatMap((pl) => planCells(pl).map((c) => factKeyOf(c.q)))),
        ...((lesson.lesson && lesson.lesson.chart && lesson.lesson.chart.exampleQs) || []).filter(Boolean).map(factKeyOf)].filter((k) => k !== null));
    for (const nm of resNames) storyNames.add(nm);
    const lateTag = (k, f) => { try { return f(); } catch (e) { if (e && typeof e === 'object' && !e.dlLate) e.dlLate = k; throw e; } };
    const wpD = reserved.get('wp') || lateTag('wp', () => dealOne(bo(d.wordProblem.ref), (seed + 307) >>> 0, used, d.wordProblem.want, null, null, storyNames, lessonKeys));
    lessonKeys.add(wpD.key);
    // (`checkQuestion.first`, lesson 4 r4: the Check Question is dealt before the exit slip - both must be fresh against
    // every page, and the slip's three windows, dealt first, left no fresh window with the row-only case; absent, as before)
    const cqFirst = !!(d.checkQuestion && d.checkQuestion.first);
    const cqDeal = () => reserved.get('cq') || lateTag('cq', () => dealOne(bo((d.checkQuestion || {}).ref || d.skill), (seed + 601) >>> 0, used, (d.checkQuestion || {}).want || '', null, null, storyNames));
    const cqD0 = cqFirst ? cqDeal() : null;
    // (a reserved item - dealt before every page - holds its place on the slip: its answer, near twins and names first)
    for (const [i, e] of d.exit.entries()) { const x = reserved.get(`exit${i}`); if (!x) continue; exAns.add(dlAns(x.q)); const nv = nearKeyOf(x.q); if (nv !== null) exNear.add(`${e.ref.skillId}:${nv}`); lr6Record(x.q, e.ref.skillId, exNear); }
    const exitD = d.exit.map((e, i) => { if (reserved.has(`exit${i}`)) return reserved.get(`exit${i}`); const x = lateTag(`exit${i}`, () => dealOne(bo(e.ref), (seed + 401 + 97 * i) >>> 0, used, e.want, exAns, exNear, storyNames, lessonKeys)); exAns.add(dlAns(x.q)); return x; });
    // (`want` on a retrieval row - lesson 3a r2: no x 0 or x 1 fact, lesson 3b's content; absent = any, as before)
    const retD = (d.retrieval || []).map((r, i) => dealOne(bo(r.ref), (seed + 503 + 89 * i) >>> 0, used, r.want));
    // (`checkQuestion.ref`, lesson 3a: the Check Question's own form of the skill; absent = the lesson skill)
    const cqD = cqFirst ? cqD0 : cqDeal();
    // The exit slip's Say line reads a FRESH item of the slip's kind, never one of its four (V22 §9.7).
    // (`exitSayItem` k - the detailed lesson maker, lesson 2: a story slip's Say reads ITS OWN item k, whose
    // story the pupil can see; a fresh item would be one the pupil never sees)
    const sayK = Number.isInteger(d.exitSayItem) && d.exitSayItem >= 0 && d.exitSayItem < exitD.length ? d.exitSayItem : null;
    const sayD = d.exitSay ? (sayK !== null ? exitD[sayK] : dealOne(bo(d.exit[0].ref), (seed + 701) >>> 0, used, '')) : null;

    // ---------------------------------------------------------------- P5 Word problem
    const wpV = dlItemVars(wpD.q, d);
    // (`q.storyText`, lesson 6 r2: a story item whose screen text also carries its answer blanks prints the story alone)
    const storyText = String((typeof wpD.q.storyText === 'string' && wpD.q.storyText) || wpD.q.text || '').replace(/<[^>]+>/g, ' ');
    const lines = Array.isArray(d.wordProblem.lines) && d.wordProblem.lines.length
        ? d.wordProblem.lines.map((l) => fillPlaceholders(l, { wp: wpV }))
        : storyText.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter(Boolean);
    // The equation frame: the lesson's own parts (`vars` hook `eqParts`), else the item's operands.
    const eqParts = Array.isArray(wpV.eqParts) && wpV.eqParts.length ? wpV.eqParts : [wpV.a, wpV.b].filter((x) => x !== undefined);
    const eqOp = wpV.eqOp || wpV.op || '+';
    // (`eqN` / `eqTurn` from the lesson's vars hook - lesson 3a r2, critic D5: the frame's total is the product while
    // the story asks a factor, and a second line writes the turned fact)
    const eqN = wpV.eqN !== undefined ? wpV.eqN : wpV.ans;
    const eqTurn = !!(wpV.eqTurn && d.wordProblem.eqTurn);
    wpV.eq = `${eqParts.join(` ${eqOp} `)} = ${eqN}` + (eqTurn ? ` · ${eqParts.slice().reverse().join(` ${eqOp} `)} = ${eqN}` : '');
    const wpPlan = wordProblemPlan({
        lines, answerLine: fillPlaceholders(d.wordProblem.answerLine, { wp: wpV }), wordsLine: d.wordProblem.wordsLine ? fillPlaceholders(d.wordProblem.wordsLine, { wp: wpV }) : '', words: wpV.words, say: fillPlaceholders(d.wordProblem.say, { wp: wpV }), n: wpV.wpAns !== undefined ? wpV.wpAns : wpV.ans, eqN, eqTurn, schematic: d.wordProblem.schematic && wpV.rows ? { rows: wpV.rows, cols: wpV.cols } : null, parts: eqParts, op: eqOp, signSlot: !!d.wordProblem.signSlot, item: String(wpD.key),
        // (`wordProblem.eqSteps` - lesson 7: one number sentence a step, from the lesson's vars hook `eqSteps`)
        eqSteps: d.wordProblem.eqSteps && Array.isArray(wpV.eqSteps) ? wpV.eqSteps : null,
        instruction: d.wordProblem.instruction || INSTRUCTION_LIBRARY['story-rcdws'] || INSTRUCTION_LIBRARY.story,
        // (`wordProblem.tableItem` - lesson 5 r3: the story's own table, its rule frame the answer, under the story)
        panelRows: d.wordProblem.panelRows || null, topMm: d.wordProblem.topMm || null,
        tableItem: d.wordProblem.tableItem ? composePlanItem(hostItem({ q: wpD.q, skill: Object.assign({}, d.wordProblem.ref) }, 0, 'L'), { cols: 1, level: 0 }) : null,
    }, frameP('Word problem', 1));
    const p5 = renderPlan(wpPlan, { key: true });

    // ---------------------------------------------------------------- P6 Exit slip (2-up)
    const exitGen = exitD.map((x, i) => ({ q: x.q, skill: Object.assign({}, d.exit[i].ref) }));
    const exitItems = exitGen.map((g) => hostItem(g, 0, 'L'));
    // (an exit item's `cols: 3` - lesson 5: three tall tables one row across a half; measured at 3 only then)
    measureItems(exitItems, { size: 'L', look: 'ican', colsList: d.exit.some((e) => Number(e.cols) === 3) ? [1, 2, 3] : [1, 2] });
    // GROUPS (critic D14: one slip, both chunks): a run of items of one skill and one instruction.
    // Each group takes two across when all its items fit a 66 mm column, else one; the groups share
    // the half's body by their own heights (up to 1.65x, H13). A group repeats the instruction
    // strip only when its instruction differs from the group above.
    const exGroups = [];
    exitItems.forEach((it, i) => {
        const e = d.exit[i], last = exGroups[exGroups.length - 1];
        // (`group`, lesson 4 critic r1 D4: items of one skill in groups of their own - a full-width item over two)
        const k = `${e.ref.categoryId}:${e.ref.skillId}|${e.instr || d.exitInstruction}${e.group ? `|${e.group}` : ''}`;
        if (last && last.k === k) last.idx.push(i); else exGroups.push({ k, instr: e.instr || d.exitInstruction, idx: [i] });
    });
    for (const g of exGroups) {
        const its = g.idx.map((i) => exitItems[i]);
        // (`exitCols` 1 - the detailed lesson maker, lesson 2: full-size bar items print one across a half)
        // (an exit item's own `cols` 1 | 2 - lesson 3a: the array and its turn one across, the facts two)
        const own = g.idx.map((i) => Number(d.exit[i].cols)).find((c) => c === 1 || c === 2 || c === 3);
        g.cols = own || (Number(d.exitCols) === 1 ? 1 : its.every((it) => !it.measured || !it.measured[2] || it.measured[2].fits !== false) ? 2 : 1);
        g.rows = Math.ceil(its.length / g.cols);
        g.own = Math.max(...its.map((it) => (it.measured && it.measured[g.cols] && Number.isFinite(it.measured[g.cols].hMm) ? it.measured[g.cols].hMm : 40)));
        if (g.cols === 1 && its.length > 1) notes.push('Exit slip: a group of items does not fit two across a 132.5 mm half; printed one across.');
    }
    exGroups.forEach((g, j) => { g.strip = j === 0 || g.instr !== exGroups[j - 1].instr; });
    // The half's body: 186 mm live - its header (26) - instructions (9 each) - Say (13) - self row (12) - footer (9).
    const exAvailAll = 186 - 26 - 9 * exGroups.filter((g) => g.strip).length - (d.exitSay ? 13 : 0) - 12 - 9;
    const exOwnAll = exGroups.reduce((a, g) => a + g.rows * g.own, 0);
    // (a one-across group of short sums grows least: its wide cells read empty soonest, H13)
    const capOf = (g) => (g.cols === 1 ? 1.12 : 1.65);
    let spare = Math.max(0, exAvailAll - exOwnAll);
    for (const g of exGroups) g.cellH = g.own;
    for (let pass = 0; pass < 3 && spare > 0.5; pass++) {
        const open = exGroups.filter((g) => g.cellH < g.own * capOf(g) - 0.01);
        const w = open.reduce((a, g) => a + g.rows * g.own, 0);
        if (!w) break;
        let used = 0;
        for (const g of open) { const add = Math.min(g.own * capOf(g) - g.cellH, spare * (g.rows * g.own / w) / g.rows); g.cellH += add; used += add * g.rows; }
        spare -= used;
    }
    const exCols = Math.max(...exGroups.map((g) => g.cols));
    const exitPlanItems = exitItems.map((it, i) => {
        const g = exGroups.find((x) => x.idx.includes(i));
        return composePlanItem(it, { cols: g.cols, level: 0 });
    });
    const exVars = exitD.map((x) => dlItemVars(x.q, d));
    const sayV = sayD ? dlItemVars(sayD.q, d) : null;
    const p6Plan = exitSlipPlan({
        items: exitPlanItems, instr: d.exitInstruction,
        groups: exGroups.map((g) => ({ instr: g.strip ? g.instr : '', items: g.idx.map((i) => exitPlanItems[i]), start: g.idx[0] + 1, cols: g.cols, cellH: g.cellH })),
        say: d.exitSay ? fillPlaceholders(d.exitSay, { say: sayV, exit: exVars }) : '', tab: tab('Exit slip'), title: d.title, cellH: exGroups[0].cellH, cols: exCols,
    }, { header: { name: false, date: false, score: false, tab: false, title: '' }, footer: { left: tagLine, right: `Form A · seed ${seed}`, year }, seed, form: 'A' });
    const p6 = renderPlan(p6Plan, { key: true });
    // INK-31 (critic D20): the keys the detailed role draws itself mark their answers the way every
    // other key does (key-short.js tagKeyAnswers: what differs from the pupil page takes the key ink);
    // the exit slip key's second half reads "Answer Key" too (critic D21).
    for (const r of [p1, p5, p6]) r.keyPages = (r.keyPages || []).map((k, i) => tagKeyAnswers(r.pupilPages[i] || '', k));
    // The Say blank of a key reads its answer (the item the frame names), in the key ink (critic r2 R10).
    const sayFill = (html, v) => String(html).replace(/(<span class="ws-line"[^>]*data-ws-slot="say-1"[^>]*)><\/span>/g, `$1 data-ws-key-ans>${String(v).replace(/</g, '&lt;')}</span>`);
    // (`wordProblem.sayAns` / `exitSayAns` - lesson 4: a Say blank that is not the item's answer, "So 42 is even")
    p5.keyPages = p5.keyPages.map((k) => sayFill(k, d.wordProblem.sayAns ? fillPlaceholders(d.wordProblem.sayAns, { wp: wpV }) : wpV.ans));
    // (`wordProblem.keyBar` - the detailed lesson maker, lesson 2: the pupil DRAWS the bar, so the key's Workspace
    // shows the bar a pupil should draw (schematic), its numbers in the key ink; V22 E17: a key drawing in a Workspace is not a slot)
    if (d.wordProblem.keyBar && eqParts.length === 2) {
        const W = 110, A = Number(eqParts[0]), B = Number(eqParts[1]);
        const wa = A === B ? W / 2 : (A > B ? 0.6 * W : 0.4 * W);   // schematic (RP-72): stock lengths, never to scale
        const bx = (w, v, l) => `<span data-ws-key-ans style="display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:${w.toFixed(2)}mm;height:12mm;border:0.75pt solid #000;${l ? 'border-left:none;' : ''}font-size:22pt;font-weight:700;color:var(--ws-key-ink)">${escText(String(v))}</span>`;
        const bar = `<div role="img" aria-label="bar model" style="display:flex;flex-direction:column;gap:1.5mm">${bx(W, wpV.ans)}<div style="display:flex">${bx(wa, A)}${bx(W - wa, B, true)}</div></div>`;
        p5.keyPages = p5.keyPages.map((k) => String(k).replace('<div class="dl-work" data-work data-draw></div>', `<div class="dl-work" data-work data-draw style="display:flex;align-items:center;justify-content:center">${bar}</div>`));
    }
    // (`wordProblem.workChart` - lesson 6 r4, critic r2 n2: "Draw it." for two amounts like 6,000 and 600 is a place chart;
    // the Workspace prints an empty one - its heads, a row of boxes for each amount - and the key writes the two amounts in it)
    if (d.wordProblem.workChart && wpD && wpD.q && Array.isArray(wpD.q.wpParts) && wpD.q.wpParts.length === 2) {
        const nums = wpD.q.wpParts.map((v) => String(Math.round(Number(v))));
        const w = Math.max(...nums.map((s) => s.length));
        const HEAD = ['O', 'T', 'H', 'Th', 'TTh', 'HTh'];
        const td = (inner, st) => `<td style="width:13mm;height:13mm;text-align:center;vertical-align:middle;padding:0;${st}">${inner}</td>`;
        const chart = (key) => `<table class="dl-workchart" role="img" aria-label="place chart" style="border-collapse:collapse;margin:8mm 0 0 8mm;color:#000">`
            + `<tr>${Array.from({ length: w }, (_, i) => `<td style="text-align:center;font-size:var(--ws-text,15pt);padding:0 0 1mm">${HEAD[w - 1 - i]}</td>`).join('')}</tr>`
            + nums.map((s) => `<tr>${Array.from({ length: w }, (_, i) => { const ch = s.padStart(w, ' ')[i];
                return td(key && ch !== ' ' ? `<span data-ws-key-ans style="font-size:var(--ws-digit,28pt);font-weight:700;color:var(--ws-key-ink)">${ch}</span>` : '', 'border:0.75pt solid #000;'); }).join('')}</tr>`).join('')
            + `</table>`;
        const put = (html, key) => String(html).replace('<div class="dl-work" data-work data-draw></div>', `<div class="dl-work" data-work data-draw>${chart(key)}</div>`);
        p5.pupilPages = p5.pupilPages.map((h) => put(h, false));
        p5.keyPages = p5.keyPages.map((h) => put(h, true));
    }
    if (sayD) p6.keyPages = p6.keyPages.map((k) => sayFill(k, d.exitSayAns ? fillPlaceholders(d.exitSayAns, { say: sayV }) : dlAns(sayD.q)));
    p6.keyPages = p6.keyPages.map((k) => String(k).split('<div class="ws-field name">Name<i></i></div>').join(`<div class="ws-field name"><span data-ws-key="name">Answer Key</span><i></i></div>`));

    // ---------------------------------------------------------------- the pupil packet and its keys
    const sheetOf = (html) => (String(html).match(/data-ws-sheet="([^"]+)"/) || [])[1] || '';
    const lp = lesson.pupilPages || [], lk = lesson.keyPages || [];
    const P = [];
    const push = (id, html, key) => P.push({ id, html, key });
    p0.pupilPages.forEach((h, i) => push(i ? `P0-${i + 1}` : 'P0', h, (p0.keyPages || [])[i]));
    p1.pupilPages.forEach((h, i) => push(i ? `P1-${i + 1}` : 'P1', h, (p1.keyPages || [])[i]));
    let practiceNo = 0, mixedNo = 0, sheetNo = 0;
    lp.forEach((h, i) => {
        const s = sheetOf(h);
        const id = s === 'lesson-chart' ? 'P2' : s === 'lesson-sheet' ? (sheetNo++ ? `P3-${sheetNo}` : 'P3') : s === 'lesson-practice' ? `P4-${++practiceNo}` : `P4m-${++mixedNo}`;
        push(id, h, lk[i]);
    });
    // A chunk's chart follows the first chart, its lesson sheet the first sheet (P2b, P3b).
    for (const { ch, r } of chunkRes) {
        (r.pupilPages || []).forEach((h, i) => {
            const s = sheetOf(h);
            const id = s === 'lesson-chart' ? `P2${ch.id}` : `P3${ch.id}${i > 1 ? `-${i}` : ''}`;
            const pre = s === 'lesson-chart' ? /^P2/ : /^P3/;
            const at = P.reduce((a, x, j) => (pre.test(x.id) ? j : a), P.length - 1);
            P.splice(at + 1, 0, { id, html: h, key: (r.keyPages || [])[i] });
        });
    }
    p5.pupilPages.forEach((h, i) => push(i ? `P5-${i + 1}` : 'P5', h, p5.keyPages[i]));
    push('P6', p6.pupilPages[0], p6.keyPages[0]);

    // ---------------------------------------------------------------- placeholder vars
    const cellsOf = (plans) => plans.flatMap((pl) => planCells(pl));
    const uniqQ = (cs) => { const seen = new Set(); return cs.filter((c) => { const k = `${c.page}|${factKeyOf(c.q)}|${c.q && c.q.skillId}`; if (seen.has(k)) return false; seen.add(k); return true; }); };
    const chartQ = ((lesson.lesson && lesson.lesson.chart && lesson.lesson.chart.exampleQs) || []).filter(Boolean);
    const teachCells = uniqQ(cellsOf(partPlan('teach')));
    // (the Guided cells the lesson sheet PRINTS: its first dealt grid - lesson 2's sheet fits one, not guidedRows)
    const g0 = teachCells[0];
    const nPrinted = g0 ? teachCells.filter((c) => c.page === g0.page && c.grid === g0.grid).length : 0;
    const nGuided = nPrinted > 0 && nPrinted < 2 ? nPrinted : guidedRowsOf(d.lessonData);
    const p0Cells = cellsOf([p0.plan]);
    const V = {
        chart: dlItemVars(chartQ[0], d), chart2: dlItemVars(chartQ[1] || chartQ[0], d), chart3: dlItemVars(chartQ[2] || chartQ[1] || chartQ[0], d),
        we: teachCells.slice(0, nGuided).map((c) => dlItemVars(c.q, d)),
        // (the lesson sheet's Independent cells, as a chunk's {b.indep} / {b.indepList} - T4 §6a's walk)
        indep: teachCells.slice(nGuided).map((c) => dlItemVars(c.q, d)),
        // Each question's items by the LETTERS P0 prints (critic D10): {pre.i.letters} 'a–d',
        // {pre.i.list} 'a. 61 · b. 80 ...'; {p0.list} every item. Read from the P0 plan, never typed.
        pre: d.prerequisites.map((p, i) => {
            const mine = p0Cells.map((c, j) => Object.assign({ letter: String(j + 1) }, c)   /* CL-11a: number tabs, never letters */).filter((c) => c.grid === i);
            const c = mine[0] || p0Cells[i];
            const v = c ? dlItemVars(c.q, d) : { ans: '' };
            const L = mine.map((x) => x.letter);
            return Object.assign(v, { letters: L.length > 1 ? `${L[0]}–${L[L.length - 1]}` : (L[0] || ''), list: mine.map((x) => `${x.letter}. ${dlAns(x.q)}`).join(' · ') });
        }),
        // (R8, lf-checks LP-NUMBERS: the P0 answers as the key prints them - the description's `answerShow`, lesson 6's 4,000)
        p0: { list: ((t) => { try { return typeof d.answerShow === 'function' ? String(d.answerShow(t)) : t; } catch (e) { return t; } })(p0Cells.map((c, j) => `${j + 1}. ${dlAns(c.q)}`).join(' · ')) },
        ns: { A: nsBands[0].its.map((it) => dlItemVars(it.q, d)), B: nsBands[1].its.map((it) => dlItemVars(it.q, d)) },
        // ({panel.second} / {panel.third} - lesson 5 r4, critic r2 D8: the printed panel numbers of the chart's other examples,
        // after its step panels, so a script never names an example by its order)
        panel: { steps: ((d.lessonData && d.lessonData.steps) || []).length, second: ((d.lessonData && d.lessonData.steps) || []).length + 1, third: ((d.lessonData && d.lessonData.steps) || []).length + 2 },
        ret: retD.map((r) => dlItemVars(r.q, d)), cq: Object.assign(dlItemVars(cqD.q, d), dlCheckQuestion(cqD.q, d)),
        wp: wpV, exit: exVars, say: sayV,
    };
    // {p4.last} (T5 Watch, critic D13): what each Practice page's LAST row holds, read from the plans,
    // each number with its case (`caseNames`: a CASE_TESTS name -> words).
    {
        const named = (q) => { for (const [t, w] of Object.entries(d.caseNames || {})) { const f = LESSON_CASE_TESTS[t]; if (f && f({ q })) return w; } return ''; };
        const parts = [];
        let k = 0;
        // (a `practiceSheets` sheet is ONE Practice k however many pages it prints: its last row is on its LAST page -
        // lesson 3a P1d r3, critic: "Practice 3" named Practice 1's second page. Every other plan: one Practice k a page, as before)
        const pEntries = ((lesson && lesson.partPlans) || []).filter((x) => x.part === 'practice');
        const pUnits = dlPracticeUnits(pEntries, planCells);
        {
            for (const its of pUnits) {
                k++;
                const last = Math.max(...its.map((c) => c.row));
                // (a function table - lesson 5: its rule as written, "n + 9", not its slot list)
                // (`lastName(q)` on the description - lesson 4 r5, critic r2 n8: the lesson's own words for a last-row item,
                // "6, 7 × 7–9: 54 and 56 even (tens digit odd), 63 white"; absent, as before)
                if (typeof d.lastName === 'function') { parts.push(`Practice ${k}: ${its.filter((c) => c.row === last).map((c) => d.lastName(c.q)).filter(Boolean).join('; ')}`); continue; }
                parts.push(`Practice ${k}: ${its.filter((c) => c.row === last).map((c) => { const w = named(c.q); return `${c.q && c.q.ftRule && itemNumberOf(c.q) === null ? c.q.ftRule : itemNumberOf(c.q) !== null ? itemNumberOf(c.q) : dlAns(c.q)}${w ? ` (${w})` : ''}`; }).join(', ')}`);
            }
        }
        // ({p4.steps}, lesson 2 r5 - critic r3 D2: where the Steps are, read from whether Practice 1 PRINTS its Steps band)
        const strip1 = ((lesson.lesson && lesson.lesson.parts) || []).find((x) => x.part === 'practice');
        V.p4 = { last: parts.join('; '), steps: strip1 && strip1.strip ? 'The Steps are at the top of the page.' : 'The Steps are on the anchor chart.' };
    }
    // A chunk's own chart and Guided items: {b.chart.n}, {b.we.0.n} ...
    for (const { ch, r } of chunkRes) {
        const qs = ((r.lesson && r.lesson.chart && r.lesson.chart.exampleQs) || []).filter(Boolean);
        const tc = uniqQ(cellsOf(((r.partPlans || []).filter((x) => x.part === 'teach')).flatMap((x) => x.plans)));
        const ng = guidedRowsOf(ch.lessonData);
        V[ch.id] = { chart: dlItemVars(qs[0], d), chart2: dlItemVars(qs[1] || qs[0], d), chart3: dlItemVars(qs[2] || qs[1] || qs[0], d), we: tc.slice(0, ng).map((c) => dlItemVars(c.q, d)), indep: tc.slice(ng).map((c) => dlItemVars(c.q, d)) };
        while (V[ch.id].we.length < 2) V[ch.id].we.push(V[ch.id].chart);
        V[ch.id].indepList = V[ch.id].indep.map((x) => x.ans).join(' · ');
    }
    V.ret.forEach((r, i) => { r.ask = fillPlaceholders((d.retrieval[i] || {}).ask || '', { ret: V.ret }); });
    while (V.we.length < 2) V.we.push(V.chart);
    V.indepList = V.indep.map((x) => x.ans).join(' · ');

    // ---------------------------------------------------------------- T6 data
    // (`fade`, the description's own fade labels for P5 / P6 - lesson 2 r4, critic r2 n7)
    const DL_FADE = Object.assign({}, DL_FADE0, d.fade || {});
    const glance = [
        { page: 'P0 Prerequisite', answers: p0Cells.map((c) => dlAns(c.q)).join(' · '), fade: DL_FADE.P0 },
        { page: 'P1 Number sense', answers: cellsOf([p1.plan]).map((c) => dlAns(c.q)).join(' · '), fade: DL_FADE.P1 },
        { page: 'P3 Guided', answers: teachCells.slice(0, nGuided).map((c) => dlAns(c.q)).join(' · '), fade: '★' },
        // (no row for a part the sheet does not print - lesson 2's P3 has no Independent cells, critic r1 D4)
        ...(teachCells.length > nGuided ? [{ page: 'P3 Independent', answers: teachCells.slice(nGuided).map((c) => dlAns(c.q)).join(' · '), fade: '★★' }] : []),
    ];
    for (const { ch } of chunkRes) {
        glance.push({ page: `P3${ch.id} Guided`, answers: V[ch.id].we.map((x) => x.ans).join(' · '), fade: '★' });
        // (lesson 7 r2: no row for a chunk sheet with no Independent cells, as P3 above)
        if (V[ch.id].indep.length) glance.push({ page: `P3${ch.id} Independent`, answers: V[ch.id].indep.map((x) => x.ans).join(' · '), fade: '★★' });
    }
    let pNo = 0;
    // (a `practiceSheets` sheet over several pages - lesson 3a P1d r3, critic: its ★★★ row is on its LAST page only, and each
    // of its pages is named "P4-n Practice k"; every single-page sheet and every other plan: as before)
    const pSheets = ((lesson && lesson.partPlans) || []).filter((e) => e.part === 'practice');
    const anyMulti = pSheets.some((x) => x.sheet !== undefined && x.plans.some((pl) => new Set(planCells(pl).map((c) => c.page)).size > 1));
    for (const x of pSheets) for (const pl of x.plans) {
        const cs = planCells(pl);
        const pgs = [...new Set(cs.map((c) => c.page))];
        const multi = x.sheet !== undefined && pgs.length > 1;
        for (const pg of pgs) {
            pNo++;
            const its = cs.filter((c) => c.page === pg);
            const last = Math.max(...its.map((c) => c.row));
            const nm = anyMulti && x.sheet !== undefined ? `P4-${pNo} Practice ${x.sheet}` : `P4-${pNo} Practice`;
            if (multi && pg !== pgs[pgs.length - 1]) { glance.push({ page: `${nm}, ${last === 1 ? 'row 1' : `rows 1–${last}`}`, answers: its.map((c) => dlAns(c.q)).join(' · '), fade: '★★' }); continue; }
            glance.push({ page: `${nm}, ${last === 1 ? 'row 1' : `rows 1–${last}`}`, answers: its.filter((c) => c.row < last).map((c) => dlAns(c.q)).join(' · '), fade: '★★' });
            glance.push({ page: `${nm}, last row`, answers: its.filter((c) => c.row === last).map((c) => dlAns(c.q)).join(' · '), fade: '★★★' });
        }
    }
    if (mixedNo) glance.push({ page: 'P4 Mixed', answers: cellsOf(partPlan('mixed')).map((c) => dlAns(c.q)).join(' · '), fade: '★★' });
    // (the story's own answer first when the frame totals something else - lesson 3a r4, critic r2 m7)
    // (a table word problem - lesson 5 r4, critic r2 D7: its answer is the rule only; no equation is asked)
    glance.push({ page: 'P5 Word problem', answers: d.wordProblem.tableItem ? String(wpV.ans) : eqN !== wpV.ans ? `${wpV.ans} · ${wpV.eq}` : wpV.eq, fade: DL_FADE.P5 });
    // (CL-11a, owner 2026-10-23: the slip's items are number tabs - the glance names them 1. 2. 3., as the key prints them)
    glance.push({ page: 'P6 Exit slip', answers: exVars.map((x, i) => `${i + 1}. ${x.ans}`).join(' · '), fade: DL_FADE.P6 });
    const prereqAtoms = d.atoms.filter((x) => x.prereq);
    const routing = d.prerequisites.map((p, i) => {
        const a = prereqAtoms[Math.max(0, p.atom - 1)] || d.atoms[0];
        // (the item letters P0 prints, critic D10; the route the description names - a site lesson
        // or skill, or Appendix H's CCSS-code form - critic D22)
        return { q: `${V.pre[i].letters}. ${(String(a.skill).split(':')[0])}`, atom: `${a.type}, atom ${p.atom}`, lesson: p.lesson.id ? `${p.lesson.id} ${p.lesson.title}` : p.lesson.title };
    });

    // ---------------------------------------------------------------- teacher pages
    const blankPupil = (id) => { const x = P.find((p) => p.id === id); return x ? x.html : ''; };
    const thumbs = { P0: blankPupil('P0'), P2: blankPupil('P2'), P3: blankPupil('P3'), P4: blankPupil('P4-1') };
    for (const { ch } of chunkRes) { thumbs[`P2${ch.id}`] = blankPupil(`P2${ch.id}`); thumbs[`P3${ch.id}`] = blankPupil(`P3${ch.id}`); }
    // (`answerShow(text)`, a description hook - lesson 5: an answer as the pupil writes it, "+ 8" for the slot list "+, 8")
    if (typeof d.answerShow === 'function') for (const g of glance) { try { g.answers = String(d.answerShow(String(g.answers))); } catch (e) { /* as dealt */ } }
    const { bands, flow } = teacherBands(d, V, { thumbs, glance, routing, tags });
    const order = ['T1', 'T2', 'T2b', 'T3', 'T4', 'T5'];
    const groups = [...order, 'T6'];
    const lifted = String(d.title).length <= LIFT_MAX_CHARS;
    const body = lifted ? TEACHER_BODY_MM : { lifted: TEACHER_BODY_MM.full, cont: TEACHER_BODY_MM.cont };
    const measured = await measureTeacherBlocks(groups.map((g) => bands[g]));
    const groupPages = {};
    groups.forEach((g, i) => { groupPages[g] = paginateTeacher(bands[g], measured[i], { body, fillFirst: g === 'T1', greedy: g === 'T2' }); });
    const teacherTotal = groups.reduce((a, g) => a + groupPages[g].length, 0);
    let tNo = 0;
    const tabIdOf = { T1: 'Teacher 1', T2: 'Teacher 2', T2b: 'Reference', T3: 'Teacher 3', T4: 'Teacher 4', T5: 'Teacher 5', T6: 'Answer Key' };
    const tPages = (g) => groupPages[g].map((pg, i) => ({
        id: i ? `${g}-${i + 1}` : g, kind: 'teacher',
        html: renderTeacherPage(Object.assign({}, pg, { head: pg.head === 'lifted' && !lifted ? 'full' : pg.head }), {
            tabId: tabIdOf[g], level: d.level, strand: d.strand, title: d.title, id: i ? `${g}-${i + 1}` : g,
            footer: { left: tagLine, center: `${++tNo}/${teacherTotal}`, right: g === 'T2b' ? 'Teacher · Print once per unit' : `Teacher · Form A · seed ${seed}`, year },
        }),
    }));

    // ---------------------------------------------------------------- the pack, in V22 order
    const pages = [
        ...order.flatMap(tPages),
        ...P.map((p) => ({ id: p.id, kind: 'pupil', html: dlTag(p.html, p.id, 'pupil') })),
        ...P.filter((p) => p.key).map((p) => ({ id: `${p.id}-key`, kind: 'key', html: dlTag(p.key, `${p.id}-key`, 'key') })),
        ...tPages('T6'),
    ];

    // ---------------------------------------------------------------- the pool (LR-5, E24)
    // Every PRINTED cell, read from the plans the pages were rendered from (not the dealt candidates).
    const places = [];
    const fromPlans = (plans, idOf, { dedupe = false } = {}) => {
        const seen = new Set();
        let base = 0;
        for (const pl of plans) {
            let maxPage = 0;
            for (const c of planCells(pl)) {
                const k = factKeyOf(c.q);
                if (k === null) continue;
                maxPage = Math.max(maxPage, c.page);
                const page = idOf(base + c.page), rep = dlRep(c.q), sig = `${page}|${k}|${rep}`;
                if (dedupe && seen.has(sig)) continue;
                seen.add(sig);
                places.push({ page, item: k, rep, row: c.row, grid: c.grid, q: c.q });
            }
            base += maxPage;
        }
    };
    fromPlans([p0.plan], (i) => (i > 1 ? `P0-${i}` : 'P0'));
    fromPlans([p1.plan], (i) => (i > 1 ? `P1-${i}` : 'P1'));
    // The chart draws its worked example once per step panel: one place per item on the poster.
    fromPlans(partPlan('chart'), () => 'P2', { dedupe: true });
    for (const q of chartQ) { const k = factKeyOf(q); if (k !== null && !places.some((x) => x.page === 'P2' && x.item === k)) places.push({ page: 'P2', item: k, rep: dlRep(q), row: 0, q }); }
    fromPlans(partPlan('teach'), (i) => (i > 1 ? `P3-${i}` : 'P3'));
    for (const { ch, r } of chunkRes) {
        const pp = (part) => (r.partPlans || []).filter((x) => x.part === part).flatMap((x) => x.plans);
        fromPlans(pp('chart'), () => `P2${ch.id}`, { dedupe: true });
        for (const q of ((r.lesson && r.lesson.chart && r.lesson.chart.exampleQs) || []).filter(Boolean)) { const k = factKeyOf(q); if (k !== null && !places.some((x) => x.page === `P2${ch.id}` && x.item === k)) places.push({ page: `P2${ch.id}`, item: k, rep: dlRep(q), row: 0, q }); }
        fromPlans(pp('teach'), (i) => (i > 1 ? `P3${ch.id}-${i}` : `P3${ch.id}`));
    }
    fromPlans(partPlan('practice'), (i) => `P4-${i}`);
    fromPlans(partPlan('mixed'), (i) => `P4m-${i}`);
    places.push({ page: 'P5', item: String(wpD.key), rep: 'story', row: 0, q: wpD.q });
    exitD.forEach((x, i) => places.push({ page: 'P6', item: String(x.key), rep: dlRep(x.q), row: Math.floor(i / exCols), q: x.q }));
    // The pool rule (V22 §9.5, data): the description's `pool` - {kind: 'range', lo, hi} (every number,
    // listed) or a list - else the list of every place (a pack whose rule is its own deal).
    const pd = d.pool || {};
    // (`plus` - lesson 2 r5, critic r3 m7: the lesson skill's + facts by their RULE {skill, partMin, noPart, crossTen,
    // sums, maxSum}: every ordered pair a + b with both parts at least partMin and not in noPart, crossing ten with
    // both parts 9 or less or a whole in `sums`, the whole at most maxSum; every other skill's places by list)
    const plusRule = pd.kind === 'plus' ? (() => { const out = [];
        for (let a = Number(pd.partMin) || 0; a <= (Number(pd.maxSum) || 20); a++) for (let b = Number(pd.partMin) || 0; a + b <= (Number(pd.maxSum) || 20); b++) {
            if ((pd.noPart || []).map(Number).some((x) => x === a || x === b)) continue;
            if (pd.crossTen && !(a <= 9 && b <= 9 && a + b >= 11) && !(pd.sums || []).map(Number).includes(a + b)) continue;
            out.push(`${a}+${b}`);
        } return out; })() : null;
    const plusOthers = plusRule ? [...new Set(places.filter((x) => x.rep !== pd.skill && x.rep !== 'story').map((x) => x.item))].filter((k) => !plusRule.includes(k)) : null;
    const poolKeys = pd.kind === 'range' ? Array.from({ length: pd.hi - pd.lo + 1 }, (_, i) => String(pd.lo + i))
        : pd.kind === 'list' ? pd.items.map(String) : plusRule ? plusRule.concat(plusOthers) : [...new Set(places.map((x) => x.item))];
    const edgeTest = LESSON_CASE_TESTS[d.edgeTest || ''];
    // `situations` (lesson 2: put together, add to): each a CASE_TESTS name; a story's situation is the first that passes.
    const sits = Array.isArray(d.situations) ? d.situations.filter((x) => x && LESSON_CASE_TESTS[x.test]) : [];
    const sitOf = (q) => { const x = sits.find((t) => LESSON_CASE_TESTS[t.test]({ q })); return x ? x.id : ''; };
    // (`forbidden`: the turn-arounds of the chart's + examples - pool members no page may deal, V22 LR-5; lesson 2 r5)
    // (every chart turn-around is forbidden; one the pool rule does not already hold is added to the pool)
    const chartTurnsAll = [...new Set(places.filter((x) => /^P2/.test(x.page)).map((x) => plusTurn(x.item)).filter(Boolean))];
    const chartTurns = chartTurnsAll.filter((k) => !poolKeys.includes(k));
    const pool = {
        op: 'list', decl: plusRule ? { kind: 'plus', skill: pd.skill, partMin: pd.partMin, noPart: pd.noPart || [], crossTen: !!pd.crossTen, sums: pd.sums || [], maxSum: pd.maxSum, items: plusOthers.concat(chartTurns) } : { kind: 'list', items: poolKeys.concat(chartTurns) },
        pool: poolKeys.concat(chartTurns), forbidden: chartTurnsAll,
        // (board-only numbers and their names: the self-check's E30 finds none on a pupil page or key)
        boardOnly: boardOnly.map((v) => ({ n: v, words: v >= 0 && v <= 1000 ? numberWords(v) : '' })),
        edge: [...new Set(places.filter((x) => edgeTest && edgeTest({ q: x.q })).map((x) => x.item))],
        // (`edgeOnlyLast` on the description - lesson 3a r4, critic r2 m3: the items of THAT case may sit only on the
        // ★★★ last row of a Practice page; E24b reads this list. Absent on every other pack.)
        // (board-only function tables - the Check Question, lesson 5 r4: E37 counts their rules)
        ...(cqD && ftParts(cqD.key) ? { board: [cqD.key] } : {}),
        ...(d.edgeOnlyLast && LESSON_CASE_TESTS[d.edgeOnlyLast] ? { edgeOnly: { test: d.edgeOnlyLast, items: [...new Set(places.filter((x) => LESSON_CASE_TESTS[d.edgeOnlyLast]({ q: x.q })).map((x) => x.item))] } } : {}),
        // (each place's answer too: LR-6 'no two answers alike on a page' is checked on every pupil page)
        // (a + / − item's grid too, so E24b reads LR-6's "a row of the grid" on a Mixed page, whose
        // shelves are grids of one row; and, when the description declares its `situations`, each
        // story's situation - lesson 2 r4, critic r2 D1 / D2 / D4)
        places: places.map(({ q, grid, ...x }) => Object.assign(x, { ans: dlAns(q) }, lr6Of(q).op ? { grid: grid || 0 } : {}, sitOf(q) ? { sit: sitOf(q) } : {})),
        ...(sits.length ? { situations: sits.map((x) => x.id) } : {}),
        note: 'Places are written here by the bridge (the kit equivalent of V22 data-item / data-rep / data-row).',
    };
    const css = `<style data-dl-css>${TEACHER_CSS}${RCDWS_CSS}${DETAILED_PUPIL_CSS}</style>`;
    const poolScript = `<script type="application/json" id="v21-pool">${JSON.stringify(pool).replace(/</g, '\\u003c')}</script>`;
    const bodyHtml = css + pages.map((p) => p.html).join('\n') + poolScript;
    return {
        role: 'detailed-lesson', lessonId: d.id, title: d.title, seed, paper, flow, tags, notes: [...new Set([...notes, ...(lesson.notes || [])])],
        pages: pages.map((p) => ({ id: p.id, kind: p.kind, html: p.html })), pageCount: pages.length,
        bodyHtml, html: sheetDocument(bodyHtml, `${d.title} - detailed lesson`, { paper }), pool,
        // The print screen's shape (teacher-print.js buildAll): the pack is one run of pages, the keys
        // already inside it in V22 order, so it has no separate key run.
        pupilHtml: bodyHtml, keyHtml: '', docHtml: bodyHtml, keyPageCount: 0,
        fits: { cols: 1, rows: 1, pages: pages.length, note: `Detailed lesson: ${pages.filter((p) => p.kind === 'teacher').length} teacher pages, ${pages.filter((p) => p.kind === 'pupil').length} pupil pages, ${pages.filter((p) => p.kind === 'key').length} keys.`, sections: [] },
        items: [{ skill: `${d.skill.categoryId}:${d.skill.skillId}` }], problemCount: places.length, gaps: [],
        // (lesson 7 D1: every anchor chart of the pack - P2, then each chunk's - with its sizing; `chartsOk` false when any
        // was drawn at a fallback zoom under 1, a failure the compiler refuses)
        chartSizing: [{ id: 'P2', sizing: lesson.chartSizing || null }, ...chunkRes.map(({ ch, r }) => ({ id: `P2${ch.id}`, sizing: r.chartSizing || null }))],
        chartsOk: [lesson.chartSizing, ...chunkRes.map(({ r }) => r.chartSizing)].every((z) => !z || z.ok !== false),
        // (`debug.sizing`: the P2 chart's sizing, read by lf-checks' LP-FALLBACK - patch lf-checks-to-lf-engine §1)
        vars: V, debug: { sizing: lesson.chartSizing || null, glance, est: Object.fromEntries(groups.map((g, i) => [g, groupPages[g].map((pg) => pg.bands.map((b) => b.blocks.length))])), heights: Object.fromEntries(groups.map((g, i) => [g, { over: measured[i][0] && measured[i][0].over, hs: measured[i].map((a) => a.map((x) => Math.round(x))) }])) },
    };
}

/* ===================================================================== standalone document */

const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * A standalone printable document for sheet HTML: the app's stylesheets (the legacy cells are
 * drawn against them), Andika self-hosted, the kit's stylesheet, the engine rules, and a page
 * box of the chosen paper with no margins (the sheet carries its own margins, PG-1). The
 * universal `@page` of css/print-worksheet.css adds a running "Maths Quest Pro" footer and
 * 12 mm margins for the legacy worksheets; both are switched off here, because a kit sheet has
 * its own teacher footer (HD-30).
 *
 * `<html data-ws-fonts="ready">` is set once the web fonts have loaded, so a printer (or the
 * test harness) waits for Andika instead of rasterising the fallback face.
 *
 * @param {string} html
 * @param {string} [title]
 * @param {{paper?: 'A4'|'Letter', base?: string}} [opts]  `base`: where relative hrefs resolve
 */
export function sheetDocument(html, title = 'Worksheet', opts = {}) {
    const letter = /letter/i.test(String(opts.paper || '')) || /mq-paper-letter/.test(String(html));
    const base = opts.base || (typeof document !== 'undefined' ? document.baseURI : '');
    const abs = (p) => { try { return base ? new URL(p, base).href : p; } catch (e) { return p; } };
    const links = SHEET_STYLESHEETS.map((h) => `<link rel="stylesheet" href="${abs(h)}">`).join('\n');
    return `<!doctype html>
<html lang="en"${letter ? ' class="mq-paper-letter"' : ''}>
<head>
<meta charset="utf-8">
<title>${escText(title)}</title>
<meta name="copyright" content="&copy; ${new Date().getFullYear()} Cultivating the Digital. All rights reserved.">
<meta name="author" content="Cultivating the Digital">
${links}
<style data-mq-sheet-engine>${SHEET_ENGINE_CSS}</style>
<style>
@page { size: ${letter ? 'Letter' : 'A4'}; margin: 0; @top-left { content: none; } @top-right { content: none; } @bottom-left { content: none; } @bottom-right { content: none; } @bottom-center { content: none; } }
@page mqsheet { size: A4; margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } }
@page mqsheetletter { size: Letter; margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } }
html { color-scheme: light; }
html, body { margin: 0; padding: 0; background: #fff; color: #000; font-family: 'Andika', sans-serif; }
body.mq-sheet { min-height: 0; overflow: visible; }
.mq-sheet > .ws-page:last-child { break-after: auto; }
@media screen { body.mq-sheet { background: #d9d9d9; padding: 6mm 0; } }
@media print { body.mq-sheet { background: #fff; padding: 0; } }
</style>
</head>
<body class="mq-sheet">
${html}
<script>(function(){var d=document;function done(){d.documentElement.setAttribute('data-ws-fonts','ready');}
try{if(d.fonts&&d.fonts.ready){d.fonts.ready.then(done,done);}else{done();}}catch(e){done();}})();</script>
</body>
</html>`;
}

/**
 * Build a sheet (the one public entry). Builds run one at a time: the teacher print screen starts
 * a build on every option change, and two builds never interleave their deals (each deal starts in
 * a task of its own, so a build in progress no longer blocks the page - round 9, critic r7 D7-2).
 * The result carries `stats`: the build's time, deals, page checks and cell measurements.
 */
let buildQueue = Promise.resolve();
/** True when a skill id is in SKILLS (a retired id keeps its place there), is an alias of one that is, or is a skill queued
 *  under another category (simple-print.js labelOf names those; an old saved set must still print). */
const skillIdKnown = (k) => (Array.isArray(SKILLS[k.categoryId]) && SKILLS[k.categoryId].some((s) => s && s.v === k.skillId))
    || mergedSkillFor(k.categoryId, k.skillId).aliased || Object.values(SKILLS).some((l) => Array.isArray(l) && l.some((s) => s && s.v === k.skillId));
/**
 * NON-LIVE-ID (critic d2d5 r2, design/status/lf-roles.md; ws-roles-unit): a skill id that is not in SKILLS is refused by name. It
 * used to build anyway - subtraction:sub_50 printed a page titled "Pre-skill check: subtracting sub 50".
 */
function refuseUnknownSkills(refs, where) {
    const bad = [...new Set((refs || []).filter((k) => k && k.categoryId && k.skillId && !skillIdKnown(k)).map((k) => `${k.categoryId}:${k.skillId}`))];
    if (bad.length) throw new Error(`buildSheet: ${bad.join(', ')} ${bad.length > 1 ? 'are not skills' : 'is not a skill'} in SKILLS (${where})`);
}
// (CROSS-GIVEAWAY, lead 2026-11-14: on a role that opens with a worked Model - Guided, the Scripted Model - the
// first chart window shows its answers traced, so it is recorded as a SHOWN window: a later window leaves none of its squares empty)
let _cwShowFirst = false;
// (the lesson part being built - its chart page, teaching sheet and practice pages deal under the same seed: runs keyed apart)
let _cwPart = '';
// (lead ruling (a) 2026-11-14: a band-120 LESSON practice page holds 3 blanks a window - the worked example prints five of the
// ten columns, so 5 a window cannot fill a page without giving an answer away)
let _cwLessonPractice = false;
// (lead ruling (a) 2026-11-14: a Guided page's chart windows hold 3 blanks - a scaffold step below Independent's 5; the role
// overrides the skill's "Numbers to fill in")
let _cwRoleTiles = null;
let _cwModelGaps = '';   // (a short chart's lesson: the Model's answers, never a pupil window's whole answer set)
/** PARTNER-RANGE: does an item beside a short chart's windows (`sk.chartTop`, the chart's last number) stay on the chart, and print
 * no number a window of the page leaves empty? (`chartUse`, the practice page's 1 / 10 more and less, is planned: sentenceAt.) */
const shortGaps = (seen) => new Set([..._cwAll(seen, true)].map((k) => cwParse(k.replace(/:x$/, ''))).filter((w) => w && !w.shows).flatMap((w) => w.gaps));
/** Every grid item a plan prints. */
function walkItems(plan, fn) {
    const walk = (x) => { if (!x || typeof x !== 'object') return; if (x.kind === 'grid') (x.items || []).forEach((it) => it && fn(it)); if (x.content) walk(x.content); (x.contents || []).forEach(walk); (x.parts || []).forEach(walk); };
    for (const pg of (plan && plan.pages) || []) (pg.sections || []).forEach(walk);
}
/** What a short chart's partner asks, by its numbers: "10 + 3 = __" and "10 + __ = 13" are one question. */
function partnerKey(q, sk) {
    const id = q.skillId || sk.skillId, n = Number(q.ans);
    if (id === 'tens_foundation_visual' || sk.skillId === 'tens_foundation_visual') return `partner:tens:${n}`;
    if (sk.skillId === 'teen_compose') return `partner:teen:${Math.max(n, ...(String(q.text || '').match(/\d+/g) || []).map(Number))}`;
    return null;
}
function chartPartnerOk(q, sk, seen) {
    const top = Number(sk.chartTop), ans = Number(q.ans);
    const said = (String(q.text || '').match(/\d+/g) || []).map(Number);
    const value = q.skillId === 'tens_foundation_visual' || sk.skillId === 'tens_foundation_visual' ? ans * 10 : ans;
    if (!(value >= 1 && value <= top) || said.some((v) => v > top)) return false;
    const id = partnerKey(q, sk);
    if (id && (seen.has(id) || (sk.partnerAvoid || []).includes(id))) return false;
    const gaps = shortGaps(seen);
    const given = q.pv && q.pv.kind === 'moreless' ? [q.pv.given] : said.filter((v) => v > 10);
    return !given.some((v) => gaps.has(v));
}
// (critic blanks B2: a lesson's chart-page worked example {key, q}, dealt as the teaching sheet's first main item - its example)
let _cwForceFirst = null;
// (lead ruling (a) 2026-11-14, critic blanks B2: a band-120 LESSON's pupil windows - teaching sheet and practice pages - hold 3
// blanks, on the columns either side of the worked example's five: rows 91-120 hold one shown window and five pupil windows then)
let _cwEdge = false;
// (a lesson on a chart of 20 to 50 at L: 3 blanks a window unless the teacher chose - six windows of 5 passed DN-1's 20 answers a page)
// (and 4 on the four windows of a Mixed page at L, beside the other skill's 2 or 3 answers)
let _cwLessonFew = 0;
// (LESSON-MIXED, lead ruling A11: while a lesson's Mixed page deals, the windows the earlier pages printed - {rows, cols, gaps})
let _cwMixPrior = null;
let _cwMixAsked = null;   // (their gaps)
const cwParse = (k) => { const m = /^cw:([\d.]+):([\d.]+):([\d.]*)(:s)?$/.exec(String(k)); if (!m) return null; const sp = (x) => (x ? x.split('.').map(Number) : []); return { rows: sp(m[1]), cols: sp(m[2]), gaps: sp(m[3]), shows: !!m[4] }; };
const _cwMixOk = (q, seen, k = 0) => {
    const c = _cwMixPrior && chartOfQ(q);
    if (!c) return true;
    const sq = (w) => { const z = new Set(); for (const r of w.rows) for (const k of w.cols) z.add(r * 10 + k + 1); return z; };
    const gs = c.gaps.slice().sort((a, b) => a - b).join(), me = sq(c);
    if (c.gaps.filter((g) => _cwMixAsked.has(g)).length > (k < 200 ? 0 : 1)) return false;
    // (LR-6: no answer twice on the Mixed page - overlapping windows leave a shared square empty in both)
    if ([...seen].some((x) => typeof x === 'string' && x.startsWith('cw:') && cwParse(x).gaps.some((g) => c.gaps.includes(g)))) return false;
    return !_cwMixPrior.some((w) => {
        if (w.gaps.slice().sort((a, b) => a - b).join() === gs) return true;
        const o = sq(w), sh = [...o].filter((x) => me.has(x));
        if (sh.length * 10 < Math.max(o.size, me.size) * 6) return false;
        const a = sh.filter((x) => w.gaps.includes(x)).sort((x, y) => x - y).join(), b = sh.filter((x) => c.gaps.includes(x)).sort((x, y) => x - y).join();
        return !!a && a === b;
    });
};
const _cw120 = (sk) => !!sk && (Number(sk.opts && sk.opts.band) === 120 || (sk.skillId === 'chart_to_120' && !(sk.opts && sk.opts.band)));
const CW_SKILLS = new Set(['composing:hundreds_chart_fill', 'composing:chart_to_120']);
// (the sheet's chart windows across ALL its runs - a lesson deals its anchor and each practice section in runs of their own)
// (keyed by run - its seed and first place - so a run dealt again, a probe then the final deal, replaces its own windows)
const _cwSheet = new Map();
// (`_cwOwnOnly`, a short chart's lesson: each page is a sheet of its own, so a window is judged against its own page's alone)
let _cwOwnOnly = false;
const _cwAll = (seen, all = !_cwOwnOnly) => { if (!all) return new Set([...seen].filter((k) => typeof k === 'string' && k.startsWith('cw:'))); const u = new Set(); for (const ks of _cwSheet.values()) for (const k of ks) u.add(seen.has(k) ? k : cwExt(k)); for (const k of seen) if (typeof k === 'string' && k.startsWith('cw:')) u.add(k); return u; };
export function buildSheet(req = {}) {
    // (not a lesson: its first window is a pupil's; its worked examples are anchor items, kept off the pupil gaps in anchorSet.take)
    _cwShowFirst = !!(req && ['guided', 'scripted-model'].includes(req.role));
    _cwRoleTiles = req && req.role === 'guided' ? 3 : null;
    _cwForceFirst = null;
    _cwModelGaps = '';
    _cwOwnOnly = false;
    _cwLessonFew = 0;
    _cwEdge = false; setChartEdge(false); setChartPageGrid(null); setChartPart(null); setChartPrior(null); setChartLesson(!!(req && req.role === 'lesson'));
    _cwSheet.clear();
    // The DETAILED lesson maker (V22, 2026-10-16): a whole teacher + pupil pack of its own (outside the
    // queue: it builds its pages through buildSheet itself).
    if (req && req.role === 'detailed-lesson') return buildDetailedLesson(req);
    // A lesson asked for by id: its section is the lesson's practice skill with the lesson's option values
    // (a skill the request names is replaced - the lesson record decides, LINK-1).
    if (req && req.role === 'lesson' && req.lessonId) {
        const ref = lessonById(req.lessonId) ? practiceRef(req.lessonId) : null;
        if (!ref) return Promise.reject(new Error(`buildSheet: no lesson "${req.lessonId}" in the library`));
        req = Object.assign({}, req, { lessonId: lessonById(req.lessonId).id, sections: [Object.assign({}, (req.sections || [])[0] || {}, { skills: [ref] })] });
    }
    try {
        refuseUnknownSkills([...(Array.isArray(req && req.sections) ? req.sections : []).flatMap((x) => (x && Array.isArray(x.skills) ? x.skills : [])),
            ...(req && Array.isArray(req.mixedSkills) ? req.mixedSkills : []), ...(req && Array.isArray(req.practiceSheets) ? req.practiceSheets.map((x) => x && x.skill) : [])], 'the request');
    } catch (e) { return Promise.reject(e); }
    // the teacher's page title (lf-roles 2026-11-13): a request without the option goes through exactly as before
    const h = req && req.header;
    const titled = !!(h && typeof h === 'object' && ('titleText' in h || 'titlePos' in h));
    const run = titled
        ? buildQueue.then(async () => {
            const t = await withTitleOption(req);
            const res = await keyedSheet(t.req, buildSheetCounted);
            if (res && typeof res === 'object' && t.fit) res.titleFit = t.fit;
            return res;
        })
        : buildQueue.then(() => keyedSheet(req, buildSheetCounted));
    buildQueue = run.catch(() => {});
    return run;
}

async function buildSheetCounted(req) {
    const s0 = Object.assign({}, BUILD_STATS);
    const t0 = nowMs();
    const r = await buildSheetInner(req);
    if (r && typeof r === 'object') {
        const stats = { ms: Math.round(nowMs() - t0) };
        for (const k of Object.keys(BUILD_STATS)) stats[k] = Math.round(BUILD_STATS[k] - s0[k]);
        r.stats = stats;
    }
    return r;
}

/**
 * Build a sheet, then check that an Auto-count Independent page printed on the pages it was asked
 * for. The page capacity the section is dealt from is an estimate from the measured items; when
 * the rows it dealt really need one page more (dot_array_mult: 4 + 1, the last page three
 * quarters empty - wave 1 lane D, critic 2026-10-02), the count steps down until the sheet is the
 * pages asked for. Nothing else is touched: a teacher's own count, a lesson's pages and every
 * other role keep what they were dealt. A mixed pool's page (Independent, or every letter of More
 * Practice) is filled by `poolPage` instead.
 */
async function buildSheetInner(req = {}) {
    if (morePracticeByLetter(req)) return buildMorePracticeLetters(req);
    if (autoPoolPage(req)) return poolPage(req);
    const r = await buildSheetFill0(req);
    // (round 6, critic r5 D5-5) PG-15: a short last row is never left as an empty area. grid.js
    // re-lays it (class `relaid`) when nothing better exists; before that, an auto single-skill
    // independent page is dealt again from a derived seed (seed + k x 7919, reproducible) at the
    // same count, then one problem fewer, and the first page of whole rows on the pages
    // asked is kept.
    try {
        const secs = Array.isArray(req.sections) ? req.sections : [];
        const asked = ROLE_ALIASES[req.role] || req.role || 'independent';
        const s = secs[0];
        const auto = s && (s.count === undefined || s.count === null || s.count === 'auto' || s.count === '');
        const holed = (x) => /class="ws-cell blankrun|class="ws-grid[^"]*\brelaid\b/.test(String(x.pupilHtml || ''));
        if (req._noReseat || asked !== 'independent' || secs.length !== 1 || (s.skills || []).length !== 1 || !auto || !Array.isArray(r.items) || !holed(r)) return r;
        const wanted = Math.max(1, Math.min(10, Number(s.pages) || 1));
        const n = r.items.length;
        const base = Number.isFinite(Number(req.seed)) ? Number(req.seed) : 0;
        const dupOf = (x) => { const m = new Set(); return (x.items || []).some((it) => { const k = it.sig || it.text; if (m.has(k)) return true; m.add(k); return false; }); };
        const ok = (alt, k) => alt && alt.pageCount <= wanted && !holed(alt) && !dupOf(alt) && alt.items.length === k;
        for (let k = 1; k <= 3; k++) {
            const alt = await buildSheetFill0(Object.assign({}, req, { seed: (base + k * 7919) >>> 0, _noReseat: true }));
            if (ok(alt, n)) return alt;
        }
        for (let d = 1; d <= 1 && n - d >= 2; d++) {
            for (let k = 0; k <= 2; k++) {
                const alt = await buildSheetOnce(Object.assign({}, req, k ? { seed: (base + k * 7919) >>> 0 } : {}, { sections: [Object.assign({}, s, { count: n - d })] }));
                if (ok(alt, n - d)) return alt;
            }
        }
    } catch (e) { /* keep the page as built */ }
    return r;
}

/**
 * Round 8 (critic r6 D6-2): the share of the problem area a sheet's pages fill - the last grid's
 * bottom against the page body, as lint PAGEFILL measures it - the least over every page but the
 * last of a sheet of several (PG-23 lets a last page be short). A lone grid reads its height
 * against its own page (availMm), a page of several grids (a pool's split-off column work,
 * practice.js fineSplit) the `fill` the role records for it; a page that fills by flex is full.
 */
function pageFillOf(x) {
    const pages = (x && x.plan && Array.isArray(x.plan.pages)) ? x.plan.pages : [];
    const judged = pages.length > 1 ? pages.slice(0, -1) : pages;
    let least = 1;
    for (const pg of judged) {
        let f = 1;
        if (typeof pg.fill === 'number') f = pg.fill;
        else {
            const grids = (pg.sections || []).filter((g) => g.kind === 'grid');
            if (grids.length === 1 && grids[0].availMm > 0 && parseFloat(grids[0].height) > 0) f = parseFloat(grids[0].height) / grids[0].availMm;
        }
        least = Math.min(least, f);
    }
    return least;
}

/**
 * Round 8 (critic r6 D6-2 / D6-6): the printed pupil page itself, measured the way lint PAGEFILL
 * and H13 measure it - the pages are laid out in an off-screen host of the app document (the kit's
 * stylesheet is the app's), so a pool deal is judged by what prints, not by the plan's estimate:
 *   fill   the least share of the problem area (first grid's top to the footer) the grids fill,
 *          over every page but the last of a sheet of several
 *   bands  cells whose drawing leaves one empty band of 30 % or more of the cell's height or
 *          width (H13: a narrow fact alone in a half-page cell, a row sized for a taller problem)
 *   over   cells something sticks out of (PG-12, lint L-OVERFLOW)
 * null where there is no DOM (the node unit tests): the plan's fill is used instead.
 */
function pageCheck(html) {
    if (typeof document === 'undefined' || !document.body || !html) return null;
    ensureEngineStyle(document);
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:absolute;left:-30000px;top:0;opacity:0;pointer-events:none;';
    host.innerHTML = html;
    document.body.appendChild(host);
    try {
        const pages = [...host.querySelectorAll('.ws-page')];
        if (!pages.length) return null;
        const shown = (el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden'; };
        let fill = 1, bands = 0, over = 0;
        const banded = [];
        pages.forEach((pg, i) => {
            const grids = [...pg.querySelectorAll('.ws-grid, .ws-gridrows')].filter((g) => g.getBoundingClientRect().height > 0);
            const foot = pg.querySelector('[data-ws-teacher], .ws-foot');
            if (grids.length && foot && !(pages.length > 1 && i === pages.length - 1)) {
                const top = Math.min(...grids.map((g) => g.getBoundingClientRect().top));
                const bot = Math.max(...grids.map((g) => g.getBoundingClientRect().bottom));
                const ft = foot.getBoundingClientRect().top;
                if (ft > top) fill = Math.min(fill, (bot - top) / (ft - top));
            }
            // r12c: lint L-DENSITY SPREAD - per row, the tallest drawing (20 mm or more, the label
            // and the padding left out) against the row's inner height; the median row under half
            // is a page of stretched rows (mixed_multiplication L: a lone row of facts at 86 mm)
            const spreadRows = new Map();
            const topRows = [];
            const lastOfSeveral = pages.length > 1 && i === pages.length - 1;
            for (const c of pg.querySelectorAll('.ws-grid > .ws-cell:not(.blankrun)')) {
                if (c.closest('.mq-anchorgrid') || c.querySelector('[data-ws-anchor]')) continue;
                const cr = c.getBoundingClientRect();
                if (!lastOfSeveral && c.querySelector('[data-ws-label]')) {
                    const ccs = getComputedStyle(c);
                    let t = Infinity, b = -Infinity;
                    for (const d of c.querySelectorAll('*')) {
                        if (d.matches('[data-ws-label], [data-ws-label] *') || !shown(d)) continue;
                        const r = d.getBoundingClientRect();
                        if (!r.height || !r.width || r.height >= cr.height - 1) continue;
                        t = Math.min(t, r.top); b = Math.max(b, r.bottom);
                    }
                    const inner = cr.height - (parseFloat(ccs.paddingTop) || 0) - (parseFloat(ccs.paddingBottom) || 0);
                    if (b > t && inner > 0) {
                        const k = Math.round(cr.top);
                        const row = spreadRows.get(k) || { h: 0, inner: 0 };
                        row.h = Math.max(row.h, (b - t) / PX_PER_MM); row.inner = Math.max(row.inner, inner / PX_PER_MM);
                        spreadRows.set(k, row);
                    }
                }
                // PG-12: nothing sticks out of its cell (lint L-OVERFLOW's 0.75 px)
                for (const d of c.querySelectorAll('*')) {
                    if (!shown(d)) continue;
                    const r = d.getBoundingClientRect();
                    if (r.width && r.height && Math.max(r.right - cr.right, cr.left - r.left, r.bottom - cr.bottom, cr.top - r.top) > 0.75) { over++; break; }
                }
                if (cr.height < 12 * PX_PER_MM || cr.width < 12 * PX_PER_MM) continue;
                const cs = getComputedStyle(c);
                const inner = { t: cr.top + parseFloat(cs.paddingTop), b: cr.bottom - parseFloat(cs.paddingBottom), l: cr.left + parseFloat(cs.paddingLeft), r: cr.right - parseFloat(cs.paddingRight) };
                let box = null;
                for (const d of c.querySelectorAll('*')) {
                    if (!shown(d) || d.closest('[data-ws-label], .ws-letter, .ws-tab, .ws-modeltab, .ws-legacy-answer')) continue;
                    const ds = getComputedStyle(d);
                    if (ds.position === 'absolute') continue;
                    const r = d.getBoundingClientRect();
                    if (!r.width || !r.height) continue;
                    if (d.children.length && !(typeof SVGElement !== 'undefined' && d instanceof SVGElement) && !d.textContent.trim() && !/^(svg|img|canvas)$/i.test(d.tagName)
                        && !(parseFloat(ds.borderTopWidth) || parseFloat(ds.borderBottomWidth))) continue;
                    box = box ? { t: Math.min(box.t, r.top), b: Math.max(box.b, r.bottom), l: Math.min(box.l, r.left), r: Math.max(box.r, r.right) } : { t: r.top, b: r.bottom, l: r.left, r: r.right };
                }
                if (!box) continue;
                // CL-4b (owner 2026-10-23, Lane D port): under a cell that starts at the top of its box the band
                // below the problem is writing room, not a sizing error - judged as lint L-DENSITY H13 does
                // today: the band above it, and (H13-ROW, after the loop) the band below against its row's.
                const topCell = cs.justifyContent === 'flex-start' && !c.hasAttribute('data-ws-writeabove') && !c.querySelector('[data-ws-writeabove]');
                const vBand = topCell ? Math.max(box.t - inner.t, 0) : Math.max(box.t - inner.t, inner.b - box.b, 0);
                const hBand = Math.max(box.l - inner.l, inner.r - box.r, 0);
                if (vBand >= 0.29 * cr.height || hBand >= 0.29 * cr.width) {
                    bands++;
                    banded.push(`${c.getAttribute('data-ws-cell') || '?'} ${vBand >= 0.29 * cr.height ? 'v' : 'h'}${Math.round(100 * Math.max(vBand / cr.height, hBand / cr.width))}%`);
                } else if (topCell) topRows.push({ c, top: cr.top, H: cr.height, below: Math.max(inner.b - box.b, 0) });
            }
            for (const a of topRows) {
                const row = topRows.filter((b) => b !== a && Math.abs(b.top - a.top) <= PX_PER_MM && Math.abs(b.H - a.H) <= PX_PER_MM);
                if (!row.length) continue;
                const excess = a.below - Math.min(...row.map((b) => b.below));
                if (excess >= 0.29 * a.H) { bands++; banded.push(`${a.c.getAttribute('data-ws-cell') || '?'} row${Math.round((100 * excess) / a.H)}%`); }
            }
            const fills = [...spreadRows.values()].filter((r) => r.h >= 20).map((r) => r.h / r.inner).sort((a, b) => a - b);
            if (fills.length) {
                const med = fills[Math.floor((fills.length - 1) / 2)];
                if (med < 0.51) { bands++; banded.push(`spread ${Math.round(med * 100)}%`); }
            }
        });
        return { fill, bands, over, banded };
    } catch (e) {
        return null;
    } finally {
        host.remove();
    }
}

/**
 * A pool page's quality for the fill below: its printed fill and H13 bands (pageCheck), else the
 * plan's fill with no band count. `ok`: the page reaches the PAGEFILL floor with no band. The key
 * is laid out only for a pupil page that passes (round 9: a deal that fails on its pupil page
 * needs no key to say so).
 */
function poolQuality(x) {
    const t0 = nowMs();
    try {
        const m = x && x.pupilHtml ? pageCheck(x.pupilHtml) : null;
        BUILD_STATS.checks++;
        const pupilOk = !!m && m.fill >= POOL_FILL_FLOOR && m.bands + m.over === 0;
        const k = pupilOk && x.keyHtml ? pageCheck(x.keyHtml) : null;
        if (k) BUILD_STATS.checks++;
        const fill = m ? m.fill : pageFillOf(x) - 0.02;
        // a band or an overflow on the pupil page, or an overflow on its key (a key's answer drawn
        // wider than the pupil's empty slot), is a fault of this deal
        const bands = m ? m.bands + m.over + (k ? k.over : 0) : 0;
        return { fill, bands, banded: m ? m.banded : [], ok: fill >= POOL_FILL_FLOOR && bands === 0 };
    } finally {
        BUILD_STATS.checkMs += nowMs() - t0;
    }
}

/** r12d: the pool page's whole-row fill (buildSheetOnce): `used` when it added a row, `off` to build a deal without it. */
const ROW_FILL = { used: false, off: false };
/** PAGEFILL (RUBRIC H13): an Auto pool page leaves no strip over a fifth of its problem area. */
const POOL_FILL_FLOOR = 0.81;   // measured on the printed page (pageCheck): 1 % of margin over the lint's 80 %
/** A review page deals at least this many problems where a deal on the page allows it: one 12 x 12
 *  chart alone (or a chart and one fact) is a page of one kind, not a review (LESSONS L2). */
const POOL_MIN_ITEMS = 3;
/**
 * Round 9 (critic r7 D7-2): the search is a FIXED budget of deals, never a wall-clock limit, so the
 * same request always prints the same page. Each deal now costs about 0.1-0.3 s in this container
 * (batched, remembered cell measures), and a deal fills far more often (the slot redraw and the
 * column-work group in buildSheetDeal), so a passing deal is found within the first few: measured
 * over 1000 pool builds (5 pools x S/L x Independent/More Practice x 50 seeds) the latest was deal
 * 11, and ws-sheet-timing holds the build to p90 <= 5 s, max <= 10 s.
 */
const POOL_DEALS = 16;
/** D7-3: a page whose deals all failed is never kept with a band, a strip or under three problems
 *  while this many deals in all have not been tried (a re-laid short row is the only fault kept). */
const POOL_DEALS_WIDE = 28;
/** How many redraws one deal's fill may take for slots whose next problem does not fit. */
const POOL_SLOT_TRIES = 6;

/** Is this request an Auto-count page of ONE mixed pool (mixed_*, *_all): an Independent page, or
 *  one letter of a More Practice pool page (`_mpLetter`, buildMorePracticeLetters)? */
function autoPoolPage(req) {
    const asked = ROLE_ALIASES[req.role] || req.role || 'independent';
    const secs = Array.isArray(req.sections) ? req.sections : [];
    const s = secs[0];
    if (!(asked === 'independent' || (asked === 'more-practice' && req._mpLetter)) || secs.length !== 1 || !s || (s.skills || []).length !== 1) return false;
    if (!(s.count === undefined || s.count === null || s.count === 'auto' || s.count === '')) return false;
    const id = String(s.skills[0].skillId || '');
    return isMixedMetaSkill(id) || /_all$/.test(id);
}

/** A More Practice request of ONE skill, Auto count, no worked examples: its letters are dealt one by one. */
function morePracticeByLetter(req) {
    const asked = ROLE_ALIASES[req.role] || req.role;
    if (asked !== 'more-practice' || req._mpLetter || (req.anchors && req.anchors !== 'off')) return false;
    const secs = Array.isArray(req.sections) ? req.sections : [];
    const s = secs[0];
    if (secs.length !== 1 || !s || (s.skills || []).length !== 1) return false;
    return s.count === undefined || s.count === null || s.count === 'auto' || s.count === '';
}

/** How many derived deals a single-skill More Practice letter tries before it keeps its best. */
const LETTER_DEALS = 4;

/**
 * Round 9 (orchestrator, after critic r7 D7-1): a single-skill More Practice letter is dealt as
 * the Independent page is (buildSheetFill0: the count fills the page, whole rows, the skill's
 * distinct problems), under the letter's own seed - never from the FIRST letter's sample, which let
 * a later letter dealt taller problems (dot arrays) run onto a second side. A letter that still
 * prints on two sides or fails the printed-page check is dealt again from a derived seed (seed +
 * k x 7919, reproducible), LETTER_DEALS deals at most; the best is kept: one side first.
 */
async function letterPage(req) {
    const base = Number(req.seed) >>> 0;
    const blank = (x) => /class="ws-cell blankrun/.test(String(x.pupilHtml || ''));
    const dupOf = (x) => { const m = new Set(); return (x.items || []).some((it) => { const k = it.sig || it.text; if (m.has(k)) return true; m.add(k); return false; }); };
    const rank = (x, q) => [x.pageCount <= 1 ? 1 : 0, blank(x) || dupOf(x) ? 0 : 1, -q.bands, q.fill >= POOL_FILL_FLOOR ? 1 : 0, q.fill];
    const better = (a, b) => { for (let i = 0; i < a.length; i++) { const t = i === a.length - 1 ? 0.01 : 0; if (a[i] > b[i] + t) return true; if (a[i] < b[i] - t) return false; } return false; };
    let best = null, bestRank = null;
    const tried = [];
    for (let k = 0; k < LETTER_DEALS; k++) {
        const x = await buildSheetFill0(Object.assign({}, req, { seed: k ? (base + k * 7919) >>> 0 : base }));
        if (!x || !Array.isArray(x.items)) continue;
        await nextTask();
        const q = poolQuality(x);
        tried.push(`${k}:${x.items.length}/${x.pageCount}p/${q.fill.toFixed(2)}${q.bands ? `/b${q.bands}` : ''}`);
        if (x.pageCount <= 1 && q.ok && !blank(x) && !dupOf(x)) { x.pool = { deal: k, passed: true, tried }; return x; }
        const rk = rank(x, q);
        if (!best || better(rk, bestRank)) { best = x; bestRank = rk; best.pool = { deal: k, passed: false, tried }; }
    }
    return best;
}

/**
 * Round 9 (critic r7 D7-1 [CRITICAL]): More Practice is the teacher print screen's default page
 * type, and a mixed pool there printed ONE problem a page on 11 of 20 seeds - its letters were
 * dealt from the first letter's probe capacity (a 12 x 12 chart in the probe made it 1) and the
 * Independent page's fill never ran. Every letter is now a pool page of its own: dealt under its
 * own seed (letterSeed, PT-MPR-2, so Practice C reprints the same whatever else prints with it),
 * filled and checked exactly as an Independent pool page, and the letters are joined into one
 * sheet in order (each keeps its own header, Score and "1/1" footer, PT-MPR-1).
 */
async function buildMorePracticeLetters(req) {
    const s = req.sections[0];
    const asked = Array.isArray(req.letters) ? req.letters.map((l) => String(l).toUpperCase()).filter((l) => l.length === 1 && LETTERS.includes(l)) : [];
    const letters = asked.length ? asked : LETTERS.slice(0, Math.max(1, Math.min(LETTERS.length, Number(s.pages) || 1))).split('');
    const seed = Number.isFinite(Number(req.seed)) && req.seed !== null && req.seed !== '' ? (Number(req.seed) >>> 0) : (Math.floor(Math.random() * 900000) + 100000);
    const parts = [];
    const pool = autoPoolPage(Object.assign({}, req, { role: 'independent' }));
    for (const L of letters) {
        const one = Object.assign({}, req, { seed, letters: [L], _mpLetter: true });
        parts.push(await (pool ? poolPage(one) : letterPage(one)));
    }
    return mergeLetterSheets(parts, seed);
}

/** Join single-letter More Practice sheets into one (the shape buildSheetOnce returns). */
function mergeLetterSheets(parts, seed) {
    if (parts.length === 1) return parts[0];
    const renumber = (html) => { let i = 0; return html.replace(/(<section class="ws-page [^"]*" )data-ws-page="\d+"/g, (m, a) => `${a}data-ws-page="${++i}"`); };
    const sheets = parts.flatMap((p) => (p.plan && p.plan.sheets && p.plan.sheets.length ? p.plan.sheets : [p.plan]).filter(Boolean));
    const first = parts[0];
    const plan = Object.assign({}, first.plan, {
        pages: sheets.flatMap((sh) => sh.pages || []),
        sheets,
        meta: Object.assign({}, first.plan && first.plan.meta, {
            letters: sheets.map((sh) => sh.meta && sh.meta.letter),
            items: parts.reduce((a, p) => a + p.items.length, 0),
            scoreOutOf: sheets.map((sh) => sh.meta && sh.meta.scoreOutOf),
            pages: sheets.reduce((a, sh) => a + (sh.pages || []).length, 0),
            notes: [...new Set(parts.flatMap((p) => (p.plan && p.plan.meta && p.plan.meta.notes) || []))],
        }),
    });
    const pageCount = parts.reduce((a, p) => a + p.pageCount, 0);
    const notes = [...new Set(parts.flatMap((p) => p.notes || []))];
    // The per-page lists travel too (r11, merge of the answer-key options): arrangeKey orders and
    // restyles the key from pupilPages / keyPages / keyPlans, so letter B's pages must be in them
    // (they held letter A's alone), numbered through the sheet as pupilHtml is.
    const renumberList = (list) => { let i = 0; return list.map((h) => String(h).replace(/(<section class="ws-page [^"]*" )data-ws-page="\d+"/g, (m, a) => `${a}data-ws-page="${++i}"`)); };
    const pagesOf = (p, k) => (Array.isArray(p[k + 'Pages']) ? p[k + 'Pages'] : (p[k + 'Html'] ? [p[k + 'Html']] : []));
    return Object.assign({}, first, {
        pupilHtml: renumber(parts.map((p) => p.pupilHtml).join('\n')),
        keyHtml: renumber(parts.map((p) => p.keyHtml || '').filter(Boolean).join('\n')),
        pupilPages: renumberList(parts.flatMap((p) => pagesOf(p, 'pupil'))),
        keyPages: renumberList(parts.flatMap((p) => pagesOf(p, 'key'))),
        keyPlans: parts.flatMap((p) => p.keyPlans || (p.plan ? [p.plan] : [])),
        pageCount,
        keyPageCount: parts.reduce((a, p) => a + (p.keyPageCount || 0), 0),
        fits: Object.assign({}, first.fits, { pages: pageCount }),
        items: parts.flatMap((p) => p.items),
        gaps: parts.flatMap((p) => p.gaps || []),
        narrowCells: parts.reduce((a, p) => a + (p.narrowCells || 0), 0),
        notes,
        seed,
        plan,
        pool: parts.map((p) => p.pool).filter(Boolean),
    });
}

/**
 * Round 8 (critic r6 D6-2) and round 9 (critic r7 D7-1, D7-2, D7-3): an Auto pool page that fills
 * its page. A deal is dealt from derived seeds (seed + k x 7919, the same derivation as everywhere
 * else, so the same request always prints the same page) and judged on its PRINTED pupil page
 * (pageCheck: the PAGEFILL floor, no H13 band, nothing out of its cell), the key laid out only for
 * a pupil page that passes. The first deal that passes and holds at least POOL_MIN_ITEMS problems in
 * whole rows is kept. Round 9 makes this cheap and bounded: every deal starts in a task of its own
 * (the page stays live), a deal fills its slots far more often, and the search stops after
 * POOL_DEALS deals - a deterministic budget, never a clock. When no deal passes, the deal kept is
 * the best by the lint's own order: no band and the floor reached first.
 */
async function poolPage(req) {
    const asked = ROLE_ALIASES[req.role] || req.role || 'independent';
    const s = req.sections[0];
    const wanted = asked === 'more-practice' ? 1 : Math.max(1, Math.min(10, Number(s.pages) || 1));
    const base = Number.isFinite(Number(req.seed)) && req.seed !== null && req.seed !== '' ? (Number(req.seed) >>> 0) : (Math.floor(Math.random() * 900000) + 100000);
    // a bordered empty run is never kept; a re-laid short last row (grid.js `relaid`) is taken
    // only when no deal gives whole rows that fill the page
    const blank = (x) => /class="ws-cell blankrun/.test(String(x.pupilHtml || ''));
    const relaid = (x) => /class="ws-grid[^"]*\brelaid\b/.test(String(x.pupilHtml || ''));
    const dupOf = (x) => { const m = new Set(); return (x.items || []).some((it) => { const k = it.sig || it.text; if (m.has(k)) return true; m.add(k); return false; }); };
    // the better of two pages: no H13 band or overflow, then the floor reached, then enough
    // problems for a review, then whole rows, then the fuller
    const rank = (x, q) => [-q.bands, q.fill >= POOL_FILL_FLOOR ? 1 : 0, Math.min(x.items.length, POOL_MIN_ITEMS), relaid(x) ? 0 : 1, q.fill];
    const better = (a, b) => { for (let i = 0; i < a.length; i++) { const t = i === a.length - 1 ? 0.01 : 0; if (a[i] > b[i] + t) return true; if (a[i] < b[i] - t) return false; } return false; };
    let first = null, best = null, bestRank = null, bestK = -1, seenMax = 0;
    const tried = [];
    // the lint's own faults: an H13 band or an overflow, a strip under the floor, under three problems
    const clean = (rk) => !!rk && rk[0] === 0 && rk[1] === 1 && rk[2] >= POOL_MIN_ITEMS;
    for (let k = 0; k < POOL_DEALS_WIDE; k++) {
        if (k >= POOL_DEALS && clean(bestRank)) break;
        const dealReq = Object.assign({}, req, { seed: k ? (base + k * 7919) >>> 0 : base });
        ROW_FILL.used = false;
        let x = await buildSheetOnce(dealReq);
        // r12d: the whole-row fill counts its page from the layout's estimate; when the row it
        // added runs the deal onto another page, the same deal is built again without it (one
        // build, never a lost deal: mixed_multiplication S More Practice tried 17 deals)
        if (ROW_FILL.used && x && x.pageCount > wanted) {
            ROW_FILL.off = true;
            try { x = await buildSheetOnce(dealReq); } finally { ROW_FILL.off = false; }
        }
        if (!first) first = x;
        if (!x || !Array.isArray(x.items) || x.pageCount > wanted || blank(x) || dupOf(x)) { tried.push(`${k}:invalid`); continue; }
        await nextTask();
        const q = poolQuality(x);
        tried.push(`${k}:${x.items.length}/${q.fill.toFixed(2)}${q.bands ? `/b${q.bands}` : ''}${relaid(x) ? '/relaid' : ''}`);
        // r12d (PG-20 / DN-2): a passing deal is kept only when it holds at least half the problems
        // the fullest valid deal of this page showed it can hold (mixed_addition M More Practice:
        // letter A kept a 3-problem deal after a 7-problem one)
        seenMax = Math.max(seenMax, x.items.length);
        if (q.ok && x.items.length >= POOL_MIN_ITEMS && !relaid(x) && 2 * x.items.length >= seenMax) { x.pool = { deal: k, passed: true, tried }; return x; }
        const rk = rank(x, q);
        if (!best || better(rk, bestRank)) { best = x; bestRank = rk; bestK = k; }
    }
    const out = best || first;
    if (out) out.pool = { deal: best ? bestK : 0, passed: false, tried };
    return out;
}

async function buildSheetFill0(req = {}) {
    const r = await buildSheetOnce(req);
    try {
        const asked = ROLE_ALIASES[req.role] || req.role || 'independent';
        const secs = Array.isArray(req.sections) ? req.sections : [];
        // (round 9) one letter of a single-skill More Practice page is filled as an Independent page
        if (!(asked === 'independent' || (asked === 'more-practice' && req._mpLetter)) || secs.length !== 1 || (secs[0].skills || []).length !== 1 || !Array.isArray(r.items)) return r;
        const s = secs[0];
        if (s.count !== undefined && s.count !== null && s.count !== 'auto' && s.count !== '') return r;
        const wanted = Math.max(1, Math.min(10, Number(s.pages) || 1));
        if (!(r.pageCount > wanted)) {
            // FILL THE COUNT FIRST (critic 2026-10-03, RUBRIC C3): the capacity estimate can stop short
            // (dot_array_mult L dealt 3 problems where 5 stand), and the rows were then stretched to
            // share the page. One more problem at a time is tried while the sheet stays on the
            // pages asked for, the rows measured as dealt, so the page holds what it can.
            let best = r;
            // never past the page ceiling the gate holds a page to (12.3 dense capacity: 30 / 20 / 12
            // standard problems at S / M / L): the fill never adds past it
            const sz = String(req.size || 'M').toUpperCase();
            // (critic r8 D8-2) and never past the skill's own owner ceiling (PAGE_CAP)
            const ceil = () => Math.min(({ S: 30, M: 20, L: 12 })[sz] || 12, pageCapOf(s, sz));
            // A count that leaves a bordered empty run after the last problem (grid.js blankRun) is
            // a hole on the page (critic 2026-10-03: mixed_multiplication L, a lone area model
            // beside an empty cell): the largest count without one is kept, stepping back one
            // problem when the counts tried all leave one.
            // (round 6: grid.js re-lays a short last row - class `relaid` - so no hole prints; whole rows
            // of the skill's own problems are still preferred, so a re-laid page counts here too)
            const hole = (x) => /class="ws-cell blankrun|class="ws-grid[^"]*\brelaid\b/.test(String(x.pupilHtml || ''));
            // the share of a lone grid's page its rows fill (first page; 1 when not measured)
            const fillOf = (x) => {
                const pg = x.plan && x.plan.pages && x.plan.pages[0];
                const grids = pg ? pg.sections.filter((g) => g.kind === 'grid') : [];
                if (grids.length !== 1 || !(grids[0].availMm > 0)) return 1;
                // (a grid that fills its page by flex carries no height: it fills it)
                if (grids[0].height === '' || grids[0].height === undefined) return 1;
                return (parseFloat(grids[0].height) || 0) / grids[0].availMm;
            };
            // A single-skill page never prints the same problem twice (round 4 D-B: add_sub_10s S
            // dealt 22 from a pool of 20 facts): the fill stops at the skill's distinct problems.
            const dup = (x) => { const m = new Set(); return (x.items || []).some((it) => { const k = it.sig || it.text; if (m.has(k)) return true; m.add(k); return false; }); };
            const noStretchPage = (x) => (x.items || []).length > 0 && x.items.every((it) => it && it.noStretch);
            const exampleCount = (x) => ((x.anchors && x.anchors.examples) || []).length;
            const tried = [r];
            for (let k = 0; k < 4 && best.items.length < 40 && best.items.length + 1 <= ceil() * wanted; k++) {
                const more = await buildSheetOnce(Object.assign({}, req, { sections: [Object.assign({}, s, { count: best.items.length + 1 })] }));
                if (!(more.pageCount <= wanted) || more.items.length <= best.items.length) break;
                if (dup(more) && !dup(best)) break;
                // (examples asked for: a problem more never uses up the last one left to show - mult_three_missing_factor at L printed
                // 8 problems and no example, and the note still said the example stands above them)
                if (exampleCount(best) && !exampleCount(more)) break;
                // (critic r8 D8-4) one problem more never trades a filled page for a strip (missing_add_sub
                // M: 16 in 2 x 8 at 93 % grew to 18 in 3 x 6 at 72 %)
                if (fillOf(best) >= 0.85 && fillOf(more) < 0.85) break;
                best = more;
                tried.push(more);
            }
            // A page held short by the skill's own pool (no more distinct problems) and leaving a
            // strip under its rows is laid in fewer, wider columns: the same distinct problems in
            // more rows fill the page (round 4 D-B: add_sub_10s S, 18 facts in 3 x 6 over a 40 %
            // strip; 20 in 2 x 10 fill it). Only whole rows, no repeat, still one page.
            if (!req._noReseat && (s.columns === undefined || s.columns === null || s.columns === 'auto')) {
                const capped = (hole(best) || fillOf(best) < 0.85) && (dup(best) || (best.items.length < ceil() * wanted && await (async () => {
                    const more = await buildSheetOnce(Object.assign({}, req, { sections: [Object.assign({}, s, { count: best.items.length + 1 })] }));
                    return dup(more) || more.items.length <= best.items.length;
                })()));
                // Fewer, longer columns for the distinct problems the skill can give (the page
                // is held short by its own pool): the fullest whole-row layout on the pages asked.
                const relay = async (pick0) => {
                    const c0 = Number(best.fits && best.fits.cols) || 1;
                    let pick = pick0, pickFill = pick ? fillOf(pick) : 0;
                    // (a bare div_facts page never re-lays in fewer, wider columns: its narrow facts would leave a 30 % band
                    // beside them, ws-empty-band EB-SIDE - it keeps its columns and its unstretched rows)
                    // (nor does a page of `noStretch` templates - arrays, arrays-turn, count-row, answered in place: lead ruling
                    // 2026-11-12 (b) keeps its rows to what they hold and the spare height under the grid, so its fill is not
                    // short; lf-ops-props r4b: arrays_groups independent L fell from 4 problems in 2 columns to 3 in 1, a 31 %
                    // band beside each array)
                    // (nor a section whose footprints say `keepCols` - pv compare, lf-placevalue compare round: rows held to their ink; the spare
                    // height stays under the grid)
                    const keepCols = (best.items || []).length > 0 && best.items.every((it) => !!(it && it.keepCols));
                    const cMin = divFactsPlainSection(s) || noStretchPage(best) || keepCols ? c0 : 1;
                    for (let c = c0; c >= cMin; c--) {
                        for (let n = best.items.length + c; n >= Math.max(c, best.items.length - 2 * c); n--) {
                            if (n % c || n > ceil() * wanted) continue;
                            const alt = await buildSheetOnce(Object.assign({}, req, { sections: [Object.assign({}, s, { count: n, columns: c, freeRows: true })] }));
                            if (alt.pageCount > wanted || dup(alt) || hole(alt) || alt.items.length !== n || Number(alt.fits && alt.fits.cols) !== c) continue;
                            const f = fillOf(alt);
                            if (f > 1.001) continue;
                            const better = !pick || (pickFill < 0.85 && f > pickFill + 0.02) || (f >= 0.85 && alt.items.length > pick.items.length);
                            if (better) { pick = alt; pickFill = f; }
                            break;
                        }
                        if (pickFill >= 0.85) break;
                    }
                    return pick;
                };
                if (capped) {
                    const pick = await relay(hole(best) || dup(best) ? null : best);
                    if (pick) return pick;
                } else if (!hole(best) && !dup(best) && fillOf(best) < 0.85) {
                    // A page that still has distinct problems to give and leaves a strip under
                    // its rows (round 4 D-D: missing_mult_div L, 2 x 8 over a 16 % strip where a
                    // ninth row stands) takes whole rows more in the same columns while the page
                    // holds them: two columns then take any row count, not only CL-2's 2/3/4/5/8.
                    // A row that repeats a problem is dealt again from a derived seed (seed +
                    // k x 7919, reproducible); when no deal gives the row without a repeat, the
                    // pool caps the page and it is re-laid in fewer columns (round 5 follow-up:
                    // number_families_mult_med S, 9 in 3 x 3 over a 30 % strip).
                    const c0 = Number(best.fits && best.fits.cols) || 1;
                    const base = Number.isFinite(Number(req.seed)) ? Number(req.seed) : 0;
                    let pick = best, pickFill = fillOf(best), poolCapped = false;
                    for (let n = best.items.length + c0; n <= best.items.length + 3 * c0 && n <= Math.max(ceil(), best.items.length + 2 * c0) * wanted && n <= pageCapOf(s, sz) * wanted; n += c0) {
                        let alt = null;
                        for (let k = 0; k <= 3; k++) {
                            const a1 = await buildSheetOnce(Object.assign({}, req, k ? { seed: (base + k * 7919) >>> 0 } : {}, { sections: [Object.assign({}, s, { count: n, columns: c0, freeRows: true })] }));
                            if (!dup(a1)) { alt = a1; break; }
                        }
                        if (!alt) { poolCapped = true; break; }
                        if (alt.pageCount > wanted || hole(alt) || alt.items.length !== n) break;
                        const f = fillOf(alt);
                        if (f > 1.001 || f <= pickFill) break;
                        pick = alt; pickFill = f;
                    }
                    // (critic r8 D8-4) a page the same columns cannot fill - its ceiling stops the
                    // rows (missing_add_sub M: 18 in 3 x 6 over a 29 % strip, DN-1 holds 20) - is laid
                    // in fewer, longer columns too, whether the pool or the ceiling stopped it
                    if (pickFill < 0.85) return relay(pick);
                    return pick;
                }
            }
            if (!hole(best) || req._noReseat) return best;
            const whole = tried.filter((x) => !hole(x) && x.items.length >= best.items.length).sort((a, b) => b.items.length - a.items.length)[0];
            if (whole) return whole;
            // Dropping the lone problem leaves a strip under the rows (PAGEFILL), so the page is
            // dealt again from a derived seed (seed + k x 7919, reproducible: the same request
            // always lands on the same deal) until one fills its rows with as many problems.
            const base = Number.isFinite(Number(req.seed)) ? Number(req.seed) : 0;
            const alts = [];
            for (let k = 1; k <= 4; k++) {
                const alt = await buildSheetInner(Object.assign({}, req, { seed: (base + k * 7919) >>> 0, _noReseat: true }));
                if (!hole(alt) && alt.pageCount <= wanted && alt.items.length >= best.items.length && (alt.narrowCells || 0) <= (best.narrowCells || 0)) return alt;
                alts.push(alt);
            }
            // (round 6, critic r5 D5-5) no deal gives whole rows at this count: a deal of whole rows
            // one problem shorter is taken before the re-laid last row (grid.js `relaid`), which
            // stretches one problem across a row it was not drawn for
            let shorter = alts.find((alt) => !hole(alt) && alt.pageCount <= wanted && alt.items.length >= best.items.length - 1);
            for (let d = 1; !shorter && d <= 2 && best.items.length - d >= 2; d++) {
                const alt = await buildSheetOnce(Object.assign({}, req, { sections: [Object.assign({}, s, { count: best.items.length - d })] }));
                if (!hole(alt) && alt.pageCount <= wanted && alt.items.length === best.items.length - d) shorter = alt;
            }
            return shorter || best;
        }
        let n = r.items.length, best = r;
        for (let k = 0; k < 8 && n > 1 && best.pageCount > wanted; k++) {
            n -= 1;
            best = await buildSheetOnce(Object.assign({}, req, { sections: [Object.assign({}, s, { count: n })] }));
        }
        // (round 6, critic r5 D5-5) the count that fits the pages asked can leave a short last row
        // (re-laid by grid.js, or a blank run): a deal from a derived seed, else one or two
        // problems fewer in whole rows, is taken first
        const holed = (x) => /class="ws-cell blankrun|class="ws-grid[^"]*\brelaid\b/.test(String(x.pupilHtml || ''));
        if (best.pageCount <= wanted && holed(best) && !req._noReseat) {
            const base = Number.isFinite(Number(req.seed)) ? Number(req.seed) : 0;
            for (let k = 1; k <= 3; k++) {
                const alt = await buildSheetOnce(Object.assign({}, req, { seed: (base + k * 7919) >>> 0, sections: [Object.assign({}, s, { count: n })] }));
                if (alt.pageCount <= wanted && !holed(alt) && alt.items.length === n) return alt;
            }
            for (let d = 1; d <= 2 && n - d >= 2; d++) {
                const alt = await buildSheetOnce(Object.assign({}, req, { sections: [Object.assign({}, s, { count: n - d })] }));
                if (alt.pageCount <= wanted && !holed(alt) && alt.items.length === n - d) return alt;
            }
        }
        return best;
    } catch (e) {
        return r;
    }
}

export default { buildSheet, sheetDocument };

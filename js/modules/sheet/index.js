// js/modules/sheet/index.js
// The public surface of the sheet kit.
//
// This is the ONLY import path the rest of the app should use. Importing it also registers
// every cell template exactly once (SCC-T2), because `cells/*.js` register on module load.
//
// The kit is pure (SCC-01): it writes nothing to `window`, imports no app module, touches no
// DOM and never calls `Math.random`. Anything it needs from a higher layer is injected.
//
// Nothing in the app imports this yet. The only consumer today is the dev gallery at
// `tests/dev-pages/ws-gallery.html`.

/* -------------------------------------------------------------------------- tokens */
export {
    INK, LESSON_ACCENT, STROKE, STROKE_WIDTHS, DASH, HATCH,
    PAPER, DEFAULT_PAPER, PAGE_CHROME,
    SIZES, SIZE_IDS, DEFAULT_SIZE, OFFERED_SIZES, offeredSize, COMPACT_LABEL,
    LOOKS, LOOK_IDS, DEFAULT_LOOK,
    FACT_TRACK_EM, FACT_TRACKS,
    MINUS, TIMES, DIV, opGlyph,
    EM_MM, trackMm, trackEmFor, trackFloorMm, SEPARATOR_EM,
    FACT_LADDER, FACT_AUTO_COLS, FACT_PROBE_COLS, FACT_PROBE_XL_PT, FACT_CELL_H_MM,
    factDigitPt, factCellHMm,
    TAB_LADDER, factTab, tabWidthFactor, MODEL_TAB_W_MM, DAY_TAB_H_MM, LABEL_STYLES,
    blankWidth, MIN_BLANK_MM, SLOT, SHAPES,
    PERMITTED_GRIDS, STRETCH_CAP, MIN_FREE_CELL_AREA,
    resolveCtx, metricsFor,
} from './tokens.js';

/* ---------------------------------------------------------------------------- cell */
export {
    esc, label, defaultLabelStyle, tabStepFor, tabSideMm,
    cell, cutLine, blank, line, box, circle, check, unknownBox,
    renderCellBox, gradeSlots, markWriteAbove, WRITE_ABOVE, ebItemOf,
} from './cell.js';

/* --------------------------------------------------------------------------- frame */
export {
    headerFields, strandTab, pageTitle, pageHeader, HEADER_DEFAULTS, TITLE_POSITIONS, pageFooter, page, doc,
    instruction, BAND_LABELS, band, sayBand, steps, story, sideStrip, withStrip,
} from './frame.js';

/* ---------------------------------------------------------------------------- grid */
export {
    grid, blankRun, dayBand, rowsForSection, stretchCapFor, spanFor, widthWithStrip, isPermittedGrid,
} from './grid.js';

/* ------------------------------------------------------------------------ registry */
export {
    register, registerCell, getCell, hasCell, listCells, resolveTemplate,
    renderCell, cellAnswerKey, cellFootprint, cellInputs, cellGridItem, coverage, FALLBACK,
    cellMinSize, sizeFloor, SIZE_ORDER,
} from './registry.js';

/* ----------------------------------------------------------------------------- rng */
export { rng, int, pick, shuffle, deriveSeed } from './rng.js';

/* ---------------------------------------------------------------------- the mixed order */
export { interleave, dealCounts, turnsOf, runsOf, capsOf, factOf, factFamily, pageRepeats } from './interleave.js';

/* ------------------------------------------------------------------------ contract */
// The Skill Cell Contract: the provider registry, the controlled instruction library and the
// coverage judgement. Importing this barrel also loads `adapters.js`, which installs the six
// default adapters and registers the `legacy` cell template.
export {
    CONTRACT_MEMBERS, OPTIONAL_MEMBERS,
    INSTRUCTION_LIBRARY, JUDGE_LABELS, PRINT_VERBS, BANNED_INSTRUCTION_WORDS,
    instructionFor, instructionKeyOf, isLibraryInstruction, toScreenInstruction, lintInstruction,
    registerSkill, getProvider, hasProvider, listProviders, roleOptions,
    installDefaultAdapters, defaultAdapters, adaptersInstalled,
    QUALITY, coverageFor, summariseCoverage, worstOffenders,
} from './contract.js';

/* ------------------------------------------------------------------------ adapters */
export {
    installLegacyAdapters, installedLegacy, resetLegacyAdapters, legacyDeps,
    defaultRenderCell, defaultWorkedSteps, defaultWrongAnswer,
    defaultStrings, defaultFootprint, defaultOptions, ownOptionCount, legacyReadFig,
} from './adapters.js';

/* ------------------------------------------------- cell templates (register on load) */
export { stack, stackTabStep, stackAnswerSlot, needsRegroup, stackRegroups, stackCarryTop } from './cells/stack.js';
export { fact, factPadTop, factWidthMm, factFillOfColumn, factWriteMm, FACT_GEOMETRY, factCue } from './cells/fact.js';
export { equation, equationParts, equationColumns, frac, mixed } from './cells/equation.js';
// S1 touch numerals: the digit drawn with its touch dots on the strokes (design/SUPPORTS.md §S1).
export {
    TOUCH_DOTS, TOUCH_DOTS_BOLD, TOUCH_DOT_BASELINE_EM, TOUCH_DOT_SIZES, TOUCH_DOT_DEFAULT, TOUCH_DOT_MIN,
    touchDots, touchDotCount, touchDotOrder, touchDotsFits, touchDotGeometry, touchDotsMarks, touchDotsSVG,
    touchDotsDigitHTML, touchDotNearest, touchTallySVG, touchNumeralSVG, touchNumeralHTML, TOUCH_NUMERAL_SIZES,
    TOUCH_DOT_FLOOR_MM, TOUCH_DOT_FLOOR_PX,
} from './touchdots.js';
// S2 the supports model: the allocator and the drawing (design/SUPPORTS.md §S2).
export {
    allocateSupports, supportsForItem, alternativesOf, supportCompat, fadeTo, fadeLevel, fadeRung,
    SUPPORT_IDS, TOUCH_IDS, CUE_IDS, TOUCH_MIN_PT, normCoverage, normMix,
} from './supports.js';
export {
    withSupports, supportsOf, touchMode, touchNumbers, touchColumns, touchNumberHTML, touchDigit, touchOpts,
    canDraw, needs as supportNeeds, panePayloadOf, supportFootprint, opKey as supportOpKey, COUNT_STEPS,
} from './support-draw.js';
// Wave 5.2: the reference number line at the top of the page (sheet/refline.js).
export {
    NL_STEP_VALUES, NL_LABEL_VALUES, NL_MINOR_VALUES, NL_FRAC_DENS, parseStep as nlParseStep, stepName as nlStepName, numbersInText as nlNumbersInText,
    lineNumbers as nlLineNumbers, sequenceStep as nlSequenceStep, itemSteps as nlItemSteps, commonStep as nlCommonStep, defaultLine as nlDefaultLine, lineCovers as nlLineCovers, resolveLine as nlResolveLine,
    refLineGeom, refLineHTML,
} from './refline.js';
// P9 place value + rounding: the `pv` template and the drawings the screen card shares with it.
export {
    DISK_SIZES, diskDiameter, zoneSide, zoneCapacity, diskMatSVG, numeralTracksHTML, roundingLineSVG,
} from './cells/pv.js';

// The operations templates that are not a plain stack or fact (long division, area model,
// chart window, arrays, remainder, number line, fact family, cloze bank).
export { divisionSteps, bracketSvg, bracketLine } from './cells/long-division.js';
import './cells/pv-times.js';
import './cells/area-model.js';
import './cells/area-model-div.js';
import './cells/mult-chart.js';
import './cells/ops-counters.js';
import './cells/arrays-turn.js';
import './cells/number-line.js';
import './cells/family.js';
export { factDigitTracks, factGridStyle, factOpTrackEm, FACT_OP_TRACK_EM, FACT_DIV_OP_TRACK_TIGHT_EM } from './cells/fact.js';
export const OPS_TEMPLATE_IDS = ['division', 'area-model', 'mult-chart', 'arrays', 'arrays-turn', 'remainder', 'number-line', 'fact-family', 'cloze-bank', 'area-model-div'];


// K-2 picture cells: counters, ten frame, base-10 mat, number bond, chart window, number track,
// compare two groups, picture word problem. `k2Twin` draws a template's screen twin.
export { k2Twin, SHAPES as K2_SHAPES } from './cells/k2kit.js';
export { shareColumns } from './cells/counters.js';
export { base10Counts } from './cells/base10.js';
import './cells/tenframe.js';
import './cells/bond.js';
import './cells/chartwindow.js';
import './cells/seqstrip.js';
import './cells/compare.js';
import './cells/wordpic.js';
// 2026-09-26: odd and even (pairs, which, sort) and a whole from unit-fraction pieces.
import './cells/long-multiplication.js';
import './cells/parity.js';
import './cells/frac-wall.js';
// "Is it a fact family?" (visual-quality lane 2026-10-31): the fact triangle and a circled Yes / No.
import './cells/family-check.js';
export { FAMILY_CHECK } from './cells/family-check.js';
// ---- lane lf-algebra (2026-11-07), APPEND ONLY: patterns:notice_patterns and patterns:growing_shape_patterns.
import './cells/notice.js';
import './cells/growing-pattern.js';
export { noticeStatements, NOTICE_TEMPLATE } from './cells/notice.js';
export { growthCells, growCount, GROW_TEMPLATE } from './cells/growing-pattern.js';
// ---- end lf-algebra
// The graphic library (design/GRAPHIC_LIBRARY.md): one drawing per representation, paper and screen.
export * as graphics from './graphics/index.js';
// Every whole-number word problem (owner ruling 2026-09-25): story, sign row, column boxes, answer + unit bank.
export { barMini } from './cells/word-work.js';
export { wordWorkPayload, wordWorkTwin, solveStory, parseTwoStep, storyLines, unitOf, cueRanges, columnRows, KEYWORD_BANK, WW_TEMPLATE } from './cells/word-work.js';
export { wordWorkGradedParts, wordWorkScreenValues, wordWorkFilled, wordWorkVerdict, wordWorkKeyVerdict } from './cells/word-work.js';
// Count-by rows, number patterns, the chart to complete, and × / ÷ on a number line (2026-09-25).
import './cells/count-row.js';
import './cells/mult-grid.js';
import './cells/hop-line.js';
export { tile as shapeTile, shapeAt, tileSize, TILE_SHAPES } from './cells/shapes.js';
export { gridSlots, shadeList } from './cells/mult-grid.js';
export { hopSlots, sentenceOf, ONE_TICK_MAX } from './cells/hop-line.js';
// O6 appearance (lane AP3): the fraction model drawn on paper and screen, and the tick-label rule
// every number line shares.
export { fracModelSVG, fracModelSize, fracModelSizedHTML, fracModelGeom, fracStackHTML, fracTwin, FRAC_MODELS, areaGrid } from './cells/frac-model.js';
export { tickLabelSet, TICK_LABEL_VALUES } from './cells/line-labels.js';
export { valueLineSVG, valueLineSizedHTML, valueLineWindow } from './cells/value-line.js';
export { nlPlacePayload, nlPlaceAnswer, nlPlaceTwin } from './cells/nl-place.js';

// Function tables (function_table_easy / _hard): the In / Out table, its rule helpers and the
// screen checker every host uses (a 'make your own' table is right when every row follows the rule).
export {
    applyRule, undoRule, ruleText, ruleOn, ruleFits, parseRule, signOf, ftSlots, ftAnswerMatches, FT_GLYPH,
} from './cells/function-table.js';

// P10 time + money (design/research/time-money.md §13): the clock face, the elapsed-time line,
// coins and notes, money in columns. The drawing helpers are shared with the generator's twins.
import './cells/clock.js';
import './cells/timeline.js';
import './cells/coins.js';
import './cells/money-columns.js';
export {
    COIN_D, CURRENCIES, currencyOf, unitWord, fmtMoney, fmtTime, fmtDuration, toMin, fromMin, ampmOf,
} from './cells/tmkit.js';
export { amountText } from './cells/coins.js';
export const TM_TEMPLATE_IDS = ['clock', 'timeline', 'coins', 'money-columns'];

// O6 lane AP2 round 3: the figure and data cells (thermometer, ruler, bar graph, perimeter shape).
export { thermometerSVG, rulerSVG, barGraphSVG, perimeterSVG, splitMixed as figureSplitMixed, FIGURE_TEMPLATE_IDS } from './cells/figures.js';
import { FIGURE_TEMPLATE_IDS } from './cells/figures.js';

// The detailed lesson maker (V22, 2026-10-16): the word-problem routine panel template, the
// teacher-page parts and icons.
export { RCDWS_ROWS, RCDWS_CSS } from './cells/rcdws.js';
// composing:number_word_form's kit cell (a number and its name).
export { numberWords } from './cells/words.js';
// The vocabulary redesign (lane lf-vocab, 2026-11-07): Match 3 pictures and 1 picture 3 words.
export { MATCH3_TEMPLATE, match3Letters } from './cells/vocab-match3.js';
export { PICK3_TEMPLATE, PICK3_PER_PAGE, gradeClass as vocabGradeClass } from './cells/vocab-pick3.js';
export * as teacherParts from './teacher-parts.js';
export { TEACHER_CSS } from './teacher-parts.js';
export { teacherIcon, routineIcon, TEACHER_ICON_IDS } from './teacher-icons.js';

/** Which cell templates this build carries. `legacy` is registered by `adapters.js`. */
export const TEMPLATE_IDS = ['legacy', 'stack', 'fact', 'equation', 'pv',
    'counters', 'tenframe', 'base10', 'bond', 'chartwindow', 'seqstrip', 'compare', 'wordpic', 'word-work',
    ...OPS_TEMPLATE_IDS, ...TM_TEMPLATE_IDS, 'function-table', ...FIGURE_TEMPLATE_IDS, 'words', 'vocab-match3', 'vocab-pick3'];

export { wordWorkWrongs } from './providers/word-work.js';
/* ------------------------------------------------- skill providers (register on load) */
// The real per-skill providers (strings, workedSteps, wrongAnswer, stories). Importing the
// barrel registers them once; a skill without one keeps the default adapters.
export {
    REGRADED_SKILLS, storiesFor, STORY_NOUNS, STORY_NAMES, STORY_TEMPLATES, nounFor,
    columnAdd, lineSteps, longDivision,
} from './providers/index.js';

/* ------------------------------------------- part options (lane lf-partopts, design/partopts/DESIGN.md) */
export {
    PRACTICE_GROW_CAP, PART_OPT_IDS, PART_OPT_NAMES, PREREQ_FEW_WARNING, PREREQ_WARN_BELOW, partLimits, allPartLimits, offeredValues, snapCount,
    rangeText, normalizePartOpts, partOptsEmpty, partOptsFromSection, partsListOf, lessonPartN,
    PRACTICE_MAX_PAGES, MIXED_MAX_PAGES, practiceTotals, practiceSplit, totalPages,
} from './part-opts.js';

/* ------------------------------------------------------------------------ the footer hook (lane lf-vocab r3, Q-A) */
export { applySheetTags, shortCcss } from './sheet-tags.js';
export { ROLE_CAPACITY, roleCapacity, atCeiling, capacityGaps } from './role-capacity.js';
// ---- lane numberline (2027-01-01), APPEND ONLY: number_sense:number_line_scales.
import './cells/scale-line.js';
export { SCALE_TEMPLATE, SCALE_TASKS, scaleAnswer, scaleDisplay, shownTicks, blanksFit, scaleFit } from './cells/scale-line.js';

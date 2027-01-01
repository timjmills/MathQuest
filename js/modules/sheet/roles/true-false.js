// js/modules/sheet/roles/true-false.js
// TRUE OR FALSE? (design/PAGE_TYPES.md 6.1): judge a finished statement, then complete a frame
// that says what is true.
//
//   Cell       the statement is the skill's own cell with an answer in its slot (state
//              `answered` or `wrong`); the check-box row "[ ] True  [ ] False" and the frame
//              "6 x 7 = ____." (or "The answer is ____.") sit under it at the same y in every cell of a row
//              (PT-TOF-3: the cell is a column whose rows are aligned by the fixed cell height)
//   False      40 to 60% of statements are false (PT-TOF-1), each from `wrongAnswer(q)`
//   Grid       2 columns; ceiling 8 / 6 / 4 (S / M / L); rows while they fit
//   Title      "True or False?" (HD-13); tab "True or False"; letters from a.; Score /N
//   Key        the right box checked; the frame holds the true answer (PT-TOF-2)
//
// Pure module (SCC-01).

import {
    ctxOf, frameOf, layoutHeader, planItem, gridPart, instructionPart, assemble, poolItems,
    labelStyleOf, resolveSectionLayout, LIVE_W_MM, fitsLine, answerOf, wrongOf, wrongPattern,
    checkLine, writeLine, slotKey, judgeGroup, answerPlace, answerPlaceHtml, answerFrameCls,
    esc, equationStemOf, runningText, pickWrong,
} from './compose.js';

import { getProvider } from '../index.js';

/** The item's provider declares `falseNeedsWrong` (contract.js OPTIONAL_MEMBERS). */
const falseNeedsWrongOf = (it) => { const q = (it && it.q) || {}; try { return getProvider(q.categoryId || '', q.skillId || '').falseNeedsWrong === true; } catch (e) { return false; } };

export const ROLE_ID = 'true-false';
const CEILING = { S: 8, M: 6, L: 4 };

export const sources = (skills) => [{ id: 'main', skills }];
export const measureCols = () => [1, 2];

export function prepare(it, info = {}) {
    const correct = answerOf(it);
    if (!correct) return null;
    // (`wrongPick`, critic r2 N4: this role and Error analysis start with one kind of error, Reason It with the other)
    const wrong = wrongOf(pickWrong(it, info.wrongAt || 0));
    const run = runningText(it);
    // (opt-in, lf-placevalue compare r4 / critic r2 N1: a provider declaring `falseNeedsWrong` skips an item with no named error
    // in a False slot - the host deals the next - so PT-TOF-1's 40-60 % false holds; every other skill prints it True, as before)
    if (info.wrong && !wrong && falseNeedsWrongOf(it)) return null;
    const isFalse = !!(wrong && info.wrong);
    const shown = isFalse ? wrong.value : correct;
    // the frame's place (ws-roles-unit KEYJOIN-ROLE): one line, one line a part of a list ("12, 15, 18"), or no frame row
    // for a sentence answer (PAGE_TYPES 6.1 number blanks only); a one-value answer prints exactly as before
    const place = answerPlace('tf-ans', correct, it, wrong ? [wrong.value] : []);
    // PT-TOF-2: a True statement needs no correction, so its key leaves the frame empty (critic r1/r2 R5: the key filled it,
    // telling the teacher to expect writing a pupil was never asked for); a False one writes the true answer there
    // (the frame is a sentence: its number carries the comma of the page's text, NUM-FMT)
    if (place.kind === 'one' && !place.boxes) place.slots['tf-ans'] = run(place.slots['tf-ans']);
    const frameKey = isFalse ? place.slots : Object.fromEntries(Object.keys(place.slots).map((k) => [k, '']));
    const key = slotKey(Object.assign({ 'tf-true': isFalse ? '' : '✓', 'tf-false': isFalse ? '✓' : '' }, frameKey), correct);
    // the short key's line (critic r1, B2): the judgement, then the answer the frame asks for
    key.short = `${isFalse ? 'False' : 'True'}; ${run(correct)}`;
    // 09-A mock-up: the frame restates the problem ("6 x 7 = ____."), so the pupil writes the
    // true answer beside its own question; a skill with no operation says "The answer is ____."
    // (TOF-STEM: the equation stem only when it is TRUE of the answer - one number equal to the operands combined; a list, a
    // missing part or a third addend takes the plain stem, never "3 x 12 = 12, 18, 24")
    const eq = place.kind === 'one' ? run(equationStemOf(it.q || {}, correct)) : '';
    // a list's lines keep their handwriting width, so its stem is the short "Answer:" - "The answer is" wrapped a 5-part list
    // at L and cost the page an item (lf-roles critic r1 R3: follow_given_rule True or False? L 4 -> 3)
    const stem = eq || (place.kind === 'list' ? 'Answer: ' : 'The answer is ');
    // (a mixed-number partition that reads its bars - frac-model task 'partition', compose / name, lf-algebra - at L: the diagram with
    // its bars in one row under it on the left, the judgement and the frame beside it; with the frame under a stacked bar model an L
    // page held one item and stood half white, PAGEFILL 48 %)
    const pw = it.q && it.q.cell && it.q.cell.template === 'frac-model' ? it.q.cell.payload || {} : {};
    const pwSide = pw.task === 'partition' && pw.model === 'bar' && pw.form !== 'eq' && place.kind === 'one';
    // (two ways of a three-factor chain, one over the other - multiply_three_numbers mtForm 'both' - at L: the judgement and the two
    // answers stand beside the chains, one item across; under them a second row missed the page and 47 % of it stood white, critic D16)
    const ch = it.q && it.q.cell && it.q.cell.template === 'equation' ? it.q.cell.payload || {} : {};
    const chainSide = !!ch.chain && ch.form === 'both' && place.kind === 'list';
    // (critic r1 D5 / MN6: its answer is boxes 31 mm tall, so True / False stand one over the other and the frame beside them - under them
    // the row cost the page its second row)
    const judge = (c, st) => judgeGroup('tf-judge', `${checkLine('tf-true', 'True', c, key, { graded: false })}${checkLine('tf-false', 'False', c, key, { graded: false })}`, st ? `" style="${st}` : '');
    const boxFrame = (c, stack) => `<div class="${isFalse ? '' : 'mq-tofblank '}${answerFrameCls(place)}" style="align-items:${stack ? 'flex-start' : 'center'};flex-direction:${stack ? 'column' : 'row'};gap:2mm 3mm;padding:0">`
        + `<span>The answer is</span>${answerPlaceHtml(place, 'tf-ans', c, key)}</div>`;
    const render = (c, o = {}) => {
        if (chainSide && c.size === 'L') {
            const w = it.render(Object.assign({}, c, { state: 'blank' }), Object.assign({}, o, { shown, prompt: false }, isFalse && wrong.slots ? { shownSlots: wrong.slots } : {}));
            return `<div class="mq-judge mq-tf" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:6mm;align-items:center">`
                + `<div class="mq-judge-work">${w}</div><div style="display:flex;flex-direction:column;gap:12mm;min-width:0">`
                + judgeGroup('tf-judge', `${checkLine('tf-true', 'True', c, key, { graded: false })}${checkLine('tf-false', 'False', c, key, { graded: false })}`)
                + `<div class="${isFalse ? '' : 'mq-tofblank '}${answerFrameCls(place)}">${esc(stem)}${answerPlaceHtml(place, 'tf-ans', c, key)}</div></div></div>`;
        }
        if (place.boxes) {
            const side = c.size === 'L' && pw.form !== 'eq';
            const full = Number(o.cols) <= 1 || !Number(o.cols);
            const wMm = pwSide ? 112 : 96;
            const work = it.render(Object.assign({}, c, { state: 'blank' }), Object.assign({}, o, { shown, prompt: false, ...(isFalse && wrong.slots ? { shownSlots: wrong.slots } : {}), payload: Object.assign({}, o.payload || {}, side && pwSide ? { _barsRow: 112 } : {}) }));
            if (side && full) return `<div class="mq-judge mq-tf" style="grid-template-columns:${wMm}mm minmax(0,1fr);column-gap:4mm;align-items:center"><div class="mq-judge-work">${work}</div>`
                + `<div style="display:flex;flex-direction:column;gap:6mm;min-width:0">${judge(c, 'flex-direction:row;gap:8mm;padding:0')}${boxFrame(c, true)}</div></div>`;
            return `<div class="mq-judge mq-tf"><div class="mq-judge-work">${work}</div>`
                + `<div style="display:flex;align-items:center;gap:${full ? 14 : 7}mm;padding-left:${full ? 8 : 2}mm">${judge(c, 'flex-direction:column;gap:4mm;padding:0')}${boxFrame(c, !full)}</div></div>`;
        }
        if (pwSide && c.size === 'L') {
            const w = it.render(Object.assign({}, c, { state: 'blank' }), Object.assign({}, o, { shown, prompt: false, payload: Object.assign({}, o.payload || {}, { _barsRow: 112 }) }));
            return `<div class="mq-judge mq-tf" style="grid-template-columns:112mm minmax(0,1fr);column-gap:6mm;align-items:center">`
                + `<div class="mq-judge-work">${w}</div><div style="display:flex;flex-direction:column;gap:8mm;min-width:0">`
                + judgeGroup('tf-judge', `${checkLine('tf-true', 'True', c, key, { graded: false })}${checkLine('tf-false', 'False', c, key, { graded: false })}`)
                + `<div class="${isFalse ? '' : 'mq-tofblank '}${answerFrameCls(place, 56)}">${esc(stem)}${answerPlaceHtml(place, 'tf-ans', c, key)}.</div></div></div>`;
        }
        // (EA-WORK-COHERENT, lf-ops sizes r2 / critic r1 F12: a False statement whose error names SEVERAL boxes - an area model's
        // parts and total - draws every box it names, so the work shows the error it claims, not the right part beside a short total)
        const multi = isFalse && wrong.slots && Object.keys(wrong.slots).length >= 2 ? { shownSlots: wrong.slots } : {};
        const work = it.render(Object.assign({}, c, { state: 'blank' }), Object.assign({}, o, { shown, prompt: false }, multi));
        // no frame row (a sentence answer, PT-TOF-4): the True / False boxes stand BESIDE the statement (10 mm off any box column
        // the statement draws itself, critic r3 D7), one over the other, so
        // the cell is as tall as its statement (critic r2 R2: under it, the cell kept a frame row's height and L printed 3 of 4)
        const beside = place.kind === 'none' && c.size === 'L';   // (L lays one column; S / M keep 2 columns with the boxes under)
        return `<div class="mq-judge mq-tf"${beside ? ' style="grid-template-columns:minmax(0,1fr) auto;align-items:center"' : ''}>`
            + `<div class="mq-judge-work">${work}</div>`
            + judgeGroup('tf-judge', `${checkLine('tf-true', 'True', c, key, { graded: false })}${checkLine('tf-false', 'False', c, key, { graded: false })}`, beside ? 'mq-tfside" style="flex-direction:column;gap:5mm;padding:0 2mm 0 10mm' : '')
            // (lead ruling 2026-11-14, cbt r3 L-KEY AK-2: a TRUE statement's frame is blank in the key by design, PT-TOF-2; its
            // mq-tofblank mark is the only thing ws-print-lint's AK-2 exempts - a False frame left blank still fails)
            + (place.kind === 'none' ? '' : `<div class="${isFalse ? '' : 'mq-tofblank '}${answerFrameCls(place)}">${esc(stem)}${answerPlaceHtml(place, 'tf-ans', c, key)}${place.kind === 'list' ? '' : '.'}</div>`)
            + `</div>`;
    };
    return Object.assign({}, it, {
        render, key, measured: null, drawsAnswer: true,
        // The judgement column sits beside the work, so a cell is at most half the page wide; a
        // word problem or a wide picture keeps its own single column (PT-WPR-1).
        footprint: Object.assign({}, it.footprint || {}, { measure: true, hMm: null, maxCols: chainSide && info.size === 'L' ? 1 : Math.min(2, (it.footprint && it.footprint.maxCols) || 2) }),
        fclass: it.fclass === 'word' || it.fclass === 'wide' ? it.fclass : 'standard', thinking: { shown, correct, isWrong: isFalse, frame: place.kind, ...(place.ring ? { ring: true } : {}), misconception: isFalse ? wrong.misconception || '' : '' },
        cellCls: [it.cellCls || '', 'mq-thinkcell'].join(' ').trim(),
    });
}

function layout(items, input) {
    const ctx = ctxOf(input);
    const frame = frameOf({ skills: input.skills || [], input, tabId: 'True or False', title: 'True or False?', score: 1 });
    return resolveSectionLayout({
        role: ROLE_ID, columns: 'auto', count: items.length,
        target: { cols: 2, rows: { S: 4, M: 3, L: 2 }, rowsByCols: { 1: { S: 5, M: 4, L: 4 } } }, ceiling: CEILING, floor: (input.floors || {}).main,
    }, items, ctx.paper, LIVE_W_MM, { size: ctx.size, look: ctx.look, header: layoutHeader(frame.header) });
}

export const counts = (pools, input) => ({ main: layout(pools.main || [], input).perPage });

// The page's instruction (PT-TOF-4): no frame row anywhere - judge only; frames that are all write-line lists and no sentence
// frame - write the right numbers (critic cbt r3 m2); else finish the sentence.
const tfKey = (items) => {
    const fr = items.map((it) => (it.thinking && it.thinking.frame) || 'one');
    if (items.length && items.every((it) => it.thinking && it.thinking.ring)) return 'true-false-ring';
    if (fr.length && fr.every((f) => f === 'none')) return 'true-false-judge';
    if (fr.length && fr.includes('list') && !fr.includes('one')) return 'true-false-list';
    return 'true-false';
};
export function plan(input = {}) {
    const ctx = ctxOf(input);
    const all = poolItems(input, 'main');
    const L = layout(all, input);
    const items = all.slice(0, L.perPage);
    const frame = frameOf({ skills: input.skills || [], input, tabId: 'True or False', title: 'True or False?', score: items.length });
    const rows = Math.max(1, Math.ceil(items.length / L.cols));
    const grid = gridPart(items.map((it) => planItem(it, { cols: L.cols })), { cols: L.cols, rows, cellH: L.cellH, labels: labelStyleOf(ctx.look, input.labels), start: 1 });
    if (rows === L.rows && L.fill !== false) { grid.cls = ''; grid.height = ''; }
    const falseShare = items.length ? items.filter((it) => it.thinking && it.thinking.isWrong).length / items.length : 0;
    return assemble(ROLE_ID, input, frame, [{ sections: [instructionPart(tfKey(items)), grid] }], {
        meta: { items: items.length, scoreOutOf: items.length, falseShare, fits: [Object.assign({}, L, { line: fitsLine(L) })], notes: L.note ? [L.note] : [] },
    });
}

export const wrongFlags = (n, seed) => wrongPattern(n, seed, ROLE_ID);

export default { ROLE_ID, sources, measureCols, prepare, counts, plan, wrongFlags };

// js/modules/answer-cell.js
// ONE QUESTION WITH ITS ANSWER BOXES, for any host that keeps the pupil's answer itself: the quiz (quiz-take.js, where this was
// written) and the lesson player's items (lesson-player/player.js). The cell is the paper's drawing, each blank of it an
// input; the whole answer is one string in the input `#id` (several boxes: joined by commas, in reading order).
//
//   answerCellHTML(qd, o)      -> {kindName, instrHtml, cellBody}   qd: quizQuestionData's fields of a question
//   mountAnswerCell(cellEl, qd, {record, recordSlot, submit})     after the HTML is in the page: wire every kind of answer
//   answerIsRight(qd, value)   the verdict on that string;  answerIsPartial(host, value)  some box is still empty

import { multiSelectMatches } from './widgets/multi-select-check.js';
import { timeAnswersMatch } from './answer-check.js';
import {
    cellKindFor, kindHTML, instructionForKind, answerDigits, regroupFor, wireStackEntry,
    hideScreenOnlyCaptions, visualRepeatsText, screenTextLine, hideRepeatedPrompt, adoptVisualBlank, wireCellSlots,
    screenTwin, mountBuild, mountModel, wireRingGroups, wireDrawnAnswers, wireTickBoxes, wireClozeBanks, slotAnswerMatches, workRowsHTML, wireSignCircle, wireCellInputs, signsFor,
    fitCellDigits, cellDigitTarget, canFitDigits, screenInstruction, adoptSvgBlank, screenSupportsFor,
    familyScreenVisual, FAMILY_SCREEN_INSTRUCTION, wirePlaceWordBank,
} from './screen-cell.js';

const escHtml = (str) => { const d = document.createElement('div'); d.textContent = str == null ? '' : String(str); return d.innerHTML.replace(/"/g, '&quot;'); };

// "Click ALL the ..." items: the widget's tap-to-choose tiles, answered by a set of option ids
export const isMultiSelect = (qd) => !!qd && qd.answerType === 'multi-select-check' && Array.isArray(qd.options) && qd.options.length > 0;

export function answerCellHTML(qd, { skillId = '', categoryId = '', id = 'qtAnswerInput', value = '', index = 0, total = 1, attrs = '' } = {}) {
    // Typed input for every item but "Click ALL the ...": its tiles ARE the answer (the paper
    // item ticks boxes), so the multi-select widget mounts in the cell (renderMultiSelectCheck).
    // Screen parity (WORKSHEET_DESIGN_STANDARD.md section 15): the question region is the
    // black-and-white Andika cell. A fact, a column stack or a bracket division is drawn by the
    // sheet kit with the answer slot where the pupil writes on paper; any other item keeps its
    // visual inside the same cell. The header (number, skill, Flag) and the feedback are chrome.
    const msc = isMultiSelect(qd);
    const kind = msc ? null : cellKindFor({ ...qd, options: [] });
    const twin = (kind || msc) ? null : screenTwin({ ...qd, skillId: qd.skillId || skillId }, { typedOrder: true });
    const numeric = qd.answerType === 'number' || typeof qd.ans === 'number' || (!!kind);
    const n = numeric ? answerDigits(qd) : Math.max(4, Math.min(16, String(qd.ans == null ? '' : qd.ans).length + 2));
    const shape = kind && (kind.kind === 'fact' || kind.kind === 'division') ? ' mq-slot--box' : '';
    const inputHtml = `<input type="text" class="qt-answer-input mq-slot${shape}${numeric ? '' : ' mq-slot--text'}" id="${id}"
            inputmode="${numeric ? 'numeric' : 'text'}" autocomplete="off" spellcheck="false" aria-label="answer"
            style="--mq-n:${n}" value="${escHtml(String(value || ''))}"
            ${attrs}>`;

    // S2: the teacher's ticked supports (touch numerals, cues) apply in the quiz as in practice
    let qtSupports = null;
    try { qtSupports = kind ? screenSupportsFor(qd, kind, { index, total, categoryId: qd.categoryId || categoryId, skillId: qd.skillId || skillId, options: qd.skillOptions || null }) : null; } catch (e) { qtSupports = null; }
    let instrHtml = '';
    let cellBody;
    if (msc) {
        // the chosen ids, joined by commas, live in a hidden #qtAnswerInput that every save path reads
        cellBody = (qd.visual ? `<div class="qt-visual-aid">${qd.visual}</div>` : '')
            + `<div class="qt-msc-host" id="qtMscHost"></div>`
            + `<input type="hidden" id="${id}" value="${escHtml(String(value || ''))}">`;
        instrHtml = qd.text || '';
    } else if (kind && kind.kind === 'stack') {
        // Digit boxes (right-to-left entry, SP-20) feed a hidden #qtAnswerInput, which every
        // save path of this module already reads.
        const hidden = `<input type="hidden" id="${id}" value="${escHtml(String(value || ''))}">`;
        cellBody = kindHTML(kind, { regroup: regroupFor(skillId || qd.skillId), answerClass: 'mq-qt-digit', supports: qtSupports }) + hidden;
        instrHtml = instructionForKind(kind);
    } else if (kind) {
        cellBody = kindHTML(kind, { slotHtml: inputHtml, supports: qtSupports }) + (kind.kind === 'division' ? workRowsHTML(kind) : '');
        instrHtml = instructionForKind(kind);
    } else if (twin) {
        // the paper cell's screen twin: the model the pupil works in, with the answer slot(s)
        cellBody = `<div class="qt-visual-aid mq-twin">${twin.html}</div>`
            + `<div class="qt-answer-area"${twin.mode === 'build' || twin.mode === 'model' ? ' style="display:none"' : ''}>${inputHtml}</div>`;
        instrHtml = escHtml(screenInstruction(twin.instr));
    } else if (qd.answerType === 'number-family' && familyScreenVisual(qd)) {
        // round 5: the kit number-family cell (paper's drawing), its boxes the answer inputs
        cellBody = `<div class="qt-visual-aid mq-nfhost">${familyScreenVisual(qd)}</div>`
            + `<div class="qt-answer-area">${inputHtml}</div>`;
        instrHtml = escHtml(FAMILY_SCREEN_INSTRUCTION);
    } else {
        cellBody = `<div class="qt-question-text">${qd.text || ''}</div>`
            + (qd.visual ? `<div class="qt-visual-aid">${qd.visual}</div>` : '')
            + `<div class="qt-answer-area">${inputHtml}</div>`;
    }
    return { kindName: msc ? 'msc' : kind ? kind.kind : 'legacy', instrHtml, cellBody };
}

/** After the cell is in the page: tidy a legacy cell and wire its blanks, tiles and digit boxes to the input `#id`. */
export function mountAnswerCell(cellEl, qd, { id = 'qtAnswerInput', record = () => {}, recordSlot = record, submit = record, autofocus = true } = {}) {
    if (cellEl.dataset.wsCell === 'legacy') {
        hideScreenOnlyCaptions(cellEl);
        const textEl = cellEl.querySelector(':scope > .qt-question-text');
        const vis = cellEl.querySelector(':scope > .qt-visual-aid');
        if (textEl) {
            if (vis && !hideRepeatedPrompt(vis, textEl.textContent) && visualRepeatsText(vis, textEl.textContent)) {
                textEl.classList.add('mq-sr');
            } else {
                // the instruction position, above the cell, as on the sheet (SP-1)
                textEl.classList.add('mq-instr');
                cellEl.parentNode.insertBefore(textEl, cellEl);
                screenTextLine(textEl);
            }
        }
        // One slot per answer (SL-7): the visual's own blank takes the answer input.
        const area = cellEl.querySelector(':scope > .qt-answer-area');
        const inp = area && area.querySelector(`#${id}`);
        if (vis && vis.classList.contains('mq-twin') && inp) {
            wireRingGroups(vis);
            if (vis.querySelector('[data-mq-model]')) {
                mountModel(vis, inp, { onValue: (v) => { if (v) record(v); } });
                const saved = String(inp.value || '');
                if (saved) inp.dataset.mqSaved = saved;
            } else if (vis.querySelector('[data-mq-build]')) {
                mountBuild(vis, qd, inp, (v) => { if (v) record(v); });
            }
        }
        if (vis && inp && adoptVisualBlank(vis, inp)) { area.remove(); wireSignCircle(vis, inp, { signs: signsFor(qd), onChange: (v) => { if (v) record(v); } }); }
        else if (vis && inp && (qd.answerType === 'number' || !qd.answerType) && adoptSvgBlank(vis, inp)) area.remove();
        // several blanks in one drawing: an input in each, recorded in reading order
        else if (vis && inp && wireCellSlots(vis, inp, { onChange: (v) => { if (v.replace(/[,\s]/g, '')) recordSlot(v); } })) {
            area.style.display = 'none';
        } else if (vis && inp && area && wireCellInputs(vis, inp, qd, { onChange: (v) => { if (String(v).replace(/[,\s()]/g, '')) recordSlot(v); } })) {
            // the drawing's own inputs are the answer area (owner ruling 2026-09-26)
            area.style.display = 'none';
        } else if (inp && area && !(vis && vis.querySelector('input, [data-mq-cell]'))) {
            // the sentence holds the one blank: the pupil writes in it, never in a separate
            // answer area (owner ruling 2026-09-26)
            const line = cellEl.parentNode && cellEl.parentNode.querySelector(':scope > .qt-question-text.mq-instr, :scope > .mq-instr');
            if (line && adoptVisualBlank(line, inp)) {
                area.remove();
                // the sentence IS the problem: it sits in the cell, at the cell's size
                if (!cellEl.textContent.trim()) { line.classList.remove('mq-instr'); line.classList.add('mq-legline'); cellEl.appendChild(line); }
            }
        }
        if (vis) wireClozeBanks(vis);
        if (vis && inp && qd && qd.placeTapBank) wirePlaceWordBank(vis, inp, qd);
        // a drawing with its own answer boxes (fact family, area model) answers through them: the
        // answer line under it is not drawn (H8)
        if (vis && inp && area && area.isConnected && wireDrawnAnswers(vis, inp, { onChange: (v) => { if (v.replace(/[,\s]/g, '')) recordSlot(v); } })) {
            area.style.display = 'none';
        }
        // a printed "Check one box." list is tapped (SP-3)
        if (vis && inp && area && area.isConnected && wireTickBoxes(vis, qd, inp)) {
            area.style.display = 'none';
            inp.addEventListener('input', () => { if (inp.value) record(inp.value); });
        }
        // RUBRIC C3: a legacy drawing sized for paper is scaled up to the cell's digit size
        if (vis && !vis.classList.contains('mq-twin') && canFitDigits(qd)) {
            const fit = () => fitCellDigits(vis, cellDigitTarget(cellEl), { avail: cellEl.clientWidth - 24 });
            fit();
            setTimeout(() => { if (vis.isConnected) fit(); }, 120);
        }
    }
    const boxes = Array.from(cellEl.querySelectorAll('input.mq-qt-digit'));
    const hidden = cellEl.querySelector(`#${id}`);
    if (boxes.length && hidden && hidden.type === 'hidden') {
        // restore a saved answer, right-aligned across the tracks
        const saved = String(hidden.value || '').replace(/[^0-9]/g, '');
        if (saved) {
            const pad = boxes.length - saved.length;
            boxes.forEach((b, i) => { b.value = i >= pad ? saved.charAt(i - pad) : ''; });
        }
        const compose = () => boxes.map(b => (b.value || '').trim()).join('');
        boxes.forEach(b => {
            b.addEventListener('input', () => { hidden.value = compose(); });
            b.addEventListener('change', () => {
                const v = compose();
                hidden.value = v;
                if (v) record(v);
            });
            b.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); submit(compose()); }
            });
        });
        wireStackEntry(cellEl, { autofocus: autofocus && !saved });
    }
}

/** Is this answer right? */
export function answerIsRight(qd, value) {
    let correct = false;
    const sNorm = String(value).trim().toLowerCase();
    const aNorm = String(qd.ans).trim().toLowerCase();
    const slotVerdict = isMultiSelect(qd) ? null : slotAnswerMatches(value, qd);

    if (isMultiSelect(qd)) {
        // a set of option ids: right when it is exactly q.ans, in any order
        correct = multiSelectMatches(qd, value);
    } else if (typeof slotVerdict === 'boolean') {
        correct = slotVerdict;
    } else if (Array.isArray(qd.acceptedAnswers) && qd.acceptedAnswers.some(a => String(a).trim().toLowerCase() === sNorm)) {
        correct = true;
    } else if (sNorm === aNorm) {
        correct = true;
    } else {
        // Numeric comparison (checker 2026-10-30: parseFloat read "12:00" and "12:15" as 12, so a wrong minute scored as right;
        // 2027-01-01: and "1" and "1 2/4" both as 1, "56" and "56,783" both as 56). One whole number or decimal, with a unit.
        // (a time compares as a time)
        const num = (t) => { const m = /^(-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d*\.?\d+)\s*[^\d\s,.:/+=]*$/.exec(t.replace(/^[$£€]\s*/, '')); return m ? parseFloat(m[1].replace(/,/g, '')) : NaN; };
        if (/:/.test(sNorm) || /:/.test(aNorm)) {
            correct = timeAnswersMatch(sNorm, aNorm, qd.skillId);
        } else if (Math.abs(num(sNorm) - num(aNorm)) < 0.001) {
            correct = true;
        }
    }
    return correct;
}

// A several-box answer is answered only when every box holds something (critic placevalue-phones
// D1: "73, ," counted as answered, so the review did not warn the pupil)
export function answerIsPartial(host, value) {
    let partial = false;
    try {
        const boxes = [...host.querySelectorAll('input.mq-cellslot')];
        // Critic r2 N1: a word-work answer row (.mq-wwans) is right-aligned with spare leading boxes
        // that stay blank, so a row is partial only when an empty box sits right of a filled one.
        // Every other box (fixed slots, inline blanks, cloze, unit-form places) must be filled.
        const filled = (b) => !!String(b.value || '').trim();
        if (boxes.length > 1 && String(value).trim() !== '') {
            const rows = new Map();
            partial = boxes.some((b) => {
                // the ROW of digit boxes (each .mq-wwans wraps one box): "[_|8|1|_]" with the ones box empty is partial
                const box = b.closest('.mq-wwans');
                // (a long multiplication's answer strip has a spare box on the left when the product is short, as a digit row does)
                const row = box ? (box.closest('.mq-wwcols') || box.parentElement) : b.closest('.ws-ops-longmult');
                if (row) { if (!rows.has(row)) rows.set(row, []); rows.get(row).push(b); return false; }
                return !filled(b);
            });
            if (!partial) rows.forEach((rb, row) => {
                if (row.matches('.ws-ops-longmult')) rb.reverse();   // listed ones first; read left to right
                const first = rb.findIndex(filled);
                if (first >= 0 && rb.slice(first).some((b) => !filled(b))) partial = true;
            });
        }
        // (lf-hosts 2026-11-13) a two-step story's graded equation / estimate boxes count as answer boxes too
        if (!partial && String(value).trim() !== '' && [...host.querySelectorAll('[data-mq-part] input')].some((b) => !filled(b))) partial = true;
    } catch (e) { /* no DOM: not partial */ }
    return partial;
}

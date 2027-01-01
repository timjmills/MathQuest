// Quiz Take — Student test-taking experience
// Layer 4: depends on state, data, utils, quiz-storage, ui-core

import { state } from './state.js';
import { quizLadderWrong, drawLadder, shownOf, ladderMessage } from './support-ladder.js';
import { SKILLS } from './data.js';
import { clearOfPinnedBar } from './touch-tap.js';
import { shuffle, itemHtml, stackItemIn } from './utils.js';
import { timeAnswersMatch } from './answer-check.js';
import { renderMultiSelectCheck, multiSelectMatches, multiSelectAnswerText } from './widgets/multi-select-check.js';
import { saveResult, decompressTestFromURL, migrateTestToSections, getAllQuestionsFlat, getTotalQuestionCount } from './quiz-storage.js';
import { broadcastQuizJoin, broadcastQuizAnswer, broadcastQuizSubmit } from './quiz-monitor.js';
import {
    cellKindFor, kindHTML, instructionForKind, answerDigits, regroupFor, wireStackEntry,
    hideScreenOnlyCaptions, visualRepeatsText, screenTextLine, monoCell, hideRepeatedPrompt, adoptVisualBlank, wireCellSlots,
    screenTwin, mountBuild, mountModel, wireRingGroups, wireDrawnAnswers, wireTickBoxes, wireClozeBanks, slotAnswerMatches, workRowsHTML, saveWorking, restoreWorking, wireSignCircle, skillDisplayLabel, fitTwinRows, wireCellInputs, signsFor,
    fitCellDigits, cellDigitTarget, canFitDigits, screenInstruction, adoptSvgBlank, screenSupportsFor,
    familyScreenVisual, FAMILY_SCREEN_INSTRUCTION, markVocabFeedback, wirePlaceWordBank,
} from './screen-cell.js';
import { speakExplanation } from './hints-speech.js';
import { showSkipReturnIntro, clearSkipReturnUI } from './skip-rule.js';

let quizTimerInterval = null;
let quizStartTime = 0;
let quizTimeLimit = 0; // ms, 0 = no limit
let quizAnswers = [];  // { studentAnswer, correct, timeSpent } indexed by globalIdx
let quizFlags = [];    // boolean array indexed by globalIdx
// Skip (lf-hosts, owner request 2026-11-19): Skip IS the Flag - it flags the question and moves on.
// Before the review / submit, the return pass walks every flagged or unanswered question, one at a
// time, after "You skipped n. Let's fix them." A question still unanswered after it is stored
// `skipped: true` and the teacher's results read "Skipped". The teacher turns it off per quiz
// (settings.allowSkip, default on; saved with the quiz and in its share link).
let quizSkipped = [];  // boolean array indexed by globalIdx: the pupil pressed Skip on it
let quizReturn = null; // { queue: [displayIdx], pos, active, done } - the end-of-run return pass
const quizSkipOn = () => !!(state.currentQuiz && state.currentQuiz.settings && state.currentQuiz.settings.allowSkip !== false);
let quizQuestionStartTime = 0;
let quizPhase = 'landing'; // 'landing' | 'active' | 'review' | 'results'

function getSkillLabel(skillId) {
    for (const catKey in SKILLS) {
        for (const sk of SKILLS[catKey]) {
            if (sk.v === skillId) return sk.l;
        }
    }
    return skillId;
}

function escHtml(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
}

// ---- URL Parameter Handling ----

export function handleQuizURL(quizParam) {
    const test = decompressTestFromURL(quizParam);
    if (!test) {
        window.showToast('Invalid quiz link', 'error');
        return;
    }
    migrateTestToSections(test);
    state.currentQuiz = test;
    state.quizMode = true;
    showQuizLanding();
    window.showView('quizTakeView');
}

// ---- Landing Screen ----

function showQuizLanding() {
    const test = state.currentQuiz;
    if (!test) return;
    quizPhase = 'landing';

    const container = document.getElementById('quizTakeView');
    if (!container) return;

    const allQs = getAllQuestionsFlat(test);
    const totalCount = allQs.length;
    const totalPoints = allQs.reduce((s, item) => s + (item.question.points || 1), 0);

    const timeBadge = test.settings.timeLimit
        ? `<span class="qt-landing-badge">${test.settings.timeLimit} min</span>`
        : '<span class="qt-landing-badge">No time limit</span>';

    container.innerHTML = `
        <div class="qt-landing">
            <h2>${escHtml(test.name)}</h2>
            <div class="qt-landing-info">
                <span class="qt-landing-badge">${totalCount} question${totalCount !== 1 ? 's' : ''}</span>
                ${timeBadge}
                <span class="qt-landing-badge">${totalPoints} points</span>
            </div>
            <input type="text" class="qt-name-input" id="qtStudentName" placeholder="Enter your name..." autocomplete="off">
            <div>
                <button class="qt-start-btn" id="qtStartBtn" onclick="startQuizTest()" disabled>Start Test</button>
            </div>
        </div>
    `;

    // Enable start button when name entered
    const nameInput = document.getElementById('qtStudentName');
    if (nameInput) {
        nameInput.addEventListener('input', () => {
            const btn = document.getElementById('qtStartBtn');
            if (btn) btn.disabled = !nameInput.value.trim();
        });
        nameInput.focus();
    }
}

// ---- Start Test ----

export function startQuizTest() {
    const test = state.currentQuiz;
    if (!test) return;

    _quizWorking.clear();
    const nameInput = document.getElementById('qtStudentName');
    const studentName = nameInput ? nameInput.value.trim() : 'Anonymous';
    if (!studentName) return;

    // Initialize quiz state
    quizPhase = 'active';
    state.quizQuestionIndex = 0;
    state.quizSectionIndex = 0;

    // Build flat question list from sections
    const allQs = getAllQuestionsFlat(test);
    state.quizAllQuestions = allQs;

    const totalCount = allQs.length;
    quizAnswers = allQs.map(() => ({ studentAnswer: '', correct: false, timeSpent: 0 }));
    quizFlags = allQs.map(() => false);
    quizSkipped = allQs.map(() => false);
    quizReturn = null;

    // Build question order based on sectionMode
    const sectionMode = test.settings.sectionMode || 'sequential';

    if (sectionMode === 'mixed') {
        // Flatten all sections, shuffle globally
        state.quizOrder = shuffle(allQs.map((_, i) => i));
    } else {
        // Sequential: sections in order, optional shuffle within each section
        const order = [];
        for (let sIdx = 0; sIdx < test.sections.length; sIdx++) {
            const sectionIndices = [];
            for (let i = 0; i < allQs.length; i++) {
                if (allQs[i].sectionIdx === sIdx) sectionIndices.push(i);
            }
            if (test.settings.randomOrder) {
                order.push(...shuffle(sectionIndices));
            } else {
                order.push(...sectionIndices);
            }
        }
        state.quizOrder = order;
    }

    // Initialize result
    const totalPoints = allQs.reduce((s, item) => s + (item.question.points || 1), 0);
    state.currentQuizResult = {
        id: null,
        testId: test.id,
        studentName: studentName,
        startedAt: Date.now(),
        completedAt: null,
        answers: quizAnswers,
        score: 0,
        totalPoints: totalPoints,
        percentage: 0
    };

    // Timer
    quizStartTime = Date.now();
    quizTimeLimit = test.settings.timeLimit ? test.settings.timeLimit * 60 * 1000 : 0;

    if (quizTimeLimit > 0) {
        quizTimerInterval = setInterval(updateQuizTimer, 1000);
    }

    quizQuestionStartTime = Date.now();

    // Broadcast join to monitor dashboard
    broadcastQuizJoin(test.id, studentName);

    renderQuizInterface();
}

// ---- Timer ----

function updateQuizTimer() {
    if (quizPhase !== 'active') {
        clearInterval(quizTimerInterval);
        return;
    }

    const elapsed = Date.now() - quizStartTime;
    const remaining = quizTimeLimit - elapsed;

    if (remaining <= 0) {
        clearInterval(quizTimerInterval);
        submitQuiz();
        return;
    }

    const timerEl = document.getElementById('qtTimer');
    if (timerEl) {
        const mins = Math.floor(remaining / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        timerEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
        timerEl.className = 'qt-timer';
        if (remaining < 60000) timerEl.classList.add('danger');
        else if (remaining < 180000) timerEl.classList.add('warning');
    }
}

// ---- What a quiz stores for one question ----
// The fields the screen cell needs to draw the paper's response model travel with the question
// (regrade 2026-09-25: a saved quiz kept only text / ans / visual, so a number strip never drew, a
// cloze lost its lists, and a build was retyped as a number). Everything is plain data, small,
// and optional: a quiz saved before this reads exactly as it did.
const QUIZ_CELL_FIELDS = ['printFormat', 'gridFill', 'clozeOptions', 'inlineBlanksData', 'target', 'maxPlace',
    'maxDots', 'places', 'allowRegroup', 'quotientRemainder', 'acceptedAnswers', 'regroup', 'notation',
    'operands', 'placeTapBank', 'selfAnswering', 'printAnswer', 'a', 'b', 'op', 'ftCheck',
    // round 3: the kit cell travels with the item, so the quiz draws the paper's cell
    'cell', 'skillId', 'categoryId', 'pv',
    // 2026-09-26: a fraction's two forms, graded from the cell's own boxes
    'dualFractionAnswers',
    // 2026-10-04: a number family is graded in any order from its rows
    'numberFamilyData',
    // AP2 round 3: a twin that prints its own question (a graph's) says its instruction here,
    // as it does on the card and the worksheet
    'screenInstr',
    // touch round 2: the teacher's skill options (touch dots and the other supports) travel too
    'skillOptions'];
export function quizQuestionData(q) {
    if (!q) return null;
    const d = {
        text: q.text, ans: q.ans, hint: q.hint, options: q.options,
        answerType: q.answerType, visual: q.visual, skillLabel: q.skillLabel,
    };
    for (const k of QUIZ_CELL_FIELDS) {
        const v = q[k];
        if (v === undefined || v === null || typeof v === 'function') continue;
        try { d[k] = JSON.parse(JSON.stringify(v)); } catch (e) { /* not plain data: leave it */ }
    }
    return d;
}

// "Click ALL the ..." items: the widget's tap-to-choose tiles, answered by a set of option ids
const isMultiSelect = (qd) => !!qd && qd.answerType === 'multi-select-check' && Array.isArray(qd.options) && qd.options.length > 0;
/** An answer as the pupil and teacher read it: chosen option ids become the options' labels. */
export function quizAnswerText(qd, value) {
    return isMultiSelect(qd) ? multiSelectAnswerText(qd, value) : String(value);
}

// ---- Render Quiz Interface ----

const _quizWorking = new Map();

function renderQuizInterface() {
    const test = state.currentQuiz;
    if (!test) return;

    const container = document.getElementById('quizTakeView');
    if (!container) return;
    // the pupil's working (number-line jumps, long-division digits) survives the re-render
    const prevCell = container.querySelector('.qt-cell[data-flat-idx]');
    if (prevCell) _quizWorking.set(prevCell.dataset.flatIdx, saveWorking(prevCell));

    const allQs = state.quizAllQuestions;
    const total = allQs.length;
    const flatIdx = state.quizOrder[state.quizQuestionIndex];
    const qItem = allQs[flatIdx];
    const answered = quizAnswers.filter(isAnswered).length;
    const progressPct = ((state.quizQuestionIndex + 1) / total * 100).toFixed(0);

    // Section header (sequential mode with multiple sections)
    const sectionMode = test.settings.sectionMode || 'sequential';
    const multiSection = test.sections.length > 1;
    let sectionHeaderHtml = '';
    if (sectionMode === 'sequential' && multiSection) {
        const section = test.sections[qItem.sectionIdx];
        sectionHeaderHtml = `<div class="qt-section-header">${escHtml(section.label)}${section.instructions ? '<span style="font-weight:400;font-size:0.82rem;margin-left:8px;color:var(--text-dim);">' + escHtml(section.instructions) + '</span>' : ''}</div>`;
    }

    // Build dot grid (with section separators in sequential mode)
    let dotGridHtml = '';
    if (sectionMode === 'sequential' && multiSection) {
        let prevSectionIdx = -1;
        state.quizOrder.forEach((fIdx, i) => {
            const item = allQs[fIdx];
            if (prevSectionIdx !== -1 && item.sectionIdx !== prevSectionIdx) {
                dotGridHtml += '<div class="qt-q-grid-separator"></div>';
            }
            prevSectionIdx = item.sectionIdx;
            let cls = 'qt-q-dot';
            if (i === state.quizQuestionIndex) cls += ' current';
            if (isAnswered(quizAnswers[fIdx])) cls += ' answered';
            if (quizFlags[fIdx]) cls += ' flagged';
            dotGridHtml += `<div class="${cls}" onclick="jumpToQuizQuestion(${i})">${i + 1}</div>`;
        });
    } else {
        dotGridHtml = state.quizOrder.map((fIdx, i) => {
            let cls = 'qt-q-dot';
            if (i === state.quizQuestionIndex) cls += ' current';
            if (isAnswered(quizAnswers[fIdx])) cls += ' answered';
            if (quizFlags[fIdx]) cls += ' flagged';
            return `<div class="${cls}" onclick="jumpToQuizQuestion(${i})">${i + 1}</div>`;
        }).join('');
    }

    container.innerHTML = `
        <div class="qt-topbar">
            <div class="qt-topbar-left">
                <span>${escHtml(state.currentQuizResult?.studentName || '')}</span>
                <span style="color:var(--text-dim);">Q${state.quizQuestionIndex + 1} of ${total}</span>
            </div>
            <div class="qt-topbar-right">
                ${quizTimeLimit > 0 ? '<span class="qt-timer" id="qtTimer">--:--</span>' : ''}
                ${quizSkipOn() && skippedOpen() > 0 ? `<span class="mq-skip-count qt-skip-count" id="qtSkipCount" role="status" style="display:inline-flex;">Skipped: ${skippedOpen()}</span>` : ''}
                <span style="font-size:0.85rem;color:var(--text-dim);">${answered}/${total} answered</span>
            </div>
        </div>
        <div class="qt-progress">
            <div class="qt-progress-bar" style="width:${progressPct}%"></div>
        </div>
        ${sectionHeaderHtml}
        ${quizReturn && quizReturn.active ? `<div class="mq-skipret-banner" id="qtReturnBanner" role="status">Skipped problem ${quizReturn.pos + 1} of ${quizReturn.queue.length}</div>` : ''}
        <div class="qt-question-card">
            ${renderQuizQuestion(qItem, flatIdx)}
        </div>
        <div class="qt-nav">
            <button class="qt-nav-btn prev" onclick="navigateQuizQuestion(-1)" ${state.quizQuestionIndex === 0 ? 'disabled' : ''}>Previous</button>
            <div class="qt-q-grid">
                ${dotGridHtml}
            </div>
            ${quizReturn && quizReturn.active
                ? `<button class="qt-nav-btn next" id="qtReturnNext" style="min-height:48px;" onclick="quizReturnNext()">${quizReturn.pos < quizReturn.queue.length - 1 ? 'Next' : 'Done'}</button>`
                : state.quizQuestionIndex < total - 1
                ? '<button class="qt-nav-btn next" onclick="navigateQuizQuestion(1)">Next</button>'
                : '<button class="qt-nav-btn submit" onclick="showQuizReview()">Review & Submit</button>'}
        </div>
    `;

    // Update timer immediately
    if (quizTimeLimit > 0) updateQuizTimer();

    // Restore answer if already answered
    restoreAnswer(flatIdx);
    try { _mountQuizCell(flatIdx); } catch (e) { console.error('quiz cell:', e); }
    stackItemIn(qItem.question.questionData, document.querySelector('#quizTakeView .mq-qtpaper'));
}

/** The instant-feedback line of an answered question. The support ladder (support-ladder.js): while it climbs, a support, not the answer. */
function quizFeedbackHtml(answer, qd) {
    const lad = answer.correct ? null : shownOf(qd);
    return answer.correct
        ? '<div class="qt-feedback correct">Correct!</div>'
        : lad && lad.n && !lad.spent
            ? `<div class="qt-feedback mq-ladder-feedback">${escHtml(ladderMessage(qd))}</div>`
            : `<div class="qt-feedback incorrect">Incorrect. The answer is: ${itemHtml(qd, escHtml(quizAnswerText(qd, qd.ans)))}</div>`;
}

function renderQuizQuestion(qItem, flatIdx) {
    const q = qItem.question;
    const qd = q.questionData;
    const label = skillDisplayLabel(qd.categoryId, q.skillId) || qd.skillLabel || getSkillLabel(q.skillId);
    const answer = quizAnswers[flatIdx];
    const test = state.currentQuiz;
    const showInstantFeedback = test.settings.showFeedback === 'instant' && answer.studentAnswer !== '';

    const feedbackHtml = showInstantFeedback ? quizFeedbackHtml(answer, qd) : '';

    // Typed input for every item but "Click ALL the ...": its tiles ARE the answer (the paper
    // item ticks boxes), so the multi-select widget mounts in the cell (_mountQuizMsc).
    // Screen parity (WORKSHEET_DESIGN_STANDARD.md section 15): the question region is the
    // black-and-white Andika cell. A fact, a column stack or a bracket division is drawn by the
    // sheet kit with the answer slot where the pupil writes on paper; any other item keeps its
    // visual inside the same cell. The header (number, skill, Flag) and the feedback are chrome.
    const msc = isMultiSelect(qd);
    const kind = msc ? null : cellKindFor({ ...qd, options: [] });
    const twin = (kind || msc) ? null : screenTwin({ ...qd, skillId: qd.skillId || q.skillId }, { typedOrder: true });
    const numeric = qd.answerType === 'number' || typeof qd.ans === 'number' || (!!kind);
    const n = numeric ? answerDigits(qd) : Math.max(4, Math.min(16, String(qd.ans == null ? '' : qd.ans).length + 2));
    const shape = kind && (kind.kind === 'fact' || kind.kind === 'division') ? ' mq-slot--box' : '';
    const inputHtml = `<input type="text" class="qt-answer-input mq-slot${shape}${numeric ? '' : ' mq-slot--text'}" id="qtAnswerInput"
            inputmode="${numeric ? 'numeric' : 'text'}" autocomplete="off" spellcheck="false" aria-label="answer"
            style="--mq-n:${n}" value="${escHtml(String(answer.studentAnswer || ''))}"
            onchange="submitQuizTextAnswer(${flatIdx}, this.value)"
            onkeydown="if(event.key==='Enter'){submitQuizTextAnswer(${flatIdx}, this.value)}">`;

    // S2: the teacher's ticked supports (touch numerals, cues) apply in the quiz as in practice
    let qtSupports = null;
    try { qtSupports = kind ? screenSupportsFor(qd, kind, { index: flatIdx, total: (state.quizAllQuestions || []).length || 1, categoryId: qd.categoryId || q.categoryId, skillId: qd.skillId || q.skillId, options: qd.skillOptions || null }) : null; } catch (e) { qtSupports = null; }
    let instrHtml = '';
    let cellBody;
    if (msc) {
        // the chosen ids, joined by commas, live in a hidden #qtAnswerInput that every save path reads
        cellBody = (qd.visual ? `<div class="qt-visual-aid">${qd.visual}</div>` : '')
            + `<div class="qt-msc-host" id="qtMscHost"></div>`
            + `<input type="hidden" id="qtAnswerInput" value="${escHtml(String(answer.studentAnswer || ''))}">`;
        instrHtml = itemHtml(qd, qd.text || '');
    } else if (kind && kind.kind === 'stack') {
        // Digit boxes (right-to-left entry, SP-20) feed a hidden #qtAnswerInput, which every
        // save path of this module already reads.
        const hidden = `<input type="hidden" id="qtAnswerInput" value="${escHtml(String(answer.studentAnswer || ''))}">`;
        cellBody = kindHTML(kind, { regroup: regroupFor(q.skillId), answerClass: 'mq-qt-digit', supports: qtSupports }) + hidden;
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

    return `
        <div class="qt-q-header">
            <span class="qt-q-num">Q${state.quizQuestionIndex + 1}</span>
            <span class="qt-q-skill">${escHtml(label)}</span>
            <button class="qt-flag-btn ${quizFlags[flatIdx] ? 'flagged' : ''}" onclick="flagQuizQuestion(${flatIdx})">
                ${quizFlags[flatIdx] ? 'Flagged' : 'Flag'}
            </button>
            ${quizSkipOn() ? `<button type="button" class="qt-skip-btn" id="qtSkipBtn" onclick="skipQuizQuestion(${flatIdx})" aria-label="Skip this question">Skip ⏭</button>` : ''}
        </div>
        <div class="mq-qtpaper mq-scell">
            ${instrHtml ? `<div class="mq-instr">${instrHtml}</div>` : ''}
            <div class="ws-cell mq-scell mq-mono qt-cell" data-ws-cell="${msc ? 'msc' : kind ? kind.kind : 'legacy'}" data-flat-idx="${flatIdx}">${cellBody}</div>
        </div>
        ${feedbackHtml}
    `;
}

// After the question is in the DOM: tidy a legacy cell, wire the digit boxes of a stack to the
// hidden answer field, and hold the cell to ink, paper and grey (INK-1).
function _mountQuizCell(flatIdx) {
    const cellEl = document.querySelector('#quizTakeView .qt-cell');
    if (!cellEl) return;
    if (cellEl.dataset.wsCell === 'msc') _mountQuizMsc(flatIdx, cellEl);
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
        const inp = area && area.querySelector('#qtAnswerInput');
        const qd = state.quizAllQuestions[flatIdx].question.questionData;
        if (vis && vis.classList.contains('mq-twin') && inp) {
            wireRingGroups(vis);
            if (vis.querySelector('[data-mq-model]')) {
                mountModel(vis, inp, { onValue: (v) => { if (v) recordAnswer(flatIdx, v); } });
                const saved = String(inp.value || '');
                if (saved) inp.dataset.mqSaved = saved;
            } else if (vis.querySelector('[data-mq-build]')) {
                mountBuild(vis, qd, inp, (v) => { if (v) recordAnswer(flatIdx, v); });
            }
        }
        if (vis && inp && adoptVisualBlank(vis, inp)) { area.remove(); wireSignCircle(vis, inp, { signs: signsFor(qd), onChange: (v) => { if (v) recordAnswer(flatIdx, v); } }); }
        else if (vis && inp && (qd.answerType === 'number' || !qd.answerType) && adoptSvgBlank(vis, inp)) area.remove();
        // several blanks in one drawing: an input in each, recorded in reading order
        else if (vis && inp && wireCellSlots(vis, inp, { onChange: (v) => { if (v.replace(/[,\s]/g, '')) recordSlotAnswer(flatIdx, v); } })) {
            area.style.display = 'none';
        } else if (vis && inp && area && wireCellInputs(vis, inp, qd, { onChange: (v) => { if (String(v).replace(/[,\s()]/g, '')) recordSlotAnswer(flatIdx, v); } })) {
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
        if (vis && inp && area && area.isConnected && wireDrawnAnswers(vis, inp, { onChange: (v) => { if (v.replace(/[,\s]/g, '')) recordSlotAnswer(flatIdx, v); } })) {
            area.style.display = 'none';
        }
        // a printed "Check one box." list is tapped (SP-3)
        if (vis && inp && area && area.isConnected && wireTickBoxes(vis, qd, inp)) {
            area.style.display = 'none';
            inp.addEventListener('input', () => { if (inp.value) recordAnswer(flatIdx, inp.value); });
        }
        // RUBRIC C3: a legacy drawing sized for paper is scaled up to the cell's digit size
        if (vis && !vis.classList.contains('mq-twin') && canFitDigits(qd)) {
            const fit = () => fitCellDigits(vis, cellDigitTarget(cellEl), { avail: cellEl.clientWidth - 24 });
            fit();
            setTimeout(() => { if (vis.isConnected) fit(); }, 120);
        }
    }
    const boxes = Array.from(cellEl.querySelectorAll('input.mq-qt-digit'));
    const hidden = document.getElementById('qtAnswerInput');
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
                if (v) recordAnswer(flatIdx, v);
            });
            b.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); submitQuizTextAnswer(flatIdx, compose()); }
            });
        });
        wireStackEntry(cellEl, { autofocus: !saved });
    }
    wireSlotSettle(cellEl, flatIdx);
    restoreWorking(cellEl, _quizWorking.get(String(flatIdx)));
    // Green as soon as it is right (owner request 2026-09-25) - only when the quiz shows feedback
    // as the pupil goes: a test without instant feedback keeps its answers secret.
    const test = state.currentQuiz;
    if (test && test.settings && test.settings.showFeedback === 'instant') {
        const qd2 = state.quizAllQuestions[flatIdx].question.questionData;
        const kind2 = cellKindFor({ ...qd2, options: [] });
        // Wave 1 / A2: NO per-box green or red in a quiz (it would reveal the answers); per-box
        // feedback is the practice card's and the online worksheet's.
        // the item's support ladder so far (support-ladder.js)
        try { drawLadder(cellEl, qd2, { kind: kind2, categoryId: qd2.categoryId, skillId: qd2.skillId || state.quizAllQuestions[flatIdx].question.skillId }); } catch (e) { /* optional */ }
        // the message names the rung actually drawn (a touch rung the cell could not draw is dropped)
        const fbEl = document.querySelector('#quizTakeView .qt-feedback.mq-ladder-feedback');
        if (fbEl) { const m = ladderMessage(qd2); if (m) fbEl.textContent = m; }
    }
    monoCell(cellEl);
    // a twin's rows wrap, never clip (round 3: the outer clocks were cut at the cell edge)
    fitTwinRows(cellEl);
    setTimeout(() => { if (cellEl.isConnected) fitTwinRows(cellEl); }, 150);
}

// "Click ALL the ...": the widget's tiles in the cell. Its own Submit hook is a single module-wide
// slot shared with the practice card and the worksheet, so the quiz never sets it: it reads the
// tiles itself. A test without instant feedback saves every tap; with instant feedback the pupil
// taps Check (one verdict per try, so a half-chosen set never climbs the support ladder).
function _mountQuizMsc(flatIdx, cellEl) {
    const host = cellEl.querySelector('#qtMscHost');
    const hidden = cellEl.querySelector('#qtAnswerInput');
    const qd = state.quizAllQuestions[flatIdx].question.questionData;
    if (!host || !hidden) return;
    renderMultiSelectCheck(qd, host);
    const grid = host.querySelector('.msc-grid');
    const counter = host.querySelector('.msc-counter');
    const oldBtn = host.querySelector('.msc-submit');
    if (!grid) return;
    const tiles = () => Array.from(grid.querySelectorAll('.msc-opt'));
    const chosen = () => tiles().filter(el => el.classList.contains('selected')).map(el => el.dataset.id).join(',');
    const saved = new Set(String(hidden.value || '').split(',').map(s => s.trim()).filter(Boolean));
    tiles().forEach(el => {
        const on = saved.has(el.dataset.id);
        el.classList.toggle('selected', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const total = tiles().length;
    const instant = !!(state.currentQuiz && state.currentQuiz.settings && state.currentQuiz.settings.showFeedback === 'instant');
    let check = null;
    if (oldBtn) {
        if (instant) {
            // a fresh button: the widget's own listener would call the shared Submit hook
            check = oldBtn.cloneNode(true);
            check.textContent = 'Check';
            check.classList.add('qt-msc-check');
            oldBtn.replaceWith(check);
            check.addEventListener('click', () => { const v = chosen(); if (v) submitQuizTextAnswer(flatIdx, v); });
        } else oldBtn.remove();
    }
    const sync = () => {
        const v = chosen();
        hidden.value = v;
        if (counter) counter.textContent = `${v ? v.split(',').length : 0} of ${total} selected`;
        if (check) check.disabled = !v;
    };
    sync();
    // after the widget's own toggle (its listener was added first)
    grid.addEventListener('click', (e) => {
        if (!e.target.closest('.msc-opt')) return;
        sync();
        const v = hidden.value;
        if (!instant) { recordAnswer(flatIdx, v); return; }
        // instant: the last verdict no longer describes the tiles; an emptied set clears the answer
        const fb = document.querySelector('#quizTakeView .qt-question-card > .qt-feedback');
        if (fb) fb.remove();
        if (!v) submitQuizTextAnswer(flatIdx, '');
    });
}

function restoreAnswer(flatIdx) {
    const answer = quizAnswers[flatIdx];
    if (answer.studentAnswer !== '') {
        const input = document.getElementById('qtAnswerInput');
        if (input) input.value = answer.studentAnswer;
    }
}

// answered: something written, and every box of a several-box answer filled
const isAnswered = (a) => !!a && a.studentAnswer !== '' && !a.partial;

// ---- Answer Submission ----

export function submitQuizMC(flatIdx, value) {
    recordAnswer(flatIdx, value);
    renderQuizInterface();
}

/** One wrong try on question `flatIdx`: its support ladder climbs a rung (instant feedback only). */
function climbQuizLadder(flatIdx) {
    const a = quizAnswers[flatIdx];
    const item = state.quizAllQuestions[flatIdx];
    if (!a || !item) return;
    const qd = item.question.questionData;
    try {
        quizLadderWrong(qd, a.studentAnswer);
        const ids = shownOf(qd).ids;
        if (ids.length) a.help = ids;
    } catch (e) { /* never break the answer */ }
}

/**
 * A drawing's own boxes (several blanks, a table's cells, expanded form's place boxes): the answer
 * is recorded at once, and with instant feedback its verdict and support-ladder rung are drawn in
 * place, as for a typed answer (teacher follow-ups 2026-10-30: these boxes recorded silently, so the
 * ladder never drew, and each box's change climbed a rung, so it was spent and showed the answer
 * while the pupil was still filling the row). A wrong row is one try once the boxes have been still
 * for a moment or the pupil leaves the drawing, as the practice card's one Check press.
 */
const QT_SLOT_SETTLE_MS = 1500;
let _qtSlotSettle = null;
function recordSlotAnswer(flatIdx, value) {
    recordAnswer(flatIdx, value, { ladder: false });
    if (_qtSlotSettle) clearTimeout(_qtSlotSettle.timer);
    _qtSlotSettle = null;
    const a = quizAnswers[flatIdx];
    const fb = document.querySelector('#quizTakeView .qt-question-card > .qt-feedback');
    if (!a || a.partial) { if (fb) fb.remove(); return; }
    if (a.correct) { refreshQuizFeedback(flatIdx); return; }
    // not right yet: no stale verdict while the pupil may still be changing a box
    if (fb && !fb.classList.contains('mq-ladder-feedback')) fb.remove();
    _qtSlotSettle = { flatIdx, timer: setTimeout(() => settleSlotAnswer(flatIdx), QT_SLOT_SETTLE_MS) };
}
function settleSlotAnswer(flatIdx) {
    if (!_qtSlotSettle || _qtSlotSettle.flatIdx !== flatIdx) return;
    clearTimeout(_qtSlotSettle.timer);
    _qtSlotSettle = null;
    const a = quizAnswers[flatIdx];
    const test = state.currentQuiz;
    if (!a || a.correct || a.partial || !String(a.studentAnswer).trim()) return;
    if (test && test.settings && test.settings.showFeedback === 'instant') climbQuizLadder(flatIdx);
    refreshQuizFeedback(flatIdx);
}
/** Typing in the drawing again holds the pending try; leaving the drawing ends it. */
function wireSlotSettle(cellEl, flatIdx) {
    let idle = null;
    cellEl.addEventListener('input', () => {
        const many = cellEl.querySelectorAll('input.mq-cellslot').length > 1;
        if (_qtSlotSettle && _qtSlotSettle.flatIdx === flatIdx) {
            clearTimeout(_qtSlotSettle.timer);
            if (many) _qtSlotSettle = null;      // the row is still changing: the idle check below decides
            else _qtSlotSettle.timer = setTimeout(() => settleSlotAnswer(flatIdx), QT_SLOT_SETTLE_MS);
        }
        // several boxes: the row, still for a moment with every box filled, is a try even before
        // the last box's change (its blur) fires
        if (!many) return;
        clearTimeout(idle);
        idle = setTimeout(() => {
            const hidden = document.getElementById('qtAnswerInput');
            const v = hidden && cellEl.contains(hidden) ? String(hidden.value || '').trim() : '';
            const a = quizAnswers[flatIdx];
            if (!v.replace(/[,\s]/g, '')) return;
            if (!a || a.studentAnswer !== v) recordSlotAnswer(flatIdx, v);
            else if (!a.correct && !a.partial) _qtSlotSettle = { flatIdx, timer: null };
            settleSlotAnswer(flatIdx);
        }, QT_SLOT_SETTLE_MS);
    });
    cellEl.addEventListener('focusout', (e) => {
        if (e.relatedTarget && cellEl.contains(e.relatedTarget)) return;
        setTimeout(() => settleSlotAnswer(flatIdx), 0);   // after the box's own change has recorded
    });
}

export function submitQuizTextAnswer(flatIdx, value) {
    recordAnswer(flatIdx, value.trim());
    // In place, not a re-render: this runs on the box's change (its blur), and rebuilding the screen
    // then replaced Next under the pupil's click, so the first Next after typing was swallowed and
    // Tab from the box dropped the focus (Chromebook fit critic R2-1).
    refreshQuizChrome();
    refreshQuizFeedback(flatIdx);
}

// A pointer press in progress (the blur of a box fires its change on mousedown): the feedback
// waits for the click to land, so nothing moves under the pupil's pointer. On a touch tap the
// compatibility mousedown (and so the blur) comes AFTER pointerup, so the tap stays "in flight"
// from pointerdown/touchstart until its click lands or a short time passes (critic r5 Q5-1).
let _qtPointerDown = false;
let _qtTapPending = false;
let _qtTapTimer = 0;
const _qtBusy = () => _qtPointerDown || _qtTapPending;
if (typeof document !== 'undefined') {
    const down = () => { _qtPointerDown = true; _qtTapPending = true; clearTimeout(_qtTapTimer); };
    const up = () => {
        _qtPointerDown = false;
        clearTimeout(_qtTapTimer);
        _qtTapTimer = setTimeout(() => { _qtTapPending = false; }, 700);
    };
    const cancel = () => { _qtPointerDown = false; _qtTapPending = false; clearTimeout(_qtTapTimer); };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('touchstart', down, { capture: true, passive: true });
    document.addEventListener('pointerup', up, true);
    document.addEventListener('touchend', up, { capture: true, passive: true });
    document.addEventListener('pointercancel', cancel, true);
    document.addEventListener('touchcancel', cancel, { capture: true, passive: true });
    document.addEventListener('click', () => { _qtPointerDown = false; _qtTapPending = false; clearTimeout(_qtTapTimer); }, true);
}

/**
 * Instant feedback, in place (merge of the touch numerals lane, r5): after the in-place submit the
 * quiz showed no feedback and its support ladder never drew until the question was drawn again.
 * The feedback line is replaced and the ladder drawn into the live cell (the pupil's inputs are
 * moved, never re-created), without rebuilding the screen.
 */
function refreshQuizFeedback(flatIdx) {
    const test = state.currentQuiz;
    if (!test || !test.settings || test.settings.showFeedback !== 'instant') return;
    if (_qtBusy()) {
        let done = false;
        const later = () => {
            if (done) return;
            done = true;
            document.removeEventListener('click', later, true);
            setTimeout(() => refreshQuizFeedback(flatIdx), 0);
        };
        document.addEventListener('click', later, true);
        const wait = () => { if (done) return; if (!_qtBusy()) later(); else setTimeout(wait, 300); };
        setTimeout(wait, 800);
        return;
    }
    const card = document.querySelector('#quizTakeView .qt-question-card');
    const cellEl = card && card.querySelector('.qt-cell');
    if (!cellEl || String(cellEl.dataset.flatIdx) !== String(flatIdx)) return;
    const answer = quizAnswers[flatIdx];
    const item = state.quizAllQuestions[flatIdx];
    if (!answer || !item) return;
    const qd = item.question.questionData;
    const old = card.querySelector(':scope > .qt-feedback');
    if (answer.studentAnswer === '') { if (old) old.remove(); return; }
    if (!answer.correct) {
        try { drawLadder(cellEl, qd, { kind: cellKindFor({ ...qd, options: [] }), categoryId: qd.categoryId, skillId: qd.skillId || item.question.skillId }); } catch (e) { /* optional */ }
    }
    const tpl = document.createElement('template');
    tpl.innerHTML = quizFeedbackHtml(answer, qd).trim();
    const fb = tpl.content.firstElementChild;
    if (!fb) return;
    if (old) {
        if (old.className === fb.className && old.textContent === fb.textContent) return;
        old.replaceWith(fb);
    } else card.appendChild(fb);
    // owner R-1 / R-2 (lf-vocab r7): a vocabulary cell's focal part, right word and explanation (spoken once, when the
    // verdict changed; on every judged wrong try, ladder or not, as the card and the worksheet)
    try { markVocabFeedback(cellEl, qd, !!answer.correct, { speak: answer.correct ? null : speakExplanation }); } catch (e) { /* optional */ }
    // the ladder message shows whole above the pinned Previous / Next bar (critic r5 Q5-2)
    if (!answer.correct) requestAnimationFrame(() => requestAnimationFrame(() => clearOfPinnedBar(fb)));
}

// The answered count and the page buttons, brought up to date without rebuilding the question.
function refreshQuizChrome() {
    const c = document.getElementById('quizTakeView');
    if (!c) return;
    const total = state.quizAllQuestions.length;
    // the same rule as a full re-render (isAnswered): a row with an empty box is not answered yet
    const answered = quizAnswers.filter(isAnswered).length;
    const count = c.querySelector('.qt-topbar-right > span:last-child');
    if (count) count.textContent = `${answered}/${total} answered`;
    c.querySelectorAll('.qt-q-grid .qt-q-dot').forEach((d, i) => {
        const a = quizAnswers[state.quizOrder[i]];
        if (a) d.classList.toggle('answered', isAnswered(a));
    });
}

function recordAnswer(flatIdx, studentAnswer, { ladder = true } = {}) {
    const qItem = state.quizAllQuestions[flatIdx];
    const qd = qItem.question.questionData;
    const timeSpent = Date.now() - quizQuestionStartTime;

    // Check correctness
    let correct = false;
    const sNorm = String(studentAnswer).trim().toLowerCase();
    const aNorm = String(qd.ans).trim().toLowerCase();
    const slotVerdict = isMultiSelect(qd) ? null : slotAnswerMatches(studentAnswer, qd);

    if (isMultiSelect(qd)) {
        // a set of option ids: right when it is exactly q.ans, in any order
        correct = multiSelectMatches(qd, studentAnswer);
    } else if (typeof slotVerdict === 'boolean') {
        correct = slotVerdict;
    } else if (Array.isArray(qd.acceptedAnswers) && qd.acceptedAnswers.some(a => String(a).trim().toLowerCase() === sNorm)) {
        correct = true;
    } else if (sNorm === aNorm) {
        correct = true;
    } else {
        // Numeric comparison (checker 2026-10-30: parseFloat read "12:00" and "12:15" as 12, so a
        // wrong minute scored as right)
        // (a time compares as a time)
        const sNum = parseFloat(sNorm);
        const aNum = parseFloat(aNorm);
        if (/:/.test(sNorm) || /:/.test(aNorm)) {
            correct = timeAnswersMatch(sNorm, aNorm, qd.skillId);
        } else if (!isNaN(sNum) && !isNaN(aNum) && Math.abs(sNum - aNum) < 0.001) {
            correct = true;
        }
    }

    // A several-box answer is answered only when every box holds something (critic placevalue-phones
    // D1: "73, ," counted as answered, so the review did not warn the pupil)
    let partial = false;
    try {
        const boxes = [...document.querySelectorAll('.qt-question-card input.mq-cellslot')];
        // Critic r2 N1: a word-work answer row (.mq-wwans) is right-aligned with spare leading boxes
        // that stay blank, so a row is partial only when an empty box sits right of a filled one.
        // Every other box (fixed slots, inline blanks, cloze, unit-form places) must be filled.
        const filled = (b) => !!String(b.value || '').trim();
        if (boxes.length > 1 && String(studentAnswer).trim() !== '') {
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
        if (!partial && String(studentAnswer).trim() !== '' && [...document.querySelectorAll('.qt-question-card [data-mq-part] input')].some((b) => !filled(b))) partial = true;
    } catch (e) { /* no DOM: not partial */ }
    const prevAnswer = quizAnswers[flatIdx];
    quizAnswers[flatIdx] = { studentAnswer: String(studentAnswer), correct, timeSpent, partial };
    // owner 2026-11-14: the power-up sound when this item's answer newly turns correct - instant feedback only (a test with
    // end-of-quiz feedback never gives an answer away), never twice for the same answer; gated by the Sound toggle
    if (correct && !partial && !(prevAnswer && prevAnswer.correct && prevAnswer.studentAnswer === String(studentAnswer))
        && state.currentQuiz && state.currentQuiz.settings && state.currentQuiz.settings.showFeedback === 'instant'
        && typeof window !== 'undefined' && typeof window.playCorrectSound === 'function') window.playCorrectSound();
    // Instant feedback only: a wrong answer climbs the item's support ladder; what it showed is kept
    // with the answer (a short list of ids).
    const test = state.currentQuiz;
    // (a drawing's several boxes come through recordSlotAnswer, which climbs once per finished row)
    if (!correct && String(studentAnswer).trim() && test && test.settings && test.settings.showFeedback === 'instant') {
        if (ladder) climbQuizLadder(flatIdx);
    } else if (correct) {
        const ids = shownOf(qd).ids;
        if (ids.length) quizAnswers[flatIdx].help = ids;
    }

    // Broadcast answer to monitor dashboard
    broadcastQuizAnswer(flatIdx, studentAnswer, correct);
    // the page dots and the answered count follow every answer path (a drawing's own boxes record here directly)
    try { refreshQuizChrome(); } catch (e) { /* no quiz screen */ }
}

// ---- Navigation ----

export function navigateQuizQuestion(direction) {
    const total = state.quizAllQuestions.length;
    const newIdx = state.quizQuestionIndex + direction;
    if (newIdx < 0 || newIdx >= total) return;

    // Save text answer before navigating
    const flatIdx = state.quizOrder[state.quizQuestionIndex];
    const input = document.getElementById('qtAnswerInput');
    if (input && input.value.trim()) {
        recordAnswer(flatIdx, input.value.trim());
    }

    state.quizQuestionIndex = newIdx;
    quizQuestionStartTime = Date.now();
    renderQuizInterface();
}

export function jumpToQuizQuestion(displayIndex) {
    // Save current answer first
    const flatIdx = state.quizOrder[state.quizQuestionIndex];
    const input = document.getElementById('qtAnswerInput');
    if (input && input.value.trim()) {
        recordAnswer(flatIdx, input.value.trim());
    }

    state.quizQuestionIndex = displayIndex;
    quizQuestionStartTime = Date.now();
    renderQuizInterface();
}

export function flagQuizQuestion(flatIdx) {
    quizFlags[flatIdx] = !quizFlags[flatIdx];
    renderQuizInterface();
}

/** Skipped and not answered yet: the "Skipped: n" count. */
function skippedOpen() {
    let n = 0;
    for (let i = 0; i < quizSkipped.length; i++) if (quizSkipped[i] && !isAnswered(quizAnswers[i])) n++;
    return n;
}

/** Skip = the Flag: flag the question, leave it unanswered, move on (no answer is recorded). */
export function skipQuizQuestion(flatIdx) {
    if (!quizSkipOn() || quizPhase !== 'active') return;
    quizFlags[flatIdx] = true;
    quizSkipped[flatIdx] = true;
    if (quizReturn && quizReturn.active) { quizReturnNext(true); return; }
    const total = state.quizAllQuestions.length;
    if (state.quizQuestionIndex < total - 1) {
        state.quizQuestionIndex++;
        quizQuestionStartTime = Date.now();
        renderQuizInterface();
    } else {
        showQuizReview();
    }
}

/** The return pass: the next flagged / unanswered question, or the review once they are all back. */
export function quizReturnNext(skipping) {
    if (!quizReturn || !quizReturn.active || quizPhase !== 'active') return;
    if (!skipping) {
        const flatIdx = state.quizOrder[state.quizQuestionIndex];
        const input = document.getElementById('qtAnswerInput');
        if (input && input.value.trim()) recordAnswer(flatIdx, input.value.trim());
        if (isAnswered(quizAnswers[flatIdx])) quizFlags[flatIdx] = false;
    }
    quizReturn.pos++;
    if (quizReturn.pos >= quizReturn.queue.length) {
        quizReturn.active = false;
        quizReturn.done = true;
        showQuizReview();
        return;
    }
    state.quizQuestionIndex = quizReturn.queue[quizReturn.pos];
    quizQuestionStartTime = Date.now();
    renderQuizInterface();
}

// ---- Review Screen ----

export function showQuizReview() {
    // Save current answer
    const flatIdx = state.quizOrder[state.quizQuestionIndex];
    const input = document.getElementById('qtAnswerInput');
    if (input && input.value.trim()) {
        recordAnswer(flatIdx, input.value.trim());
    }
    // Before the review: the skipped (flagged) and unanswered questions come back, once per run.
    // The pass is exactly the skipped questions still unanswered - the same n as the "Skipped: n" pill. A flagged
    // question with an answer stays in the normal flag review; a blank never skipped is not in it (critic r1 F4).
    if (quizSkipOn() && !quizReturn && quizPhase === 'active') {
        const queue = state.quizOrder.map((fIdx, d) => (quizSkipped[fIdx] && !isAnswered(quizAnswers[fIdx]) ? d : -1)).filter((d) => d >= 0);
        if (queue.length) {
            const qr = { queue, pos: -1, active: false, done: false };
            quizReturn = qr;
            showSkipReturnIntro(queue.length, 'quiz', () => {
                // the quiz may have been submitted under the intro (timer expiry): no pass on a finished quiz (F3)
                if (quizReturn !== qr || quizPhase !== 'active') return;
                qr.active = true;
                quizReturnNext(true);
            });
            return;
        }
    }

    quizPhase = 'review';
    const test = state.currentQuiz;
    const container = document.getElementById('quizTakeView');
    if (!container || !test) return;

    const allQs = state.quizAllQuestions;
    const total = allQs.length;
    const answered = quizAnswers.filter(isAnswered).length;
    const flagged = quizFlags.filter(f => f).length;
    const unanswered = total - answered;

    // Build review list, optionally grouped by section
    const sectionMode = test.settings.sectionMode || 'sequential';
    const multiSection = test.sections.length > 1;
    let reviewListHtml = '';

    if (sectionMode === 'sequential' && multiSection) {
        // Group by section — iterate in display order, insert headers on section change
        let currentSIdx = -1;
        state.quizOrder.forEach((fIdx, displayIdx) => {
            const sIdx = allQs[fIdx].sectionIdx;
            if (sIdx !== currentSIdx) {
                currentSIdx = sIdx;
                const section = test.sections[sIdx];
                const sectionQs = allQs.filter(q => q.sectionIdx === sIdx);
                const sAnswered = sectionQs.filter(q => isAnswered(quizAnswers[q.globalIdx])).length;
                reviewListHtml += `<div class="qt-section-header" style="margin-top:${displayIdx > 0 ? '12px' : '0'};">${escHtml(section.label)} (${sAnswered}/${sectionQs.length})</div>`;
            }
            const a = quizAnswers[fIdx];
            const f = quizFlags[fIdx];
            let status = '';
            if (!isAnswered(a)) status = '<span class="qt-review-status" style="color:#f97316;">&#9711;</span>';
            else status = '<span class="qt-review-status" style="color:#06D6A0;">&#10003;</span>';
            if (f) status += ' <span style="color:#f97316;font-size:0.8rem;">flagged</span>';
            const qText = escHtml((allQs[fIdx].question.questionData.text || '').replace(/<[^>]*>/g, '')).substring(0, 60);
            reviewListHtml += `<div class="qt-review-item" onclick="jumpFromReview(${displayIdx})">
                ${status}
                <span>Q${displayIdx + 1}: ${qText}</span>
            </div>`;
        });
    } else {
        // Flat list
        state.quizOrder.forEach((fIdx, displayIdx) => {
            const a = quizAnswers[fIdx];
            const f = quizFlags[fIdx];
            let status = '';
            if (!isAnswered(a)) status = '<span class="qt-review-status" style="color:#f97316;">&#9711;</span>';
            else status = '<span class="qt-review-status" style="color:#06D6A0;">&#10003;</span>';
            if (f) status += ' <span style="color:#f97316;font-size:0.8rem;">flagged</span>';
            const qText = escHtml((allQs[fIdx].question.questionData.text || '').replace(/<[^>]*>/g, '')).substring(0, 60);
            reviewListHtml += `<div class="qt-review-item" onclick="jumpFromReview(${displayIdx})">
                ${status}
                <span>Q${displayIdx + 1}: ${qText}</span>
            </div>`;
        });
    }

    container.innerHTML = `
        <div class="qt-review">
            <h3>Review Your Answers</h3>
            <div class="qt-review-summary">
                <div class="qt-review-stat">
                    <div class="qt-review-stat-val">${answered}</div>
                    <div class="qt-review-stat-label">Answered</div>
                </div>
                <div class="qt-review-stat">
                    <div class="qt-review-stat-val" style="color:#f97316;">${unanswered}</div>
                    <div class="qt-review-stat-label">Unanswered</div>
                </div>
                <div class="qt-review-stat">
                    <div class="qt-review-stat-val" style="color:#f97316;">${flagged}</div>
                    <div class="qt-review-stat-label">Flagged</div>
                </div>
            </div>
            <div class="qt-review-list">
                ${reviewListHtml}
            </div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:20px;">
                <button class="qt-nav-btn prev" onclick="backFromReview()">Back to Questions</button>
                <button class="qt-nav-btn submit" onclick="submitQuiz()">Submit Test</button>
            </div>
        </div>
    `;
}

export function jumpFromReview(displayIndex) {
    quizPhase = 'active';
    state.quizQuestionIndex = displayIndex;
    quizQuestionStartTime = Date.now();
    renderQuizInterface();
}

export function backFromReview() {
    quizPhase = 'active';
    renderQuizInterface();
}

// ---- Submit Test ----

export async function submitQuiz() {
    // Save current answer if still on a question
    if (quizPhase === 'active') {
        const flatIdx = state.quizOrder[state.quizQuestionIndex];
        const input = document.getElementById('qtAnswerInput');
        if (input && input.value.trim()) {
            recordAnswer(flatIdx, input.value.trim());
        }
    }

    quizPhase = 'results';
    // Timer expiry under the return-pass intro or mid-pass: the intro goes, still-skipped questions are "skipped" (F3)
    clearSkipReturnUI();
    if (quizTimerInterval) {
        clearInterval(quizTimerInterval);
        quizTimerInterval = null;
    }

    const test = state.currentQuiz;
    const result = state.currentQuizResult;
    if (!test || !result) return;

    // A question the pupil skipped and never answered is "skipped" (scored as not answered)
    for (let i = 0; i < quizAnswers.length; i++) {
        if (quizSkipped[i] && !isAnswered(quizAnswers[i])) { quizAnswers[i].skipped = true; quizAnswers[i].correct = false; }
    }
    quizReturn = null;

    // Calculate score across all sections
    const allQs = state.quizAllQuestions;
    let score = 0;
    for (let i = 0; i < allQs.length; i++) {
        if (quizAnswers[i].correct) {
            score += allQs[i].question.points || 1;
        }
    }

    result.completedAt = Date.now();
    result.answers = quizAnswers;
    result.score = score;
    result.percentage = Math.round((score / result.totalPoints) * 100);

    // Broadcast submission to monitor dashboard
    broadcastQuizSubmit(result);

    // Save result
    try {
        await saveResult(result);
    } catch (e) {
        console.warn('Failed to save quiz result:', e);
    }

    showQuizResults();
}

// ---- Results Screen ----

/** The pupil's breakdown mark: a tick, a cross, or - for a question still skipped after the return pass - a neutral
 *  "Skipped" (never a red cross: a skip is not a wrong answer; the teacher's view reads "Skipped" too). */
function resultIcon(a) {
    if (a && a.correct) return '<span class="correct-icon">&#10003;</span>';
    if (a && a.skipped) return '<span class="skipped-icon" aria-label="Skipped">Skipped</span>';
    return '<span class="incorrect-icon">&#10007;</span>';
}

function showQuizResults() {
    const test = state.currentQuiz;
    const result = state.currentQuizResult;
    const container = document.getElementById('quizTakeView');
    if (!container || !test || !result) return;

    const allQs = state.quizAllQuestions;
    const pass = result.percentage >= (test.settings.passingScore || 70);
    const timeTaken = result.completedAt && result.startedAt
        ? Math.round((result.completedAt - result.startedAt) / 60000)
        : 0;

    const showBreakdown = test.settings.showFeedback !== 'none';
    const multiSection = test.sections.length > 1;

    // Build question breakdown
    let breakdownHtml = '';
    if (showBreakdown) {
        if (multiSection) {
            // Group by section
            let currentSIdx = -1;
            state.quizOrder.forEach((fIdx, displayIdx) => {
                const sIdx = allQs[fIdx].sectionIdx;
                if (sIdx !== currentSIdx) {
                    currentSIdx = sIdx;
                    breakdownHtml += `<h4 style="margin:16px 0 6px;font-size:0.9rem;">${escHtml(test.sections[sIdx].label)}</h4>`;
                }
                const q = allQs[fIdx].question;
                const a = result.answers[fIdx];
                const icon = resultIcon(a);
                let detail = '';
                if (a && !a.correct && test.settings.showFeedback === 'end') {
                    detail = `<span style="font-size:0.78rem;color:var(--text-dim);">Answer: ${itemHtml(q.questionData, escHtml(quizAnswerText(q.questionData, q.questionData.ans)))}</span>`;
                }
                breakdownHtml += `<div class="qt-result-q${a && a.skipped ? ' qt-result-skipped' : ''}">
                    ${icon}
                    <span>Q${displayIdx + 1}</span>
                    <span style="flex:1;font-size:0.82rem;color:var(--text-dim);">${escHtml((q.questionData.text || '').replace(/<[^>]*>/g, '')).substring(0, 50)}</span>
                    ${detail}
                </div>`;
            });
        } else {
            // Flat list
            state.quizOrder.forEach((fIdx, displayIdx) => {
                const q = allQs[fIdx].question;
                const a = result.answers[fIdx];
                const icon = resultIcon(a);
                let detail = '';
                if (a && !a.correct && test.settings.showFeedback === 'end') {
                    detail = `<span style="font-size:0.78rem;color:var(--text-dim);">Answer: ${itemHtml(q.questionData, escHtml(quizAnswerText(q.questionData, q.questionData.ans)))}</span>`;
                }
                breakdownHtml += `<div class="qt-result-q${a && a.skipped ? ' qt-result-skipped' : ''}">
                    ${icon}
                    <span>Q${displayIdx + 1}</span>
                    <span style="flex:1;font-size:0.82rem;color:var(--text-dim);">${escHtml((q.questionData.text || '').replace(/<[^>]*>/g, '')).substring(0, 50)}</span>
                    ${detail}
                </div>`;
            });
        }
    }

    container.innerHTML = `
        <div class="qt-results">
            <div class="qt-score-circle ${pass ? 'pass' : 'fail'}">${result.percentage}%</div>
            <h2 style="margin:0 0 4px;">${pass ? 'Passed!' : 'Keep Practicing'}</h2>
            <p style="color:var(--text-dim);margin:0 0 8px;">${escHtml(test.name)}</p>
            <div class="qt-result-details">
                <div class="qt-result-stat">
                    <div class="qt-result-stat-val">${result.score}/${result.totalPoints}</div>
                    <div class="qt-result-stat-label">Score</div>
                </div>
                <div class="qt-result-stat">
                    <div class="qt-result-stat-val">${result.percentage}%</div>
                    <div class="qt-result-stat-label">Percentage</div>
                </div>
                <div class="qt-result-stat">
                    <div class="qt-result-stat-val">${timeTaken} min</div>
                    <div class="qt-result-stat-label">Time</div>
                </div>
            </div>
            ${showBreakdown ? `
                <div class="qt-result-breakdown">
                    <h4 style="margin:0 0 10px;">Question Breakdown</h4>
                    ${breakdownHtml}
                </div>
            ` : ''}
            <div class="qt-result-actions">
                <button class="qb-toolbar-btn export" onclick="downloadQuizStudentResults()">Download Results</button>
                <button class="qb-toolbar-btn primary" onclick="goHome()">Home</button>
            </div>
        </div>
    `;
}

export function downloadQuizStudentResults() {
    const result = state.currentQuizResult;
    if (!result) return;
    const json = JSON.stringify(result, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quiz-result-${result.studentName || 'student'}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

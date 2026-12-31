// js/modules/lesson-player/youdo.js
// THE LESSON PLAYER'S YOU DO (design/cards/lesson-player D9): the practice card itself, not a copy of it. The whole
// #gameView is lent to the player's stage and played by its own code - the same cell, Check, Skip and its return pass, the
// wrong-answer support ladder, Hint, progress and history (game-control.js, answer-check.js, game-flow.js) - with the
// lesson's six dealt questions (state.lessonRun) in place of freshly generated ones. This file only lends the view, starts
// the run and puts everything back.
//
//   startRun({ref, questions, onEnd})   start a run; onEnd({score, of, marks}) once, in place of the app's end screen
//   lendView(stage) / returnView()      put #gameView in the stage / back in its own place (the run goes on)
//   stopRun()                           over or left: an unfinished run is saved as every left practice run is, settings restored

import { state } from '../state.js';
import { startGame } from '../game-control.js';
import { exitGame, showView } from '../navigation.js';

const KEPT = ['category', 'skill', 'range', 'decimalPlaces', 'gameMode', 'infinityMode', 'isMixedMode', 'mixedModeSettings', 'skillOptions', 'adaptiveModeEnabled', 'mapMode', 'quizMode', 'timerDuration', 'problemCount'];
let run = null;
let home = null;      // where #gameView stands in the page

const view = () => document.getElementById('gameView');

export function lendView(stage) {
    const v = view();
    if (!v || !stage || v.parentElement === stage) return;
    if (!home) { home = document.createComment('gameView'); v.before(home); }
    stage.appendChild(v);
}

export function returnView() {
    const v = view();
    if (home && v) { home.replaceWith(v); v.style.zoom = ''; }
    home = null;
}

export function startRun({ ref, questions, onEnd }) {
    stopRun();
    const kept = {};
    for (const k of KEPT) kept[k] = state[k];
    run = { kept, before: ((document.querySelector('.view.active') || {}).id) || 'homeView' };
    state.lessonRun = {
        category: ref.categoryId, skill: ref.skillId, questions,
        onEnd: () => {
            const h = (state.questionHistory || []).slice(0, questions.length);
            // (a problem right only after a wrong try is right, as the practice card scores it)
            const res = { score: state.score, of: questions.length, marks: questions.map((q, i) => ((h[i] && h[i].status) || 'skipped')) };
            stopRun();
            onEnd(res);
        },
    };
    Object.assign(state, {
        gameMode: 'practice', infinityMode: false, isMixedMode: false, adaptiveModeEnabled: false, mapMode: false, quizMode: false,
        mixedModeSettings: { totalProblemsEnabled: true, totalProblems: questions.length, timeChoice: 'teacher', timer: 0 },
    });
    startGame();
}

/** The run is over or left: the view that was open before it and the app's own settings come back. */
export function stopRun() {
    if (!run) { returnView(); return; }
    const { kept, before } = run;
    run = null;
    const ended = state._runEnded;
    if (!ended) {
        // (Exit's own path: stops the timers and saves the row of a run left early; nothing answered yet = no row)
        const any = (state.questionHistory || []).some((h) => h && h.status);
        if (!any) state.qCount = 0;
        exitGame({ ask: false });
        state._runEnded = true;
    }
    delete state.lessonRun;
    Object.assign(state, kept);
    returnView();
    showView(before);
}

export default { startRun, stopRun, lendView, returnView };

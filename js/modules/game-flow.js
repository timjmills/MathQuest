import { state } from './state.js';
import { SKILLS } from './data.js';
import { endCardSkipReturn } from './skip-rule.js';

export function showModal(message, onOk) {
    const modal = document.createElement("div");
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;";
    modal.innerHTML = `
        <div style="background:var(--bg-card);padding:28px 36px;border-radius:20px;text-align:center;max-width:320px;box-shadow:0 20px 50px rgba(0,0,0,0.3);">
            <p style="font-size:1.2rem;font-weight:800;margin-bottom:20px;color:var(--text-bright);">${message}</p>
            <button class="btn btn-primary" style="padding:12px 32px;">OK</button>
        </div>
    `;
    modal.querySelector("button").onclick = () => {
        modal.remove();
        if (onOk) onOk();
    };
    document.body.appendChild(modal);
}

export function getGameDescriptionText() {
    // Get the skill label
    let skillLabel = "";
    const skillsList = SKILLS[state.category] || [];
    const skillObj = skillsList.find(s => s.v === state.skill);
    if (skillObj) {
        skillLabel = skillObj.l;
    }

    // Format the range
    let rangeText = "";
    if (state.category === "operations" || state.category === "patterns" ||
        state.category === "rounding" || state.category === "doubling") {
        rangeText = ` (up to ${state.range.toLocaleString()})`;
    }

    // Get category name
    const categorySelect = document.getElementById("categorySelect");
    // no selected option (a second sheet started from code, selectedIndex -1) must not throw and lose the result
    const _catOpt = categorySelect && categorySelect.options[categorySelect.selectedIndex];
    const categoryName = _catOpt ? _catOpt.text : String(state.category || '');

    // Build description
    if (skillLabel) {
        return `${skillLabel}${rangeText}`;
    } else {
        return `${categoryName}${rangeText}`;
    }
}

export function showEndGameModal(win, message) {
    const modal = document.createElement("div");
    modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;";

    // Mascot replaces the emoji crown — owl-rocket on a win, encouraging mascot on a loss.
    const mascotMarkup = (typeof window !== 'undefined' && typeof window.getMascotSVG === 'function')
        ? `<div style="display:flex;justify-content:center;margin-bottom:8px;">${window.getMascotSVG(96)}</div>`
        : `<div style="font-size:3.5rem;margin-bottom:12px;">${win ? "🎉" : "💪"}</div>`;
    const scoreText = `Score: ${state.score} Correct`;
    const gameDescription = getGameDescriptionText();
    const sessionTimeStr = (typeof window !== 'undefined' && window.getSessionTimeFormatted) ? window.getSessionTimeFormatted() : '';
    // End-of-session sound + mascot cheer
    if (typeof window !== 'undefined') {
        if (typeof window.playSfx === 'function') window.playSfx(win ? 'gameover' : 'wrong');
        if (win && typeof window.flashMascotCheer === 'function') window.flashMascotCheer('Great session!');
    }

    // Session stats for end-game summary
    const sxp = state.sessionXp || 0;
    const badges = Array.isArray(state.sessionBadges) ? state.sessionBadges : [];
    const recentBadgeText = badges.length ? badges.slice(-3).join(', ') : '';
    const sessionStatsHTML = (sxp > 0 || recentBadgeText) ? `
        <div style="background:var(--mq-purple-soft);border:2px solid var(--mq-purple-l);border-radius:14px;padding:14px 18px;margin:12px 0;font-size:0.95rem;color:var(--mq-ink-2);font-weight:700;">
            ${sxp > 0 ? `<div>+ <strong style="color:var(--mq-purple);">${sxp} XP</strong> this session</div>` : ''}
            ${recentBadgeText ? `<div style="margin-top:6px;">🏆 ${recentBadgeText}</div>` : ''}
        </div>
    ` : '';

    // Show win/lose banner for boss and race modes
    const showBanner = state.gameMode === "boss" || state.gameMode === "race";
    const bannerText = win ? "🏆 YOU WIN! 🏆" : "☹️ YOU LOST ☹️";
    const bannerColor = win ? "linear-gradient(135deg, #06D6A0, #00BFA5)" : "linear-gradient(135deg, #EF476F, #C1121F)";
    const bannerHTML = showBanner ? `
        <div style="background:${bannerColor};color:white;padding:16px 24px;border-radius:16px;margin-bottom:16px;font-size:1.8rem;font-weight:900;text-shadow:2px 2px 4px rgba(0,0,0,0.3);animation:bannerPulse 1s ease-in-out infinite;">
            ${bannerText}
        </div>
        <style>
            @keyframes bannerPulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.05); }
            }
        </style>
    ` : "";

    modal.innerHTML = `
        <div style="background:var(--mq-paper);padding:32px 40px;border:2px solid var(--mq-rule);border-radius:24px;text-align:center;max-width:440px;box-shadow:0 6px 0 0 var(--mq-rule), 0 20px 50px rgba(0,0,0,0.18);">
            ${bannerHTML}
            ${mascotMarkup}
            <h2 style="font-size:1.5rem;font-weight:900;margin-bottom:8px;color:var(--mq-ink);letter-spacing:-0.01em;">${message}</h2>
            ${sessionStatsHTML}
            <div style="background:var(--bg-card-light);padding:12px 20px;border-radius:12px;margin-bottom:12px;">
                <p style="font-size:0.9rem;font-weight:700;color:var(--text-dim);margin-bottom:4px;">Challenge</p>
                <p style="font-size:1rem;font-weight:800;color:var(--accent-cyan);">${gameDescription}</p>
            </div>
            <p style="font-size:1.2rem;font-weight:800;margin-bottom:8px;color:var(--accent-purple);">${scoreText}</p>
            ${sessionTimeStr ? `<p style="font-size:0.85rem;font-weight:600;margin-bottom:24px;color:var(--text-dim);">Time: ${sessionTimeStr}</p>` : '<div style="margin-bottom:24px;"></div>'}
            <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
                <button class="btn btn-primary" id="playAgainBtn" style="padding:14px 28px;font-size:1rem;">🔄 Play Again</button>
                <button class="btn btn-secondary" id="homeBtn" style="padding:14px 28px;font-size:1rem;">🏠 Home</button>
            </div>
        </div>
    `;

    modal.querySelector("#playAgainBtn").onclick = () => {
        modal.remove();
        startGame(); // Restart with same settings
    };

    modal.querySelector("#homeBtn").onclick = () => {
        modal.remove();
        showView("homeView");
    };

    document.body.appendChild(modal);
}

// Update goal progress display
export function updateGoalProgress() {
    const settings = state.mixedModeSettings;
    const progressEl = document.getElementById('goalProgress');
    if (!progressEl) return;

    if (!settings || (!settings.totalProblemsEnabled && !settings.correctGoalEnabled)) {
        progressEl.style.display = 'none';
        return;
    }

    let progressText = '';

    // Show correct goal progress
    if (settings.correctGoalEnabled && settings.correctGoal) {
        progressText = `🎯 ${state.score}/${settings.correctGoal}`;
    }

    // Show total problems progress
    if (settings.totalProblemsEnabled && settings.totalProblems) {
        // the return pass reads "Fixing k of n", not "Q5/5" (ruling R3)
        const sr = state.skipReturn;
        const qText = sr && sr.active && sr.pos >= 0
            ? `Fixing ${sr.pos + 1} of ${sr.queue.length}`
            : `Q${state.qCount}/${settings.totalProblems}`;
        progressText = progressText ? `${progressText} | ${qText}` : qText;
    }

    if (progressText) {
        progressEl.textContent = progressText;
        progressEl.style.display = 'inline';
    } else {
        progressEl.style.display = 'none';
    }
}

// Check if problem goals from Mixed Mode are met
export function checkProblemGoals() {
    const settings = state.mixedModeSettings;
    if (!settings) return false;

    // Check if correct goal is reached (win condition)
    if (settings.correctGoalEnabled && settings.correctGoal) {
        if (state.score >= settings.correctGoal) {
            setTimeout(() => {
                endGame(true, `🎯 Goal Reached! You got ${settings.correctGoal} correct!`);
            }, 600);
            return true;
        }
    }

    // Check if total problems limit is reached
    if (settings.totalProblemsEnabled && settings.totalProblems) {
        if (state.qCount >= settings.totalProblems) {
            // Skip (lf-hosts): skipped problems still to come back, or the return pass under way - the normal advance
            // (nextQuestion) runs the return pass and then the end screen.
            if (state.gameMode === 'practice' && !state.quizMode && ((state.skipReturn && !state.skipReturn.done)
                || (!state.skipReturn && (state.questionHistory || []).some((h) => h && h.status === 'skipped' && h.q)))) return false;
            // Check if they met the correct goal
            const metGoal = !settings.correctGoalEnabled || (state.score >= settings.correctGoal);
            setTimeout(() => {
                if (metGoal) {
                    endGame(true, `Completed ${settings.totalProblems} problems! Score: ${state.score}`);
                } else {
                    endGame(false, `Needed ${settings.correctGoal} correct, got ${state.score}`);
                }
            }, 600);
            return true;
        }
    }

    return false;
}

export function endGame(win, message) {
    // A run ends exactly once (lf-hosts F3): the goal check's 600 ms end, the advance past the last item (_endRun), the
    // timer and Finish all land here; only the first writes the session row and opens the end screen. startGame clears it.
    if (state._runEnded) return;
    state._runEnded = true;
    // The return pass ends with the run (timer expiry, goal reached): its intro and banner go, items still skipped
    // stay "skipped" (critic r1 F3).
    endCardSkipReturn();
    if (state.timerInterval) clearInterval(state.timerInterval);
    if (state.cpuInterval) clearInterval(state.cpuInterval);
    if (state.bossInterval) clearInterval(state.bossInterval);

    // Stop session timer
    if (typeof window !== 'undefined' && window.stopSessionTimer) {
        window.stopSessionTimer();
    }
    // Stop banner timer
    if (typeof window !== 'undefined' && window.stopBannerTimer) {
        window.stopBannerTimer();
    }
    // Stop tab detection
    if (typeof window !== 'undefined' && window.removeTabDetection) {
        window.removeTabDetection();
    }
    // Stop fullscreen detection
    if (typeof window !== 'undefined' && window.removeFullscreenDetection) {
        window.removeFullscreenDetection();
    }
    // Dismiss the floating calculator if it was left open
    if (typeof window !== 'undefined' && window.hideCalculator) {
        try { window.hideCalculator(); } catch {}
    }

    // Badge triggers for game end
    if (typeof window !== 'undefined' && window.checkBadgeTriggers) {
        window.checkBadgeTriggers('game_end', {
            qCount: state.qCount,
            sessionTimeMs: state.sessionTimeMs
        });
    }

    // Reset review session flag
    state.isReviewSession = false;

    // Save to session history
    saveToSessionHistory(win);

    // (a lesson's You do ends inside the lesson, not on the app's end screen)
    if (state.lessonRun) { state.lessonRun.onEnd(); return; }

    showEndGameModal(win, message || (win ? "Nice work!" : "Good try!"));
}

export function saveWorksheetToHistory(correct, total, isPassing, skipped = 0) {
    const gameDesc = getGameDescriptionText();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const dayName = now.toLocaleDateString('en-US', { weekday: 'short' });
    const percentage = Math.round((correct / total) * 100);

    // Calculate duration
    const duration = state.sessionStartTime
        ? Math.round((now - state.sessionStartTime) / 1000 / 60)
        : 0;
    const durationStr = duration > 0 ? `${duration} min` : "< 1 min";

    state.sessionHistory.unshift({
        date: dateStr,
        day: dayName,
        time: timeStr,
        duration: durationStr,
        mode: "📝 Worksheet",
        challenge: gameDesc,
        score: `${correct}/${total}`,
        result: isPassing ? "✅ Pass" : "❌ Retry",
        percentage: percentage,
        timestamp: now.getTime(),
        skipped: skipped || 0
    });

    // Keep only last 100 entries
    if (state.sessionHistory.length > 100) {
        state.sessionHistory = state.sessionHistory.slice(0, 100);
    }

    // Mark today as played and save to cookies
    markTodayAsPlayed();
    renderSessionHistory();
}

/**
 * A lesson's Exit ticket, finished (design/cards/lesson-player D7): ONE row, no new store. The score is the string every
 * reader of the history shows; the teacher sees it as "Lesson exit" beside the lesson's name.
 */
export function saveLessonExit({ lessonId, title, seed, score, of, attempt = 1 }) {
    const now = new Date();
    state.sessionHistory.unshift({
        type: 'lesson-exit',
        lessonId, seed, of, attempt,
        date: now.toISOString().split('T')[0],
        day: now.toLocaleDateString('en-US', { weekday: 'short' }),
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        duration: '',
        mode: attempt > 1 ? `Lesson exit, try ${attempt}` : 'Lesson exit',
        challenge: title || lessonId,
        score: `${score}/${of}`,
        result: 'Finished',
        percentage: of > 0 ? Math.round((score / of) * 100) : 0,
        timestamp: now.getTime(),
    });
    if (state.sessionHistory.length > 100) state.sessionHistory = state.sessionHistory.slice(0, 100);
    markTodayAsPlayed();
    renderSessionHistory();
}

export function saveToSessionHistory(win) {
    const modeNames = {
        practice: "🎓 Practice",
        boss: "🐉 Boss Battle",
        race: "🏎️ Car Race",
        worksheet: "📝 Worksheet"
    };

    const gameDesc = getGameDescriptionText();
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const dayName = now.toLocaleDateString('en-US', { weekday: 'short' });

    // Calculate duration
    const duration = state.sessionStartTime
        ? Math.round((now - state.sessionStartTime) / 1000 / 60)
        : 0;
    const durationStr = duration > 0 ? `${duration} min` : "< 1 min";

    // Build per-skill breakdown from session tracking
    const skillBreakdown = {};
    if (state.currentSessionSkills) {
        for (const [sid, data] of Object.entries(state.currentSessionSkills)) {
            skillBreakdown[sid] = { a: data.attempted, c: data.correct, t: data.timeMs, l: data.label };
        }
    }
    // The support ladder: the supports and worked steps shown after wrong answers (small counts).
    if (state.sessionHelp && typeof state.sessionHelp === 'object') {
        for (const [sid, h] of Object.entries(state.sessionHelp)) {
            if (!h || !Object.keys(h).length) continue;
            if (!skillBreakdown[sid]) skillBreakdown[sid] = { a: 0, c: 0, t: 0, l: sid };
            skillBreakdown[sid].h = { ...h };
        }
    }

    state.sessionHistory.unshift({
        date: dateStr,
        day: dayName,
        time: timeStr,
        duration: durationStr,
        durationMs: state.sessionStartTime ? (now.getTime() - state.sessionStartTime) : 0,
        mode: modeNames[state.gameMode] || state.gameMode,
        challenge: gameDesc,
        score: `${state.score}/${state.qCount}`,
        result: win ? "✅ Win" : "❌ Loss",
        percentage: state.qCount > 0 ? Math.round((state.score / state.qCount) * 100) : 0,
        timestamp: now.getTime(),
        incomplete: false,
        skills: skillBreakdown,
        // problems still skipped after the return pass (scored as not answered; lf-hosts skip)
        skipped: (state.questionHistory || []).filter((h) => h && (h === 'skipped' || h.status === 'skipped')).length,
        // of those, skipped after a wrong try: the wrong try stays visible to the teacher (critic r1 F6)
        skippedAfterWrong: (state.questionHistory || []).filter((h) => h && h.status === 'skipped' && h.wasWrong).length
    });

    // Reset session skill tracking
    state.currentSessionSkills = {};
    state.sessionHelp = {};

    // Keep only last 100 entries
    if (state.sessionHistory.length > 100) {
        state.sessionHistory = state.sessionHistory.slice(0, 100);
    }

    // Mark today as played and save to cookies
    markTodayAsPlayed();
    renderSessionHistory();
}

// Filter history by time period

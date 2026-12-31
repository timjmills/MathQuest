import { state } from './state.js';
import { DOMAINS, SKILLS, getDomainByCategory, getSkillGrade, gradeCircleHTML, GRADE_COLORS } from './data.js';
import { setCookie, getCookie } from './storage.js';
import { splitOptionSuffix, decodeOptionPayload } from './skill-option-codec.js';
import { skillIndexEntry } from './skill-search.js';
import { describeOptions, describePupilOptions } from './skill-options.js';
import { getSetOptions } from './skill-option-store.js';
import { registerSkillOptionsHost, skillOptionsGearHTML, skillOptionsPanelHTML, escHTML } from './skill-options-ui.js';
import { searchSkillIndex } from './skill-search.js';
import { pupilNameOf, pupilCardParts } from './pupil-names.js';

// Card and chip names (explorer check D1, 2026-11-05): the FULL label without its leading icons — never cut to
// 12 or 20 characters ("Add within 2" for two different skills). CSS clamps it (2 lines on a card, an ellipsis on a
// chip) and the full name stays in title / aria-label. Cards saved with an old cut name show the full label again.
const QS_LEAD_ICONS = /^[\s\u{1F300}-\u{1FAFF}☀-➿⬀-⯿️‍½]+/u;
export const qsCleanName = (label) => String(label || '').replace(QS_LEAD_ICONS, '').trim() || String(label || '');
/** The name a Quick Start card shows: a curated short name ("Mult Facts"), else the full cleaned label. */
export function qsCardName(card) {
    const full = qsCleanName(card && card.skillLabel);
    const sn = card && card.shortName ? String(card.shortName) : '';
    if (!sn) return full;
    const cut = sn.replace(/\s+$/, '');
    return full.startsWith(cut) && cut.length < full.length ? full : sn;   // an old 12-character cut: show it all
}
/**
 * The name a pupil sees (explorer check r2 D1): the pupil name from pupil-names.js — no "(Visual)", "(MAP)", "Denom" —
 * the same name the explorer shows, so a picked skill reads the same everywhere. A curated short name ("Mult Facts")
 * is kept. Cards saved earlier carry the raw label; the name is read from the skill id, so they change too.
 */
export function qsPupilName(card) {
    if (!card) return '';
    const full = qsCleanName(card.skillLabel);
    const sn = card.shortName ? String(card.shortName).replace(/\s+$/, '') : '';
    if (sn && !(full.startsWith(sn) && sn.length <= full.length)) return sn;   // curated, not the label or an old cut of it
    return pupilNameOf(card.categoryId, card.skillId, card.skillLabel) || full;
}
/**
 * The one name a pupil sees for a skill on its Quick Start card, the options sheet and the chip (critic r1 F7): the
 * grid's own name for the card when the skill has one (qsCardNames, so a curated "Mult Facts" or a category-suffixed
 * twin reads the same in all three), else the pupil name map.
 */
export function qsPupilNameFor(categoryId, skillId, skillLabel = '') {
    const cards = window.customQuickSkills || [];
    const i = cards.findIndex((x) => x.categoryId === categoryId && x.skillId === skillId);
    if (i > -1) return qsCardNames(cards, true)[i];
    return pupilNameOf(categoryId, skillId, skillLabel) || qsCleanName(skillLabel) || String(skillId);
}
/** Names for a whole grid: two cards never read the same (the same label in two categories adds the category). */
export function qsCardNames(cards, pupil = false) {
    const names = (cards || []).map(pupil ? qsPupilName : qsCardName);
    const count = new Map();
    for (const n of names) count.set(n, (count.get(n) || 0) + 1);
    return names.map((n, i) => (count.get(n) > 1 && cards[i].categoryName ? `${n} (${cards[i].categoryName})` : n));
}

// A Quick Start card may carry the skill's options (`card.opts`, packed): a teacher link
// "EA~C78" makes a "Mult Facts" card that drills only the 7s and 8s, and a teacher can set them
// on a card in Edit mode. Tapping the card puts the skill in the set WITH those options. The card
// keeps them in localStorage with the rest of the grid, so they survive a reload on that device.
function _cardFor(categoryId, skillId) {
    return (window.customQuickSkills || []).find(s => s.skillId === skillId && s.categoryId === categoryId) || null;
}
registerSkillOptionsHost('qs', {
    entry: (i) => { const c = window.customQuickSkills && window.customQuickSkills[i]; return c ? { categoryId: c.categoryId, skillId: c.skillId } : null; },
    read: (i) => (window.customQuickSkills[i] && window.customQuickSkills[i].opts) || {},
    write: (i, packed) => {
        const c = window.customQuickSkills[i];
        if (!c) return;
        if (Object.keys(packed).length) c.opts = packed; else delete c.opts;
        delete c.linkOpts;          // the teacher has now chosen these on this device
        saveQuickSkills();
    },
    swap: (i, to) => {
        const c = window.customQuickSkills[i];
        const info = skillIndexEntry(to.categoryId, to.skillId);
        if (!c || !info || _cardFor(to.categoryId, to.skillId)) return false;
        Object.assign(c, { categoryId: to.categoryId, skillId: to.skillId, skillLabel: info.skillLabel, categoryIcon: info.categoryIcon, categoryName: info.categoryName });
        if (Object.keys(to.opts || {}).length) c.opts = { ...to.opts }; else delete c.opts;
        delete c.linkOpts;
        saveQuickSkills();
        return true;
    },
    rerender: () => renderQuickSkillsGrid(),
});

// a pupil's toast names the skill as the card does (check r2 D1); a teacher's keeps the label
function _toastName(categoryId, skillId, skillLabel) {
    if (document.body.classList.contains('student-mode')) return qsPupilName(_cardFor(categoryId, skillId) || { categoryId, skillId, skillLabel });
    return String(skillLabel || '').replace(/^[🟢🟡🟠🔴➕➖✖️➗📐📏⏰½🔬]+\s*/u, '');
}

export function addQuickSkill(categoryId, skillId, skillLabel, categoryIcon, categoryName) {
    // Get domain ID from category
    const domainId = getDomainByCategory(categoryId) || 'number_operations';
    const domain = DOMAINS[domainId];
    const domainColor = domain ? domain.color : '#4CAF50';

    // student-opts card O-1 (signed 2026-11-19): a pupil's tap selects the skill and opens its options sheet; a tap on a
    // selected card opens the sheet too (the chip's ✕ deselects). The teacher's tap still toggles.
    const pupil = document.body.classList.contains('student-mode');
    const anchor = pupil ? _tappedCard(categoryId, skillId) : null;
    if (pupil && UnifiedSkills.has(skillId, categoryId)) {
        if (typeof window.openStudentOptions === 'function') window.openStudentOptions(categoryId, skillId, anchor);
        return;
    }

    // Check if skill is already in queue - if so, remove it (toggle behavior)
    if (UnifiedSkills.has(skillId, categoryId)) {
        // Remove the skill using UnifiedSkills
        UnifiedSkills.removeBySkillId(skillId);
        showNotification(`✗ Removed ${_toastName(categoryId, skillId, skillLabel)}`, 'info');
        updateQuickSkillCards();
        return;
    }

    // Add to skill queue using UnifiedSkills — with the card's options, if it carries any
    const card = _cardFor(categoryId, skillId);
    const added = UnifiedSkills.add({
        domainId: domainId,
        categoryId: categoryId,
        skillId: skillId,
        skillLabel: skillLabel,
        categoryIcon: categoryIcon,
        categoryName: categoryName,
        domainColor: domainColor,
        opts: (card && card.opts) || {}
    });

    if (added) {
        // a pupil's sheet shows the selection itself: no "Added" toast to stack (critic r1 F6)
        if (!pupil) showNotification(`✓ Added ${_toastName(categoryId, skillId, skillLabel)}!`, 'success');
        // Update quick skill card visual
        updateQuickSkillCards();
        if (pupil && typeof window.openStudentOptions === 'function') window.openStudentOptions(categoryId, skillId, anchor);
    }
}

// the Quick Start card a pupil just tapped (its rect anchors the options sheet; focus returns to it)
function _tappedCard(categoryId, skillId) {
    return typeof document === 'undefined' ? null : document.querySelector(`#quickSkillsGrid [data-so-key="${categoryId}:${skillId}"]`);
}

/** A pupil's tap on a selected chip's body: that skill's options sheet, beside the chip. */
export function openChipOptions(index, el) {
    const s = UnifiedSkills.skills[index];
    if (s && typeof window.openStudentOptions === 'function') window.openStudentOptions(s.categoryId, s.skillId, el && el.closest ? (el.closest('.sel-chip') || el) : el);
}

export function updateQuickSkillCards() {
    // Re-render quick skills grid to update selection states
    if (typeof renderQuickSkillsGrid === 'function') {
        renderQuickSkillsGrid();
    }

    // Also update favorite cards
    if (typeof updateFavoriteCards === 'function') {
        updateFavoriteCards();
    }

    // Show/hide the Clear button based on whether skills are selected
    updateClearButtonVisibility();
}

export function updateClearButtonVisibility() {
    const clearBtn = document.getElementById('clearAllSkillsBtn');
    if (clearBtn) {
        clearBtn.style.display = UnifiedSkills.count > 0 ? 'inline-flex' : 'none';
    }
}

export function clearAllSelectedSkills() {
    if (UnifiedSkills.count === 0) return;
    UnifiedSkills.clear();
    renderQuickSkillsGrid();
    updateClearButtonVisibility();
    updateCompactNumberVisibility();
    showNotification('All skills cleared', 'info');
}

// ===== CUSTOMIZABLE QUICK START SKILLS =====
// Pastel color classes for quick skills
const PASTEL_COLORS = ['pastel-coral', 'pastel-peach', 'pastel-lemon', 'pastel-mint', 'pastel-sky', 'pastel-lavender', 'pastel-rose', 'pastel-aqua'];

const DEFAULT_QUICK_SKILLS = [
    { categoryId: 'addition', skillId: 'add_facts', skillLabel: '➕ Addition Facts', categoryIcon: '➕', categoryName: 'Addition', shortName: 'Addition Facts', color: 'pastel-coral', source: 'default' },
    { categoryId: 'subtraction', skillId: 'sub_facts', skillLabel: '➖ Subtraction Facts', categoryIcon: '➖', categoryName: 'Subtraction', shortName: 'Subtraction Facts', color: 'pastel-peach', source: 'default' },
    { categoryId: 'multiplication', skillId: 'mult_facts', skillLabel: '✖️ Multiplication Facts', categoryIcon: '✖️', categoryName: 'Multiplication', shortName: 'Mult Facts', color: 'pastel-lemon', source: 'default' },
    { categoryId: 'division', skillId: 'div_facts', skillLabel: '➗ Division Facts', categoryIcon: '➗', categoryName: 'Division', shortName: 'Division Facts', color: 'pastel-mint', source: 'default' },
];

const QUICK_SKILLS_VERSION = 2;

window.customQuickSkills = [];
let quickSkillsEditMode = false;
let quickStartLocked = false;

// Load lock state from cookie on module init
try {
    quickStartLocked = getCookie('mathquest_qs_locked') === '1';
} catch(e) {}

export function loadQuickSkills() {
    try {
        const savedVersion = parseInt(localStorage.getItem('mathquest_quick_skills_version') || '0', 10);
        const saved = localStorage.getItem('mathquest_quick_skills');
        if (saved && savedVersion >= QUICK_SKILLS_VERSION) {
            window.customQuickSkills = JSON.parse(saved);
            // Ensure colors and source are assigned to loaded skills
            window.customQuickSkills.forEach((skill, i) => {
                if (!skill.color) {
                    skill.color = PASTEL_COLORS[i % PASTEL_COLORS.length];
                }
                if (!skill.source) {
                    skill.source = 'teacher'; // Legacy skills default to teacher
                }
            });
        } else {
            // Version mismatch or no saved data — reset to defaults
            window.customQuickSkills = [...DEFAULT_QUICK_SKILLS];
            saveQuickSkills();
        }
    } catch (e) {
        console.log('Could not load quick skills:', e);
        window.customQuickSkills = [...DEFAULT_QUICK_SKILLS];
    }
    renderQuickSkillsGrid();
}

export function saveQuickSkills() {
    try {
        localStorage.setItem('mathquest_quick_skills', JSON.stringify(window.customQuickSkills));
        localStorage.setItem('mathquest_quick_skills_version', String(QUICK_SKILLS_VERSION));
    } catch (e) {
        console.log('Could not save quick skills:', e);
    }
}

// Update the student skills display (simple inline list with X buttons)
export function updateStudentSkillsDisplay() {
    const display = document.getElementById('studentSkillsDisplay');
    const list = document.getElementById('studentSkillsList');

    if (!display || !list) return;

    const isStudentMode = document.body.classList.contains('student-mode');

    if (UnifiedSkills.count === 0 || !isStudentMode) {
        display.style.display = 'none';
        return;
    }

    display.style.display = 'block';

    let html = '';
    UnifiedSkills.skills.forEach((skill, index) => {
        const fullName = qsPupilNameFor(skill.categoryId, skill.skillId, skill.skillLabel);   // critic r1 F7: the card's name
        const icon = skill.categoryIcon || '📚';
        const gradeHTML = gradeCircleHTML(getSkillGrade(skill.skillId, skill.categoryId));

        // in pupil words, over the pupil options (critic r1 F2)
        const summary = skill ? describePupilOptions(skill.categoryId, skill.skillId, getSetOptions(skill.categoryId, skill.skillId)) : '';
        // student-opts card O-4: the chip body opens the skill's options sheet; the ✕ (48 x 48) deselects it
        html += `
            <div class="sel-chip" title="${escHTML(fullName)}" style="display:inline-flex;align-items:center;gap:4px;padding:0 0 0 8px;background:var(--accent-purple);color:white;border-radius:6px;font-size:0.8rem;font-weight:600;">
                <button type="button" class="sel-chip-open" data-so-key="${escHTML(skill.categoryId + ':' + skill.skillId)}" onclick="openChipOptions(${index}, this)" aria-label="Change ${escHTML(fullName)}">
                ${gradeHTML}
                <span aria-hidden="true">${icon}</span>
                <span class="sel-chip-text"><span class="sel-chip-name">${escHTML(fullName)}</span>${summary ? `<span class="sko-chip-summary" style="display:block;font-size:0.68rem;font-weight:600;opacity:0.9;">${escHTML(summary)}</span>` : ''}</span>
                </button>
                <button type="button" class="sel-chip-x" onclick="event.stopPropagation(); UnifiedSkills.removeByIndex(${index})"
                    title="Remove" aria-label="Remove ${escHTML(fullName)}"><span aria-hidden="true">&#10005;</span></button>
            </div>
        `;
    });

    list.innerHTML = html;
}

let _quickSkillsRafPending = false;

export function renderQuickSkillsGrid() {
    // Debounce via requestAnimationFrame to avoid redundant full-innerHTML rebuilds
    if (_quickSkillsRafPending) return;
    _quickSkillsRafPending = true;
    requestAnimationFrame(() => {
        _quickSkillsRafPending = false;
        _renderQuickSkillsGridNow();
    });
}

function _renderQuickSkillsGridNow() {
    const grid = document.getElementById('quickSkillsGrid');
    if (!grid) return;

    const skills = window.customQuickSkills;
    const isTeacherMode = document.body.classList.contains('teacher-mode');
    const isStudentMode = document.body.classList.contains('student-mode');
    const isLocked = quickStartLocked && isStudentMode;

    if (skills.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:18px 12px;color:var(--text-dim);font-size:0.85rem;">No quick skills yet. Use the search or reset to add some!</div>`;
        updateClearButtonVisibility();
        return;
    }

    const cardNames = qsCardNames(skills, isStudentMode);   // check r2 D1: pupils see the pupil name
    grid.innerHTML = skills.map((skill, index) => {
        const isSelected = UnifiedSkills.has(skill.skillId, skill.categoryId);
        // The card's options, as a short line under its name ("Times: 7, 8").
        const optText = skill.opts && Object.keys(skill.opts).length ? (isStudentMode ? describePupilOptions : describeOptions)(skill.categoryId, skill.skillId, skill.opts) : '';
        const baseName = cardNames[index];
        // check r3 R1: a pupil name that shares a long start with another shows that start as a clamped head and the
        // part that tells them apart as a sub-line of its own (pupilCardParts), so a clamp never makes two cards read alike
        const parts = isStudentMode && baseName === pupilNameOf(skill.categoryId, skill.skillId, skill.skillLabel) ? pupilCardParts(`${skill.categoryId}:${skill.skillId}`) : null;
        const nameHTML = parts
            ? `<span class="qs-name-text qs-has-tail" title="${escHTML(baseName)}">${escHTML(parts.head)}</span><span class="qs-name-tail" title="${escHTML(baseName)}">${escHTML(parts.tail)}</span>`
            : `<span class="qs-name-text" title="${escHTML(baseName)}">${escHTML(baseName)}</span>`;
        const displayName = optText
            ? `${nameHTML}<span class="qs-opt-summary" style="display:block;font-size:0.62rem;font-weight:600;opacity:0.8;line-height:1.15;margin-top:2px;">${escHTML(optText)}</span>`
            : nameHTML;
        const gear = quickSkillsEditMode ? `<span style="position:absolute;bottom:-15px;left:50%;transform:translateX(-50%);z-index:6;">${skillOptionsGearHTML('qs', index, skill.categoryId, skill.skillId)}</span>` : '';
        const grade = getSkillGrade(skill.skillId, skill.categoryId);
        const gradeColor = grade !== null && GRADE_COLORS[grade] ? GRADE_COLORS[grade] : null;
        const gradeBadge = gradeColor ? `<span style="position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:${gradeColor.bg};color:${gradeColor.text};font-size:0.6rem;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.2);z-index:5;">${grade}</span>` : '';
        const source = skill.source || 'teacher';
        // student-opts: the sheet anchors to the card and gives focus back to it (a pupil card is a keyboard target too)
        const soAttrs = ` data-so-key="${escHTML(skill.categoryId + ':' + skill.skillId)}"` + (isStudentMode ? ` tabindex="0" role="button" onkeydown="if(event.target===this&&(event.key==='Enter'||event.key===' ')){event.preventDefault();this.click();}"` : '');
        // owner 2026-11-03: every Quick Start card prints (pupils too); the print loads on the press only
        // owner 2026-11-04: no per-skill print on the pupil home (Print sits with the selection buttons by MAP)
        const printBtn = isStudentMode ? '' : `<button type="button" class="qs-print-btn" onclick="event.stopPropagation(); printQuickSkill(${index})" aria-label="Print ${escHTML(baseName.replace(/<[^>]*>/g, ''))}" title="Print">${QS_PRINT_ICON}</button>`;
        // Default skills use pastel colors; added skills (teacher/link/student) get blue tint
        const colorClass = source === 'default'
            ? (skill.color || PASTEL_COLORS[index % PASTEL_COLORS.length])
            : 'qs-added';

        // Determine if X button should show based on source and mode:
        // default: never removable
        // student: removable by student (X shown) and teacher in edit mode
        // link/teacher: not removable by student, removable by teacher in edit mode
        let showRemoveBtn = false;
        if (quickSkillsEditMode) {
            showRemoveBtn = true; // Teacher edit mode: remove ALL skills including defaults
        } else if (isStudentMode && source === 'student' && !isLocked) {
            showRemoveBtn = true; // Student mode: remove own additions (only if not locked)
        }

        if (quickSkillsEditMode && showRemoveBtn) {
            // Teacher Edit mode - show remove button on non-default skills
            return `
                <div class="quick-skill-card ${colorClass} ${isSelected ? 'selected' : ''}" style="position:relative;">
                    ${gradeBadge}
                    <button onclick="event.stopPropagation(); removeQuickSkill(${index})"
                        style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;background:#ff4757;color:white;border:2px solid white;font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:10;box-shadow:0 2px 6px rgba(0,0,0,0.2);">×</button>
                    ${gear}
                    <span class="skill-icon">${skill.categoryIcon}</span>
                    <span class="skill-name">${displayName}</span>
                </div>
            `;
        } else if (isStudentMode && source === 'student' && !quickSkillsEditMode && !isLocked) {
            // Student mode with student-added skill - show small X
            return `
                <div class="quick-skill-card ${colorClass} ${isSelected ? 'selected' : ''}" style="position:relative;"${soAttrs}
                     onclick="addQuickSkill('${skill.categoryId}', '${skill.skillId}', '${skill.skillLabel.replace(/'/g, "\\'")}', '${skill.categoryIcon}', '${skill.categoryName.replace(/'/g, "\\'")}')">
                    ${gradeBadge}
                    <button onclick="event.stopPropagation(); removeStudentQuickSkill(${index})"
                        style="position:absolute;top:-4px;right:-4px;width:18px;height:18px;border-radius:50%;background:#ff6b6b;color:white;border:2px solid white;font-size:11px;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:10;box-shadow:0 2px 4px rgba(0,0,0,0.2);line-height:1;">×</button>
                    <span class="skill-icon">${skill.categoryIcon}</span>
                    <span class="skill-name">${displayName}</span>
                    <span class="qs-star" style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font-size:0.6rem;color:#ffd700;">&#11088;</span>
                    ${printBtn}
                </div>
            `;
        } else {
            // Normal mode - just clickable
            return `
                <div class="quick-skill-card ${colorClass} ${isSelected ? 'selected' : ''}"${soAttrs}
                     onclick="addQuickSkill('${skill.categoryId}', '${skill.skillId}', '${skill.skillLabel.replace(/'/g, "\\'")}', '${skill.categoryIcon}', '${skill.categoryName.replace(/'/g, "\\'")}')">
                    ${gradeBadge}
                    <span class="skill-icon">${skill.categoryIcon}</span>
                    <span class="skill-name">${displayName}</span>
                    ${source === 'student' ? '<span class="qs-star" style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);font-size:0.6rem;color:#ffd700;">&#11088;</span>' : ''}
                    ${printBtn}
                </div>
            `;
        }
    }).join('');

    // The open card's options panel (Edit mode) sits under the grid, full width, rather than
    // inside a tile too small to hold it.
    let optPanel = document.getElementById('quickSkillsOptionsPanel');
    const openIdx = quickSkillsEditMode ? skills.findIndex((s, i) => skillOptionsPanelHTML('qs', i, s.categoryId, s.skillId)) : -1;
    if (openIdx !== -1 || optPanel) {
        if (!optPanel) {
            optPanel = document.createElement('div');
            optPanel.id = 'quickSkillsOptionsPanel';
            grid.insertAdjacentElement('afterend', optPanel);
        }
        const open = openIdx !== -1 ? skills[openIdx] : null;
        optPanel.innerHTML = open
            ? `<div style="font-size:0.8rem;font-weight:700;margin:8px 0 0;color:var(--text);">${escHTML(open.shortName || open.skillLabel)}</div>${skillOptionsPanelHTML('qs', openIdx, open.categoryId, open.skillId)}`
            : '';
    }

    // Hide student add button if locked
    const addBtn = document.getElementById('addQuickSkillBtn');
    if (addBtn && isStudentMode) {
        addBtn.style.display = isLocked ? 'none' : 'flex';
    }

    // Show/hide clear button
    updateClearButtonVisibility();
}

const QS_PRINT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>';

/** A Quick Start card's Print button: that skill (with the card's options) in the simple print. */
export function printQuickSkill(index) {
    const s = (window.customQuickSkills || [])[index];
    if (!s || typeof window.openSimplePrint !== 'function') return;
    window.openSimplePrint([{ categoryId: s.categoryId, skillId: s.skillId, opts: s.opts && Object.keys(s.opts).length ? s.opts : undefined }], { from: 'quick' });
}

export function toggleQuickSkillsEditMode() {
    quickSkillsEditMode = !quickSkillsEditMode;

    const editPanel = document.getElementById('quickSkillsEditPanel');
    const editBtnText = document.getElementById('editQuickSkillsBtnText');
    const hint = document.getElementById('quickSkillsHint');

    if (editPanel) editPanel.style.display = quickSkillsEditMode ? 'block' : 'none';
    if (editBtnText) editBtnText.textContent = quickSkillsEditMode ? 'Done' : 'Edit';
    if (hint) hint.style.display = quickSkillsEditMode ? 'none' : 'block';

    renderQuickSkillsGrid();

    // Clear search when exiting edit mode
    if (!quickSkillsEditMode) {
        const searchInput = document.getElementById('quickSkillSearchInput');
        const searchResults = document.getElementById('quickSkillSearchResults');
        if (searchInput) searchInput.value = '';
        if (searchResults) searchResults.style.display = 'none';
    }
}

export function toggleQuickStartLock() {
    quickStartLocked = !quickStartLocked;
    setCookie('mathquest_qs_locked', quickStartLocked ? '1' : '0', 365);

    // Update lock button visual
    const lockBtn = document.getElementById('qsLockBtn');
    if (lockBtn) {
        lockBtn.innerHTML = quickStartLocked ? '🔒' : '🔓';
        lockBtn.title = quickStartLocked ? 'Quick Start is locked for students' : 'Quick Start is unlocked for students';
        lockBtn.style.background = quickStartLocked ? 'linear-gradient(135deg, #ef4444, #f87171)' : 'linear-gradient(135deg, #06D6A0, #4CC9F0)';
    }

    // Update student UI - hide/show add button
    const addBtn = document.getElementById('addQuickSkillBtn');
    const isStudentMode = document.body.classList.contains('student-mode');
    if (addBtn && isStudentMode) {
        addBtn.style.display = quickStartLocked ? 'none' : 'flex';
    }

    renderQuickSkillsGrid();
    showNotification(quickStartLocked ? 'Quick Start locked for students' : 'Quick Start unlocked for students', 'info');
}

export function isQuickStartLocked() {
    return quickStartLocked;
}

export function setQuickStartLocked(locked) {
    quickStartLocked = locked;
    setCookie('mathquest_qs_locked', locked ? '1' : '0', 365);
    const lockBtn = document.getElementById('qsLockBtn');
    if (lockBtn) {
        lockBtn.innerHTML = locked ? '🔒' : '🔓';
        lockBtn.title = locked ? 'Quick Start is locked for students' : 'Quick Start is unlocked for students';
        lockBtn.style.background = locked ? 'linear-gradient(135deg, #ef4444, #f87171)' : 'linear-gradient(135deg, #06D6A0, #4CC9F0)';
    }
    renderQuickSkillsGrid();
}

export function removeQuickSkill(index) {
    if (index >= 0 && index < window.customQuickSkills.length) {
        window.customQuickSkills.splice(index, 1);
        saveQuickSkills();
        renderQuickSkillsGrid();
        showNotification('Removed from Quick Start', 'info');
    }
}

// Students can only remove their own starred skills
export function removeStudentQuickSkill(index) {
    if (index >= 0 && index < window.customQuickSkills.length) {
        const skill = window.customQuickSkills[index];
        if (skill.source === 'student') {
            window.customQuickSkills.splice(index, 1);
            saveQuickSkills();
            renderQuickSkillsGrid();
            showNotification('Removed starred skill', 'info');
        }
    }
}

export function addToQuickSkills(categoryId, skillId, skillLabel, categoryIcon, categoryName, source = 'teacher') {
    // Check if already exists
    const exists = window.customQuickSkills.some(s => s.skillId === skillId && s.categoryId === categoryId);
    if (exists) {
        // If student trying to add and it exists, remove it (toggle behavior)
        if (source === 'student') {
            const index = window.customQuickSkills.findIndex(s => s.skillId === skillId && s.categoryId === categoryId);
            if (index > -1 && window.customQuickSkills[index].source === 'student') {
                window.customQuickSkills.splice(index, 1);
                saveQuickSkills();
                renderQuickSkillsGrid();
                showNotification('Removed from Quick Start', 'info');
                return;
            }
        }
        showNotification('Already in Quick Start!', 'info');
        return;
    }

    // Limit to 16 skills (increased from 12 to accommodate starred skills)
    if (window.customQuickSkills.length >= 16) {
        showNotification('Quick Start is full (max 16). Remove some first.', 'error');
        return;
    }

    const shortName = qsCleanName(skillLabel);

    // Assign a pastel color based on position
    const colorIndex = window.customQuickSkills.length % PASTEL_COLORS.length;

    window.customQuickSkills.push({
        categoryId,
        skillId,
        skillLabel,
        categoryIcon,
        categoryName,
        shortName,
        color: PASTEL_COLORS[colorIndex],
        source: source
    });

    saveQuickSkills();
    renderQuickSkillsGrid();
    showNotification(`⚡ Added to Quick Start!`, 'success');

    // Clear search
    const searchInput = document.getElementById('quickSkillSearchInput');
    const searchResults = document.getElementById('quickSkillSearchResults');
    if (searchInput) searchInput.value = '';
    if (searchResults) searchResults.style.display = 'none';
}

/** owner 2026-11-04: Add to Quick Start — every selected skill (with its options) becomes a Quick Start card; no duplicates. */
export function addSelectionToQuickStart() {
    const sel = window.skillQueue || [];
    if (!sel.length) return 0;
    let added = 0, full = false;
    for (const q of sel) {
        const card = (window.customQuickSkills || []).find(s => s.skillId === q.skillId && s.categoryId === q.categoryId);
        const opts = q.opts && Object.keys(q.opts).length ? JSON.parse(JSON.stringify(q.opts)) : undefined;
        if (card) { if (opts) card.opts = opts; continue; }
        if (window.customQuickSkills.length >= 16) { full = true; break; }
        const label = q.skillLabel || q.skillId;
        const entry = { categoryId: q.categoryId, skillId: q.skillId, skillLabel: label, categoryIcon: q.categoryIcon || '', categoryName: q.categoryName || q.categoryId,
            shortName: qsCleanName(label), color: PASTEL_COLORS[window.customQuickSkills.length % PASTEL_COLORS.length], source: 'student' };
        if (opts) entry.opts = opts;
        window.customQuickSkills.push(entry);
        added++;
    }
    saveQuickSkills();
    renderQuickSkillsGrid();
    showNotification(full ? 'Quick Start is full (max 16). Remove some first.' : added ? `Added ${added} to Quick Start` : 'Already in Quick Start!', full ? 'error' : added ? 'success' : 'info');
    return added;
}

export function resetQuickSkillsToDefault() {
    if (confirm('Reset Quick Start to default skills?')) {
        window.customQuickSkills = [...DEFAULT_QUICK_SKILLS];
        saveQuickSkills();
        renderQuickSkillsGrid();
        showNotification('Quick Start reset to defaults', 'success');
    }
}

export function addAllFacts() {
    const factSkills = [
        { categoryId: 'addition', skillId: 'add_facts', skillLabel: '➕ Addition Facts', categoryIcon: '➕', categoryName: 'Addition', shortName: 'Addition Facts' },
        { categoryId: 'subtraction', skillId: 'sub_facts', skillLabel: '➖ Subtraction Facts', categoryIcon: '➖', categoryName: 'Subtraction', shortName: 'Subtraction Facts' },
        { categoryId: 'multiplication', skillId: 'mult_facts', skillLabel: '✖️ Multiplication Facts', categoryIcon: '✖️', categoryName: 'Multiplication', shortName: 'Mult Facts' },
        { categoryId: 'division', skillId: 'div_facts', skillLabel: '➗ Division Facts', categoryIcon: '➗', categoryName: 'Division', shortName: 'Division Facts' },
    ];

    let added = 0;
    for (const fact of factSkills) {
        const exists = window.customQuickSkills.some(s => s.skillId === fact.skillId && s.categoryId === fact.categoryId);
        if (!exists && window.customQuickSkills.length < 16) {
            window.customQuickSkills.push({
                ...fact,
                color: PASTEL_COLORS[window.customQuickSkills.length % PASTEL_COLORS.length],
                source: 'default'
            });
            added++;
        }
    }

    if (added > 0) {
        saveQuickSkills();
        renderQuickSkillsGrid();
        showNotification(`Added ${added} fact skill${added > 1 ? 's' : ''} to Quick Start!`, 'success');
    } else {
        showNotification('All 4 facts already in Quick Start!', 'info');
    }
}

export function handleQuickSkillSearch(query) {
    const resultsDiv = document.getElementById('quickSkillSearchResults');
    if (!query || query.trim().length < 2) {
        resultsDiv.style.display = 'none';
        return;
    }

    // ranked by the shared thesaurus search (skill-finder.js): label > concept > code > misspelling
    const index = searchSkillIndex(query);

    // Find matches
    const matches = index.slice(0, 10);

    if (matches.length === 0) {
        resultsDiv.innerHTML = '<div style="padding:10px;color:var(--text-dim);text-align:center;">No skills found</div>';
        resultsDiv.style.display = 'block';
        return;
    }

    // Determine source: if student is adding via "+" button (not teacher edit mode), use 'student'
    const isStudentMode = document.body.classList.contains('student-mode');
    const addSource = (isStudentMode && !quickSkillsEditMode) ? 'student' : 'teacher';

    resultsDiv.innerHTML = matches.map(match => `
        <div style="padding:8px 12px;cursor:pointer;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:8px;"
            onmouseover="this.style.background='var(--bg-card-light)'"
            onmouseout="this.style.background='transparent'"
            onclick="addToQuickSkills('${match.categoryId}', '${match.skillId}', '${match.skillLabel.replace(/'/g, "\\'")}', '${match.categoryIcon}', '${match.categoryName.replace(/'/g, "\\'")}', '${addSource}')">
            <span>${match.categoryIcon}</span>
            <span style="flex:1;font-size:0.9rem;">${match.skillLabel.replace(/^[🟢🟡🟠🔴]+\s*/, '')}</span>
            <span style="color:var(--accent-green);font-weight:600;">+ Add</span>
        </div>
    `).join('');

    resultsDiv.style.display = 'block';
}

export function showQuickSkillSearchResults() {
    const input = document.getElementById('quickSkillSearchInput');
    if (input && input.value.length >= 2) {
        handleQuickSkillSearch(input.value);
    }
}
// Student "+" button: opens search panel for adding skills (source: 'student')
export function toggleStudentAddSkill() {
    if (quickStartLocked) return; // Locked by teacher
    const editPanel = document.getElementById('quickSkillsEditPanel');
    if (!editPanel) return;

    const isOpen = editPanel.style.display === 'block';
    editPanel.style.display = isOpen ? 'none' : 'block';

    // Hide the "Reset to Default" button for students
    const isStudentMode = document.body.classList.contains('student-mode');
    if (isStudentMode) {
        const resetBtn = editPanel.querySelector('[onclick*="resetQuickSkillsToDefault"]');
        if (resetBtn) resetBtn.style.display = 'none';
    }

    // Clear search when closing
    if (isOpen) {
        const searchInput = document.getElementById('quickSkillSearchInput');
        const searchResults = document.getElementById('quickSkillSearchResults');
        if (searchInput) searchInput.value = '';
        if (searchResults) searchResults.style.display = 'none';
    }
}

// Load skills from a code string into Quick Start grid (source: 'link')
export function setQuickSkillsFromCode(codeString) {
    if (!codeString) return;

    const parts = codeString.toUpperCase().trim().replace(/\s+/g, '').split('-');
    const newSkills = [];

    for (const rawPart of parts) {
        // A part may carry the skill's options: "EA~C78" (skill-option-codec.js).
        const { head: part, payload } = splitOptionSuffix(rawPart);
        if (part.length < 2) continue;
        const code = part.substring(0, 2);
        const skillInfo = window.CODE_TO_SKILL ? window.CODE_TO_SKILL[code] : null;
        if (!skillInfo) continue;

        // Look up full info from DOMAINS
        const domainId = getDomainByCategory(skillInfo.categoryId);
        const domain = DOMAINS[domainId];
        const categoryInfo = domain?.categories?.find(c => c.id === skillInfo.categoryId);
        const shortName = qsCleanName(skillInfo.skillLabel);

        const opts = payload ? decodeOptionPayload(skillInfo.categoryId, skillInfo.skillId, payload) : {};
        newSkills.push({
            categoryId: skillInfo.categoryId,
            skillId: skillInfo.skillId,
            skillLabel: skillInfo.skillLabel,
            categoryIcon: categoryInfo?.icon || '📚',
            categoryName: categoryInfo?.name || skillInfo.categoryId,
            shortName: shortName,
            color: PASTEL_COLORS[newSkills.length % PASTEL_COLORS.length],
            source: 'link',
            ...(Object.keys(opts).length ? { opts } : {})
        });
    }

    if (newSkills.length === 0) return;

    // Remove any existing 'link' source skills, keep defaults and student-added. Options an
    // earlier link put on a kept card go with that link.
    window.customQuickSkills = window.customQuickSkills.filter(s => s.source !== 'link');
    for (const s of window.customQuickSkills) if (s.linkOpts) { delete s.opts; delete s.linkOpts; }

    // Add the new link skills
    for (const skill of newSkills) {
        // Avoid duplicates. A skill that already has a card (Mult Facts is a default card) takes
        // the link's options onto that card, or "only the 7s and 8s" would be silently dropped.
        const existing = window.customQuickSkills.find(s => s.skillId === skill.skillId && s.categoryId === skill.categoryId);
        if (existing) {
            if (skill.opts) { existing.opts = skill.opts; existing.linkOpts = true; }
        } else if (window.customQuickSkills.length < 16) {
            window.customQuickSkills.push(skill);
        }
        // A card already in the set gets the link's options in the set too.
        if (UnifiedSkills.has(skill.skillId, skill.categoryId) && typeof window.setSetOptions === 'function') {
            window.setSetOptions(skill.categoryId, skill.skillId, skill.opts || {});
        }
    }

    saveQuickSkills();
    renderQuickSkillsGrid();
    showNotification('Skills loaded from teacher link!', 'success');
}

// ===== END CUSTOMIZABLE QUICK START SKILLS =====

// ===== END QUICK SKILL FUNCTIONS =====

// ===== FAVORITE SKILLS SYSTEM =====
let favoriteSkills = [];


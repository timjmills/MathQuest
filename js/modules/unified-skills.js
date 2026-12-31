import { state } from './state.js';
import { updateStartSkillName } from './category-dropdowns.js';
import { pupilNameOf } from './pupil-names.js';
import { DOMAINS, SKILLS, SKILL_CODES, CODE_TO_SKILL, getSkillGrade, gradeCircleHTML } from './data.js';
import { skillIndexEntry } from './skill-search.js';
import { getSetOptions, setSetOptions, deleteSetOptions, clearSetOptions, describeSetOptions, queueUsesInPlay } from './skill-option-store.js';

// A queue item's `opts` IS the set's option store entry for that skill: reading it returns the
// stored (packed) options, or undefined at the defaults; assigning it writes the store. So every
// screen that keeps options on the item — the teacher view does (`item.opts = next`) — and every
// screen that reads the store — share codes, plain generateQuestion() — see one value. It is
// enumerable, so a `{...item}` copy (the print dialog's sections) carries a snapshot of it.
function withStoredOptions(item) {
    Object.defineProperty(item, 'opts', {
        enumerable: true,
        configurable: true,
        get() {
            const o = getSetOptions(item.categoryId, item.skillId);
            return Object.keys(o).length ? o : undefined;
        },
        set(v) { setSetOptions(item.categoryId, item.skillId, v && typeof v === 'object' ? v : {}); },
    });
    return item;
}

export const UnifiedSkills = {
    // The single array of selected skills
    skills: [],

    // The lessons this set holds beside its skills ([{ kind: 'lesson', key, name }], teacher-ui.js currentLessons()).
    // They belong to the set: clearing it for another one drops them.
    lessons: [],

    // UI state
    expanded: false,

    // Re-entrancy guard for syncAll
    _syncing: false,

    // Debounce timer for syncAll batching
    _syncTimer: null,

    // Debounce flag for updateAllUI
    _pendingUIUpdate: false,

    // Add a skill (returns true if added, false if already exists).
    // `skill.opts` — the skill's chosen options, from a share code or a Quick Start card — go to
    // the set's option store (skill-option-store.js), the one place every surface reads them.
    add(skill) {
        const exists = this.skills.some(s => s.skillId === skill.skillId && s.categoryId === skill.categoryId);
        if (exists) return false;
        if (skill.opts && typeof skill.opts === 'object') setSetOptions(skill.categoryId, skill.skillId, skill.opts, { silent: true });

        this.skills.push(withStoredOptions({
            domainId: skill.domainId,
            categoryId: skill.categoryId,
            skillId: skill.skillId,
            skillLabel: skill.skillLabel,
            categoryIcon: skill.categoryIcon,
            categoryName: skill.categoryName,
            domainColor: skill.domainColor || '#8b5cf6',
            percent: skill.percent || 0
        }));

        this.syncAll();
        return true;
    },

    // Put another skill in item `index`'s place, keeping its weight (skill-options-ui.js: one level ticked that is a skill of
    // its own, or a See also link). False when the set already holds that skill.
    swap(index, to) {
        const it = this.skills[index];
        const info = it && skillIndexEntry(to.categoryId, to.skillId);
        if (!info || this.has(to.skillId, to.categoryId)) return false;
        deleteSetOptions(it.categoryId, it.skillId, { silent: true });
        Object.assign(it, { domainId: info.domainId, categoryId: to.categoryId, skillId: to.skillId, skillLabel: info.skillLabel,
            categoryIcon: info.categoryIcon, categoryName: info.categoryName, domainColor: info.domainColor || it.domainColor });
        setSetOptions(to.categoryId, to.skillId, to.opts || {}, { silent: true });
        this.syncAll();
        return true;
    },

    // Remove a skill by index
    removeByIndex(index) {
        if (index >= 0 && index < this.skills.length) {
            const [gone] = this.skills.splice(index, 1);
            // Removing a skill forgets its options: re-adding it starts from the defaults.
            if (gone) deleteSetOptions(gone.categoryId, gone.skillId, { silent: true });
            this.syncAll();
        }
    },

    // Remove a skill by skillId
    removeBySkillId(skillId) {
        const index = this.skills.findIndex(s => s.skillId === skillId);
        if (index !== -1) {
            const [gone] = this.skills.splice(index, 1);
            if (gone) deleteSetOptions(gone.categoryId, gone.skillId, { silent: true });
            this.syncAll();
        }
    },

    // Clear all skills
    clear() {
        this.skills = [];
        this.lessons = [];
        this.expanded = false;
        clearSetOptions({ silent: true });
        state.queueUses = null;   // a code's repeated uses belong to the set it loaded
        this.syncAll();
    },

    // Check if a skill exists
    has(skillId, categoryId) {
        return this.skills.some(s => s.skillId === skillId && (categoryId === undefined || s.categoryId === categoryId));
    },

    // Get count
    get count() {
        return this.skills.length;
    },

    // Get skills as array (for iteration)
    getAll() {
        return [...this.skills];
    },

    // Get as selectedSkills format { categoryId: [skillId, ...] }
    getAsSelectedSkills() {
        const result = {};
        this.skills.forEach(skill => {
            if (!result[skill.categoryId]) {
                result[skill.categoryId] = [];
            }
            if (!result[skill.categoryId].includes(skill.skillId)) {
                result[skill.categoryId].push(skill.skillId);
            }
        });
        return result;
    },

    // Get as globalSkillsList format
    getAsGlobalFormat() {
        return this.skills.map(skill => ({
            type: 'skill',
            id: skill.skillId,
            categoryId: skill.categoryId,
            domainId: skill.domainId,
            label: skill.skillLabel.replace(/^[🟢🟡🟠🔴🎲🔢🥧📐📊🔤📏🔀🎯🔬🧮📍📈⬜🔷½]+\s*/, ''),
            fullLabel: skill.skillLabel,
            icon: skill.categoryIcon,
            categoryName: skill.categoryName,
            color: skill.domainColor || '#8b5cf6',
            percent: skill.percent || 0
        }));
    },

    // Sync to all legacy arrays and UI (debounced — batches rapid toggles)
    syncAll() {
        if (this._syncing) return;

        // Always sync the lightweight arrays immediately (so has() / count / getAll work)
        window.skillQueue = [...this.skills];
        updateStudentSelBar();

        // Debounce the heavy work (global format conversions + UI updates)
        clearTimeout(this._syncTimer);
        this._syncTimer = setTimeout(() => {
            this._syncAllImmediate();
        }, 150);
    },

    // Immediate (non-debounced) sync — called by the debounce timer
    _syncAllImmediate() {
        if (this._syncing) return;
        this._syncing = true;
        try {
            // Sync to legacy arrays for backward compatibility
            window.skillQueue = [...this.skills];
            window.globalSkillsList = this.getAsGlobalFormat();
            window.weightedItems = window.globalSkillsList.map(item => ({...item}));
            window.mixedSkillsList = window.globalSkillsList.map(item => ({...item}));

            // Sync to state.mixedModeSettings
            if (!state.mixedModeSettings) state.mixedModeSettings = {};
            state.mixedModeSettings.selectedSkills = this.getAsSelectedSkills();
            // a link's repeated uses hold only while the queue is still the set the link loaded
            if (state.mixedModeSettings.uses && !queueUsesInPlay(this.skills)) delete state.mixedModeSettings.uses;
            state.mixedModeSettings.name = `Custom Practice (${this.count} skills)`;

            // Sync to print settings
            window.queuedPrintSkills = this.getAsSelectedSkills();
            window.queuedSkillsFullInfo = [...this.skills];

            // Update all UI displays
            this.updateAllUI();
        } finally {
            this._syncing = false;
        }
    },

    // Update all UI elements (debounced via requestAnimationFrame)
    updateAllUI() {
        if (this._pendingUIUpdate) return;
        this._pendingUIUpdate = true;
        requestAnimationFrame(() => {
            this._pendingUIUpdate = false;
            this._doUpdateAllUI();
        });
    },

    // Actual UI update implementation
    _doUpdateAllUI() {
        this.updateCountBar();
        this.updateQueueContainer();
        this.updateBadges();
        this.updateWeightedDisplay();
        this.updateMixedDisplay();
        this.updateGlobalDisplay();
        // Update number selection visibility for mult/div skills
        if (typeof updateCompactNumberVisibility === 'function') {
            updateCompactNumberVisibility();
        }
        // Update skill code display and weighted list for teacher mode
        if (typeof renderWeightedSkillsList === 'function') {
            renderWeightedSkillsList();
        }
        if (typeof updateSkillCodeDisplay === 'function') {
            updateSkillCodeDisplay();
        }
        // Update inline skill list (teacher mode)
        if (typeof updateSkillListInline === 'function') {
            updateSkillListInline();
        }
        // Update student skills display
        if (typeof updateStudentSkillsDisplay === 'function') {
            updateStudentSkillsDisplay();
        }
    },

    // Update the compact count bar (teacher mode)
    updateCountBar() {
        const countBar = document.getElementById('skillCountBar');
        const countNumber = document.getElementById('skillCountNumber');
        const expandIcon = document.getElementById('skillCountExpandIcon');

        if (!countBar || !countNumber) return;

        // Only show for teacher mode
        const isTeacherMode = document.body.classList.contains('teacher-mode');

        if (this.count === 0 || !isTeacherMode) {
            countBar.style.display = 'none';
            this.expanded = false;
        } else {
            countBar.style.display = 'block';
            countNumber.textContent = this.count;
            if (expandIcon) {
                expandIcon.style.transform = this.expanded ? 'rotate(180deg)' : 'rotate(0deg)';
            }
            countBar.style.borderRadius = this.expanded ? '10px 10px 0 0' : '10px';
        }
    },

    // Update the expandable queue container
    updateQueueContainer() {
        const container = document.getElementById('skillQueueContainer');
        const list = document.getElementById('skillQueueList');
        const count = document.getElementById('skillQueueCount');

        if (count) count.textContent = this.count;
        updateStartSkillName();

        if (!container || !list) return;

        if (this.count === 0 || !this.expanded) {
            container.style.display = 'none';
            return;
        }

        container.style.display = 'block';

        list.innerHTML = this.skills.map((skill, index) => {
            const gc = gradeCircleHTML(getSkillGrade(skill.skillId, skill.categoryId));
            return `
            <div style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;background:var(--bg-card);border:2px solid ${skill.domainColor || 'var(--accent-cyan)'};border-radius:20px;font-size:0.85rem;">
                <span style="color:${skill.domainColor || 'var(--text)'};">${skill.categoryIcon}</span>
                ${gc}
                <span style="font-weight:500;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${skill.skillLabel.replace(/^[🟢🟡🟠🔴🎲]+\s*/, '')}</span>
                ${describeSetOptions(skill.categoryId, skill.skillId) ? `<span class="sko-chip-summary" style="font-size:0.72rem;color:var(--text-dim);">${describeSetOptions(skill.categoryId, skill.skillId).replace(/</g, '&lt;')}</span>` : ''}
                <button onclick="UnifiedSkills.removeByIndex(${index})" style="background:none;border:none;color:var(--text-dim);cursor:pointer;padding:0 2px;font-size:1rem;line-height:1;" title="Remove">×</button>
            </div>
        `;
        }).join('');
    },

    // Update badge counts
    updateBadges() {
        if (typeof updateSkillsCountBadge === 'function') {
            updateSkillsCountBadge();
        }
    },

    // Update weighted items display
    updateWeightedDisplay() {
        if (typeof updateWeightedItemsDisplay === 'function') {
            try { updateWeightedItemsDisplay(); } catch(e) {}
        }
    },

    // Update mixed skills display
    updateMixedDisplay() {
        if (typeof updateMixedSkillsDisplay === 'function') {
            try { updateMixedSkillsDisplay(); } catch(e) {}
        }
    },

    // Update global skills display
    updateGlobalDisplay() {
        if (typeof updateGlobalSkillsDisplay === 'function') {
            try { updateGlobalSkillsDisplay(); } catch(e) {}
        }
    },

    // Toggle expanded state
    toggleExpanded() {
        this.expanded = !this.expanded;
        this.updateCountBar();
        this.updateQueueContainer();
    },

    // Load from saved settings (e.g., from cookie)
    loadFromSettings(settings) {
        if (!settings || !settings.selectedSkills) return;

        this.skills = [];

        // Convert selectedSkills format back to skills array
        Object.entries(settings.selectedSkills).forEach(([categoryId, skillIds]) => {
            skillIds.forEach(skillId => {
                // Try to find skill info from the skill index
                const index = getSkillIndex();
                const key = `${categoryId}:${skillId}`.toLowerCase();
                const info = index[key] || index[skillId.toLowerCase()];

                this.skills.push(withStoredOptions({
                    domainId: info?.domainId || '',
                    categoryId: categoryId,
                    skillId: skillId,
                    skillLabel: info?.label || skillId,
                    categoryIcon: info?.icon || '📚',
                    categoryName: info?.categoryName || categoryId,
                    domainColor: info?.color || '#8b5cf6',
                    percent: 0
                }));
            });
        });

        this.syncAll();
    }
};

// Legacy variable references (kept for backward compatibility)
window.skillQueue = []; // Will be synced by UnifiedSkills
export let keepSearchOpen = false;
export let searchResultsMouseDown = false;

// Legacy accessor functions that delegate to UnifiedSkills
export function addToSkillQueue(domainId, categoryId, skillId, skillLabel, categoryIcon, categoryName, domainColor) {
    keepSearchOpen = true;
    searchResultsMouseDown = true;

    // Decode HTML entities
    const decodeHtml = (str) => {
        const txt = document.createElement('textarea');
        txt.innerHTML = str;
        return txt.value;
    };
    const decodedLabel = decodeHtml(skillLabel);
    const decodedCategoryName = decodeHtml(categoryName);

    // Toggle: if already in queue, remove it; otherwise add it
    const isInQueue = UnifiedSkills.skills.some(s => s.skillId === skillId && s.categoryId === categoryId);
    if (isInQueue) {
        UnifiedSkills.removeBySkillId(skillId);
        showQueueFeedback('✕ Removed', '#e74c3c');
    } else {
        UnifiedSkills.add({
            domainId, categoryId, skillId,
            skillLabel: decodedLabel,
            categoryIcon,
            categoryName: decodedCategoryName,
            domainColor
        });
        showQueueFeedback('✓ Added!', 'var(--correct)');
    }

    // Debounced search refresh — avoids rebuilding results HTML on every rapid click
    clearTimeout(addToSkillQueue._refreshTimer);
    addToSkillQueue._refreshTimer = setTimeout(() => {
        const query = document.getElementById('skillSearchInput')?.value;
        if (query && query.trim().length >= 2) {
            handleSkillSearch(query);
        }
        const input = document.getElementById('skillSearchInput');
        const results = document.getElementById('skillSearchResults');
        // Set flag so onfocus handler doesn't re-trigger search
        window._skipSearchFocus = true;
        if (input) input.focus();
        if (results) results.style.display = 'block';
        searchResultsMouseDown = false;
        requestAnimationFrame(() => { window._skipSearchFocus = false; });
    }, 120);
}

export function removeFromSkillQueue(index) {
    UnifiedSkills.removeByIndex(index);
}

export function clearSkillQueue() {
    UnifiedSkills.clear();
}

export function toggleSkillQueueExpanded() {
    UnifiedSkills.toggleExpanded();
}

export function updateSkillQueueUI() {
    UnifiedSkills.updateAllUI();
}

// Kept for backward compatibility but now uses UnifiedSkills
export function syncSkillsToAllSystems() {
    UnifiedSkills.syncAll();
}

export function handleSearchBlur(event) {
    // Don't close if we're clicking inside the results area
    setTimeout(() => {
        if (!keepSearchOpen && !searchResultsMouseDown) {
            hideSearchResults();
        }
        keepSearchOpen = false;
    }, 300);
}

// Check links input for factor links problems. Live-validates per keystroke,
// but withholds the red "wrong" styling until the student has typed at least
// as many digits as the expected answer — typing "2" toward "20" should stay
// neutral, not flash red before the second digit is entered.
export function checkLinksInput(input) {
    const answer = parseInt(input.dataset.answer);
    const rawValue = (input.value || '').trim();
    const value = parseInt(rawValue);

    if (isNaN(value)) {
        input.style.backgroundColor = 'white';
        return;
    }

    const answerLen = String(answer).replace(/\D/g, '').length;
    const userLen = rawValue.replace(/\D/g, '').length;

    if (value === answer) {
        input.style.backgroundColor = '#d4edda';
        input.style.borderColor = '#28a745';
    } else if (userLen >= answerLen) {
        input.style.backgroundColor = '#f8d7da';
    } else {
        // Still typing — keep neutral so partial input doesn't flash red.
        input.style.backgroundColor = 'white';
    }
}

export function showQueueFeedback(message, color) {
    const input = document.getElementById('skillSearchInput');
    if (!input) return;

    const originalPlaceholder = input.placeholder;
    const originalBorder = input.style.borderColor;

    input.placeholder = message;
    input.style.borderColor = color;

    setTimeout(() => {
        input.placeholder = '🔍 Search skills to practice or print...';
        input.style.borderColor = 'var(--accent-cyan)';
    }, 1200);
}

export function playSelectedSkills(mode = 'practice', { only = null } = {}) {
    if (window.skillQueue.length === 0) {
        alert('No skills selected. Use the search bar to add skills.');
        return;
    }
    // `only` (the pupil's "Play this skill", student-options.js): play these selected skills alone; the selection is kept.
    // Every pupil start comes through here, so the play is rebuilt from the selection as it is NOW (a stale
    // state.isMixedMode made startGame skip this rebuild: design/student-opts/CARD.md §2).
    const playList = Array.isArray(only) && only.length
        ? window.skillQueue.filter((s) => only.some((o) => o.categoryId === s.categoryId && o.skillId === s.skillId))
        : window.skillQueue;
    if (!playList.length) return;

    // Convert skill queue to mixed mode settings format
    const selectedSkills = {};
    playList.forEach(skill => {
        if (!selectedSkills[skill.categoryId]) {
            selectedSkills[skill.categoryId] = [];
        }
        if (!selectedSkills[skill.categoryId].includes(skill.skillId)) {
            selectedSkills[skill.categoryId].push(skill.skillId);
        }
    });

    // Save to mixed mode settings
    const modeNames = {
        'practice': 'Practice',
        'boss': 'Boss Battle',
        'race': 'Car Race',
        'worksheet': 'Worksheet'
    };

    state.mixedModeSettings = {
        selectedSkills: selectedSkills,
        name: `Custom ${modeNames[mode] || 'Practice'} (${playList.length} skills)`
    };
    // A loaded code that uses one skill more than once plays every use with its own options, while
    // the queue is still the set that code loaded (skill-option-store.js queueUsesInPlay).
    const uses = playList === window.skillQueue ? queueUsesInPlay() : null;
    if (uses) state.mixedModeSettings.uses = uses;

    // CRITICAL: Set state.category and state.skill DIRECTLY so startGame and generateQuestion use them
    state.category = 'all_mixed';
    state.skill = 'custom_mixed';
    state.isMixedMode = true;

    // Set domain to all_domains for mixed practice
    document.getElementById('domainSelect').value = 'all_domains';
    updateCategoryOptions();
    document.getElementById('categorySelect').value = 'all_mixed';
    updateSkillOptions();
    document.getElementById('skillSelect').value = 'custom_mixed';

    // Set the appropriate game mode
    if (mode === 'boss') {
        // Boss Battle mode
        state.gameMode = 'boss';
        state.bossHealth = 100;
        state.bossMaxHealth = 100;
        state.playerHealth = 100;
        // (no start banner: it lingered over the first question - owner rule, no pop-ups during play)
    } else if (mode === 'race') {
        // Car Race mode
        state.gameMode = 'race';
        state.racePosition = 0;
        state.raceOpponentPosition = 0;
        // (no start banner: it lingered over the first question - owner rule, no pop-ups during play)
    } else if (mode === 'worksheet') {
        // Worksheet mode - on-screen worksheet style
        state.gameMode = 'worksheet';
        // (no start banner: it lingered over the first question - owner rule, no pop-ups during play)
    } else {
        // Standard practice mode
        state.gameMode = 'practice';
        // (no start banner: it lingered over the first question - owner rule, no pop-ups during play)
    }

    // Start the game
    startGame();
}

export function printSelectedSkills() {
    printFromQueue();
}

export function printFromQueue() {
    // Use skills from queue, or current dropdown selection if queue is empty
    let skillsToUse = [];

    if (window.skillQueue.length > 0) {
        skillsToUse = [...window.skillQueue];
    } else {
        // Use current dropdown selection
        const domain = document.getElementById("domainSelect").value;
        const category = document.getElementById("categorySelect").value;
        const skill = document.getElementById("skillSelect").value;
        const skillLabel = document.getElementById("skillSelect").selectedOptions[0]?.text || skill;

        skillsToUse = [{
            domainId: domain,
            categoryId: category,
            skillId: skill,
            skillLabel: skillLabel
        }];
    }

    // Show simple print dialog
    openSimplePrintDialog(skillsToUse);
}


// ---- owner 2026-11-03: the pupil home's bottom bar for the selected skills: "n skills selected · Play · Send · Print"
const selItems = () => (window.skillQueue || []).map((s) => ({ categoryId: s.categoryId, skillId: s.skillId, opts: s.opts && Object.keys(s.opts).length ? s.opts : undefined }));

/**
 * The bar shows only while at least one skill is selected (ui3 check D7, owner: "when skills are selected … there should
 * be a play/send/print"); it says how many. Its height is kept in --mq-selbar-h so toasts sit above it (D4) and a focused
 * control scrolls clear of it (D8).
 */
export function updateStudentSelBar() {
    if (typeof document === 'undefined') return;
    const n = (window.skillQueue || []).length;
    for (const id of ['studentSelAddBtn', 'studentSelPlayBtn', 'studentSelSendBtn', 'studentSelPrintBtn']) { const b = document.getElementById(id); if (b) b.disabled = n === 0; }
    const c = document.getElementById('studentSelCount');
    if (c) c.textContent = n === 0 ? 'Pick skills above' : `${n} skill${n === 1 ? '' : 's'} selected`;
    // student-opts card O-3: "You will play N skills" beside the game style cards and the bottom Play
    for (const id of ['studentStartCount', 'studentPlayCount']) {
        const el = document.getElementById(id);
        if (!el) continue;
        el.textContent = n ? `You will play ${n} skill${n === 1 ? '' : 's'}` : '';
        el.hidden = !n;
    }
    const box = document.getElementById('studentSendBox');
    if (box && !box.hidden) box.hidden = true;   // a link made for an older selection is not kept
    // owner 2026-11-04: no floating bar — the buttons sit in the bottom row next to MAP, always shown (disabled until a pick)
    installSelBarWatch();
    syncSelBarHeight();
    // the queue's heavy UI work is debounced: measure again once the cards have settled
    clearTimeout(_selLate); _selLate = setTimeout(() => { try { syncSelBarHeight(); } catch (e) { /* */ } }, 400);
}

/** --mq-selbar-h on <html>: the space the bar (and its Send pop-up) takes at the bottom of the screen, 0 when not shown. */
export function syncSelBarHeight() {
    if (typeof document === 'undefined') return 0;
    const bar = document.getElementById('studentSelBar');
    let h = 0;
    if (bar && !bar.hidden && bar.offsetParent !== null) {
        const r = bar.getBoundingClientRect();
        const box = document.getElementById('studentSendBox');
        const top = box && !box.hidden && box.offsetParent !== null ? Math.min(r.top, box.getBoundingClientRect().top) : r.top;
        // only while the bar is pinned to the bottom edge (sticky); a bar sitting mid-page covers nothing
        if (r.bottom >= window.innerHeight - 2) h = Math.max(0, Math.ceil(window.innerHeight - top));
    }
    const root = document.documentElement;
    const was = root.style.getPropertyValue('--mq-selbar-h');
    if (was !== h + 'px') root.style.setProperty('--mq-selbar-h', h + 'px');
    root.classList.toggle('mq-selbar-on', h > 0);
    return h;
}

let _selWatch = false, _selLate = 0;
function installSelBarWatch() {
    if (_selWatch || typeof window === 'undefined' || typeof document === 'undefined') return;
    const bar = document.getElementById('studentSelBar');
    if (!bar) return;
    _selWatch = true;
    let raf = 0;
    const sync = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; try { syncSelBarHeight(); } catch (e) { /* */ } }); };
    // the bar's own size, and the page under it (cards added after a pick move where the sticky bar sits)
    if (typeof ResizeObserver === 'function') { try { const ro = new ResizeObserver(sync); ro.observe(bar); ro.observe(document.body); const home = document.getElementById('homeView'); if (home) ro.observe(home); } catch (e) { /* */ } }
    window.addEventListener('resize', sync, { passive: true });
    window.addEventListener('scroll', sync, { passive: true });
    // the bar lives in homeView: switching views shows / hides it without a resize of its own
    if (typeof MutationObserver === 'function') {
        const home = document.getElementById('homeView');
        if (home) { try { new MutationObserver(sync).observe(home, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] }); } catch (e) { /* */ } }
    }
    // D8: a control reached with Tab never ends up under the bar (scroll-padding-bottom covers scrolling; this covers a
    // control already on screen but behind it)
    document.addEventListener('focusin', (e) => {
        const h = syncSelBarHeight();
        const t = e.target;
        if (!h || !t || !t.getBoundingClientRect || bar.contains(t)) return;
        const r = t.getBoundingClientRect();
        const limit = window.innerHeight - h - 8;
        if (r.bottom > limit && r.height < window.innerHeight - h) window.scrollBy({ top: r.bottom - limit, behavior: 'auto' });
    });
}

/** Play: practice with exactly the selected skills (the queue play path: mixed-mode state set before startGame). */
export function playStudentSelection() {
    if (!(window.skillQueue || []).length) return;
    playSelectedSkills('practice');
}

/** Send: the share link for the selected skills (each with its options), shown with a Copy button. */
export function sendStudentSelection() {
    const list = selItems().map((x) => Object.assign({ weight: 1 }, x));
    if (!list.length || typeof window.generateShareableLink !== 'function') return '';
    const was = state.shareLinkType;
    state.shareLinkType = 'direct';
    let link = '';
    try { link = window.generateShareableLink(list) || ''; } finally { state.shareLinkType = was; }
    // D9: a link a pupil sends says so (?from=pupil): it opens with neutral wording, not "Your teacher has set up …"
    if (link) link += (link.includes('?') ? '&' : '?') + 'from=pupil';
    const box = document.getElementById('studentSendBox');
    const f = document.getElementById('studentSendLink');
    if (f) f.value = link;
    if (box && link) { box.hidden = false; try { f.focus({ preventScroll: true }); f.select(); } catch (e) { /* */ } syncSelBarHeight(); }
    return link;
}
/** Close the Send pop-up (its × and Esc); focus goes back to Send. */
export function closeStudentSend() {
    const box = document.getElementById('studentSendBox');
    if (!box || box.hidden) return;
    box.hidden = true;
    syncSelBarHeight();
    const b = document.getElementById('studentSelSendBtn');
    if (b) { try { b.focus({ preventScroll: true }); } catch (e) { /* */ } }
}
export async function copyStudentSendLink() {
    const f = document.getElementById('studentSendLink');
    if (!f || !f.value) return;
    let ok = false;
    try { await navigator.clipboard.writeText(f.value); ok = true; } catch (e) { try { f.select(); ok = document.execCommand('copy'); } catch (e2) { ok = false; } }
    if (window.showToast) window.showToast(ok ? 'Link copied' : 'Select the link and copy it', ok ? 'success' : 'info');
}

/** Print: every selected skill (with its options) in the simple print, loaded on the press only. */
export function printStudentSelection() {
    // check r2 D1: the Print list names each skill as the pupil saw it (the pupil name)
    const list = selItems().map((x) => Object.assign(x, { label: pupilNameOf(x.categoryId, x.skillId) }));
    if (!list.length || typeof window.openSimplePrint !== 'function') return;
    window.openSimplePrint(list, { from: 'student' });
}

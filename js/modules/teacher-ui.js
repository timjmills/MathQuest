// teacher-ui.js — shared helpers for the teacher view (icons, escaping, toast, the skill
// catalogue, the current skill set and the device-local stores the teacher screens keep).
//
// The teacher view never invents data. Everything shown comes from:
//   - DOMAINS / SKILLS (data.js)                         the skill catalogue
//   - UnifiedSkills / window.skillQueue                  the CURRENT set (the app's skill queue)
//   - localStorage 'mq_teacher_sets'                     skill sets the teacher saved or sent
//   - localStorage 'mq_teacher_prints'                   worksheets printed from the Print screen
//   - localStorage 'mq_teacher_print_defaults'           print defaults chosen in Settings
// The last three are written only by the teacher screens themselves.

import { DOMAINS, SKILLS, getSkillGrade, isMixedMetaSkill, visibleSkills } from './data.js';
import { optionsFor, describeOptions } from './skill-options.js';
import { UnifiedSkills } from './unified-skills.js';
import { offeredSize } from './sheet/tokens.js';

/* ------------------------------------------------------------------ icons */

const P = {
    send: '<path d="M20 4 10.5 13.5"/><path d="M20 4l-6 16-3.5-6.5L4 10z"/>',
    print: '<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="8" rx="2"/><path d="M7 13h10v7H7z"/>',
    board: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4"/><path d="M8 20h8"/>',
    arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>',
    sliders: '<path d="M4 7h9"/><path d="M17 7h3"/><circle cx="15" cy="7" r="2"/><path d="M4 17h3"/><path d="M11 17h9"/><circle cx="9" cy="17" r="2"/>',
    book: '<path d="M3 5.5h6a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H3z"/><path d="M21 5.5h-6a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
    bookmark: '<path d="M6 4h12v16l-6-4-6 4z"/>',
    layers: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4"/>',
    play: '<path d="M7 5l12 7-12 7z"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
    sheet: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6"/><path d="M10 17h6"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
    edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4h4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bars: '<path d="M6 20v-6"/><path d="M12 20V8"/><path d="M18 20v-10"/>',
    dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    upload: '<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/>',
    download: '<path d="M12 4v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    speaker: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
    device: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    chart: '<path d="M4 4v16h16"/><path d="M8 15l3.5-3.5 3 3L19 9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5v.01"/>',
    list: '<path d="M9 6h11"/><path d="M9 12h11"/><path d="M9 18h11"/><path d="M4.5 6h.01"/><path d="M4.5 12h.01"/><path d="M4.5 18h.01"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    back: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
    pause: '<path d="M9 5v14"/><path d="M15 5v14"/>',
    shuffle: '<path d="M4 7h3c4 0 6 10 10 10h3"/><path d="M4 17h3c1.5 0 2.7-1.4 3.7-3"/><path d="M13.3 10c1-1.6 2.2-3 3.7-3h3"/><path d="M18 4l3 3-3 3"/><path d="M18 14l3 3-3 3"/>',
    up: '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>',
};

/**
 * The code a pupil types: the skills part of a share code, without the "|T0-N20..." rules
 * (those travel in the link). The start screen opens the skills part on its own.
 */
export function pupilCode(code) {
    return String(code || '').split('|')[0];
}

export function icon(name, size = 20, extra = '') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${P[name] || ''}</svg>`;
}

/* ------------------------------------------------------------------ text */

export function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** A skill label without the emoji the pupil view decorates it with. */
export function cleanLabel(label) {
    return String(label || '')
        .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '')
        .replace(/^[\s½]+(?=\S)/, '')
        .replace(/\s+/g, ' ')
        .trim();
}

let toastTimer = null;
export function toast(msg) {
    const el = document.getElementById('tvToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('has-act');
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

/**
 * A toast with one action button ("Undo"), in place of a native confirm(). It stays up for 6 s;
 * the button runs `fn` once and takes the toast down. Teacher follow-ups (TEACHER-SCREENS-AUDIT-R2 #20).
 */
export function toastAction(msg, label, fn) {
    const el = document.getElementById('tvToast');
    if (!el) return;
    el.textContent = '';
    const span = document.createElement('span');
    span.textContent = msg;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tv-toast-act';
    b.textContent = label;
    // focus goes to the button (a keyboard user reaches Undo at once) and back when the toast goes
    const back = document.activeElement;
    const restore = () => { if (document.activeElement === b && back && back.isConnected && typeof back.focus === 'function') back.focus(); };
    b.addEventListener('click', () => { restore(); hideToast(); fn(); }, { once: true });
    el.append(span, b);
    el.classList.add('is-on', 'has-act');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { restore(); el.classList.remove('is-on', 'has-act'); }, 6000);
    try { b.focus({ preventScroll: true }); } catch (e) { /* no focus */ }
}

/** Take the toast down now (every screen change, critic r4 m8: it must not sit on the next screen's controls). */
export function hideToast() {
    clearTimeout(toastTimer);
    toastTimer = null;
    const el = document.getElementById('tvToast');
    if (el) el.classList.remove('is-on', 'has-act');
}

export async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (e) {
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            return ok;
        } catch (e2) { return false; }
    }
}

export function fmtDay(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const today = new Date();
    const y = new Date(); y.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === y.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

/* ------------------------------------------------------------------ stores */

export function readStore(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
}
export function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
}

export const SETS_KEY = 'mq_teacher_sets';
export const PRINTS_KEY = 'mq_teacher_prints';
export const PRINT_DEFAULTS_KEY = 'mq_teacher_print_defaults';

export function savedSets() {
    const list = readStore(SETS_KEY, []);
    return Array.isArray(list) ? list.filter((s) => s && Array.isArray(s.skills)) : [];
}
export function writeSets(list) { writeStore(SETS_KEY, list.slice(0, 50)); }

/* A lesson in a set (lf-wrmsend, owner ruling A34, 2026-11-21): the ADDITIVE optional field `entries`, each
 * {kind:'lesson', key, name}, a lesson stored once beside the set's ordinary skill entries. Sets without it read as before. */
export function setLessonEntries(set) {
    const seen = new Set();
    return (set && Array.isArray(set.entries) ? set.entries : [])
        .filter((e) => e && e.kind === 'lesson' && typeof e.key === 'string' && e.key && !seen.has(e.key) && seen.add(e.key))
        .map((e) => ({ kind: 'lesson', key: e.key, name: String(e.name || 'Lesson') }));
}
/** What a set holds in words: "Lesson 7 Compare amounts + 3 skills", "2 lessons + 1 skill", "3 skills"; short: "1 lesson + 3 skills". */
export function setWhatText(set, nSkills = (set && Array.isArray(set.skills) ? set.skills.length : 0), short = false) {
    const ls = setLessonEntries(set);
    const sk = `${nSkills} skill${nSkills === 1 ? '' : 's'}`;
    if (!ls.length) return sk;
    const lead = ls.length === 1 ? (short ? '1 lesson' : ls[0].name) : `${ls.length} lessons`;
    return nSkills ? `${lead} + ${sk}` : lead;
}

/* A whole set in a link (owner 2026-10-25): the optional &set= suffix of a Send link. base64url of compact JSON
 * {v:1, n:name, s:[items with opts / count / lockPct / weight / leftOut], l:locks, g:groups, ls:lessons, p:print}. */
export function encodeSetParam(rec) {
    const ents = setLessonEntries(rec);
    if (!rec || !Array.isArray(rec.skills) || (!rec.skills.length && !ents.length)) return '';
    const o = { v: 1, n: rec.name || '', s: rec.skills };
    // optional (lf-wrmsend): the set's lessons; a link without it decodes exactly as before
    if (ents.length) o.e = ents.map((x) => ({ k: x.key, n: x.name }));
    if (rec.locks && Object.keys(rec.locks).length) o.l = rec.locks;
    if (rec.groups && rec.groups.length) o.g = rec.groups;
    if (rec.lessons && rec.lessons.length) o.ls = rec.lessons;
    if (rec.print) o.p = rec.print;
    const bytes = new TextEncoder().encode(JSON.stringify(o));
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeSetParam(text) {
    try {
        const b = String(text || '').replace(/-/g, '+').replace(/_/g, '/');
        const bin = atob(b + '==='.slice((b.length + 3) % 4));
        const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
        if (!o || o.v !== 1 || !Array.isArray(o.s)) return null;
        const skills = o.s.filter((x) => x && typeof x.categoryId === 'string' && typeof x.skillId === 'string');
        const ents = Array.isArray(o.e) ? setLessonEntries({ entries: o.e.map((x) => ({ kind: 'lesson', key: x && x.k, name: x && x.n })) }) : [];
        if (!skills.length && !ents.length) return null;
        const rec = { name: String(o.n || ''), skills };
        if (ents.length) rec.entries = ents;
        if (o.l && typeof o.l === 'object') rec.locks = o.l;
        if (Array.isArray(o.g)) rec.groups = o.g;
        if (Array.isArray(o.ls)) rec.lessons = o.ls;
        if (o.p && typeof o.p === 'object') {
            rec.print = o.p;
            // owner 2026-11-13: a link made when S was offered keeps decoding; its size is read as M (critic nos r1 F1)
            if (rec.print.opts && typeof rec.print.opts === 'object' && rec.print.opts.size != null) rec.print.opts.size = offeredSize(rec.print.opts.size, 'M');
        }
        return rec;
    } catch (e) { return null; }
}
/** A Send link's &set=: kept in My sets (once: the same set opened twice is not added twice). Returns the set or null. */
export function importSharedSet(text) {
    const rec = decodeSetParam(text);
    if (!rec) return null;
    const list = savedSets();
    const same = (x) => JSON.stringify([x.skills, x.print || null, setLessonEntries(x)]) === JSON.stringify([rec.skills, rec.print || null, setLessonEntries(rec)]);
    const hit = list.find((x) => x.id !== 'tray' && same(x));
    if (hit) return hit;
    const now = Date.now();
    const out = Object.assign({ id: 'set_' + now.toString(36) + Math.random().toString(36).slice(2, 6), createdAt: now, lastUsed: now, shared: true }, rec);
    if (!out.name) out.name = 'Shared set';
    writeSets([out, ...list]);
    return out;
}

export function printDefaults() {
    const d = readStore(PRINT_DEFAULTS_KEY, {}) || {};
    return {
        // owner 2026-11-13: size S is dropped; a stored S is read as M (an alias, never a deletion), anything else unknown as L
        size: offeredSize(d.size, 'L'),
        paper: d.paper === 'Letter' ? 'Letter' : 'A4',
        photocopySafe: !!d.photocopySafe,
        // Wave 4.4: the teacher's last answer-key choice (critic r1, D7). Not in any share code.
        keyPlace: d.keyPlace === 'after-page' ? 'after-page' : 'end',
        keyStyle: d.keyStyle === 'short' ? 'short' : 'copy',
        // owner 2026-10-09: start each key (after each page) on a new sheet; off by default
        keyNewSheet: d.keyNewSheet === true,
    };
}

/* ------------------------------------------------------------------ catalogue */

let catalogue = null;
/**
 * Every offered skill: tombstones and mixed "meta" pools are left out, because they are not
 * something a teacher chooses directly.
 * @returns {{domainId, domainName, domainColor, categoryId, categoryName, categoryIcon, categoryDesc, skillId, label, level}[]}
 */
export function skillCatalogue() {
    if (catalogue) return catalogue;
    catalogue = [];
    for (const [domainId, domain] of Object.entries(DOMAINS)) {
        for (const cat of domain.categories) {
            for (const sk of visibleSkills(cat.id)) {
                if (isMixedMetaSkill(sk.v)) continue;
                const g = getSkillGrade(sk.v, cat.id);
                catalogue.push({
                    domainId, domainName: domain.name, domainColor: domain.color,
                    categoryId: cat.id, categoryName: cat.name, categoryIcon: cat.icon, categoryDesc: cat.desc || '',
                    skillId: sk.v, label: cleanLabel(sk.l),
                    level: g === null || g === undefined ? 'M' : String(g),
                });
            }
        }
    }
    return catalogue;
}

export function findSkill(categoryId, skillId) {
    return skillCatalogue().find((s) => s.categoryId === categoryId && s.skillId === skillId) || null;
}

export function skillLabel(categoryId, skillId) {
    const hit = findSkill(categoryId, skillId);
    if (hit) return hit.label;
    const list = SKILLS[categoryId] || [];
    const raw = list.find((s) => s.v === skillId);
    return raw ? cleanLabel(raw.l) : skillId;
}

export function levelText(level) {
    return level === 'M' ? 'Mixed levels' : `Level ${level}`;
}

/* ------------------------------------------------------------------ the current set */

/** The current set = the app's skill queue (UnifiedSkills). Weight 1-9 lives on `weight`. */
export function currentSet() {
    return UnifiedSkills.skills;
}

export function addToCurrentSet(categoryId, skillId, extra = {}) {
    const hit = findSkill(categoryId, skillId);
    if (!hit) return false;
    const added = UnifiedSkills.add({
        domainId: hit.domainId, categoryId, skillId,
        skillLabel: hit.label, categoryIcon: hit.categoryIcon, categoryName: hit.categoryName,
        domainColor: hit.domainColor,
    });
    const item = UnifiedSkills.skills.find((s) => s.categoryId === categoryId && s.skillId === skillId);
    if (item) {
        if (extra.weight) item.weight = extra.weight;
        if (extra.opts && typeof extra.opts === 'object') item.opts = extra.opts;
    }
    return added;
}

export function removeFromCurrentSet(categoryId, skillId) {
    const i = UnifiedSkills.skills.findIndex((s) => s.categoryId === categoryId && s.skillId === skillId);
    if (i >= 0) UnifiedSkills.removeByIndex(i);
}

/** The lessons the current set holds as lessons (lf-wrmsend): the ONE place the tray, the set builder and Send read. */
export function currentLessons() { return setLessonEntries({ entries: UnifiedSkills.lessons }); }
export function setCurrentLessons(list) { UnifiedSkills.lessons = setLessonEntries({ entries: list }); }

/** Replace the current set with a saved one (skills, weights, options). A set that names its lessons (`entries`) brings
 *  them; without the field the call only borrows the queue (play, preview, put it back), and the lessons stay. */
export function loadSetIntoQueue(set) {
    const held = currentLessons();
    UnifiedSkills.clear();
    setCurrentLessons('entries' in set ? set.entries : held);
    for (const sk of set.skills || []) addToCurrentSet(sk.categoryId, sk.skillId, { weight: sk.weight, opts: sk.opts });
    window.skillQueue = [...UnifiedSkills.skills];
}

/** A plain snapshot of the current set, for saving. */
export function snapshotCurrentSet() {
    return UnifiedSkills.skills.map((s) => {
        const out = { categoryId: s.categoryId, skillId: s.skillId, weight: s.weight && s.weight > 1 ? s.weight : 1 };
        if (s.opts && typeof s.opts === 'object') out.opts = s.opts;
        return out;
    });
}

export function levelsSummary(skills) {
    const lv = [...new Set(skills.map((s) => {
        const hit = findSkill(s.categoryId, s.skillId);
        return hit ? hit.level : null;
    }).filter(Boolean))];
    const order = ['K', '1', '2', '3', '4', '5', '6', 'M'];
    lv.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    if (!lv.length) return '';
    if (lv.length === 1) return levelText(lv[0]);
    const nums = lv.filter((l) => l !== 'M');
    return nums.length > 1 ? `Levels ${nums[0]}–${nums[nums.length - 1]}` : levelText(lv[0]);
}

/* ------------------------------------------------------------------ skill options */

/** A one-line summary of a skill's options, or '' when every option is at its default. */
export function optionsSummary(categoryId, skillId, opts) {
    try { return describeOptions(categoryId, skillId, opts || {}) || ''; } catch (e) { return ''; }
}

/**
 * The read-only options panel shown when the options agent's editor is not installed.
 * INTEGRATION POINT: `window.openSkillOptionsPanel(categoryId, skillId, anchorEl, ctx)` — when
 * present, the teacher screens call it instead and do not render this panel. `ctx` carries
 * `{opts, onChange(nextOpts)}`: the editor reports new values through onChange and the teacher
 * screen stores them on the skill (`item.opts`), from where the share code and the print request
 * pick them up.
 */
export function optionsReadOnlyHTML(categoryId, skillId, opts) {
    let defs = [];
    try { defs = optionsFor(categoryId, skillId); } catch (e) { defs = []; }
    if (!defs.length) return '<p class="tv-cap">This skill has no options.</p>';
    const cur = opts || {};
    const rows = defs.map((d) => {
        const v = d.id in cur ? cur[d.id] : d.default;
        let text;
        if (d.type === 'bool') text = v ? 'Yes' : 'No';
        else if (d.type === 'rows') text = typeof d.summary === 'function' ? d.summary(v) : String(Array.isArray(v) ? v.length : 0);
        else if (d.type === 'set') {
            // hotfix t15fix: a tick the band hides (13-15 under 10 x 10 / 12 x 12, `valueHide`) is not named (ws-tables15 T15-HIDDEN)
            const hide = typeof d.valueHide === 'function' ? new Set(d.valueHide(cur) || []) : null;
            const all = (d.values || []).filter((x) => !(hide && hide.has(x.v)));
            const picked = all.filter((x) => Array.isArray(v) && v.includes(x.v)).map((x) => x.l);
            text = !picked.length ? 'Any' : (picked.length === all.length && d.allLabel) ? d.allLabel : picked.join(', ');
        } else {
            const hit = (d.values || []).find((x) => x.v === v);
            text = hit ? hit.l : String(v);
        }
        return `<dt>${esc(d.label)}</dt><dd>${esc(text)}</dd>`;
    }).join('');
    return `<dl>${rows}</dl><p class="tv-cap">These are this skill's current option values. Changing them here arrives with the options update.</p>`;
}

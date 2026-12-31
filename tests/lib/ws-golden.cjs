// Golden renders (IMPROVEMENT_PLAN §1.3 "Unchanged pages keep their score", §1.4 S4): the helpers
// tests/scripts/ws-grade-render.cjs uses for its golden manifest, its diff and its contact sheets.
//
//   ruleSetVersion()        the ONE definition of the rule-set version: a hash of the files a critic
//                           grades against (RULE_SET_FILES). A change to any of them forces a re-grade.
//   contentHash(html)       sha256 (16 hex) of a canonical DOM serialisation (see canonicalPagesInPage)
//   canonicalPagesInPage    runs IN THE PAGE (pass it to page.evaluate): the canonical HTML of every
//   canonicalHostInPage     printed page / of one screen host. Ids are renamed in document order
//                           (id0, id1 ...) and every reference to them (for, aria-*, href="#..",
//                           url(#..)) follows, so the same content hashes the same across runs;
//                           live input values and focus are not serialised (outerHTML never is).
//   STILL_CSS               stops the timer, caret and animations, so two pictures of one screen host can be compared
//   measurePagesInPage      runs IN THE PAGE: per printed page, the numbers a critic reads beside it
//                           (digit size, answer-slot sizes, the largest empty band in a cell, free
//                           space at the foot of the page)
//   scoreStatus(page, ctx)  whether a recorded score still stands (rule set, age in rounds, content)
//   importGrades(...)       match a critic's grades.jsonl records to manifest pages
//
// The content hash shows WHICH PAGES CHANGED since a critic last looked; it never decides
// inheritance (that is the structural fingerprint of IMPROVEMENT_PLAN §1.6.2, ws-envelope).
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REPO = path.resolve(__dirname, '..', '..');

/** The files that define what a critic grades against: RUBRIC, the standards, LESSONS_LEARNED. */
const RULE_SET_FILES = Object.freeze([
    'design/audit/RUBRIC.md',
    'design/audit/LESSONS_LEARNED.md',
    'WORKSHEET_DESIGN_STANDARD.md',
    'PEDAGOGY_STANDARD.md',
    'design/PAGE_TYPES.md',
    'design/PROBLEM_TYPES.md',
]);

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

/**
 * The rule text of a rule-set file: the file with its dated STATUS NOTES removed (critic r1 N9). A status note is a
 * Markdown blockquote whose first line opens with `> **YYYY-MM-DD:**` or `> **Build status ...:**` - a pointer to what
 * is built or planned, not a rule a critic grades against - together with the one blank line that follows it. Plan
 * pointers are added to these files on most planning days; hashing them made every recorded score stale the day it
 * was written. Any other blockquote (an owner scope ruling such as RUBRIC's `> **Scope (owner ruling ...):**`) and every
 * other line still counts, byte for byte, so a file without status notes hashes exactly as before.
 */
const STATUS_NOTE = /^>\s*\*\*(?:\d{4}-\d{2}-\d{2}|Build status\b[^*]*):\*\*/;
function ruleText(buf) {
    const lines = String(buf).split('\n');
    const out = [];
    for (let i = 0; i < lines.length; i++) {
        if (STATUS_NOTE.test(lines[i])) {
            while (i < lines.length && /^>/.test(lines[i])) i++;
            if (i < lines.length && lines[i] === '') continue;   // the blank line after the note
            i--;
            continue;
        }
        out.push(lines[i]);
    }
    return out.join('\n');
}

/**
 * The sections a critic grades AGAINST (owner 2026-12-31, narrow re-checks). RUBRIC's and LESSONS_LEARNED's process sections
 * (who reviews, which pages, how a lane runs, the per-round finding logs) say nothing about what an 8 is, and every lane
 * appends to LESSONS_LEARNED after every round: hashed whole, each round made every score of the round before it stale, and
 * a narrow re-check graded everything again. The criteria, anchors, caps, the bar questions and the failure classes count,
 * byte for byte; the other four files count whole.
 */
const PROCESS_SECTION = /^## (?:How a page counts as graded|Batch critic|Splitting a review|Narrow re-check|Near-miss re-check|The benchmark)\b/;
const GRADING_SECTION = {
    'design/audit/RUBRIC.md': (h) => !PROCESS_SECTION.test(h),
    'design/audit/LESSONS_LEARNED.md': (h) => /^## The recurring failure classes|^### L\d+\b/.test(h),
};
function gradingText(file, buf) {
    const keep = GRADING_SECTION[file];
    const text = ruleText(buf);
    if (!keep) return text;
    let on = file.endsWith('RUBRIC.md');   // the text above the first heading: RUBRIC's bar yes, LESSONS_LEARNED's preface no
    let level2 = on;
    return text.split('\n').filter((l) => {
        // a ### under a dropped ## is dropped with it, unless it is a grading section of its own
        if (/^## /.test(l)) on = level2 = keep(l);
        else if (/^### /.test(l)) on = file.endsWith('RUBRIC.md') ? level2 : keep(l);
        return on;
    }).join('\n');
}

/** {version, files: {path: sha256-16}} for the rule-set files in `root` (default this checkout). */
function ruleSetVersion(root = REPO) {
    const files = {};
    for (const f of RULE_SET_FILES) {
        const p = path.join(root, f);
        files[f] = fs.existsSync(p) ? sha(gradingText(f, fs.readFileSync(p, 'utf8'))).slice(0, 16) : 'missing';
    }
    return { version: sha(RULE_SET_FILES.map((f) => `${f}:${files[f]}`).join('\n')).slice(0, 16), files };
}

const contentHash = (html) => sha(String(html)).slice(0, 16);

/** IN THE PAGE. Canonical HTML of `els` (an array of elements): ids renamed in order, refs followed. */
function canonicalPagesInPage(selector) {
    const REF_ATTRS = ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns', 'list', 'headers'];
    const canon = (el) => {
        const c = el.cloneNode(true);
        const map = new Map();
        const all = [c, ...c.querySelectorAll('*')];
        for (const e of all) { const id = e.getAttribute('id'); if (id && !map.has(id)) map.set(id, 'id' + map.size); }
        const sub = (v) => v.replace(/#([A-Za-z_][\w:.-]*)/g, (m, id) => (map.has(id) ? '#' + map.get(id) : m));
        for (const e of all) {
            for (const a of [...e.attributes]) {
                let v = a.value;
                if (a.name === 'id') v = map.get(v) || v;
                else if (REF_ATTRS.includes(a.name)) v = v.split(/\s+/).map((t) => map.get(t) || t).join(' ');
                else if (v.includes('#')) v = sub(v);
                if (v !== a.value) e.setAttribute(a.name, v);
            }
        }
        return c.outerHTML.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
    };
    return [...document.querySelectorAll(selector)].map(canon);
}

/** IN THE PAGE. The canonical HTML of one host root, or '' when it is missing. */
function canonicalHostInPage(selector) {
    const el = document.querySelector(selector);
    if (!el) return '';
    const REF_ATTRS = ['for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns', 'list', 'headers'];
    const c = el.cloneNode(true);
    // layout-pass state flags (worksheet.js data-mq-laid-out) say WHEN, not WHAT
    for (const e of [c, ...c.querySelectorAll('[data-mq-laid-out]')]) e.removeAttribute('data-mq-laid-out');
    // what changes with the clock or the session, not with the content
    c.querySelectorAll('[id*="imer"], [class*="timer"], [class*="Timer"], .xp-display, .streak-display').forEach((t) => { t.textContent = ''; });
    const map = new Map();
    const all = [c, ...c.querySelectorAll('*')];
    for (const e of all) { const id = e.getAttribute('id'); if (id && !map.has(id)) map.set(id, 'id' + map.size); }
    for (const e of all) {
        for (const a of [...e.attributes]) {
            let v = a.value;
            if (a.name === 'id') v = map.get(v) || v;
            else if (REF_ATTRS.includes(a.name)) v = v.split(/\s+/).map((t) => map.get(t) || t).join(' ');
            else if (v.includes('#')) v = v.replace(/#([A-Za-z_][\w:.-]*)/g, (m, id) => (map.has(id) ? '#' + map.get(id) : m));
            if (v !== a.value) e.setAttribute(a.name, v);
        }
    }
    return c.outerHTML.replace(/>\s+</g, '><').replace(/\s+/g, ' ').trim();
}

/**
 * The style that holds a screen host still for its comparison picture (critic review-speed r1 D4: a list of style properties
 * missed a background image, a filter and every ::before): the timer, the streak, the caret and every animation stop, and
 * nothing else changes. The renderer shoots the host once more under it and hashes that picture.
 */
const STILL_CSS = `*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; caret-color: transparent !important; }
[id*="imer"], [class*="timer"], [class*="Timer"], .xp-display, .streak-display { visibility: hidden !important; }`;

/**
 * IN THE PAGE. Per `.ws-page`: what the critic reads beside the PNG.
 *   digitPt   {max, median, min} rendered size (pt) of the text holding digits inside the cells
 *             (SVG text scaled by its screen CTM)
 *   slots     {n, minMm: [w, h], sizes: the most common slot sizes in mm}
 *   band      the largest empty band inside one cell: {hPct (of the cell height), wPct, cell}
 *   footPct   the empty strip at the foot of the body, % of the body height
 */
function measurePagesInPage() {
    const PX_MM = 25.4 / 96;
    const out = [];
    const visible = (el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity !== 0; };
    const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
    const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
    const r1 = (x) => Math.round(x * 10) / 10;
    document.querySelectorAll('.ws-page').forEach((pg) => {
        const cells = [...pg.querySelectorAll('[data-ws-cell]')];
        const digits = [];
        let band = { hPct: 0, wPct: 0, cell: null };
        cells.forEach((cell, ci) => {
            const cr = cell.getBoundingClientRect();
            if (!cr.width || !cr.height) return;
            const rects = [];
            for (const el of cell.querySelectorAll('*')) {
                if (!visible(el)) continue;
                const t = ownText(el);
                if (t && /\d/.test(t)) {
                    let px = parseFloat(getComputedStyle(el).fontSize) || 0;
                    if (el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
                    if (px) digits.push(px * 0.75);
                }
                const tag = el.tagName.toLowerCase();
                const leaf = !el.children.length || tag === 'svg' || tag === 'img' || el.hasAttribute('data-ws-slot');
                if (el.closest('svg') && tag !== 'svg') continue;
                const cs = getComputedStyle(el);
                const bordered = ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none');
                if (!leaf && !t && !bordered) continue;
                const r = el.getBoundingClientRect();
                if (!r.width && !r.height) continue;
                rects.push(r);
            }
            const gap = (lo, hi, spans) => {
                const s = spans.map(([a, b]) => [Math.max(lo, a), Math.min(hi, b)]).filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0]);
                let at = lo, best = 0;
                for (const [a, b] of s) { if (a > at) best = Math.max(best, a - at); at = Math.max(at, b); }
                return Math.max(best, hi - at);
            };
            // the cell's own border does not count as content
            const inner = rects.filter((r) => !(Math.abs(r.top - cr.top) < 1 && Math.abs(r.bottom - cr.bottom) < 1 && Math.abs(r.left - cr.left) < 1 && Math.abs(r.right - cr.right) < 1));
            const h = gap(cr.top, cr.bottom, inner.map((r) => [r.top, r.bottom])) / cr.height * 100;
            const w = gap(cr.left, cr.right, inner.map((r) => [r.left, r.right])) / cr.width * 100;
            if (h > band.hPct) band = { hPct: r1(h), wPct: band.wPct, cell: ci + 1 };
            if (w > band.wPct) band.wPct = r1(w);
        });
        const slotSizes = [];
        pg.querySelectorAll('[data-ws-slot]').forEach((s) => {
            if (!visible(s) || s.getAttribute('data-ws-graded') === '0') return;
            const r = s.getBoundingClientRect();
            if (r.width && r.height) slotSizes.push([r1(r.width * PX_MM), r1(r.height * PX_MM)]);
        });
        const count = new Map();
        for (const [w, h] of slotSizes) { const k = `${Math.round(w)}x${Math.round(h)}`; count.set(k, (count.get(k) || 0) + 1); }
        const body = pg.querySelector('.ws-body') || pg;
        const br = body.getBoundingClientRect();
        let bottom = br.top;
        for (const c of cells) bottom = Math.max(bottom, c.getBoundingClientRect().bottom);
        out.push({
            cells: cells.length,
            digitPt: digits.length ? { max: r1(Math.max(...digits)), median: r1(median(digits)), min: r1(Math.min(...digits)) } : null,
            slots: { n: slotSizes.length, minMm: slotSizes.length ? [Math.min(...slotSizes.map((s) => s[0])), Math.min(...slotSizes.map((s) => s[1]))] : null, sizes: [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k} mm ×${n}`) },
            band,
            footPct: br.height ? r1(Math.max(0, br.bottom - bottom) / br.height * 100) : null,
        });
    });
    return out;
}

/**
 * Does a page's recorded score still stand?
 *   ctx = {ruleSet: current rule-set version, round: current round, maxAge: 2}
 * Returns {state: 'scored'|'ungraded'|'changed'|'stale', why}
 */
function scoreStatus(page, ctx) {
    const s = page.scoreSource;
    if (!page.scores || !s) return { state: 'ungraded', why: 'no recorded score' };
    if (s.contentHash && s.contentHash !== page.contentHash) return { state: 'changed', why: 'content changed since it was graded' };
    if (s.ruleSet !== ctx.ruleSet) return { state: 'stale', why: `rule set changed (${s.ruleSet} -> ${ctx.ruleSet})` };
    const age = Number(ctx.round) - Number(s.round);
    if (Number.isFinite(age) && age > (ctx.maxAge ?? 2)) return { state: 'stale', why: `score is ${age} rounds old (round ${s.round}, now ${ctx.round})` };
    return { state: 'scored', why: `${s.run} round ${s.round}` };
}

const minScore = (sc) => (sc ? Math.min(...['C1', 'C2', 'C3', 'C4'].map((k) => Number(sc[k]))) : null);

/** Deterministic pick of ~pct % of `items` (stable for a seed). */
function seededSample(items, pct, seed) {
    let a = (seed >>> 0) || 1;
    const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const idx = items.map((x, i) => [rnd(), i]).sort((p, q) => p[0] - q[0]);
    const n = items.length ? Math.max(1, Math.round(items.length * pct / 100)) : 0;
    return new Set(idx.slice(0, n).map(([, i]) => items[i]));
}

/**
 * Match one critic grade record (design/audit/runs/<run>/grades.jsonl) to manifest pages.
 * Accepted shapes (all seen in past runs):
 *   {"page": "<manifest page id>", "scores": {...}}                         exact
 *   {"skill": "c:s", "kind"|"surface": "print", "version": "independent@M" | "independent-M" | "independent",
 *    "size": "M", "page": "pupil"|"key"}                                    every page of that version
 *   {"skill": "c:s", "kind"|"surface": "screen", "version": "card-1280" | "worksheet-1280" | "quiz-1280"}
 * An optional "opts" object narrows an envelope page set to that option set.
 */
function matchGrade(rec, pages) {
    if (rec.page && pages.some((p) => p.id === rec.page)) return pages.filter((p) => p.id === rec.page);
    if (!rec.skill) return [];
    const kind = rec.kind || rec.surface || (/^(card|worksheet|quiz)-\d+/.test(String(rec.version || '')) ? 'screen' : 'print');
    const own = pages.filter((p) => p.skill === rec.skill);
    if (kind === 'screen') {
        const m = String(rec.version || '').match(/^(card|worksheet|quiz)-(\d+)/);
        const host = rec.host || (m && m[1]);
        const width = Number(rec.width || (m && m[2]));
        return own.filter((p) => p.kind === 'screen' && (!host || p.host === host) && (!width || p.width === width));
    }
    const v = String(rec.version || '');
    const m = v.match(/^([a-z][a-z-]*?)(-key)?(?:[@-]([SML]))?$/);
    if (!m) return [];
    const role = m[1];
    const size = rec.size || m[3] || null;
    const part = m[2] ? 'key' : (rec.page === 'key' || rec.page === 'pupil' ? rec.page : null);
    const optsKey = rec.opts ? contentHash(JSON.stringify(rec.opts)).slice(0, 8) : null;
    return own.filter((p) => p.kind === 'print' && p.role === role && (!size || p.size === size) && (!part || p.part === part) && (!optsKey || p.optsKey === optsKey));
}

/**
 * THE NARROW RE-CHECK (owner 2026-12-31: "after a fix, a fresh reviewer looks at what failed plus a sample for new faults";
 * the bar is unchanged). Splits this render's pages against the round just graded:
 *   failed    graded last round with any score under 8 (or a hard cap): graded again in full, changed or not
 *   changed   its DOM hash differs, or its PICTURE does (`pixelHash`: a CSS-only fix moves the drawing, not the DOM), or the
 *             earlier round kept no picture hash to compare
 *   added     not rendered last round
 *   stale     its score no longer stands (the grading rules changed, or it is more than 2 rounds old)
 *   ungraded  rendered last round, never graded
 *   standing  8 or more on all four, nothing changed: carries its score, and is what the fresh sample is drawn from
 * Pure.
 */
function recheckSplit(records, old, ctx) {
    const was = new Map(old.map((p) => [p.id, p]));
    const now = new Set(records.map((p) => p.id));
    const out = { failed: [], changed: [], added: [], stale: [], ungraded: [], standing: [], removed: old.filter((p) => !now.has(p.id)) };
    for (const p of records) {
        const w = was.get(p.id);
        if (!w) { out.added.push({ ...p, why: 'new page' }); continue; }
        const q = { ...p, scores: w.scores, scoreSource: w.scoreSource, defects: w.defects };
        const min = w.scores ? minScore(w.scores) : null;
        const lastFail = w.scores && (!(min >= 8) || (w.caps || []).length);
        const dom = w.contentHash !== p.contentHash, px = w.pixelHash !== p.pixelHash || !p.pixelHash;
        if (lastFail) out.failed.push({ ...q, why: `failed last round (${Number.isFinite(min) ? `lowest ${min}` : 'a score is missing'}${(w.caps || []).length ? `, cap ${w.caps.join(' ')}` : ''})${dom || px ? '' : ' and NOTHING CHANGED on it'}` });
        else if (!w.scores) out.ungraded.push({ ...q, why: 'never graded' });
        else if (dom || px) out.changed.push({ ...q, was: w.contentHash, why: dom ? 'content changed' : !w.pixelHash || !p.pixelHash ? 'no picture hash to compare' : 'looks different (same content: a style change)' });
        else {
            const st = scoreStatus(q, ctx);
            if (st.state === 'scored') out.standing.push({ ...q, why: st.why }); else out.stale.push({ ...q, why: st.why });
        }
    }
    return out;
}

/** The rendered thing a page belongs to: its role / size / options (every page of it, pupil and key), or its screen host. Pure. */
const unitKeyOf = (id) => String(id).replace(/\|(?:pupil|key)\|p\d+$/, '');

/**
 * What one render unit was asked for and did not give: [{id, why, note?}] (critic review-speed r1 D1: a page whose render threw
 * vanished from the manifest, and a failed page that stopped rendering read as a pass). `asked` = {roles, sizes, screens (host
 * keys such as 'quiz-1280'), required}. `note` marks a role the engine says it cannot compose for a skill whose card does not
 * offer it: told, never failed. Pure.
 */
function missingOf(meta, asked, optsKey) {
    const out = [];
    const id = (...x) => [meta.skill, ...x].filter(Boolean).join('|');
    const o = optsKey ? 'o:' + optsKey : null;
    for (const role of asked.roles || []) for (const size of asked.sizes || []) {
        const r = Object.values(meta.roles || {}).find((x) => x && x.role === role && x.size === size) || (meta.roles || {})[`${role}-${size}`] || (meta.roles || {})[role];
        const uid = id(role, size, o);
        if (!r) out.push({ id: uid, why: 'not rendered' });
        else if (r.error) out.push({ id: uid, why: `render error: ${String(r.error).split('\n')[0].slice(0, 160)}` });
        else if (r.unsupported) out.push({ id: uid, why: `the engine cannot compose it: ${String(r.unsupported === true ? r.reason || '' : r.unsupported).slice(0, 160)}`, ...(asked.required ? {} : { note: true }) });
        else if (!(r.pages || []).length || !(r.keyPages || []).length) out.push({ id: uid, why: (r.pages || []).length ? 'no answer key page' : 'no page' });
    }
    for (const hk of asked.screens || []) {
        const h = (meta.screen || {})[hk];
        const i = hk.indexOf('-');
        if (!h || h.error || !h.contentHash) out.push({ id: id(o, 'screen', hk.slice(0, i), hk.slice(i + 1)), why: h && h.error ? `render error: ${String(h.error).slice(0, 160)}` : 'not rendered' });
    }
    return out;
}

/** The rendered things a sample file (ws-review-plan, ws-copy-light) asks for: [{id, card}], ids as unitKeyOf gives them. Pure. */
function askedOf(sample) {
    const HOST = { 'practice-card': 'card', 'online-worksheet': 'worksheet', quiz: 'quiz' };
    const out = new Map();
    for (const sk of (sample && sample.skills) || []) for (const p of sk.pages || []) {
        const o = p.opts && Object.keys(p.opts).length ? 'o:' + contentHash(JSON.stringify(p.opts)).slice(0, 8) : null;
        const id = (p.host === 'print' ? [sk.skill, p.role || 'independent', p.size || 'M', o]
            : [sk.skill, o, 'screen', HOST[p.host] || p.host, p.host === 'practice-card' && p.width === 1366 ? '1366x768' : p.width || 1280]).filter(Boolean).join('|');
        out.set(id, { id, card: !!sk.card });
    }
    return [...out.values()];
}

/**
 * The missing list of a new render against the manifest before it: what the render reports, plus every role or host that had
 * pages (or was missing) before and is in neither now. A role that HAD pages is never a mere note (critic review-speed r2 N1:
 * the engine began to refuse a role that had failed, and the failure read as a pass). Pure.
 */
function missingAfter(old, records, missingNow) {
    const had = new Set(((old && old.pages) || []).map((p) => unitKeyOf(p.id)));
    for (const x of (old && old.missing) || []) if (!x.note) had.add(x.id);
    const out = missingNow.map((x) => (x.note && had.has(x.id) ? { id: x.id, why: `${x.why} (it rendered before)` } : x));
    const seen = new Set([...records.map((p) => unitKeyOf(p.id)), ...out.map((x) => x.id)]);
    for (const id of had) if (!seen.has(id)) out.push({ id, why: 'rendered or asked for before, not in this render. Render the same sample file; if the page was meant to go, plan a new round' });
    return out;
}

/** A new whole render of a review: an unchanged page keeps its grade, an escalated skill stays escalated (r2 N5). Pure. */
function carryForward(old, records) {
    const byId = new Map(((old && old.pages) || []).map((p) => [p.id, p]));
    let kept = 0, dropped = 0;
    const pages = records.map((p) => {
        const w = byId.get(p.id);
        if (!w || !w.scores) return p;
        if (w.contentHash !== p.contentHash || (w.pixelHash && w.pixelHash !== p.pixelHash)) { dropped++; return p; }
        kept++;
        return { ...p, scores: w.scores, scoreSource: w.scoreSource, ...(w.caps ? { caps: w.caps } : {}), ...(w.defects ? { defects: w.defects } : {}) };
    });
    return { pages, kept, dropped, escalated: (old && old.escalated) || null };
}

/**
 * A critic's grades into a manifest `m` (changed in place). A line is a page's scores, or {"skill", "escalate"}. A page graded
 * twice in one round keeps the lowest score of each criterion and every cap and defect, whoever graded it; `replace` takes the
 * new file instead. In a review rendered from a sample file (`m.asked`) every line carries the `render` key of the picture that was
 * graded, and a line for another picture is refused (r3 R1: old grades were stamped onto a page drawn again). A round older than the manifest's is refused: those grades were given to other pictures (r2 N4). Pure.
 * -> {matched, unmatched: [..], lower}
 */
function importScores(m, lines, { run: run0 = null, round: round0 = null, replace = false, ruleSet = null } = {}) {
    let matched = 0, lower = 0;
    const unmatched = [];
    const seen = new Set();
    const floor = Number(m.round) || 0;
    for (const [i, l] of lines.entries()) {
        const no = (why) => unmatched.push(`line ${i + 1}: ${why}`);
        let rec;
        try { rec = JSON.parse(l); } catch (e) { no('not JSON'); continue; }
        const run = rec.run || run0;
        const round = rec.round !== undefined ? Number(rec.round) : round0 !== null ? Number(round0) : null;
        if (round !== null && round < floor) { no(`round ${round} is older than the review's round ${floor}: those grades are for an earlier render`); continue; }
        const esc = rec.escalate || (/ESCALATE/.test(String(rec.verdict || '')) ? rec.verdict : null);
        if (esc) {   // an escalated skill has not passed, whatever its pages scored
            const skill = rec.skill || String(rec.page || '').split('|')[0];
            if (!m.pages.some((p) => p.skill === skill)) { no(`escalates ${skill || 'no skill'}, not in this review`); continue; }
            m.escalated = { ...(m.escalated || {}), [skill]: String(esc).slice(0, 300) };
            if (!rec.scores) continue;
        }
        if (!rec.scores) { no('no scores'); continue; }
        const list = (v) => (Array.isArray(v) ? v : [v]).filter((x) => x !== null && x !== undefined && x !== '');
        const recCaps = [...list(rec.caps), ...list(rec.cap)].map(String), recDefects = list(rec.defects);
        if (/^FAIL/i.test(String(rec.verdict || '')) && !recCaps.length && ['C1', 'C2', 'C3', 'C4'].every((k) => Number(rec.scores[k]) >= 8)) { no('says FAIL but has no score under 8 and no cap: ask the critic which it is'); continue; }
        if (!run || round === null) { no('no run / round (give --run and --round)'); continue; }
        const hits = matchGrade(rec, m.pages);
        if (!hits.length) { no(`${rec.page || [rec.skill, rec.version, rec.size].filter(Boolean).join(' ')} matches no page`); continue; }
        if (m.asked || rec.render) {
            if (!rec.render) { no(`${rec.page || rec.skill}: no "render" key. The critic copies it from the grade sheet the render wrote (grade-sheet.jsonl), one line per page`); continue; }
            const other = hits.find((p) => renderKeyOf(p) !== rec.render);
            if (other) { no(`${other.id}: graded on another render (${rec.render}, now ${renderKeyOf(other)}): a critic grades this page again`); continue; }
        }
        const said = recDefects.map((d) => (typeof d === 'string' ? d : [d.id, d.criterion, d.where, d.what].filter(Boolean).join(' · '))).filter(Boolean);
        for (const p of hits) {
            const again = p.scores && p.scoreSource && Number(p.scoreSource.round) === round && !(replace && !seen.has(p.id));
            const K = ['C1', 'C2', 'C3', 'C4'];
            const next = Object.fromEntries(K.map((k) => [k, again ? Math.min(Number(p.scores[k]), Number(rec.scores[k])) : rec.scores[k]]));
            if (again && K.some((k) => next[k] !== Number(rec.scores[k]))) lower++;
            const all = (a, b) => [...new Set([...(again ? a || [] : []), ...b])];
            const caps = all(p.caps, recCaps), defects = all(p.defects, said).slice(0, 8);
            seen.add(p.id);
            p.scores = next;
            p.scoreSource = { run, round, ruleSet: rec.ruleSet || ruleSet, contentHash: p.contentHash, commit: rec.commit || null, line: i + 1 };
            if (caps.length) p.caps = caps; else delete p.caps;
            if (defects.length) p.defects = defects; else delete p.defects;
            matched++;
            m.round = Math.max(Number(m.round) || 0, round);
        }
    }
    return { matched, unmatched, lower };
}

/** Names one drawing of one page. The critic copies it from the grade sheet, so a grade can only land on the picture it was given to. */
const renderKeyOf = (p) => contentHash(`${p.contentHash}|${p.pixelHash || ''}`).slice(0, 8);

/** The grade sheet a render hands its critic: one line per page to grade, to be completed. Pure. */
const gradeSheet = (pages) => pages.map((p) => JSON.stringify({ page: p.id, render: renderKeyOf(p), png: p.render, scores: null, caps: [], defects: [] })).join('\n') + '\n';

/** A re-check's two sheets: the pages to grade, and the pages that stand (graded only when the re-check widens, r3 W1). Pure. */
const recheckSheets = (records, toGrade) => ({ grade: gradeSheet(records.filter((p) => toGrade.has(p.id))), rest: gradeSheet(records.filter((p) => !toGrade.has(p.id))) });

module.exports = { recheckSheets, renderKeyOf, gradeSheet, askedOf, missingAfter, carryForward, importScores, unitKeyOf, missingOf, recheckSplit, gradingText, REPO, RULE_SET_FILES, ruleSetVersion, contentHash, canonicalPagesInPage, canonicalHostInPage, STILL_CSS, measurePagesInPage, scoreStatus, minScore, seededSample, matchGrade };

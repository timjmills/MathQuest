// Pure utility functions with no dependencies

export function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

export function shuffle(array) { for (let i=array.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[array[i],array[j]]=[array[j],array[i]];} return array; }

export function pick(array) { return array[randInt(0, array.length - 1)]; }

export function buildNumericOptions(correct) {
    const opts = new Set([correct]);
    const spread = Math.max(5, Math.round(Math.abs(correct) * 0.2) || 5);
    let buildAttempts = 0;
    while (opts.size < 4 && buildAttempts < 50) {
        buildAttempts++;
        let delta = randInt(1, spread);
        if (Math.random() < 0.5) delta *= -1;
        const candidate = correct + delta;
        if (candidate >= 0) opts.add(candidate);
    }
    let fallback = 1;
    while (opts.size < 4) {
        opts.add(correct + fallback);
        fallback++;
    }
    return shuffle([...opts]);
}

/** The worth of a printed choice ("1/3 × 2/2", "3 1/2", "(2 + 3) × 4", "25% × 80", "1/4 of 12"), or null when it is not a sum. */
export function choiceWorth(label) {
    const tok = String(label).replace(/[−–]/g, '-').replace(/\bof\b/g, '×').match(/\d+ \d+\/\d+|\d+\/\d+|\d*\.?\d+%?|\S/g) || [];
    let i = 0;
    const number = (t) => {
        const m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(t);
        if (m) return Number(m[1] || 0) + Number(m[2]) / Number(m[3]);
        return /^\d*\.?\d+%?$/.test(t || '') ? parseFloat(t) / (t.endsWith('%') ? 100 : 1) : NaN;
    };
    const atom = () => {
        if (tok[i] !== '(') return number(tok[i++]);
        i++; const v = sum(); return tok[i++] === ')' ? v : NaN;
    };
    const prod = () => { let v = atom(); while (/^[×÷/]$/.test(tok[i] || '')) v = tok[i++] === '×' ? v * atom() : v / atom(); return v; };
    const sum = () => { let v = prod(); while (/^[+-]$/.test(tok[i] || '')) v = tok[i++] === '+' ? v + prod() : v - prod(); return v; };
    const v = sum();
    return i === tok.length && Number.isFinite(v) ? v : null;
}

/** Is this wrong choice really wrong? False when it reads the same as a right choice or is worth the same (1/3 × 2/2 beside 1/2 × 2/3). */
export function isWrongChoice(label, rightChoices) {
    const w = choiceWorth(label);
    return !rightChoices.some((r) => { if (r === label) return true; const v = w === null ? null : choiceWorth(r); return v !== null && Math.abs(v - w) < 1e-9; });
}

export function simplifyFraction(n, d) {
    const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
    const g = gcd(Math.abs(n), Math.abs(d));
    return `${n / g}/${d / g}`;
}

export function normalizeText(str) {
    return str.toString().trim().replace(/\s+/g, "").toLowerCase();
}

export function fracText(num, den) {
    return `${num}/${den}`;
}

/* ---- Questions as shown: fractions stacked over their bar (WORKSHEET_DESIGN_STANDARD TY-7), a true minus (TY-6) ---- */

const _SF = 'display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1;margin:0 .12em;font-style:normal;';
const _sfrac = (n, d) => `<span class="mq-sfrac" role="img" aria-label="${n}/${d}" style="${_SF}"><span style="padding:0 .12em">${n}</span><span style="padding:0 .12em;border-top:1.5pt solid currentColor">${d}</span></span>`;
// a mixed number ("2 1/2") keeps its whole beside its fraction; "n / 4" is the letter over 4; a date (3/4/2020) or a rate (km/h) is not a fraction
const _SLASH = /(?<![\w/.,:])(?:(\d+) )?(\d+|[a-z](?= ?\/))(?:\/| \/ )(\d+)(?![\w/]|[.,]\d)/g;

/** `fn` applied to the text of `html`; tags, attributes and drawings (svg) are left as they are. */
function mapText(html, fn) {
    let inSvg = 0;
    return html.split(/(<\/?[a-zA-Z][^>]*>)/).map((part, i) => {
        if (i % 2) { if (/^<svg\b/i.test(part) && !/\/>$/.test(part)) inSvg++; else if (/^<\/svg/i.test(part)) inSvg--; return part; }
        return inSvg > 0 ? part : fn(part);
    }).join('');
}

/** Every slash fraction in the TEXT of `html` stacked over its bar, and " - " between two values a true minus. Tags, attributes and
 *  drawings (svg) are left as they are; text with neither comes back unchanged. Display only: q.text, labels and answers keep "3/4". */
export function stackFractions(html) {
    const s = String(html == null ? '' : html);
    if (!/[\da-z] ?\/ ?\d|\d - \d/.test(s)) return s;
    return mapText(s, (t) => t.replace(/(\d) - (?=\d)/g, '$1 \u2212 ').replace(_SLASH, _draw));
}

// any other question: only "3/4" and "?/4" written close ("24 / 6" there is a division), and nothing at all in a text without one
const _TIGHT = /(?<![\w/.,:])(?:(\d+) )?(\d+|\?)\/(\d+|\?)(?![\w/]|[.,]\d)/g;
const _draw = (m, w, n, d) => (w ? `<span class="mq-smixed" style="white-space:nowrap">${w}${_sfrac(n, d)}</span>` : _sfrac(n, d));
const _tight = (t) => t.replace(_TIGHT, _draw).replace(/(\d|<\/span>) - (?=\d|<span)/g, '$1 \u2212 ');

/** The html that shows item `q` (its text, drawing, hint or answer), its fractions stacked over their bar. Display only, as above. */
export function itemHtml(q, html) {
    if (q && q.answerType === 'multi-select-check') return stackFractions(html);
    const s = String(html == null ? '' : html);
    return s.search(_TIGHT) < 0 ? html : mapText(s, (t) => (t.search(_TIGHT) < 0 ? t : _tight(t)));
}

/** itemHtml on a drawn screen cell: text nodes only, so inputs, handlers and drawings keep working. Words kept for a screen reader stay as typed. */
export function stackItemIn(q, el) {
    if (!el || typeof document === 'undefined') return;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const hits = [];
    while (walk.nextNode()) {
        const n = walk.currentNode;
        if (n.nodeValue.search(_TIGHT) >= 0 && !n.parentElement.closest('svg, style, script, textarea, select, .mq-sr, .mq-sfrac')) hits.push(n);
    }
    hits.forEach((n) => {
        const box = document.createElement('span');   // one box, so a flex parent still lays the sentence out as one piece
        box.className = 'mq-stacked';                // its digits are words of a sentence: they never set the drawing's scale (screen-cell fitCellDigits)
        const esc = n.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        box.innerHTML = itemHtml(q, esc);
        n.replaceWith(box);
    });
}

export function fractionToPercent(n, d) { return Math.round((n / d) * 100) + "%"; }

// ========================================
// DIVERSE STUDENT NAMES + WORD-PROBLEM NOUN POOLS
// Centralized so word-problem generators across modules share one diverse roster.
// ========================================
export const STUDENT_NAMES = [
    "Maya","Liam","Ava","Noah","Mia","Eli","Zoe","Owen",      // existing roster
    "Sara","James","Lily","Ben","Emma","Olivia","Ethan","Sophia","Mason","Lucas",
    "Maria","Sofia","Aisha","Noor","Amir","Diego","Carlos","Layla",  // diverse additions
    "Kai","Jin","Hana","Ravi","Priya","Arjun","Zara","Yuki",
    "Amari","Jamal","Tariq","Imani","Rosa","Marcus","Kenji","Aaliyah"
];

export const WORD_PROBLEM_NOUNS = {
    food: ["apples","cookies","oranges","grapes","muffins","bananas","cherries","berries","sandwiches","pretzels","crackers"],
    school: ["pencils","stickers","books","markers","erasers","notebooks","crayons"],
    hobbies: ["marbles","cards","stamps","coins","rocks","seashells"],
    sports: ["soccer balls","basketballs","tennis balls","laps","goals","points"],
    nature: ["leaves","seeds","flowers","trees","butterflies","ladybugs"],
    music: ["songs","albums","beats","notes","records"],
    tech: ["videos","photos","emails","texts","games","apps"]
};

export function pickName(rng) {
    const r = (rng != null) ? rng : Math.random;
    const i = Math.floor(r() * STUDENT_NAMES.length);
    return STUDENT_NAMES[i];
}

export function pickTwoNames(rng) {
    const r = (rng != null) ? rng : Math.random;
    const a = pickName(r);
    let b = pickName(r);
    let tries = 0;
    while (b === a && tries < 5) { b = pickName(r); tries++; }
    return [a, b];
}

export function pickNoun(category) {
    if (category && WORD_PROBLEM_NOUNS[category]) {
        const list = WORD_PROBLEM_NOUNS[category];
        return list[Math.floor(Math.random() * list.length)];
    }
    // Random category
    const cats = Object.keys(WORD_PROBLEM_NOUNS);
    const cat = cats[Math.floor(Math.random() * cats.length)];
    const list = WORD_PROBLEM_NOUNS[cat];
    return list[Math.floor(Math.random() * list.length)];
}

/** Denominator families (the `denoms` option): 2 = halves / quarters / eighths, 3 = thirds /
 *  sixths / ninths / twelfths, 5 = fifths / tenths / hundredths, 7 = sevenths, elevenths and the
 *  other primes. A denominator is allowed when every odd prime in it has its family ticked (a
 *  fifteenth needs 3 and 5); a power of two needs family 2. */
export function denomAllowed(d, ticked) {
    let n = Math.round(Number(d));
    if (!(n > 1)) return true;
    while (n % 2 === 0) n /= 2;
    const fam = (p) => (p === 3 ? 3 : p === 5 ? 5 : 7);
    const fams = new Set();
    for (let p = 3; n > 1 && p * p <= n; p += 2) {
        while (n % p === 0) { fams.add(fam(p)); n /= p; }
    }
    if (n > 1) fams.add(fam(n));
    if (!fams.size) return ticked.includes(2);
    return [...fams].every(f => ticked.includes(f));
}

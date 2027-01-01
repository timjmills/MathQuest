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

/* ============================================================
   MathSprout — consolidated app.js
   Core + Mastery + Tricks + Parent Tools + Minute Math + Themes
   ============================================================ */

// ---------- Utilities ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rng = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

// ---------- Storage (hardened) ----------
const Store = {
  _mem: {},
  _get(k) { try { return localStorage.getItem(k); } catch { return this._mem[k] || null; } },
  _set(k, v) { try { localStorage.setItem(k, v); } catch { this._mem[k] = v; } },
  _del(k) { try { localStorage.removeItem(k); } catch { delete this._mem[k]; } },
  getJSON(k, fb) {
    try {
      const v = this._get(k);
      return v ? JSON.parse(v) : fb;
    } catch { return fb; }
  },
  setJSON(k, v) { this._set(k, JSON.stringify(v)); }
};

// ---------- Theme ----------
const Theme = {
  LIST: [
    { id: 'light',    label: 'Light',         hint: 'Calm teal',       swatch: '#0d9488' },
    { id: 'sunny',    label: 'Sunny',         hint: 'Warm yellow',     swatch: '#d97706' },
    { id: 'ocean',    label: 'Ocean',         hint: 'Cool blue',       swatch: '#2563eb' },
    { id: 'berry',    label: 'Berry',         hint: 'Playful purple',  swatch: '#9333ea' },
    { id: 'rainbow',  label: 'Rainbow',       hint: 'Bright & fun',    swatch: '#ec4899' },
    { id: 'night',    label: 'Night',         hint: 'Dark mode',       swatch: '#2dd4bf' },
    { id: 'contrast', label: 'High contrast', hint: 'Max readability', swatch: '#000000' }
  ],
  current() {
    const id = Store._get('ms_theme') || 'light';
    return this.LIST.some((t) => t.id === id) ? id : 'light';
  },
  apply(id) {
    const t = this.LIST.find((x) => x.id === id) || this.LIST[0];
    if (t.id === 'light') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', t.id);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t.swatch);
  },
  set(id) {
    Store._set('ms_theme', id);
    this.apply(id);
  }
};

// ---------- Profiles ----------
const Profiles = {
  KEY: 'mathsprout_profiles',
  ACTIVE: 'mathsprout_active',
  list() { return Store.getJSON(this.KEY, []); },
  save(l) { Store.setJSON(this.KEY, l); },
  activeId() { return Store._get(this.ACTIVE); },
  setActive(id) { Store._set(this.ACTIVE, id); },
  get(id) { return this.list().find((p) => p.id === id); },
  create(name, band) {
    const id = 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const l = this.list();
    l.push({ id, name, band, createdAt: Date.now() });
    this.save(l);
    this.setActive(id);
    return id;
  },
  remove(id) {
    this.save(this.list().filter((p) => p.id !== id));
    Store._del('progress_' + id);
    Store._del('mm_' + id);
    if (this.activeId() === id) {
      const rest = this.list();
      this.setActive(rest[0]?.id || null);
    }
  },
  progress(id) { return Store.getJSON('progress_' + id, {}); },
  saveProgress(id, p) { Store.setJSON('progress_' + id, p); }
};

// ---------- Skill graph ----------
const SKILLS = {
  count_1_5:    { label: 'Count 1–5',          band: '3-5',  prereq: [],                       icon: '●' },
  count_6_10:   { label: 'Count 6–10',         band: '3-5',  prereq: ['count_1_5'],            icon: '●●' },
  compare_5:    { label: 'More / less / same', band: '3-5',  prereq: ['count_1_5'],            icon: '⚖' },
  bonds_5:      { label: 'Bonds to 5',         band: '3-5',  prereq: ['count_1_5'],            icon: '🔗' },
  bonds_10:     { label: 'Bonds to 10',        band: '6-7',  prereq: ['bonds_5', 'count_6_10'], icon: '▦' },
  make_10:      { label: 'Make 10 trick',      band: '6-7',  prereq: ['bonds_10'],             icon: '💡' },
  doubles_10:   { label: 'Doubles to 10',      band: '6-7',  prereq: ['bonds_10'],             icon: '2×' },
  near_doubles: { label: 'Near doubles',       band: '6-7',  prereq: ['doubles_10'],           icon: '2±1' },
  count_on:     { label: 'Count on',           band: '6-7',  prereq: ['count_6_10'],           icon: '→' },
  place_value:  { label: 'Place value',        band: '8-10', prereq: ['bonds_10'],             icon: '100' },
  rounding:     { label: 'Round & adjust',     band: '8-10', prereq: ['place_value'],          icon: '≈' },
  mul_tricks:   { label: '×5, ×9 tricks',      band: '8-10', prereq: ['doubles_10'],           icon: '×' },
  arrays:       { label: 'Arrays (×)',         band: '8-10', prereq: ['doubles_10'],           icon: '▦' },
  fractions:    { label: 'Fractions',          band: '8-10', prereq: ['place_value'],          icon: '½' }
};

const BANDS = ['3-5', '6-7', '8-10'];
const BAND_LABEL = { '3-5': 'Ages 3–5', '6-7': 'Ages 6–7', '8-10': 'Ages 8–10' };

const ACTIVITIES = {
  count_1_5:    'Put 5 spoons on the table. Point and count together, touching each one.',
  count_6_10:   'Count 10 steps as you walk. Say each number out loud.',
  compare_5:    'Make two small piles of buttons. Ask: which pile has more?',
  bonds_5:      'Show 5 fingers. Fold some down. Ask: how many are still up?',
  bonds_10:     'Use 10 buttons. Hide some under a cup. Ask: how many are missing?',
  make_10:      'Play "Make 10" with number cards. Turn two, say how many more to reach 10.',
  doubles_10:   'Hold up 3 fingers on each hand. Ask: what is double 3?',
  near_doubles: 'Ask: 4 + 5 is double 4 plus what? Count on fingers.',
  count_on:     'Start at 8 and count 3 more aloud: 9, 10, 11.',
  place_value:  'Use 12 pennies. Make a group of 10. Ask: how many tens and ones?',
  rounding:     'Ask: 49 + 27 — round 49 to 50 first, then adjust.',
  mul_tricks:   'Ask: 5 × 7 — what is half of 10 × 7?',
  arrays:       'Draw 3 rows of 4 dots. Ask: how many dots?',
  fractions:    'Cut an apple or toast in half, then quarters. Name each piece.'
};
const NEXT_IDEAS = {
  '3-5': [
    { title: 'Count 11–20', desc: 'Use two ten-frames: fill one, then some more. Say “10 and 4 is 14”.' },
    { title: 'One more / one less', desc: 'Ask: what is one more than 7? One less than 7? Use a number line.' },
    { title: 'Add & subtract within 5', desc: 'Use fingers or 5 small toys. “2 and 3 make 5. 5 take away 2 leaves 3.”' },
    { title: 'Patterns & shapes', desc: 'Make AB, AAB, ABC patterns with blocks. Hunt for circles, squares, triangles.' }
  ],
  '6-7': [
    { title: 'Bonds to 20', desc: 'Use the make-10 trick: 9 + 6 → 9 + 1 + 5 = 10 + 5 = 15.' },
    { title: 'Add & subtract within 20', desc: 'Count on, make 10, and bridge back. Practise 2–3 minutes a day.' },
    { title: 'Missing numbers', desc: 'Ask: 8 + ? = 15. Count up or use 15 − 8.' },
    { title: 'Equal groups: ×2, ×5, ×10', desc: 'Use arrays and skip counting. “3 groups of 5 = 15.”' }
  ],
  '8-10': [
    { title: 'Times tables 2–10', desc: 'Use tricks: ×4 double-double, ×9 = ×10 − ×1, ×6 = ×3 doubled.' },
    { title: 'Division facts', desc: 'Think multiplication: 24 ÷ 6 → “6 × ? = 24”. Share or group objects.' },
    { title: 'Fractions & decimals', desc: 'Compare fractions with bars, find fractions of amounts, link 0.5 = 1/2.' },
    { title: 'Area, perimeter, time & money', desc: 'Measure real rooms, read clocks, add coins and calculate change.' }
  ]
};

// ---------- Mastery ----------
function getSkill(progress, key) {
  if (!progress[key]) {
    progress[key] = {
      streak: 0, total: 0, correct: 0, review: 0, mastered: false,
      level: 0, l2Streak: 0, l3Streak: 0, lastSeen: 0
    };
  }
  const s = progress[key];
  if (s.level === undefined) s.level = s.mastered ? 1 : 0;
  if (s.l2Streak === undefined) s.l2Streak = 0;
  if (s.l3Streak === undefined) s.l3Streak = 0;
  if (s.lastSeen === undefined) s.lastSeen = 0;
  return s;
}

function skillLevel(s) {
  if (!s) return 0;
  let l = s.level || 0;
  if (s.mastered && l < 1) l = 1;
  return Math.max(0, Math.min(3, l));
}

const LEVEL_MEDAL = { 0: '', 1: '🥉', 2: '🥈', 3: '🥇' };
const LEVEL_NAME = { 0: 'Not mastered', 1: 'Bronze', 2: 'Silver', 3: 'Gold' };

function currentBand() {
  const pid = Profiles.activeId();
  return Profiles.get(pid)?.band || '3-5';
}

function isUnlocked(progress, key) {
  const keyBandIdx = BANDS.indexOf(SKILLS[key].band);
  const curBandIdx = BANDS.indexOf(currentBand());
  if (keyBandIdx < curBandIdx) return true;
  return SKILLS[key].prereq.every((p) => {
    const pBandIdx = BANDS.indexOf(SKILLS[p]?.band || '3-5');
    if (pBandIdx < curBandIdx) return true;
    return (progress[p]?.streak || 0) >= 3 || !!progress[p]?.mastered;
  });
}

function recordAnswer(progress, key, correct, level = 1) {
  const s = getSkill(progress, key);
  s.total++;
  s.lastSeen = Date.now();
  if (correct) s.correct++;
  else s.review = 2;

  if (level <= 1) {
    if (correct) {
      s.streak++;
      if (s.streak >= 3) {
        s.mastered = true;
        if ((s.level || 0) < 1) s.level = 1;
      }
    } else {
      s.streak = 0;
    }
    return progress;
  }

  if (level === 2) {
    if (correct) {
      s.l2Streak = (s.l2Streak || 0) + 1;
      if (s.l2Streak >= 3 && (s.level || 0) < 2) s.level = 2;
      s.mastered = true;
    } else {
      s.l2Streak = 0;
    }
    return progress;
  }

  if (correct) {
    s.l3Streak = (s.l3Streak || 0) + 1;
    if (s.l3Streak >= 3 && (s.level || 0) < 3) s.level = 3;
    s.mastered = true;
  } else {
    s.l3Streak = 0;
  }
  return progress;
}

function accuracyOf(s) {
  return s.total === 0 ? 0 : Math.round((s.correct / s.total) * 100);
}

// ---------- Voice & sound ----------
const Voice = {
  enabled: Store._get('ms_voice') !== '0',
  speak(text) {
    if (!this.enabled || !text) return;
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.92;
      u.pitch = 1.08;
      speechSynthesis.speak(u);
    } catch {}
  }
};

const Sound = {
  enabled: Store._get('ms_sound') !== '0',
  ctx: null,
  init() {
    if (this.ctx) return;
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  },
  beep(freq, dur = 0.14, type = 'sine') {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.14, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start();
      o.stop(this.ctx.currentTime + dur);
    } catch {}
  },
  correct() { this.beep(660, 0.12); setTimeout(() => this.beep(880, 0.18), 100); },
  wrong() { this.beep(220, 0.22, 'triangle'); }
};

function haptic(ms) {
  try { if ('vibrate' in navigator) navigator.vibrate(ms); } catch {}
}

// ---------- Options helper ----------
function numOptions(answer, min, max, count = 3) {
  const set = new Set([answer]);
  let guard = 0;
  while (set.size < count && guard++ < 200) {
    const n = rng(min, max);
    if (n !== answer) set.add(n);
  }
  return shuffle([...set]).map((n) => ({ label: String(n), value: n }));
}

// ---------- Question generators ----------
const Generators = {
  count_1_5(opts = {}) {
    const target = rng(1, 5);
    return {
      prompt: 'How many dots?',
      voice: 'How many dots?',
      visual: { type: 'dots', data: { count: target, interactive: !opts.fast } },
      options: numOptions(target, 1, 5),
      answer: target,
      hints: ['Tap each dot to count them.', `Count slowly: 1, 2, ... ${target}.`, `There are ${target} dots.`]
    };
  },
  count_6_10(opts = {}) {
    const target = rng(6, 10);
    return {
      prompt: 'How many dots?',
      voice: 'How many dots?',
      visual: { type: 'dots', data: { count: target, interactive: !opts.fast } },
      options: numOptions(target, 5, 10),
      answer: target,
      hints: ['Tap each dot to count them.', 'Count in two groups of five.', `There are ${target} dots.`]
    };
  },
  compare_5(opts = {}) {
    const left = rng(1, 5);
    let right = rng(1, 5);
    if (left === right && Math.random() < 0.6) right = rng(1, 5);
    const answer = left > right ? 'left' : left < right ? 'right' : 'same';
    return {
      prompt: 'Which side has more dots?',
      voice: 'Which side has more dots?',
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'compare', data: { left, right } },
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
        { label: 'Same', value: 'same' }
      ],
      answer,
      hints: ['Count each side.', 'Which side has more dots?', `The ${answer} side has more.`]
    };
  },
  bonds_5(opts = {}) {
    const a = rng(0, 5);
    const answer = 5 - a;
    return {
      prompt: `${a} + ? = 5`,
      voice: `${a} plus what makes 5?`,
      visual: { type: 'tenframe', data: { filled: a, total: 5 } },
      options: numOptions(answer, 0, 5),
      answer,
      hints: ['Count the empty spaces.', 'How many empty spaces?', `${a} + ${answer} = 5.`]
    };
  },
  bonds_10(opts = {}) {
    const a = rng(1, 9);
    const answer = 10 - a;
    return {
      prompt: `${a} + ? = 10`,
      voice: `${a} plus what makes 10?`,
      visual: { type: 'tenframe', data: { filled: a, total: 10 } },
      options: numOptions(answer, 0, 10),
      answer,
      hints: ['Count the empty spaces.', 'How many empty spaces?', `${a} + ${answer} = 10.`]
    };
  },
  make_10(opts = {}) {
    const a = rng(6, 9);
    const b = rng(5, 9);
    const need = 10 - a;
    const rest = b - need;
    const answer = a + b;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `${a} plus ${b}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'make10', data: { a, b } },
      options: numOptions(answer, 10, 20, 4),
      answer,
      hints: [
        `Split ${b} into ${need} + ${rest}.`,
        `${a} + ${need} = 10.`,
        `10 + ${rest} = ${answer}.`
      ]
    };
  },
  doubles_10(opts = {}) {
    const a = rng(1, 5);
    const answer = a + a;
    return {
      prompt: `${a} + ${a} = ?`,
      voice: `${a} plus ${a}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'compare', data: { left: a, right: a } },
      options: numOptions(answer, 2, 10),
      answer,
      hints: ['Double means two equal groups.', `Count ${a} and ${a} together.`, `${a} + ${a} = ${answer}.`]
    };
  },
  near_doubles(opts = {}) {
    const a = rng(2, 5);
    const b = a + 1;
    const answer = a + b;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `${a} plus ${b}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'compare', data: { left: a, right: b } },
      options: numOptions(answer, 3, 12),
      answer,
      hints: [`Double ${a}: ${a} + ${a} = ${a + a}.`, `Then add 1 more.`, `${a + a} + 1 = ${answer}.`]
    };
  },
  count_on(opts = {}) {
    const a = rng(5, 9);
    const b = rng(2, 4);
    const answer = a + b;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `Start at ${a}, count on ${b}.`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'numberline', data: { min: 0, max: 15, start: a, steps: b } },
      options: numOptions(answer, a + 1, a + 5),
      answer,
      hints: [`Start at ${a}.`, `Count on ${b}: ${a + 1}, ${a + 2}...`, `${a} + ${b} = ${answer}.`]
    };
  },
  place_value(opts = {}) {
    const tens = rng(2, 9);
    const ones = rng(1, 9);
    const n = tens * 10 + ones;
    if (Math.random() < 0.5) {
      return {
        prompt: `${n} has how many tens?`,
        voice: `How many tens in ${n}?`,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'baseten', data: { tens, ones } },
        options: numOptions(tens, 1, 10),
        answer: tens,
        hints: ['Tens are the long rods.', 'Count the rods.', `${n} has ${tens} tens.`]
      };
    }
    return {
      prompt: `${tens * 10} + ${ones} = ?`,
      voice: `${tens * 10} plus ${ones}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'baseten', data: { tens, ones } },
      options: numOptions(n, 10, 99),
      answer: n,
      hints: ['Count tens first.', `Tens: ${tens * 10}, ones: ${ones}.`, `${tens * 10} + ${ones} = ${n}.`]
    };
  },
  rounding(opts = {}) {
    const a = rng(38, 49);
    const b = rng(21, 29);
    const answer = a + b;
    const aRound = Math.ceil(a / 10) * 10;
    const diff = aRound - a;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `${a} plus ${b}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'numberline', data: { min: 30, max: 90, start: a, steps: b } },
      options: numOptions(answer, 55, 85, 4),
      answer,
      hints: [
        `Round ${a} up to ${aRound}.`,
        `${aRound} + ${b} = ${aRound + b}.`,
        `Subtract ${diff}: ${aRound + b} − ${diff} = ${answer}.`
      ]
    };
  },
  mul_tricks(opts = {}) {
    const useFive = Math.random() < 0.5;
    const n = rng(2, 9);
    if (useFive) {
      const answer = 5 * n;
      return {
        prompt: `5 × ${n} = ?`,
        voice: `Five times ${n}`,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'array', data: { rows: 5, cols: n } },
        options: numOptions(answer, 5, 45, 4),
        answer,
        hints: [
          `5 × ${n} is half of 10 × ${n}.`,
          `10 × ${n} = ${10 * n}.`,
          `Half of ${10 * n} = ${answer}.`
        ]
      };
    }
    const answer = 9 * n;
    return {
      prompt: `9 × ${n} = ?`,
      voice: `Nine times ${n}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'array', data: { rows: 9, cols: n } },
      options: numOptions(answer, 9, 81, 4),
      answer,
      hints: [
        `9 × ${n} is 10 × ${n} minus ${n}.`,
        `10 × ${n} = ${10 * n}.`,
        `${10 * n} − ${n} = ${answer}.`
      ]
    };
// ---------- Options helper ----------
function numOptions(answer, min, max, count = 3, opts = {}) {
  const set = new Set([answer]);
  if (opts.distractor) {
    const near = shuffle([answer - 1, answer + 1, answer - 2, answer + 2])
      .filter((n) => n !== answer && n >= min && n <= max);
    if (near.length) set.add(near[0]);
  }
  let guard = 0;
  while (set.size < count && guard++ < 300) {
    const n = rng(min, max);
    if (n !== answer && n >= min && n <= max) set.add(n);
  }
  let extra = min;
  while (set.size < count && extra <= max) {
    set.add(extra);
    extra++;
  }
  return shuffle([...set]).map((n) => ({ label: String(n), value: n }));
}

// ---------- Question generators ----------
const Generators = {
  count_1_5(opts = {}) {
    if (opts.fast) {
      const n = rng(1, 4);
      const answer = n + 1;
      return {
        prompt: opts.wordProblem
          ? `Sam counts ${n} cars, then sees one more. How many cars?`
          : `What number comes right after ${n}?`,
        voice: `What number comes right after ${n}?`,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, 2, 5, 3, opts),
        answer,
        hints: [`Start at ${n}.`, `Count one more: ${n + 1}.`, `The answer is ${answer}.`]
      };
    }
    const target = rng(1, 5);
    return {
      prompt: 'How many dots?',
      voice: 'How many dots?',
      visual: { type: 'dots', data: { count: target, interactive: true } },
      options: numOptions(target, 1, 5, 3, opts),
      answer: target,
      hints: ['Tap each dot to count them.', `Count slowly: 1, 2, ... ${target}.`, `There are ${target} dots.`]
    };
  },
  count_6_10(opts = {}) {
    if (opts.fast) {
      const n = rng(5, 9);
      const answer = n + 1;
      return {
        prompt: opts.wordProblem
          ? `There are ${n} ducks, then one more arrives. How many ducks?`
          : `What number comes right after ${n}?`,
        voice: `What number comes right after ${n}?`,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, 6, 10, 3, opts),
        answer,
        hints: [`Start at ${n}.`, `Count one more: ${n + 1}.`, `The answer is ${answer}.`]
      };
    }
    const target = rng(6, 10);
    return {
      prompt: 'How many dots?',
      voice: 'How many dots?',
      visual: { type: 'dots', data: { count: target, interactive: true } },
      options: numOptions(target, 5, 10, 3, opts),
      answer: target,
      hints: ['Tap each dot to count them.', 'Count in two groups of five.', `There are ${target} dots.`]
    };
  },
  compare_5(opts = {}) {
    if (opts.fast) {
      let left = rng(1, 5);
      let right = rng(1, 5);
      while (left === right) right = rng(1, 5);
      const answer = Math.max(left, right);
      return {
        prompt: opts.wordProblem
          ? `Lee has ${left} balls and Kim has ${right} balls. Which number is greater?`
          : `Which number is greater: ${left} or ${right}?`,
        voice: `Which is greater: ${left} or ${right}?`,
        visual: { type: 'none', data: {} },
        options: shuffle([left, right]).map((n) => ({ label: String(n), value: n })),
        answer,
        hints: [`Compare ${left} and ${right}.`, `The bigger number is ${answer}.`, `Answer: ${answer}.`]
      };
    }
    const left = rng(1, 5);
    let right = rng(1, 5);
    if (left === right && Math.random() < 0.6) right = rng(1, 5);
    const answer = left > right ? 'left' : left < right ? 'right' : 'same';
    return {
      prompt: 'Which side has more dots?',
      voice: 'Which side has more dots?',
      visual: { type: 'compare', data: { left, right } },
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
        { label: 'Same', value: 'same' }
      ],
      answer,
      hints: ['Count each side.', 'Which side has more dots?', `The ${answer} side has more.`]
    };
  },
  bonds_5(opts = {}) {
    const a = rng(0, 5);
    const answer = 5 - a;
    const prompt = opts.wordProblem
      ? `You have ${a} balloons. How many more to make 5?`
      : `${a} + ? = 5`;
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'tenframe', data: { filled: a, total: 5 } },
      options: numOptions(answer, 0, 5, 3, opts),
      answer,
      hints: ['Count the empty spaces.', 'How many empty spaces?', `${a} + ${answer} = 5.`]
    };
  },
  bonds_10(opts = {}) {
    const a = rng(1, 9);
    const answer = 10 - a;
    const prompt = opts.wordProblem
      ? `You have ${a} balloons. How many more to make 10?`
      : `${a} + ? = 10`;
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'tenframe', data: { filled: a, total: 10 } },
      options: numOptions(answer, 0, 10, 3, opts),
      answer,
      hints: ['Count the empty spaces.', 'How many empty spaces?', `${a} + ${answer} = 10.`]
    };
  },
  make_10(opts = {}) {
    const a = rng(6, 9);
    const b = rng(5, 9);
    const need = 10 - a;
    const rest = b - need;
    const answer = a + b;
    const prompt = opts.wordProblem
      ? `Mia has ${a} stickers and gets ${b} more. How many stickers now?`
      : `${a} + ${b} = ?`;
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'make10', data: { a, b } },
      options: numOptions(answer, 10, 20, 4, opts),
      answer,
      hints: [
        `Split ${b} into ${need} + ${rest}.`,
        `${a} + ${need} = 10.`,
        `10 + ${rest} = ${answer}.`
      ]
    };
  },
  doubles_10(opts = {}) {
    const a = rng(1, 5);
    const answer = a + a;
    const prompt = opts.wordProblem
      ? `Two bags each have ${a} apples. How many apples?`
      : `${a} + ${a} = ?`;
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'compare', data: { left: a, right: a } },
      options: numOptions(answer, 2, 10, 3, opts),
      answer,
      hints: ['Double means two equal groups.', `Count ${a} and ${a} together.`, `${a} + ${a} = ${answer}.`]
    };
  },
  near_doubles(opts = {}) {
    const a = rng(2, 5);
    const b = a + 1;
    const answer = a + b;
    const prompt = opts.wordProblem
      ? `${a} red cups and ${b} blue cups. How many cups?`
      : `${a} + ${b} = ?`;
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'compare', data: { left: a, right: b } },
      options: numOptions(answer, 3, 12, 3, opts),
      answer,
      hints: [`Double ${a}: ${a} + ${a} = ${a + a}.`, `Then add 1 more.`, `${a + a} + 1 = ${answer}.`]
    };
  },
  count_on(opts = {}) {
    const a = rng(5, 9);
    const b = rng(2, 4);
    const answer = a + b;
    const prompt = opts.wordProblem
      ? `There are ${a} birds. ${b} more join. How many birds?`
      : `${a} + ${b} = ?`;
    return {
      prompt,
      voice: opts.wordProblem ? prompt : `Start at ${a}, count on ${b}.`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'numberline', data: { min: 0, max: 15, start: a, steps: b } },
      options: numOptions(answer, a + 1, a + 5, 3, opts),
      answer,
      hints: [`Start at ${a}.`, `Count on ${b}: ${a + 1}, ${a + 2}...`, `${a} + ${b} = ${answer}.`]
    };
  },
  place_value(opts = {}) {
    const tens = rng(2, 9);
    const ones = rng(1, 9);
    const n = tens * 10 + ones;
    if (Math.random() < 0.5) {
      const prompt = opts.wordProblem
        ? `There are ${n} cubes. How many groups of ten?`
        : `${n} has how many tens?`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'baseten', data: { tens, ones } },
        options: numOptions(tens, 1, 10, 3, opts),
        answer: tens,
        hints: ['Tens are the long rods.', 'Count the rods.', `${n} has ${tens} tens.`]
      };
    }
    const prompt = opts.wordProblem
      ? `There are ${tens} groups of ten and ${ones} ones. How many in all?`
      : `${tens * 10} + ${ones} = ?`;
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'baseten', data: { tens, ones } },
      options: numOptions(n, 10, 99, 3, opts),
      answer: n,
      hints: ['Count tens first.', `Tens: ${tens * 10}, ones: ${ones}.`, `${tens * 10} + ${ones} = ${n}.`]
    };
  },
  rounding(opts = {}) {
    const a = rng(38, 49);
    const b = rng(21, 29);
    const answer = a + b;
    const aRound = Math.ceil(a / 10) * 10;
    const diff = aRound - a;
    const prompt = opts.wordProblem
      ? `A shop sells ${a} apples and ${b} oranges. How many fruit?`
      : `${a} + ${b} = ?`;
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'numberline', data: { min: 30, max: 90, start: a, steps: b } },
      options: numOptions(answer, 55, 85, 4, opts),
      answer,
      hints: [
        `Round ${a} up to ${aRound}.`,
        `${aRound} + ${b} = ${aRound + b}.`,
        `Subtract ${diff}: ${aRound + b} − ${diff} = ${answer}.`
      ]
    };
  },
  mul_tricks(opts = {}) {
    const useFive = Math.random() < 0.5;
    const n = rng(2, 9);
    if (useFive) {
      const answer = 5 * n;
      const prompt = opts.wordProblem
        ? `${n} bags with 5 pencils each. How many pencils?`
        : `5 × ${n} = ?`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'array', data: { rows: 5, cols: n } },
        options: numOptions(answer, 5, 45, 4, opts),
        answer,
        hints: [
          `5 × ${n} is half of 10 × ${n}.`,
          `10 × ${n} = ${10 * n}.`,
          `Half of ${10 * n} = ${answer}.`
        ]
      };
    }
    const answer = 9 * n;
    const prompt = opts.wordProblem
      ? `${n} boxes with 9 pencils each. How many pencils?`
      : `9 × ${n} = ?`;
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'array', data: { rows: 9, cols: n } },
      options: numOptions(answer, 9, 81, 4, opts),
      answer,
      hints: [
        `9 × ${n} is 10 × ${n} minus ${n}.`,
        `10 × ${n} = ${10 * n}.`,
        `${10 * n} − ${n} = ${answer}.`
      ]
    };
  },
  arrays(opts = {}) {
    const rows = rng(2, 5);
    const cols = rng(2, 6);
    const answer = rows * cols;
    const prompt = opts.wordProblem
      ? `${rows} rows of ${cols} seats. How many seats?`
      : `${rows} rows of ${cols} = ?`;
    return {
      prompt,
      voice: opts.wordProblem ? prompt : `${rows} rows of ${cols} — how many in all?`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'array', data: { rows, cols } },
      options: numOptions(answer, 2, rows * cols + 6, 4, opts),
      answer,
      hints: [
        `Count each row: ${cols} per row.`,
        `${rows} rows of ${cols}.`,
        `${rows} × ${cols} = ${answer}.`
      ]
    };
  },
  fractions(opts = {}) {
    const denom = pick([4, 5, 6, 8]);
    if (opts.fast) {
      let a = rng(1, denom - 1);
      let b = rng(1, denom - 1);
      while (a === b) b = rng(1, denom - 1);
      const answer = Math.max(a, b);
      const nums = new Set([a, b]);
      let guard = 0;
      while (nums.size < 3 && guard++ < 100) nums.add(rng(1, denom - 1));
      const options = shuffle([...nums]).map((n) => ({ label: `${n}/${denom}`, value: n }));
      const prompt = opts.wordProblem
        ? `A cake is cut into ${denom} equal slices. Which share is bigger: ${a}/${denom} or ${b}/${denom}?`
        : `Which fraction is bigger: ${a}/${denom} or ${b}/${denom}?`;
      return {
        prompt,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options,
        answer,
        hints: [
          `Both fractions have ${denom} equal parts.`,
          `Compare the top numbers: ${a} and ${b}.`,
          `${answer}/${denom} is bigger.`
        ]
      };
    }
    const numer = rng(1, denom - 1);
    const others = shuffle(
      Array.from({ length: denom - 1 }, (_, i) => i + 1).filter((n) => n !== numer)
    ).slice(0, 2);
    const optsArr = shuffle([numer, ...others]);
    const prompt = opts.wordProblem
      ? `A pizza has ${denom} equal slices. ${numer} are eaten. What fraction is eaten?`
      : 'What fraction is shaded?';
    return {
      prompt,
      voice: prompt,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'fraction', data: { numerator: numer, denominator: denom } },
      options: optsArr.map((n) => ({ label: `${n}/${denom}`, value: n })),
      answer: numer,
      hints: [
        `There are ${denom} equal parts.`,
        `Count the shaded parts: ${numer}.`,
        `That's ${numer}/${denom}.`
      ]
    };
  }
};

function generateQuestion(skillKey, opts = {}) {
  const g = Generators[skillKey];
  if (!g) return null;
  const q = g(opts);
  q.skillKey = skillKey;
  q.level = opts.level || 1;
  return q;
}

// ---------- Trick library ----------
const TRICKS = [
  {
    id: 'make_10',
    title: 'Make 10 trick',
    band: '6-7',
    subtitle: '8 + 5 → 8 + 2 + 3 = 13',
    steps: [
      { text: 'Start with 8 + 5.', visual: { type: 'tenframe', data: { filled: 8, total: 10 } } },
      { text: 'Split 5 into 2 + 3 so 8 can reach 10.', visual: { type: 'make10', data: { a: 8, b: 5 } } },
      { text: 'Now 10 + 3 = 13. Easy!', visual: { type: 'tenframe', data: { filled: 10, total: 10 } } }
    ],
    practiceSkill: 'make_10'
  },
  {
    id: 'doubles',
    title: 'Doubles & near doubles',
    band: '6-7',
    subtitle: '6 + 7 = 6 + 6 + 1 = 13',
    steps: [
      { text: '6 + 7 is close to 6 + 6.', visual: { type: 'compare', data: { left: 6, right: 6 } } },
      { text: '6 + 6 = 12 (a double you know).', visual: { type: 'compare', data: { left: 6, right: 6 } } },
      { text: 'Add 1 more: 12 + 1 = 13.', visual: { type: 'compare', data: { left: 6, right: 7 } } }
    ],
    practiceSkill: 'near_doubles'
  },
  {
    id: 'x5',
    title: '×5 is half of ×10',
    band: '8-10',
    subtitle: '5 × 6 = half of 60 = 30',
    steps: [
      { text: 'To multiply by 5, first multiply by 10.', visual: { type: 'array', data: { rows: 5, cols: 6 } } },
      { text: '10 × 6 = 60.', visual: { type: 'array', data: { rows: 10, cols: 6 } } },
      { text: 'Half of 60 = 30. So 5 × 6 = 30.', visual: { type: 'array', data: { rows: 5, cols: 6 } } }
    ],
    practiceSkill: 'mul_tricks'
  },
  {
    id: 'x9',
    title: '×9 is ×10 minus one group',
    band: '8-10',
    subtitle: '9 × 4 = 40 − 4 = 36',
    steps: [
      { text: 'To multiply by 9, first multiply by 10.', visual: { type: 'array', data: { rows: 9, cols: 4 } } },
      { text: '10 × 4 = 40.', visual: { type: 'array', data: { rows: 10, cols: 4 } } },
      { text: 'Subtract one group of 4: 40 − 4 = 36.', visual: { type: 'array', data: { rows: 9, cols: 4 } } }
    ],
    practiceSkill: 'mul_tricks'
  },
  {
    id: 'rounding',
    title: 'Round & adjust',
    band: '8-10',
    subtitle: '49 + 27 → 50 + 27 − 1 = 76',
    steps: [
      { text: 'Round 49 up to 50 (add 1).', visual: { type: 'numberline', data: { min: 40, max: 80, start: 49, steps: 27 } } },
      { text: '50 + 27 = 77 (easy!).', visual: { type: 'numberline', data: { min: 40, max: 80, start: 50, steps: 27 } } },
      { text: 'Take back the 1: 77 − 1 = 76.', visual: { type: 'numberline', data: { min: 40, max: 80, start: 49, steps: 27 } } }
    ],
    practiceSkill: 'rounding'
  }
];

// ---------- State ----------
const S = {
  screen: 'home',
  profileId: null,
  session: null,
  trickId: null,
  installPrompt: null,
  gateCallback: null,
  mmSkill: null,
  addProfileMode: false
};


// ---------- Toast ----------
function toast(msg, ms = 2200) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, ms);
}

// ---------- Navigation ----------
function nav(screen) {
  if (S.screen === 'minutePlay' && screen !== 'minutePlay') {
    stopMinuteTimer();
  }
  S.screen = screen;
  render();
  window.scrollTo(0, 0);
}

// ---------- Render root ----------
function render() {
  const app = $('#app');
  if (!app) return;
  if (!Profiles.activeId() && S.screen !== 'welcome') {
    S.screen = 'welcome';
  }
  switch (S.screen) {
    case 'welcome': return renderWelcome();
    case 'home': return renderHome();
    case 'skills': return renderSkillMap();
    case 'play': return renderPlay();
    case 'tricks': return renderTricks();
    case 'trickDetail': return renderTrickDetail();
    case 'dashboard': return renderDashboard();
    case 'settings': return renderSettings();
    case 'minuteSetup': return renderMinuteSetup();
    case 'minutePlay': return renderMinutePlay();
    case 'minuteEnd': return renderMinuteEnd();
    case 'nextSteps': return renderNextSteps();
    case 'certificate': return renderCertificate();
    default: return renderHome();
  }
}

// ---------- Welcome / profile creation ----------
function renderWelcome() {
  const app = $('#app');
  const existing = Profiles.list();
  const isAdding = S.addProfileMode;

  if (existing.length > 0 && !isAdding) {
    if (!Profiles.activeId()) Profiles.setActive(existing[0].id);
    S.screen = 'home';
    return render();
  }

  app.innerHTML = `
    <header class="header">
      ${isAdding ? `<button class="back" data-cancel-add>←</button>` : `<span class="header-slot"></span>`}
      <h1>${isAdding ? 'Add another child' : 'Welcome to MathSprout'}</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <p class="subtitle">Maths tricks for ages 3–10. No ads, no tracking, works offline.</p>
      <div class="form-field">
        <label>Child's name</label>
        <input id="p-name" placeholder="e.g. Asha" maxlength="20" autocomplete="off">
      </div>
      <div class="form-field">
        <label>Age band</label>
        <div class="band-pills" id="band-pills">
          ${BANDS.map((b) => `<button class="band-pill" data-band="${b}">${BAND_LABEL[b]}</button>`).join('')}
        </div>
      </div>
      <button class="primary" id="create-profile">${isAdding ? 'Add child' : 'Start'}</button>
      ${isAdding ? `<button class="ghost" id="cancel-add">Cancel</button>` : ''}
    </main>
  `;

  let selectedBand = '3-5';
  $$('.band-pill').forEach((b) => {
    b.addEventListener('click', () => {
      $$('.band-pill').forEach((x) => x.classList.remove('selected'));
      b.classList.add('selected');
      selectedBand = b.dataset.band;
    });
  });
  $$('.band-pill')[0].classList.add('selected');

  const cancelAdd = () => {
    S.addProfileMode = false;
    nav(isAdding ? 'settings' : 'home');
  };

  $$('[data-cancel-add]').forEach((b) => b.addEventListener('click', cancelAdd));
  $('#cancel-add')?.addEventListener('click', cancelAdd);

  $('#create-profile').addEventListener('click', () => {
    const name = $('#p-name').value.trim() || 'Kid';
    const id = Profiles.create(name, selectedBand);
    S.profileId = id;
    S.addProfileMode = false;
    S.screen = 'home';
    render();
  });
}
// ---------- Home ----------

function renderHome() {
  const app = $('#app');
  const profile = Profiles.get(Profiles.activeId());
  if (!profile) { S.screen = 'welcome'; return render(); }
  S.profileId = profile.id;

  const progress = Profiles.progress(S.profileId);
  const band = profile.band || '3-5';
  const bandSkills = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
  const allBandMastered = bandSkills.length > 0 && bandSkills.every((k) => skillLevel(getSkill(progress, k)) >= 1);

  app.innerHTML = `
    <header class="header"><h1>MathSprout</h1><span class="header-slot"></span></header>
    <main class="container">
      ${S.installPrompt ? `
        <div class="install-banner">
          <div><h4>Install MathSprout</h4><p>Add to home screen for offline use.</p></div>
          <button class="btn" id="install-now">Install</button>
        </div>` : ''}
      <div class="profile-bar">
        <div class="avatar">${esc(profile.name[0]?.toUpperCase() || 'K')}</div>
        <div>
          <div class="profile-name">${esc(profile.name)}</div>
          <div class="profile-band">${BAND_LABEL[profile.band] || 'Ages 3–5'}</div>
        </div>
        <button class="back" style="margin-left:auto;background:var(--accent-xl);color:var(--accent-d)" data-nav="settings">⚙</button>
      </div>
      ${allBandMastered ? `
        <button class="next-banner" data-nav="nextSteps">
          🏆 All ${BAND_LABEL[band]} skills mastered — open Next steps
        </button>` : ''}
      <div class="menu">
        <button class="menu-card" data-nav="skills">
          <span class="menu-icon">🎯</span>
          <div><div class="menu-title">Practice skills</div><div class="menu-desc">Adaptive, mastery-based</div></div>
        </button>
        <button class="menu-card" data-nav="nextSteps">
          <span class="menu-icon">🏆</span>
          <div><div class="menu-title">Next steps</div><div class="menu-desc">Challenge, badges & certificate</div></div>
        </button>
        <button class="menu-card" data-nav="minuteSetup">
          <span class="menu-icon">⏱</span>
          <div><div class="menu-title">Minute math</div><div class="menu-desc">${MM.duration()}-second fluency drill</div></div>
        </button>
        <button class="menu-card" data-nav="tricks">
          <span class="menu-icon">💡</span>
          <div><div class="menu-title">Trick library</div><div class="menu-desc">See why tricks work</div></div>
        </button>
        <button class="menu-card" data-parent-gate="dashboard">
          <span class="menu-icon">📊</span>
          <div><div class="menu-title">Parent dashboard</div><div class="menu-desc">Progress & activities</div></div>
        </button>
        <button class="menu-card" data-nav="settings">
          <span class="menu-icon">⚙</span>
          <div><div class="menu-title">Settings</div><div class="menu-desc">Theme, profiles, voice, backup</div></div>
        </button>
      </div>
    </main>
  `;

  const installBtn = $('#install-now');
  if (installBtn) installBtn.addEventListener('click', doInstall);
}
// ---------- Skill map ----------
function renderSkillMap() {
  const app = $('#app');
  const progress = Profiles.progress(S.profileId);
  const band = Profiles.get(S.profileId)?.band || '3-5';
  const bandSkills = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
  const allBandMastered = bandSkills.length > 0 && bandSkills.every((k) => skillLevel(getSkill(progress, k)) >= 1);
  const now = Date.now();

  let html = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Skills</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      ${allBandMastered ? `
        <button class="next-banner" data-nav="nextSteps">
          🏆 All ${BAND_LABEL[band]} skills mastered — open Next steps
        </button>` : ''}`;

  BANDS.forEach((b) => {
    const keys = Object.keys(SKILLS).filter((k) => SKILLS[k].band === b);
    html += `<h2 class="section-title">${BAND_LABEL[b]}</h2><div class="skill-grid">`;
    keys.forEach((key) => {
      const def = SKILLS[key];
      const state = getSkill(progress, key);
      const unlocked = isUnlocked(progress, key);
      const lvl = skillLevel(state);
      const mastered = lvl >= 1;
      const cls = !unlocked ? 'locked' : mastered ? 'mastered' : '';
      const badge = !unlocked ? '🔒' : mastered ? LEVEL_MEDAL[lvl] : '›';
      const due = mastered && state.lastSeen && (now - state.lastSeen) > 7 * 86400000;
      let meta;
      if (!unlocked) meta = 'Locked — finish earlier skills';
      else if (lvl >= 3) meta = `Gold · ${accuracyOf(state)}%`;
      else if (lvl === 2) meta = `Silver · ${accuracyOf(state)}% · tap for Gold`;
      else if (lvl === 1) meta = `Bronze · ${accuracyOf(state)}% · tap for Silver`;
      else if (state.total > 0) meta = `${state.correct}/${state.total} correct`;
      else meta = 'Tap to practise';
      if (due) meta += ' · review due';

      html += `
        <button class="skill-card ${cls}" ${unlocked ? `data-skill="${key}"` : 'disabled'}>
          <span class="skill-icon">${def.icon}</span>
          <div>
            <div class="skill-label">${def.label}</div>
            <div class="skill-meta">${meta}</div>
          </div>
          <span class="skill-badge">${badge}</span>
        </button>`;
    });
    html += `</div>`;
  });

  html += `<button class="secondary" data-nav="nextSteps" style="margin-top:16px">Next steps & medals</button></main>`;
  app.innerHTML = html;
}

// ---------- Session start ----------
function startSession(skillKey, opts = {}) {
  const progress = Profiles.progress(S.profileId);
  const band = Profiles.get(S.profileId)?.band || '3-5';
  const length = band === '3-5' ? 5 : band === '6-7' ? 6 : 8;
  const level = opts.level || 1;
  const beforeLevel = skillLevel(getSkill(progress, skillKey));
  const questions = [];

  for (let i = 0; i < length; i++) {
    const q = generateQuestion(skillKey, {
      fast: level >= 2 || !!opts.fast,
      level,
      distractor: level >= 3 || !!opts.distractor,
      wordProblem: level >= 3 || !!opts.wordProblem
    });
    if (q) questions.push(q);
  }

  if (level <= 1) {
    Object.keys(progress).forEach((k) => {
      const s = progress[k];
      if (s.review > 0 && k !== skillKey && SKILLS[k]) {
        const q = generateQuestion(k, { fast: false, level: 1 });
        if (q) questions.splice(rng(0, questions.length), 0, q);
        s.review = Math.max(0, s.review - 1);
      }
    });
  }

  Profiles.saveProgress(S.profileId, progress);
  S.session = {
    skillKey,
    level,
    challenge: false,
    questions: questions.slice(0, level >= 2 ? length : length + 2),
    index: 0,
    answers: [],
    hintLevel: 0,
    answered: false,
    picked: null,
    wasMasteredBefore: beforeLevel >= 1,
    beforeLevel
  };
  nav('play');
}

// ---------- Play screen ----------
function renderPlay() {
  const app = $('#app');
  const sess = S.session;
  if (!sess) return nav('skills');
  if (sess.index >= sess.questions.length) return renderSessionEnd();

  const q = sess.questions[sess.index];
  const total = sess.questions.length;
  const isChallenge = !!sess.challenge;
  const title = isChallenge ? 'Challenge' : SKILLS[sess.skillKey].label;
  const backScreen = isChallenge ? 'nextSteps' : (sess.level >= 2 ? 'nextSteps' : 'skills');

  const dots = Array.from({ length: total }, (_, i) =>
    `<div class="progress-dot ${i < sess.index ? 'done' : i === sess.index ? 'current' : ''}"></div>`
  ).join('');

  const optionsHtml = q.options.map((opt) => {
    let cls = '';
    let icon = '';
    if (sess.answered) {
      if (opt.value === q.answer) { cls = 'correct'; icon = '<span class="icon">✓</span>'; }
      else if (opt.value === sess.picked) { cls = 'wrong'; icon = '<span class="icon">↻</span>'; }
    }
    return `<button class="opt-btn ${cls}" data-option="${opt.value}" ${sess.answered ? 'disabled' : ''}>${icon}${opt.label}</button>`;
  }).join('');

  const hints = q.hints.slice(0, sess.hintLevel).map((h) => `<div class="hint-step">${h}</div>`).join('');
  const visualHtml = q.visual && q.visual.type !== 'none'
    ? `<div class="visual-wrap">${renderVisual(q.visual)}</div>`
    : '';
  const correctMsg = isChallenge ? 'Correct!' : `Yes! ${typeof q.answer === 'number' || typeof q.answer === 'string' ? q.answer : ''}`;
  const msg = sess.answered
    ? (sess.picked === q.answer
        ? `<div class="msg ok">${correctMsg}</div>`
        : `<div class="msg try">${diagnose(q, sess.picked)}</div>`)
    : '';

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="${backScreen}">←</button>
      <h1>${title}</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <div class="progress-bar">${dots}</div>
      <div class="question">${q.prompt}</div>
      <button class="voice-btn" id="say-again">🔊 Read aloud</button>
      ${visualHtml}
      <div class="options">${optionsHtml}</div>
      ${msg}
      ${hints ? `<div class="hint-box">${hints}</div>` : ''}
      ${sess.answered && sess.hintLevel < q.hints.length && sess.picked !== q.answer
        ? `<button class="secondary" id="hint-btn">💡 Show me why</button>` : ''}
      ${sess.answered
        ? `<button class="primary" id="next-btn">${sess.index + 1 >= sess.questions.length ? 'Finish' : 'Next'}</button>`
        : ''}
    </main>
  `;

  attachInteractive(q.visual);
  $('#say-again')?.addEventListener('click', () => Voice.speak(q.voice || q.prompt));
  $('#hint-btn')?.addEventListener('click', () => {
    sess.hintLevel = Math.min(sess.hintLevel + 1, q.hints.length);
    render();
  });
  $('#next-btn')?.addEventListener('click', () => {
    sess.index++;
    sess.answered = false;
    sess.picked = null;
    sess.hintLevel = 0;
    render();
  });
}

function diagnose(q, picked) {
  if (typeof picked === 'number' && typeof q.answer === 'number') {
    const diff = Math.abs(picked - q.answer);
    if (diff === 1) return 'So close — off by one!';
    if (diff === 2) return 'Very close! Try a hint.';
  }
  return 'Not yet. Tap "Show me why" for a hint.';
}

// ---------- Session end ----------

function renderSessionEnd() {
  const app = $('#app');
  const sess = S.session;
  const correct = sess.answers.filter((a) => a.correct).length;
  const total = sess.answers.length;
  const progress = Profiles.progress(S.profileId);

  let streak = 0, bestStreak = 0;
  sess.answers.forEach((a) => {
    if (a.correct) { streak++; bestStreak = Math.max(bestStreak, streak); }
    else streak = 0;
  });

  if (sess.challenge) {
    const upgrades = [];
    Object.keys(sess.beforeLevels || {}).forEach((k) => {
      const after = skillLevel(getSkill(progress, k));
      if (after > (sess.beforeLevels[k] || 0)) {
        upgrades.push(`${SKILLS[k].label}: ${LEVEL_MEDAL[after]} ${LEVEL_NAME[after]}`);
      }
    });
    const emoji = correct >= 7 ? '🏆' : correct >= 5 ? '🌟' : '✨';
    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="nextSteps">←</button>
        <h1>Challenge complete</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div style="text-align:center;font-size:72px;margin:16px 0">${emoji}</div>
        <div class="question">${correct} / ${total} correct</div>
        <p class="subtitle">Best streak: ${bestStreak}${total ? ' · ' + Math.round((correct / total) * 100) + '% accuracy' : ''}</p>
        ${upgrades.length
          ? `<div class="msg ok">New medal${upgrades.length > 1 ? 's' : ''}: ${upgrades.join(', ')}</div>`
          : `<div class="msg ok">Great challenge! Keep going to earn Silver & Gold.</div>`}
        <button class="primary" id="challenge-again">Challenge again</button>
        <button class="secondary" data-nav="nextSteps">Next steps</button>
        <button class="ghost" data-nav="home">Home</button>
      </main>
    `;
    $('#challenge-again')?.addEventListener('click', () => startChallenge());
    return;
  }

  const afterLevel = skillLevel(getSkill(progress, sess.skillKey));
  const before = sess.beforeLevel || 0;
  const leveledUp = afterLevel > before;
  const justMastered = afterLevel >= 1 && before < 1;
  const nextLvl = Math.min(3, afterLevel + 1);
  const nextLabel = afterLevel >= 1 ? `${LEVEL_MEDAL[nextLvl] || ''} ${LEVEL_NAME[nextLvl]}`.trim() : '';

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="${sess.level >= 2 ? 'nextSteps' : 'skills'}">←</button>
      <h1>Session done</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <div style="text-align:center;font-size:72px;margin:20px 0">${justMastered || leveledUp ? '🏅' : '✨'}</div>
      <div class="question">${correct} / ${total} correct</div>
      ${leveledUp
        ? `<div class="msg ok">You earned ${LEVEL_MEDAL[afterLevel]} ${LEVEL_NAME[afterLevel]} in ${SKILLS[sess.skillKey].label}!</div>`
        : (sess.level >= 2
            ? `<div class="msg ok">Keep going for ${nextLabel} — 3 correct in a row!</div>`
            : `<div class="msg ok">Nice practice!</div>`)}
      ${sess.level >= 2 ? `<p class="subtitle">Best streak: ${bestStreak}</p>` : ''}
      <button class="primary" data-nav="${sess.level >= 2 ? 'nextSteps' : 'skills'}">${sess.level >= 2 ? 'Next steps' : 'Back to skills'}</button>
      <button class="secondary" id="play-again">Play again</button>
      ${sess.level < 2 ? `<button class="ghost" data-nav="home">Home</button>` : ''}
    </main>
  `;

  $('#play-again')?.addEventListener('click', () => {
    const after = skillLevel(getSkill(Profiles.progress(S.profileId), sess.skillKey));
    if (sess.level >= 2) {
      startSession(sess.skillKey, { level: Math.min(3, Math.max(2, after + 1)) });
    } else if (after >= 1) {
      startSession(sess.skillKey, { level: 2 });
    } else {
      startSession(sess.skillKey, { level: 1 });
    }
  });
}

// ---------- Challenge mode ----------
function startChallenge(skillKeys = null) {
  const progress = Profiles.progress(S.profileId);
  const band = Profiles.get(S.profileId)?.band || '3-5';
  const allMastered = Object.keys(SKILLS).filter((k) => skillLevel(getSkill(progress, k)) >= 1);

  let pool = skillKeys && skillKeys.length
    ? skillKeys
    : allMastered.filter((k) => SKILLS[k].band === band);
  if (!pool.length) pool = allMastered;
  if (!pool.length) pool = Object.keys(SKILLS).filter((k) => isUnlocked(progress, k));
  if (!pool.length) pool = ['count_1_5'];

  const count = 8;
  const questions = [];
  let bag = shuffle(pool);
  let bagIdx = 0;

  for (let i = 0; i < count; i++) {
    if (bagIdx >= bag.length) { bag = shuffle(pool); bagIdx = 0; }
    const k = bag[bagIdx++];
    const lvlNow = skillLevel(getSkill(progress, k));
    let qLevel = 2;
    if (lvlNow >= 3) qLevel = 3;
    else if (lvlNow >= 2) qLevel = Math.random() < 0.7 ? 3 : 2;

    const q = generateQuestion(k, {
      fast: true,
      level: qLevel,
      distractor: qLevel >= 3,
      wordProblem: qLevel >= 3
    });
    if (q) {
      q.challengeLevel = qLevel;
      questions.push(q);
    }
  }

  const beforeLevels = {};
  pool.forEach((k) => { beforeLevels[k] = skillLevel(getSkill(progress, k)); });

  S.session = {
    skillKey: 'challenge',
    level: 2,
    challenge: true,
    questions,
    index: 0,
    answers: [],
    hintLevel: 0,
    answered: false,
    picked: null,
    beforeLevels
  };
  nav('play');
}

// ---------- Next steps hub ----------
function renderNextSteps() {
  const app = $('#app');
  const profile = Profiles.get(S.profileId);
  if (!profile) return nav('home');
  const progress = Profiles.progress(S.profileId);
  const band = profile.band || '3-5';
  const bandSkills = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
  const mastered = Object.keys(SKILLS).filter((k) => skillLevel(getSkill(progress, k)) >= 1);
  const masteredBand = bandSkills.filter((k) => skillLevel(getSkill(progress, k)) >= 1);
  const allBandMastered = bandSkills.length > 0 && masteredBand.length === bandSkills.length;
  const allMastered = mastered.length === Object.keys(SKILLS).length;

  const now = Date.now();
  const due = mastered.filter((k) => {
    const s = getSkill(progress, k);
    return s.lastSeen && (now - s.lastSeen) > 7 * 86400000;
  });

  const medalRows = Object.keys(SKILLS).map((k) => {
    const lvl = skillLevel(getSkill(progress, k));
    if (lvl < 1) return '';
    const s = getSkill(progress, k);
    return `
      <div class="stat">
        <div>
          <div class="stat-label">${LEVEL_MEDAL[lvl]} ${SKILLS[k].label}</div>
          <div class="stat-detail">${LEVEL_NAME[lvl]} · ${accuracyOf(s)}%${due.includes(k) ? ' · review due' : ''}</div>
        </div>
        <div class="stat-acc">${LEVEL_MEDAL[lvl]}</div>
      </div>`;
  }).join('');

  const nextIdeas = NEXT_IDEAS[band] || [];

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Next steps</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <p class="subtitle">${esc(profile.name)} · ${BAND_LABEL[band]}</p>
      ${allBandMastered ? `<div class="msg ok">🏆 All ${BAND_LABEL[band]} skills mastered!</div>` : ''}
      ${allMastered ? `<div class="msg ok">🌟 All skills mastered — amazing!</div>` : ''}

      <div class="report-card">
        <h3>Challenge mode</h3>
        <p>8 mixed questions from your mastered skills. No visuals. Earn Silver & Gold medals.</p>
        <button class="primary" id="start-challenge" ${mastered.length === 0 ? 'disabled' : ''} style="margin-top:10px">
          ${mastered.length === 0 ? 'Master a skill first' : 'Start challenge'}
        </button>
      </div>

      ${due.length ? `
      <div class="report-card">
        <h3>Review due</h3>
        <p>${due.length} mastered skill${due.length > 1 ? 's' : ''} haven't been practised for 7+ days.</p>
        <button class="secondary" id="start-review" style="margin-top:10px">Review now</button>
      </div>` : ''}

      <h2 class="section-title">Medal wall</h2>
      <div class="stats">${medalRows || '<p class="subtitle">No medals yet — master a skill to earn Bronze.</p>'}</div>

      <h2 class="section-title">Certificate</h2>
      <div class="report-card">
        <p>Print or save a progress certificate for ${esc(profile.name)}.</p>
        <button class="secondary" data-nav="certificate" style="margin-top:10px">View certificate</button>
      </div>

      <h2 class="section-title">What to learn next</h2>
      ${nextIdeas.map((idea) => `
        <div class="report-card">
          <h3>${idea.title}</h3>
          <p>${idea.desc}</p>
        </div>`).join('')}

      <button class="secondary" data-nav="skills">Open skill map</button>
      <button class="ghost" data-nav="home">Home</button>
    </main>
  `;

  $('#start-challenge')?.addEventListener('click', () => startChallenge());
  $('#start-review')?.addEventListener('click', () => startChallenge(due));
}

// ---------- Certificate ----------
function renderCertificate() {
  const app = $('#app');
  const profile = Profiles.get(S.profileId);
  if (!profile) return nav('home');
  const progress = Profiles.progress(S.profileId);
  const band = profile.band || '3-5';
  const bandSkills = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
  const mastered = Object.keys(SKILLS).filter((k) => skillLevel(getSkill(progress, k)) >= 1);
  const bandMastered = bandSkills.filter((k) => skillLevel(getSkill(progress, k)) >= 1);
  const allBand = bandSkills.length > 0 && bandMastered.length === bandSkills.length;
  const dateStr = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  const rows = mastered.map((k) => {
    const lvl = skillLevel(getSkill(progress, k));
    return `<li>${LEVEL_MEDAL[lvl]} ${SKILLS[k].label} — ${LEVEL_NAME[lvl]}</li>`;
  }).join('');

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="nextSteps">←</button>
      <h1>Certificate</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <div class="cert" id="cert">
        <div class="cert-seal">🏅</div>
        <h2>MathSprout Certificate</h2>
        <p class="cert-sub">This certifies that</p>
        <h1 class="cert-name">${esc(profile.name)}</h1>
        <p class="cert-sub">has been practising maths with MathSprout</p>
        ${allBand ? `<p class="cert-award">Completed all ${BAND_LABEL[band]} skills!</p>` : `<p class="cert-award">${mastered.length} skill${mastered.length === 1 ? '' : 's'} mastered</p>`}
        <div class="cert-medals">
          ${mastered.length ? `<ul>${rows}</ul>` : '<p>No medals yet — master a skill to earn one.</p>'}
        </div>
        <div class="cert-foot">
          <span>${dateStr}</span>
          <span>MathSprout</span>
        </div>
      </div>
      <button class="primary" id="print-cert" style="margin-top:16px">Print / Save as PDF</button>
      <button class="secondary" data-nav="nextSteps">Back to next steps</button>
    </main>
  `;
  $('#print-cert')?.addEventListener('click', () => window.print());
}
// ---------- Visual renderer ----------
function renderVisual(visual) {
  if (!visual) return '';
  const { type, data } = visual;
  if (type === 'none') return '';
  if (type === 'dots') {
    const dots = Array.from({ length: data.count }, (_, i) =>
      `<button class="dot" data-dot="${i}" aria-label="dot ${i + 1}"></button>`
    ).join('');
    return `<div class="dots-wrap">${dots}</div>`;
  }
  if (type === 'tenframe') {
    const total = data.total || 10;
    const cells = Array.from({ length: total }, (_, i) =>
      `<div class="ten-cell ${i < data.filled ? 'filled' : ''}"></div>`
    ).join('');
    return `<div class="tenframe ten-${total}">${cells}</div>`;
  }
  if (type === 'compare') {
    const L = Array.from({ length: data.left }, () => '<span class="dot-static"></span>').join('');
    const R = Array.from({ length: data.right }, () => '<span class="dot-static"></span>').join('');
    return `
      <div class="compare">
        <div class="compare-side"><div class="compare-label">Left</div><div class="compare-dots">${L}</div></div>
        <div class="compare-side"><div class="compare-label">Right</div><div class="compare-dots">${R}</div></div>
      </div>`;
  }
  if (type === 'make10') {
    const { a, b } = data;
    const need = 10 - a;
    const rest = b - need;
    const frame = Array.from({ length: 10 }, (_, i) =>
      `<div class="ten-cell ${i < a ? 'filled' : ''}"></div>`
    ).join('');
    const needD = Array.from({ length: need }, () => '<span class="dot-static extra"></span>').join('');
    const restD = Array.from({ length: rest }, () => '<span class="dot-static rest"></span>').join('');
    return `
      <div class="make10">
        <div class="tenframe ten-10">${frame}</div>
        <div class="make10-extra">
          <div class="make10-grp extra-grp">${needD}</div>
          <div class="make10-grp rest-grp">${restD}</div>
        </div>
      </div>`;
  }
  if (type === 'array') {
    const { rows, cols } = data;
    const cells = Array.from({ length: rows * cols }, () => '<span class="array-cell"></span>').join('');
    return `<div class="array-grid" style="grid-template-columns:repeat(${cols},1fr)">${cells}</div>`;
  }
  if (type === 'baseten') {
    const rods = Array.from({ length: data.tens }, () => '<span class="rod"></span>').join('');
    const cubes = Array.from({ length: data.ones }, () => '<span class="cube"></span>').join('');
    return `<div class="baseten"><div class="rods">${rods}</div><div class="cubes">${cubes}</div></div>`;
  }
  if (type === 'numberline') {
    const { min, max, start, steps } = data;
    const width = max - min;
    let marks = '';
    for (let v = min; v <= max; v++) {
      const x = ((v - min) / width) * 100;
      const cls = v === start ? 'start' : v === start + steps ? 'end' : '';
      marks += `<div class="nl-mark ${cls}" style="left:${x}%"><span>${v}</span></div>`;
    }
    return `<div class="numberline"><div class="nl-line"></div>${marks}</div>`;
  }
  if (type === 'fraction') {
    const { numerator, denominator } = data;
    const parts = Array.from({ length: denominator }, (_, i) =>
      `<div class="frac-part ${i < numerator ? 'shaded' : ''}"></div>`
    ).join('');
    return `<div class="fraction-wrap"><div class="fraction-parts">${parts}</div></div>`;
  }
  return '';
}

function attachInteractive(visual) {
  if (!visual || !visual.data) return;
  if (visual.type === 'dots' && visual.data.interactive) {
    $$('.dot').forEach((d) => {
      d.addEventListener('click', () => {
        d.classList.toggle('counted');
        const n = $$('.dot.counted').length;
        Voice.speak(String(n));
        Sound.beep(440 + n * 40, 0.06);
      });
    });
  }
}

// ---------- Tricks library ----------
function renderTricks() {
  const app = $('#app');
  const list = TRICKS.map((t) => `
    <button class="menu-card" data-trick="${t.id}">
      <span class="menu-icon">💡</span>
      <div>
        <div class="menu-title">${t.title}</div>
        <div class="menu-desc">${t.subtitle}</div>
      </div>
      <span class="skill-badge">›</span>
    </button>
  `).join('');

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Trick library</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <p class="subtitle">See why maths tricks work — then practise.</p>
      <div class="menu">${list}</div>
    </main>
  `;
}

function renderTrickDetail() {
  const app = $('#app');
  const t = TRICKS.find((x) => x.id === S.trickId);
  if (!t) return nav('tricks');

  const steps = t.steps.map((s, i) => `
    <div class="report-card">
      <h3>Step ${i + 1}</h3>
      <p style="margin-bottom:10px">${s.text}</p>
      <div class="visual-wrap" style="margin:0">${renderVisual(s.visual)}</div>
    </div>
  `).join('');

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="tricks">←</button>
      <h1>${t.title}</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <p class="subtitle">${t.subtitle}</p>
      ${steps}
      <button class="primary" data-practice="${t.practiceSkill}">Practise this skill</button>
      <button class="secondary" data-nav="tricks">More tricks</button>
    </main>
  `;
}

// ---------- Parent gate ----------
function openParentGate(callback) {
  const a = rng(6, 9);
  const b = rng(6, 9);
  const answer = a * b;
  S.gateCallback = callback;

  const modal = $('#modal-root');
  modal.innerHTML = `
    <div class="modal-backdrop" id="gate-backdrop">
      <div class="modal">
        <h2>Parent check</h2>
        <p>Answer to continue.</p>
        <div class="question" style="font-size:24px">${a} × ${b} = ?</div>
        <div class="form-field">
          <input id="gate-input" type="number" inputmode="numeric" placeholder="Answer" autocomplete="off">
        </div>
        <button class="primary" id="gate-ok">Continue</button>
        <button class="ghost" id="gate-cancel">Cancel</button>
      </div>
    </div>
  `;

  const close = () => { modal.innerHTML = ''; S.gateCallback = null; };
  $('#gate-cancel').onclick = close;
  $('#gate-backdrop').onclick = (e) => { if (e.target.id === 'gate-backdrop') close(); };
  $('#gate-input').focus();
  $('#gate-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#gate-ok').click(); });
  $('#gate-ok').onclick = () => {
    const v = parseInt($('#gate-input').value, 10);
    if (v === answer) {
      const cb = S.gateCallback;
      close();
      cb();
    } else {
      toast('Incorrect. Try again.');
      $('#gate-input').value = '';
      $('#gate-input').focus();
    }
  };
}

// ---------- Dashboard ----------
function renderDashboard() {
  const app = $('#app');
  const progress = Profiles.progress(S.profileId);
  const profile = Profiles.get(S.profileId);

  let strength = null;
  let needsPractice = null;
  let nextSkill = null;
  let mostErrors = 0;

  Object.keys(SKILLS).forEach((k) => {
    const s = getSkill(progress, k);
    if (s.mastered && !strength) strength = k;
    const errors = s.total - s.correct;
    if (errors > mostErrors && !s.mastered) { mostErrors = errors; needsPractice = k; }
    if (isUnlocked(progress, k) && !s.mastered && !nextSkill) nextSkill = k;
  });

  const rows = Object.keys(SKILLS).map((k) => {
    const s = getSkill(progress, k);
    if (s.total === 0) return '';
    return `
      <div class="stat">
        <div>
          <div class="stat-label">${SKILLS[k].label}</div>
          <div class="stat-detail">${s.correct}/${s.total} correct${s.mastered ? ' · mastered' : ''}</div>
        </div>
        <div class="stat-acc ${s.mastered ? 'mastered' : ''}">${accuracyOf(s)}%</div>
      </div>`;
  }).join('') || '<p class="subtitle">No attempts yet. Play a skill first.</p>';

  const mmData = MM.data(S.profileId);
  const mmBestRows = Object.keys(mmData.best).map((k) => {
    const label = k === 'mixed' ? 'Mixed' : (SKILLS[k]?.label || k);
    const b = mmData.best[k];
    return `
      <div class="stat">
        <div><div class="stat-label">${label}</div><div class="stat-detail">${b.duration || 60}s drill</div></div>
        <div class="stat-acc">${b.best}</div>
      </div>`;
  }).join('');

  const mmHistoryRows = mmData.history.slice(0, 5).map((h) => {
    const label = h.skill === 'mixed' ? 'Mixed' : (SKILLS[h.skill]?.label || h.skill);
    const when = new Date(h.at).toLocaleDateString();
    return `
      <div class="stat">
        <div><div class="stat-label">${label}</div><div class="stat-detail">${h.correct} right · ${h.wrong} wrong · ${h.duration}s · ${when}</div></div>
        <div class="stat-acc">${h.score}</div>
      </div>`;
  }).join('');

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Parent dashboard</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <p class="subtitle">${esc(profile.name)} · ${BAND_LABEL[profile.band] || ''}</p>

      <div class="report-card">
        <h3>Strength</h3>
        <p>${strength ? SKILLS[strength].label : 'Keep playing to build a strength.'}</p>
      </div>
      <div class="report-card">
        <h3>Needs practice</h3>
        <p>${needsPractice ? SKILLS[needsPractice].label : 'No clear gap yet.'}</p>
      </div>
      <div class="report-card">
        <h3>Next skill</h3>
        <p>${nextSkill ? SKILLS[nextSkill].label : 'All unlocked skills mastered — great work!'}</p>
      </div>
      ${needsPractice || nextSkill ? `
      <div class="report-card">
        <h3>5-minute activity</h3>
        <p>${ACTIVITIES[needsPractice || nextSkill] || 'Play a quick counting game with objects at home.'}</p>
      </div>` : ''}

      <h2 class="section-title">All skills</h2>
      <div class="stats">${rows}</div>

      <h2 class="section-title">Minute math — personal bests</h2>
      <div class="stats">${mmBestRows || '<p class="subtitle">No minute math sessions yet.</p>'}</div>
      <h2 class="section-title" style="font-size:13px">Recent sessions</h2>
      <div class="stats">${mmHistoryRows || '<p class="subtitle">—</p>'}</div>

      <h2 class="section-title">Backup</h2>
      <button class="secondary" id="export-btn">Export progress</button>
      <button class="secondary" id="import-btn">Import progress</button>
      <input type="file" id="import-file" accept="application/json" hidden>
    </main>
  `;

  $('#export-btn').onclick = () => {
    const all = {};
    Profiles.list().forEach((p) => {
      all[p.id] = { profile: p, progress: Profiles.progress(p.id), mm: MM.data(p.id) };
    });
    const blob = new Blob([JSON.stringify({ version: 1, exportedAt: Date.now(), data: all }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mathsprout-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  $('#import-btn').onclick = () => $('#import-file').click();
  $('#import-file').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.data) throw 0;
        const existing = Profiles.list();
        const existingIds = new Set(existing.map((p) => p.id));
        Object.values(parsed.data).forEach((obj) => {
          if (obj.profile && !existingIds.has(obj.profile.id)) existing.push(obj.profile);
          if (obj.progress && obj.profile) Profiles.saveProgress(obj.profile.id, obj.progress);
          if (obj.mm && obj.profile) MM.save(obj.profile.id, obj.mm);
        });
        Profiles.save(existing);
        toast('Progress imported.');
        render();
      } catch {
        toast('Could not read that file.');
      }
    };
    reader.readAsText(file);
  };
}

// ---------- Settings ----------
function renderSettings() {
  const app = $('#app');
  const profiles = Profiles.list();
  const active = Profiles.activeId();

  const profileList = profiles.map((p) => `
    <div class="stat">
      <div>
        <div class="stat-label">${esc(p.name)} ${p.id === active ? '(active)' : ''}</div>
        <div class="stat-detail">${BAND_LABEL[p.band] || ''}</div>
      </div>
      <div style="display:flex;gap:6px">
        ${p.id !== active ? `<button class="secondary" style="padding:8px 12px;margin:0;width:auto" data-switch="${p.id}">Switch</button>` : ''}
        <button class="secondary" style="padding:8px 12px;margin:0;width:auto" data-remove="${p.id}">Remove</button>
      </div>
    </div>`).join('');

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Settings</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <h2 class="section-title">Profiles</h2>
      <div class="stats">${profileList}</div>
      <button class="secondary" id="add-profile">Add another child</button>

      <h2 class="section-title">Theme</h2>
      <div class="theme-grid">
        ${Theme.LIST.map((t) => `
          <button class="theme-pill ${Theme.current() === t.id ? 'selected' : ''}" data-theme-id="${t.id}">
            <span class="theme-swatch" style="background:${t.swatch}"></span>
            <span class="theme-name">${t.label}</span>
            <span class="theme-hint">${t.hint}</span>
          </button>`).join('')}
      </div>

      <h2 class="section-title">Voice & sound</h2>
      <div class="toggle-row">
        <div>Read questions aloud</div>
        <button class="toggle ${Voice.enabled ? 'on' : ''}" id="toggle-voice"></button>
      </div>
      <div class="toggle-row">
        <div>Sound effects</div>
        <button class="toggle ${Sound.enabled ? 'on' : ''}" id="toggle-sound"></button>
      </div>

      <h2 class="section-title">Minute math timer</h2>
      <div class="band-pills" id="mm-duration-pills">
        ${MM.DURATIONS.map((d) => `<button class="band-pill ${MM.duration() === d ? 'selected' : ''}" data-mm-duration="${d}">${d}s</button>`).join('')}
      </div>

      <h2 class="section-title">Privacy</h2>
      <div class="report-card">
        <p>This app stores progress <b>only on this device</b>. No accounts, no ads, no third-party scripts, no tracking.</p>
      </div>

      <h2 class="section-title">Danger zone</h2>
      <button class="secondary" id="reset-all" style="border-color:var(--bad);color:var(--bad)">Reset all data</button>
    </main>
  `;

  $$('[data-switch]').forEach((b) => b.onclick = () => {
    Profiles.setActive(b.dataset.switch);
    S.profileId = b.dataset.switch;
    toast('Switched profile.');
    render();
  });

  $$('[data-remove]').forEach((b) => b.onclick = () => {
    if (confirm('Remove this profile and its progress?')) {
      Profiles.remove(b.dataset.remove);
      S.profileId = Profiles.activeId();
      render();
    }
  });

$('#add-profile').onclick = () => {
  S.addProfileMode = true;
  S.screen = 'welcome';
  render();
};

  $$('[data-theme-id]').forEach((b) => b.onclick = () => {
    Theme.set(b.dataset.themeId);
    render();
    toast('Theme: ' + (Theme.LIST.find((t) => t.id === b.dataset.themeId)?.label || ''));
  });

  $('#toggle-voice').onclick = () => {
    Voice.enabled = !Voice.enabled;
    Store._set('ms_voice', Voice.enabled ? '1' : '0');
    render();
    if (Voice.enabled) Voice.speak('Voice on');
  };

  $('#toggle-sound').onclick = () => {
    Sound.enabled = !Sound.enabled;
    Store._set('ms_sound', Sound.enabled ? '1' : '0');
    render();
  };

  $$('[data-mm-duration]').forEach((b) => b.onclick = () => {
    Store._set('ms_mm_duration', b.dataset.mmDuration);
    render();
    toast('Timer set to ' + b.dataset.mmDuration + 's');
  });

  $('#reset-all').onclick = () => {
    if (confirm('Delete all profiles and progress on this device?')) {
      try { localStorage.clear(); } catch {}
      S.profileId = null;
      S.screen = 'welcome';
      render();
    }
  };
}

// ============================================================
// Minute Math
// ============================================================

const MM = {
  DURATIONS: [30, 60, 120],
  duration() {
    const d = parseInt(Store._get('ms_mm_duration') || '60', 10);
    return this.DURATIONS.includes(d) ? d : 60;
  },
  data(profileId) {
    return Store.getJSON('mm_' + profileId, { best: {}, history: [] });
  },
  save(profileId, d) {
    Store.setJSON('mm_' + profileId, d);
  },
  record(profileId, skillKey, correct, wrong, durationSec) {
    const d = this.data(profileId);
    const score = correct;
    const prev = d.best[skillKey];
    const isBest = score > 0 && (!prev || score > prev.best);
    if (isBest) {
      d.best[skillKey] = { best: score, at: Date.now(), duration: durationSec };
    }
    d.history.unshift({
      skill: skillKey,
      score,
      correct,
      wrong,
      total: correct + wrong,
      duration: durationSec,
      at: Date.now()
    });
    d.history = d.history.slice(0, 20);
    this.save(profileId, d);
    return { isBest, prevBest: prev ? prev.best : 0 };
  }
};

let MMSession = null;
let MMTimer = null;

function stopMinuteTimer() {
  if (MMTimer) { clearInterval(MMTimer); MMTimer = null; }
}

function recordMinuteAnswer(progress, key, correct) {
  if (!progress[key]) progress[key] = { streak: 0, total: 0, correct: 0, review: 0, mastered: false };
  const s = progress[key];
  s.total++;
  if (correct) s.correct++;
  else s.review = Math.max(s.review, 1);
  return progress;
}

function mmPickSkill() {
  if (S.mmSkill && S.mmSkill !== 'mixed') return S.mmSkill;
  const progress = Profiles.progress(S.profileId);
  const band = currentBand();
  const bandSkills = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
  const unlocked = Object.keys(SKILLS).filter((k) => isUnlocked(progress, k));
  const pool = [...new Set([...bandSkills, ...unlocked])];
  return pick(pool.length ? pool : ['count_1_5']);
}

function mmNextQuestion() {
  if (!MMSession) return;
  const skillKey = mmPickSkill();
  MMSession.q = generateQuestion(skillKey, { fast: true });
  MMSession.locked = false;
  MMSession.currentPicked = null;
}

function startMinuteMath(skillKey) {
  S.mmSkill = skillKey;
  const durationSec = MM.duration();
  MMSession = {
    skillKey,
    durationSec,
    remainingMs: durationSec * 1000,
    q: null,
    correct: 0,
    wrong: 0,
    streak: 0,
    bestStreak: 0,
    answered: 0,
    locked: false,
    currentPicked: null,
    lastTickSec: durationSec,
    ended: false,
    result: null
  };
  mmNextQuestion();
  Sound.init();
  nav('minutePlay');
  startMinuteTimer();
  window.scrollTo(0, 0);
}

function startMinuteTimer() {
  stopMinuteTimer();
  let last = performance.now();
  MMTimer = setInterval(() => {
    if (!MMSession || MMSession.ended) return;
    const now = performance.now();
    const dt = now - last;
    last = now;
    if (document.hidden) return;
    MMSession.remainingMs -= dt;
    if (MMSession.remainingMs <= 0) {
      MMSession.remainingMs = 0;
      finishMinuteMath();
      return;
    }
    updateMinuteTimerUI();
  }, 100);
}

function updateMinuteTimerUI() {
  const bar = $('#mm-bar-fill');
  const secEl = $('#mm-sec');
  if (!bar || !secEl || !MMSession) return;
  const pct = Math.max(0, Math.min(100, (MMSession.remainingMs / (MMSession.durationSec * 1000)) * 100));
  bar.style.width = pct + '%';
  const sec = Math.ceil(MMSession.remainingMs / 1000);
  if (sec !== MMSession.lastTickSec) {
    MMSession.lastTickSec = sec;
    secEl.textContent = sec + 's';
    if (sec <= 10 && sec > 0) {
      Sound.beep(600, 0.05, 'square');
      bar.classList.add('low');
      secEl.classList.add('low');
    }
  }
}

function finishMinuteMath() {
  if (!MMSession || MMSession.ended) return;
  MMSession.ended = true;
  stopMinuteTimer();
  MMSession.result = MM.record(
    S.profileId,
    MMSession.skillKey,
    MMSession.correct,
    MMSession.wrong,
    MMSession.durationSec
  );
  nav('minuteEnd');
}

function renderMinuteSetup() {
  const app = $('#app');
  const duration = MM.duration();
  const data = MM.data(S.profileId);

  const skillCard = (k) => {
    const best = data.best[k]?.best;
    return `
      <button class="skill-card" data-mm-skill="${k}">
        <span class="skill-icon">${SKILLS[k].icon}</span>
        <div>
          <div class="skill-label">${SKILLS[k].label}</div>
          <div class="skill-meta">${best !== undefined ? 'Best: ' + best : 'No attempts yet'}</div>
        </div>
        <span class="skill-badge">›</span>
      </button>`;
  };

  const groups = BANDS.map((band) => {
    const keys = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
    return `
      <h2 class="section-title">${BAND_LABEL[band]}</h2>
      <div class="skill-grid">${keys.map(skillCard).join('')}</div>`;
  }).join('');

  const mixedBest = data.best['mixed']?.best;

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Minute math</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <p class="subtitle">How many can you answer in ${duration} seconds? Tap a skill or try Mixed.</p>
      <button class="menu-card" data-mm-skill="mixed" style="margin-bottom:14px">
        <span class="menu-icon">🎲</span>
        <div>
          <div class="menu-title">Mixed</div>
          <div class="menu-desc">${mixedBest !== undefined ? 'Best: ' + mixedBest : 'Age-band + unlocked skills'}</div>
        </div>
        <span class="skill-badge">›</span>
      </button>
      ${groups}
      <button class="ghost" data-nav="settings">Change timer in Settings</button>
    </main>
  `;
}


function renderMinutePlay() {
  const app = $('#app');
  if (!MMSession || !MMSession.q) return nav('minuteSetup');

  const q = MMSession.q;
  const sec = Math.ceil(MMSession.remainingMs / 1000);
  const pct = Math.max(0, Math.min(100, (MMSession.remainingMs / (MMSession.durationSec * 1000)) * 100));

  const optionsHtml = q.options.map((opt) => {
    let cls = '';
    let icon = '';
    if (MMSession.currentPicked !== null) {
      if (opt.value === q.answer) { cls = 'correct'; icon = '<span class="icon">✓</span>'; }
      else if (opt.value === MMSession.currentPicked) { cls = 'wrong'; icon = '<span class="icon">↻</span>'; }
    }
    return `<button class="opt-btn ${cls}" data-mm-option="${opt.value}" ${MMSession.locked ? 'disabled' : ''}>${icon}${opt.label}</button>`;
  }).join('');

  const visualHtml = q.visual.type === 'none'
    ? ''
    : `<div class="visual-wrap mm-visual">${renderVisual(q.visual)}</div>`;

  app.innerHTML = `
    <header class="header">
      <button class="back" id="mm-quit">←</button>
      <h1>⏱ ${MMSession.skillKey === 'mixed' ? 'Mixed' : SKILLS[MMSession.skillKey].label}</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <div class="mm-top">
        <div class="mm-timer">
          <div class="mm-bar"><div class="mm-bar-fill ${sec <= 10 ? 'low' : ''}" id="mm-bar-fill" style="width:${pct}%"></div></div>
          <span class="mm-sec ${sec <= 10 ? 'low' : ''}" id="mm-sec">${sec}s</span>
        </div>
        <div class="mm-stats">
          <span>✅ ${MMSession.correct}</span>
          <span>❌ ${MMSession.wrong}</span>
          ${MMSession.streak >= 3 ? `<span>🔥 ${MMSession.streak}</span>` : ''}
        </div>
      </div>
      <div class="question mm-question">${q.prompt}</div>
      ${visualHtml}
      <div class="options">${optionsHtml}</div>
      <p class="mm-tip">Tap the answer — it goes to the next one automatically.</p>
    </main>
  `;

  attachInteractive(q.visual);

  $('#mm-quit')?.addEventListener('click', () => {
    if (MMSession && (MMSession.correct + MMSession.wrong) > 0) {
      finishMinuteMath();
    } else {
      stopMinuteTimer();
      MMSession = null;
      nav('minuteSetup');
    }
  });

  updateMinuteTimerUI();
}

function renderMinuteEnd() {
  const app = $('#app');
  if (!MMSession) return nav('minuteSetup');
  const { correct, wrong, durationSec, skillKey, bestStreak, result } = MMSession;
  const total = correct + wrong;
  const acc = total === 0 ? 0 : Math.round((correct / total) * 100);
  const label = skillKey === 'mixed' ? 'Mixed' : SKILLS[skillKey].label;
  const emoji = correct >= 10 ? '🏆' : correct >= 6 ? '🌟' : correct >= 3 ? '🌱' : '✨';

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Time's up!</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <div class="mm-end-emoji">${emoji}</div>
      <div class="question">${correct} correct</div>
      <p class="subtitle">${label} · ${durationSec}s</p>
      ${result?.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
      <div class="stats">
        <div class="stat"><div><div class="stat-label">Answered</div><div class="stat-detail">total attempts</div></div><div class="stat-acc">${total}</div></div>
        <div class="stat"><div><div class="stat-label">Accuracy</div><div class="stat-detail">${correct} right · ${wrong} wrong</div></div><div class="stat-acc">${acc}%</div></div>
        <div class="stat"><div><div class="stat-label">Best streak</div><div class="stat-detail">in a row</div></div><div class="stat-acc">${bestStreak}</div></div>
        ${result && !result.isBest && result.prevBest > 0 ? `<div class="stat"><div><div class="stat-label">Personal best</div><div class="stat-detail">${label}</div></div><div class="stat-acc">${result.prevBest}</div></div>` : ''}
      </div>
      <button class="primary" id="mm-again">Play again</button>
      <button class="secondary" data-nav="minuteSetup">Choose another skill</button>
      <button class="ghost" data-nav="home">Home</button>
    </main>
  `;

  $('#mm-again')?.addEventListener('click', () => startMinuteMath(MMSession.skillKey));
}

// ---------- Global click handler ----------
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.dataset.nav) return nav(btn.dataset.nav);

  if (btn.dataset.parentGate) {
    openParentGate(() => nav(btn.dataset.parentGate));
    return;
  }

  if (btn.dataset.skill) {
  Sound.init();
  const key = btn.dataset.skill;
  const progress = Profiles.progress(S.profileId);
  const cur = skillLevel(getSkill(progress, key));
  if (cur >= 1) {
    const nextLvl = Math.min(3, cur + 1);
    return startSession(key, { level: nextLvl });
  }
  return startSession(key, { level: 1 });
}

  if (btn.dataset.trick) {
    S.trickId = btn.dataset.trick;
    return nav('trickDetail');
  }

  if (btn.dataset.practice) {
    Sound.init();
    return startSession(btn.dataset.practice);
  }

  if (btn.dataset.mmSkill) {
    Sound.init();
    return startMinuteMath(btn.dataset.mmSkill);
  }

  if (btn.dataset.mmOption !== undefined && S.screen === 'minutePlay') {
    const sess = MMSession;
    if (!sess || sess.locked || sess.ended) return;
    const q = sess.q;
    const pickedRaw = btn.dataset.mmOption;
    const parsed = typeof q.answer === 'number' ? Number(pickedRaw) : pickedRaw;
    const correct = parsed === q.answer;

    sess.locked = true;
    sess.currentPicked = parsed;
    sess.answered++;
    if (correct) {
      sess.correct++;
      sess.streak++;
      sess.bestStreak = Math.max(sess.bestStreak, sess.streak);
      Sound.correct();
      haptic(12);
    } else {
      sess.wrong++;
      sess.streak = 0;
      Sound.wrong();
    }

    const progress = Profiles.progress(S.profileId);
    recordMinuteAnswer(progress, q.skillKey, correct);
    Profiles.saveProgress(S.profileId, progress);

    render();

    setTimeout(() => {
      if (!MMSession || MMSession.ended) return;
      mmNextQuestion();
      render();
    }, 320);
    return;
  }

  if (btn.dataset.option !== undefined && S.screen === 'play') {
  const sess = S.session;
  if (!sess || sess.answered) return;
  const q = sess.questions[sess.index];
  let picked = btn.dataset.option;
  const numericAnswer = typeof q.answer === 'number';
  const parsed = numericAnswer ? Number(picked) : picked;
  const correct = parsed === q.answer;
  const qLevel = q.challengeLevel || sess.level || 1;

  sess.answered = true;
  sess.picked = parsed;
  sess.answers.push({ correct, skill: q.skillKey, level: qLevel });

  const progress = Profiles.progress(S.profileId);
  recordAnswer(progress, q.skillKey, correct, qLevel);
  Profiles.saveProgress(S.profileId, progress);

  if (correct) { Sound.correct(); haptic(15); }
  else { Sound.wrong(); }

  return render();
}
});

// ---------- PWA install ----------
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  S.installPrompt = e;
  if (S.screen === 'home') render();
});

async function doInstall() {
  if (!S.installPrompt) return;
  S.installPrompt.prompt();
  const res = await S.installPrompt.userChoice;
  if (res.outcome === 'accepted') toast('Installing...');
  S.installPrompt = null;
  render();
}

function maybeShowIOSHint() {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
  const shown = Store._get('ms_ios_hint');
  if (isIOS && !isStandalone && !shown) {
    setTimeout(() => {
      toast('To install: Share → Add to Home Screen');
      Store._set('ms_ios_hint', '1');
    }, 3000);
  }
}

// ---------- Service worker ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            toast('Update available — refresh to load.', 5000);
          }
        });
      });
    }).catch(() => {});
  });
}

// ---------- Boot ----------
(function boot() {
  Theme.apply(Theme.current());
  const active = Profiles.activeId();
  if (active && Profiles.get(active)) {
    S.profileId = active;
    S.screen = 'home';
  } else if (Profiles.list().length > 0) {
    S.profileId = Profiles.list()[0].id;
    Profiles.setActive(S.profileId);
    S.screen = 'home';
  } else {
    S.screen = 'welcome';
  }
  render();
  maybeShowIOSHint();
})();

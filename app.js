/* ============================================================
   MathSprout — full implementation
   ============================================================ */

// ---------- Utilities ----------
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rng = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const shuffle = (a) => a.slice().sort(() => Math.random() - 0.5);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- Storage (hardened) ----------
const Store = {
  _mem: {},
  _get(k) { try { return localStorage.getItem(k); } catch { return this._mem[k] || null; } },
  _set(k, v) { try { localStorage.setItem(k, v); } catch { this._mem[k] = v; } },
  _del(k) { try { localStorage.removeItem(k); } catch { delete this._mem[k]; } },
  getJSON(k, fb) { try { const v = this._get(k); return v ? JSON.parse(v) : fb; } catch { return fb; } },
  setJSON(k, v) { this._set(k, JSON.stringify(v)); }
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

// ---------- Mastery ----------
function getSkill(progress, key) {
  if (!progress[key]) {
    progress[key] = { streak: 0, total: 0, correct: 0, review: 0, mastered: false };
  }
  return progress[key];
}

function isUnlocked(progress, key) {
  return SKILLS[key].prereq.every((p) => (progress[p]?.streak || 0) >= 3);
}

function recordAnswer(progress, key, correct) {
  const s = getSkill(progress, key);
  s.total++;
  if (correct) {
    s.correct++;
    s.streak++;
    if (s.streak >= 3) s.mastered = true;
  } else {
    s.streak = 0;
    s.review = 2;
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
  count_1_5() {
    const target = rng(1, 5);
    return {
      prompt: 'How many dots?',
      voice: 'How many dots?',
      visual: { type: 'dots', data: { count: target, interactive: true } },
      options: numOptions(target, 1, 5),
      answer: target,
      hints: ['Tap each dot to count them.', `Count slowly: 1, 2, ... ${target}.`, `There are ${target} dots.`]
    };
  },
  count_6_10() {
    const target = rng(6, 10);
    return {
      prompt: 'How many dots?',
      voice: 'How many dots?',
      visual: { type: 'dots', data: { count: target, interactive: true } },
      options: numOptions(target, 5, 10),
      answer: target,
      hints: ['Tap each dot to count them.', 'Count in two groups of five.', `There are ${target} dots.`]
    };
  },
  compare_5() {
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
  bonds_5() {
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
  bonds_10() {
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
  make_10() {
    const a = rng(6, 9);
    const b = rng(5, 9);
    const need = 10 - a;
    const rest = b - need;
    const answer = a + b;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `${a} plus ${b}`,
      visual: { type: 'make10', data: { a, b } },
      options: numOptions(answer, 10, 20, 4),
      answer,
      hints: [
        `Split ${b} into ${need} + ${rest}.`,
        `${a} + ${need} = 10.`,
        `10 + ${rest} = ${answer}.`
      ]
    };
  },
  doubles_10() {
    const a = rng(1, 5);
    const answer = a + a;
    return {
      prompt: `${a} + ${a} = ?`,
      voice: `${a} plus ${a}`,
      visual: { type: 'compare', data: { left: a, right: a } },
      options: numOptions(answer, 2, 10),
      answer,
      hints: ['Double means two equal groups.', `Count ${a} and ${a} together.`, `${a} + ${a} = ${answer}.`]
    };
  },
  near_doubles() {
    const a = rng(2, 5);
    const b = a + 1;
    const answer = a + b;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `${a} plus ${b}`,
      visual: { type: 'compare', data: { left: a, right: b } },
      options: numOptions(answer, 3, 12),
      answer,
      hints: [`Double ${a}: ${a} + ${a} = ${a + a}.`, `Then add 1 more.`, `${a + a} + 1 = ${answer}.`]
    };
  },
  count_on() {
    const a = rng(5, 9);
    const b = rng(2, 4);
    const answer = a + b;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `Start at ${a}, count on ${b}.`,
      visual: { type: 'numberline', data: { min: 0, max: 15, start: a, steps: b } },
      options: numOptions(answer, a + 1, a + 5),
      answer,
      hints: [`Start at ${a}.`, `Count on ${b}: ${a + 1}, ${a + 2}...`, `${a} + ${b} = ${answer}.`]
    };
  },
  place_value() {
    const tens = rng(2, 9);
    const ones = rng(1, 9);
    const n = tens * 10 + ones;
    if (Math.random() < 0.5) {
      return {
        prompt: `${n} has how many tens?`,
        voice: `How many tens in ${n}?`,
        visual: { type: 'baseten', data: { tens, ones } },
        options: numOptions(tens, 1, 10),
        answer: tens,
        hints: ['Tens are the long rods.', 'Count the rods.', `${n} has ${tens} tens.`]
      };
    }
    return {
      prompt: `${tens * 10} + ${ones} = ?`,
      voice: `${tens * 10} plus ${ones}`,
      visual: { type: 'baseten', data: { tens, ones } },
      options: numOptions(n, 10, 99),
      answer: n,
      hints: ['Count tens first.', `Tens: ${tens * 10}, ones: ${ones}.`, `${tens * 10} + ${ones} = ${n}.`]
    };
  },
  rounding() {
    const a = rng(38, 49);
    const b = rng(21, 29);
    const answer = a + b;
    const aRound = Math.ceil(a / 10) * 10;
    const diff = aRound - a;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `${a} plus ${b}`,
      visual: { type: 'numberline', data: { min: 30, max: 90, start: a, steps: b } },
      options: numOptions(answer, 55, 85, 4),
      answer,
      hints: [
        `Round ${a} up to ${aRound}.`,
        `${aRound} + ${b} = ${aRound + b}.`,
        `Subtract ${diff}: ${aRound + b} − ${diff} = ${answer}.`
      ]
    };
  },
  mul_tricks() {
    const useFive = Math.random() < 0.5;
    const n = rng(2, 9);
    if (useFive) {
      const answer = 5 * n;
      return {
        prompt: `5 × ${n} = ?`,
        voice: `Five times ${n}`,
        visual: { type: 'array', data: { rows: 5, cols: n } },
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
      visual: { type: 'array', data: { rows: 9, cols: n } },
      options: numOptions(answer, 9, 81, 4),
      answer,
      hints: [
        `9 × ${n} is 10 × ${n} minus ${n}.`,
        `10 × ${n} = ${10 * n}.`,
        `${10 * n} − ${n} = ${answer}.`
      ]
    };
  },
  arrays() {
    const rows = rng(2, 5);
    const cols = rng(2, 6);
    const answer = rows * cols;
    return {
      prompt: `${rows} rows of ${cols} = ?`,
      voice: `${rows} rows of ${cols} — how many in all?`,
      visual: { type: 'array', data: { rows, cols } },
      options: numOptions(answer, 2, rows * cols + 6, 4),
      answer,
      hints: [
        `Count each row: ${cols} per row.`,
        `${rows} rows of ${cols}.`,
        `${rows} × ${cols} = ${answer}.`
      ]
    };
  },
  fractions() {
    const denom = pick([4, 5, 6, 8]);
    const numer = rng(1, denom - 1);
    const others = shuffle(
      Array.from({ length: denom - 1 }, (_, i) => i + 1).filter((n) => n !== numer)
    ).slice(0, 2);
    const opts = shuffle([numer, ...others]);
    return {
      prompt: 'What fraction is shaded?',
      voice: 'What fraction is shaded?',
      visual: { type: 'fraction', data: { numerator: numer, denominator: denom } },
      options: opts.map((n) => ({ label: `${n}/${denom}`, value: n })),
      answer: numer,
      hints: [
        `There are ${denom} equal parts.`,
        `Count the shaded parts: ${numer}.`,
        `That's ${numer}/${denom}.`
      ]
    };
  }
};

function generateQuestion(skillKey) {
  const g = Generators[skillKey];
  if (!g) return null;
  const q = g();
  q.skillKey = skillKey;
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
  gateCallback: null
};

// ---------- Toast ----------
function toast(msg, ms = 2200) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, ms);
}

// ---------- Navigation ----------
function nav(screen) {
  S.screen = screen;
  render();
  window.scrollTo(0, 0);
}

// ---------- Render root ----------
function render() {
  const app = $('#app');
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
    default: return renderHome();
  }
}

// ---------- Welcome / profile creation ----------
function renderWelcome() {
  const app = $('#app');
  const existing = Profiles.list();
  if (existing.length > 0) {
    // Auto-select first if none active, then go home
    if (!Profiles.activeId()) Profiles.setActive(existing[0].id);
    S.screen = 'home';
    return render();
  }

  app.innerHTML = `
    <header class="header"><h1>Welcome to MathSprout</h1><span class="header-slot"></span></header>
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
      <button class="primary" id="create-profile">Start</button>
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

  $('#create-profile').addEventListener('click', () => {
    const name = $('#p-name').value.trim() || 'Kid';
    const id = Profiles.create(name, selectedBand);
    S.profileId = id;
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

  app.innerHTML = `
    <header class="header"><h1>MathSprout</h1><span class="header-slot"></span></header>
    <main class="container">
      ${S.installPrompt ? `
        <div class="install-banner">
          <div><h4>Install MathSprout</h4><p>Add to home screen for offline use.</p></div>
          <button class="btn" id="install-now">Install</button>
        </div>` : ''}
      <div class="profile-bar">
        <div class="avatar">${profile.name[0].toUpperCase()}</div>
        <div>
          <div class="profile-name">${profile.name}</div>
          <div class="profile-band">${BAND_LABEL[profile.band] || 'Ages 3–5'}</div>
        </div>
        <button class="back" style="margin-left:auto;background:var(--teal-xl);color:var(--teal-d)" data-nav="settings">⚙</button>
      </div>
      <div class="menu">
        <button class="menu-card" data-nav="skills">
          <span class="menu-icon">🎯</span>
          <div><div class="menu-title">Practice skills</div><div class="menu-desc">Adaptive, mastery-based</div></div>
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
          <div><div class="menu-title">Settings</div><div class="menu-desc">Profiles, voice, backup</div></div>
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

  let html = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Skills</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">`;

  BANDS.forEach((band) => {
    const bandSkills = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
    html += `<h2 class="section-title">${BAND_LABEL[band]}</h2><div class="skill-grid">`;
    bandSkills.forEach((key) => {
      const def = SKILLS[key];
      const state = getSkill(progress, key);
      const unlocked = isUnlocked(progress, key);
      const mastered = state.mastered;
      const cls = !unlocked ? 'locked' : mastered ? 'mastered' : '';
      const badge = !unlocked ? '🔒' : mastered ? '✅' : '›';
      const meta = !unlocked
        ? 'Locked — finish earlier skills'
        : mastered
          ? `Mastered · ${accuracyOf(state)}%`
          : state.total > 0
            ? `${state.correct}/${state.total} correct`
            : 'Tap to practise';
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

  html += `</main>`;
  app.innerHTML = html;
}

// ---------- Session start ----------
function startSession(skillKey) {
  const progress = Profiles.progress(S.profileId);
  const band = Profiles.get(S.profileId)?.band || '3-5';
  const length = band === '3-5' ? 5 : band === '6-7' ? 6 : 8;

  const questions = [];
  for (let i = 0; i < length; i++) {
    const q = generateQuestion(skillKey);
    if (q) questions.push(q);
  }

  // Inject review questions from other skills
  Object.keys(progress).forEach((k) => {
    const s = progress[k];
    if (s.review > 0 && k !== skillKey && SKILLS[k]) {
      const q = generateQuestion(k);
      if (q) questions.splice(rng(0, questions.length), 0, q);
      s.review = Math.max(0, s.review - 1);
    }
  });

  Profiles.saveProgress(S.profileId, progress);
  S.session = {
    skillKey,
    questions: questions.slice(0, length + 2),
    index: 0,
    answers: [],
    hintLevel: 0,
    answered: false,
    picked: null,
    wasMasteredBefore: !!progress[skillKey]?.mastered
  };
  nav('play');
}

// ---------- Play screen ----------
function renderPlay() {
  const app = $('#app');
  const sess = S.session;
  if (!sess) return nav('skills');

  if (sess.index >= sess.questions.length) {
    return renderSessionEnd();
  }

  const q = sess.questions[sess.index];
  const total = sess.questions.length;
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

  const hints = q.hints.slice(0, sess.hintLevel).map((h) =>
    `<div class="hint-step">${h}</div>`
  ).join('');

  const msg = sess.answered
    ? (sess.picked === q.answer
        ? `<div class="msg ok">Yes! ${q.prompt.includes('?') ? q.answer : ''}</div>`
        : `<div class="msg try">${diagnose(q, sess.picked)}</div>`)
    : '';

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="skills">←</button>
      <h1>${SKILLS[sess.skillKey].label}</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <div class="progress-bar">${dots}</div>
      <div class="question">${q.prompt}</div>
      <button class="voice-btn" id="say-again">🔊 Read aloud</button>
      <div class="visual-wrap">${renderVisual(q.visual)}</div>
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
  const state = getSkill(progress, sess.skillKey);
  const justMastered = state.mastered && !sess.wasMasteredBefore;

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="skills">←</button>
      <h1>Session done</h1>
      <span class="header-slot"></span>
    </header>
    <main class="container">
      <div style="text-align:center;font-size:72px;margin:20px 0">${justMastered ? '🌱' : '✨'}</div>
      <div class="question">${correct} / ${total} correct</div>
      ${justMastered
        ? `<div class="msg ok">You mastered ${SKILLS[sess.skillKey].label}! A new skill may have unlocked.</div>`
        : `<div class="msg ok">Nice practice!</div>`}
      <button class="primary" data-nav="skills">Back to skills</button>
      <button class="secondary" id="play-again">Play again</button>
    </main>
  `;

  $('#play-again')?.addEventListener('click', () => startSession(sess.skillKey));
}

// ---------- Visual renderer ----------
function renderVisual(visual) {
  const { type, data } = visual;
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
  const profile = Profiles.get(S.profileId);
  const band = profile?.band || '3-5';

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
      <div class="menu">${

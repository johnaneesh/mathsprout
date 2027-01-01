/* ============================================================
   MathSprout — Phase 5
   Spaced review, Daily challenge, Placement, Printables,
   Accessibility, Explain-it-back, Micro-adaptivity,
   Balance the Scale, Pattern Bridge, 3-star goals
   ============================================================ */

(function () {
  if (window._msPhase5Loaded) return;
  window._msPhase5Loaded = true;
  console.log('Phase 5 loaded');

  const DAY_MS = 86400000;

  // ============================================================
  // 1) New skills: Complements to 100, BODMAS, Algebra
  // ============================================================
  Object.assign(SKILLS, {
    complements_100: { label: 'Complements to 100', band: '8-10', prereq: ['add_sub_100'], icon: '100' },
    bodmas:          { label: 'Order of operations', band: '8-10', prereq: ['times_tables'], icon: '()' },
    algebra_basic:   { label: 'Solve for x',         band: '8-10', prereq: ['missing_num'], icon: 'x' }
  });

  Object.assign(ACTIVITIES, {
    complements_100: 'Ask: 37 + ? = 100 → 37 + 3 = 40, then 40 + 60 = 100, so 63.',
    bodmas:          'BODMAS: Brackets, Orders, ÷ ×, then + −. Try 3 + 4 × 5 = 23.',
    algebra_basic:   'Think “? + 7 = 15”, use 15 − 7 = 8. Try 4 × ? = 12 → 3.'
  });

  Object.assign(Generators, {
    complements_100(opts = {}) {
      const a = rng(11, 89);
      const answer = 100 - a;
      const prompt = opts.wordProblem
        ? `You need 100 stickers. You have ${a}. How many more?`
        : `${a} + ? = 100`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'numberline', data: { min: 0, max: 100, start: a, steps: answer } },
        options: numOptions(answer, 1, 99, 4, opts),
        answer,
        hints: [
          `Round ${a} up to the next ten.`,
          'Then add to reach 100.',
          `${a} + ${answer} = 100.`
        ]
      };
    },
    bodmas(opts = {}) {
      const kind = pick(['mul_add', 'bracket_mul', 'mul_sub', 'div_add']);
      let prompt, answer;
      if (kind === 'mul_add') {
        const a = rng(1, 20), b = rng(2, 6), c = rng(2, 9);
        answer = a + b * c;
        prompt = `${a} + ${b} × ${c} = ?`;
      } else if (kind === 'bracket_mul') {
        const a = rng(1, 9), b = rng(1, 9), c = rng(2, 5);
        answer = (a + b) * c;
        prompt = `(${a} + ${b}) × ${c} = ?`;
      } else if (kind === 'mul_sub') {
        const b = rng(2, 6), c = rng(2, 9), a = b * c + rng(1, 20);
        answer = a - b * c;
        prompt = `${a} − ${b} × ${c} = ?`;
      } else {
        const c = rng(2, 9), q = rng(2, 9), a = rng(1, 20);
        answer = a + q;
        prompt = `${a} + ${c * q} ÷ ${c} = ?`;
      }
      return {
        prompt,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, Math.max(0, answer - 12), answer + 12, 4, opts),
        answer,
        hints: ['Do × and ÷ before + and −.', 'Brackets first if there are any.', `Answer: ${answer}.`]
      };
    },
    algebra_basic(opts = {}) {
      const kind = pick(['add', 'sub', 'mul']);
      let prompt, answer;
      if (kind === 'add') {
        const x = rng(2, 12), a = rng(2, 9);
        answer = x;
        prompt = `x + ${a} = ${x + a}. What is x?`;
      } else if (kind === 'sub') {
        const x = rng(5, 15), a = rng(2, 8);
        answer = x;
        prompt = `x − ${a} = ${x - a}. What is x?`;
      } else {
        const x = rng(2, 9), a = rng(2, 6);
        answer = x;
        prompt = `${a} × x = ${a * x}. What is x?`;
      }
      return {
        prompt,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, 1, 20, 4, opts),
        answer,
        hints: ['Use the inverse to find x.', 'Undo what was done to x.', `x = ${answer}.`]
      };
    }
  });

  // ============================================================
  // 2) Daily Challenge + streak
  // ============================================================
  const Daily = {
    data(pid) { return Store.getJSON('dc_' + pid, { lastDay: null, streak: 0, best: 0, totalDone: 0 }); },
    save(pid, d) { Store.setJSON('dc_' + pid, d); },
    todayStr() {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    yesterdayStr() {
      const d = new Date(Date.now() - DAY_MS);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    markDone(pid) {
      const d = this.data(pid);
      const today = this.todayStr();
      if (d.lastDay === today) return d;
      if (d.lastDay === this.yesterdayStr()) d.streak = (d.streak || 0) + 1;
      else d.streak = 1;
      d.lastDay = today;
      d.best = Math.max(d.best || 0, d.streak);
      d.totalDone = (d.totalDone || 0) + 1;
      this.save(pid, d);
      return d;
    }
  };

  function startDaily() {
    const pid = Profiles.activeId();
    if (!pid) return;
    const band = currentBand();
    const progress = Profiles.progress(pid);
    let pool = Object.keys(SKILLS).filter((k) =>
      SKILLS[k].band === band && isUnlocked(progress, k) && typeof Generators[k] === 'function'
    );
    if (!pool.length) pool = Object.keys(SKILLS).filter((k) =>
      isUnlocked(progress, k) && typeof Generators[k] === 'function'
    );
    if (!pool.length) pool = ['count_1_5'];

    const qs = [];
    let bag = shuffle(pool);
    let bi = 0;
    for (let i = 0; i < 6; i++) {
      if (bi >= bag.length) { bag = shuffle(pool); bi = 0; }
      const k = bag[bi++];
      const lvl = Math.max(1, Math.min(3, skillLevel(getSkill(progress, k)) || 1));
      const q = generateQuestion(k, { fast: band !== '3-5', level: lvl });
      if (q) { q.challengeLevel = lvl; qs.push(q); }
    }
    const beforeLevels = {};
    pool.forEach((k) => { beforeLevels[k] = skillLevel(getSkill(progress, k)); });

    S.session = {
      skillKey: qs[0]?.skillKey || 'count_1_5',
      level: 1,
      challenge: true,
      dailyMode: true,
      questions: qs,
      index: 0,
      answers: [],
      hintLevel: 0,
      answered: false,
      picked: null,
      beforeLevels,
      beforeLevel: 1
    };
    nav('play');
  }

  // ============================================================
  // 3) Spaced review queue
  // ============================================================
  function dueSkills(progress) {
    const now = Date.now();
    return Object.keys(SKILLS).filter((k) => {
      const s = getSkill(progress, k);
      if (skillLevel(s) < 1) return false;
      if (!s.lastSeen) return false;
      return (now - s.lastSeen) > 3 * DAY_MS;
    });
  }

  function startReview() {
    const pid = Profiles.activeId();
    if (!pid) return;
    const progress = Profiles.progress(pid);
    const due = dueSkills(progress);
    const mastered = Object.keys(SKILLS).filter((k) => skillLevel(getSkill(progress, k)) >= 1);
    let pool = due.length ? due : mastered;
    if (!pool.length) { toast('Master a skill first to unlock reviews.'); return; }
    pool = shuffle(pool).slice(0, 6);

    const qs = [];
    for (const k of pool) {
      const lvl = Math.min(2, Math.max(1, skillLevel(getSkill(progress, k))));
      const q = generateQuestion(k, { fast: true, level: lvl, distractor: true });
      if (q) { q.challengeLevel = lvl; qs.push(q); }
    }
    const beforeLevels = {};
    pool.forEach((k) => { beforeLevels[k] = skillLevel(getSkill(progress, k)); });

    S.session = {
      skillKey: qs[0]?.skillKey || 'count_1_5',
      level: 1,
      challenge: true,
      reviewMode: true,
      questions: qs,
      index: 0,
      answers: [],
      hintLevel: 0,
      answered: false,
      picked: null,
      beforeLevels,
      beforeLevel: 1
    };
    nav('play');
  }

  // ============================================================
  // 4) Placement test
  // ============================================================
  const PL_LADDERS = {
    '3-5': ['count_1_5', 'count_6_10', 'compare_5', 'bonds_5', 'add_5', 'sub_5', 'shapes_2d', 'bonds_10', 'make_10', 'count_11_20'],
    '6-7': ['bonds_5', 'bonds_10', 'make_10', 'doubles_10', 'near_doubles', 'count_on', 'add_20', 'sub_20', 'missing_num', 'times_tables'],
    '8-10': ['bonds_10', 'make_10', 'times_tables', 'division_facts', 'add_sub_100', 'rounding', 'fractions', 'frac_amount', 'percentages', 'algebra_basic']
  };

  let PL = null;

  function startPlacement() {
    const band = currentBand();
    const ladder = (PL_LADDERS[band] || PL_LADDERS['3-5'])
      .filter((k) => SKILLS[k] && typeof Generators[k] === 'function');
    if (!ladder.length) { toast('No placement skills available.'); return; }
    PL = { band, ladder, idx: 0, correct: 0, q: null, answered: false, picked: null, results: [], done: false, awarded: [] };
    plNextQuestion();
    nav('placement');
  }

  function plNextQuestion() {
    const p = PL;
    if (!p) return;
    if (p.idx >= p.ladder.length) { plFinish(); return; }
    const k = p.ladder[p.idx];
    const q = generateQuestion(k, { fast: true, level: 1 });
    if (!q) { p.idx++; plNextQuestion(); return; }
    q.skillKey = k;
    p.q = q;
    p.answered = false;
    p.picked = null;
  }

  function plAnswer(val) {
    const p = PL;
    if (!p || p.answered || !p.q) return;
    p.answered = true;
    p.picked = val;
    const ok = val === p.q.answer;
    p.results.push({ skillKey: p.q.skillKey, ok });
    if (ok) { p.correct++; Sound.correct(); haptic(10); }
    else { Sound.wrong(); }
    renderPlacement();
  }

  function plAdvance() {
    const p = PL;
    if (!p) return;
    p.idx++;
    if (p.idx >= p.ladder.length) { plFinish(); return; }
    plNextQuestion();
    renderPlacement();
  }

  function plFinish() {
    const p = PL;
    if (!p) return;
    p.done = true;
    const pid = Profiles.activeId();
    if (pid) {
      const progress = Profiles.progress(pid);
      const awarded = [];
      p.results.forEach((r) => {
        const s = getSkill(progress, r.skillKey);
        s.total++;
        s.lastSeen = Date.now();
        if (r.ok) {
          s.correct++;
          s.streak = Math.max(s.streak || 0, 3);
          s.mastered = true;
          if ((s.level || 0) < 1) s.level = 1;
          awarded.push(r.skillKey);
        } else {
          s.streak = 0;
          s.review = Math.max(s.review || 0, 1);
        }
      });
      Profiles.saveProgress(pid, progress);
      p.awarded = awarded;
    }
    renderPlacement();
  }

  function renderPlacement() {
    const app = $('#app');
    const p = PL;
    if (!p) return nav('home');

    if (p.done) {
      const awardNames = p.awarded.map((k) => `${LEVEL_MEDAL[1]} ${SKILLS[k].label}`);
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="home">←</button>
          <h1>Placement test</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">${p.correct >= 7 ? '🏆' : p.correct >= 4 ? '🌟' : '✨'}</div>
          <div class="question">${p.correct} / ${p.ladder.length} correct</div>
          <p class="subtitle">Placement complete</p>
          ${p.awarded.length
            ? `<div class="report-card"><h3>🥉 Bronze awarded</h3><p>${awardNames.join(' · ')}</p></div>`
            : `<div class="msg ok">Nice start — practice will build from here!</div>`}
          <button class="primary" data-nav="home">Start practising</button>
          <button class="secondary" id="ms5-pl-again">Take again</button>
        </main>`;
      document.getElementById('ms5-pl-again')?.addEventListener('click', () => startPlacement());
      return;
    }

    const q = p.q;
    if (!q) return nav('home');
    const opts = q.options.map((o) => {
      let cls = '';
      if (p.answered) {
        if (o.value === q.answer) cls = 'correct';
        else if (o.value === p.picked) cls = 'wrong';
      }
      return `<button class="opt-btn ${cls}" data-pl-opt="${o.value}" ${p.answered ? 'disabled' : ''}>${o.label}</button>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Placement test</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="progress-bar">
          ${p.ladder.map((_, i) => `<div class="progress-dot ${i < p.idx ? 'done' : i === p.idx ? 'current' : ''}"></div>`).join('')}
        </div>
        <div class="question">${q.prompt}</div>
        <div class="options">${opts}</div>
        ${p.answered ? `<div class="msg ${p.picked === q.answer ? 'ok' : 'try'}">${p.picked === q.answer ? 'Correct!' : 'Answer: ' + q.answer}</div>` : ''}
        ${p.answered ? `<button class="primary" id="ms5-pl-next">${p.idx + 1 >= p.ladder.length ? 'See result' : 'Next'}</button>` : ''}
      </main>`;
    document.getElementById('ms5-pl-next')?.addEventListener('click', plAdvance);
  }

  // ============================================================
  // 5) Micro-adaptivity: 2 wrongs in a row → auto hint
  // ============================================================
  const _origRecordAnswer = recordAnswer;
  recordAnswer = function (progress, key, correct, level = 1) {
    const res = _origRecordAnswer(progress, key, correct, level);
    try {
      const sess = (typeof S !== 'undefined') ? S.session : null;
      if (sess) {
        if (correct) {
          sess.msWrongStreak = 0;
        } else {
          sess.msWrongStreak = (sess.msWrongStreak || 0) + 1;
          if (sess.msWrongStreak >= 2) {
            sess.msWrongStreak = 0;
            sess.hintLevel = Math.max(sess.hintLevel || 0, 1);
            setTimeout(() => { try { toast('💡 Two in a row — here’s a hint'); } catch {} }, 60);
          }
        }
      }
    } catch {}
    return res;
  };

  // ============================================================
  // 6) Explain-it-back chips
  // ============================================================
  const STRATEGY_MAP = {
    make_10:         { choices: ['Make 10', 'Doubles', 'Count on'], correct: 'Make 10' },
    bonds_10:        { choices: ['Make 10', 'Doubles', 'Count on'], correct: 'Make 10' },
    bonds_20:        { choices: ['Make 10 & 20', 'Doubles', 'Count on'], correct: 'Make 10 & 20' },
    doubles_10:      { choices: ['Doubles', 'Make 10', 'Count on'], correct: 'Doubles' },
    doubles_20:      { choices: ['Doubles', 'Make 10', 'Count on'], correct: 'Doubles' },
    near_doubles:    { choices: ['Doubles', 'Make 10', 'Count on'], correct: 'Doubles' },
    count_on:        { choices: ['Count on', 'Make 10', 'Doubles'], correct: 'Count on' },
    rounding:        { choices: ['Round & adjust', 'Make 10', 'Count on'], correct: 'Round & adjust' },
    mul_tricks:      { choices: ['×10 trick', 'Doubles', 'Count on'], correct: '×10 trick' },
    arrays:          { choices: ['Equal groups', 'Doubles', 'Count on'], correct: 'Equal groups' },
    equal_groups:    { choices: ['Equal groups', 'Make 10', 'Count on'], correct: 'Equal groups' },
    times_tables:    { choices: ['Trick (×10±)', 'Doubles', 'Count on'], correct: 'Trick (×10±)' },
    complements_100: { choices: ['Make 10 & 100', 'Doubles', 'Count on'], correct: 'Make 10 & 100' }
  };

  function injectExplainChips(q, sess) {
    const map = STRATEGY_MAP[q.skillKey];
    if (!map) return;
    if (document.getElementById('ms5-explain')) return;
    const opts = document.querySelector('#app .options');
    if (!opts) return;
    const row = document.createElement('div');
    row.id = 'ms5-explain';
    row.className = 'ms5-explain';
    row.innerHTML = `
      <div class="ms5-explain-label">Which strategy will you use?</div>
      <div class="ms5-explain-chips">
        ${map.choices.map((c) => `<button type="button" class="ms5-chip" data-explain-choice="${c}">${c}</button>`).join('')}
      </div>`;
    opts.parentNode.insertBefore(row, opts);
    row.addEventListener('click', (e) => {
      const b = e.target.closest('[data-explain-choice]');
      if (!b) return;
      const choice = b.dataset.explainChoice;
      row.querySelectorAll('.ms5-chip').forEach((x) => x.classList.remove('correct', 'wrong'));
      if (choice === map.correct) {
        b.classList.add('correct');
        Sound.correct();
        toast('Great strategy!', 1200);
      } else {
        b.classList.add('wrong');
        Sound.wrong();
      }
    });
  }

  // ============================================================
  // 7) Accessibility (font size + dyslexia-friendly)
  // ============================================================
  function applyAccessibility() {
    const fs = Store._get('ms_fontsize') || 'normal';
    const dys = Store._get('ms_dyslexia') === '1';
    const html = document.documentElement;
    if (fs === 'normal') html.removeAttribute('data-ms-fontsize');
    else html.setAttribute('data-ms-fontsize', fs);
    if (dys) html.setAttribute('data-ms-dyslexia', '1');
    else html.removeAttribute('data-ms-dyslexia');
  }

  // ============================================================
  // 8) Worksheet + Weekly report
  // ============================================================
  let WS = null;
  let RP = null;

  function worksheetSkills(pid) {
    const progress = Profiles.progress(pid);
    const band = currentBand();
    const all = Object.keys(SKILLS).filter((k) => typeof Generators[k] === 'function' && k !== 'data_chart');
    const weak = all.filter((k) => {
      const s = getSkill(progress, k);
      return s.total > 0 && accuracyOf(s) < 80;
    });
    const bandSkills = all.filter((k) => SKILLS[k].band === band);
    const unlocked = all.filter((k) => isUnlocked(progress, k));
    const mastered = all.filter((k) => skillLevel(getSkill(progress, k)) >= 1);
    return [...new Set([...weak, ...bandSkills, ...unlocked, ...mastered])].slice(0, 4);
  }

  function startWorksheet() {
    const pid = Profiles.activeId();
    if (!pid) return;
    const profile = Profiles.get(pid);
    const band = profile?.band || '3-5';
    const skills = worksheetSkills(pid);
    const qs = [];
    for (const k of skills) {
      for (let i = 0; i < 3; i++) {
        const q = generateQuestion(k, { fast: true, level: 2 });
        if (q) qs.push({ skill: k, prompt: q.prompt, answer: q.answer });
      }
    }
    WS = { date: new Date(), profile, band, questions: qs.slice(0, 12) };
    nav('worksheet');
  }

  function renderWorksheet() {
    const app = $('#app');
    if (!WS) return nav('dashboard');
    const w = WS;
    const qs = w.questions.map((q, i) => `
      <div class="ms5-ws-q">
        <span class="ms5-ws-num">${i + 1}.</span>
        <span class="ms5-ws-prompt">${esc(q.prompt)}</span>
        <span class="ms5-ws-blank">______</span>
      </div>`).join('');
    const key = w.questions.map((q, i) => `<span>${i + 1}. <b>${esc(String(q.answer))}</b></span>`).join('');
    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="dashboard">←</button>
        <h1>Worksheet</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container ms5-print-area">
        <div class="ms5-ws-head">
          <h2>MathSprout Worksheet</h2>
          <p><b>${esc(w.profile.name)}</b> · ${BAND_LABEL[w.band] || ''} · ${w.date.toLocaleDateString()}</p>
        </div>
        <div class="ms5-ws-list">${qs}</div>
        <div class="ms5-ws-key">
          <h3>Answer key (parent / teacher)</h3>
          <div class="ms5-ws-key-list">${key}</div>
        </div>
        <div class="ms5-print-actions">
          <button class="primary" id="ms5-print-ws">🖨️ Print / Save as PDF</button>
          <button class="secondary" id="ms5-new-ws">New worksheet</button>
          <button class="secondary" data-nav="dashboard">Back to dashboard</button>
        </div>
      </main>`;
    document.getElementById('ms5-print-ws')?.addEventListener('click', () => window.print());
    document.getElementById('ms5-new-ws')?.addEventListener('click', () => startWorksheet());
  }

  function startReport() {
    const pid = Profiles.activeId();
    if (!pid) return;
    const profile = Profiles.get(pid);
    const progress = Profiles.progress(pid);
    const band = profile?.band || '3-5';
    const bandSkills = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
    const mastered = Object.keys(SKILLS).filter((k) => skillLevel(getSkill(progress, k)) >= 1);
    const masteredBand = bandSkills.filter((k) => skillLevel(getSkill(progress, k)) >= 1);
    let totalQ = 0, correctQ = 0;
    Object.values(progress).forEach((s) => { totalQ += s.total || 0; correctQ += s.correct || 0; });
    const mmData = (typeof MM !== 'undefined' && MM.data) ? MM.data(pid) : { best: {}, history: [] };
    const fzData = Store.getJSON('fz_' + pid, { plays: {}, best: {}, stars: {} });
    const dc = Daily.data(pid);
    RP = { profile, band, bandSkills, mastered, masteredBand, totalQ, correctQ, mmData, fzData, dc, date: new Date(), progress };
    nav('report');
  }

  function renderReport() {
    const app = $('#app');
    if (!RP) return nav('dashboard');
    const r = RP;
    const acc = r.totalQ === 0 ? 0 : Math.round((r.correctQ / r.totalQ) * 100);
    const weak = Object.keys(SKILLS).filter((k) => {
      const s = getSkill(r.progress, k);
      return s.total >= 3 && accuracyOf(s) < 70;
    });
    const mmBestRows = Object.keys(r.mmData.best).map((k) => {
      const label = k === 'mixed' ? 'Mixed' : (SKILLS[k]?.label || k);
      return `<li>${label}: <b>${r.mmData.best[k].best}</b></li>`;
    }).join('');
    const fzBestRows = Object.keys(r.fzData.best || {}).map((k) =>
      `<li>${k}: <b>${r.fzData.best[k]}</b></li>`
    ).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="dashboard">←</button>
        <h1>Weekly report</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container ms5-print-area">
        <div class="ms5-ws-head">
          <h2>MathSprout Weekly Report</h2>
          <p><b>${esc(r.profile.name)}</b> · ${BAND_LABEL[r.band] || ''} · ${r.date.toLocaleDateString()}</p>
        </div>
        <div class="ms5-report-grid">
          <div class="ms5-report-stat"><span>Skills mastered</span><b>${r.mastered.length}</b></div>
          <div class="ms5-report-stat"><span>Band mastered</span><b>${r.masteredBand.length}/${r.bandSkills.length}</b></div>
          <div class="ms5-report-stat"><span>Questions answered</span><b>${r.totalQ}</b></div>
          <div class="ms5-report-stat"><span>Overall accuracy</span><b>${acc}%</b></div>
          <div class="ms5-report-stat"><span>Daily streak</span><b>🔥 ${r.dc.streak || 0}</b></div>
          <div class="ms5-report-stat"><span>Challenges done</span><b>${r.dc.totalDone || 0}</b></div>
        </div>
        ${weak.length ? `
          <div class="report-card">
            <h3>Needs practice</h3>
            <p>${weak.map((k) => SKILLS[k].label).join(' · ')}</p>
          </div>` : ''}
        ${r.mastered.length ? `
          <div class="report-card">
            <h3>Mastered skills</h3>
            <p>${r.mastered.map((k) => `${LEVEL_MEDAL[skillLevel(getSkill(r.progress, k))]} ${SKILLS[k].label}`).join(' · ')}</p>
          </div>` : ''}
        ${mmBestRows ? `<div class="report-card"><h3>Minute Math bests</h3><ul class="ms5-report-list">${mmBestRows}</ul></div>` : ''}
        ${fzBestRows ? `<div class="report-card"><h3>Fun Zone bests</h3><ul class="ms5-report-list">${fzBestRows}</ul></div>` : ''}
        <div class="ms5-print-actions">
          <button class="primary" id="ms5-print-rp">🖨️ Print / Save as PDF</button>
          <button class="secondary" data-nav="dashboard">Back to dashboard</button>
        </div>
      </main>`;
    document.getElementById('ms5-print-rp')?.addEventListener('click', () => window.print());
  }

  // ============================================================
  // 9) Fun Zone: Balance the Scale, Pattern Bridge, 3-star goals
  // ============================================================
  function recordFZDirect(gameId, score) {
    const pid = Profiles.activeId();
    if (!pid) return { isBest: false, prevBest: 0 };
    const d = Store.getJSON('fz_' + pid, { plays: {}, best: {}, stars: {} });
    d.plays[gameId] = (d.plays[gameId] || 0) + 1;
    const prevBest = d.best[gameId] || 0;
    const isBest = score > prevBest;
    if (isBest) d.best[gameId] = score;
    d.stars[gameId] = Math.min(5, (d.stars[gameId] || 0) + 1);
    Store.setJSON('fz_' + pid, d);
    return { isBest, prevBest };
  }

  const STAR_GOALS = {
    bubble: [5, 10, 15],
    merge: [32, 64, 128],
    duel: [3, 4, 5],
    ttt: [10, 50, 100],
    dice: [40, 80, 120],
    snake: [10, 30, 50],
    scale: [10, 30, 50],
    pattern: [10, 30, 50]
  };

  function starThresholds(gameId) {
    if (gameId === 'memory') {
      const b = currentBand();
      if (b === '3-5') return [20, 30, 40];
      if (b === '6-7') return [35, 50, 60];
      return [55, 70, 80];
    }
    return STAR_GOALS[gameId] || null;
  }

  function starsFor(gameId, score) {
    const th = starThresholds(gameId);
    if (!th) return 0;
    let n = 0;
    th.forEach((t) => { if ((score || 0) >= t) n++; });
    return n;
  }

  function starsBlock(gameId, score) {
    const th = starThresholds(gameId) || [];
    const n = starsFor(gameId, score);
    return `
      <div class="ms5-stars-row">
        ${th.map((t, i) => `<span class="ms5-star ${i < n ? 'on' : ''}">⭐ <small>${t}</small></span>`).join('')}
      </div>`;
  }

  // ---------- Balance the Scale ----------
  let SCALE = null;
  const SCALE_ROUNDS = 5;

  function scaleConfig() {
    const b = currentBand();
    if (b === '3-5') return { weights: [1, 2, 3, 5], min: 3, max: 10 };
    if (b === '6-7') return { weights: [1, 2, 5, 10], min: 5, max: 20 };
    return { weights: [1, 2, 5, 10, 20], min: 10, max: 50 };
  }

  function startScale() {
    SCALE = { round: 1, rounds: SCALE_ROUNDS, score: 0, target: 0, pan: [], phase: 'play', result: null, endInfo: null };
    scaleNewRound();
    nav('fzScale');
  }

  function scaleNewRound() {
    const s = SCALE;
    if (!s) return;
    s.cfg = scaleConfig();
    s.target = rng(s.cfg.min, s.cfg.max);
    s.pan = [];
  }

  function scaleSum() {
    return SCALE ? SCALE.pan.reduce((a, b) => a + b, 0) : 0;
  }

  function scaleAdd(w) {
    const s = SCALE;
    if (!s || s.phase !== 'play') return;
    const cur = scaleSum();
    if (cur + w > s.target) {
      Sound.wrong();
      toast('Too heavy! Undo or reset.', 1400);
      return;
    }
    s.pan.push(w);
    Sound.beep(480 + w * 12, 0.05);
    if (cur + w === s.target) {
      s.score += 10;
      Sound.correct();
      haptic(12);
      s.round++;
      if (s.round > s.rounds) { scaleFinish(); return; }
      scaleNewRound();
    }
    renderScale();
  }

  function scaleFinish() {
    const s = SCALE;
    if (!s) return;
    s.phase = 'end';
    s.result = recordFZDirect('scale', s.score);
    s.endInfo = { points: s.score, emoji: s.score >= 50 ? '🏆' : s.score >= 30 ? '🌟' : '✨' };
    Sound.beep(880, 0.15);
    renderScale();
  }

  function renderScale() {
    const app = $('#app');
    const s = SCALE;
    if (!s) return nav('funzone');
    if (s.phase === 'end') {
      const res = s.result || { isBest: false, prevBest: 0 };
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Balance the Scale</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">${s.endInfo?.emoji || '✨'}</div>
          <div class="question">${s.score} points</div>
          <p class="subtitle">5 rounds complete</p>
          ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
          ${starsBlock('scale', s.score)}
          <button class="primary" id="ms5-scale-again">Play again</button>
          <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
        </main>`;
      document.getElementById('ms5-scale-again')?.addEventListener('click', () => { SCALE = null; startScale(); });
      return;
    }

    const sum = scaleSum();
    const chips = s.pan.length
      ? s.pan.map((w) => `<span class="ms5-weight-chip">${w}</span>`).join('')
      : '<span class="ms5-pan-empty">empty</span>';
    const tray = s.cfg.weights.map((w) => `<button class="ms5-weight-btn" data-scale-add="${w}">${w}</button>`).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Balance the Scale</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="ms5-scale-hud"><span>Round ${s.round}/${s.rounds}</span><span>Score: <b>${s.score}</b></span></div>
        <div class="ms5-scale">
          <div class="ms5-pan left"><div class="ms5-pan-label">Target</div><div class="ms5-pan-weight">${s.target}</div></div>
          <div class="ms5-scale-mid">⚖️</div>
          <div class="ms5-pan right ${sum === s.target ? 'balanced' : ''}">
            <div class="ms5-pan-label">Your side (${sum})</div>
            <div class="ms5-pan-chips">${chips}</div>
          </div>
        </div>
        <div class="ms5-weight-tray">
          ${tray}
          <button class="ms5-weight-btn undo" data-scale-undo>↶ Undo</button>
          <button class="ms5-weight-btn reset" data-scale-reset>Reset</button>
        </div>
        <p class="fz-tip">Tap weights to make both sides balance.</p>
      </main>`;
  }

  // ---------- Pattern Bridge ----------
  let PAT = null;
  const PATTERN_ROUNDS = 5;

  function makePatternRound() {
    const b = currentBand();
    if (b === '3-5') {
      const shapes = ['🔵', '🔴', '🟡', '🟢', '🟣'];
      const kind = pick(['AB', 'AAB', 'ABC']);
      let seq;
      if (kind === 'AB') {
        const a = pick(shapes); let c = pick(shapes); while (c === a) c = pick(shapes);
        seq = [a, c, a, c, a];
      } else if (kind === 'AAB') {
        const a = pick(shapes); let c = pick(shapes); while (c === a) c = pick(shapes);
        seq = [a, a, c, a, a];
      } else {
        const pool = shuffle(shapes).slice(0, 3);
        seq = [pool[0], pool[1], pool[2], pool[0], pool[1]];
      }
      const answer = seq[4];
      const shown = seq.slice(0, 4);
      const others = shuffle(shapes.filter((x) => x !== answer)).slice(0, 2);
      return { shown, answer, options: shuffle([answer, ...others]) };
    }
    let step, start;
    if (b === '6-7') {
      step = pick([1, 2, 3, 5, 10]);
      start = rng(1, 12);
    } else {
      step = pick([3, 4, 6, 7, 9, 12]);
      start = rng(2, 20);
    }
    const seq = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
    const answer = seq[4];
    const shown = seq.slice(0, 4);
    const wrongs = shuffle([answer + step, answer - step, answer + 1, answer - 2].filter((v) => v !== answer && v >= 0)).slice(0, 2);
    return { shown, answer, options: shuffle([answer, ...wrongs]) };
  }

  function startPattern() {
    PAT = { round: 1, rounds: PATTERN_ROUNDS, score: 0, phase: 'play', locked: false, roundData: makePatternRound(), result: null, endInfo: null };
    nav('fzPattern');
  }

  function patAnswer(idx) {
    const p = PAT;
    if (!p || p.phase !== 'play' || p.locked) return;
    const val = p.roundData.options[idx];
    if (String(val) === String(p.roundData.answer)) {
      p.locked = true;
      p.score += 10;
      Sound.correct();
      haptic(12);
      const target = document.getElementById('ms5-pat-target');
      if (target) { target.textContent = String(val); target.classList.add('correct'); }
      setTimeout(() => {
        if (!PAT || PAT !== p) return;
        p.round++;
        p.locked = false;
        if (p.round > p.rounds) { patFinish(); return; }
        p.roundData = makePatternRound();
        renderPattern();
      }, 500);
    } else {
      Sound.wrong();
      const target = document.getElementById('ms5-pat-target');
      if (target) {
        target.classList.add('wrong');
        setTimeout(() => target.classList.remove('wrong'), 300);
      }
    }
  }

  function patFinish() {
    const p = PAT;
    if (!p) return;
    p.phase = 'end';
    p.result = recordFZDirect('pattern', p.score);
    p.endInfo = { points: p.score, emoji: p.score >= 50 ? '🏆' : p.score >= 30 ? '🌟' : '✨' };
    Sound.beep(880, 0.15);
    renderPattern();
  }

  function renderPattern() {
    const app = $('#app');
    const p = PAT;
    if (!p) return nav('funzone');
    if (p.phase === 'end') {
      const res = p.result || { isBest: false, prevBest: 0 };
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Pattern Bridge</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">${p.endInfo?.emoji || '✨'}</div>
          <div class="question">${p.score} points</div>
          <p class="subtitle">5 bridges crossed</p>
          ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
          ${starsBlock('pattern', p.score)}
          <button class="primary" id="ms5-pat-again">Play again</button>
          <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
        </main>`;
      document.getElementById('ms5-pat-again')?.addEventListener('click', () => { PAT = null; startPattern(); });
      return;
    }

    const shown = p.roundData.shown;
    const stones = shown.map((v) => `<div class="ms5-stone">${esc(String(v))}</div>`).join('')
      + `<div class="ms5-stone target" id="ms5-pat-target">?</div>`;
    const opts = p.roundData.options.map((v, i) =>
      `<button class="opt-btn ms5-pat-opt" data-pat-opt="${i}">${esc(String(v))}</button>`
    ).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Pattern Bridge</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="ms5-scale-hud"><span>Round ${p.round}/${p.rounds}</span><span>Score: <b>${p.score}</b></span></div>
        <p class="subtitle">What comes next in the pattern?</p>
        <div class="ms5-river">${stones}</div>
        <div class="options">${opts}</div>
        <p class="fz-tip">Tap the right answer to cross the river.</p>
      </main>`;
  }

  // ---------- Fun Zone grid: add 2 games + goals ----------
  function ensureFZ5Cards() {
    if (S.screen !== 'funzone') return;
    const grid = document.querySelector('.fz-grid');
    if (!grid) return;
    const pid = Profiles.activeId();
    const d = Store.getJSON('fz_' + pid, { plays: {}, best: {}, stars: {} });
    const games = [
      { id: 'scale',   icon: '⚖️', title: 'Balance the Scale', desc: 'Weigh weights to balance the scale' },
      { id: 'pattern', icon: '🪨', title: 'Pattern Bridge',    desc: 'Complete the pattern to cross the river' }
    ];
    games.forEach((g) => {
      if (grid.querySelector(`[data-ms5-fz="${g.id}"]`)) return;
      const best = d.best[g.id];
      const plays = d.plays[g.id] || 0;
      const btn = document.createElement('button');
      btn.className = 'fz-game-card';
      btn.type = 'button';
      btn.dataset.ms5Fz = g.id;
      btn.innerHTML = `
        <span class="fz-game-icon">${g.icon}</span>
        <div class="fz-game-info">
          <div class="fz-game-title">${g.title}</div>
          <div class="fz-game-desc">${g.desc}</div>
          <div class="fz-game-meta">${best !== undefined ? 'Best: ' + best : 'Not played yet'} · ${plays} play${plays === 1 ? '' : 's'}</div>
        </div>
        <span class="skill-badge">▶</span>`;
      grid.appendChild(btn);
    });
  }

  function enhanceFunZone() {
    if (S.screen !== 'funzone') return;
    ensureFZ5Cards();
    const grid = document.querySelector('.fz-grid');
    if (!grid) return;
    const pid = Profiles.activeId();
    const d = Store.getJSON('fz_' + pid, { plays: {}, best: {}, stars: {} });
    grid.querySelectorAll('.fz-game-card').forEach((card) => {
      const id = card.dataset.fzGame || card.dataset.fz2Game || card.dataset.ms5Fz;
      if (!id) return;
      const th = starThresholds(id);
      if (!th) return;
      const best = d.best[id] || 0;
      const n = starsFor(id, best);
      const info = card.querySelector('.fz-game-info');
      if (!info) return;
      let line = info.querySelector('.ms5-goal-line');
      if (!line) {
        line = document.createElement('div');
        line.className = 'ms5-goal-line';
        info.appendChild(line);
      }
      line.innerHTML = `${'⭐'.repeat(n)}${'☆'.repeat(Math.max(0, 3 - n))} <span class="ms5-goal-th">${th.join(' · ')}</span>`;
    });
  }

  // ============================================================
  // 10) Home, Dashboard, Settings injections
  // ============================================================
  function injectPhase5Home() {
    if (S.screen !== 'home') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;
    document.getElementById('ms5-home-block')?.remove();
    const pid = Profiles.activeId();
    if (!pid) return;

    const progress = Profiles.progress(pid);
    const totalAttempts = Object.values(progress).reduce((a, s) => a + (s.total || 0), 0);
    const due = dueSkills(progress);
    const dc = Daily.data(pid);
    const today = Daily.todayStr();
    const doneToday = dc.lastDay === today;

    const cards = [];
    cards.push(`
      <button class="ms5-card ${doneToday ? 'done' : ''}" data-ms5-daily>
        <span class="ms5-card-icon">🗓️</span>
        <div>
          <div class="ms5-card-title">Daily challenge ${doneToday ? '· Done ✓' : ''}</div>
          <div class="ms5-card-desc">${dc.streak > 0 ? `🔥 ${dc.streak}-day streak` : 'Play today’s 6-question mix'}${doneToday ? ' · come back tomorrow' : ''}</div>
        </div>
      </button>`);

    if (due.length) {
      cards.push(`
        <button class="ms5-card warn" data-ms5-review>
          <span class="ms5-card-icon">🔁</span>
          <div>
            <div class="ms5-card-title">Review ${due.length} due skill${due.length > 1 ? 's' : ''}</div>
            <div class="ms5-card-desc">Spaced review keeps skills sharp</div>
          </div>
        </button>`);
    }

    if (totalAttempts === 0) {
      cards.push(`
        <button class="ms5-card" data-ms5-placement>
          <span class="ms5-card-icon">🎓</span>
          <div>
            <div class="ms5-card-title">Take a 2-minute placement test</div>
            <div class="ms5-card-desc">Find your starting level</div>
          </div>
        </button>`);
    }

    const block = document.createElement('div');
    block.id = 'ms5-home-block';
    block.className = 'ms5-highlights';
    block.innerHTML = cards.join('');
    const anchor = main.querySelector('.install-card') || main.querySelector('.profile-bar');
    if (anchor) anchor.insertAdjacentElement('afterend', block);
    else main.prepend(block);
  }

  function injectDashboardExtras() {
    if (S.screen !== 'dashboard') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;
    document.getElementById('ms5-dash-print')?.remove();
    const sec = document.createElement('div');
    sec.id = 'ms5-dash-print';
    sec.innerHTML = `
      <h2 class="section-title">Printables</h2>
      <div class="install-settings-card ms-update-card">
        <button class="secondary" data-ms5-worksheet>🖨️ Generate worksheet</button>
        <button class="secondary" data-ms5-report>📄 Print weekly report</button>
      </div>`;
    main.prepend(sec);
  }

  function injectSettingsExtras() {
    if (S.screen !== 'settings') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;
    document.getElementById('ms5-settings')?.remove();
    const fs = Store._get('ms_fontsize') || 'normal';
    const dys = Store._get('ms_dyslexia') === '1';
    const eb = Store._get('ms_explainback') === '1';
    const sec = document.createElement('div');
    sec.id = 'ms5-settings';
    sec.innerHTML = `
      <h2 class="section-title">Accessibility</h2>
      <div class="install-settings-card ms-update-card">
        <p class="ms-update-meta">Text size</p>
        <div class="band-pills" id="ms5-fs-pills">
          ${[['normal', 'Normal'], ['large', 'Large'], ['xlarge', 'Extra large']].map(([v, l]) =>
            `<button class="band-pill ${fs === v ? 'selected' : ''}" data-ms5-fs="${v}">${l}</button>`).join('')}
        </div>
        <div class="toggle-row" style="margin-top:8px">
          <div>Dyslexia-friendly font</div>
          <button class="toggle ${dys ? 'on' : ''}" id="ms5-dys"></button>
        </div>
      </div>

      <h2 class="section-title">Learning</h2>
      <div class="install-settings-card ms-update-card">
        <div class="toggle-row">
          <div>Explain-it-back mode<br><span class="ms5-sub">Show a strategy choice before solving</span></div>
          <button class="toggle ${eb ? 'on' : ''}" id="ms5-eb"></button>
        </div>
        <button class="secondary" id="ms5-placement-btn" style="margin-top:8px">🎓 Take placement test</button>
      </div>`;
    main.appendChild(sec);
  }

  // ============================================================
  // 11) Render wrappers
  // ============================================================
  const _origRender = render;
  render = function () {
    switch (S.screen) {
      case 'placement': return renderPlacement();
      case 'worksheet': return renderWorksheet();
      case 'report': return renderReport();
      case 'fzScale': return renderScale();
      case 'fzPattern': return renderPattern();
      default: {
        _origRender();
        try {
          if (S.screen === 'funzone') enhanceFunZone();
          if (S.screen === 'home') injectPhase5Home();
          if (S.screen === 'dashboard') injectDashboardExtras();
          if (S.screen === 'settings') injectSettingsExtras();
        } catch (e) { console.warn('phase5 post-render', e); }
        return;
      }
    }
  };

  const _origRenderPlay = renderPlay;
  renderPlay = function () {
    _origRenderPlay();
    try {
      if (S.screen !== 'play' || !S.session) return;
      const sess = S.session;
      if (sess.dailyMode || sess.reviewMode) {
        const h1 = document.querySelector('#app .header h1');
        if (h1) h1.textContent = sess.dailyMode ? 'Daily challenge' : 'Review';
        const back = document.querySelector('#app .header .back');
        if (back) back.dataset.nav = 'home';
      }
      if (Store._get('ms_explainback') === '1' && !sess.answered) {
        const q = sess.questions[sess.index];
        if (q) injectExplainChips(q, sess);
      }
    } catch (e) { console.warn('phase5 renderPlay wrap', e); }
  };

  const _origRenderSessionEnd = renderSessionEnd;
  renderSessionEnd = function () {
    const sess = S.session;
    if (sess && (sess.dailyMode || sess.reviewMode)) {
      const app = $('#app');
      const correct = sess.answers.filter((a) => a.correct).length;
      const total = sess.answers.length;
      let streak = 0, best = 0;
      sess.answers.forEach((a) => {
        if (a.correct) { streak++; best = Math.max(best, streak); } else streak = 0;
      });
      const pid = Profiles.activeId();
      let dc = null;
      if (sess.dailyMode) dc = Daily.markDone(pid);
      const emoji = total > 0 && correct >= total ? '🏆' : correct >= total * 0.7 ? '🌟' : '✨';
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="home">←</button>
          <h1>${sess.dailyMode ? 'Daily challenge' : 'Review'}</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">${emoji}</div>
          <div class="question">${correct} / ${total} correct</div>
          ${sess.dailyMode
            ? `<p class="subtitle">${dc && dc.streak > 1 ? '🔥 ' + dc.streak + '-day streak!' : 'Come back tomorrow for another mix'}</p>`
            : `<p class="subtitle">Best streak: ${best}</p>`}
          ${total > 0 && correct === total ? `<div class="msg ok">Perfect score!</div>` : ''}
          <button class="primary" data-nav="home">Home</button>
          <button class="secondary" id="ms5-again-btn">${sess.dailyMode ? 'Play again' : 'Review again'}</button>
        </main>`;
      document.getElementById('ms5-again-btn')?.addEventListener('click', () => {
        if (sess.dailyMode) startDaily(); else startReview();
      });
      return;
    }
    return _origRenderSessionEnd();
  };

  const _origRenderDashboard = renderDashboard;
  renderDashboard = function () {
    _origRenderDashboard();
    try { injectDashboardExtras(); } catch {}
  };

  const _origRenderSettings = renderSettings;
  renderSettings = function () {
    _origRenderSettings();
    try { injectSettingsExtras(); } catch {}
  };

  // ============================================================
  // 12) Delegated clicks
  // ============================================================
  document.addEventListener('click', (e) => {
    const closest = (sel) => (e.target && e.target.closest) ? e.target.closest(sel) : null;

    if (closest('[data-ms5-daily]')) { startDaily(); return; }
    if (closest('[data-ms5-review]')) { startReview(); return; }
    if (closest('[data-ms5-placement]')) { startPlacement(); return; }
    if (closest('[data-ms5-worksheet]')) { startWorksheet(); return; }
    if (closest('[data-ms5-report]')) { startReport(); return; }

    const fzCard = closest('[data-ms5-fz]');
    if (fzCard) {
      const id = fzCard.dataset.ms5Fz;
      if (id === 'scale') startScale();
      else if (id === 'pattern') startPattern();
      return;
    }

    if (closest('[data-scale-add]')) {
      scaleAdd(Number(closest('[data-scale-add]').dataset.scaleAdd));
      return;
    }
    if (closest('[data-scale-undo]')) {
      if (SCALE && SCALE.pan.length) { SCALE.pan.pop(); renderScale(); }
      return;
    }
    if (closest('[data-scale-reset]')) {
      if (SCALE) { SCALE.pan = []; renderScale(); }
      return;
    }

    if (closest('[data-pat-opt]')) {
      patAnswer(Number(closest('[data-pat-opt]').dataset.patOpt));
      return;
    }

    if (closest('[data-pl-opt]')) {
      const p = PL;
      if (!p || !p.q) return;
      const raw = closest('[data-pl-opt]').dataset.plOpt;
      const val = typeof p.q.answer === 'number' ? Number(raw) : raw;
      plAnswer(val);
      return;
    }

    const fsBtn = closest('[data-ms5-fs]');
    if (fsBtn) {
      Store._set('ms_fontsize', fsBtn.dataset.ms5Fs);
      applyAccessibility();
      render();
      return;
    }
    if (closest('#ms5-dys')) {
      const on = Store._get('ms_dyslexia') !== '1';
      Store._set('ms_dyslexia', on ? '1' : '0');
      applyAccessibility();
      render();
      return;
    }
    if (closest('#ms5-eb')) {
      const on = Store._get('ms_explainback') !== '1';
      Store._set('ms_explainback', on ? '1' : '0');
      toast(on ? 'Explain-it-back on' : 'Explain-it-back off');
      render();
      return;
    }
    if (closest('#ms5-placement-btn')) {
      if (confirm('Take the placement test? It may award Bronze medals for skills you already know.')) {
        startPlacement();
      }
      return;
    }
  });

  // ============================================================
  // 13) Hash routing + boot
  // ============================================================
  function handleHashRoute() {
    const h = (location.hash || '').replace('#', '').toLowerCase();
    if (!h) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    const pid = Profiles.activeId();
    if (h === 'minutemath') nav('minuteSetup');
    else if (h === 'funzone') nav('funzone');
    else if (h === 'playground') nav('playground');
    else if (h === 'daily') {
      if (pid) startDaily();
      else nav('home');
    }
  }

  applyAccessibility();
  setTimeout(handleHashRoute, 200);
  try { if (typeof render === 'function') render(); } catch {}
})();


/* ============================================================
   MathSprout — Phase 6: Adaptive Diagnostic Assessment
   Replaces placement test. Moves from Settings → Home.
   Loads after phase5.js
   ============================================================ */

(function () {
  if (window._msPhase6Loaded) return;
  window._msPhase6Loaded = true;
  console.log('Phase 6 — Diagnostic loaded');

  // ---------- Skill difficulty (1=easiest … 6=hardest) ----------
  const DIAG_SKILL_LEVEL = {
    // Level 1–2 (early 3–5)
    count_1_5: 1, count_6_10: 2, compare_5: 1, add_5: 1, sub_5: 1, shapes_2d: 1,
    one_more_less: 2, count_11_20: 2, bonds_5: 2,
    // Level 3–4 (late 3–5 / 6–7)
    bonds_10: 3, make_10: 3, doubles_10: 3, count_on: 3, equal_groups: 3,
    halves_quarters: 3, place_value_100: 3, time_oclock: 3, money_coins: 3, tally_chart: 3,
    near_doubles: 4, add_20: 4, sub_20: 4, missing_num: 4, doubles_20: 4,
    bonds_20: 4, sharing: 4, fractions: 4, area_perim: 4, rounding: 4, arrays: 4, place_value: 4,
    // Level 5–6 (8–10)
    times_tables: 5, division_facts: 5, add_sub_100: 5, frac_equiv: 5, frac_amount: 5,
    decimals_money: 5, percentages: 5, round_100: 5, angles_sym: 5, data_chart: 5,
    negatives: 5, factors_multiples: 5, time_duration: 5, measure_conv: 5, mul_tricks: 5,
    complements_100: 5, bodmas: 6, algebra_basic: 6
  };

  // ---------- Strands ----------
  const DIAG_STRANDS = {
    number:    ['count_1_5', 'count_6_10', 'count_11_20', 'one_more_less', 'compare_5', 'place_value', 'place_value_100', 'negatives', 'rounding', 'round_100'],
    add_sub:   ['bonds_5', 'bonds_10', 'bonds_20', 'add_5', 'sub_5', 'add_20', 'sub_20', 'count_on', 'make_10', 'doubles_10', 'doubles_20', 'near_doubles', 'add_sub_100', 'complements_100', 'missing_num'],
    mul_div:   ['equal_groups', 'sharing', 'arrays', 'times_tables', 'mul_tricks', 'division_facts', 'factors_multiples'],
    fractions: ['halves_quarters', 'fractions', 'frac_equiv', 'frac_amount', 'decimals_money', 'percentages'],
    algebra:   ['bodmas', 'algebra_basic'],
    geometry:  ['shapes_2d', 'angles_sym', 'area_perim', 'measure_conv'],
    data_time: ['money_coins', 'time_oclock', 'time_duration', 'tally_chart', 'data_chart']
  };

  const DIAG_STRAND_LABEL = {
    number:    'Counting & Place Value',
    add_sub:   'Add & Subtract',
    mul_div:   'Multiply & Divide',
    fractions: 'Fractions & Decimals',
    algebra:   'Algebra & Order',
    geometry:  'Geometry & Measure',
    data_time: 'Data, Money & Time'
  };

  const OVERALL_LABELS = {
    1: { label: 'Building foundations', tip: 'Start with the earliest skills and build up slowly.' },
    2: { label: 'Developing skills',    tip: 'Practise current-band skills a bit more before moving on.' },
    3: { label: 'On track',             tip: 'Ready for the next band — try Challenge mode too.' },
    4: { label: 'Secure',               tip: 'Strong across strands — use Minute Math for speed.' },
    5: { label: 'Advanced',             tip: 'Move to the next age band or try the trick library.' }
  };

  const STRAND_LABEL_LEVEL = ['', 'Needs support', 'Developing', 'Secure', 'Advanced'];

  // ---------- Helpers ----------
  function diagPid() { return Profiles.activeId(); }

  function diagLevelRangeForBand(band) {
    if (band === '3-5') return [1, 4];
    if (band === '6-7') return [2, 5];
    return [3, 6];
  }

  function diagEligibleSkills(band) {
    const [lo, hi] = diagLevelRangeForBand(band);
    const strandSkills = new Set();
    Object.values(DIAG_STRANDS).forEach((arr) => arr.forEach((k) => strandSkills.add(k)));
    return Object.keys(SKILLS).filter((k) => {
      if (typeof Generators[k] !== 'function') return false;
      if (!strandSkills.has(k)) return false;
      const lvl = DIAG_SKILL_LEVEL[k] || 3;
      return lvl >= lo && lvl <= hi;
    });
  }

  function loadDiagResult() {
    const pid = diagPid();
    if (!pid) return null;
    return Store.getJSON('diag_' + pid, null);
  }

  function saveDiagResult(r) {
    const pid = diagPid();
    if (!pid) return;
    Store.setJSON('diag_' + pid, r);
  }

  // ---------- State ----------
  const DIAG = {
    phase: 'intro',        // 'intro' | 'question' | 'result'
    band: null,
    eligible: [],
    level: 3,
    attempts: [],
    current: null,
    maxQuestions: 12,
    result: null
  };

  function resetDiag(band) {
    DIAG.phase = 'intro';
    DIAG.band = band;
    DIAG.eligible = diagEligibleSkills(band);
    DIAG.level = 3;
    DIAG.attempts = [];
    DIAG.current = null;
    DIAG.result = null;
  }

  function startDiagnostic() {
    const pid = diagPid();
    if (!pid) return nav('home');
    const band = Profiles.get(pid)?.band || '3-5';
    resetDiag(band);
    nav('diagnostic');
  }

  // ---------- Selection ----------
  function diagPickNext() {
    const d = DIAG;
    const used = new Set(d.attempts.map((a) => a.skill));
    const available = d.eligible.filter((k) => !used.has(k));
    if (!available.length) return null;

    const strandCounts = {};
    Object.keys(DIAG_STRANDS).forEach((s) => {
      strandCounts[s] = d.attempts.filter((a) => a.strand === s).length;
    });

    const availableStrands = Object.keys(DIAG_STRANDS).filter((s) =>
      DIAG_STRANDS[s].some((k) => available.includes(k))
    );
    if (!availableStrands.length) return null;

    const minCount = Math.min(...availableStrands.map((s) => strandCounts[s]));
    const underTested = availableStrands.filter((s) => strandCounts[s] === minCount);

    let best = null;
    let bestDiff = Infinity;
    for (const strand of underTested) {
      for (const k of DIAG_STRANDS[strand]) {
        if (!available.includes(k)) continue;
        const lvl = DIAG_SKILL_LEVEL[k] || 3;
        const diff = Math.abs(lvl - d.level);
        if (diff < bestDiff) {
          bestDiff = diff;
          best = { skill: k, strand, level: lvl };
        }
      }
    }
    return best;
  }

  function diagAskNext() {
    const pick = diagPickNext();
    if (!pick) { diagFinish(); return; }
    const q = generateQuestion(pick.skill, { fast: DIAG.band !== '3-5' });
    if (!q || !q.options || !q.options.some((o) => o.value === q.answer)) {
      DIAG.attempts.push({ skill: pick.skill, strand: pick.strand, level: pick.level, correct: false, skipped: true });
      diagAskNext();
      return;
    }
    DIAG.current = {
      skill: pick.skill,
      strand: pick.strand,
      level: pick.level,
      q,
      answered: false,
      picked: null
    };
    renderDiagnostic();
  }

  function diagAnswer(val) {
    const d = DIAG;
    if (!d.current || d.current.answered) return;
    const q = d.current.q;
    const ok = val === q.answer;
    d.current.answered = true;
    d.current.picked = val;
    d.attempts.push({
      skill: d.current.skill,
      strand: d.current.strand,
      level: d.current.level,
      correct: ok
    });
    if (ok) { Sound.correct(); haptic(10); } else { Sound.wrong(); }
    if (ok) d.level = Math.min(6, d.level + 1);
    else d.level = Math.max(1, d.level - 1);

    renderDiagnostic();

    const delay = DIAG.band === '3-5' ? 1400 : 1050;
    setTimeout(() => {
      if (S.screen !== 'diagnostic' || DIAG.phase !== 'question') return;
      if (!DIAG.current || !DIAG.current.answered) return;
      diagAdvance();
    }, delay);
  }

  function diagAdvance() {
    if (S.screen !== 'diagnostic' || DIAG.phase !== 'question') return;
    if (!DIAG.current || !DIAG.current.answered) return;
    if (DIAG.attempts.length >= DIAG.maxQuestions || diagShouldStop()) {
      diagFinish();
      return;
    }
    diagAskNext();
  }

  function diagShouldStop() {
    const a = DIAG.attempts;
    if (a.length >= DIAG.maxQuestions) return true;
    if (a.length >= 3) {
      const last3 = a.slice(-3);
      if (last3.every((x) => x.correct && x.level >= 6)) return true;
      if (last3.every((x) => !x.correct && x.level <= 1)) return true;
    }
    if (a.length >= 8) {
      const tested = new Set(a.map((x) => x.strand)).size;
      const availableStrands = Object.keys(DIAG_STRANDS).filter((s) =>
        DIAG_STRANDS[s].some((k) => DIAG.eligible.includes(k))
      ).length;
      if (tested >= Math.min(5, availableStrands)) return true;
    }
    return false;
  }

  // ---------- Result ----------
  function diagFinish() {
    const d = DIAG;
    const answers = d.attempts.filter((a) => !a.skipped);

    const tail = answers.slice(-5);
    const avgLevel = tail.length
      ? tail.reduce((s, x) => s + x.level, 0) / tail.length
      : 0;

    let overall = 3;
    if (avgLevel < 2) overall = 1;
    else if (avgLevel < 3) overall = 2;
    else if (avgLevel < 4) overall = 3;
    else if (avgLevel < 5) overall = 4;
    else overall = 5;

    const perStrand = {};
    Object.keys(DIAG_STRANDS).forEach((s) => {
      const att = answers.filter((a) => a.strand === s);
      if (!att.length) {
        perStrand[s] = { level: 0, label: 'Not tested', correct: 0, total: 0 };
        return;
      }
      const correct = att.filter((a) => a.correct);
      const avgCorrect = correct.length
        ? correct.reduce((sum, x) => sum + x.level, 0) / correct.length
        : 0;

      let lvl;
      if (correct.length === 0) lvl = 1;
      else if (avgCorrect < 2.5) lvl = 2;
      else if (avgCorrect < 4) lvl = 3;
      else lvl = 4;

      perStrand[s] = { level: lvl, label: STRAND_LABEL_LEVEL[lvl], correct: correct.length, total: att.length };
    });

    // Award bronze for skills answered correctly
    const pid = diagPid();
    const progress = Profiles.progress(pid);
    const awarded = [];
    answers.forEach((a) => {
      if (!a.correct) return;
      const s = getSkill(progress, a.skill);
      if ((s.level || 0) < 1) {
        s.level = 1;
        s.mastered = true;
        if ((s.streak || 0) < 3) s.streak = 3;
        awarded.push(a.skill);
      }
      s.total++;
      s.correct++;
      s.lastSeen = Date.now();
    });
    Profiles.saveProgress(pid, progress);

    // Weakest tested strand
    let weakest = null;
    let weakestLvl = 999;
    Object.keys(perStrand).forEach((s) => {
      const info = perStrand[s];
      if (!info.total) return;
      if (info.level < weakestLvl) {
        weakestLvl = info.level;
        weakest = s;
      }
    });

    const result = {
      date: Date.now(),
      band: d.band,
      overall,
      overallLabel: OVERALL_LABELS[overall].label,
      overallTip: OVERALL_LABELS[overall].tip,
      perStrand,
      awarded,
      weakest,
      attempts: answers.length,
      correctCount: answers.filter((a) => a.correct).length
    };
    saveDiagResult(result);
    d.result = result;
    d.phase = 'result';
    renderDiagnostic();
  }

  // ---------- Render ----------
  function renderDiagnostic() {
    if (DIAG.phase === 'intro') return renderDiagIntro();
    if (DIAG.phase === 'result') return renderDiagResult();
    return renderDiagQuestion();
  }

  function renderDiagIntro() {
    const app = $('#app');
    const d = DIAG;
    const profile = Profiles.get(diagPid());
    const strands = Object.keys(DIAG_STRANDS).filter((s) =>
      DIAG_STRANDS[s].some((k) => d.eligible.includes(k))
    );

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Diagnostic</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="ms6-intro">
          <div class="ms6-intro-icon">📋</div>
          <h2 class="ms6-intro-title">Maths diagnostic</h2>
          <p class="ms6-intro-desc">${esc(profile?.name || 'Your child')} will answer about ${d.maxQuestions} adaptive questions. Each question adjusts to their level to find exactly what they know.</p>
          <div class="ms6-intro-facts">
            <div>⏱️ About 3–4 minutes</div>
            <div>📈 Adapts to level</div>
            <div>🏅 Awards Bronze for what's already known</div>
            <div>📊 Reports per strand</div>
          </div>
          <div class="ms6-intro-strands">
            <div class="ms6-intro-strands-label">What's covered</div>
            <div class="ms6-intro-strands-list">
              ${strands.map((s) => `<span class="ms6-strand-pill">${DIAG_STRAND_LABEL[s]}</span>`).join('')}
            </div>
          </div>
          <button class="primary" id="ms6-start">Start assessment</button>
          <button class="secondary" data-nav="home">Not now</button>
        </div>
      </main>
    `;
    document.getElementById('ms6-start')?.addEventListener('click', () => {
      DIAG.phase = 'question';
      diagAskNext();
    });
  }

  function renderDiagQuestion() {
    const app = $('#app');
    const d = DIAG;
    const cur = d.current;
    if (!cur) { diagFinish(); return; }
    const q = cur.q;
    const total = d.maxQuestions;
    const done = d.attempts.length;

    const opts = q.options.map((o) => {
      let cls = '';
      let icon = '';
      if (cur.answered) {
        if (o.value === q.answer) { cls = 'correct'; icon = '<span class="icon">✓</span>'; }
        else if (o.value === cur.picked) { cls = 'wrong'; icon = '<span class="icon">↻</span>'; }
      }
      return `<button class="opt-btn ${cls}" data-diag-opt="${o.value}" ${cur.answered ? 'disabled' : ''}>${icon}${o.label}</button>`;
    }).join('');

    const visualHtml = q.visual && q.visual.type !== 'none'
      ? `<div class="visual-wrap">${renderVisual(q.visual)}</div>` : '';

    app.innerHTML = `
      <header class="header">
        <button class="back" id="ms6-quit">←</button>
        <h1>Diagnostic</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="ms6-q-progress">
          <div class="ms6-q-progress-bar"><div class="ms6-q-progress-fill" style="width:${Math.min(100, (done / total) * 100)}%"></div></div>
          <span class="ms6-q-progress-text">${done + (cur.answered ? 0 : 1)} / ${total}</span>
        </div>
        <div class="ms6-q-strand">${DIAG_STRAND_LABEL[cur.strand] || ''}</div>
        <div class="question">${q.prompt}</div>
        <button class="voice-btn" id="ms6-read">🔊 Read aloud</button>
        ${visualHtml}
        <div class="options">${opts}</div>
        ${cur.answered
          ? `<div class="msg ${cur.picked === q.answer ? 'ok' : 'try'}">${cur.picked === q.answer ? 'Correct!' : 'Not quite — answer: ' + q.answer}</div>`
          : ''}
        ${cur.answered ? `<button class="primary" id="ms6-next">Next</button>` : ''}
      </main>
    `;

    try { attachInteractive(q.visual); } catch {}
    document.getElementById('ms6-read')?.addEventListener('click', () => Voice.speak(q.voice || q.prompt));
    document.getElementById('ms6-quit')?.addEventListener('click', () => {
      if (d.attempts.length === 0 || confirm('Stop the assessment? Progress will be lost.')) {
        DIAG.phase = 'intro';
        nav('home');
      }
    });
    document.getElementById('ms6-next')?.addEventListener('click', diagAdvance);
  }

  function renderDiagResult() {
    const app = $('#app');
    const r = DIAG.result;
    if (!r) return nav('home');

    const emojis = { 1: '🌱', 2: '🌿', 3: '🌟', 4: '🏆', 5: '🚀' };
    const barClassFor = (lvl) => ({ 1: 'bad', 2: 'warn', 3: 'accent', 4: 'ok' }[lvl] || 'accent');
    const pctFor = (lvl) => ({ 1: 25, 2: 50, 3: 75, 4: 100 }[lvl] || 0);

    const strandRows = Object.keys(DIAG_STRANDS).map((s) => {
      const info = r.perStrand[s];
      if (!info.total) return '';
      const barClass = barClassFor(info.level);
      return `
        <div class="ms6-strand-row">
          <div class="ms6-strand-row-top">
            <span class="ms6-strand-name">${DIAG_STRAND_LABEL[s]}</span>
            <span class="ms6-strand-label ms6-strand-${barClass}">${info.label}</span>
          </div>
          <div class="ms6-strand-bar">
            <div class="ms6-strand-fill ms6-strand-fill-${barClass}" style="width:${pctFor(info.level)}%"></div>
          </div>
          <div class="ms6-strand-count">${info.correct}/${info.total} correct</div>
        </div>`;
    }).join('');

    const awardedNames = r.awarded.map((k) => SKILLS[k]?.label || k);
    const weakLabel = r.weakest ? DIAG_STRAND_LABEL[r.weakest] : null;

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Diagnostic result</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="ms6-result-hero">
          <div class="mm-end-emoji">${emojis[r.overall] || '✨'}</div>
          <div class="ms6-result-title">${r.overallLabel}</div>
          <p class="subtitle">${r.correctCount} / ${r.attempts} correct</p>
          <div class="report-card" style="text-align:left;margin-top:12px">
            <p>${r.overallTip}</p>
          </div>
        </div>

        <div class="ms6-result-section">
          <div class="ms6-section-label">Strands</div>
          ${strandRows || '<p class="subtitle">No strands tested.</p>'}
        </div>

        ${weakLabel ? `
          <div class="report-card">
            <h3>Focus next</h3>
            <p>${weakLabel} — practise a few questions to lift this strand.</p>
          </div>` : ''}

        ${r.awarded.length ? `
          <div class="ms6-result-section">
            <div class="ms6-section-label">🥉 Bronze awarded</div>
            <div class="ms6-award-list">
              ${awardedNames.map((n) => `<span class="ms6-award-pill">🥉 ${esc(n)}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        <button class="primary" data-nav="home">Start practising</button>
        <button class="secondary" id="ms6-retake">Retake assessment</button>
      </main>
    `;
    document.getElementById('ms6-retake')?.addEventListener('click', () => startDiagnostic());
  }

  // ---------- Home / Settings DOM patches ----------
  function patchHome() {
    if (S.screen !== 'home') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;

    // Remove old placement card from Phase 5
    main.querySelectorAll('[data-ms5-placement]').forEach((el) => el.remove());

    // Remove existing diagnostic card (re-add below)
    document.getElementById('ms6-diag-card')?.remove();

    const pid = diagPid();
    if (!pid) return;

    const last = loadDiagResult();
    const card = document.createElement('button');
    card.id = 'ms6-diag-card';
    card.type = 'button';
    card.className = 'ms5-card ms6-diag-card' + (last ? ' done' : '');
    card.innerHTML = last
      ? `
        <span class="ms5-card-icon">📋</span>
        <div>
          <div class="ms5-card-title">Diagnostic · ${last.overallLabel}</div>
          <div class="ms5-card-desc">Last taken ${new Date(last.date).toLocaleDateString()} · tap to retake</div>
        </div>`
      : `
        <span class="ms5-card-icon">📋</span>
        <div>
          <div class="ms5-card-title">Diagnostic assessment</div>
          <div class="ms5-card-desc">~${DIAG.maxQuestions} adaptive questions · find your level</div>
        </div>`;
    card.addEventListener('click', () => startDiagnostic());

    const block = document.getElementById('ms5-home-block');
    if (block) block.prepend(card);
    else {
      const profileBar = main.querySelector('.profile-bar');
      if (profileBar) profileBar.insertAdjacentElement('afterend', card);
      else main.prepend(card);
    }
  }

  function patchSettings() {
    if (S.screen !== 'settings') return;
    const btn = document.getElementById('ms5-placement-btn');
    if (btn) btn.remove();
  }

  // ---------- Wrap render ----------
  const _origRender = render;
  render = function () {
    if (S.screen === 'diagnostic') return renderDiagnostic();

    if (S.screen === 'placement') {
      // Old entry point → redirect to diagnostic intro
      const pid = diagPid();
      if (!pid) { S.screen = 'home'; return; }
      if (!DIAG.band || DIAG.phase === 'intro') {
        const band = Profiles.get(pid)?.band || '3-5';
        resetDiag(band);
      }
      S.screen = 'diagnostic';
      return renderDiagnostic();
    }

    _origRender();
    try {
      patchHome();
      patchSettings();
    } catch (e) {
      console.warn('phase6 post-render error', e);
    }
  };

  // ---------- Capture-phase click handler ----------
  document.addEventListener('click', (e) => {
    const closest = (sel) => (e.target && e.target.closest) ? e.target.closest(sel) : null;

    // Intercept any leftover old placement button
    if (closest('[data-ms5-placement]')) {
      e.preventDefault();
      e.stopImmediatePropagation();
      startDiagnostic();
      return;
    }

    const diagOpt = closest('[data-diag-opt]');
    if (diagOpt && S.screen === 'diagnostic') {
      const d = DIAG;
      if (!d.current || d.current.answered) return;
      const raw = diagOpt.dataset.diagOpt;
      const val = typeof d.current.q.answer === 'number' ? Number(raw) : raw;
      diagAnswer(val);
    }
  }, true);

  // Boot
  try { if (typeof render === 'function') render(); } catch {}
})();


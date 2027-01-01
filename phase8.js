/* ============================================================
   MathSprout — Phase 8 (Top 12 Roadmap)
   Leitner SRS + Decay, Keypad, Worked Solutions, PNG/Splash,
   Charts + CSV, Streak Calendar + Badges, Bingo, Number Line
   Hunter, i18n, Self-test, Boss Battle, Learning Paths
   ============================================================ */

(function () {
  if (window._msPhase8Loaded) return;
  window._msPhase8Loaded = true;
  console.log('Phase 8 loaded');

  const DAY = 86400000;
  const pidNow = () => (typeof Profiles !== 'undefined' ? Profiles.activeId() : null);

  // ============================================================
  // 10) i18n (English, Spanish, Hindi, Malayalam)
  // ============================================================
  const I18N = {
    en: {
      appTitle: 'MathSprout',
      practice: 'Practice skills', practiceSub: 'Adaptive, mastery-based',
      nextSteps: 'Next steps', nextStepsSub: 'Challenge, badges & certificate',
      minuteMath: 'Minute math', minuteMathSub: 'second fluency drill',
      trickLib: 'Trick library', trickLibSub: 'See why tricks work',
      dashboard: 'Parent dashboard', dashboardSub: 'Progress & activities',
      settings: 'Settings', settingsSub: 'Theme, profiles, voice, backup',
      funZone: 'Fun Zone', funZoneSub: 'Maths games & challenges',
      paths: 'Learning paths', pathsSub: 'Step-by-step journeys',
      boss: 'Boss Challenge', bossSub: 'Defeat the maths monster',
      badges: 'Badge book', badgesSub: 'Stickers & streak calendar',
      insights: 'Insights', insightsSub: 'Charts & CSV export',
      diagnostic: 'Diagnostic assessment', diagnosticSub: 'Find your exact level',
      daily: 'Daily challenge', dailySub: '6 mixed questions',
      readAloud: 'Read aloud', next: 'Next', finish: 'Finish', home: 'Home',
      correct: 'Correct!', notQuite: 'Not quite — answer:', showSolution: 'Show full solution',
      playAgain: 'Play again', back: 'Back', start: 'Start'
    },
    es: {
      appTitle: 'MathSprout',
      practice: 'Practicar habilidades', practiceSub: 'Adaptativo, por dominio',
      nextSteps: 'Siguientes pasos', nextStepsSub: 'Retos, medallas y certificado',
      minuteMath: 'Minuto matemático', minuteMathSub: 'segundos de fluidez',
      trickLib: 'Trucos matemáticos', trickLibSub: 'Mira por qué funcionan',
      dashboard: 'Panel de padres', dashboardSub: 'Progreso y actividades',
      settings: 'Ajustes', settingsSub: 'Tema, perfiles, voz, copia',
      funZone: 'Zona divertida', funZoneSub: 'Juegos y retos',
      paths: 'Rutas de aprendizaje', pathsSub: 'Viajes paso a paso',
      boss: 'Reto del jefe', bossSub: 'Vence al monstruo matemático',
      badges: 'Libro de insignias', badgesSub: 'Calendario y pegatinas',
      insights: 'Estadísticas', insightsSub: 'Gráficas y exportar CSV',
      diagnostic: 'Evaluación diagnóstica', diagnosticSub: 'Encuentra tu nivel',
      daily: 'Reto diario', dailySub: '6 preguntas mixtas',
      readAloud: 'Leer en voz alta', next: 'Siguiente', finish: 'Terminar', home: 'Inicio',
      correct: '¡Correcto!', notQuite: 'Casi — respuesta:', showSolution: 'Ver solución completa',
      playAgain: 'Jugar otra vez', back: 'Atrás', start: 'Empezar'
    },
    hi: {
      appTitle: 'MathSprout',
      practice: 'कौशल अभ्यास', practiceSub: 'अनुकूली, महारत आधारित',
      nextSteps: 'अगले कदम', nextStepsSub: 'चुनौती, पदक और प्रमाणपत्र',
      minuteMath: 'मिनट गणित', minuteMathSub: 'सेकंड फ्लुएंसी ड्रिल',
      trickLib: 'ट्रिक पुस्तकालय', trickLibSub: 'देखें ट्रिक कैसे काम करती हैं',
      dashboard: 'अभिभावक डैशबोर्ड', dashboardSub: 'प्रगति और गतिविधियाँ',
      settings: 'सेटिंग्स', settingsSub: 'थीम, प्रोफ़ाइल, आवाज़, बैकअप',
      funZone: 'मज़ा क्षेत्र', funZoneSub: 'गणित खेल और चुनौतियाँ',
      paths: 'सीखने के रास्ते', pathsSub: 'क्रमिक यात्राएँ',
      boss: 'बॉस चुनौती', bossSub: 'गणित राक्षस को हराएँ',
      badges: 'बैज पुस्तक', badgesSub: 'स्टिकर और स्ट्रीक कैलेंडर',
      insights: 'इनसाइट्स', insightsSub: 'चार्ट और CSV निर्यात',
      diagnostic: 'निदान मूल्यांकन', diagnosticSub: 'अपना स्तर जानें',
      daily: 'दैनिक चुनौती', dailySub: '6 मिश्रित प्रश्न',
      readAloud: 'पढ़कर सुनाएँ', next: 'अगला', finish: 'समाप्त', home: 'होम',
      correct: 'सही!', notQuite: 'लगभग — उत्तर:', showSolution: 'पूरा समाधान देखें',
      playAgain: 'फिर खेलें', back: 'पीछे', start: 'शुरू करें'
    },
    ml: {
      appTitle: 'MathSprout',
      practice: 'കഴിവുകൾ പരിശീലിക്കുക', practiceSub: 'പ്രവർത്തനക്ഷമം, മാസ്റ്ററി അടിസ്ഥാനം',
      nextSteps: 'അടുത്ത ഘട്ടങ്ങൾ', nextStepsSub: 'വെല്ലുവിളികൾ, മെഡലുകൾ, സർട്ടിഫിക്കറ്റ്',
      minuteMath: 'മിനിറ്റ് ഗണിതം', minuteMathSub: 'സെക്കൻഡ് ഫ്ലൂവൻസി ഡ്രിൽ',
      trickLib: 'ട്രിക്ക് ലൈബ്രറി', trickLibSub: 'ട്രിക്കുകൾ എങ്ങനെ പ്രവർത്തിക്കുന്നു',
      dashboard: 'രക്ഷിതാവിന്റെ ഡാഷ്ബോർഡ്', dashboardSub: 'പുരോഗതിയും പ്രവർത്തനങ്ങളും',
      settings: 'ക്രമീകരണങ്ങൾ', settingsSub: 'തീം, പ്രൊഫൈലുകൾ, ശബ്ദം, ബാക്കപ്പ്',
      funZone: 'ഫൺ സോൺ', funZoneSub: 'ഗണിത കളികളും വെല്ലുവിളികളും',
      paths: 'പഠന പാതകൾ', pathsSub: 'ഘട്ടം ഘട്ടമായുള്ള യാത്രകൾ',
      boss: 'ബോസ് വെല്ലുവിളി', bossSub: 'ഗണിത രാക്ഷസനെ തോൽപ്പിക്കുക',
      badges: 'ബാഡ്ജ് ബുക്ക്', badgesSub: 'സ്റ്റിക്കറുകളും സ്ട്രീക്ക് കലണ്ടറും',
      insights: 'ഇൻസൈറ്റുകൾ', insightsSub: 'ചാർട്ടുകളും CSV എക്സ്പോർട്ടും',
      diagnostic: 'ഡയഗ്നോസ്റ്റിക് വിലയിരുത്തൽ', diagnosticSub: 'നിങ്ങളുടെ നിലവാരം കണ്ടെത്തുക',
      daily: 'ദൈനംദിന വെല്ലുവിളി', dailySub: '6 മിശ്രിത ചോദ്യങ്ങൾ',
      readAloud: 'വായിച്ചു കേൾപ്പിക്കുക', next: 'അടുത്തത്', finish: 'പൂർത്തിയാക്കുക', home: 'ഹോം',
      correct: 'ശരി!', notQuite: 'ഏകദേശം ശരി — ഉത്തരം:', showSolution: 'പൂർണ്ണ പരിഹാരം കാണുക',
      playAgain: 'വീണ്ടും കളിക്കുക', back: 'പിന്നോട്ട്', start: 'ആരംഭിക്കുക'
    }
     fr: {
  appTitle: 'MathSprout',
  practice: 'Pratiquer les compétences', practiceSub: 'Adaptatif, basé sur la maîtrise',
  nextSteps: 'Étapes suivantes', nextStepsSub: 'Défis, médailles et certificat',
  minuteMath: 'Maths minute', minuteMathSub: 'secondes de fluidité',
  trickLib: 'Astuces mathématiques', trickLibSub: 'Voir pourquoi ça marche',
  dashboard: 'Tableau de bord parent', dashboardSub: 'Progrès et activités',
  settings: 'Paramètres', settingsSub: 'Thème, profils, voix, sauvegarde',
  funZone: 'Espace jeux', funZoneSub: 'Jeux et défis maths',
  paths: 'Parcours d’apprentissage', pathsSub: 'Étapes guidées',
  boss: 'Défi du Boss', bossSub: 'Battre le monstre des maths',
  badges: 'Livre des badges', badgesSub: 'Autocollants et calendrier de série',
  insights: 'Statistiques', insightsSub: 'Graphiques et export CSV',
  diagnostic: 'Évaluation diagnostique', diagnosticSub: 'Trouver ton niveau',
  daily: 'Défi du jour', dailySub: '6 questions mixtes',
  readAloud: 'Lire à voix haute', next: 'Suivant', finish: 'Terminer', home: 'Accueil',
  correct: 'Bravo !', notQuite: 'Presque — réponse :', showSolution: 'Voir la solution complète',
  playAgain: 'Rejouer', back: 'Retour', start: 'Commencer'
}
  };

  let LANG = Store._get('ms_lang') || 'en';
  if (!I18N[LANG]) LANG = 'en';
  const t = (k) => (I18N[LANG] && I18N[LANG][k]) || I18N.en[k] || k;

  // ============================================================
  // 1) True Leitner Spaced Repetition + Mastery Decay
  // ============================================================
  const LEITNER_INTERVALS = [0, 1, 3, 7, 14, 30]; // days by box 1..5

  function ensureLeitner(progress, key) {
    const s = getSkill(progress, key);
    if (s.box === undefined) s.box = s.mastered ? 2 : 0;
    if (s.nextDue === undefined) s.nextDue = 0;
    if (s.needsReview === undefined) s.needsReview = false;
    return s;
  }

  function applyMasteryDecay() {
    const pid = pidNow();
    if (!pid) return;
    const progress = Profiles.progress(pid);
    const now = Date.now();
    let changed = false;
    Object.keys(SKILLS).forEach((k) => {
      const s = ensureLeitner(progress, k);
      if ((s.level || 0) > 1 && s.lastSeen && (now - s.lastSeen) > 30 * DAY) {
        s.level = Math.max(1, s.level - 1);
        s.streak = 0;
        s.needsReview = true;
        s.box = 1;
        s.nextDue = now;
        changed = true;
      }
    });
    if (changed) Profiles.saveProgress(pid, progress);
  }

  const _origRecordAnswer = recordAnswer;
  recordAnswer = function (progress, key, correct, level = 1) {
    const res = _origRecordAnswer(progress, key, correct, level);
    const s = ensureLeitner(progress, key);
    const now = Date.now();
    if (correct) {
      s.box = Math.min(5, Math.max(1, (s.box || 0) + 1));
      s.needsReview = false;
      s.nextDue = now + LEITNER_INTERVALS[s.box] * DAY;
    } else {
      s.box = 1;
      s.nextDue = now + DAY;
      s.needsReview = true;
    }
    return res;
  };

  function leitnerDueList(progress) {
    const now = Date.now();
    return Object.keys(SKILLS).filter((k) => {
      const s = ensureLeitner(progress, k);
      if ((s.level || 0) < 1) return false;
      return s.needsReview || (s.nextDue && s.nextDue <= now);
    });
  }

  function startLeitnerReview() {
    const pid = pidNow();
    if (!pid) return;
    const progress = Profiles.progress(pid);
    let due = leitnerDueList(progress);
    if (!due.length) {
      due = Object.keys(SKILLS).filter((k) => skillLevel(getSkill(progress, k)) >= 1);
    }
    if (!due.length) { toast('Master a skill first.'); return; }
    const pool = shuffle(due).slice(0, 6);
    const qs = pool.map((k) => {
      const lvl = Math.max(1, Math.min(3, skillLevel(getSkill(progress, k)) || 1));
      const q = generateQuestion(k, { fast: true, level: lvl, distractor: true });
      if (q) q.challengeLevel = lvl;
      return q;
    }).filter(Boolean);
    if (!qs.length) { toast('No review questions available.'); return; }

    S.session = {
      skillKey: qs[0].skillKey,
      level: 1,
      challenge: true,
      reviewMode: true,
      leitnerReview: true,
      questions: qs,
      index: 0,
      answers: [],
      hintLevel: 0,
      answered: false,
      picked: null,
      beforeLevels: {},
      beforeLevel: 1
    };
    nav('play');
  }

  // ============================================================
  // 3) Fill-in-the-blank / Numeric Keypad
  // ============================================================
  function answerMode() {
    return Store._get('ms_answer_mode') || 'choice'; // choice | mix | keypad
  }

  function shouldUseKeypad(q) {
    if (typeof q.answer !== 'number') return false;
    const m = answerMode();
    if (m === 'keypad') return true;
    if (m === 'mix') return Math.random() < 0.35;
    return false;
  }

  // Keypad state
  let KP = { active: false, value: '', answered: false };

  function renderKeypad(q, sess) {
    const val = KP.value || '';
    const done = sess.answered;
    return `
      <div class="p8-kp-wrap" id="p8-kp-wrap">
        <div class="p8-kp-display ${done ? (sess.picked === q.answer ? 'ok' : 'bad') : ''}">
          ${val || '<span class="p8-kp-placeholder">?</span>'}
        </div>
        <div class="p8-kp-grid">
          ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" class="p8-kp-btn" data-kp="${n}" ${done ? 'disabled' : ''}>${n}</button>`).join('')}
          <button type="button" class="p8-kp-btn fn" data-kp="clear" ${done ? 'disabled' : ''}>C</button>
          <button type="button" class="p8-kp-btn" data-kp="0" ${done ? 'disabled' : ''}>0</button>
          <button type="button" class="p8-kp-btn fn" data-kp="back" ${done ? 'disabled' : ''}>⌫</button>
        </div>
        <button type="button" class="primary p8-kp-submit" id="p8-kp-submit" ${done || !val ? 'disabled' : ''}>✓ Submit</button>
      </div>`;
  }

  function kpPress(key) {
    if (KP.answered) return;
    if (key === 'clear') KP.value = '';
    else if (key === 'back') KP.value = KP.value.slice(0, -1);
    else if (/^\d$/.test(key)) {
      if (KP.value.length < 5) KP.value += key;
    }
    try { render(); } catch {}
  }

  function kpSubmit() {
    const sess = S.session;
    if (!sess || sess.answered || KP.answered) return;
    const q = sess.questions[sess.index];
    if (!q || KP.value === '') return;
    const parsed = Number(KP.value);
    KP.answered = true;
    // Reuse normal answer pipeline by simulating option click
    const qLevel = q.challengeLevel || sess.level || 1;
    const correct = parsed === q.answer;
    sess.answered = true;
    sess.picked = parsed;
    sess.answers.push({ correct, skill: q.skillKey, level: qLevel });
    const progress = Profiles.progress(pidNow());
    recordAnswer(progress, q.skillKey, correct, qLevel);
    Profiles.saveProgress(pidNow(), progress);
    if (correct) { Sound.correct(); haptic(15); } else { Sound.wrong(); }
    render();
  }

  // ============================================================
  // 4) Worked Solution Modal
  // ============================================================
  function openSolutionModal(q) {
    let root = document.getElementById('modal-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'modal-root';
      document.body.appendChild(root);
    }
    const steps = (q.hints || ['Answer: ' + q.answer]).map((h, i) =>
      `<div class="p8-sol-step"><span class="p8-sol-num">${i + 1}</span><span>${esc(h)}</span></div>`
    ).join('');
    const visualHtml = q.visual && q.visual.type !== 'none'
      ? `<div class="visual-wrap" style="margin:10px 0">${renderVisual(q.visual)}</div>` : '';
    root.innerHTML = `
      <div class="modal-backdrop" id="p8-sol-backdrop">
        <div class="modal p8-sol-modal">
          <h2>Worked solution</h2>
          <p class="p8-sol-prompt">${esc(q.prompt)}</p>
          ${visualHtml}
          <div class="p8-sol-steps">${steps}</div>
          <div class="p8-sol-ans">Answer: <b>${esc(String(q.answer))}</b></div>
          <button class="primary" id="p8-sol-close">Got it</button>
        </div>
      </div>`;
    const close = () => { root.innerHTML = ''; };
    document.getElementById('p8-sol-close')?.addEventListener('click', close);
    document.getElementById('p8-sol-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'p8-sol-backdrop') close();
    });
  }

  // Wrap renderPlay to inject keypad + solution button + hint buttons
  const _origRenderPlay = renderPlay;
  renderPlay = function () {
    _origRenderPlay();
    try {
      if (S.screen !== 'play' || !S.session) return;
      const sess = S.session;
      if (sess.index >= sess.questions.length) return;
      const q = sess.questions[sess.index];
      if (!q) return;

      // Keypad replacement
      const useKP = q._useKeypad !== undefined ? q._useKeypad : (q._useKeypad = shouldUseKeypad(q));
      if (useKP) {
        if (!sess.answered) { KP.active = true; KP.answered = false; }
        const optsEl = document.querySelector('#app .options');
        if (optsEl) {
          const holder = document.createElement('div');
          holder.innerHTML = renderKeypad(q, sess);
          optsEl.replaceWith(holder.firstElementChild);
          if (sess.answered) KP.answered = true;
        }
      } else {
        KP.active = false;
      }

      // Add "Show full solution" button when answered wrong or on hint
      const main = document.querySelector('#app main.container');
      if (main && sess.answered) {
        if (!document.getElementById('p8-sol-btn')) {
          const btn = document.createElement('button');
          btn.id = 'p8-sol-btn';
          btn.className = 'secondary';
          btn.type = 'button';
          btn.textContent = '📖 ' + t('showSolution');
          btn.addEventListener('click', () => openSolutionModal(q));
          const nextBtn = document.getElementById('next-btn');
          if (nextBtn && nextBtn.parentNode) nextBtn.parentNode.insertBefore(btn, nextBtn);
          else main.appendChild(btn);
        }
      }

      // i18n read aloud / next labels
      const ra = document.getElementById('say-again');
      if (ra) ra.textContent = '🔊 ' + t('readAloud');
      const nb = document.getElementById('next-btn');
      if (nb && !nb.dataset.p8T) {
        nb.dataset.p8T = '1';
        const isLast = sess.index + 1 >= sess.questions.length;
        nb.textContent = isLast ? t('finish') : t('next');
      }
    } catch (e) { console.warn('p8 renderPlay', e); }
  };

  // ============================================================
  // 6) Dynamic PNG icons + iOS splash
  // ============================================================
  function ensurePngIconsAndSplash() {
    if (window._msPngDone) return;
    window._msPngDone = true;
    try {
      // Build PNG touch icon from SVG via canvas
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = 512; c.height = 512;
          c.getContext('2d').drawImage(img, 0, 0, 512, 512);
          const png = c.toDataURL('image/png');
          let link = document.querySelector('link[rel="apple-touch-icon"][data-p8]');
          if (!link) {
            link = document.createElement('link');
            link.rel = 'apple-touch-icon';
            link.setAttribute('data-p8', '1');
            document.head.appendChild(link);
          }
          link.href = png;
        } catch {}
      };
      img.src = 'icons/icon-512.svg';

      // Add mobile-web-app-capable if missing
      if (!document.querySelector('meta[name="mobile-web-app-capable"]')) {
        const m = document.createElement('meta');
        m.name = 'mobile-web-app-capable';
        m.content = 'yes';
        document.head.appendChild(m);
      }
    } catch {}
  }

  // ============================================================
  // 7) Progress-over-time charts + daily log + CSV export
  // ============================================================
  const DailyLog = {
    key(pid) { return 'log_' + pid; },
    get(pid) { return Store.getJSON(this.key(pid), {}); },
    save(pid, d) { Store.setJSON(this.key(pid), d); },
    today() {
      const d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    add(pid, questions, correct) {
      if (!pid) return;
      const d = this.get(pid);
      const day = this.today();
      if (!d[day]) d[day] = { q: 0, c: 0 };
      d[day].q += questions;
      d[day].c += correct;
      this.save(pid, d);
    }
  };

  // Hook recordAnswer to log daily question
  const _origRecordAnswer2 = recordAnswer;
  recordAnswer = function (progress, key, correct, level = 1) {
    const res = _origRecordAnswer2(progress, key, correct, level);
    try { DailyLog.add(pidNow(), 1, correct ? 1 : 0); } catch {}
    return res;
  };

  function lastNDays(n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * DAY);
      out.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
    }
    return out;
  }

  function svgAccuracyChart(log, days) {
    const vals = days.map((d) => {
      const e = log[d];
      return e && e.q > 0 ? Math.round((e.c / e.q) * 100) : null;
    });
    const W = 320, H = 130, pad = 24;
    const points = [];
    vals.forEach((v, i) => {
      if (v === null) return;
      const x = pad + (i / Math.max(1, days.length - 1)) * (W - pad * 2);
      const y = H - pad - (v / 100) * (H - pad * 2);
      points.push({ x, y, v });
    });
    const poly = points.map((p) => `${p.x},${p.y}`).join(' ');
    const dots = points.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="var(--accent)"/>`).join('');
    const grid = [0, 50, 100].map((g) => {
      const y = H - pad - (g / 100) * (H - pad * 2);
      return `<line x1="${pad}" y1="${y}" x2="${W - pad}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 3"/>
              <text x="4" y="${y + 4}" font-size="9" fill="var(--muted)">${g}%</text>`;
    }).join('');
    return `
      <svg viewBox="0 0 ${W} ${H}" class="p8-chart-svg">
        ${grid}
        ${points.length > 1 ? `<polyline points="${poly}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>` : ''}
        ${dots}
      </svg>`;
  }

  function exportCSV() {
    const profiles = Profiles.list();
    const rows = [['profile', 'band', 'skill', 'level', 'mastered', 'total', 'correct', 'accuracy_pct', 'leitner_box', 'needs_review']];
    profiles.forEach((p) => {
      const prog = Profiles.progress(p.id);
      Object.keys(SKILLS).forEach((k) => {
        const s = getSkill(prog, k);
        if (!s.total && !s.level) return;
        rows.push([
          p.name, p.band, k, s.level || 0, s.mastered ? 1 : 0,
          s.total || 0, s.correct || 0, accuracyOf(s),
          s.box || 0, s.needsReview ? 1 : 0
        ]);
      });
    });
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mathsprout-progress.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('CSV exported');
  }

  function renderInsights() {
    const app = $('#app');
    const pid = pidNow();
    const profile = Profiles.get(pid);
    if (!profile) return nav('home');
    const log = DailyLog.get(pid);
    const days = lastNDays(14);
    const prog = Profiles.progress(pid);

    const stuck = Object.keys(SKILLS).filter((k) => {
      const s = getSkill(prog, k);
      return s.total >= 3 && accuracyOf(s) < 65;
    });
    const fast = Object.keys(SKILLS).filter((k) => {
      const s = getSkill(prog, k);
      return s.total >= 5 && accuracyOf(s) >= 90;
    });

    const totalToday = log[DailyLog.today()] || { q: 0, c: 0 };
    let weekQ = 0;
    lastNDays(7).forEach((d) => { if (log[d]) weekQ += log[d].q; });

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="dashboard">←</button>
        <h1>Insights</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <p class="subtitle">${esc(profile.name)} · ${BAND_LABEL[profile.band] || ''}</p>
        <div class="ms5-report-grid">
          <div class="ms5-report-stat"><span>Today</span><b>${totalToday.q} Qs</b></div>
          <div class="ms5-report-stat"><span>This week</span><b>${weekQ} Qs</b></div>
        </div>
        <div class="report-card">
          <h3>Accuracy — last 14 days</h3>
          ${svgAccuracyChart(log, days)}
        </div>
        ${stuck.length ? `<div class="report-card"><h3>Stuck skills (&lt;65%)</h3><p>${stuck.map((k) => SKILLS[k].label).join(' · ')}</p></div>` : ''}
        ${fast.length ? `<div class="report-card"><h3>Fast facts (&gt;90%)</h3><p>${fast.map((k) => SKILLS[k].label).join(' · ')}</p></div>` : ''}
        <button class="primary" id="p8-csv-btn">⬇️ Export progress CSV</button>
        <button class="secondary" data-nav="dashboard">Back to dashboard</button>
      </main>`;
    document.getElementById('p8-csv-btn')?.addEventListener('click', exportCSV);
  }

  // ============================================================
  // 8) Streak Calendar + Badge Book
  // ============================================================
  const BADGES = [
    { id: 'first_q',    icon: '🌱', title: 'First steps',      desc: 'Answer your first question',     check: (p) => totalQs(p) >= 1 },
    { id: 'ten_q',      icon: '🎯', title: '10 questions',     desc: 'Answer 10 questions',            check: (p) => totalQs(p) >= 10 },
    { id: 'fifty_q',    icon: '💯', title: '50 questions',     desc: 'Answer 50 questions',            check: (p) => totalQs(p) >= 50 },
    { id: 'hundred_q',  icon: '🏆', title: '100 questions',    desc: 'Answer 100 questions',           check: (p) => totalQs(p) >= 100 },
    { id: 'first_mast', icon: '🥉', title: 'First mastery',    desc: 'Master any skill (Bronze)',      check: (p) => masteredCount(p) >= 1 },
    { id: 'five_mast',  icon: '🥈', title: '5 skills mastered',desc: 'Master 5 skills',                check: (p) => masteredCount(p) >= 5 },
    { id: 'ten_mast',   icon: '🥇', title: '10 skills mastered',desc: 'Master 10 skills',              check: (p) => masteredCount(p) >= 10 },
    { id: 'gold_one',   icon: '⭐', title: 'Gold medal',       desc: 'Earn a Gold medal',              check: (p) => goldCount(p) >= 1 },
    { id: 'streak_3',   icon: '🔥', title: '3-day streak',     desc: 'Play 3 days in a row',           check: (p) => streakOf(p) >= 3 },
    { id: 'streak_7',   icon: '🔥', title: '7-day streak',     desc: 'Play 7 days in a row',           check: (p) => streakOf(p) >= 7 },
    { id: 'daily_first',icon: '🗓️', title: 'Daily challenger', desc: 'Complete a daily challenge',     check: (p) => (Daily.data(p.id).totalDone || 0) >= 1 },
    { id: 'daily_5',    icon: '📅', title: '5 daily challenges',desc: 'Complete 5 daily challenges',   check: (p) => (Daily.data(p.id).totalDone || 0) >= 5 },
    { id: 'diag_done',  icon: '📋', title: 'Diagnostic done',  desc: 'Complete a diagnostic test',     check: (p) => !!Store.getJSON('diag_' + p.id, null) },
    { id: 'bubble_10',  icon: '🫧', title: 'Bubble popper',    desc: 'Score 10+ in Bubble Pop',        check: (p) => (fzBest(p.id, 'bubble') >= 10) },
    { id: 'merge_64',   icon: '🔢', title: 'Merge master',     desc: 'Reach 64 in Number Merge',       check: (p) => (fzBest(p.id, 'merge') >= 64) },
    { id: 'bingo_win',  icon: '🎱', title: 'Bingo winner',     desc: 'Win a game of Math Bingo',       check: (p) => (fzBest(p.id, 'bingo') >= 1) },
    { id: 'snake_30',   icon: '🐍', title: 'Snake charmer',    desc: 'Score 30+ in Number Snake',      check: (p) => (fzBest(p.id, 'snake') >= 30) },
    { id: 'boss_win',   icon: '👾', title: 'Boss slayer',      desc: 'Defeat a Boss Challenge',        check: (p) => (Store._get('boss_win_' + p.id) === '1') },
    { id: 'cert',       icon: '🎓', title: 'Certificate',      desc: 'View your certificate',          check: (p) => (Store._get('cert_seen_' + p.id) === '1') },
    { id: 'theme_fan',  icon: '🎨', title: 'Theme explorer',   desc: 'Try 3 different themes',         check: (p) => (Store.getJSON('themes_seen_' + p.id, []).length >= 3) }
  ];

  function totalQs(p) {
    const prog = Profiles.progress(p.id);
    return Object.values(prog).reduce((a, s) => a + (s.total || 0), 0);
  }
  function masteredCount(p) {
    const prog = Profiles.progress(p.id);
    return Object.keys(SKILLS).filter((k) => skillLevel(getSkill(prog, k)) >= 1).length;
  }
  function goldCount(p) {
    const prog = Profiles.progress(p.id);
    return Object.keys(SKILLS).filter((k) => skillLevel(getSkill(prog, k)) >= 3).length;
  }
  function streakOf(p) {
    const dc = Daily.data(p.id);
    return dc.streak || 0;
  }
  function fzBest(pid, id) {
    const d = Store.getJSON('fz_' + pid, { best: {} });
    return d.best[id] || 0;
  }

  function computeBadges(pid) {
    const p = Profiles.get(pid);
    if (!p) return [];
    return BADGES.map((b) => {
      let ok = false;
      try { ok = !!b.check(p); } catch {}
      return { ...b, ok };
    });
  }

  function renderBadges() {
    const app = $('#app');
    const pid = pidNow();
    const profile = Profiles.get(pid);
    if (!profile) return nav('home');
    const badges = computeBadges(pid);
    const unlocked = badges.filter((b) => b.ok).length;

    // Track view for cert/theme badges
    const log = DailyLog.get(pid);
    const days28 = lastNDays(28);

    const calCells = days28.map((d) => {
      const entry = log[d];
      const active = entry && entry.q > 0;
      return `<div class="p8-cal-cell ${active ? 'active' : ''}" title="${d}">${new Date(d).getDate()}</div>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Badge book</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <p class="subtitle">${esc(profile.name)} · ${unlocked}/${BADGES.length} badges unlocked</p>

        <h2 class="section-title">28-day activity</h2>
        <div class="p8-cal">${calCells}</div>

        <h2 class="section-title">Badges</h2>
        <div class="p8-badge-grid">
          ${badges.map((b) => `
            <div class="p8-badge ${b.ok ? 'on' : 'off'}">
              <div class="p8-badge-icon">${b.icon}</div>
              <div class="p8-badge-title">${b.title}</div>
              <div class="p8-badge-desc">${b.desc}</div>
              <div class="p8-badge-state">${b.ok ? 'Unlocked ✓' : 'Locked'}</div>
            </div>`).join('')}
        </div>
        <button class="secondary" data-nav="home">Home</button>
      </main>`;
  }

  // ============================================================
  // 9) Fun Zone: Math Bingo + Number Line Hunter
  // ============================================================
  function recordFZ8(gameId, score) {
    const pid = pidNow();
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

  // ---------- Math Bingo ----------
  let BINGO = null;

  function makeBingoPool() {
    const b = currentBand();
    if (b === '3-5') return { min: 2, max: 12, gridSize: 3 };
    if (b === '6-7') return { min: 4, max: 25, gridSize: 3 };
    return { min: 6, max: 48, gridSize: 4 };
  }

  function startBingo() {
    const { min, max, gridSize } = makeBingoPool();
    const count = gridSize * gridSize;
    const set = new Set();
    let guard = 0;
    while (set.size < count && guard++ < 400) {
      set.add(rng(min, max));
    }
    const nums = shuffle([...set]);
    BINGO = {
      gridSize,
      nums,
      marked: new Array(count).fill(false),
      current: null,
      score: 0,
      linesFound: 0,
      targetLines: 1,
      phase: 'play',
      result: null,
      endInfo: null
    };
    bingoNextQuestion();
    nav('fzBingo');
  }

  function bingoLines(gridSize) {
    const lines = [];
    for (let r = 0; r < gridSize; r++) {
      lines.push(Array.from({ length: gridSize }, (_, c) => r * gridSize + c));
    }
    for (let c = 0; c < gridSize; c++) {
      lines.push(Array.from({ length: gridSize }, (_, r) => r * gridSize + c));
    }
    lines.push(Array.from({ length: gridSize }, (_, i) => i * gridSize + i));
    lines.push(Array.from({ length: gridSize }, (_, i) => i * gridSize + (gridSize - 1 - i)));
    return lines;
  }

  function bingoNextQuestion() {
    const b = BINGO;
    if (!b) return;
    const remaining = b.nums.map((n, i) => ({ n, i })).filter((x) => !b.marked[x.i]);
    if (!remaining.length) return bingoWin();
    const target = pick(remaining).n;
    b.current = target;
    // Build a prompt whose answer is target
    const mode = pick(['add', 'sub', 'mul']);
    let prompt;
    if (mode === 'add') {
      const a = rng(1, Math.max(1, target - 1));
      prompt = `${a} + ${target - a} = ?`;
    } else if (mode === 'sub' && target >= 3) {
      const off = rng(1, Math.min(9, Math.max(1, target - 1)));
      prompt = `${target + off} − ${off} = ?`;
    } else if (target >= 4 && target % 2 === 0) {
      const f = pick([2, 3, 4, 5].filter((x) => target % x === 0 && target / x >= 2));
      prompt = f ? `${f} × ${target / f} = ?` : `${Math.max(1, target - 2)} + 2 = ?`;
    } else {
      const a = rng(1, Math.max(1, target - 1));
      prompt = `${a} + ${target - a} = ?`;
    }
    b.currentPrompt = prompt;
  }

  function bingoCheckWin() {
    const b = BINGO;
    const lines = bingoLines(b.gridSize);
    for (const line of lines) {
      if (line.every((idx) => b.marked[idx])) return true;
    }
    return false;
  }

  function bingoWin() {
    const b = BINGO;
    if (!b) return;
    b.phase = 'end';
    b.score = 10;
    b.endInfo = { emoji: '🎱', title: 'BINGO! You won!' };
    b.result = recordFZ8('bingo', 1);
    Sound.beep(880, 0.16);
    renderBingo();
  }

  function bingoTap(idx) {
    const b = BINGO;
    if (!b || b.phase !== 'play' || b.marked[idx]) return;
    if (b.nums[idx] === b.current) {
      b.marked[idx] = true;
      b.score += 5;
      Sound.correct();
      haptic(12);
      if (bingoCheckWin()) return bingoWin();
      bingoNextQuestion();
      renderBingo();
    } else {
      Sound.wrong();
      toast('Not that one — try another square!', 1200);
    }
  }

  function renderBingo() {
    const app = $('#app');
    const b = BINGO;
    if (!b) return nav('funzone');

    if (b.phase === 'end') {
      const res = b.result || { isBest: false, prevBest: 0 };
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Math Bingo</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">🎱</div>
          <div class="question">BINGO!</div>
          <p class="subtitle">You completed a line!</p>
          ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
          <button class="primary" id="p8-bingo-again">Play again</button>
          <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
        </main>`;
      document.getElementById('p8-bingo-again')?.addEventListener('click', () => startBingo());
      return;
    }

    const cells = b.nums.map((n, i) => {
      const isTarget = n === b.current;
      return `<button type="button" class="p8-bingo-cell ${b.marked[i] ? 'marked' : ''}" data-bingo-idx="${i}">${n}</button>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Math Bingo</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="p8-bingo-prompt">${b.currentPrompt || ''}</div>
        <div class="p8-bingo-grid" style="grid-template-columns:repeat(${b.gridSize},1fr)">${cells}</div>
        <p class="fz-tip">Solve the question and tap the matching number.</p>
      </main>`;
  }

  // ---------- Number Line Hunter ----------
  let NLH = null;
  const NLH_ROUNDS = 5;

  function startNumLine() {
    NLH = { round: 1, rounds: NLH_ROUNDS, score: 0, min: 0, max: 20, target: 0, phase: 'play', result: null, endInfo: null };
    nlhNewRound();
    nav('fzNumLine');
  }

  function nlhNewRound() {
    const b = currentBand();
    const max = b === '3-5' ? 10 : b === '6-7' ? 20 : 100;
    NLH.min = 0;
    NLH.max = max;
    const step = max <= 10 ? 1 : max <= 20 ? 2 : 10;
    const ticks = [];
    for (let v = 0; v <= max; v += step) ticks.push(v);
    NLH.ticks = ticks;
    NLH.target = rng(Math.ceil(step / 2), max - 1);
  }

  function nlhGuess(val) {
    const g = NLH;
    if (!g || g.phase !== 'play') return;
    const diff = Math.abs(val - g.target);
    const tolerance = g.max <= 10 ? 1 : g.max <= 20 ? 2 : 5;
    if (diff <= tolerance) {
      g.score += 10;
      Sound.correct();
      haptic(12);
      toast(`Yes! ${g.target}`, 1000);
      g.round++;
      if (g.round > g.rounds) {
        g.phase = 'end';
        g.result = recordFZ8('numline', g.score);
        g.endInfo = { points: g.score };
        renderNumLine();
        return;
      }
      nlhNewRound();
      renderNumLine();
    } else {
      Sound.wrong();
      toast('Try closer!', 900);
    }
  }

  function renderNumLine() {
    const app = $('#app');
    const g = NLH;
    if (!g) return nav('funzone');

    if (g.phase === 'end') {
      const res = g.result || { isBest: false, prevBest: 0 };
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Number Line Hunter</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">🎯</div>
          <div class="question">${g.score} points</div>
          <p class="subtitle">5 numbers hunted</p>
          ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
          <button class="primary" id="p8-nlh-again">Play again</button>
          <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
        </main>`;
      document.getElementById('p8-nlh-again')?.addEventListener('click', () => startNumLine());
      return;
    }

    const ticksHtml = g.ticks.map((v) =>
      `<button type="button" class="p8-nlh-tick" data-nlh-val="${v}"><span>${v}</span></button>`
    ).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Number Line Hunter</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="p8-scale-hud"><span>Round ${g.round}/${g.rounds}</span><span>Score: <b>${g.score}</b></span></div>
        <div class="question">Where is <b>${g.target}</b>?</div>
        <div class="p8-nlh-line">
          <div class="p8-nlh-rail"></div>
          <div class="p8-nlh-ticks">${ticksHtml}</div>
        </div>
        <p class="fz-tip">Tap the tick closest to ${g.target}.</p>
      </main>`;
  }

  // ============================================================
  // 11) In-App Self-Test Suite
  // ============================================================
  function runSelfTests() {
    const results = [];
    const skills = Object.keys(SKILLS).filter((k) => typeof Generators[k] === 'function');
    let pass = 0, fail = 0;
    skills.forEach((k) => {
      let ok = true;
      let reason = '';
      try {
        for (let i = 0; i < 5; i++) {
          const q = generateQuestion(k, { fast: i % 2 === 0 });
          if (!q) { ok = false; reason = 'null question'; break; }
          if (!q.prompt) { ok = false; reason = 'missing prompt'; break; }
          if (q.answer === undefined || q.answer === null || Number.isNaN(q.answer)) {
            ok = false; reason = 'bad answer'; break;
          }
          if (!Array.isArray(q.options) || q.options.length < 2) {
            ok = false; reason = 'missing options'; break;
          }
          const hasAns = q.options.some((o) => String(o.value) === String(q.answer));
          if (!hasAns) { ok = false; reason = 'answer not in options'; break; }
          const vals = q.options.map((o) => String(o.value));
          if (new Set(vals).size !== vals.length) {
            ok = false; reason = 'duplicate options'; break;
          }
        }
      } catch (e) {
        ok = false;
        reason = e.message;
      }
      results.push({ skill: k, ok, reason });
      if (ok) pass++; else fail++;
    });
    const root = document.getElementById('modal-root') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'modal-root' }));
    root.innerHTML = `
      <div class="modal-backdrop" id="p8-test-backdrop">
        <div class="modal p8-test-modal">
          <h2>Generator self-test</h2>
          <p>${pass} passed · ${fail} failed (${skills.length} generators)</p>
          <div class="p8-test-list">
            ${results.map((r) => `<div class="p8-test-row ${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓' : '✕'} ${SKILLS[r.skill]?.label || r.skill}${r.ok ? '' : ' — ' + esc(r.reason)}</div>`).join('')}
          </div>
          <button class="primary" id="p8-test-close">Close</button>
        </div>
      </div>`;
    document.getElementById('p8-test-close')?.addEventListener('click', () => { root.innerHTML = ''; });
    document.getElementById('p8-test-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'p8-test-backdrop') root.innerHTML = '';
    });
  }

  // ============================================================
  // 12) Boss Challenge + Learning Paths
  // ============================================================
  let BOSS = null;

  function startBoss() {
    const pid = pidNow();
    if (!pid) return;
    const progress = Profiles.progress(pid);
    const band = currentBand();
    const mastered = Object.keys(SKILLS).filter((k) => skillLevel(getSkill(progress, k)) >= 1);
    let pool = mastered.length ? mastered : Object.keys(SKILLS).filter((k) => SKILLS[k].band === band && isUnlocked(progress, k));
    if (!pool.length) pool = ['count_1_5'];

    const qs = [];
    let bag = shuffle(pool);
    let bi = 0;
    for (let i = 0; i < 10; i++) {
      if (bi >= bag.length) { bag = shuffle(pool); bi = 0; }
      const k = bag[bi++];
      const lvl = Math.max(2, Math.min(3, skillLevel(getSkill(progress, k)) + 1));
      const q = generateQuestion(k, { fast: band !== '3-5', level: lvl, distractor: true, wordProblem: lvl >= 3 });
      if (q) { q.challengeLevel = lvl; qs.push(q); }
    }
    BOSS = {
      hp: 10,
      maxHp: 10,
      wrong: 0,
      maxWrong: 3,
      qs,
      index: 0,
      answered: false,
      picked: null,
      phase: 'play',
      won: false
    };
    nav('boss');
  }

  function renderBoss() {
    const app = $('#app');
    const b = BOSS;
    if (!b) return nav('home');

    if (b.phase === 'end') {
      const pid = pidNow();
      if (b.won) Store._set('boss_win_' + pid, '1');
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="home">←</button>
          <h1>Boss Challenge</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">${b.won ? '🏆' : '👾'}</div>
          <div class="question">${b.won ? 'Boss defeated!' : 'Boss got away!'}</div>
          <p class="subtitle">${b.won ? 'Amazing maths power!' : 'Try again to earn the Boss Slayer badge.'}</p>
          <button class="primary" id="p8-boss-again">Try again</button>
          <button class="secondary" data-nav="home">Home</button>
        </main>`;
      document.getElementById('p8-boss-again')?.addEventListener('click', () => startBoss());
      return;
    }

    const q = b.qs[b.index];
    if (!q) { b.phase = 'end'; b.won = b.hp <= 0; return renderBoss(); }
    const opts = q.options.map((o) => {
      let cls = '';
      if (b.answered) {
        if (o.value === q.answer) cls = 'correct';
        else if (o.value === b.picked) cls = 'wrong';
      }
      return `<button class="opt-btn ${cls}" data-boss-opt="${o.value}" ${b.answered ? 'disabled' : ''}>${o.label}</button>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Boss Challenge</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="p8-boss-card">
          <div class="p8-boss-avatar">${b.hp > 6 ? '👾' : b.hp > 3 ? '😡' : '💀'}</div>
          <div class="p8-boss-hp">
            <div class="p8-boss-hp-fill" style="width:${Math.max(0, (b.hp / b.maxHp) * 100)}%"></div>
          </div>
          <div class="p8-boss-meta">HP ${b.hp}/${b.maxHp} · Wrong ${b.wrong}/${b.maxWrong}</div>
        </div>
        <div class="question">${q.prompt}</div>
        <div class="options">${opts}</div>
        ${b.answered ? `<div class="msg ${b.picked === q.answer ? 'ok' : 'try'}">${b.picked === q.answer ? 'Hit! Boss loses 1 HP' : 'Miss! Boss attacks'}</div>` : ''}
        ${b.answered ? `<button class="primary" id="p8-boss-next">Next</button>` : ''}
      </main>`;
    document.getElementById('p8-boss-next')?.addEventListener('click', () => {
      b.index++;
      b.answered = false;
      b.picked = null;
      renderBoss();
    });
  }

  // ---------- Learning Paths ----------
  const PATHS = [
    { id: 'addition', icon: '➕', title: 'Addition journey', skills: ['count_1_5', 'count_6_10', 'add_5', 'bonds_5', 'bonds_10', 'make_10', 'add_20', 'add_sub_100', 'column_add_sub', 'mental_strategies'] },
    { id: 'multiplication', icon: '✖️', title: 'Multiplication mastery', skills: ['equal_groups', 'arrays', 'times_tables', 'tt_11_12', 'mul_tricks', 'long_multiplication'] },
    { id: 'fractions', icon: '½', title: 'Fractions explorer', skills: ['halves_quarters', 'fractions', 'equiv_fractions', 'frac_equiv', 'frac_compare_diff', 'frac_add_sub', 'frac_amount', 'fdp_basic', 'decimals_money'] },
    { id: 'number', icon: '🔢', title: 'Number sense 3–10', skills: ['count_1_5', 'count_6_10', 'count_11_20', 'place_value', 'place_value_100', 'place_value_4', 'rounding', 'round_100', 'negatives'] }
  ];

  function renderPaths() {
    const app = $('#app');
    const pid = pidNow();
    const prog = Profiles.progress(pid);

    const cards = PATHS.map((p) => {
      const valid = p.skills.filter((k) => SKILLS[k]);
      const mastered = valid.filter((k) => skillLevel(getSkill(prog, k)) >= 1).length;
      const pct = valid.length ? Math.round((mastered / valid.length) * 100) : 0;
      const next = valid.find((k) => skillLevel(getSkill(prog, k)) < 1);
      return `
        <div class="p8-path-card">
          <div class="p8-path-top">
            <span class="p8-path-icon">${p.icon}</span>
            <div>
              <div class="p8-path-title">${p.title}</div>
              <div class="p8-path-meta">${mastered}/${valid.length} mastered · ${pct}%</div>
            </div>
          </div>
          <div class="p8-path-bar"><div class="p8-path-fill" style="width:${pct}%"></div></div>
          <button class="primary" data-p8-path="${p.id}" ${next ? '' : 'disabled'}>
            ${next ? 'Continue: ' + SKILLS[next].label : 'Completed ✓'}
          </button>
        </div>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Learning paths</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <p class="subtitle">Follow a guided journey from start to mastery.</p>
        ${cards}
      </main>`;
  }

  // ============================================================
  // Home / Dashboard / Settings injections
  // ============================================================
  function patchHome8() {
    if (S.screen !== 'home') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;
    document.getElementById('p8-home-extra')?.remove();
    const pid = pidNow();
    if (!pid) return;
    const prog = Profiles.progress(pid);
    const due = leitnerDueList(prog);

    const block = document.createElement('div');
    block.id = 'p8-home-extra';
    block.className = 'menu';
    block.style.marginTop = '14px';
    block.innerHTML = `
      ${due.length ? `
        <button class="ms5-card warn" data-p8-leitner>
          <span class="ms5-card-icon">🧠</span>
          <div>
            <div class="ms5-card-title">Leitner review · ${due.length} due</div>
            <div class="ms5-card-desc">Smart spaced repetition</div>
          </div>
        </button>` : ''}
      <button class="menu-card" data-nav="paths">
        <span class="menu-icon">🗺️</span>
        <div><div class="menu-title">Learning paths</div><div class="menu-desc">Addition · × · Fractions · Number sense</div></div>
      </button>
      <button class="menu-card" data-nav="boss">
        <span class="menu-icon">👾</span>
        <div><div class="menu-title">Boss Challenge</div><div class="menu-desc">Defeat the maths monster</div></div>
      </button>
      <button class="menu-card" data-nav="badges">
        <span class="menu-icon">🎖️</span>
        <div><div class="menu-title">Badge book</div><div class="menu-desc">Stickers & 28-day streak calendar</div></div>
      </button>`;

    const menu = main.querySelector('.menu');
    if (menu) menu.appendChild(block);
    else main.appendChild(block);
  }

  function patchDashboard8() {
    if (S.screen !== 'dashboard') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;
    document.getElementById('p8-dash-links')?.remove();
    const sec = document.createElement('div');
    sec.id = 'p8-dash-links';
    sec.innerHTML = `
      <h2 class="section-title">Insights & data</h2>
      <div class="install-settings-card ms-update-card">
        <button class="primary" data-nav="insights">📈 Open charts & CSV export</button>
        <button class="secondary" id="p8-csv-quick">⬇️ Download CSV now</button>
      </div>`;
    main.prepend(sec);
    document.getElementById('p8-csv-quick')?.addEventListener('click', exportCSV);
  }

  function patchSettings8() {
    if (S.screen !== 'settings') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;
    document.getElementById('p8-settings')?.remove();
    const mode = answerMode();
    const sec = document.createElement('div');
    sec.id = 'p8-settings';
    sec.innerHTML = `
      <h2 class="section-title">Language & answer style</h2>
      <div class="install-settings-card ms-update-card">
        <p class="ms-update-meta">Language</p>
        <div class="band-pills" id="p8-lang-pills">
         ${[['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['hi', 'हिंदी'], ['ml', 'മലയാളം']].map(([v, l]) =>
          `<button class="band-pill ${LANG === v ? 'selected' : ''}" data-p8-lang="${v}">${l}</button>`).join('')}
         </div>
        <p class="ms-update-meta" style="margin-top:10px">Answer style</p>
        <div class="band-pills" id="p8-mode-pills">
          ${[['choice', 'Multiple choice'], ['mix', 'Mix keypad'], ['keypad', 'Number keypad']].map(([v, l]) =>
            `<button class="band-pill ${mode === v ? 'selected' : ''}" data-p8-mode="${v}">${l}</button>`).join('')}
        </div>
      </div>
      <h2 class="section-title">Developer / QA</h2>
      <div class="install-settings-card ms-update-card">
        <button class="secondary" id="p8-selftest-btn">🧪 Run generator self-test</button>
      </div>`;
    main.appendChild(sec);
  }

  // ============================================================
  // Render wrappers
  // ============================================================
  const _origRender8 = render;
  render = function () {
    switch (S.screen) {
      case 'insights': return renderInsights();
      case 'badges': return renderBadges();
      case 'paths': return renderPaths();
      case 'boss': return renderBoss();
      case 'fzBingo': return renderBingo();
      case 'fzNumLine': return renderNumLine();
      default: {
        _origRender8();
        try {
          if (S.screen === 'home') patchHome8();
          if (S.screen === 'dashboard') patchDashboard8();
          if (S.screen === 'settings') patchSettings8();
          if (S.screen === 'funzone') injectFZ8Games();
        } catch (e) { console.warn('p8 post-render', e); }
        return;
      }
    }
  };

  function injectFZ8Games() {
    if (S.screen !== 'funzone') return;
    const grid = document.querySelector('.fz-grid');
    if (!grid) return;
    const pid = pidNow();
    const d = Store.getJSON('fz_' + pid, { best: {}, plays: {} });
    const games = [
      { id: 'bingo',   icon: '🎱', title: 'Math Bingo',          desc: 'Solve and mark your bingo card' },
      { id: 'numline', icon: '🎯', title: 'Number Line Hunter',  desc: 'Find where the number lives' }
    ];
    games.forEach((g) => {
      if (grid.querySelector(`[data-p8-fz="${g.id}"]`)) return;
      const best = d.best[g.id];
      const plays = d.plays[g.id] || 0;
      const btn = document.createElement('button');
      btn.className = 'fz-game-card';
      btn.type = 'button';
      btn.dataset.p8Fz = g.id;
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

  // ============================================================
  // Delegated click handling
  // ============================================================
  document.addEventListener('click', (e) => {
    const closest = (sel) => (e.target && e.target.closest) ? e.target.closest(sel) : null;

    // Leitner review
    if (closest('[data-p8-leitner]')) { startLeitnerReview(); return; }

    // Keypad buttons
    const kpBtn = closest('[data-kp]');
    if (kpBtn) {
      kpPress(kpBtn.dataset.kp);
      return;
    }
    if (closest('#p8-kp-submit')) { kpSubmit(); return; }

    // Paths
    const pathBtn = closest('[data-p8-path]');
    if (pathBtn) {
      const p = PATHS.find((x) => x.id === pathBtn.dataset.p8Path);
      if (!p) return;
      const prog = Profiles.progress(pidNow());
      const next = p.skills.find((k) => SKILLS[k] && skillLevel(getSkill(prog, k)) < 1);
      if (next) startSession(next, { level: 1 });
      return;
    }

    // Boss option
    const bossOpt = closest('[data-boss-opt]');
    if (bossOpt && S.screen === 'boss' && BOSS) {
      if (BOSS.answered) return;
      const q = BOSS.qs[BOSS.index];
      if (!q) return;
      const raw = bossOpt.dataset.bossOpt;
      const val = typeof q.answer === 'number' ? Number(raw) : raw;
      BOSS.answered = true;
      BOSS.picked = val;
      if (val === q.answer) {
        BOSS.hp = Math.max(0, BOSS.hp - 1);
        Sound.correct(); haptic(15);
        if (BOSS.hp <= 0) {
          BOSS.phase = 'end';
          BOSS.won = true;
          Sound.beep(880, 0.2);
        }
      } else {
        BOSS.wrong++;
        Sound.wrong();
        if (BOSS.wrong >= BOSS.maxWrong) {
          BOSS.phase = 'end';
          BOSS.won = false;
        }
      }
      renderBoss();
      return;
    }

    // Fun Zone new games
    const p8Fz = closest('[data-p8-fz]');
    if (p8Fz) {
      const id = p8Fz.dataset.p8Fz;
      if (id === 'bingo') startBingo();
      else if (id === 'numline') startNumLine();
      return;
    }

    // Bingo tap
    const bingoCell = closest('[data-bingo-idx]');
    if (bingoCell && S.screen === 'fzBingo') {
      bingoTap(Number(bingoCell.dataset.bingoIdx));
      return;
    }

    // Number line tick
    const nlhTick = closest('[data-nlh-val]');
    if (nlhTick && S.screen === 'fzNumLine') {
      nlhGuess(Number(nlhTick.dataset.nlhVal));
      return;
    }

    // Settings language / answer mode / self-test
    const langBtn = closest('[data-p8-lang]');
    if (langBtn) {
      LANG = langBtn.dataset.p8Lang || 'en';
      if (!I18N[LANG]) LANG = 'en';
      Store._set('ms_lang', LANG);
      toast('Language: ' + LANG.toUpperCase());
      render();
      return;
    }
    const modeBtn = closest('[data-p8-mode]');
    if (modeBtn) {
      Store._set('ms_answer_mode', modeBtn.dataset.p8Mode);
      toast('Answer style updated');
      render();
      return;
    }
    if (closest('#p8-selftest-btn')) { runSelfTests(); return; }

    // Certificate seen badge
    if (closest('[data-nav="certificate"]')) {
      const pid = pidNow();
      if (pid) Store._set('cert_seen_' + pid, '1');
    }
  });

  // Theme explorer badge tracking
  const _origThemeSet = Theme.set;
  Theme.set = function (id) {
    _origThemeSet.call(Theme, id);
    try {
      const pid = pidNow();
      if (!pid) return;
      const k = 'themes_seen_' + pid;
      const list = Store.getJSON(k, []);
      if (!list.includes(id)) {
        list.push(id);
        Store.setJSON(k, list);
      }
    } catch {}
  };

  // ============================================================
  // Boot
  // ============================================================
  ensurePngIconsAndSplash();
  applyMasteryDecay();
  try { if (typeof render === 'function') render(); } catch {}
})();


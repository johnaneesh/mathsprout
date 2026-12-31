/* ============================================================
   MathSprout — Fun Zone (Bubble Pop, Memory Match, Merge, Duel)
   Loads after install.js
   ============================================================ */

(function () {
  if (window._msFunZoneLoaded) return;
  window._msFunZoneLoaded = true;
  console.log('Fun Zone loaded');

  const pidNow = () =>
    (typeof S !== 'undefined' && S.profileId) ||
    (typeof Profiles !== 'undefined' ? Profiles.activeId() : null);

  // ---------- Fun Zone storage ----------
  const FZ = {
    data(pid) {
      return Store.getJSON('fz_' + pid, { plays: {}, best: {}, stars: {} });
    },
    save(pid, d) { Store.setJSON('fz_' + pid, d); },
    record(pid, gameId, score) {
      const d = this.data(pid);
      d.plays[gameId] = (d.plays[gameId] || 0) + 1;
      const prevBest = d.best[gameId] || 0;
      const isBest = score > prevBest;
      if (isBest) d.best[gameId] = score;
      d.stars[gameId] = Math.min(5, (d.stars[gameId] || 0) + 1);
      this.save(pid, d);
      return { isBest, prevBest };
    }
  };

  const GAMES = [
    { id: 'bubble', icon: '🫧', title: 'Bubble Pop', desc: 'Pop the bubble with the right answer' },
    { id: 'memory', icon: '🃏', title: 'Memory Match', desc: 'Match each sum with its answer' },
    { id: 'merge',  icon: '🔢', title: 'Number Merge', desc: 'Merge equal tiles to double them' },
    { id: 'duel',   icon: '⚔️', title: 'Pass & Play Duel', desc: 'Two players, 5 turns each' }
  ];

  // ---------- Shared fast question ----------
  function bubbleSkills() {
    const b = currentBand();
    if (b === '3-5') return ['count_1_5', 'count_6_10', 'bonds_5', 'add_5'];
    if (b === '6-7') return ['bonds_10', 'make_10', 'doubles_10', 'near_doubles', 'count_on', 'add_20'];
    return ['times_tables', 'division_facts', 'add_sub_100', 'mul_tricks', 'arrays', 'percentages'];
  }

  function makeFastQuestion() {
    const skills = bubbleSkills().filter((k) => typeof Generators[k] === 'function');
    for (let t = 0; t < 25; t++) {
      const k = pick(skills);
      const q = generateQuestion(k, { fast: true });
      if (!q || typeof q.answer !== 'number' || !Array.isArray(q.options)) continue;
      const seen = new Set();
      const opts = [];
      q.options.forEach((o) => {
        if (typeof o.value !== 'number') return;
        if (seen.has(o.value)) return;
        seen.add(o.value);
        opts.push({ label: String(o.label), value: o.value });
      });
      if (opts.length >= 2 && opts.some((o) => o.value === q.answer)) {
        return { prompt: q.prompt, answer: q.answer, options: opts.slice(0, 4) };
      }
    }
    const a = rng(2, 9), b = rng(2, 9);
    const ans = a + b;
    return {
      prompt: `${a} + ${b} = ?`,
      answer: ans,
      options: [
        { label: String(ans), value: ans },
        { label: String(ans + 1), value: ans + 1 },
        { label: String(Math.max(0, ans - 1)), value: Math.max(0, ans - 1) }
      ]
    };
  }

  // ============================================================
  // 1. BUBBLE POP
  // ============================================================
  let BUB = null;

  function stopBubble() {
    if (BUB) {
      BUB.running = false;
      if (BUB.raf) cancelAnimationFrame(BUB.raf);
    }
    BUB = null;
  }

  function startBubble() {
    stopBubble();
    BUB = {
      token: Date.now() + Math.random(),
      q: null,
      bubbles: [],
      score: 0,
      totalTime: 45,
      timeLeft: 45,
      paused: false,
      ended: false,
      running: true,
      raf: null,
      lastUi: 0,
      result: null
    };
    nav('fzBubble');
  }

  function renderBubble() {
    const app = $('#app');
    if (!BUB) return nav('funzone');
    if (BUB.ended) return renderBubbleResult();

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Bubble Pop</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container fz-bubble-main">
        <div class="fz-hud">
          <div class="fz-hud-score">⭐ <span id="fz-score">${BUB.score}</span></div>
          <div class="fz-timer"><div class="fz-timer-fill" id="fz-timer-fill" style="width:100%"></div></div>
          <div class="fz-hud-time" id="fz-time">${BUB.totalTime}s</div>
        </div>
        <div class="fz-bubble-prompt" id="fz-prompt"></div>
        <div class="fz-bubble-area" id="fz-area">
          <div class="fz-bubbles" id="fz-bubbles"></div>
        </div>
        <p class="fz-tip">Pop the bubble with the right answer. Wrong bubbles just float away!</p>
      </main>
    `;

    const wrap = document.getElementById('fz-bubbles');
    wrap.addEventListener('click', (e) => {
      const el = e.target.closest('.fz-bubble');
      if (!el || !BUB || BUB.ended || BUB.paused) return;
      const b = BUB.bubbles.find((x) => x.el === el);
      if (!b || b.dead) return;
      const val = Number(el.dataset.fzBubble);
      if (val === BUB.q.answer) {
        b.dead = true;
        el.style.transition = 'transform .25s ease, opacity .25s ease';
        el.style.opacity = '0';
        el.style.transform = el.style.transform + ' scale(1.5)';
        BUB.score++;
        const s = document.getElementById('fz-score');
        if (s) s.textContent = BUB.score;
        Sound.correct();
        haptic(12);
        BUB.paused = true;
        setTimeout(() => {
          if (!BUB || BUB.ended) return;
          nextBubbleQuestion();
          BUB.paused = false;
        }, 420);
      } else {
        b.dead = true;
        el.style.transition = 'transform .2s ease, opacity .2s ease';
        el.style.opacity = '0';
        el.style.transform = el.style.transform + ' scale(0.4)';
        Sound.wrong();
        setTimeout(() => el.remove(), 240);
        const area = document.getElementById('fz-area');
        if (area) {
          area.classList.add('shake');
          setTimeout(() => area.classList.remove('shake'), 280);
        }
      }
    });

    nextBubbleQuestion();
    startBubbleLoop();
  }

  function nextBubbleQuestion() {
    if (!BUB) return;
    BUB.q = makeFastQuestion();
    const p = document.getElementById('fz-prompt');
    if (p) p.textContent = BUB.q.prompt;
    const wrap = document.getElementById('fz-bubbles');
    if (!wrap) return;
    wrap.innerHTML = '';
    BUB.bubbles = [];
    const opts = shuffle(BUB.q.options.slice(0, 4));
    const n = opts.length;
    opts.forEach((o, i) => {
      const el = document.createElement('button');
      el.className = 'fz-bubble';
      el.type = 'button';
      el.textContent = o.label;
      el.dataset.fzBubble = String(o.value);
      wrap.appendChild(el);
      const x = 4 + i * (92 / n) + rng(-2, 2);
      const b = {
        el,
        x: Math.max(2, Math.min(78, x)),
        y: -70 - i * 90,
        vy: rng(55, 85),
        val: o.value,
        dead: false
      };
      BUB.bubbles.push(b);
      el.style.left = b.x + '%';
      el.style.transform = `translateY(${-b.y}px)`;
    });
  }

  function startBubbleLoop() {
    if (!BUB) return;
    const token = BUB.token;
    let last = performance.now();
    function frame(now) {
      if (!BUB || !BUB.running || BUB.token !== token) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!document.hidden && !BUB.ended && !BUB.paused) {
        BUB.timeLeft -= dt;
        if (BUB.timeLeft <= 0) {
          BUB.timeLeft = 0;
          endBubbleRound();
          return;
        }
        const area = document.getElementById('fz-area');
        const h = area ? area.clientHeight : 320;
        for (const b of BUB.bubbles) {
          if (b.dead || !b.el) continue;
          b.y += b.vy * dt;
          if (b.y > h + 60) {
            b.y = -60;
            b.x = rng(4, 74);
            b.el.style.left = b.x + '%';
          }
          b.el.style.transform = `translateY(${-b.y}px)`;
        }
        if (now - BUB.lastUi > 90) {
          BUB.lastUi = now;
          const fill = document.getElementById('fz-timer-fill');
          const tEl = document.getElementById('fz-time');
          const pct = (BUB.timeLeft / BUB.totalTime) * 100;
          if (fill) {
            fill.style.width = Math.max(0, pct) + '%';
            fill.classList.toggle('low', BUB.timeLeft <= 10);
          }
          if (tEl) tEl.textContent = Math.ceil(BUB.timeLeft) + 's';
        }
      }
      BUB.raf = requestAnimationFrame(frame);
    }
    BUB.raf = requestAnimationFrame(frame);
  }

  function endBubbleRound() {
    if (!BUB) return;
    BUB.ended = true;
    BUB.running = false;
    if (BUB.raf) cancelAnimationFrame(BUB.raf);
    BUB.result = FZ.record(pidNow(), 'bubble', BUB.score);
    render();
  }

  function renderBubbleResult() {
    const app = $('#app');
    const score = BUB.score;
    const res = BUB.result || { isBest: false, prevBest: 0 };
    const emoji = score >= 15 ? '🏆' : score >= 8 ? '🌟' : score >= 4 ? '🌱' : '✨';
    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Bubble Pop</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="mm-end-emoji">${emoji}</div>
        <div class="question">${score} popped!</div>
        <p class="subtitle">45-second bubble round</p>
        ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
        <div class="stats">
          <div class="stat"><div><div class="stat-label">Score</div><div class="stat-detail">correct bubbles</div></div><div class="stat-acc">${score}</div></div>
          <div class="stat"><div><div class="stat-label">Personal best</div><div class="stat-detail">Bubble Pop</div></div><div class="stat-acc">${res.isBest ? score : res.prevBest}</div></div>
        </div>
        <button class="primary" id="fz-bub-again">Play again</button>
        <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
      </main>
    `;
    document.getElementById('fz-bub-again')?.addEventListener('click', () => {
      BUB = null;
      startBubble();
    });
  }

  // ============================================================
  // 2. MEMORY MATCH
  // ============================================================
  let MEM = null;
  let MEM_TIMER = null;

  function stopMemoryTimer() {
    if (MEM_TIMER) { clearInterval(MEM_TIMER); MEM_TIMER = null; }
  }

  function memoryPairCount() {
    const b = currentBand();
    return b === '3-5' ? 4 : b === '6-7' ? 6 : 8;
  }

  function makeMemoryCards() {
    const count = memoryPairCount();
    const b = currentBand();
    const pairs = [];
    const used = new Set();
    let guard = 0;
    while (pairs.length < count && guard++ < 600) {
      let eq, ans;
      if (b === '3-5') {
        const x = rng(1, 4), y = rng(1, 4);
        const sum = x + y;
        if (sum < 2 || sum > 6) continue;
        eq = `${x} + ${y}`;
        ans = sum;
      } else if (b === '6-7') {
        const x = rng(4, 9), y = rng(3, 9);
        const sum = x + y;
        if (sum < 8 || sum > 18) continue;
        eq = `${x} + ${y}`;
        ans = sum;
      } else {
        if (Math.random() < 0.7) {
          const x = rng(2, 9), y = rng(2, 9);
          eq = `${x} × ${y}`;
          ans = x * y;
        } else {
          const y = rng(2, 9), q2 = rng(2, 9);
          eq = `${y * q2} ÷ ${y}`;
          ans = q2;
        }
      }
      if (used.has(ans)) continue;
      used.add(ans);
      pairs.push({ eq, ans });
    }
    const cards = [];
    pairs.forEach((p, i) => {
      cards.push({ pairId: i, kind: 'eq', label: p.eq, flipped: false, matched: false });
      cards.push({ pairId: i, kind: 'ans', label: String(p.ans), flipped: false, matched: false });
    });
    return shuffle(cards);
  }

  function startMemory() {
    stopMemoryTimer();
    MEM = {
      cards: makeMemoryCards(),
      pairs: memoryPairCount(),
      found: 0,
      moves: 0,
      first: null,
      second: null,
      lock: false,
      ended: false,
      startTime: Date.now(),
      elapsed: 0,
      points: 0,
      result: null
    };
    nav('fzMemory');
  }

  function updateMemCard(idx) {
    const el = document.querySelector(`[data-mem-idx="${idx}"]`);
    if (!el || !MEM) return;
    const c = MEM.cards[idx];
    if (!c) return;
    el.classList.toggle('flipped', c.flipped);
    el.classList.toggle('matched', !!c.matched);
  }

  function renderMemory() {
    const app = $('#app');
    if (!MEM) return nav('funzone');
    if (MEM.ended) return renderMemoryResult();

    const cols = 4;
    const gridHtml = MEM.cards.map((c, i) => `
      <button class="fz-mem-card ${c.flipped ? 'flipped' : ''} ${c.matched ? 'matched' : ''}" data-mem-idx="${i}" type="button">
        <span class="fz-mem-back">?</span>
        <span class="fz-mem-face ${c.label.length > 4 ? 'long' : ''}">${c.label}</span>
      </button>`).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Memory Match</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="fz-mem-hud">
          <span>Moves: <b id="fz-mem-moves">${MEM.moves}</b></span>
          <span>Pairs: <b id="fz-mem-pairs">${MEM.found}/${MEM.pairs}</b></span>
          <span>Time: <b id="fz-mem-time">0s</b></span>
        </div>
        <div class="fz-mem-grid" id="fz-mem-grid" style="grid-template-columns:repeat(${cols},1fr)">${gridHtml}</div>
        <p class="fz-tip">Match each calculation with its answer.</p>
      </main>
    `;

    const grid = document.getElementById('fz-mem-grid');
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.fz-mem-card');
      if (!card) return;
      memClick(Number(card.dataset.memIdx));
    });

    stopMemoryTimer();
    MEM_TIMER = setInterval(() => {
      if (!MEM || MEM.ended) return;
      MEM.elapsed = Math.floor((Date.now() - MEM.startTime) / 1000);
      const el = document.getElementById
      

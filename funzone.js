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
      const el = document.getElementById('fz-mem-time');
      if (el) el.textContent = MEM.elapsed + 's';
    }, 500);
  }

  function memClick(idx) {
    const m = MEM;
    if (!m || m.lock || m.ended) return;
    const c = m.cards[idx];
    if (!c || c.flipped || c.matched) return;
    c.flipped = true;
    updateMemCard(idx);
    Sound.beep(520, 0.04);
    if (m.first === null) { m.first = idx; return; }

    m.second = idx;
    m.moves++;
    const mv = document.getElementById('fz-mem-moves');
    if (mv) mv.textContent = m.moves;
    m.lock = true;

    const a = m.cards[m.first];
    const b = m.cards[m.second];
    const match = a.pairId === b.pairId && a.kind !== b.kind;

    if (match) {
      a.matched = true;
      b.matched = true;
      m.found++;
      Sound.correct();
      haptic(10);
      setTimeout(() => {
        if (!MEM || MEM !== m) return;
        updateMemCard(m.first);
        updateMemCard(m.second);
        const pr = document.getElementById('fz-mem-pairs');
        if (pr) pr.textContent = `${m.found}/${m.pairs}`;
        m.first = null;
        m.second = null;
        m.lock = false;
        if (m.found >= m.pairs) memoryEnd();
      }, 320);
    } else {
      Sound.wrong();
      setTimeout(() => {
        if (!MEM || MEM !== m) return;
        a.flipped = false;
        b.flipped = false;
        updateMemCard(m.first);
        updateMemCard(m.second);
        m.first = null;
        m.second = null;
        m.lock = false;
      }, 700);
    }
  }

  function memoryEnd() {
    const m = MEM;
    if (!m || m.ended) return;
    m.ended = true;
    m.elapsed = Math.floor((Date.now() - m.startTime) / 1000);
    stopMemoryTimer();
    const extra = Math.max(0, m.moves - m.pairs);
    m.points = Math.max(1, m.pairs * 10 - extra * 2);
    m.result = FZ.record(pidNow(), 'memory', m.points);
    render();
  }

  function renderMemoryResult() {
    const app = $('#app');
    const m = MEM;
    const res = m.result || { isBest: false, prevBest: 0 };
    const emoji = m.moves <= m.pairs + 2 ? '🏆' : m.moves <= m.pairs * 2 ? '🌟' : '✨';
    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Memory Match</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="mm-end-emoji">${emoji}</div>
        <div class="question">All matched!</div>
        <p class="subtitle">${m.pairs} pairs · ${m.moves} moves · ${m.elapsed}s</p>
        ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
        <div class="stats">
          <div class="stat"><div><div class="stat-label">Points</div><div class="stat-detail">fewer moves = more points</div></div><div class="stat-acc">${m.points}</div></div>
          <div class="stat"><div><div class="stat-label">Personal best</div><div class="stat-detail">Memory Match</div></div><div class="stat-acc">${res.isBest ? m.points : res.prevBest}</div></div>
        </div>
        <button class="primary" id="fz-mem-again">Play again</button>
        <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
      </main>
    `;
    document.getElementById('fz-mem-again')?.addEventListener('click', () => {
      MEM = null;
      startMemory();
    });
  }

  // ============================================================
  // 3. NUMBER MERGE
  // ============================================================
  let MER = null;

  function mergeConfig() {
    const b = currentBand();
    if (b === '3-5') return { size: 3, base: 1, target: 16 };
    if (b === '6-7') return { size: 3, base: 2, target: 32 };
    return { size: 4, base: 2, target: 64 };
  }

  function startMerge() {
    const cfg = mergeConfig();
    MER = {
      size: cfg.size,
      base: cfg.base,
      target: cfg.target,
      grid: new Array(cfg.size * cfg.size).fill(0),
      score: 0,
      won: false,
      ended: false,
      result: null,
      moves: 0
    };
    spawnMergeTile();
    spawnMergeTile();
    nav('fzMerge');
  }

  function spawnMergeTile() {
    const m = MER;
    if (!m) return;
    const empty = [];
    m.grid.forEach((v, i) => { if (!v) empty.push(i); });
    if (!empty.length) return;
    const idx = pick(empty);
    m.grid[idx] = Math.random() < 0.85 ? m.base : m.base * 2;
  }

  function mergeHasMoves(m) {
    const n = m.size;
    for (let i = 0; i < m.grid.length; i++) {
      if (!m.grid[i]) return true;
      const c = i % n;
      const r = Math.floor(i / n);
      if (c + 1 < n && m.grid[i] === m.grid[i + 1]) return true;
      if (r + 1 < n && m.grid[i] === m.grid[i + n]) return true;
    }
    return false;
  }

  function mergeTileClass(v) {
    const allowed = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048];
    let key = v;
    while (key > 2048) key = 2048;
    if (!allowed.includes(key)) key = 2;
    let cls = 'fz-tile fz-t' + key;
    if (v >= 128) cls += ' fz-tile-sm';
    if (v >= 1024) cls += ' fz-tile-xs';
    return cls;
  }

  function renderMergeGrid() {
    const grid = document.getElementById('fz-merge-grid');
    if (!grid || !MER) return;
    grid.innerHTML = MER.grid.map((v) => {
      if (!v) return '<div class="fz-tile fz-tile-empty"></div>';
      return `<div class="${mergeTileClass(v)}">${v}</div>`;
    }).join('');
  }

  function renderMerge() {
    const app = $('#app');
    if (!MER) return nav('funzone');
    if (MER.ended) return renderMergeResult();

    const m = MER;
    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Number Merge</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="fz-merge-hud">
          <span>Score: <b id="fz-merge-score">${m.score}</b></span>
          <span>Target: <b>${m.target}</b></span>
        </div>
        <div class="fz-merge-wrap" id="fz-merge-wrap">
          <div class="fz-merge-grid" id="fz-merge-grid" style="grid-template-columns:repeat(${m.size},1fr)"></div>
          <div class="fz-merge-arrows">
            <button class="fz-arrow" data-merge-dir="up" type="button">▲</button>
            <div class="fz-arrow-row">
              <button class="fz-arrow" data-merge-dir="left" type="button">◀</button>
              <button class="fz-arrow" data-merge-dir="down" type="button">▼</button>
              <button class="fz-arrow" data-merge-dir="right" type="button">▶</button>
            </div>
          </div>
        </div>
        <p class="fz-tip">Swipe or use arrows. Equal numbers merge and double!</p>
      </main>
    `;
    renderMergeGrid();

    const wrap = document.getElementById('fz-merge-wrap');
    wrap.querySelectorAll('[data-merge-dir]').forEach((b) => {
      b.addEventListener('click', () => moveMerge(b.dataset.mergeDir));
    });

    let ts = null;
    wrap.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      ts = { x: t.clientX, y: t.clientY };
    }, { passive: true });
    wrap.addEventListener('touchend', (e) => {
      if (!ts) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - ts.x;
      const dy = t.clientY - ts.y;
      ts = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) moveMerge(dx > 0 ? 'right' : 'left');
      else moveMerge(dy > 0 ? 'down' : 'up');
    }, { passive: true });
  }

  function moveMerge(dir) {
    const m = MER;
    if (!m || m.ended) return;
    const n = m.size;
    const old = m.grid.slice();
    const next = new Array(n * n).fill(0);
    let gained = 0;

    for (let line = 0; line < n; line++) {
      const vals = [];
      for (let i = 0; i < n; i++) {
        let r, c;
        if (dir === 'left') { r = line; c = i; }
        else if (dir === 'right') { r = line; c = n - 1 - i; }
        else if (dir === 'up') { r = i; c = line; }
        else { r = n - 1 - i; c = line; }
        const v = old[r * n + c];
        if (v) vals.push(v);
      }
      const merged = [];
      let skip = false;
      for (let i = 0; i < vals.length; i++) {
        if (skip) { skip = false; continue; }
        if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
          const v = vals[i] * 2;
          merged.push(v);
          gained += v;
          skip = true;
        } else {
          merged.push(vals[i]);
        }
      }
      for (let i = 0; i < n; i++) {
        const v = merged[i] || 0;
        let r, c;
        if (dir === 'left') { r = line; c = i; }
        else if (dir === 'right') { r = line; c = n - 1 - i; }
        else if (dir === 'up') { r = i; c = line; }
        else { r = n - 1 - i; c = line; }
        next[r * n + c] = v;
      }
    }

    let moved = false;
    for (let i = 0; i < old.length; i++) {
      if (old[i] !== next[i]) { moved = true; break; }
    }
    if (!moved) return;

    m.grid = next;
    m.moves++;
    if (gained) {
      m.score += gained;
      Sound.beep(560 + Math.min(320, Math.log2(Math.max(2, gained)) * 40), 0.08);
    }
    spawnMergeTile();

    const maxTile = Math.max(...m.grid);
    if (!m.won && maxTile >= m.target) {
      m.won = true;
      toast(`🎉 You reached ${m.target}! Keep going.`, 2400);
      Sound.correct();
    }

    if (!mergeHasMoves(m)) {
      m.ended = true;
      m.result = FZ.record(pidNow(), 'merge', m.score);
      render();
      return;
    }
    renderMergeGrid();
    const sc = document.getElementById('fz-merge-score');
    if (sc) sc.textContent = m.score;
  }

  function renderMergeResult() {
    const app = $('#app');
    const m = MER;
    const res = m.result || { isBest: false, prevBest: 0 };
    const maxTile = Math.max(...m.grid);
    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Number Merge</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="mm-end-emoji">${m.won ? '🏆' : '✨'}</div>
        <div class="question">${m.score} points</div>
        <p class="subtitle">Biggest tile: ${maxTile}${m.won ? ' · target reached!' : ''}</p>
        ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
        <div class="stats">
          <div class="stat"><div><div class="stat-label">Score</div><div class="stat-detail">${m.moves} moves</div></div><div class="stat-acc">${m.score}</div></div>
          <div class="stat"><div><div class="stat-label">Personal best</div><div class="stat-detail">Number Merge</div></div><div class="stat-acc">${res.isBest ? m.score : res.prevBest}</div></div>
        </div>
        <button class="primary" id="fz-merge-again">Play again</button>
        <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
      </main>
    `;
    document.getElementById('fz-merge-again')?.addEventListener('click', () => {
      MER = null;
      startMerge();
    });
  }

  // ============================================================
  // 4. PASS & PLAY DUEL
  // ============================================================
  let DUEL = null;

  function startDuel() {
    DUEL = {
      total: 5,
      round: 1,
      turn: 1,
      p1: 0,
      p2: 0,
      phase: 'handoff',
      q: null,
      answered: false,
      picked: null,
      result: null
    };
    nav('fzDuel');
  }

  function renderDuel() {
    const app = $('#app');
    if (!DUEL) return nav('funzone');
    const d = DUEL;

    if (d.phase === 'end') return renderDuelEnd();

    if (d.phase === 'handoff') {
      const who = d.turn === 1 ? 'Player 1' : 'Player 2';
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Pass & Play Duel</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="fz-duel-score">
            <span class="fz-duel-p1">P1: ${d.p1}</span>
            <span class="fz-duel-round">Round ${d.round}/${d.total}</span>
            <span class="fz-duel-p2">P2: ${d.p2}</span>
          </div>
          <div class="fz-duel-handoff ${d.turn === 1 ? 'p1' : 'p2'}">
            <div class="fz-duel-who">${who}’s turn</div>
            <p>Pass the device to ${who}. Don’t peek!</p>
            <button class="primary" id="fz-duel-ready">I’m ready</button>
          </div>
        </main>
      `;
      document.getElementById('fz-duel-ready')?.addEventListener('click', () => {
        d.phase = 'question';
        d.q = makeFastQuestion();
        d.answered = false;
        d.picked = null;
        render();
      });
      return;
    }

    const q = d.q || (d.q = makeFastQuestion());
    const who = d.turn === 1 ? 'Player 1' : 'Player 2';
    const opts = q.options.map((o) => {
      let cls = '';
      if (d.answered) {
        if (o.value === q.answer) cls = 'correct';
        else if (o.value === d.picked) cls = 'wrong';
      }
      return `<button class="opt-btn ${cls}" data-duel-opt="${o.value}" ${d.answered ? 'disabled' : ''}>${o.label}</button>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Pass & Play Duel</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="fz-duel-score">
          <span class="fz-duel-p1">P1: ${d.p1}</span>
          <span class="fz-duel-round">Round ${d.round}/${d.total}</span>
          <span class="fz-duel-p2">P2: ${d.p2}</span>
        </div>
        <div class="fz-duel-banner ${d.turn === 1 ? 'p1' : 'p2'}">${who}’s question</div>
        <div class="question">${q.prompt}</div>
        <div class="options">${opts}</div>
        ${d.answered ? `<div class="msg ${d.picked === q.answer ? 'ok' : 'try'}">${d.picked === q.answer ? 'Correct!' : 'Not quite — the answer is ' + q.answer + '.'}</div>` : ''}
        ${d.answered ? `<button class="primary" id="fz-duel-next">${d.turn === 2 && d.round === d.total ? 'See result' : 'Next turn'}</button>` : ''}
      </main>
    `;

    app.querySelectorAll('[data-duel-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (d.answered) return;
        const val = Number(b.dataset.duelOpt);
        d.answered = true;
        d.picked = val;
        const ok = val === d.q.answer;
        if (ok) {
          if (d.turn === 1) d.p1++; else d.p2++;
          Sound.correct();
          haptic(10);
        } else {
          Sound.wrong();
        }
        render();
      });
    });

    document.getElementById('fz-duel-next')?.addEventListener('click', advanceDuel);
  }

  function advanceDuel() {
    const d = DUEL;
    if (!d) return;
    if (d.turn === 1) {
      d.turn = 2;
      d.phase = 'handoff';
    } else {
      d.round++;
      if (d.round > d.total) {
        d.phase = 'end';
        d.result = FZ.record(pidNow(), 'duel', Math.max(d.p1, d.p2));
      } else {
        d.turn = 1;
        d.phase = 'handoff';
      }
    }
    d.q = null;
    d.answered = false;
    d.picked = null;
    render();
  }

  function renderDuelEnd() {
    const app = $('#app');
    const d = DUEL;
    const res = d.result || { isBest: false, prevBest: 0 };
    let title, emoji;
    if (d.p1 > d.p2) { title = 'Player 1 wins!'; emoji = '🏆'; }
    else if (d.p2 > d.p1) { title = 'Player 2 wins!'; emoji = '🏆'; }
    else { title = 'It’s a tie!'; emoji = '🤝'; }

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Pass & Play Duel</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="mm-end-emoji">${emoji}</div>
        <div class="question">${title}</div>
        <p class="subtitle">Final score</p>
        <div class="fz-duel-final">
          <div class="fz-duel-final-p p1"><span>Player 1</span><b>${d.p1}</b></div>
          <div class="fz-duel-final-p p2"><span>Player 2</span><b>${d.p2}</b></div>
        </div>
        ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
        <button class="primary" id="fz-duel-again">Play again</button>
        <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
      </main>
    `;
    document.getElementById('fz-duel-again')?.addEventListener('click', () => {
      DUEL = null;
      startDuel();
    });
  }

  // ============================================================
  // 5. FUN ZONE HOME
  // ============================================================
  function renderFunZone() {
    const app = $('#app');
    const pid = pidNow();
    const d = FZ.data(pid);
    const cards = GAMES.map((g) => {
      const best = d.best[g.id];
      const plays = d.plays[g.id] || 0;
      const stars = d.stars[g.id] || 0;
      return `
        <button class="fz-game-card" data-fz-game="${g.id}" type="button">
          <span class="fz-game-icon">${g.icon}</span>
          <div class="fz-game-info">
            <div class="fz-game-title">${g.title}</div>
            <div class="fz-game-desc">${g.desc}</div>
            <div class="fz-game-meta">${best !== undefined ? 'Best: ' + best : 'Not played yet'} · ${plays} play${plays === 1 ? '' : 's'}${stars ? ' · ' + '⭐'.repeat(stars) : ''}</div>
          </div>
          <span class="skill-badge">▶</span>
        </button>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Fun Zone</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <p class="subtitle">Play maths games — scores are saved on this device only.</p>
        <div class="fz-grid">${cards}</div>
      </main>
    `;

    $$('[data-fz-game]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.dataset.fzGame;
        if (id === 'bubble') startBubble();
        else if (id === 'memory') startMemory();
        else if (id === 'merge') startMerge();
        else if (id === 'duel') startDuel();
      });
    });
  }

  // ============================================================
  // 6. WRAP render(), renderHome()
  // ============================================================
  const _origRender = render;
  render = function () {
    if (S.screen !== 'fzBubble') stopBubble();
    if (S.screen !== 'fzMemory') stopMemoryTimer();
    switch (S.screen) {
      case 'funzone': return renderFunZone();
      case 'fzBubble': return renderBubble();
      case 'fzMemory': return renderMemory();
      case 'fzMerge': return renderMerge();
      case 'fzDuel': return renderDuel();
      default: return _origRender();
    }
  };

  function ensureFunZoneHomeCard() {
  if (typeof S === 'undefined' || S.screen !== 'home') return;
  const main = document.querySelector('#app main.container');
  if (!main) return;

  let btn = document.getElementById('fz-home-card');
  const menu = main.querySelector('.menu');
  const first = menu ? menu.querySelector('.menu-card') : null;

  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'fz-home-card';
    btn.className = 'menu-card';
    btn.dataset.nav = 'funzone';
    btn.innerHTML = `
      <span class="menu-icon">🎮</span>
      <div><div class="menu-title">Fun Zone</div><div class="menu-desc">Bubble Pop, Memory, Merge & Duel</div></div>
    `;
  }

  // Place right after the first menu card ("Practice skills")
  if (menu && first && btn.previousElementSibling !== first) {
    menu.insertBefore(btn, first.nextSibling);
  } else if (!btn.parentNode && main) {
    main.prepend(btn);
  }
}

const _origRenderHome = renderHome;
renderHome = function () {
  _origRenderHome();
  ensureFunZoneHomeCard();
};

// Also run after any DOM render, so it works even if wrapper order differs
(function () {
  const app = document.getElementById('app');
  if (app && !window._fzHomeObserver) {
    window._fzHomeObserver = new MutationObserver(() => {
      ensureFunZoneHomeCard();
    });
    window._fzHomeObserver.observe(app, { childList: true, subtree: true });
  }
  ensureFunZoneHomeCard();
})();
   

  // Keyboard arrows for Number Merge
  document.addEventListener('keydown', (e) => {
    if (S.screen !== 'fzMerge' || !MER || MER.ended) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); moveMerge('left'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); moveMerge('right'); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveMerge('up'); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); moveMerge('down'); }
  });

  // Boot
  try { if (typeof render === 'function') render(); } catch {}
})();

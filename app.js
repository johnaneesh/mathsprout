// ===== Storage =====
const Store = {
  _mem: {},
  _get(k) { try { return localStorage.getItem(k); } catch { return this._mem[k] || null; } },
  _set(k, v) { try { localStorage.setItem(k, v); } catch { this._mem[k] = v; } },
  get(skill) {
    return {
      total: parseInt(this._get('total_' + skill) || '0', 10),
      correct: parseInt(this._get('correct_' + skill) || '0', 10),
    };
  },
  record(skill, ok) {
    const s = this.get(skill);
    this._set('total_' + skill, String(s.total + 1));
    if (ok) this._set('correct_' + skill, String(s.correct + 1));
  },
};

// ===== State =====
const S = {
  screen: 'home',
  counting: null,
  bonds: null,
  trick: null,
};

const rng = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function newCounting() {
  const target = rng(1, 10);
  const set = new Set([target]);
  while (set.size < 3) set.add(rng(1, 10));
  const options = [...set].sort(() => Math.random() - 0.5);
  S.counting = { target, options, solved: false, message: null, picked: null };
}

function newBonds() {
  const a = rng(1, 9);
  const answer = 10 - a;
  const set = new Set([answer]);
  while (set.size < 3) set.add(rng(0, 10));
  const options = [...set].sort(() => Math.random() - 0.5);
  S.bonds = { a, answer, options, solved: false, message: null, picked: null };
}

function newTrick() {
  S.trick = { a: rng(6, 9), b: rng(5, 9), message: null };
}

// ===== Router =====
const app = document.getElementById('app');

function nav(screen) {
  S.screen = screen;
  if (screen === 'counting' && !S.counting) newCounting();
  if (screen === 'bonds' && !S.bonds) newBonds();
  if (screen === 'trick') newTrick();
  render();
  window.scrollTo(0, 0);
}

function render() {
  switch (S.screen) {
    case 'home': return renderHome();
    case 'counting': return renderCounting();
    case 'bonds': return renderBonds();
    case 'trick': return renderTrick();
    case 'parent': return renderParent();
  }
}

// ===== Screens =====
function renderHome() {
  app.innerHTML = `
    <header class="header"><h1>MathSprout</h1><span></span><span></span></header>
    <main class="container">
      <p class="subtitle">Ages 4–7 • No ads • No chat</p>
      <div class="menu">
        <button class="menu-card" data-nav="counting">
          <span class="menu-icon">●</span>
          <div><div class="menu-title">Counting dots</div><div class="menu-desc">How many? 1–10</div></div>
        </button>
        <button class="menu-card" data-nav="bonds">
          <span class="menu-icon">▦</span>
          <div><div class="menu-title">Number bonds to 10</div><div class="menu-desc">7 + ? = 10</div></div>
        </button>
        <button class="menu-card" data-nav="trick">
          <span class="menu-icon">💡</span>
          <div><div class="menu-title">Make 10 trick</div><div class="menu-desc">8 + 5 → 8 + 2 + 3</div></div>
        </button>
        <button class="menu-card" data-nav="parent">
          <span class="menu-icon">📊</span>
          <div><div class="menu-title">Parent dashboard</div><div class="menu-desc">Local progress only</div></div>
        </button>
      </div>
    </main>
  `;
}

function renderCounting() {
  const { target, options, solved, message, picked } = S.counting;
  const dots = Array.from({ length: target }, () => '<span class="dot"></span>').join('');
  const opts = options.map((n) => {
    const cls = picked === n ? (n === target ? 'correct' : 'wrong') : '';
    return `<button class="opt-btn ${cls}" data-opt="${n}" ${solved ? 'disabled' : ''}>${n}</button>`;
  }).join('');

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Counting dots</h1>
      <span></span>
    </header>
    <main class="container">
      <p class="question">How many dots?</p>
      <div class="dots">${dots}</div>
      <div class="options">${opts}</div>
      ${message ? `<p class="msg ${solved ? 'ok' : 'try'}">${message}</p>` : ''}
      ${solved ? `<button class="primary" data-action="next-counting">Next</button>` : ''}
    </main>
  `;
}

function renderBonds() {
  const { a, answer, options, solved, message, picked } = S.bonds;
  const filled = Array.from({ length: a }, () => '<span class="cell filled"></span>').join('');
  const empty = Array.from({ length: 10 - a }, () => '<span class="cell"></span>').join('');
  const opts = options.map((n) => {
    const cls = picked === n ? (n === answer ? 'correct' : 'wrong') : '';
    return `<button class="opt-btn ${cls}" data-opt="${n}" ${solved ? 'disabled' : ''}>${n}</button>`;
  }).join('');

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Bonds to 10</h1>
      <span></span>
    </header>
    <main class="container">
      <p class="question">${a} + ? = 10</p>
      <div class="tenframe">${filled}${empty}</div>
      <div class="options">${opts}</div>
      ${message ? `<p class="msg ${solved ? 'ok' : 'try'}">${message}</p>` : ''}
      ${solved ? `<button class="primary" data-action="next-bonds">Next</button>` : ''}
    </main>
  `;
}

function renderTrick() {
  const { a, b, message } = S.trick;
  const need = 10 - a;
  const rest = b - need;
  const total = 10 + rest;

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Make 10 trick</h1>
      <span></span>
    </header>
    <main class="container">
      <p class="question">${a} + ${b}</p>
      <div class="steps">
        <div class="step"><span class="step-num">1</span><span>Split ${b} into ${need} + ${rest}</span></div>
        <div class="step"><span class="step-num">2</span><span>${a} + ${need} = 10</span></div>
        <div class="step"><span class="step-num">3</span><span>10 + ${rest} = ${total}</span></div>
      </div>
      ${message ? `<p class="msg ok">${message}</p>` : ''}
      <button class="primary" data-action="new-trick">New example</button>
      <button class="secondary" data-action="got-trick">I get it</button>
    </main>
  `;
}

function renderParent() {
  const skills = [
    { key: 'counting', label: 'Counting' },
    { key: 'bonds10', label: 'Bonds to 10' },
    { key: 'make10', label: 'Make 10 trick' },
  ];

  const rows = skills.map(({ key, label }) => {
    const s = Store.get(key);
    const acc = s.total === 0 ? 0 : Math.round((s.correct / s.total) * 100);
    return `
      <div class="stat">
        <div>
          <div class="stat-label">${label}</div>
          <div class="stat-detail">${s.correct} correct of ${s.total}</div>
        </div>
        <div class="stat-acc">${acc}%</div>
      </div>`;
  }).join('');

  app.innerHTML = `
    <header class="header">
      <button class="back" data-nav="home">←</button>
      <h1>Parent dashboard</h1>
      <span></span>
    </header>
    <main class="container">
      <p class="subtitle">Local progress only. No data leaves this device.</p>
      <div class="stats">${rows}</div>
    </main>
  `;
}

// ===== Events =====
app.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.dataset.nav) return nav(btn.dataset.nav);

  if (btn.dataset.opt !== undefined && S.screen === 'counting' && !S.counting.solved) {
    const n = parseInt(btn.dataset.opt, 10);
    const ok = n === S.counting.target;
    Store.record('counting', ok);
    S.counting.picked = n;
    S.counting.solved = ok;
    S.counting.message = ok ? `Yes! ${S.counting.target} dots.` : 'Not yet. Count again.';
    return render();
  }

  if (btn.dataset.opt !== undefined && S.screen === 'bonds' && !S.bonds.solved) {
    const n = parseInt(btn.dataset.opt, 10);
    const ok = n === S.bonds.answer;
    Store.record('bonds10', ok);
    S.bonds.picked = n;
    S.bonds.solved = ok;
    S.bonds.message = ok ? `Correct! ${S.bonds.a} + ${S.bonds.answer} = 10.` : 'Try again. Count empty spaces.';
    return render();
  }

  if (btn.dataset.action === 'next-counting') { newCounting(); return render(); }
  if (btn.dataset.action === 'next-bonds') { newBonds(); return render(); }
  if (btn.dataset.action === 'new-trick') { newTrick(); return render(); }
  if (btn.dataset.action === 'got-trick') {
    Store.record('make10', true);
    S.trick.message = 'Nice! Keep practising.';
    return render();
  }
});

// ===== Boot =====
nav('home');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch((err) => {
      console.log('SW registration failed:', err);
    });
  });
}

/* ============================================================
   MathSprout — Phase 4 add-on (Application & Exploration)
   Word problems + bar models, puzzles, real-life missions, playground
   Loads after app.js, phase2.js, phase3.js.
   ============================================================ */

(function () {
  if (window._msPhase4Loaded) return;
  window._msPhase4Loaded = true;

  // ---------- State for Phase 4 ----------
  const P4 = {
    word: null,       // current word problem
    wordStep: 0,
    pyramid: null,    // { rows, values, locked, target, selected }
    detective: null,  // { a, b, wrong, right, explanation }
    mission: null,    // { type, ... }
    play: {           // playground tab state
      tab: 'tenframe',
      tf10: 0,
      tf20: 0,
      tens: 1,
      ones: 4,
      rows: 3,
      cols: 4,
      fracDenom: 4,
      fracNum: 2,
      clockHour: 3,
      clockMin: 0,
      coins: [10, 5, 2, 1]
    },
    prompt: null
  };

  // ---------- Helpers ----------
  const band = () => currentBand();

  function pickOp() {
    return pick(['+', '−', '×', '÷']);
  }

  // ============================================================
  // 1. WORD PROBLEMS + BAR MODELS
  // ============================================================
  function generateWordProblem() {
    const b = band();
    if (b === '3-5') {
      const total = rng(5, 10);
      const part = rng(1, total - 1);
      const rest = total - part;
      const items = pick(['apples', 'balloons', 'stickers', 'blocks']);
      return {
        text: `Asha has ${part} ${items}. Ben has ${rest} ${items}. How many ${items} altogether?`,
        type: 'part-whole',
        total, part, rest,
        question: `How many ${items} altogether?`,
        answer: total,
        min: 0, max: 15,
        steps: [
          `Asha has ${part}.`,
          `Ben has ${rest}.`,
          `Add them: ${part} + ${rest} = ${total}.`
        ]
      };
    }
    if (b === '6-7') {
      const start = rng(8, 15);
      const more = rng(3, 8);
      const answer = start + more;
      return {
        text: `Sam has ${start} marbles. He wins ${more} more. How many marbles does he have now?`,
        type: 'add-bar',
        start, more,
        question: 'How many marbles now?',
        answer,
        min: 5, max: 25,
        steps: [
          `Start with ${start}.`,
          `Add ${more} more.`,
          `${start} + ${more} = ${answer}.`
        ]
      };
    }
    // 8-10: 2-step or multiplication/comparison
    const mode = pick(['multi', 'compare', 'two-step']);
    if (mode === 'multi') {
      const groups = rng(3, 6);
      const per = rng(4, 9);
      const answer = groups * per;
      return {
        text: `There are ${groups} boxes. Each box holds ${per} pencils. How many pencils in all?`,
        type: 'mult-bar',
        groups, per,
        question: 'How many pencils in all?',
        answer,
        min: 5, max: 60,
        steps: [
          `${groups} equal groups.`,
          `Each group has ${per}.`,
          `${groups} × ${per} = ${answer}.`
        ]
      };
    }
    if (mode === 'compare') {
      const more = rng(4, 9);
      const diff = rng(3, 8);
      const answer = more + diff;
      return {
        text: `Mia has ${more} shells. Leo has ${diff} more shells than Mia. How many shells does Leo have?`,
        type: 'compare-bar',
        less: more, diff,
        question: 'How many shells does Leo have?',
        answer,
        min: 5, max: 25,
        steps: [
          `Mia has ${more}.`,
          `Leo has ${diff} more than Mia.`,
          `${more} + ${diff} = ${answer}.`
        ]
      };
    }
    const a = rng(12, 20);
    const b = rng(3, 8);
    const c = rng(2, 5);
    const answer = a - b + c;
    return {
      text: `A bus has ${a} seats. ${b} are empty. Then ${c} more people get on. How many people are on the bus now?`,
      type: 'two-step',
      a, b, c,
      question: 'How many people on the bus now?',
      answer,
      min: 0, max: 25,
      steps: [
        `${a} − ${b} = ${a - b} people to start.`,
        `Then add ${c} more.`,
        `${a - b} + ${c} = ${answer}.`
      ]
    };
  }

  function renderBarModel(w) {
    if (w.type === 'part-whole' || w.type === 'add-bar') {
      const left = w.part ?? w.start;
      const right = w.rest ?? w.more;
      const total = left + right;
      return `
        <div class="bar-model">
          <div class="bm-total">${total} ?</div>
          <div class="bm-row">
            <div class="bm-block bm-left" style="flex:${left}">${left}</div>
            <div class="bm-block bm-right" style="flex:${right}">${right}</div>
          </div>
        </div>`;
    }
    if (w.type === 'mult-bar') {
      const blocks = Array.from({ length: w.groups }, () => `<div class="bm-block bm-eq">${w.per}</div>`).join('');
      return `
        <div class="bar-model">
          <div class="bm-total">${w.answer} ?</div>
          <div class="bm-row bm-multi">${blocks}</div>
        </div>`;
    }
    if (w.type === 'compare-bar') {
      return `
        <div class="bar-model">
          <div class="bm-row">
            <div class="bm-label">Mia</div>
            <div class="bm-block bm-left" style="flex:${w.less}">${w.less}</div>
          </div>
          <div class="bm-row">
            <div class="bm-label">Leo</div>
            <div class="bm-block bm-left" style="flex:${w.less}">${w.less}</div>
            <div class="bm-block bm-right" style="flex:${w.diff}">${w.diff}</div>
          </div>
          <div class="bm-total">Leo = ?</div>
        </div>`;
    }
    return `
      <div class="bar-model">
        <div class="bm-row"><div class="bm-block bm-left" style="flex:${w.a}">${w.a}</div></div>
        <div class="bm-row"><div class="bm-block bm-right" style="flex:${w.b}">− ${w.b}</div></div>
        <div class="bm-row"><div class="bm-block bm-ok" style="flex:${w.c}">+ ${w.c}</div></div>
        <div class="bm-total">Total = ?</div>
      </div>`;
  }

  function renderWordProblem() {
    const app = $('#app');
    if (!P4.word) {
      P4.word = generateWordProblem();
      P4.wordStep = 0;
      P4.wordAnswered = false;
    }
    const w = P4.word;
    const answered = !!P4.wordAnswered;
    const correct = P4.wordPicked === w.answer;

    const opts = numOptions(w.answer, w.min, w.max, 4).map((o) => {
      let cls = '';
      if (answered) {
        if (o.value === w.answer) cls = 'correct';
        else if (o.value === P4.wordPicked) cls = 'wrong';
      }
      return `<button class="opt-btn ${cls}" data-word-opt="${o.value}" ${answered ? 'disabled' : ''}>${o.label}</button>`;
    }).join('');

    const stepsHtml = w.steps.slice(0, P4.wordStep).map((s, i) =>
      `<div class="hint-step"><b>${i + 1}.</b> ${s}</div>`
    ).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Word problems</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="report-card word-card">
          <p class="word-text">${w.text}</p>
          <button class="voice-btn" id="wp-read">🔊 Read aloud</button>
        </div>
        <div class="visual-wrap">${renderBarModel(w)}</div>
        <p class="question" style="font-size:20px">${w.question}</p>
        <div class="options">${opts}</div>
        ${answered ? `
          <div class="msg ${correct ? 'ok' : 'try'}">
            ${correct ? 'Correct! ' : 'Not quite. Here is how to solve it:'}
          </div>` : ''}
        ${stepsHtml ? `<div class="hint-box">${stepsHtml}</div>` : ''}
        <div class="word-actions">
          ${!answered && P4.wordStep < w.steps.length
            ? `<button class="secondary" id="wp-step">💡 Break it down</button>` : ''}
          ${answered
            ? `<button class="primary" id="wp-next">Next problem</button>` : ''}
        </div>
      </main>
    `;

    $('#wp-read')?.addEventListener('click', () => Voice.speak(w.text));
    $('#wp-step')?.addEventListener('click', () => {
      P4.wordStep = Math.min(w.steps.length, P4.wordStep + 1);
      renderWordProblem();
    });
    $('#wp-next')?.addEventListener('click', () => {
      P4.word = null;
      P4.wordAnswered = false;
      P4.wordStep = 0;
      renderWordProblem();
    });
  }

  // ============================================================
  // 2. NUMBER PYRAMIDS & ERROR DETECTIVE
  // ============================================================
  function newPyramid() {
    const size = band() === '3-5' ? 3 : band() === '6-7' ? 4 : 5;
    const base = Array.from({ length: size }, () => rng(1, 9));
    const rows = [base];
    for (let r = 1; r < size; r++) {
      const prev = rows[r - 1];
      const next = [];
      for (let i = 0; i < prev.length - 1; i++) next.push(prev[i] + prev[i + 1]);
      rows.push(next);
    }
    // Mask a middle/top cell
    const targetRow = rng(1, size - 1);
    const targetCol = rng(0, rows[targetRow].length - 1);
    const answer = rows[targetRow][targetCol];
    P4.pyramid = {
      size,
      rows,
      target: { r: targetRow, c: targetCol },
      answer,
      solved: false,
      picked: null,
      options: numOptions(answer, Math.max(1, answer - 6), answer + 6, 3)
    };
  }

  function renderPyramid() {
    const app = $('#app');
    if (!P4.pyramid) newPyramid();
    const p = P4.pyramid;

    const rowsHtml = p.rows.slice().reverse().map((row, revIdx) => {
      const r = p.rows.length - 1 - revIdx;
      const cells = row.map((val, c) => {
        const isTarget = r === p.target.r && c === p.target.c;
        if (!isTarget) return `<div class="pyr-cell">${val}</div>`;
        const cls = p.solved ? 'correct' : (p.picked !== null ? 'wrong' : 'target');
        return `<div class="pyr-cell ${cls}">${p.solved ? val : (p.picked !== null ? p.picked : '?')}</div>`;
      }).join('');
      return `<div class="pyr-row">${cells}</div>`;
    }).join('');

    const opts = p.options.map((o) => `
      <button class="opt-btn" data-pyr-opt="${o.value}" ${p.solved ? 'disabled' : ''}>${o.label}</button>
    `).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="puzzles">←</button>
        <h1>Number pyramid</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <p class="subtitle">Each block is the sum of the two blocks directly below it.</p>
        <div class="visual-wrap pyr-wrap">${rowsHtml}</div>
        <div class="options">${opts}</div>
        ${p.solved ? `<div class="msg ok">Correct! ${p.answer} fits the pyramid.</div>` : ''}
        ${p.solved ? `<button class="primary" id="pyr-next">New pyramid</button>` : ''}
      </main>
    `;
    $('#pyr-next')?.addEventListener('click', () => { P4.pyramid = null; renderPyramid(); });
  }

  function newDetective() {
    const cases = [
      { text: '8 + 5 = 12', wrong: 12, right: 13, why: '8 + 2 = 10, then 10 + 3 = 13 (Make 10).' },
      { text: '6 + 7 = 12', wrong: 12, right: 13, why: '6 + 6 = 12, plus 1 = 13 (Near double).' },
      { text: '9 × 4 = 35', wrong: 35, right: 36, why: '10 × 4 = 40, minus 4 = 36 (×9 trick).' },
      { text: '5 × 6 = 25', wrong: 25, right: 30, why: '10 × 6 = 60, half is 30 (×5 trick).' },
      { text: '49 + 27 = 75', wrong: 75, right: 76, why: '50 + 27 = 77, minus 1 = 76 (Round & adjust).' },
      { text: '3/4 of 20 = 10', wrong: 10, right: 15, why: '20 ÷ 4 = 5, then 5 × 3 = 15.' }
    ];
    const c = pick(cases);
    P4.detective = {
      ...c,
      solved: false,
      options: shuffle([
        { label: String(c.right), value: c.right },
        { label: String(c.wrong + 1), value: c.wrong + 1 },
        { label: String(Math.max(1, c.wrong - 2)), value: Math.max(1, c.wrong - 2) }
      ])
    };
  }

  function renderDetective() {
    const app = $('#app');
    if (!P4.detective) newDetective();
    const d = P4.detective;
    const opts = d.options.map((o) => `
      <button class="opt-btn" data-det-opt="${o.value}" ${d.solved ? 'disabled' : ''}>${o.label}</button>
    `).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="puzzles">←</button>
        <h1>Error detective</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="report-card">
          <h3>The monster wrote</h3>
          <p class="question" style="margin:10px 0">${d.text}</p>
          <p class="subtitle" style="margin:0">What is the correct answer?</p>
        </div>
        <div class="options">${opts}</div>
        ${d.solved ? `<div class="hint-box"><div class="hint-step">${d.why}</div></div>` : ''}
        ${d.solved ? `<button class="primary" id="det-next">Another case</button>` : ''}
      </main>
    `;
    $('#det-next')?.addEventListener('click', () => { P4.detective = null; renderDetective(); });
  }

  function renderPuzzleHub() {
    const app = $('#app');
    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Puzzles</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <p class="subtitle">Think, spot patterns, and catch mistakes.</p>
        <div class="menu">
          <button class="menu-card" data-nav="pyramid">
            <span class="menu-icon">🔺</span>
            <div><div class="menu-title">Number pyramid</div><div class="menu-desc">Add two blocks below to fill the one above</div></div>
          </button>
          <button class="menu-card" data-nav="detective">
            <span class="menu-icon">🕵️</span>
            <div><div class="menu-title">Error detective</div><div class="menu-desc">Spot the monster’s mistake and fix it</div></div>
          </button>
        </div>
      </main>
    `;
  }

  // ============================================================
  // 3. REAL-LIFE MISSIONS
  // ============================================================
  function newShopMission() {
    const itemPrice = pick([12, 15, 18, 22, 25]);
    const paid = pick([30, 40, 50]);
    const change = paid - itemPrice;
    P4.mission = {
      type: 'shop',
      text: `A toy costs ${itemPrice}p. You pay with ${paid}p. How much change do you get?`,
      answer: change,
      options: numOptions(change, 1, 40, 3),
      solved: false,
      picked: null,
      visual: 'coins'
    };
  }

  function newKitchenMission() {
    const base = rng(2, 5);
    const mult = pick([2, 3]);
    const answer = base * mult;
    P4.mission = {
      type: 'kitchen',
      text: `A recipe for 4 people needs ${base} cups of flour. How many cups for ${4 * mult} people?`,
      answer,
      options: numOptions(answer, 2, 20, 3),
      solved: false,
      picked: null,
      visual: 'groups'
    };
  }

  function newClockMission() {
    const startH = rng(1, 8);
    const dur = pick([15, 30, 45]);
    const endM = (0 + dur) % 60;
    const endH = startH + Math.floor(dur / 60);
    const answer = `${endH}:${String(endM).padStart(2, '0')}`;
    P4.mission = {
      type: 'clock',
      text: `It is ${startH}:00 now. A class lasts ${dur} minutes. What time does it finish?`,
      answer,
      options: shuffle([
        { label: answer, value: answer },
        { label: `${startH}:${String(dur).padStart(2, '0')}`, value: `${startH}:${String(dur).padStart(2, '0')}` },
        { label: `${endH + 1}:${String(endM).padStart(2, '0')}`, value: `${endH + 1}:${String(endM).padStart(2, '0')}` }
      ]),
      solved: false,
      picked: null,
      visual: 'clock'
    };
  }

  function newMeasureMission() {
    const n = rng(2, 8);
    const useMetres = Math.random() < 0.5;
    const answer = useMetres ? n * 100 : n * 10;
    P4.mission = {
      type: 'measure',
      text: useMetres
        ? `A rope is ${n} metres long. How many centimetres is that?`
        : `A ribbon is ${n} cm long. How many millimetres is that?`,
      answer,
      options: numOptions(answer, 10, 1000, 4),
      solved: false,
      picked: null,
      visual: 'measure'
    };
  }

  function renderMissionHub() {
    const app = $('#app');
    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Real-life missions</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <p class="subtitle">Use maths in everyday situations.</p>
        <div class="menu">
          <button class="menu-card" data-mission="shop">
            <span class="menu-icon">🛒</span>
            <div><div class="menu-title">Shop & change</div><div class="menu-desc">Pay and work out change</div></div>
          </button>
          <button class="menu-card" data-mission="kitchen">
            <span class="menu-icon">🥣</span>
            <div><div class="menu-title">Kitchen scaling</div><div class="menu-desc">Double or triple a recipe</div></div>
          </button>
          <button class="menu-card" data-mission="clock">
            <span class="menu-icon">🕒</span>
            <div><div class="menu-title">Class timetable</div><div class="menu-desc">Add minutes to a start time</div></div>
          </button>
          <button class="menu-card" data-mission="measure">
            <span class="menu-icon">📏</span>
            <div><div class="menu-title">Measuring jobs</div><div class="menu-desc">Convert cm, mm and metres</div></div>
          </button>
        </div>
      </main>
    `;
  }

  function renderMissionPlay() {
    const app = $('#app');
    if (!P4.mission) return renderMissionHub();
    const m = P4.mission;
    const opts = m.options.map((o) => {
      let cls = '';
      if (m.solved) {
        if (o.value === m.answer) cls = 'correct';
        else if (o.value === m.picked) cls = 'wrong';
      }
      return `<button class="opt-btn ${cls}" data-mission-opt="${o.value}" ${m.solved ? 'disabled' : ''}>${o.label}</button>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="mission">←</button>
        <h1>Mission</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="report-card">
          <p class="word-text">${m.text}</p>
          <button class="voice-btn" id="m-read">🔊 Read aloud</button>
        </div>
        <div class="options">${opts}</div>
        ${m.solved ? `<div class="msg ok">Mission complete! ${m.answer}</div>` : ''}
        ${m.solved ? `<button class="primary" id="m-next">Next mission</button>` : ''}
      </main>
    `;
    $('#m-read')?.addEventListener('click', () => Voice.speak(m.text));
    $('#m-next')?.addEventListener('click', () => {
      const type = m.type;
      P4.mission = null;
      startMission(type);
    });
  }

  function startMission(type) {
    if (type === 'shop') newShopMission();
    else if (type === 'kitchen') newKitchenMission();
    else if (type === 'clock') newClockMission();
    else newMeasureMission();
    nav('missionPlay');
  }

  // ============================================================
  // 4. MATHS PLAYGROUND (OPEN MANIPULATIVES)
  // ============================================================
  function newPlaygroundPrompt() {
    const tab = P4.play.tab;
    if (tab === 'tenframe') P4.prompt = `Show ${rng(4, 18)} on the ten-frames`;
    else if (tab === 'baseten') P4.prompt = `Show ${rng(15, 89)} with tens and ones`;
    else if (tab === 'array') P4.prompt = `Show ${rng(2, 5)} × ${rng(2, 6)} as an array`;
    else if (tab === 'fraction') P4.prompt = `Make ${rng(1, 3)}/${P4.play.fracDenom} shaded`;
    else if (tab === 'clock') P4.prompt = `Set the clock to ${rng(1, 12)}:${pick(['00', '30'])}`;
    else P4.prompt = `Make ${rng(10, 35)}p with coins`;
    renderPlayground();
  }

  function renderPlayground() {
    const app = $('#app');
    const p = P4.play;

    const tabs = [
      { id: 'tenframe', label: 'Ten-frame' },
      { id: 'baseten', label: 'Tens & ones' },
      { id: 'array', label: 'Array' },
      { id: 'fraction', label: 'Fractions' },
      { id: 'clock', label: 'Clock' },
      { id: 'coins', label: 'Coins' }
    ];

    const tabBtns = tabs.map((t) =>
      `<button class="pg-tab ${p.tab === t.id ? 'active' : ''}" data-pg-tab="${t.id}">${t.label}</button>`
    ).join('');

    let body = '';
    let readout = '';

    if (p.tab === 'tenframe') {
      const total = p.tf10 + p.tf20;
      const frame = (filled, offset) => Array.from({ length: 10 }, (_, i) => {
        const n = offset + i + 1;
        const on = n <= filled;
        return `<button class="tf-cell ${on ? 'filled' : ''}" data-tf="${n}"></button>`;
      }).join('');
      body = `
        <div class="two-tenframes">
          <div class="tf-frame">${frame(p.tf10, 0)}</div>
          <div class="tf-frame">${frame(p.tf20, 10)}</div>
        </div>
        <div class="pg-controls">
          <button class="secondary" data-tf-set="0">Clear</button>
          <button class="secondary" data-tf-set="10">Fill 10</button>
          <button class="secondary" data-tf-set="20">Fill 20</button>
        </div>`;
      readout = `${p.tf10} + ${p.tf20} = ${total}`;
    }

    if (p.tab === 'baseten') {
      const rods = Array.from({ length: p.tens }, () => '<span class="rod"></span>').join('');
      const cubes = Array.from({ length: p.ones }, () => '<span class="cube"></span>').join('');
      body = `
        <div class="baseten"><div class="rods">${rods}</div><div class="cubes">${cubes}</div></div>
        <div class="pg-controls">
          <button class="secondary" data-pg-ten="-1">− 10</button>
          <button class="secondary" data-pg-ten="1">+ 10</button>
          <button class="secondary" data-pg-one="-1">− 1</button>
          <button class="secondary" data-pg-one="1">+ 1</button>
        </div>`;
      readout = `${p.tens} tens + ${p.ones} ones = ${p.tens * 10 + p.ones}`;
    }

    if (p.tab === 'array') {
      const cells = Array.from({ length: p.rows * p.cols }, () => '<span class="array-cell"></span>').join('');
      body = `
        <div class="array-grid" style="grid-template-columns:repeat(${p.cols},1fr)">${cells}</div>
        <div class="pg-controls">
          <button class="secondary" data-pg-row="-1">− row</button>
          <button class="secondary" data-pg-row="1">+ row</button>
          <button class="secondary" data-pg-col="-1">− col</button>
          <button class="secondary" data-pg-col="1">+ col</button>
        </div>`;
      readout = `${p.rows} × ${p.cols} = ${p.rows * p.cols}`;
    }

    if (p.tab === 'fraction') {
      const parts = Array.from({ length: p.fracDenom }, (_, i) =>
        `<button class="frac-part ${i < p.fracNum ? 'shaded' : ''}" data-frac-part="${i + 1}"></button>`
      ).join('');
      const denomBtns = [2, 3, 4, 5, 6, 8, 10].map((d) =>
        `<button class="pill-btn ${p.fracDenom === d ? 'selected' : ''}" data-frac-denom="${d}">/${d}</button>`
      ).join('');
      body = `
        <div class="fraction-parts">${parts}</div>
        <div class="pg-controls">${denomBtns}</div>`;
      readout = `${p.fracNum}/${p.fracDenom}`;
    }

    if (p.tab === 'clock') {
      const hourAngle = ((p.clockHour % 12) + p.clockMin / 60) * 30;
      const minAngle = p.clockMin * 6;
      const timeStr = `${p.clockHour}:${String(p.clockMin).padStart(2, '0')}`;
      body = `
        <div class="clock-wrap">
          <svg class="clock-svg" viewBox="0 0 140 140">
            <circle cx="70" cy="70" r="64" fill="var(--surface)" stroke="var(--accent)" stroke-width="6"/>
            <text x="70" y="22" text-anchor="middle" font-size="14" fill="var(--ink)">12</text>
            <text x="118" y="70" text-anchor="middle" font-size="14" fill="var(--ink)">3</text>
            <text x="70" y="118" text-anchor="middle" font-size="14" fill="var(--ink)">6</text>
            <text x="22" y="70" text-anchor="middle" font-size="14" fill="var(--ink)">9</text>
            <line x1="70" y1="70" x2="70" y2="38" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" transform="rotate(${hourAngle} 70 70)"/>
            <line x1="70" y1="70" x2="70" y2="24" stroke="var(--accent-d)" stroke-width="4" stroke-linecap="round" transform="rotate(${minAngle} 70 70)"/>
            <circle cx="70" cy="70" r="6" fill="var(--accent-d)"/>
          </svg>
        </div>
        <div class="pg-controls">
          <button class="secondary" data-clk-h="-1">− 1h</button>
          <button class="secondary" data-clk-h="1">+ 1h</button>
          <button class="secondary" data-clk-m="-15">− 15m</button>
          <button class="secondary" data-clk-m="15">+ 15m</button>
        </div>`;
      readout = timeStr;
    }

    if (p.tab === 'coins') {
      const total = p.coins.reduce((s, v) => s + v, 0);
      const list = p.coins.map((v) => `<div class="coin">${v}</div>`).join('');
      body = `
        <div class="coins-wrap">${list || '<p class="subtitle">No coins yet</p>'}</div>
        <div class="pg-controls">
          ${[1, 2, 5, 10, 20, 50].map((v) => `<button class="secondary" data-add-coin="${v}">+${v}p</button>`).join('')}
          <button class="secondary" data-pg-clear-coins>Clear</button>
        </div>`;
      readout = `${total}p`;
    }

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="home">←</button>
        <h1>Maths playground</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <p class="subtitle">Free play — no score, just explore.</p>
        <div class="pg-tabs">${tabBtns}</div>
        ${P4.prompt ? `<div class="pg-prompt">🎯 ${P4.prompt}</div>` : ''}
        <div class="visual-wrap pg-canvas">${body}</div>
        <div class="pg-readout">${readout}</div>
        <button class="primary" id="pg-prompt-btn">🎯 Give me a “Show me…” challenge</button>
      </main>
    `;

    $('#pg-prompt-btn')?.addEventListener('click', newPlaygroundPrompt);
  }

  // ============================================================
  // 5. WRAP render(), renderHome(), and click handling
  // ============================================================
  const _origRender = render;
  render = function () {
    if (S.screen === 'wordProb') return renderWordProblem();
    if (S.screen === 'puzzles') return renderPuzzleHub();
    if (S.screen === 'pyramid') return renderPyramid();
    if (S.screen === 'detective') return renderDetective();
    if (S.screen === 'mission') return renderMissionHub();
    if (S.screen === 'missionPlay') return renderMissionPlay();
    if (S.screen === 'playground') return renderPlayground();
    return _origRender();
  };

  const _origRenderHome = renderHome;
  renderHome = function () {
    _origRenderHome();
    const main = document.querySelector('#app main.container');
    if (!main || document.getElementById('p4-home-cards')) return;
    const div = document.createElement('div');
    div.id = 'p4-home-cards';
    div.className = 'menu';
    div.style.marginTop = '14px';
    div.innerHTML = `
      <button class="menu-card" data-nav="wordProb">
        <span class="menu-icon">📝</span>
        <div><div class="menu-title">Word problems</div><div class="menu-desc">Bar models & step-by-step solving</div></div>
      </button>
      <button class="menu-card" data-nav="puzzles">
        <span class="menu-icon">🧩</span>
        <div><div class="menu-title">Puzzles & detective</div><div class="menu-desc">Pyramids & fix the mistake</div></div>
      </button>
      <button class="menu-card" data-nav="mission">
        <span class="menu-icon">🌍</span>
        <div><div class="menu-title">Real-life missions</div><div class="menu-desc">Shop, kitchen, clock, measuring</div></div>
      </button>
      <button class="menu-card" data-nav="playground">
        <span class="menu-icon">🧪</span>
        <div><div class="menu-title">Maths playground</div><div class="menu-desc">Free play manipulatives</div></div>
      </button>
    `;
    main.appendChild(div);
  };

  // Phase 4 click handling (runs before app.js handler; stops if handled)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    // Word problem option
    if (btn.dataset.wordOpt !== undefined && S.screen === 'wordProb') {
      if (P4.wordAnswered) return;
      const picked = Number(btn.dataset.wordOpt);
      P4.wordPicked = picked;
      P4.wordAnswered = true;
      const ok = picked === P4.word.answer;
      P4.wordStep = P4.word.steps.length;
      if (ok) { Sound.correct(); haptic(15); } else { Sound.wrong(); }
      renderWordProblem();
      return;
    }

    // Pyramid answer
    if (btn.dataset.pyrOpt !== undefined && S.screen === 'pyramid') {
      const p = P4.pyramid;
      if (!p || p.solved) return;
      const val = Number(btn.dataset.pyrOpt);
      p.picked = val;
      if (val === p.answer) { p.solved = true; Sound.correct(); }
      else { Sound.wrong(); }
      renderPyramid();
      return;
    }

    // Detective answer
    if (btn.dataset.detOpt !== undefined && S.screen === 'detective') {
      const d = P4.detective;
      if (!d || d.solved) return;
      if (Number(btn.dataset.detOpt) === d.right) { d.solved = true; Sound.correct(); }
      else { Sound.wrong(); }
      renderDetective();
      return;
    }

    // Mission selection
    if (btn.dataset.mission && S.screen === 'mission') {
      startMission(btn.dataset.mission);
      return;
    }

    // Mission answer
    if (btn.dataset.missionOpt !== undefined && S.screen === 'missionPlay') {
      const m = P4.mission;
      if (!m || m.solved) return;
      const raw = btn.dataset.missionOpt;
      const val = isNaN(Number(raw)) ? raw : Number(raw);
      m.picked = val;
      if (val === m.answer) { m.solved = true; Sound.correct(); }
      else { Sound.wrong(); }
      renderMissionPlay();
      return;
    }

    // Playground tab
    if (btn.dataset.pgTab) {
      P4.play.tab = btn.dataset.pgTab;
      P4.prompt = null;
      renderPlayground();
      return;
    }
    // Playground ten-frame
    if (btn.dataset.tf !== undefined) {
      const n = Number(btn.dataset.tf);
      if (n <= 10) P4.play.tf10 = P4.play.tf10 === n ? n - 1 : n;
      else P4.play.tf20 = P4.play.tf20 === (n - 10) ? (n - 10) - 1 : (n - 10);
      Sound.beep(500, 0.05);
      renderPlayground();
      return;
    }
    if (btn.dataset.tfSet !== undefined) {
      const v = Number(btn.dataset.tfSet);
      P4.play.tf10 = Math.min(10, v);
      P4.play.tf20 = Math.max(0, v - 10);
      renderPlayground();
      return;
    }
    // Playground baseten
    if (btn.dataset.pgTen !== undefined) {
      P4.play.tens = Math.max(0, Math.min(9, P4.play.tens + Number(btn.dataset.pgTen)));
      renderPlayground(); return;
    }
    if (btn.dataset.pgOne !== undefined) {
      P4.play.ones = Math.max(0, Math.min(9, P4.play.ones + Number(btn.dataset.pgOne)));
      renderPlayground(); return;
    }
    // Playground array
    if (btn.dataset.pgRow !== undefined) {
      P4.play.rows = Math.max(1, Math.min(10, P4.play.rows + Number(btn.dataset.pgRow)));
      renderPlayground(); return;
    }
    if (btn.dataset.pgCol !== undefined) {
      P4.play.cols = Math.max(1, Math.min(10, P4.play.cols + Number(btn.dataset.pgCol)));
      renderPlayground(); return;
    }
    // Playground fraction
    if (btn.dataset.fracDenom !== undefined) {
      P4.play.fracDenom = Number(btn.dataset.fracDenom);
      P4.play.fracNum = Math.min(P4.play.fracNum, P4.play.fracDenom);
      renderPlayground(); return;
    }
    if (btn.dataset.fracPart !== undefined) {
      const k = Number(btn.dataset.fracPart);
      P4.play.fracNum = P4.play.fracNum === k ? k - 1 : k;
      renderPlayground(); return;
    }
    // Playground clock
    if (btn.dataset.clkH !== undefined) {
      P4.play.clockHour = ((P4.play.clockHour - 1 + Number(btn.dataset.clkH)) % 12 + 12) % 12 + 1;
      renderPlayground(); return;
    }
    if (btn.dataset.clkM !== undefined) {
      P4.play.clockMin = ((P4.play.clockMin + Number(btn.dataset.clkM)) % 60 + 60) % 60;
      renderPlayground(); return;
    }
    // Playground coins
    if (btn.dataset.addCoin !== undefined) {
      P4.play.coins.push(Number(btn.dataset.addCoin));
      renderPlayground(); return;
    }
    if (btn.dataset.pgClearCoins !== undefined) {
      P4.play.coins = [];
      renderPlayground(); return;
    }
  }, true);

  // ---------- Re-render ----------
  if (typeof render === 'function') render();
})();

/* ============================================================
   MathSprout — Fun Zone v2
   Math Tic-Tac-Toe, Dice Sum (Pig), Number Snake
   Loads after funzone.js
   ============================================================ */

(function () {
  if (window._msFunZone2Loaded) return;
  window._msFunZone2Loaded = true;
  console.log('Fun Zone v2 loaded');

  // ---------- Helpers ----------
  function fz2Pid() {
    try {
      return (typeof S !== 'undefined' && S.profileId) ||
        (typeof Profiles !== 'undefined' ? Profiles.activeId() : null);
    } catch { return null; }
  }

  function fz2Data(pid) {
    return Store.getJSON('fz_' + pid, { plays: {}, best: {}, stars: {} });
  }

  function fz2Save(pid, d) {
    Store.setJSON('fz_' + pid, d);
  }

  function recordFZ2(gameId, score) {
    const pid = fz2Pid();
    if (!pid) return { isBest: false, prevBest: 0 };
    const d = fz2Data(pid);
    d.plays[gameId] = (d.plays[gameId] || 0) + 1;
    const prevBest = d.best[gameId] || 0;
    const isBest = score > prevBest;
    if (isBest) d.best[gameId] = score;
    d.stars[gameId] = Math.min(5, (d.stars[gameId] || 0) + 1);
    fz2Save(pid, d);
    return { isBest, prevBest };
  }

  const FZ2_GAMES = [
    { id: 'ttt',   icon: '⭕', title: 'Math Tic-Tac-Toe', desc: 'Answer to claim a square vs AI' },
    { id: 'dice',  icon: '🎲', title: 'Dice Sum (Pig)',   desc: 'Roll, add, bank or risk it' },
    { id: 'snake', icon: '🐍', title: 'Number Snake',     desc: 'Eat numbers that sum to the target' }
  ];

  // ============================================================
  // 1. MATH TIC-TAC-TOE
  // ============================================================
  const TTT_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  let TTT = null;
  let TTT_TIMER = null;

  function clearTTTTimer() {
    if (TTT_TIMER) { clearTimeout(TTT_TIMER); TTT_TIMER = null; }
  }

  function tttBandPool() {
    const b = currentBand();
    if (b === '3-5') return [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    if (b === '6-7') return [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
    return [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 25, 27, 28, 30, 32, 35, 36, 40, 42, 45, 48, 49, 54, 56, 63, 64, 72, 81];
  }

  function tttMakeQuestion(ans) {
    const b = currentBand();
    if (b === '3-5') {
      const a = rng(1, Math.max(1, ans - 1));
      const c = ans - a;
      if (c <= 0) return '1 + 1 = ?';
      return `${a} + ${c} = ?`;
    }
    if (b === '6-7') {
      if (ans >= 5 && Math.random() < 0.5) {
        const off = rng(1, Math.min(9, ans - 1));
        return `${ans + off} − ${off} = ?`;
      }
      const a = rng(1, Math.max(1, ans - 1));
      return `${a} + ${ans - a} = ?`;
    }
    const factors = [];
    for (let f = 2; f <= 9; f++) {
      if (ans % f === 0 && ans / f >= 2 && ans / f <= 12) factors.push(f);
    }
    if (factors.length && Math.random() < 0.55) {
      const f = pick(factors);
      return `${f} × ${ans / f} = ?`;
    }
    if (Math.random() < 0.5 && ans >= 6) {
      const off = rng(1, Math.min(20, ans - 1));
      return `${ans + off} − ${off} = ?`;
    }
    const a = rng(2, Math.max(2, ans - 2));
    return `${a} + ${ans - a} = ?`;
  }

  function tttFindLine(marks, mark) {
    for (const line of TTT_LINES) {
      let count = 0;
      let emptyIdx = -1;
      for (const i of line) {
        if (marks[i] === mark) count++;
        else if (!marks[i]) emptyIdx = i;
      }
      if (count === 2 && emptyIdx !== -1) return emptyIdx;
    }
    return -1;
  }

  function tttCheckWin(marks) {
    for (const line of TTT_LINES) {
      if (marks[line[0]] && marks[line[0]] === marks[line[1]] && marks[line[1]] === marks[line[2]]) {
        if (TTT) TTT.winLine = line;
        return marks[line[0]];
      }
    }
    if (marks.every((m) => m)) return 'draw';
    return null;
  }

  function tttNextQuestion() {
    if (!TTT || TTT.phase === 'end') return;
    const empties = [];
    TTT.marks.forEach((m, i) => { if (!m) empties.push(i); });
    if (!empties.length) return;
    const idx = pick(empties);
    TTT.targetIdx = idx;
    TTT.answer = TTT.nums[idx];
    TTT.question = tttMakeQuestion(TTT.answer);
  }

  function startTTT() {
    clearTTTTimer();
    const pool = shuffle(tttBandPool()).slice(0, 9);
    TTT = {
      nums: pool,
      marks: new Array(9).fill(''),
      turn: 'X',
      phase: 'player',
      question: null,
      answer: null,
      targetIdx: null,
      message: 'Tap the correct answer to claim a square.',
      lastWrong: null,
      winLine: null,
      result: null,
      endInfo: null
    };
    tttNextQuestion();
    nav('fzTTT');
  }

  function tttHumanPick(idx) {
    const t = TTT;
    if (!t || t.phase !== 'player' || t.marks[idx]) return;

    if (t.nums[idx] === t.answer) {
      t.marks[idx] = 'X';
      t.lastWrong = null;
      t.message = 'Nice! Square claimed.';
      Sound.correct();
      haptic(12);
      const w = tttCheckWin(t.marks);
      if (w) return tttFinish(w);
      t.turn = 'O';
      t.phase = 'ai';
      t.message = 'AI is thinking…';
      renderTTT();
      TTT_TIMER = setTimeout(tttAITurn, 900);
    } else {
      t.lastWrong = idx;
      t.message = `Oops, ${t.nums[idx]} is not the answer. AI’s turn.`;
      Sound.wrong();
      t.turn = 'O';
      t.phase = 'ai';
      renderTTT();
      TTT_TIMER = setTimeout(tttAITurn, 900);
    }
  }

  function tttAITurn() {
    const t = TTT;
    if (!t || t.phase !== 'ai' || t.turn !== 'O') return;
    const b = currentBand();
    const empties = [];
    t.marks.forEach((m, i) => { if (!m) empties.push(i); });
    if (!empties.length) return tttFinish('draw');

    let targetIdx = -1;
    const winO = tttFindLine(t.marks, 'O');
    const winX = tttFindLine(t.marks, 'X');

    if (winO !== -1) targetIdx = winO;
    else if (b === '8-10' && winX !== -1) targetIdx = winX;
    else if (b === '6-7' && winX !== -1 && Math.random() < 0.75) targetIdx = winX;
    else targetIdx = pick(empties);

    const aiAns = t.nums[targetIdx];
    const q = tttMakeQuestion(aiAns);
    const solveProb = b === '3-5' ? 0.65 : b === '6-7' ? 0.82 : 0.92;
    const solved = Math.random() < solveProb;

    if (solved) {
      t.marks[targetIdx] = 'O';
      Sound.beep(480, 0.08);
      t.message = `AI answered ${q.replace(' = ?', ' = ' + aiAns)} correctly.`;
      const w = tttCheckWin(t.marks);
      if (w) return tttFinish(w);
      t.turn = 'X';
      t.phase = 'player';
      t.message += ' Your turn.';
      tttNextQuestion();
      renderTTT();
    } else {
      const others = empties.filter((i) => i !== targetIdx);
      const wrongIdx = others.length ? pick(others) : targetIdx;
      t.message = `AI guessed ${q.replace(' = ?', ' = ' + t.nums[wrongIdx])} — wrong! Your turn.`;
      t.turn = 'X';
      t.phase = 'player';
      tttNextQuestion();
      renderTTT();
    }
  }

  function tttFinish(w) {
    const t = TTT;
    if (!t) return;
    clearTTTTimer();
    t.phase = 'end';
    let points = 10;
    let title = 'AI wins!';
    let emoji = '🤖';
    if (w === 'X') { points = 100; title = 'You win!'; emoji = '🏆'; }
    else if (w === 'draw') { points = 50; title = 'It’s a draw!'; emoji = '🤝'; }
    t.endInfo = { w, points, title, emoji };
    t.result = recordFZ2('ttt', points);
    Sound.beep(w === 'X' ? 880 : 320, 0.15);
    renderTTT();
  }

  function renderTTT() {
    const app = $('#app');
    if (!TTT) return nav('funzone');
    const t = TTT;

    if (t.phase === 'end') {
      const info = t.endInfo || { title: 'Game over', points: 0, emoji: '✨' };
      const res = t.result || { isBest: false, prevBest: 0 };
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Math Tic-Tac-Toe</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">${info.emoji}</div>
          <div class="question">${info.title}</div>
          <p class="subtitle">${t.marks.filter((m) => m === 'X').length} squares claimed</p>
          ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
          <div class="stats">
            <div class="stat"><div><div class="stat-label">Points</div><div class="stat-detail">win 100 · draw 50</div></div><div class="stat-acc">${info.points}</div></div>
            <div class="stat"><div><div class="stat-label">Personal best</div><div class="stat-detail">Tic-Tac-Toe</div></div><div class="stat-acc">${res.isBest ? info.points : res.prevBest}</div></div>
          </div>
          <button class="primary" id="fz2-ttt-again">Play again</button>
          <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
        </main>`;
      document.getElementById('fz2-ttt-again')?.addEventListener('click', () => startTTT());
      return;
    }

    const cells = t.marks.map((m, i) => {
      const num = t.nums[i];
      const claimed = !!m;
      const isWin = t.winLine && t.winLine.includes(i);
      const cls = `fz2-ttt-cell ${claimed ? (m === 'X' ? 'x' : 'o') : ''} ${isWin ? 'win' : ''} ${t.lastWrong === i ? 'wrong' : ''}`;
      return `
        <button class="${cls}" data-ttt-cell="${i}" type="button" ${claimed ? 'disabled' : ''}>
          <span class="fz2-ttt-num">${num}</span>
          ${claimed ? `<span class="fz2-ttt-mark">${m}</span>` : ''}
        </button>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Math Tic-Tac-Toe</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="fz2-ttt-status"><span>You: X</span><span>AI: O</span></div>
        <div class="fz2-ttt-q">${t.phase === 'ai' ? 'AI is thinking…' : (t.question || '')}</div>
        <div class="fz2-ttt-board">${cells}</div>
        <p class="fz2-ttt-msg">${t.message || ''}</p>
        <p class="fz-tip">Tap the square with the right answer to claim it.</p>
      </main>`;
  }

  // ============================================================
  // 2. DICE SUM (PIG)
  // ============================================================
  let DICE = null;
  let DICE_TIMER = null;

  function clearDiceTimer() {
    if (DICE_TIMER) { clearTimeout(DICE_TIMER); DICE_TIMER = null; }
  }

  function startDiceMenu() {
    clearDiceTimer();
    DICE = { phase: 'menu' };
    nav('fzDice');
  }

  function startDice(mode) {
    clearDiceTimer();
    DICE = {
      mode,
      dice: [1, 1],
      turnPoints: 0,
      banked: 0,
      aiBanked: 0,
      aiTurnPoints: 0,
      turnsLeft: 10,
      turn: 'player',
      phase: 'roll',
      message: 'Roll the dice!',
      lastRoll: null,
      result: null,
      endInfo: null
    };
    renderDice();
  }

  function dicePips(n) {
    const map = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    const pips = map[n] || [];
    return `<div class="fz2-die">${Array.from({ length: 9 }, (_, i) =>
      `<span class="fz2-pip ${pips.includes(i) ? 'on' : ''}"></span>`
    ).join('')}</div>`;
  }

  function diceRoll() {
    const d = DICE;
    if (!d || d.phase !== 'roll') return;
    if (d.mode === 'ai' && d.turn !== 'player') return;

    const useOne = currentBand() === '3-5';
    const d1 = rng(1, 6);
    const d2 = useOne ? 0 : rng(1, 6);
    d.dice = useOne ? [d1] : [d1, d2];
    d.lastRoll = d.dice.slice();

    const bust = d.dice.some((v) => v === 1);
    const sum = d.dice.reduce((s, v) => s + v, 0);

    if (bust) {
      d.turnPoints = 0;
      d.phase = 'bust';
      d.message = 'Bust! Rolled a 1 — turn points lost.';
      Sound.wrong();
      renderDice();
      DICE_TIMER = setTimeout(() => diceNextTurn(), 900);
    } else {
      d.turnPoints += sum;
      Sound.beep(520 + sum * 10, 0.07);
      d.message = `Rolled ${d.dice.join(' + ')} = ${sum}.`;
      renderDice();
    }
  }

  function diceBank() {
    const d = DICE;
    if (!d || d.phase !== 'roll') return;
    if (d.mode === 'ai' && d.turn !== 'player') return;
    if (d.turnPoints <= 0) return;

    d.banked += d.turnPoints;
    d.message = `Banked ${d.turnPoints}!`;
    d.turnPoints = 0;
    Sound.correct();

    if (d.mode === 'ai' && d.banked >= 50) {
      return diceFinish('player');
    }
    d.phase = 'bank';
    renderDice();
    DICE_TIMER = setTimeout(() => diceNextTurn(), 700);
  }

  function diceNextTurn() {
    const d = DICE;
    if (!d || d.phase === 'end') return;

    if (d.mode === 'solo') {
      d.turnsLeft--;
      if (d.turnsLeft <= 0) return diceFinish('solo');
      d.phase = 'roll';
      d.message = 'New turn — roll or bank.';
      renderDice();
      return;
    }

    if (d.turn === 'player') {
      d.turn = 'ai';
      d.aiTurnPoints = 0;
      d.phase = 'ai';
      d.message = 'AI turn…';
      renderDice();
      DICE_TIMER = setTimeout(diceAIStep, 700);
    } else {
      d.turn = 'player';
      d.phase = 'roll';
      d.turnPoints = 0;
      d.message = 'Your turn — roll or bank.';
      renderDice();
    }
  }

  function diceAIStep() {
    const d = DICE;
    if (!d || d.phase === 'end' || d.turn !== 'ai') return;

    const useOne = currentBand() === '3-5';
    const d1 = rng(1, 6);
    const d2 = useOne ? 0 : rng(1, 6);
    d.dice = useOne ? [d1] : [d1, d2];

    const bust = d.dice.some((v) => v === 1);
    const sum = d.dice.reduce((s, v) => s + v, 0);

    if (bust) {
      d.aiTurnPoints = 0;
      d.message = 'AI rolled a 1 and lost its turn points!';
      Sound.wrong();
      renderDice();
      DICE_TIMER = setTimeout(() => {
        if (!DICE || DICE.phase === 'end') return;
        DICE.turn = 'player';
        DICE.phase = 'roll';
        DICE.turnPoints = 0;
        DICE.message = 'Your turn!';
        renderDice();
      }, 800);
      return;
    }

    d.aiTurnPoints += sum;
    d.message = `AI rolled ${d.dice.join(' + ')} = ${sum} (turn total ${d.aiTurnPoints}).`;
    renderDice();

    if (d.aiTurnPoints >= 16 || d.aiBanked + d.aiTurnPoints >= 50) {
      DICE_TIMER = setTimeout(() => {
        if (!DICE || DICE.phase === 'end') return;
        d.aiBanked += d.aiTurnPoints;
        d.aiTurnPoints = 0;
        d.message = `AI banks! AI total ${d.aiBanked}.`;
        Sound.beep(420, 0.1);
        renderDice();
        if (d.aiBanked >= 50) {
          DICE_TIMER = setTimeout(() => diceFinish('ai'), 700);
        } else {
          DICE_TIMER = setTimeout(() => {
            if (!DICE || DICE.phase === 'end') return;
            DICE.turn = 'player';
            DICE.phase = 'roll';
            DICE.turnPoints = 0;
            DICE.message = 'Your turn!';
            renderDice();
          }, 700);
        }
      }, 600);
    } else {
      DICE_TIMER = setTimeout(diceAIStep, 700);
    }
  }

  function diceFinish(winner) {
    const d = DICE;
    if (!d || d.phase === 'end') return;
    clearDiceTimer();
    d.phase = 'end';

    let points = d.banked;
    let title = '';
    let emoji = '✨';

    if (d.mode === 'solo') {
      title = `${d.banked} points!`;
      emoji = d.banked >= 100 ? '🏆' : d.banked >= 60 ? '🌟' : d.banked >= 30 ? '🌱' : '✨';
    } else if (winner === 'player') {
      title = 'You win!';
      emoji = '🏆';
    } else {
      title = 'AI wins!';
      emoji = '🤖';
    }

    d.endInfo = { winner, title, emoji, points };
    d.result = recordFZ2('dice', points);
    Sound.beep((winner === 'player' || d.mode === 'solo') ? 880 : 300, 0.15);
    renderDice();
  }

  function renderDice() {
    const app = $('#app');
    const d = DICE;
    if (!d) return nav('funzone');

    if (d.phase === 'menu') {
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Dice Sum (Pig)</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <p class="subtitle">Roll the dice, add the numbers, and decide when to bank. Roll a 1 and lose your turn total!</p>
          <div class="menu">
            <button class="menu-card" data-dice-mode="solo">
              <span class="menu-icon">🎯</span>
              <div><div class="menu-title">Solo (10 turns)</div><div class="menu-desc">Bank as many points as you can</div></div>
            </button>
            <button class="menu-card" data-dice-mode="ai">
              <span class="menu-icon">🤖</span>
              <div><div class="menu-title">vs AI (first to 50)</div><div class="menu-desc">Race the computer to 50</div></div>
            </button>
          </div>
        </main>`;
      return;
    }

    if (d.phase === 'end') {
      const info = d.endInfo || { title: 'Game over', emoji: '✨', points: 0 };
      const res = d.result || { isBest: false, prevBest: 0 };
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Dice Sum (Pig)</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">${info.emoji}</div>
          <div class="question">${info.title}</div>
          <p class="subtitle">${d.mode === 'solo' ? 'Solo · 10 turns' : 'vs AI · first to 50'}</p>
          ${d.mode === 'ai' ? `<div class="fz2-dice-final"><span>You: <b>${d.banked}</b></span><span>AI: <b>${d.aiBanked}</b></span></div>` : ''}
          ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
          <div class="stats">
            <div class="stat"><div><div class="stat-label">Score</div><div class="stat-detail">banked points</div></div><div class="stat-acc">${info.points}</div></div>
            <div class="stat"><div><div class="stat-label">Personal best</div><div class="stat-detail">Dice Sum</div></div><div class="stat-acc">${res.isBest ? info.points : res.prevBest}</div></div>
          </div>
          <button class="primary" id="fz2-dice-again">Play again</button>
          <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
        </main>`;
      document.getElementById('fz2-dice-again')?.addEventListener('click', () => startDice(d.mode));
      return;
    }

    const showDice = d.dice && d.dice.length ? d.dice : [1];
    const diceHtml = showDice.map((v) => dicePips(v)).join('');
    const isPlayerTurn = d.mode === 'solo' || d.turn === 'player';
    const canRoll = isPlayerTurn && d.phase === 'roll';
    const canBank = isPlayerTurn && d.phase === 'roll' && d.turnPoints > 0;

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Dice Sum (Pig)</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="fz2-dice-scoreboard">
          <div><span>You</span><b>${d.banked}</b></div>
          ${d.mode === 'ai'
            ? `<div><span>AI</span><b>${d.aiBanked}</b></div>`
            : `<div><span>Turns left</span><b>${d.turnsLeft}</b></div>`}
        </div>
        <div class="fz2-dice-area">
          <div class="fz2-dice-row">${diceHtml}</div>
          <div class="fz2-dice-turn">Turn total: <b>${d.turnPoints}</b>${d.mode === 'ai' && d.turn === 'ai' ? ` · AI turn total: <b>${d.aiTurnPoints}</b>` : ''}</div>
          <p class="fz2-dice-msg">${d.message}</p>
        </div>
        <button class="primary" id="fz2-dice-roll" ${canRoll ? '' : 'disabled'}>🎲 Roll dice</button>
        <button class="secondary" id="fz2-dice-bank" ${canBank ? '' : 'disabled'}>🏦 Bank ${d.turnPoints > 0 ? d.turnPoints : ''}</button>
        <button class="ghost" data-nav="funzone">Back to Fun Zone</button>
      </main>`;
  }

  // ============================================================
  // 3. NUMBER SNAKE
  // ============================================================
  const SNAKE_N = 6;
  let SNAKE = null;

  function snakeBandRange() {
    const b = currentBand();
    if (b === '3-5') return [4, 10];
    if (b === '6-7') return [6, 15];
    return [10, 22];
  }

  function snakeNewTarget() {
    const [lo, hi] = snakeBandRange();
    SNAKE.target = rng(lo, hi);
    SNAKE.sum = 0;
  }

  function snakeRefill() {
    const s = SNAKE;
    if (!s) return;
    const occupied = new Set(s.body.map((p) => p.r * SNAKE_N + p.c));
    s.grid = s.grid.map((v, i) => {
      if (v) return v;
      if (occupied.has(i)) return 0;
      return rng(1, 9);
    });
  }

  function startSnake() {
    const grid = Array.from({ length: SNAKE_N * SNAKE_N }, () => rng(1, 9));
    const start = { r: 3, c: 2 };
    grid[start.r * SNAKE_N + start.c] = 0;
    SNAKE = {
      grid,
      head: start,
      body: [start],
      sum: 0,
      target: 0,
      targetsDone: 0,
      goals: 5,
      mistakes: 0,
      message: 'Use the arrows or swipe to move.',
      phase: 'play',
      result: null,
      endInfo: null
    };
    snakeNewTarget();
    nav('fzSnake');
  }

  function snakeMove(dir) {
    const s = SNAKE;
    if (!s || s.phase !== 'play') return;
    const delta = {
      up: { r: -1, c: 0 },
      down: { r: 1, c: 0 },
      left: { r: 0, c: -1 },
      right: { r: 0, c: 1 }
    }[dir];
    if (!delta) return;

    const nr = s.head.r + delta.r;
    const nc = s.head.c + delta.c;
    if (nr < 0 || nr >= SNAKE_N || nc < 0 || nc >= SNAKE_N) {
      s.message = 'Can’t go that way!';
      renderSnake();
      return;
    }

    const idx = nr * SNAKE_N + nc;
    const tile = s.grid[idx];

    s.head = { r: nr, c: nc };
    s.body.unshift({ r: nr, c: nc });
    if (tile > 0 && s.body.length < 6) {
      // grow slightly
    } else {
      s.body.pop();
    }

    if (tile > 0) {
      s.sum += tile;
      s.grid[idx] = 0;
      Sound.beep(500 + tile * 25, 0.06);

      if (s.sum === s.target) {
        s.targetsDone++;
        Sound.correct();
        haptic(12);
        if (s.targetsDone >= s.goals) {
          return snakeFinish();
        }
        s.message = `Target ${s.target} reached! Next target…`;
        snakeRefill();
        const start = { r: 3, c: 2 };
        s.head = start;
        s.body = [start];
        s.grid[start.r * SNAKE_N + start.c] = 0;
        snakeNewTarget();
        renderSnake();
        return;
      }

      if (s.sum > s.target) {
        s.mistakes++;
        Sound.wrong();
        s.sum = 0;
        s.message = `Over ${s.target}! Sum reset.`;
        snakeRefill();
        const start = { r: 3, c: 2 };
        s.head = start;
        s.body = [start];
        s.grid[start.r * SNAKE_N + start.c] = 0;
        renderSnake();
        return;
      }

      s.message = `Sum: ${s.sum} / ${s.target}`;
    }
    renderSnake();
  }

  function snakeFinish() {
    const s = SNAKE;
    if (!s) return;
    s.phase = 'end';
    const points = Math.max(5, s.targetsDone * 10 - s.mistakes * 2);
    s.endInfo = { points, emoji: points >= 45 ? '🏆' : points >= 30 ? '🌟' : '✨' };
    s.result = recordFZ2('snake', points);
    Sound.beep(880, 0.16);
    renderSnake();
  }

  function renderSnake() {
    const app = $('#app');
    const s = SNAKE;
    if (!s) return nav('funzone');

    if (s.phase === 'end') {
      const info = s.endInfo || { points: 0, emoji: '✨' };
      const res = s.result || { isBest: false, prevBest: 0 };
      app.innerHTML = `
        <header class="header">
          <button class="back" data-nav="funzone">←</button>
          <h1>Number Snake</h1>
          <span class="header-slot"></span>
        </header>
        <main class="container">
          <div class="mm-end-emoji">${info.emoji}</div>
          <div class="question">${s.targetsDone} targets!</div>
          <p class="subtitle">${s.mistakes} reset${s.mistakes === 1 ? '' : 's'}</p>
          ${res.isBest ? `<div class="msg ok">🎉 New personal best!</div>` : ''}
          <div class="stats">
            <div class="stat"><div><div class="stat-label">Points</div><div class="stat-detail">targets × 10 − resets × 2</div></div><div class="stat-acc">${info.points}</div></div>
            <div class="stat"><div><div class="stat-label">Personal best</div><div class="stat-detail">Number Snake</div></div><div class="stat-acc">${res.isBest ? info.points : res.prevBest}</div></div>
          </div>
          <button class="primary" id="fz2-snake-again">Play again</button>
          <button class="secondary" data-nav="funzone">Back to Fun Zone</button>
        </main>`;
      return;
    }

    const bodySet = new Map();
    s.body.forEach((p, i) => bodySet.set(p.r * SNAKE_N + p.c, i));

    const cells = s.grid.map((v, i) => {
      const r = Math.floor(i / SNAKE_N);
      const c = i % SNAKE_N;
      const isHead = s.head.r === r && s.head.c === c;
      const bodyIdx = bodySet.get(i);
      let cls = 'fz2-snake-cell';
      if (isHead) cls += ' head';
      else if (bodyIdx !== undefined) cls += ' body';
      return `<div class="${cls}">${v ? `<span class="fz2-snake-num">${v}</span>` : ''}</div>`;
    }).join('');

    app.innerHTML = `
      <header class="header">
        <button class="back" data-nav="funzone">←</button>
        <h1>Number Snake</h1>
        <span class="header-slot"></span>
      </header>
      <main class="container">
        <div class="fz2-snake-hud">
          <div>Target: <b>${s.target}</b></div>
          <div>Sum: <b>${s.sum}</b></div>
          <div>Targets: <b>${s.targetsDone}/${s.goals}</b></div>
        </div>
        <div class="fz2-snake-progress"><div class="fz2-snake-fill" style="width:${Math.min(100, (s.sum / s.target) * 100)}%"></div></div>
        <div class="fz2-snake-board" id="fz2-snake-board">${cells}</div>
        <p class="fz2-snake-msg">${s.message}</p>
        <div class="fz2-snake-controls">
          <button class="fz-arrow" data-snake-dir="up">▲</button>
          <div class="fz-arrow-row">
            <button class="fz-arrow" data-snake-dir="left">◀</button>
            <button class="fz-arrow" data-snake-dir="down">▼</button>
            <button class="fz-arrow" data-snake-dir="right">▶</button>
          </div>
        </div>
        <button class="secondary" id="fz2-snake-clear">Clear sum</button>
        <button class="ghost" data-nav="funzone">Back to Fun Zone</button>
      </main>`;

    const board = document.getElementById('fz2-snake-board');
    if (board) {
      let ts = null;
      board.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        ts = { x: t.clientX, y: t.clientY };
      }, { passive: true });
      board.addEventListener('touchend', (e) => {
        if (!ts) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - ts.x;
        const dy = t.clientY - ts.y;
        ts = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
        if (Math.abs(dx) > Math.abs(dy)) snakeMove(dx > 0 ? 'right' : 'left');
        else snakeMove(dy > 0 ? 'down' : 'up');
      }, { passive: true });
    }
  }

  // ============================================================
  // 4. FUN ZONE INJECTION + ROUTES
  // ============================================================
  function injectFZ2Cards() {
    if (typeof S === 'undefined' || S.screen !== 'funzone') return;
    const grid = document.querySelector('.fz-grid');
    if (!grid) return;

    const pid = fz2Pid();
    const d = fz2Data(pid);

    FZ2_GAMES.forEach((g) => {
      if (grid.querySelector(`[data-fz2-game="${g.id}"]`)) return;
      const best = d.best[g.id];
      const plays = d.plays[g.id] || 0;
      const stars = d.stars[g.id] || 0;

      const btn = document.createElement('button');
      btn.className = 'fz-game-card';
      btn.type = 'button';
      btn.dataset.fz2Game = g.id;
      btn.innerHTML = `
        <span class="fz-game-icon">${g.icon}</span>
        <div class="fz-game-info">
          <div class="fz-game-title">${g.title}</div>
          <div class="fz-game-desc">${g.desc}</div>
          <div class="fz-game-meta">${best !== undefined ? 'Best: ' + best : 'Not played yet'} · ${plays} play${plays === 1 ? '' : 's'}${stars ? ' · ' + '⭐'.repeat(stars) : ''}</div>
        </div>
        <span class="skill-badge">▶</span>`;
      grid.appendChild(btn);
    });
  }

  const _origRender2 = render;
  render = function () {
    if (S.screen !== 'fzTTT') clearTTTTimer();
    if (S.screen !== 'fzDice') clearDiceTimer();

    switch (S.screen) {
      case 'fzTTT': return renderTTT();
      case 'fzDice': return renderDice();
      case 'fzSnake': return renderSnake();
      case 'funzone':
        _origRender2();
        injectFZ2Cards();
        return;
      default:
        return _origRender2();
    }
  };

  // ============================================================
  // 5. DELEGATED CLICK / KEYBOARD
  // ============================================================
  document.addEventListener('click', (e) => {
    const closest = (sel) => (e.target && e.target.closest) ? e.target.closest(sel) : null;

    const gameBtn = closest('[data-fz2-game]');
    if (gameBtn) {
      const id = gameBtn.dataset.fz2Game;
      if (id === 'ttt') startTTT();
      else if (id === 'dice') startDiceMenu();
      else if (id === 'snake') startSnake();
      return;
    }

    const cellBtn = closest('[data-ttt-cell]');
    if (cellBtn && typeof S !== 'undefined' && S.screen === 'fzTTT') {
      tttHumanPick(Number(cellBtn.dataset.tttCell));
      return;
    }

    const dMode = closest('[data-dice-mode]');
    if (dMode && S.screen === 'fzDice') {
      startDice(dMode.dataset.diceMode);
      return;
    }
    if (closest('#fz2-dice-roll') && S.screen === 'fzDice') { diceRoll(); return; }
    if (closest('#fz2-dice-bank') && S.screen === 'fzDice') { diceBank(); return; }

    const snakeDirBtn = closest('[data-snake-dir]');
    if (snakeDirBtn && S.screen === 'fzSnake') {
      snakeMove(snakeDirBtn.dataset.snakeDir);
      return;
    }
    if (closest('#fz2-snake-clear') && S.screen === 'fzSnake') {
      if (SNAKE) { SNAKE.sum = 0; renderSnake(); }
      return;
    }
    if (closest('#fz2-snake-again') && S.screen === 'fzSnake') {
      startSnake();
      return;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (typeof S === 'undefined' || S.screen !== 'fzSnake' || !SNAKE || SNAKE.phase !== 'play') return;
    if (e.key === 'ArrowUp') { e.preventDefault(); snakeMove('up'); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); snakeMove('down'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); snakeMove('left'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); snakeMove('right'); }
  });

  try { if (typeof render === 'function') render(); } catch {}
})();

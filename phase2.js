/* ============================================================
   MathSprout — Phase 2 add-on
   Adds breadth skills + new visuals. Loads after app.js.
   ============================================================ */

// ---------- 1. New skills ----------
Object.assign(SKILLS, {
  // Ages 3–5
  count_11_20:   { label: 'Count 11–20',             band: '3-5', prereq: ['count_6_10'],  icon: '20' },
  one_more_less: { label: 'One more / one less',     band: '3-5', prereq: ['count_6_10'],  icon: '±1' },
  add_5:         { label: 'Add within 5',            band: '3-5', prereq: ['count_1_5'],   icon: '+' },
  sub_5:         { label: 'Subtract within 5',       band: '3-5', prereq: ['count_1_5'],   icon: '−' },
  shapes_2d:     { label: '2D shapes',               band: '3-5', prereq: ['count_1_5'],   icon: '△' },

  // Ages 6–7
  bonds_20:       { label: 'Bonds to 20',            band: '6-7', prereq: ['bonds_10'],      icon: '▦▦' },
  add_20:         { label: 'Add within 20',          band: '6-7', prereq: ['make_10'],       icon: '+' },
  sub_20:         { label: 'Subtract within 20',     band: '6-7', prereq: ['add_20'],        icon: '−' },
  missing_num:    { label: 'Missing number',         band: '6-7', prereq: ['add_20'],        icon: '?' },
  doubles_20:     { label: 'Doubles to 20',          band: '6-7', prereq: ['doubles_10'],    icon: '2×' },
  equal_groups:   { label: 'Equal groups (×2,×5,×10)', band: '6-7', prereq: ['count_6_10'], icon: '▦' },
  sharing:        { label: 'Sharing & grouping',     band: '6-7', prereq: ['equal_groups'],  icon: '÷' },
  halves_quarters:{ label: 'Halves & quarters',      band: '6-7', prereq: ['count_6_10'],   icon: '½' },
  place_value_100:{ label: 'Place value to 100',     band: '6-7', prereq: ['bonds_10'],      icon: '10s' },
  time_oclock:    { label: 'Time (o’clock, half past)', band: '6-7', prereq: ['count_6_10'], icon: '🕒' },
  money_coins:    { label: 'Money & coins',          band: '6-7', prereq: ['count_6_10'],   icon: '🪙' },
  tally_chart:    { label: 'Tally & pictograms',     band: '6-7', prereq: ['count_6_10'],   icon: '|||' }
});

// ---------- 2. Activities for parent dashboard ----------
Object.assign(ACTIVITIES, {
  count_11_20:    'Use two ten-frames or 20 small objects. Count 10, then count on.',
  one_more_less:  'Ask: one more than 7? One less than 7? Use a number line.',
  add_5:          'Use 5 fingers or toys. “2 and 3 make 5.”',
  sub_5:          'Show 5 toys, hide some. “5 take away 2 leaves 3.”',
  shapes_2d:      'Hunt for circles, triangles, squares, rectangles. Count sides.',
  bonds_20:       'Play “make 20”: 13 + 7, 9 + 11. Use make-10 first.',
  add_20:         'Practise bridging through 10: 8 + 7 → 8 + 2 + 5.',
  sub_20:         'Count back or bridge back: 15 − 8 → 15 − 5 − 3.',
  missing_num:    'Ask: 8 + ? = 15. Count up or subtract.',
  doubles_20:     'Double 7, 8, 9, 10. Use fingers or objects.',
  equal_groups:   'Make groups of 2, 5, 10 with buttons. Ask how many in all.',
  sharing:        'Share 12 buttons into 3 groups. How many each?',
  halves_quarters:'Fold a piece of toast into halves and quarters. Name each.',
  place_value_100:'Use 10p coins or straws. Group in tens and ones.',
  time_oclock:    'Look at a clock. Ask: what time is it? Set a toy clock.',
  money_coins:    'Count coins from a purse. Ask total. Make a small shop.',
  tally_chart:    'Tally the family’s favourite fruit. Count in 5s.'
});

// ---------- 3. New question generators ----------
Object.assign(Generators, {
  count_11_20(opts = {}) {
    const n = rng(11, 20);
    if (opts.fast) {
      const b = n - 10;
      return {
        prompt: `10 + ${b} = ?`,
        voice: `Ten plus ${b}`,
        visual: { type: 'none', data: {} },
        options: numOptions(n, 11, 20, 3, opts),
        answer: n,
        hints: [`Ten and ${b} more.`, `10 + ${b} = ${n}.`, `Answer: ${n}.`]
      };
    }
    return {
      prompt: 'How many dots?',
      voice: 'How many dots?',
      visual: { type: 'two_tenframes', data: { filled: n } },
      options: numOptions(n, 10, 20, 3, opts),
      answer: n,
      hints: ['Count 10 in the first frame.', `Then count ${n - 10} more.`, `10 and ${n - 10} make ${n}.`]
    };
  },

  one_more_less(opts = {}) {
    const n = rng(2, 19);
    const more = Math.random() < 0.5;
    const answer = more ? n + 1 : n - 1;
    return {
      prompt: more ? `What is one more than ${n}?` : `What is one less than ${n}?`,
      voice: more ? `One more than ${n}` : `One less than ${n}`,
      visual: opts.fast ? { type: 'none', data: {} } : {
        type: 'numberline',
        data: { min: Math.max(0, n - 2), max: n + 2, start: n, steps: more ? 1 : -1 }
      },
      options: numOptions(answer, Math.max(0, answer - 2), answer + 2, 3, opts),
      answer,
      hints: [`Start at ${n}.`, more ? `Count one more: ${n + 1}.` : `Count one less: ${n - 1}.`, `Answer: ${answer}.`]
    };
  },

  add_5(opts = {}) {
    const a = rng(0, 5);
    const b = rng(0, 5 - a);
    const answer = a + b;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `${a} plus ${b}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'add_dots', data: { a, b } },
      options: numOptions(answer, 0, 5, 3, opts),
      answer,
      hints: [`Count ${a} dots.`, `Count ${b} more dots.`, `${a} + ${b} = ${answer}.`]
    };
  },

  sub_5(opts = {}) {
    const total = rng(1, 5);
    const taken = rng(0, total);
    const answer = total - taken;
    return {
      prompt: `${total} − ${taken} = ?`,
      voice: `${total} take away ${taken}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'dots_crossed', data: { total, crossed: taken } },
      options: numOptions(answer, 0, 5, 3, opts),
      answer,
      hints: [`Start with ${total} dots.`, `Cross out ${taken}.`, `${total} − ${taken} = ${answer}.`]
    };
  },

  shapes_2d(opts = {}) {
    const shapes = [
      { name: 'triangle', sides: 3 },
      { name: 'square', sides: 4 },
      { name: 'rectangle', sides: 4 },
      { name: 'pentagon', sides: 5 },
      { name: 'hexagon', sides: 6 }
    ];
    const s = pick(shapes);
    return {
      prompt: `How many sides does a ${s.name} have?`,
      voice: `How many sides does a ${s.name} have?`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'shape', data: { name: s.name } },
      options: numOptions(s.sides, 3, 6, 3, opts),
      answer: s.sides,
      hints: [`Count the sides of the ${s.name}.`, `A ${s.name} has ${s.sides} sides.`, `Answer: ${s.sides}.`]
    };
  },

  bonds_20(opts = {}) {
    const a = rng(11, 19);
    const answer = 20 - a;
    return {
      prompt: `${a} + ? = 20`,
      voice: `${a} plus what makes 20?`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'two_tenframes', data: { filled: a } },
      options: numOptions(answer, 0, 20, 3, opts),
      answer,
      hints: ['Count the empty spaces in two ten-frames.', `There are ${answer} empty spaces.`, `${a} + ${answer} = 20.`]
    };
  },

  add_20(opts = {}) {
    const a = rng(6, 9);
    const b = rng(5, 9);
    const answer = a + b;
    const need = 10 - a;
    const rest = b - need;
    return {
      prompt: `${a} + ${b} = ?`,
      voice: `${a} plus ${b}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'make10', data: { a, b } },
      options: numOptions(answer, 10, 20, 4, opts),
      answer,
      hints: [`Split ${b} into ${need} + ${rest}.`, `${a} + ${need} = 10.`, `10 + ${rest} = ${answer}.`]
    };
  },

  sub_20(opts = {}) {
    const total = rng(11, 20);
    const taken = rng(5, 9);
    const answer = total - taken;
    return {
      prompt: `${total} − ${taken} = ?`,
      voice: `${total} take away ${taken}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'dots_crossed', data: { total, crossed: taken } },
      options: numOptions(answer, 1, 20, 3, opts),
      answer,
      hints: [`Start with ${total}.`, `Count back ${taken}.`, `${total} − ${taken} = ${answer}.`]
    };
  },

  missing_num(opts = {}) {
    const a = rng(3, 9);
    const b = rng(2, 9);
    const sum = a + b;
    const askFirst = Math.random() < 0.5;
    const answer = askFirst ? a : b;
    return {
      prompt: askFirst ? `? + ${b} = ${sum}` : `${a} + ? = ${sum}`,
      voice: askFirst ? `What plus ${b} makes ${sum}?` : `${a} plus what makes ${sum}?`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'add_dots', data: { a, b } },
      options: numOptions(answer, 1, 9, 3, opts),
      answer,
      hints: [`Count the dots in the group.`, `The missing number is ${answer}.`, `${a} + ${b} = ${sum}.`]
    };
  },

  doubles_20(opts = {}) {
    const a = rng(6, 10);
    const answer = a + a;
    return {
      prompt: `${a} + ${a} = ?`,
      voice: `${a} plus ${a}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'compare', data: { left: a, right: a } },
      options: numOptions(answer, 10, 20, 3, opts),
      answer,
      hints: [`Double ${a} means ${a} + ${a}.`, `Count both groups.`, `${a} + ${a} = ${answer}.`]
    };
  },

  equal_groups(opts = {}) {
    const mult = pick([2, 5, 10]);
    const per = mult === 2 ? rng(2, 6) : mult === 5 ? rng(2, 5) : rng(1, 5);
    const answer = mult * per;
    return {
      prompt: `${mult} groups of ${per} = ?`,
      voice: `${mult} groups of ${per}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'groups', data: { groups: mult, per } },
      options: numOptions(answer, 2, 50, 4, opts),
      answer,
      hints: [`Count one group: ${per}.`, `Skip count by ${per}.`, `${mult} × ${per} = ${answer}.`]
    };
  },

  sharing(opts = {}) {
    const groups = pick([2, 3, 4, 5]);
    const per = rng(1, 5);
    const total = groups * per;
    return {
      prompt: `Share ${total} equally into ${groups} groups. How many in each?`,
      voice: `Share ${total} equally into ${groups} groups`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'share', data: { groups, total } },
      options: numOptions(per, 1, 6, 3, opts),
      answer: per,
      hints: [`Draw ${groups} circles.`, `Share one by one until all ${total} are used.`, `${total} ÷ ${groups} = ${per}.`]
    };
  },

  halves_quarters(opts = {}) {
    const quarter = Math.random() < 0.5;
    const base = quarter ? rng(1, 4) : rng(1, 6);
    const total = quarter ? base * 4 : base * 2;
    const answer = base;
    return {
      prompt: quarter ? `Quarter of ${total} = ?` : `Half of ${total} = ?`,
      voice: quarter ? `Quarter of ${total}` : `Half of ${total}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'dots', data: { count: total, interactive: false } },
      options: numOptions(answer, 1, total, 3, opts),
      answer,
      hints: [`Total is ${total}.`, quarter ? 'Divide into 4 equal groups.' : 'Divide into 2 equal groups.', `Each group has ${answer}.`]
    };
  },

  place_value_100(opts = {}) {
    const tens = rng(1, 9);
    const ones = rng(1, 9);
    const n = tens * 10 + ones;
    const askTens = Math.random() < 0.5;
    return {
      prompt: askTens ? `${n} has how many tens?` : `${tens * 10} + ${ones} = ?`,
      voice: askTens ? `How many tens in ${n}?` : `${tens * 10} plus ${ones}`,
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'baseten', data: { tens, ones } },
      options: numOptions(askTens ? tens : n, askTens ? 1 : 10, askTens ? 9 : 99, 3, opts),
      answer: askTens ? tens : n,
      hints: ['Count the rods.', `Tens: ${tens}, ones: ${ones}.`, askTens ? `${n} has ${tens} tens.` : `${tens * 10} + ${ones} = ${n}.`]
    };
  },

  time_oclock(opts = {}) {
    const hour = rng(1, 12);
    const half = Math.random() < 0.5;
    const answer = `${hour}:${half ? '30' : '00'}`;
    const wrong1 = `${hour}:${half ? '00' : '30'}`;
    const wrong2 = `${(hour % 12) + 1}:${half ? '30' : '00'}`;
    const optsArr = shuffle([answer, wrong1, wrong2]).map((v) => ({ label: v, value: v }));
    return {
      prompt: opts.fast ? `What time is ${hour} ${half ? 'half past' : 'o’clock'}?` : 'What time is it?',
      voice: opts.fast ? '' : 'What time is it?',
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'clock', data: { hour, minute: half ? 30 : 0 } },
      options: optsArr,
      answer,
      hints: [`Short hand points to ${hour}.`, half ? 'Long hand points to 6 (half past).' : 'Long hand points to 12 (o’clock).', `Time is ${answer}.`]
    };
  },

  money_coins(opts = {}) {
    const values = [1, 2, 5, 10];
    const count = pick([2, 3]);
    const coins = Array.from({ length: count }, () => pick(values));
    const answer = coins.reduce((s, v) => s + v, 0);
    return {
      prompt: opts.fast ? `${coins.join(' + ')} = ?` : 'How much money?',
      voice: 'How much money?',
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'coins', data: { coins } },
      options: numOptions(answer, 1, 20, 3, opts),
      answer,
      hints: ['Add the coins one by one.', `${coins.join(' + ')} = ${answer}.`, `Total is ${answer}.`]
    };
  },

  tally_chart(opts = {}) {
    const count = rng(1, 10);
    return {
      prompt: opts.fast ? `${Math.floor(count / 5)} groups of 5 and ${count % 5} more = ?` : 'How many tally marks?',
      voice: 'How many tally marks?',
      visual: opts.fast ? { type: 'none', data: {} } : { type: 'tally', data: { count } },
      options: numOptions(count, 1, 10, 3, opts),
      answer: count,
      hints: ['Each full group of 5 has 4 lines and 1 slash.', 'Count in 5s, then the rest.', `Total is ${count}.`]
    };
  }
});

// ---------- 4. New visuals ----------
const _origRenderVisual = renderVisual;

renderVisual = function (visual) {
  if (!visual) return '';
  const { type, data } = visual;

  if (type === 'two_tenframes') {
    const filled = data.filled || 0;
    const frame = (offset) => {
      const cells = Array.from({ length: 10 }, (_, i) => {
        const on = offset + i < filled;
        return `<div class="tf-cell ${on ? 'filled' : ''}"></div>`;
      }).join('');
      return `<div class="tf-frame">${cells}</div>`;
    };
    return `<div class="two-tenframes">${frame(0)}${frame(10)}</div>`;
  }

  if (type === 'dots_crossed') {
    const dots = Array.from({ length: data.total }, (_, i) =>
      `<span class="dc-dot ${i < data.crossed ? 'crossed' : ''}"></span>`
    ).join('');
    return `<div class="dots-crossed-wrap">${dots}</div>`;
  }

  if (type === 'add_dots') {
    const group = (n) => Array.from({ length: n }, () => '<span class="group-dot"></span>').join('');
    return `
      <div class="add-dots-wrap">
        <div class="add-group">${group(data.a)}</div>
        <div class="add-plus">+</div>
        <div class="add-group">${group(data.b)}</div>
      </div>`;
  }

  if (type === 'shape') {
    const shapes = {
      triangle: '<polygon points="60,10 110,110 10,110" fill="none" stroke="var(--accent)" stroke-width="6"/>',
      square: '<rect x="20" y="20" width="90" height="90" fill="none" stroke="var(--accent)" stroke-width="6"/>',
      rectangle: '<rect x="10" y="35" width="110" height="60" fill="none" stroke="var(--accent)" stroke-width="6"/>',
      pentagon: '<polygon points="65,10 115,48 97,108 33,108 15,48" fill="none" stroke="var(--accent)" stroke-width="6"/>',
      hexagon: '<polygon points="40,15 90,15 115,65 90,115 40,115 15,65" fill="none" stroke="var(--accent)" stroke-width="6"/>'
    };
    return `<div class="shape-wrap"><svg class="shape-svg" viewBox="0 0 130 130">${shapes[data.name] || ''}</svg></div>`;
  }

  if (type === 'groups') {
    const box = () => `<div class="group-box">${'<span class="group-dot"></span>'.repeat(data.per)}</div>`;
    return `<div class="groups-wrap">${box().repeat(data.groups)}</div>`;
  }

  if (type === 'share') {
    const dots = '<span class="group-dot"></span>'.repeat(data.total);
    const boxes = Array.from({ length: data.groups }, () => '<div class="share-box">?</div>').join('');
    return `
      <div class="share-wrap">
        <div class="share-total">${dots}</div>
        <div class="share-groups">${boxes}</div>
      </div>`;
  }

  if (type === 'clock') {
    const hourAngle = ((data.hour % 12) + data.minute / 60) * 30;
    const minAngle = data.minute * 6;
    const numbers = [12, 3, 6, 9].map((n, i) => {
      const coords = [[70, 22], [118, 70], [70, 118], [22, 70]][i];
      return `<text x="${coords[0]}" y="${coords[1]}" text-anchor="middle" dominant-baseline="middle" font-size="14" fill="var(--ink)">${n}</text>`;
    }).join('');
    return `
      <div class="clock-wrap">
        <svg class="clock-svg" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="64" fill="var(--surface)" stroke="var(--accent)" stroke-width="6"/>
          ${numbers}
          <line x1="70" y1="70" x2="70" y2="38" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"
                transform="rotate(${hourAngle} 70 70)"/>
          <line x1="70" y1="70" x2="70" y2="24" stroke="var(--accent-d)" stroke-width="4" stroke-linecap="round"
                transform="rotate(${minAngle} 70 70)"/>
          <circle cx="70" cy="70" r="6" fill="var(--accent-d)"/>
        </svg>
      </div>`;
  }

  if (type === 'coins') {
    const coins = data.coins.map((v) => `<div class="coin">${v}</div>`).join('');
    return `<div class="coins-wrap">${coins}</div>`;
  }

  if (type === 'tally') {
    const full = Math.floor(data.count / 5);
    const rest = data.count % 5;
    const group = () => `
      <div class="tally-group">
        <div class="tally-mark"></div><div class="tally-mark"></div>
        <div class="tally-mark"></div><div class="tally-mark"></div>
        <div class="tally-slash"></div>
      </div>`;
    const restMarks = '<div class="tally-mark"></div>'.repeat(rest);
    return `<div class="tally-wrap">${group().repeat(full)}<div class="tally-group">${restMarks}</div></div>`;
  }

  return _origRenderVisual(visual);
};

// ---------- 5. Re-render now that new skills exist ----------
if (typeof render === 'function') render();

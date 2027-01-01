/* ============================================================
   MathSprout — Phase 7: Curriculum & Skill Expansion
   37 new skills across 6–7 and 8–10, new visuals, trick cards,
   strand filter on Skill Map.
   Loads after phase6.js
   ============================================================ */

(function () {
  if (window._msPhase7Loaded) return;
  window._msPhase7Loaded = true;
  console.log('Phase 7 — Curriculum loaded');

  // ============================================================
  // 1) New skills
  // ============================================================
  Object.assign(SKILLS, {
    // ---------- Band 6–7 ----------
    tt_11_12:         { label: 'Times tables 11 & 12',      band: '6-7', prereq: ['doubles_10'],         icon: '11×' },
    place_value_4:    { label: '4-digit place value',       band: '6-7', prereq: ['place_value_100'],    icon: '1000' },
    round_1000:       { label: 'Round to 10 / 100 / 1000',  band: '6-7', prereq: ['place_value_100'],    icon: '≈' },
    number_sequences: { label: 'Number sequences',          band: '6-7', prereq: ['count_on'],           icon: '→→' },
    equiv_fractions:  { label: 'Equivalent fractions',      band: '6-7', prereq: ['halves_quarters'],    icon: '½=' },
    fdp_basic:        { label: 'Fractions ↔ decimals ↔ %',  band: '6-7', prereq: ['halves_quarters'],    icon: 'FDP' },
    time_24h:         { label: '24-hour clock & durations', band: '6-7', prereq: ['time_oclock'],        icon: '24h' },
    real_life_money:  { label: 'Multi-item money & change', band: '6-7', prereq: ['money_coins'],        icon: '£' },

    // ---------- Band 8–10 ----------
    column_add_sub:    { label: 'Column add & subtract',         band: '8-10', prereq: ['add_sub_100'],      icon: '±3' },
    long_multiplication:{ label: 'Long multiplication',          band: '8-10', prereq: ['times_tables'],     icon: '××' },
    short_division:    { label: 'Short division & remainders',   band: '8-10', prereq: ['division_facts'],   icon: '÷r' },
    negative_ops:      { label: 'Negative number operations',    band: '8-10', prereq: ['negatives'],        icon: '−+' },
    roman_numerals:    { label: 'Roman numerals (I–C)',          band: '8-10', prereq: ['place_value'],      icon: 'X' },
    prime_composite:   { label: 'Primes, composites, squares',   band: '8-10', prereq: ['factors_multiples'],icon: '²' },
    hcf_lcm:           { label: 'Factors, multiples, HCF & LCM', band: '8-10', prereq: ['factors_multiples'],icon: 'LCM' },
    mental_strategies: { label: 'Mental partitioning',           band: '8-10', prereq: ['add_sub_100'],      icon: '⚡' },
    missing_mul_div:   { label: 'Missing number (× and ÷)',      band: '8-10', prereq: ['times_tables'],     icon: '?×' },
    mixed_word_steps:  { label: '2-step & 3-step word problems', band: '8-10', prereq: ['add_sub_100'],      icon: '📝' },
    frac_compare_diff: { label: 'Compare fractions (diff denom)',band: '8-10', prereq: ['frac_equiv'],       icon: '½?' },
    frac_add_sub:      { label: 'Add & subtract fractions',      band: '8-10', prereq: ['frac_equiv'],       icon: '½+' },
    mixed_numbers:     { label: 'Mixed numbers & improper',      band: '8-10', prereq: ['frac_equiv'],       icon: '2½' },
    decimal_place:     { label: 'Decimal place value',           band: '8-10', prereq: ['decimals_money'],   icon: '0.01' },
    decimal_10_100:    { label: 'Decimals ×/÷ 10, 100, 1000',    band: '8-10', prereq: ['decimal_place'],    icon: '0.1×' },
    pct_change:        { label: 'Percentage change & discounts', band: '8-10', prereq: ['percentages'],      icon: '%±' },
    ratio_proportion:  { label: 'Ratio & proportion',            band: '8-10', prereq: ['frac_amount'],      icon: ':' },
    two_step_algebra:  { label: 'Solve 2-step equations',        band: '8-10', prereq: ['algebra_basic'],    icon: '2x' },
    function_machines: { label: 'Function machines',             band: '8-10', prereq: ['bodmas'],           icon: '⚙' },
    nth_term_intro:    { label: 'Sequences & nth term (intro)',  band: '8-10', prereq: ['number_sequences'], icon: 'n' },
    shapes_3d:         { label: '3D shapes & properties',        band: '8-10', prereq: ['shapes_2d'],        icon: '⬛' },
    area_triangle_para:{ label: 'Area of triangle & parallelogram', band: '8-10', prereq: ['area_perim'],   icon: '△' },
    volume_cuboid:     { label: 'Volume of cubes & cuboids',     band: '8-10', prereq: ['area_perim'],       icon: 'm³' },
    angles_facts:      { label: 'Angle facts & triangle sum',    band: '8-10', prereq: ['angles_sym'],       icon: '180°' },
    coordinates_grid:  { label: 'Coordinates & quadrants',       band: '8-10', prereq: ['negatives'],        icon: '(x,y)' },
    pie_chart_mean:    { label: 'Mean, median, mode & pie data', band: '8-10', prereq: ['data_chart'],       icon: '📊' },
    probability_basic: { label: 'Simple probability',            band: '8-10', prereq: ['data_chart'],       icon: '🎲' },
    estim_approx:      { label: 'Estimation & checking',         band: '8-10', prereq: ['add_sub_100'],      icon: '≈±' },
    temperature_neg:   { label: 'Temperature & negative scales', band: '8-10', prereq: ['negatives'],        icon: '🌡' }
  });

  // ============================================================
  // 2) Parent activity ideas
  // ============================================================
  Object.assign(ACTIVITIES, {
    tt_11_12: 'For ×11: multiply by 10 and add one group. For ×12: ×10 + ×2.',
    place_value_4: 'Say a 4-digit number. Ask: how many thousands/hundreds?',
    round_1000: 'Ask: round 3,480 to the nearest 100 and 1,000.',
    number_sequences: 'Say 3, 7, 11... ask what comes next and why (+4 each time).',
    equiv_fractions: 'Fold paper: 1/2 = 2/4. Draw bars to compare.',
    fdp_basic: 'Match cards: 1/2, 0.5, 50%; 1/4, 0.25, 25%; 3/4, 0.75, 75%.',
    time_24h: 'Convert 3:30 pm to 15:30. Add 45 minutes to 14:20.',
    real_life_money: 'Add two prices: £2.40 + £1.80. Work out change from £10.',
    column_add_sub: 'Write 347 + 286 vertically. Remind: ones, tens, hundreds, carry.',
    long_multiplication: 'Use grid: 23 × 14 = 23×10 + 23×4 = 230 + 92 = 322.',
    short_division: 'Ask: 74 ÷ 6 → 12 remainder 2. Check 12×6+2 = 74.',
    negative_ops: 'Use a thermometer: −4°C + 7°C = 3°C; 2 − 6 = −4.',
    roman_numerals: 'Read clock faces: IV = 4, IX = 9, XII = 12; try XL = 40.',
    prime_composite: 'Ask: is 21 prime? Is 49 a square? What is 6²?',
    hcf_lcm: 'HCF of 12 & 18 is 6; LCM of 4 & 6 is 12. List factors/multiples.',
    mental_strategies: '38 + 47 → 40 + 45 = 85 (round & adjust).',
    missing_mul_div: 'Ask: 6 × ? = 42; ? ÷ 8 = 7. Use inverse operation.',
    mixed_word_steps: 'Two steps: 4 packs × 6 pencils × 2 boxes. Draw a bar model.',
    frac_compare_diff: 'Compare 2/3 and 3/5: cross-multiply 2×5=10 vs 3×3=9.',
    frac_add_sub: 'Same denom: 5/8 + 2/8 = 7/8. Easy diff: 1/2 + 1/4 = 3/4.',
    mixed_numbers: 'Convert 7/3 = 2 1/3; 2 1/4 = 9/4.',
    decimal_place: 'Ask: which digit is in the tenths place of 3.47?',
    decimal_10_100: '3.4 × 10 = 34; 2.5 × 100 = 250; 47 ÷ 10 = 4.7.',
    pct_change: '10% off £40 = £36; 20% increase on 50 = 60.',
    ratio_proportion: 'Simplify 6:8 → 3:4. Share 20 in ratio 2:3 → 8 and 12.',
    two_step_algebra: '3x + 2 = 11 → 3x = 9 → x = 3. Undo operations in reverse.',
    function_machines: 'Input 4 → +5 → ×2 → output 18. Work forwards and backwards.',
    nth_term_intro: 'Sequence 3, 7, 11, 15... rule +4. 6th term = 23.',
    shapes_3d: 'Cube: 6 faces, 12 edges, 8 vertices. Square pyramid: 5 faces, 8 edges, 5 vertices.',
    area_triangle_para: 'Triangle area = base × height ÷ 2. Parallelogram = base × height.',
    volume_cuboid: 'Volume = length × width × height (cm³). Cube = side³.',
    angles_facts: 'Straight line 180°, around point 360°, triangle sum 180°.',
    coordinates_grid: 'Plot (3, 2); identify quadrant for (−3, 4) = Q II.',
    pie_chart_mean: 'Mean of 4, 8, 6, 2 = 20 ÷ 4 = 5. Median = middle sorted.',
    probability_basic: 'Bag: 3 red, 2 blue → P(red) = 3/5. Spinner 4 parts → 1/4.',
    estim_approx: 'Estimate 198 + 305 ≈ 200 + 300 = 500.',
    temperature_neg: 'Temperature falls from 3°C to −4°C → drop of 7°C.'
  });

  // ============================================================
  // 3) Helpers
  // ============================================================
  function strOptions(answer, wrongs, opts = {}) {
    const set = new Set([String(answer)]);
    for (const w of wrongs) {
      if (set.size >= 4) break;
      set.add(String(w));
    }
    const arr = shuffle([...set]);
    return arr.map((v) => ({ label: v, value: v }));
  }

  function romanFromNum(n) {
    if (n < 1 || n > 399) return '';
    const map = [
      [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
      [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
    ];
    let out = '', v = n;
    for (const [val, sym] of map) {
      while (v >= val) { out += sym; v -= val; }
    }
    return out;
  }

  function numFromRoman(s) {
    const map = { I: 1, V: 5, X: 10, L: 50, C: 100 };
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const cur = map[s[i]] || 0;
      const nxt = map[s[i + 1]] || 0;
      total += cur < nxt ? -cur : cur;
    }
    return total;
  }

  function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

  // ============================================================
  // 4) Question generators
  // ============================================================
  Object.assign(Generators, {
    // ---------- Band 6–7 ----------
    tt_11_12(opts = {}) {
      const a = pick([11, 12]);
      const b = rng(2, 9);
      const answer = a * b;
      const prompt = opts.wordProblem
        ? `${b} boxes with ${a} items each. How many items?`
        : `${a} × ${b} = ?`;
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'array', data: { rows: 12, cols: b } },
        options: numOptions(answer, 11, 144, 4, opts),
        answer,
        hints: [
          `Split ${a} into 10 + ${a - 10}.`,
          `10 × ${b} = ${10 * b}; ${a - 10} × ${b} = ${(a - 10) * b}.`,
          `${a} × ${b} = ${answer}.`
        ]
      };
    },

    place_value_4(opts = {}) {
      const th = rng(1, 9), h = rng(1, 9), t = rng(1, 9), o = rng(1, 9);
      const n = th * 1000 + h * 100 + t * 10 + o;
      const mode = pick(['hundreds', 'thousands', 'value', 'expand']);
      let prompt, answer;
      if (mode === 'hundreds') {
        prompt = `How many hundreds in ${n}?`; answer = h;
      } else if (mode === 'thousands') {
        prompt = `How many thousands in ${n}?`; answer = th;
      } else if (mode === 'value') {
        prompt = `What is the value of the digit ${t} in ${n}?`; answer = t * 10;
      } else {
        prompt = `${th * 1000} + ${h * 100} + ${o} = ?`; answer = th * 1000 + h * 100 + o;
      }
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'place_chart', data: { th, h, t, o } },
        options: numOptions(answer, Math.max(1, answer - 100), answer + 100, 4, opts),
        answer,
        hints: [
          'Use Th | H | T | O columns.',
          `Thousands=${th}, hundreds=${h}, tens=${t}, ones=${o}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    round_1000(opts = {}) {
      const n = rng(1050, 9850);
      const mode = pick(['10', '100', '1000']);
      const mult = Number(mode);
      const answer = Math.round(n / mult) * mult;
      const prompt = `Round ${n} to the nearest ${mode}.`;
      return {
        prompt, voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, Math.max(0, answer - mult * 2), answer + mult * 2, 4, opts),
        answer,
        hints: [
          `Look at the digit to the right of the ${mode}s place.`,
          '5 or more rounds up; 4 or less rounds down.',
          `${n} rounds to ${answer}.`
        ]
      };
    },

    number_sequences(opts = {}) {
      const start = rng(1, 15);
      const step = rng(2, 9);
      const seq = Array.from({ length: 6 }, (_, i) => start + i * step);
      const askNext = Math.random() < 0.5;
      const answer = askNext ? seq[5] : seq[3];
      const shown = askNext ? seq.slice(0, 5) : [seq[0], seq[1], seq[2], '?', seq[4], seq[5]];
      const prompt = askNext
        ? `What comes next: ${seq.slice(0, 5).join(', ')}?`
        : `Find the missing number: ${shown.join(', ')}`;
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'seq_stones', data: { shown: shown.map(String) } },
        options: numOptions(answer, Math.max(0, answer - step * 2), answer + step * 2, 4, opts),
        answer,
        hints: [
          `Find the difference between terms: ${seq[1]} − ${seq[0]} = ${step}.`,
          `Rule is +${step}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    equiv_fractions(opts = {}) {
      const base = pick([
        { n: 1, d: 2, m: 2 }, { n: 1, d: 2, m: 3 }, { n: 1, d: 3, m: 2 },
        { n: 2, d: 3, m: 2 }, { n: 1, d: 4, m: 2 }, { n: 2, d: 5, m: 2 }
      ]);
      const ansStr = `${base.n * base.m}/${base.d * base.m}`;
      const prompt = `Which fraction is equivalent to ${base.n}/${base.d}?`;
      const wrongs = [
        `${base.n + 1}/${base.d + 1}`,
        `${base.n * base.m}/${base.d * base.m + 1}`,
        `${base.n + 2}/${base.d}`
      ];
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'frac_pair', data: { a: base.n, b: base.d, c: base.n * base.m, d: base.d * base.m } },
        options: strOptions(ansStr, wrongs, opts),
        answer: ansStr,
        hints: [
          `Multiply top and bottom by ${base.m}.`,
          `${base.n}×${base.m}=${base.n * base.m}, ${base.d}×${base.m}=${base.d * base.m}.`,
          `So ${base.n}/${base.d} = ${ansStr}.`
        ]
      };
    },

    fdp_basic(opts = {}) {
      const facts = [
        { f: '1/2', d: '0.5', p: '50%' },
        { f: '1/4', d: '0.25', p: '25%' },
        { f: '3/4', d: '0.75', p: '75%' },
        { f: '1/5', d: '0.2', p: '20%' },
        { f: '1/10', d: '0.1', p: '10%' },
        { f: '2/5', d: '0.4', p: '40%' }
      ];
      const item = pick(facts);
      const mode = pick(['toDec', 'toPct', 'toFrac']);
      let prompt, answer, wrongs;
      if (mode === 'toDec') {
        prompt = `What is ${item.f} as a decimal?`;
        answer = item.d;
        wrongs = ['0.1', '0.25', '0.5', '0.75'].filter((x) => x !== answer);
      } else if (mode === 'toPct') {
        prompt = `What is ${item.f} as a percentage?`;
        answer = item.p;
        wrongs = ['10%', '20%', '25%', '50%', '75%'].filter((x) => x !== answer);
      } else {
        prompt = `Which fraction equals ${item.d}?`;
        answer = item.f;
        wrongs = ['1/2', '1/3', '1/4', '1/5', '3/4'].filter((x) => x !== answer);
      }
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'fraction', data: { numerator: Number(item.f.split('/')[0]), denominator: Number(item.f.split('/')[1]) } },
        options: strOptions(answer, wrongs, opts),
        answer,
        hints: [
          'Use a fraction bar or known facts.',
          `${item.f} = ${item.d} = ${item.p}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    time_24h(opts = {}) {
      const mode = pick(['to24', 'from24', 'addDur']);
      let prompt, answer, wrongs;
      if (mode === 'to24') {
        const h = rng(1, 11);
        const m = pick([0, 15, 30, 45]);
        prompt = `What is ${h}:${String(m).padStart(2, '0')} pm in 24-hour time?`;
        answer = `${h + 12}:${String(m).padStart(2, '0')}`;
        wrongs = [`${h}:${String(m).padStart(2, '0')}`, `${h + 1}:${String(m).padStart(2, '0')}`, `${h + 12}:${String((m + 15) % 60).padStart(2, '0')}`];
      } else if (mode === 'from24') {
        const h = rng(13, 22);
        const m = pick([0, 15, 30, 45]);
        prompt = `What is ${h}:${String(m).padStart(2, '0')} in 12-hour time?`;
        answer = `${h - 12}:${String(m).padStart(2, '0')} pm`;
        wrongs = [`${h}:${String(m).padStart(2, '0')} pm`, `${h - 11}:${String(m).padStart(2, '0')} pm`, `${h - 12}:${String(m).padStart(2, '0')} am`];
      } else {
        const h = rng(10, 20);
        const m = pick([0, 15, 30, 45]);
        const dur = pick([15, 30, 45]);
        const total = m + dur;
        const eh = h + Math.floor(total / 60);
        const em = total % 60;
        prompt = `A bus leaves at ${h}:${String(m).padStart(2, '0')} and takes ${dur} minutes. What time does it arrive (24h)?`;
        answer = `${eh}:${String(em).padStart(2, '0')}`;
        wrongs = [`${h}:${String((m + dur) % 60).padStart(2, '0')}`, `${eh + 1}:${String(em).padStart(2, '0')}`, `${eh}:${String((em + 15) % 60).padStart(2, '0')}`];
      }
      return {
        prompt, voice: prompt,
        visual: { type: 'none', data: {} },
        options: strOptions(answer, wrongs, opts),
        answer,
        hints: ['24-hour uses 13:00–23:59 for pm times.', 'Add hours and minutes carefully across 60.', `Answer: ${answer}.`]
      };
    },

    real_life_money(opts = {}) {
      const mode = pick(['total', 'change']);
      let prompt, answer, wrongs;
      if (mode === 'total') {
        const a = rng(120, 450), b = rng(80, 350);
        const total = a + b;
        const fmt = (p) => `£${(p / 100).toFixed(2)}`;
        prompt = `A book costs ${fmt(a)} and a pen costs ${fmt(b)}. What is the total?`;
        answer = fmt(total);
        wrongs = [fmt(total + 10), fmt(total - 10), fmt(total + 100)];
      } else {
        const price = rng(150, 650), paid = pick([500, 1000, 2000]);
        const change = paid - price;
        const fmt = (p) => `£${(p / 100).toFixed(2)}`;
        prompt = `An item costs ${fmt(price)}. You pay with ${fmt(paid)}. How much change?`;
        answer = fmt(change);
        wrongs = [fmt(change + 10), fmt(change - 10), fmt(change + 50)];
      }
      return {
        prompt, voice: prompt,
        visual: { type: 'none', data: {} },
        options: strOptions(answer, wrongs, opts),
        answer,
        hints: ['Line up £ and p.', 'Add or subtract carefully.', `Answer: ${answer}.`]
      };
    },

    // ---------- Band 8–10 ----------
    column_add_sub(opts = {}) {
      const isAdd = Math.random() < 0.5;
      let a, b, answer;
      if (isAdd) {
        a = rng(120, 680); b = rng(140, 490); answer = a + b;
      } else {
        a = rng(320, 950); b = rng(110, 480); answer = a - b;
      }
      const prompt = opts.wordProblem
        ? (isAdd ? `A shop sells ${a} items on Monday and ${b} on Tuesday. Total?`
                 : `A warehouse has ${a} boxes and ships ${b}. How many left?`)
        : `${a} ${isAdd ? '+' : '−'} ${b} = ?`;
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'column_math', data: { a, b, op: isAdd ? '+' : '−' } },
        options: numOptions(answer, Math.max(1, answer - 90), answer + 90, 4, opts),
        answer,
        hints: [
          'Write numbers in columns: ones, tens, hundreds.',
          isAdd ? 'Carry over when a column is 10 or more.' : 'Borrow from the next column if needed.',
          `Answer: ${answer}.`
        ]
      };
    },

    long_multiplication(opts = {}) {
      const a = rng(12, 39), b = rng(3, 9);
      const twoByTwo = Math.random() < 0.45;
      let prompt, answer, hints;
      if (twoByTwo) {
        const c = rng(11, 25), d = rng(11, 19);
        answer = c * d;
        prompt = `${c} × ${d} = ?`;
        hints = [`Split: ${c} × ${d - (d % 10)} + ${c} × ${d % 10}.`, 'Or use grid/column.', `${c} × ${d} = ${answer}.`];
      } else {
        answer = a * b;
        prompt = `${a} × ${b} = ?`;
        hints = [`Split ${a} into ${Math.floor(a / 10) * 10} + ${a % 10}.`, `${Math.floor(a / 10) * 10}×${b}=${Math.floor(a / 10) * 10 * b}; ${a % 10}×${b}=${(a % 10) * b}.`, `Answer: ${answer}.`];
      }
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'column_math', data: { a, b: twoByTwo ? 1 : b, op: '×' } },
        options: numOptions(answer, Math.max(1, answer - 40), answer + 40, 4, opts),
        answer,
        hints
      };
    },

    short_division(opts = {}) {
      const divisor = rng(3, 9);
      const quotient = rng(8, 25);
      const rem = Math.random() < 0.5 ? 0 : rng(1, divisor - 1);
      const dividend = divisor * quotient + rem;
      const askRem = rem > 0 && Math.random() < 0.5;
      const answer = askRem ? rem : quotient;
      const prompt = askRem
        ? `What is the remainder when ${dividend} ÷ ${divisor}?`
        : `${dividend} ÷ ${divisor} = ?`;
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'column_math', data: { a: dividend, b: divisor, op: '÷' } },
        options: numOptions(answer, askRem ? 0 : 5, askRem ? divisor - 1 : quotient + 15, 4, opts),
        answer,
        hints: [
          `Find ${divisor} × ${quotient} = ${divisor * quotient}.`,
          rem > 0 ? `Subtract from ${dividend}: remainder ${rem}.` : 'It divides exactly.',
          `Answer: ${answer}.`
        ]
      };
    },

    negative_ops(opts = {}) {
      const mode = pick(['add', 'sub']);
      let a, b, answer;
      if (mode === 'add') {
        a = rng(-12, 8); b = rng(2, 14); answer = a + b;
      } else {
        a = rng(-8, 12); b = rng(2, 14); answer = a - b;
      }
      const prompt = `${a} ${mode === 'add' ? '+' : '−'} ${b} = ?`;
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'neg_line', data: { mark: Math.max(-10, Math.min(10, answer)) } },
        options: numOptions(answer, -20, 20, 4, opts),
        answer,
        hints: [
          'Use a number line across zero.',
          mode === 'add' ? `Start at ${a} and move right ${b}.` : `Start at ${a} and move left ${b}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    roman_numerals(opts = {}) {
      const n = rng(1, 99);
      const mode = pick(['toNum', 'toRoman']);
      if (mode === 'toNum') {
        const r = romanFromNum(n);
        return {
          prompt: `What number is ${r}?`,
          voice: `What number is ${r}?`,
          visual: { type: 'none', data: {} },
          options: numOptions(n, 1, 100, 4, opts),
          answer: n,
          hints: ['I=1, V=5, X=10, L=50, C=100.', 'Subtract if a smaller numeral comes before a bigger one.', `${r} = ${n}.`]
        };
      }
      const r = romanFromNum(n);
      const wrongs = [romanFromNum(n + 1), romanFromNum(Math.max(1, n - 1)), romanFromNum(Math.min(99, n + 10))];
      return {
        prompt: `How do you write ${n} in Roman numerals?`,
        voice: `How do you write ${n} in Roman numerals?`,
        visual: { type: 'none', data: {} },
        options: strOptions(r, wrongs, opts),
        answer: r,
        hints: ['Break into tens and ones.', '40=XL, 50=L, 90=XC, 100=C.', `${n} = ${r}.`]
      };
    },

    prime_composite(opts = {}) {
      const mode = pick(['square', 'cube', 'prime', 'classify']);
      if (mode === 'square') {
        const n = rng(2, 12), answer = n * n;
        return {
          prompt: `${n}² = ?`, voice: `${n} squared`,
          visual: { type: 'none', data: {} },
          options: numOptions(answer, Math.max(1, answer - 15), answer + 15, 4, opts),
          answer, hints: [`${n}² means ${n} × ${n}.`, `${n} × ${n} = ${answer}.`, `Answer: ${answer}.`]
        };
      }
      if (mode === 'cube') {
        const n = rng(2, 5), answer = n * n * n;
        return {
          prompt: `${n}³ = ?`, voice: `${n} cubed`,
          visual: { type: 'none', data: {} },
          options: numOptions(answer, Math.max(1, answer - 20), answer + 20, 4, opts),
          answer, hints: [`${n}³ means ${n} × ${n} × ${n}.`, `${n}² = ${n * n}.`, `${n * n} × ${n} = ${answer}.`]
        };
      }
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
      const comps = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25];
      if (mode === 'prime') {
        const answer = pick(primes);
        const wrongs = shuffle(comps).slice(0, 3);
        return {
          prompt: 'Which number is prime?', voice: 'Which number is prime?',
          visual: { type: 'none', data: {} },
          options: shuffle([answer, ...wrongs]).map((v) => ({ label: String(v), value: v })),
          answer, hints: ['Prime has exactly 2 factors: 1 and itself.', `${answer} is prime.`, `Answer: ${answer}.`]
        };
      }
      const n = pick([...primes, ...comps].slice(0, 20));
      const isPrime = primes.includes(n);
      return {
        prompt: `Is ${n} prime or composite?`, voice: `Is ${n} prime or composite?`,
        visual: { type: 'none', data: {} },
        options: [{ label: 'Prime', value: 'prime' }, { label: 'Composite', value: 'composite' }],
        answer: isPrime ? 'prime' : 'composite',
        hints: ['Check if it has factors other than 1 and itself.', `${n} is ${isPrime ? 'prime' : 'composite'}.`, `Answer: ${isPrime ? 'prime' : 'composite'}.`]
      };
    },

    hcf_lcm(opts = {}) {
      const a = rng(4, 18), b = rng(4, 18);
      const g = gcd(a, b);
      const l = (a * b) / g;
      const askLCM = Math.random() < 0.5;
      const answer = askLCM ? l : g;
      return {
        prompt: askLCM ? `What is the LCM of ${a} and ${b}?` : `What is the HCF of ${a} and ${b}?`,
        voice: askLCM ? `Lowest common multiple of ${a} and ${b}` : `Highest common factor of ${a} and ${b}`,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, Math.max(1, answer - 12), answer + 12, 4, opts),
        answer,
        hints: askLCM
          ? [`List multiples of ${a} and ${b}.`, 'Find the smallest shared multiple.', `LCM = ${answer}.`]
          : [`List factors of ${a} and ${b}.`, 'Find the biggest shared factor.', `HCF = ${answer}.`]
      };
    },

    mental_strategies(opts = {}) {
      const mode = pick(['round_add', 'round_sub', 'partition']);
      let prompt, answer, hints;
      if (mode === 'round_add') {
        const a = rng(28, 68), b = rng(18, 39);
        answer = a + b;
        prompt = `${a} + ${b} = ?`;
        hints = ['Round to the nearest 10, then adjust.', `${a} ≈ ${Math.round(a / 10) * 10}.`, `${a} + ${b} = ${answer}.`];
      } else if (mode === 'round_sub') {
        const a = rng(52, 96), b = rng(18, 39);
        answer = a - b;
        prompt = `${a} − ${b} = ?`;
        hints = ['Round the second number, then adjust.', 'Count up or round & subtract.', `${a} − ${b} = ${answer}.`];
      } else {
        const a = rng(12, 39), b = rng(3, 9);
        answer = a * b;
        prompt = `${a} × ${b} = ?`;
        hints = [`Split ${a} into tens and ones.`, 'Multiply each part and add.', `${a} × ${b} = ${answer}.`];
      }
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'numberline', data: { min: 0, max: 100, start: a, steps: mode === 'round_sub' ? -b : b } },
        options: numOptions(answer, Math.max(1, answer - 20), answer + 20, 4, opts),
        answer, hints
      };
    },

    missing_mul_div(opts = {}) {
      const a = rng(2, 9), b = rng(2, 9);
      const prod = a * b;
      const mode = pick(['mulA', 'mulB', 'divA', 'divB']);
      let prompt, answer;
      if (mode === 'mulA') { prompt = `? × ${b} = ${prod}`; answer = a; }
      else if (mode === 'mulB') { prompt = `${a} × ? = ${prod}`; answer = b; }
      else if (mode === 'divA') { prompt = `${prod} ÷ ? = ${a}`; answer = b; }
      else { prompt = `? ÷ ${b} = ${a}`; answer = prod; }
      return {
        prompt, voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, Math.max(1, answer - 10), answer + 10, 4, opts),
        answer,
        hints: ['Use the inverse operation.', `Think of the times table.`, `Answer: ${answer}.`]
      };
    },

    mixed_word_steps(opts = {}) {
      const mode = pick(['boxes', 'shop']);
      if (mode === 'boxes') {
        const boxes = rng(2, 4), packs = rng(3, 6), per = rng(4, 8);
        const answer = boxes * packs * per;
        return {
          prompt: `There are ${boxes} boxes. Each box has ${packs} packs. Each pack has ${per} pencils. How many pencils in all?`,
          voice: `Three-step problem: ${boxes} boxes, ${packs} packs each, ${per} pencils each.`,
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'array', data: { rows: boxes * packs, cols: Math.min(per, 8) } },
          options: numOptions(answer, Math.max(1, answer - 30), answer + 30, 4, opts),
          answer,
          hints: [
            `Step 1: ${boxes} × ${packs} = ${boxes * packs} packs.`,
            `Step 2: ${boxes * packs} × ${per} = ${answer}.`,
            `Answer: ${answer}.`
          ]
        };
      }
      const price = rng(15, 45), qty = rng(2, 4), paid = pick([100, 200]);
      const total = price * qty;
      const change = paid - total;
      if (change < 0) return Generators.mixed_word_steps(opts);
      return {
        prompt: `A toy costs ${price}p. You buy ${qty} toys and pay with ${paid}p. How much change?`,
        voice: `A toy costs ${price} pence. Buy ${qty} and pay ${paid} pence.`,
        visual: { type: 'none', data: {} },
        options: numOptions(change, 1, 100, 4, opts),
        answer,
        hints: [
          `Step 1: ${price} × ${qty} = ${total}p.`,
          `Step 2: ${paid} − ${total} = ${change}p.`,
          `Answer: ${change}p.`
        ]
      };
    },

    frac_compare_diff(opts = {}) {
      const pairs = [
        [2, 3, 3, 5], [3, 4, 2, 3], [5, 6, 3, 4], [2, 5, 1, 3], [4, 5, 3, 4]
      ];
      const [a, b, c, d] = pick(pairs);
      const left = a / b, right = c / d;
      const answer = left > right ? `${a}/${b}` : (right > left ? `${c}/${d}` : 'Same');
      const prompt = `Which fraction is larger: ${a}/${b} or ${c}/${d}?`;
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'frac_pair', data: { a, b, c, d } },
        options: shuffle([
          { label: `${a}/${b}`, value: `${a}/${b}` },
          { label: `${c}/${d}`, value: `${c}/${d}` },
          { label: 'Same', value: 'Same' }
        ]),
        answer,
        hints: [
          'Cross-multiply to compare: a×d vs c×b.',
          `${a}×${d} = ${a * d}; ${c}×${b} = ${c * b}.`,
          `${answer} is larger.`
        ]
      };
    },

    frac_add_sub(opts = {}) {
      const sameDenom = Math.random() < 0.6;
      if (sameDenom) {
        const d = pick([4, 5, 6, 8, 10]);
        const a = rng(1, d - 2);
        const b = rng(1, d - a);
        const sum = a + b;
        const answer = `${sum}/${d}`;
        const wrongs = [`${sum}/${d * 2}`, `${Math.max(1, sum - 1)}/${d}`, `${sum + 1}/${d}`];
        return {
          prompt: `${a}/${d} + ${b}/${d} = ?`, voice: prompt,
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'fraction', data: { numerator: sum, denominator: d } },
          options: strOptions(answer, wrongs, opts),
          answer,
          hints: [`Keep denominator ${d}.`, `Add tops: ${a} + ${b} = ${sum}.`, `Answer: ${answer}.`]
        };
      }
      const cases = [
        { q: '1/2 + 1/4', a: '3/4', w: ['2/6', '1/6', '2/4'] },
        { q: '1/2 + 1/3', a: '5/6', w: ['2/5', '1/5', '2/6'] },
        { q: '1/4 + 1/4', a: '1/2', w: ['2/8', '1/4', '2/4'] },
        { q: '3/4 − 1/2', a: '1/4', w: ['2/4', '1/2', '2/2'] }
      ];
      const c = pick(cases);
      return {
        prompt: `${c.q} = ?`, voice: `${c.q}`,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'fraction', data: { numerator: 1, denominator: 4 } },
        options: strOptions(c.a, c.w, opts),
        answer: c.a,
        hints: ['Find a common denominator.', 'Then add/subtract top numbers.', `Answer: ${c.a}.`]
      };
    },

    mixed_numbers(opts = {}) {
      const d = pick([2, 3, 4, 5]);
      const w = rng(1, 4);
      const n = rng(1, d - 1);
      const impNum = w * d + n;
      const toMixed = Math.random() < 0.5;
      if (toMixed) {
        const answer = `${w} ${n}/${d}`;
        const wrongs = [`${w + 1} ${n}/${d}`, `${w} ${d - n}/${d}`, `${impNum}/${d}`];
        return {
          prompt: `Write ${impNum}/${d} as a mixed number.`,
          voice: `Write ${impNum} over ${d} as a mixed number.`,
          visual: { type: 'none', data: {} },
          options: strOptions(answer, wrongs, opts),
          answer,
          hints: [`Divide ${impNum} ÷ ${d}: ${w} remainder ${n}.`, `Whole = ${w}, fraction = ${n}/${d}.`, `Answer: ${answer}.`]
        };
      }
      const answer = `${impNum}/${d}`;
      const wrongs = [`${w + n}/${d}`, `${w * d}/${d}`, `${impNum + 1}/${d}`];
      return {
        prompt: `Write ${w} ${n}/${d} as an improper fraction.`,
        voice: `Write ${w} and ${n} over ${d} as an improper fraction.`,
        visual: { type: 'none', data: {} },
        options: strOptions(answer, wrongs, opts),
        answer,
        hints: [`Multiply whole × denominator: ${w}×${d}=${w * d}.`, `Add numerator: ${w * d}+${n}=${impNum}.`, `Answer: ${answer}.`]
      };
    },

    decimal_place(opts = {}) {
      const a = rng(1, 9), b = rng(1, 9), c = rng(1, 9);
      const n = a + b / 10 + c / 100;
      const nStr = n.toFixed(2);
      const mode = pick(['tenths', 'hundredths', 'compare']);
      if (mode === 'tenths') {
        return {
          prompt: `Which digit is in the tenths place of ${nStr}?`, voice: prompt,
          visual: { type: 'none', data: {} },
          options: numOptions(b, 1, 9, 3, opts),
          answer: b, hints: ['Tenths = first digit after decimal.', `It is ${b}.`, `Answer: ${b}.`]
        };
      }
      if (mode === 'hundredths') {
        return {
          prompt: `Which digit is in the hundredths place of ${nStr}?`, voice: prompt,
          visual: { type: 'none', data: {} },
          options: numOptions(c, 1, 9, 3, opts),
          answer: c, hints: ['Hundredths = second digit after decimal.', `It is ${c}.`, `Answer: ${c}.`]
        };
      }
      const x = Number(nStr), y = Number((a + (b + 1) / 10).toFixed(1));
      const ans = x > y ? x.toFixed(2) : y.toFixed(1);
      return {
        prompt: `Which is larger: ${x.toFixed(2)} or ${y.toFixed(1)}?`, voice: prompt,
        visual: { type: 'none', data: {} },
        options: shuffle([
          { label: x.toFixed(2), value: x.toFixed(2) },
          { label: y.toFixed(1), value: y.toFixed(1) }
        ]),
        answer: ans, hints: ['Compare tenths first.', 'Compare hundredths if tenths match.', `Answer: ${ans}.`]
      };
    },

    decimal_10_100(opts = {}) {
      const n = rng(12, 89) / 10;
      const mode = pick(['x10', 'x100', 'd10', 'd100']);
      let prompt, answer;
      if (mode === 'x10') { answer = Number((n * 10).toFixed(1)); prompt = `${n} × 10 = ?`; }
      else if (mode === 'x100') { answer = Number((n * 100).toFixed(1)); prompt = `${n} × 100 = ?`; }
      else if (mode === 'd10') { answer = Number((n / 10).toFixed(2)); prompt = `${n} ÷ 10 = ?`; }
      else { answer = Number((n / 100).toFixed(3)); prompt = `${n} ÷ 100 = ?`; }
      const isSmall = answer < 1;
      return {
        prompt, voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, Math.max(0, answer - (isSmall ? 1 : 10)), answer + (isSmall ? 1 : 10), 4, opts),
        answer,
        hints: ['Multiplying by 10/100 moves digits left.', 'Dividing moves digits right.', `Answer: ${answer}.`]
      };
    },

    pct_change(opts = {}) {
      const base = pick([20, 40, 50, 60, 80, 100]);
      const pct = pick([10, 20, 25, 50]);
      const isDiscount = Math.random() < 0.6;
      const delta = (base * pct) / 100;
      const answer = isDiscount ? base - delta : base + delta;
      const prompt = isDiscount
        ? `A £${base} item is ${pct}% off. What is the sale price?`
        : `Increase ${base} by ${pct}%. What is the new value?`;
      return {
        prompt, voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, Math.max(1, answer - 20), answer + 20, 4, opts),
        answer,
        hints: [
          `${pct}% of ${base} = ${delta}.`,
          isDiscount ? `Subtract: ${base} − ${delta} = ${answer}.` : `Add: ${base} + ${delta} = ${answer}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    ratio_proportion(opts = {}) {
      const mode = pick(['simplify', 'share', 'scale']);
      if (mode === 'simplify') {
        const k = rng(2, 5), a = rng(1, 6), b = rng(1, 6);
        if (a === b) return Generators.ratio_proportion(opts);
        const ans = `${a}:${b}`;
        return {
          prompt: `Simplify ${a * k}:${b * k}`, voice: `Simplify ratio ${a * k} to ${b * k}`,
          visual: { type: 'none', data: {} },
          options: strOptions(ans, [`${a + 1}:${b}`, `${a}:${b + 1}`, `${a * k}:${b}`], opts),
          answer: ans, hints: [`Divide both by ${k}.`, `${a * k}÷${k}=${a}, ${b * k}÷${k}=${b}.`, `Answer: ${ans}.`]
        };
      }
      if (mode === 'share') {
        const a = rng(1, 3), b = rng(2, 4);
        const unit = rng(2, 5);
        const total = (a + b) * unit;
        const answer = Math.max(a, b) * unit;
        return {
          prompt: `Share ${total} in ratio ${a}:${b}. What is the larger share?`,
          voice: `Share ${total} in ratio ${a} to ${b}. What is the larger share?`,
          visual: { type: 'none', data: {} },
          options: numOptions(answer, Math.max(1, answer - 10), answer + 10, 4, opts),
          answer, hints: [`Total parts = ${a + b}.`, `1 part = ${total} ÷ ${a + b} = ${unit}.`, `Larger share = ${answer}.`]
        };
      }
      const item = rng(2, 5), cost = rng(3, 8), qty = rng(3, 6);
      const answer = cost * qty;
      return {
        prompt: `${item} pens cost £${cost}. How much do ${qty} pens cost?`,
        voice: `${item} pens cost ${cost} pounds. How much do ${qty} pens cost?`,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, 1, answer + 20, 4, opts),
        answer, hints: [`1 pen = £${cost} ÷ ${item}.`, `Multiply by ${qty}.`, `Answer: £${answer}.`]
      };
    },

    two_step_algebra(opts = {}) {
      const x = rng(2, 9), a = rng(2, 5), b = rng(1, 9);
      const isAdd = Math.random() < 0.5;
      const rhs = isAdd ? a * x + b : a * x - b;
      const prompt = isAdd ? `${a}x + ${b} = ${rhs}. What is x?` : `${a}x − ${b} = ${rhs}. What is x?`;
      return {
        prompt, voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(x, 1, 12, 4, opts),
        answer: x,
        hints: [
          isAdd ? `Subtract ${b} from both sides: ${a}x = ${a * x}.` : `Add ${b} to both sides: ${a}x = ${a * x}.`,
          `Divide by ${a}: x = ${x}.`,
          `Answer: x = ${x}.`
        ]
      };
    },

    function_machines(opts = {}) {
      const input = rng(2, 9);
      const add = rng(2, 6);
      const mult = rng(2, 4);
      const output = (input + add) * mult;
      const askOutput = Math.random() < 0.6;
      if (askOutput) {
        return {
          prompt: `Input ${input} → + ${add} → × ${mult} → output?`,
          voice: `Input ${input}, add ${add}, multiply by ${mult}. What is the output?`,
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'func_machine', data: { input, add, mult, output } },
          options: numOptions(output, Math.max(1, output - 10), output + 10, 4, opts),
          answer: output,
          hints: [`First: ${input} + ${add} = ${input + add}.`, `Then: ${input + add} × ${mult} = ${output}.`, `Output = ${output}.`]
        };
      }
      return {
        prompt: `Output ${output} ← + ${add} ← × ${mult} ← input?`,
        voice: `Output ${output}, reverse multiply by ${mult} then subtract ${add}. What was the input?`,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'func_machine', data: { input: '?', add, mult, output } },
        options: numOptions(input, 1, 12, 4, opts),
        answer: input,
        hints: [`Undo ×${mult}: ${output} ÷ ${mult} = ${output / mult}.`, `Undo +${add}: ${output / mult} − ${add} = ${input}.`, `Input = ${input}.`]
      };
    },

    nth_term_intro(opts = {}) {
      const start = rng(1, 10), step = rng(2, 7);
      const seq = Array.from({ length: 5 }, (_, i) => start + i * step);
      const n = rng(6, 10);
      const answer = start + (n - 1) * step;
      return {
        prompt: `Sequence: ${seq.join(', ')}, ... What is the ${n}th term?`,
        voice: `Sequence ${seq.join(', ')}. What is term number ${n}?`,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'seq_stones', data: { shown: seq.map(String) } },
        options: numOptions(answer, Math.max(1, answer - step * 2), answer + step * 2, 4, opts),
        answer,
        hints: [
          `Rule is +${step} (nth term = ${step}n + ${start - step}).`,
          `For n=${n}: ${start} + (${n}−1)×${step}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    shapes_3d(opts = {}) {
      const shapes = [
        { name: 'cube', faces: 6, edges: 12, vertices: 8 },
        { name: 'cuboid', faces: 6, edges: 12, vertices: 8 },
        { name: 'square pyramid', faces: 5, edges: 8, vertices: 5 },
        { name: 'triangular prism', faces: 5, edges: 9, vertices: 6 }
      ];
      const s = pick(shapes);
      const ask = pick(['faces', 'edges', 'vertices']);
      const answer = s[ask];
      return {
        prompt: `How many ${ask} does a ${s.name} have?`,
        voice: `How many ${ask} does a ${s.name} have?`,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'shape_3d', data: { name: s.name } },
        options: numOptions(answer, 4, 12, 4, opts),
        answer,
        hints: [
          `A ${s.name} has ${s.faces} faces, ${s.edges} edges, ${s.vertices} vertices.`,
          `We want ${ask}: ${answer}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    area_triangle_para(opts = {}) {
      const b = rng(4, 12), h = rng(3, 10);
      const isTri = Math.random() < 0.6;
      const answer = isTri ? (b * h) / 2 : b * h;
      const prompt = isTri
        ? `A triangle has base ${b} cm and height ${h} cm. What is its area?`
        : `A parallelogram has base ${b} cm and height ${h} cm. What is its area?`;
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'grid_area', data: { w: b, h } },
        options: numOptions(answer, Math.max(1, answer - 12), answer + 12, 4, opts),
        answer,
        hints: [
          isTri ? 'Area of triangle = base × height ÷ 2.' : 'Area of parallelogram = base × height.',
          `${b} × ${h} = ${b * h}${isTri ? ', ÷ 2 = ' + answer : ''}.`,
          `Answer: ${answer} cm².`
        ]
      };
    },

    volume_cuboid(opts = {}) {
      const l = rng(2, 8), w = rng(2, 8), h = rng(2, 8);
      const answer = l * w * h;
      return {
        prompt: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume?`,
        voice: `Cuboid ${l} by ${w} by ${h} centimetres. What is the volume?`,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'volume_box', data: { l, w, h } },
        options: numOptions(answer, Math.max(1, answer - 20), answer + 20, 4, opts),
        answer,
        hints: ['Volume = length × width × height.', `${l} × ${w} = ${l * w}; × ${h} = ${answer}.`, `Answer: ${answer} cm³.`]
      };
    },

    angles_facts(opts = {}) {
      const mode = pick(['straight', 'triangle', 'around']);
      if (mode === 'straight') {
        const a = rng(25, 135);
        const answer = 180 - a;
        return {
          prompt: `Angles on a straight line add to 180°. One angle is ${a}°. What is the other?`,
          voice: prompt,
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'angle', data: { deg: a, type: a < 90 ? 'acute' : 'obtuse' } },
          options: numOptions(answer, 10, 160, 4, opts),
          answer, hints: [`180° − ${a}° = ${answer}°.`, `Answer: ${answer}°.`, 'Straight line = 180°.']
        };
      }
      if (mode === 'triangle') {
        const a = rng(30, 80), b = rng(30, 80);
        const answer = 180 - a - b;
        if (answer < 20) return Generators.angles_facts(opts);
        return {
          prompt: `A triangle has angles ${a}° and ${b}°. What is the third angle?`,
          voice: prompt,
          visual: { type: 'none', data: {} },
          options: numOptions(answer, 10, 120, 4, opts),
          answer, hints: [`Angles in a triangle = 180°.`, `${a}+${b}=${a + b}; 180−${a + b}=${answer}.`, `Answer: ${answer}°.`]
        };
      }
      const a = rng(90, 220);
      const answer = 360 - a;
      return {
        prompt: `Angles around a point add to 360°. One angle is ${a}°. What is the rest?`,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, 60, 300, 4, opts),
        answer, hints: ['Around a point = 360°.', `360° − ${a}° = ${answer}°.`, `Answer: ${answer}°.`]
      };
    },

    coordinates_grid(opts = {}) {
      const mode = pick(['readQ1', 'quadrant', 'readQ']);
      if (mode === 'readQ1') {
        const x = rng(1, 6), y = rng(1, 6);
        const answer = `(${x}, ${y})`;
        const prompt = `What are the coordinates of point P?`;
        return {
          prompt, voice: prompt,
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'coord_grid', data: { x, y } },
          options: strOptions(answer, [`(${y}, ${x})`, `(${x + 1}, ${y})`, `(${x}, ${y + 1})`], opts),
          answer, hints: ['x-axis first (along), y-axis second (up).', `P is ${x} right, ${y} up.`, `Answer: ${answer}.`]
        };
      }
      if (mode === 'quadrant') {
        const x = pick([-4, -3, -2, 2, 3, 4]);
        const y = pick([-4, -3, -2, 2, 3, 4]);
        const q = x > 0 && y > 0 ? 'Quadrant I' : x < 0 && y > 0 ? 'Quadrant II' : x < 0 && y < 0 ? 'Quadrant III' : 'Quadrant IV';
        return {
          prompt: `Which quadrant is (${x}, ${y}) in?`,
          voice: `Which quadrant is ${x}, ${y} in?`,
          visual: { type: 'none', data: {} },
          options: [
            { label: 'Quadrant I', value: 'Quadrant I' },
            { label: 'Quadrant II', value: 'Quadrant II' },
            { label: 'Quadrant III', value: 'Quadrant III' },
            { label: 'Quadrant IV', value: 'Quadrant IV' }
          ],
          answer: q, hints: ['I: +,+', 'II: −,+', 'III: −,−', 'IV: +,−', `(${x},${y}) is ${q}.`]
        };
      }
      const x = rng(1, 5), y = rng(1, 5);
      return {
        prompt: `Start at (0,0). Move ${x} right and ${y} up. Where do you land?`,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: strOptions(`(${x}, ${y})`, [`(${y}, ${x})`, `(${x + 1}, ${y})`, `(${x}, ${y - 1})`], opts),
        answer: `(${x}, ${y})`,
        hints: ['Right is x (first), up is y (second).', `Coordinates are (${x}, ${y}).`, `Answer: (${x}, ${y}).`]
      };
    },

    pie_chart_mean(opts = {}) {
      const mode = pick(['mean', 'median', 'mode', 'range']);
      const vals = Array.from({ length: 4 }, () => rng(2, 12)).sort((a, b) => a - b);
      const sum = vals.reduce((a, b) => a + b, 0);
      if (mode === 'mean') {
        const answer = sum / 4;
        return {
          prompt: `Find the mean of ${vals.join(', ')}.`,
          voice: `Find the mean of ${vals.join(', ')}.`,
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'bar_chart', data: { names: ['A', 'B', 'C', 'D'], vals } },
          options: numOptions(answer, Math.max(1, Math.floor(answer) - 5), Math.ceil(answer) + 5, 4, opts),
          answer, hints: [`Add: ${sum}.`, `Divide by 4: ${sum} ÷ 4 = ${answer}.`, `Mean = ${answer}.`]
        };
      }
      if (mode === 'median') {
        const answer = (vals[1] + vals[2]) / 2;
        return {
          prompt: `Find the median of ${vals.join(', ')}.`,
          voice: prompt,
          visual: { type: 'none', data: {} },
          options: numOptions(answer, Math.max(1, answer - 4), answer + 4, 4, opts),
          answer, hints: ['Sorted already.', 'Middle pair: ' + vals[1] + ', ' + vals[2], `Median = ${answer}.`]
        };
      }
      if (mode === 'range') {
        const answer = vals[3] - vals[0];
        return {
          prompt: `Find the range of ${vals.join(', ')}.`,
          voice: prompt,
          visual: { type: 'none', data: {} },
          options: numOptions(answer, 0, 15, 4, opts),
          answer, hints: [`Max ${vals[3]} − Min ${vals[0]}.`, `Range = ${answer}.`, `Answer: ${answer}.`]
        };
      }
      const answer = pick(vals);
      const most = vals.filter((v) => v === answer).length > 1 ? answer : pick([vals[1], vals[2]]);
      return {
        prompt: `What is the mode of ${vals.join(', ')}?`,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(most, 1, 12, 4, opts),
        answer: most, hints: ['Mode = most frequent.', `Most common is ${most}.`, `Answer: ${most}.`]
      };
    },

    probability_basic(opts = {}) {
      const mode = pick(['bag', 'spinner', 'vocab']);
      if (mode === 'bag') {
        const r = rng(1, 5), b = rng(1, 5);
        const total = r + b;
        const answer = `${r}/${total}`;
        const wrongs = [`${b}/${total}`, `${r}/${b}`, `${r}/${total + 1}`];
        return {
          prompt: `A bag has ${r} red and ${b} blue balls. What is P(red)?`,
          voice: prompt,
          visual: { type: 'none', data: {} },
          options: strOptions(answer, wrongs, opts),
          answer, hints: [`Total = ${total}.`, `P(red) = red/total = ${r}/${total}.`, `Answer: ${answer}.`]
        };
      }
      if (mode === 'spinner') {
        const parts = pick([4, 5, 6]);
        const answer = `1/${parts}`;
        return {
          prompt: `A spinner has ${parts} equal parts numbered 1 to ${parts}. What is P(1)?`,
          voice: prompt,
          visual: { type: 'none', data: {} },
          options: strOptions(answer, [`1/${parts - 1}`, `1/${parts + 1}`, `${parts}/1`], opts),
          answer, hints: ['1 favourable outcome out of ' + parts + ' equal parts.', `Answer: ${answer}.`, `1/${parts}.`]
        };
      }
      const vocab = pick([
        { q: 'Rolling a 7 on a standard 6-sided die is...', a: 'impossible' },
        { q: 'Rolling an even number on a 6-sided die is...', a: 'likely' },
        { q: 'Sun rising tomorrow is...', a: 'certain' }
      ]);
      return {
        prompt: vocab.q, voice: vocab.q,
        visual: { type: 'none', data: {} },
        options: [
          { label: 'certain', value: 'certain' },
          { label: 'likely', value: 'likely' },
          { label: 'unlikely', value: 'unlikely' },
          { label: 'impossible', value: 'impossible' }
        ],
        answer: vocab.a, hints: ['certain = always, impossible = never.', `Here it is ${vocab.a}.`, `Answer: ${vocab.a}.`]
      };
    },

    estim_approx(opts = {}) {
      const mode = pick(['add', 'mul']);
      if (mode === 'add') {
        const a = rng(18, 49) * 10 + pick([-1, 0, 1]);
        const b = rng(21, 48) * 10 + pick([-1, 0, 1]);
        const exact = a + b;
        const answer = Math.round(a / 10) * 10 + Math.round(b / 10) * 10;
        return {
          prompt: `Estimate ${a} + ${b} by rounding to the nearest 10.`,
          voice: prompt,
          visual: { type: 'none', data: {} },
          options: numOptions(answer, Math.max(1, answer - 40), answer + 40, 4, opts),
          answer, hints: [`Round ${a} → ${Math.round(a / 10) * 10}.`, `Round ${b} → ${Math.round(b / 10) * 10}.`, `Sum ≈ ${answer} (exact ${exact}).`]
        };
      }
      const a = rng(19, 49), b = rng(4, 9);
      const answer = Math.round(a / 10) * 10 * b;
      return {
        prompt: `Estimate ${a} × ${b} by rounding ${a} to the nearest 10.`,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, Math.max(1, answer - 40), answer + 40, 4, opts),
        answer, hints: [`${a} ≈ ${Math.round(a / 10) * 10}.`, `${Math.round(a / 10) * 10} × ${b} = ${answer}.`, `Estimate: ${answer}.`]
      };
    },

    temperature_neg(opts = {}) {
      const start = rng(-6, 8);
      const delta = rng(3, 10);
      const rising = Math.random() < 0.5;
      const answer = rising ? start + delta : start - delta;
      const prompt = `The temperature is ${start}°C and ${rising ? 'rises' : 'falls'} by ${delta}°C. What is the new temperature?`;
      return {
        prompt, voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'neg_line', data: { mark: Math.max(-10, Math.min(10, answer)) } },
        options: numOptions(answer, -15, 15, 4, opts),
        answer,
        hints: [`Start at ${start}°C.`, rising ? `Add ${delta}.` : `Subtract ${delta}.`, `Answer: ${answer}°C.`]
      };
    }
  });

  // ============================================================
  // 5) New visuals
  // ============================================================
  var _msPhase7PrevRenderVisual = renderVisual;

  renderVisual = function (visual) {
    if (!visual) return '';
    const { type, data } = visual;

    if (type === 'column_math') {
      const op = data.op || '+';
      return `
        <div class="p7-col-wrap">
          <div class="p7-col-row">${data.a}</div>
          <div class="p7-col-row">${op === '×' ? '× ' + (data.b === 1 ? '?' : data.b) : op + ' ' + data.b}</div>
          <div class="p7-col-line"></div>
          <div class="p7-col-row">?</div>
        </div>`;
    }

    if (type === 'place_chart') {
      return `
        <div class="p7-pc-wrap">
          <table class="p7-pc-table">
            <thead><tr><th>Th</th><th>H</th><th>T</th><th>O</th></tr></thead>
            <tbody><tr><td>${data.th}</td><td>${data.h}</td><td>${data.t}</td><td>${data.o}</td></tr></tbody>
          </table>
        </div>`;
    }

    if (type === 'seq_stones') {
      const stones = (data.shown || []).map((v) =>
        `<div class="p7-seq-stone">${esc(String(v))}</div>`
      ).join('');
      return `<div class="p7-seq-wrap">${stones}</div>`;
    }

    if (type === 'frac_pair') {
      const bar = (n, d) => {
        const parts = Array.from({ length: d }, (_, i) =>
          `<div class="p7-fp-cell ${i < n ? 'shaded' : ''}"></div>`
        ).join('');
        return `<div class="p7-fp-row"><div class="p7-fp-lbl">${n}/${d}</div><div class="p7-fp-bar">${parts}</div></div>`;
      };
      return `<div class="p7-fp-wrap">${bar(data.a, data.b)}${bar(data.c, data.d)}</div>`;
    }

    if (type === 'func_machine') {
      return `
        <div class="p7-fm-wrap">
          <div class="p7-fm-box">${data.input}</div>
          <div class="p7-fm-arrow">→ +${data.add} → ×${data.mult} →</div>
          <div class="p7-fm-box out">${data.output}</div>
        </div>`;
    }

    if (type === 'shape_3d') {
      const name = data.name;
      let svg = '';
      if (name === 'cube' || name === 'cuboid') {
        svg = `
          <polygon points="20,50 90,50 90,110 20,110" fill="var(--accent-xl)" stroke="var(--accent)" stroke-width="4"/>
          <polygon points="20,50 40,30 110,30 90,50" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="4"/>
          <polygon points="90,50 110,30 110,90 90,110" fill="var(--accent-l)" stroke="var(--accent)" stroke-width="4"/>`;
      } else if (name === 'square pyramid') {
        svg = `
          <polygon points="65,20 15,105 115,105" fill="var(--accent-xl)" stroke="var(--accent)" stroke-width="4"/>
          <line x1="65" y1="20" x2="40" y2="105" stroke="var(--accent)" stroke-width="3" stroke-dasharray="5 4"/>
          <line x1="65" y1="20" x2="90" y2="105" stroke="var(--accent)" stroke-width="3" stroke-dasharray="5 4"/>`;
      } else {
        svg = `
          <polygon points="25,40 85,25 115,55 55,70" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="4"/>
          <polygon points="25,40 55,70 55,115 25,85" fill="var(--accent-xl)" stroke="var(--accent)" stroke-width="4"/>
          <polygon points="55,70 115,55 115,100 55,115" fill="var(--accent-l)" stroke="var(--accent)" stroke-width="4"/>`;
      }
      return `<div class="p7-shape3d"><svg viewBox="0 0 130 130" class="p7-shape3d-svg">${svg}</svg><div class="p7-shape3d-lbl">${esc(name)}</div></div>`;
    }

    if (type === 'volume_box') {
      const cells = Array.from({ length: data.l * data.w }, () => '<span class="p7-vol-cell"></span>').join('');
      return `
        <div class="p7-vol-wrap">
          <div class="p7-vol-h">H = ${data.h} cm</div>
          <div class="p7-vol-grid" style="grid-template-columns:repeat(${data.w},1fr)">${cells}</div>
          <div class="p7-vol-lbl">L=${data.l} cm · W=${data.w} cm</div>
        </div>`;
    }

    if (type === 'coord_grid') {
      const x = data.x, y = data.y;
      const size = 6;
      const step = 22;
      const ox = 20, oy = 150;
      const px = ox + x * step;
      const py = oy - y * step;
      let lines = '';
      for (let i = 0; i <= size; i++) {
        lines += `<line x1="${ox + i * step}" y1="${oy - size * step}" x2="${ox + i * step}" y2="${oy}" stroke="var(--line)" stroke-width="1"/>`;
        lines += `<line x1="${ox}" y1="${oy - i * step}" x2="${ox + size * step}" y2="${oy - i * step}" stroke="var(--line)" stroke-width="1"/>`;
      }
      return `
        <div class="p7-coord-wrap">
          <svg viewBox="0 0 165 165" class="p7-coord-svg">
            ${lines}
            <line x1="${ox}" y1="${oy}" x2="${ox + size * step + 4}" y2="${oy}" stroke="var(--ink)" stroke-width="2"/>
            <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - size * step - 4}" stroke="var(--ink)" stroke-width="2"/>
            <circle cx="${px}" cy="${py}" r="6" fill="var(--warn)" stroke="var(--ink)" stroke-width="2"/>
            <text x="${px + 8}" y="${py - 6}" font-size="13" font-weight="bold" fill="var(--ink)">P</text>
          </svg>
        </div>`;
    }

    return _msPhase7PrevRenderVisual(visual);
  };

  // ============================================================
  // 6) Trick library additions
  // ============================================================
  TRICKS.push(
    {
      id: 'p7_column_method',
      title: 'Column add & subtract',
      band: '8-10',
      subtitle: '347 + 286 = 633',
      steps: [
        { text: 'Line up ones, tens, hundreds.', visual: { type: 'column_math', data: { a: 347, b: 286, op: '+' } } },
        { text: '7 + 6 = 13 → write 3, carry 1.', visual: { type: 'place_chart', data: { th: 0, h: 3, t: 4, o: 7 } } },
        { text: '3 + 2 + 1 = 6; 3 + 2 = 5 → 633.', visual: { type: 'place_chart', data: { th: 0, h: 6, t: 3, o: 3 } } }
      ],
      practiceSkill: 'column_add_sub'
    },
    {
      id: 'p7_long_mult',
      title: 'Long multiplication split',
      band: '8-10',
      subtitle: '23 × 14 = 230 + 92 = 322',
      steps: [
        { text: 'Split 14 into 10 + 4.', visual: { type: 'column_math', data: { a: 23, b: 14, op: '×' } } },
        { text: '23 × 10 = 230.', visual: { type: 'array', data: { rows: 10, cols: 23 } } },
        { text: '23 × 4 = 92; 230 + 92 = 322.', visual: { type: 'column_math', data: { a: 230, b: 92, op: '+' } } }
      ],
      practiceSkill: 'long_multiplication'
    },
    {
      id: 'p7_fdp',
      title: 'FDP common conversions',
      band: '6-7',
      subtitle: '1/2 = 0.5 = 50% · 1/4 = 0.25 = 25%',
      steps: [
        { text: '1/2 splits one whole into 2 equal parts → 0.5 → 50%.', visual: { type: 'fraction', data: { numerator: 1, denominator: 2 } } },
        { text: '1/4 splits into 4 parts → 0.25 → 25%.', visual: { type: 'fraction', data: { numerator: 1, denominator: 4 } } },
        { text: '3/4 = 0.75 = 75%.', visual: { type: 'fraction', data: { numerator: 3, denominator: 4 } } }
      ],
      practiceSkill: 'fdp_basic'
    },
    {
      id: 'p7_ratio',
      title: 'Sharing in a ratio',
      band: '8-10',
      subtitle: 'Share 20 in 2:3 → 8 and 12',
      steps: [
        { text: 'Total parts = 2 + 3 = 5.', visual: { type: 'groups', data: { groups: 5, per: 4 } } },
        { text: 'One part = 20 ÷ 5 = 4.', visual: { type: 'groups', data: { groups: 5, per: 4 } } },
        { text: '2 parts = 8; 3 parts = 12.', visual: { type: 'compare', data: { left: 8, right: 12 } } }
      ],
      practiceSkill: 'ratio_proportion'
    },
    {
      id: 'p7_angles',
      title: 'Angle facts',
      band: '8-10',
      subtitle: 'Straight 180° · Triangle 180° · Full turn 360°',
      steps: [
        { text: 'Straight line = 180°.', visual: { type: 'angle', data: { deg: 120, type: 'obtuse' } } },
        { text: 'Triangle angles add to 180°.', visual: { type: 'shape', data: { name: 'triangle' } } },
        { text: 'Around a point = 360°.', visual: { type: 'angle', data: { deg: 90, type: 'right' } } }
      ],
      practiceSkill: 'angles_facts'
    }
  );

  // ============================================================
  // 7) Skill Map strand filter + progress summary
  // ============================================================
  const STRAND_MAP = {
    number:    ['count_1_5', 'count_6_10', 'compare_5', 'count_11_20', 'one_more_less', 'place_value', 'place_value_100', 'place_value_4', 'rounding', 'round_100', 'round_1000', 'negatives', 'negative_ops', 'roman_numerals', 'temperature_neg'],
    add_sub:   ['bonds_5', 'bonds_10', 'bonds_20', 'add_5', 'sub_5', 'add_20', 'sub_20', 'count_on', 'make_10', 'doubles_10', 'doubles_20', 'near_doubles', 'add_sub_100', 'column_add_sub', 'complements_100', 'missing_num', 'mental_strategies', 'estim_approx', 'number_sequences', 'nth_term_intro'],
    mul_div:   ['equal_groups', 'sharing', 'arrays', 'times_tables', 'tt_11_12', 'mul_tricks', 'long_multiplication', 'division_facts', 'short_division', 'missing_mul_div', 'factors_multiples', 'prime_composite', 'hcf_lcm'],
    fractions: ['halves_quarters', 'fractions', 'equiv_fractions', 'frac_equiv', 'frac_compare_diff', 'frac_add_sub', 'mixed_numbers', 'frac_amount', 'decimals_money', 'decimal_place', 'decimal_10_100', 'percentages', 'pct_change', 'fdp_basic'],
    algebra:   ['bodmas', 'algebra_basic', 'two_step_algebra', 'function_machines'],
    geometry:  ['shapes_2d', 'shapes_3d', 'angles_sym', 'angles_facts', 'area_perim', 'area_triangle_para', 'volume_cuboid', 'measure_conv', 'coordinates_grid'],
    data_time: ['money_coins', 'real_life_money', 'time_oclock', 'time_24h', 'time_duration', 'tally_chart', 'data_chart', 'pie_chart_mean', 'probability_basic', 'ratio_proportion', 'mixed_word_steps']
  };

  const STRAND_NAMES = {
    all: 'All',
    number: 'Number',
    add_sub: 'Add & Sub',
    mul_div: 'Mul & Div',
    fractions: 'Fractions & Decimals',
    algebra: 'Algebra',
    geometry: 'Geometry & Measure',
    data_time: 'Data, Time & Money'
  };

  const MS7 = { filter: 'all' };

  function skillStrand(k) {
    for (const s of Object.keys(STRAND_MAP)) {
      if (STRAND_MAP[s].includes(k)) return s;
    }
    return 'number';
  }

  function patchSkillMap() {
    if (S.screen !== 'skills') return;
    const main = document.querySelector('#app main.container');
    if (!main) return;

    const pid = Profiles.activeId();
    const progress = pid ? Profiles.progress(pid) : {};

    // Add strand metadata to skill cards
    main.querySelectorAll('.skill-card[data-skill]').forEach((card) => {
      const key = card.dataset.skill;
      const st = skillStrand(key);
      card.dataset.p7Strand = st;
    });

    // Remove old bar if exists
    document.getElementById('p7-strand-bar')?.remove();

    const strandsWithSkills = Object.keys(STRAND_NAMES).filter((s) =>
      s === 'all' || Object.keys(SKILLS).some((k) => skillStrand(k) === s)
    );

    // Summary of current band mastered
    const band = currentBand();
    const bandSkills = Object.keys(SKILLS).filter((k) => SKILLS[k].band === band);
    const masteredBand = bandSkills.filter((k) => skillLevel(getSkill(progress, k)) >= 1).length;

    const bar = document.createElement('div');
    bar.id = 'p7-strand-bar';
    bar.innerHTML = `
      <div class="p7-strand-summary">
        <span>${BAND_LABEL[band] || ''}: <b>${masteredBand}/${bandSkills.length}</b> mastered</span>
      </div>
      <div class="p7-strand-pills">
        ${strandsWithSkills.map((s) =>
          `<button type="button" class="p7-spill ${MS7.filter === s ? 'active' : ''}" data-p7-filter="${s}">${STRAND_NAMES[s]}</button>`
        ).join('')}
      </div>`;

    const header = main.querySelector('.header') ? main : main;
    main.prepend(bar);

    // Apply filter visibility
    main.querySelectorAll('.skill-grid').forEach((grid) => {
      let visible = 0;
      grid.querySelectorAll('.skill-card').forEach((card) => {
        const show = MS7.filter === 'all' || card.dataset.p7Strand === MS7.filter;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      grid.style.display = visible ? '' : 'none';
    });

    // Hide section titles with no visible skills
    main.querySelectorAll('.section-title').forEach((title) => {
      if (title.closest('#p7-strand-bar')) return;
      let next = title.nextElementSibling;
      if (next && next.classList.contains('skill-grid')) {
        title.style.display = next.style.display === 'none' ? 'none' : '';
      }
    });
  }

  // ============================================================
  // 8) Render wrappers + clicks
  // ============================================================
  const _origRender = render;
  render = function () {
    _origRender();
    try {
      if (S.screen === 'skills') patchSkillMap();
    } catch (e) {
      console.warn('Phase 7 post-render', e);
    }
  };

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('[data-p7-filter]') : null;
    if (!btn) return;
    MS7.filter = btn.dataset.p7Filter || 'all';
    patchSkillMap();
  });

  try { if (typeof render === 'function') render(); } catch {}
})();


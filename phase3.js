/* ============================================================
   MathSprout — Phase 3 add-on (Ages 8–10 depth)
   Loads after app.js and phase2.js.
   ============================================================ */

(function () {
  if (window._msPhase3Loaded) return;
  window._msPhase3Loaded = true;

  // ---------- 1. New 8–10 skills ----------
  Object.assign(SKILLS, {
    times_tables:    { label: 'Times tables 2–12',       band: '8-10', prereq: ['doubles_10'],     icon: '×' },
    division_facts:  { label: 'Division facts',          band: '8-10', prereq: ['times_tables'],   icon: '÷' },
    add_sub_100:     { label: '2-digit add & subtract',  band: '8-10', prereq: ['bonds_10'],       icon: '±' },
    frac_equiv:      { label: 'Compare & add fractions', band: '8-10', prereq: ['fractions'],      icon: '½' },
    frac_amount:     { label: 'Fractions of amounts',    band: '8-10', prereq: ['fractions'],      icon: '¼' },
    decimals_money:  { label: 'Decimals & money',        band: '8-10', prereq: ['money_coins'],    icon: '0.1' },
    percentages:     { label: 'Simple percentages',      band: '8-10', prereq: ['frac_amount'],    icon: '%' },
    area_perim:      { label: 'Area & perimeter',        band: '8-10', prereq: ['count_6_10'],     icon: '▭' },
    round_100:       { label: 'Round to 10 / 100',       band: '8-10', prereq: ['rounding'],       icon: '≈' },
    angles_sym:      { label: 'Angles & symmetry',       band: '8-10', prereq: ['shapes_2d'],      icon: '∠' },
    data_chart:      { label: 'Bar charts & data',       band: '8-10', prereq: ['tally_chart'],    icon: '📊' },
    negatives:       { label: 'Negative numbers',        band: '8-10', prereq: ['add_sub_100'],    icon: '−5' },
    factors_multiples:{ label: 'Factors & multiples',    band: '8-10', prereq: ['times_tables'],   icon: '≡' },
    time_duration:   { label: 'Time durations',          band: '8-10', prereq: ['time_oclock'],    icon: '⏳' },
    measure_conv:    { label: 'Measurement conversions', band: '8-10', prereq: ['count_6_10'],     icon: '📏' }
  });

  // ---------- 2. Parent activity ideas ----------
  Object.assign(ACTIVITIES, {
    times_tables:     'Practise tricks: ×4 = double-double, ×8 = double-double-double, ×6 = ×3 doubled.',
    division_facts:   'Ask: 24 ÷ 6. Think “6 × ? = 24”. Share objects into equal groups.',
    add_sub_100:      'Ask: 47 + 38. Split tens & ones (40+30, 7+8) or round & adjust.',
    frac_equiv:       'Use chocolate or paper strips to compare 1/2, 2/4, 3/6.',
    frac_amount:      'Ask: what is 1/4 of 20? Divide by 4, multiply by 1.',
    decimals_money:   'Add prices like £2.40 + £1.30. Link 0.1 to 10p and 0.01 to 1p.',
    percentages:      'Ask: 10% of 50, 50% of 80, 25% of 40. 10% = ÷10, 25% = half of half.',
    area_perim:       'Measure a book or table: area = rows × cols; perimeter = add all 4 sides.',
    round_100:        'Round 47 to 50, 134 to 130 or 100. Look at the ones/tens digit.',
    angles_sym:       'Look for right angles (book corners), acute, obtuse, and lines of symmetry.',
    data_chart:       'Draw a 3-bar chart of favourite fruits. Ask total and difference.',
    negatives:        'Use a thermometer or lift buttons (-3 is below 0). Count up/down.',
    factors_multiples:'Ask for factors of 12 (1,2,3,4,6,12) or the next multiple of 7.',
    time_duration:    'A show starts at 3:15 and lasts 30 min. What time does it finish?',
    measure_conv:     'Convert: 3 cm = 30 mm, 2 m = 200 cm, 1 kg = 1000 g, 2 L = 2000 ml.'
  });

  // ---------- 3. New question generators ----------
  Object.assign(Generators, {
    times_tables(opts = {}) {
      const trick = pick(['x4', 'x6', 'x8', 'x9', 'x11', 'general']);
      let a = rng(2, 9), b = rng(2, 9);
      let hints = [];
      if (trick === 'x4') {
        a = 4; b = rng(2, 9);
        hints = [`Double ${b}: ${2 * b}.`, `Double again: ${4 * b}.`, `4 × ${b} = ${4 * b}.`];
      } else if (trick === 'x6') {
        a = 6; b = rng(2, 9);
        hints = [`First ×3: 3 × ${b} = ${3 * b}.`, `Double that: ${3 * b} × 2.`, `6 × ${b} = ${6 * b}.`];
      } else if (trick === 'x8') {
        a = 8; b = rng(2, 9);
        hints = [`Double ${b}: ${2 * b}.`, `Double-double: ${4 * b}.`, `Double again: 8 × ${b} = ${8 * b}.`];
      } else if (trick === 'x9') {
        a = 9; b = rng(2, 9);
        hints = [`10 × ${b} = ${10 * b}.`, `Subtract one ${b}: ${10 * b} − ${b}.`, `9 × ${b} = ${9 * b}.`];
      } else if (trick === 'x11') {
        a = 11; b = rng(2, 9);
        hints = [`10 × ${b} = ${10 * b}.`, `Add one more ${b}.`, `11 × ${b} = ${11 * b}.`];
      } else {
        a = pick([2, 3, 5, 7, 10, 12]); b = rng(2, 9);
        hints = [`Think groups of ${a}.`, `Skip count by ${a} ${b} times.`, `${a} × ${b} = ${a * b}.`];
      }
      const answer = a * b;
      const prompt = opts.wordProblem
        ? `${b} packs with ${a} items each. How many items?`
        : `${a} × ${b} = ?`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'array', data: { rows: Math.min(a, 12), cols: b } },
        options: numOptions(answer, 2, 120, 4, opts),
        answer,
        hints
      };
    },

    division_facts(opts = {}) {
      const divisor = rng(2, 9);
      const quotient = rng(2, 9);
      const dividend = divisor * quotient;
      const prompt = opts.wordProblem
        ? `Share ${dividend} equally into ${divisor} groups. How many in each?`
        : `${dividend} ÷ ${divisor} = ?`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'none', data: {} },
        options: numOptions(quotient, 1, 12, 4, opts),
        answer: quotient,
        hints: [
          `Think: ${divisor} × ? = ${dividend}.`,
          `Skip count by ${divisor}.`,
          `${dividend} ÷ ${divisor} = ${quotient}.`
        ]
      };
    },

    add_sub_100(opts = {}) {
      const isAdd = Math.random() < 0.5;
      let a, b, answer;
      if (isAdd) {
        a = rng(23, 68);
        b = rng(14, 39);
        answer = a + b;
      } else {
        a = rng(42, 95);
        b = rng(14, 38);
        answer = a - b;
      }
      const prompt = opts.wordProblem
        ? (isAdd
            ? `A shop has ${a} pencils and gets ${b} more. How many now?`
            : `There are ${a} seats and ${b} are taken. How many empty?`)
        : `${a} ${isAdd ? '+' : '−'} ${b} = ?`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'none', data: {} },
        options: numOptions(answer, Math.max(1, answer - 15), answer + 15, 4, opts),
        answer,
        hints: isAdd
          ? [`Split tens and ones: ${Math.floor(a / 10) * 10}+${Math.floor(b / 10) * 10}, ${a % 10}+${b % 10}.`, `Add the parts.`, `${a} + ${b} = ${answer}.`]
          : [`Count up from ${b} to ${a}.`, `Or split tens & ones.`, `${a} − ${b} = ${answer}.`]
      };
    },

    frac_equiv(opts = {}) {
      const denom = pick([4, 5, 6, 8, 10]);
      const mode = pick(['compare', 'add']);
      if (mode === 'compare') {
        let a = rng(1, denom - 1), b = rng(1, denom - 1);
        while (a === b) b = rng(1, denom - 1);
        const answer = Math.max(a, b);
        const nums = new Set([a, b]);
        let g = 0;
        while (nums.size < 3 && g++ < 50) nums.add(rng(1, denom - 1));
        const options = shuffle([...nums]).map((n) => ({ label: `${n}/${denom}`, value: n }));
        return {
          prompt: opts.wordProblem
            ? `Which share is bigger: ${a}/${denom} or ${b}/${denom}?`
            : `Which fraction is larger: ${a}/${denom} or ${b}/${denom}?`,
          voice: `Which is larger: ${a} over ${denom} or ${b} over ${denom}?`,
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'frac_compare', data: { a, b, denom } },
          options,
          answer,
          hints: [
            'Same denominator — compare the top numbers.',
            `Compare ${a} and ${b}.`,
            `${answer}/${denom} is larger.`
          ]
        };
      }
      const a = rng(1, denom - 2);
      const b = rng(1, denom - a);
      const sum = a + b;
      const prompt = `${a}/${denom} + ${b}/${denom} = ?`;
      const options = shuffle([
        { label: `${sum}/${denom}`, value: `${sum}/${denom}` },
        { label: `${sum}/${denom * 2}`, value: `${sum}/${denom * 2}` },
        { label: `${Math.max(1, sum - 1)}/${denom}`, value: `${Math.max(1, sum - 1)}/${denom}` }
      ]);
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'frac_compare', data: { a, b, denom } },
        options,
        answer: `${sum}/${denom}`,
        hints: [
          `Keep the denominator ${denom}.`,
          `Add the top numbers: ${a} + ${b} = ${sum}.`,
          `Answer: ${sum}/${denom}.`
        ]
      };
    },

    frac_amount(opts = {}) {
      const denom = pick([2, 3, 4, 5]);
      const numer = rng(1, denom - 1);
      const unit = rng(2, 8);
      const total = denom * unit;
      const answer = numer * unit;
      const prompt = opts.wordProblem
        ? `There are ${total} sweets. You eat ${numer}/${denom} of them. How many sweets?`
        : `What is ${numer}/${denom} of ${total}?`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'groups', data: { groups: denom, per: unit } },
        options: numOptions(answer, 1, total, 3, opts),
        answer,
        hints: [
          `Divide by the bottom: ${total} ÷ ${denom} = ${unit}.`,
          `Multiply by the top: ${unit} × ${numer} = ${answer}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    decimals_money(opts = {}) {
      const aT = rng(11, 49); // tenths
      const bT = rng(11, 49);
      const isAdd = Math.random() < 0.6;
      const sumT = isAdd ? aT + bT : Math.max(aT, bT) - Math.min(aT, bT);
      const a = (aT / 10).toFixed(1);
      const b = (bT / 10).toFixed(1);
      const answer = (sumT / 10).toFixed(1);
      const fmt = (v) => v.toFixed(1);
      const optsArr = shuffle([
        { label: answer, value: answer },
        { label: fmt((sumT + 10) / 10), value: fmt((sumT + 10) / 10) },
        { label: fmt(Math.max(0, sumT - 10) / 10), value: fmt(Math.max(0, sumT - 10) / 10) }
      ]);
      const prompt = isAdd
        ? (opts.wordProblem ? `£${a} + £${b} = ?` : `${a} + ${b} = ?`)
        : (opts.wordProblem ? `£${Math.max(aT, bT) / 10} − £${Math.min(aT, bT) / 10} = ?` : `${Math.max(aT, bT) / 10} − ${Math.min(aT, bT) / 10} = ?`);
      return {
        prompt,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: optsArr,
        answer,
        hints: [
          'Line up the decimal points.',
          'Add/subtract tenths like whole numbers.',
          `Answer: ${answer}.`
        ]
      };
    },

    percentages(opts = {}) {
      const pct = pick([10, 20, 25, 50]);
      const base = pct === 25 ? pick([40, 80, 120, 200]) : pick([30, 40, 60, 80, 100, 200]);
      const answer = Math.round((base * pct) / 100);
      const prompt = `${pct}% of ${base} = ?`;
      const hints = [];
      if (pct === 10) hints.push(`10% is divide by 10: ${base} ÷ 10 = ${answer}.`);
      else if (pct === 50) hints.push(`50% is half: ${base} ÷ 2 = ${answer}.`);
      else if (pct === 25) hints.push(`25% is half of half: ${base} ÷ 2 ÷ 2 = ${answer}.`);
      else hints.push(`20% is 10% twice: (${base} ÷ 10) × 2 = ${answer}.`);
      return {
        prompt,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, 1, base, 4, opts),
        answer,
        hints
      };
    },

    area_perim(opts = {}) {
      const w = rng(2, 9), h = rng(2, 9);
      const askArea = Math.random() < 0.5;
      const answer = askArea ? w * h : 2 * (w + h);
      const prompt = askArea
        ? `A rectangle is ${w} cm by ${h} cm. What is its area?`
        : `A rectangle is ${w} cm by ${h} cm. What is its perimeter?`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'grid_area', data: { w, h } },
        options: numOptions(answer, 2, Math.max(w * h, 2 * (w + h)) + 6, 4, opts),
        answer,
        hints: askArea
          ? [`Area = width × height.`, `${w} × ${h} = ${answer}.`, `Answer: ${answer} cm².`]
          : [`Perimeter = add all 4 sides.`, `${w} + ${h} + ${w} + ${h} = ${answer}.`, `Answer: ${answer} cm.`]
      };
    },

    round_100(opts = {}) {
      const nearest100 = Math.random() < 0.4;
      const n = nearest100 ? rng(115, 485) : rng(13, 97);
      const answer = nearest100 ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10;
      const prompt = nearest100
        ? `Round ${n} to the nearest 100.`
        : `Round ${n} to the nearest 10.`;
      return {
        prompt,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options: numOptions(answer, Math.max(0, answer - 20), answer + 20, 4, opts),
        answer,
        hints: [
          nearest100 ? 'Look at the tens digit.' : 'Look at the ones digit.',
          '5 or more rounds up; 4 or less rounds down.',
          `Answer: ${answer}.`
        ]
      };
    },

    angles_sym(opts = {}) {
      if (Math.random() < 0.55) {
        const type = pick(['acute', 'right', 'obtuse']);
        const deg = type === 'right' ? 90 : type === 'acute' ? rng(30, 75) : rng(105, 150);
        return {
          prompt: opts.fast ? `Is ${deg}° acute, right, or obtuse?` : 'What type of angle is this?',
          voice: opts.fast ? `Is ${deg} degrees acute, right, or obtuse?` : 'What type of angle is this?',
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'angle', data: { deg, type } },
          options: [
            { label: 'Acute', value: 'acute' },
            { label: 'Right', value: 'right' },
            { label: 'Obtuse', value: 'obtuse' }
          ],
          answer: type,
          hints: [
            'Acute < 90°, Right = 90°, Obtuse > 90°.',
            `${deg}° is ${type}.`,
            `Answer: ${type}.`
          ]
        };
      }
      const shape = pick(['square', 'rectangle', 'triangle', 'circle']);
      const map = { square: 4, rectangle: 2, triangle: 1, circle: 0 };
      const answer = map[shape];
      const prompt = `How many lines of symmetry does a ${shape} have?`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'symmetry', data: { shape } },
        options: numOptions(answer, 0, 4, 3, opts),
        answer,
        hints: [
          'Fold the shape so both halves match.',
          `A ${shape} matches ${answer} fold${answer === 1 ? '' : 's'}.`,
          `Answer: ${answer}.`
        ]
      };
    },

    data_chart(opts = {}) {
      const names = ['Cats', 'Dogs', 'Birds'];
      const vals = [rng(2, 9), rng(2, 9), rng(2, 9)];
      const maxIdx = vals.indexOf(Math.max(...vals));
      const total = vals.reduce((a, b) => a + b, 0);
      const mode = pick(['total', 'most', 'diff']);
      let prompt, answer, options, hints;
      if (mode === 'total') {
        prompt = 'How many animals in total?';
        answer = total;
        options = numOptions(total, 4, 25, 4, opts);
        hints = [`Add the three bars: ${vals.join(' + ')}.`, `Total is ${total}.`, `Answer: ${total}.`];
      } else if (mode === 'most') {
        prompt = 'Which animal is the most popular?';
        answer = names[maxIdx];
        options = names.map((n) => ({ label: n, value: n }));
        hints = ['Look for the tallest bar.', `${names[maxIdx]} has ${vals[maxIdx]}.`, `Answer: ${names[maxIdx]}.`];
      } else {
        const i = rng(0, 2), j = (i + 1) % 3;
        prompt = `How many more ${names[vals[i] >= vals[j] ? i : j]} than ${names[vals[i] >= vals[j] ? j : i]}?`;
        answer = Math.abs(vals[i] - vals[j]);
        options = numOptions(answer, 0, 9, 3, opts);
        hints = [`Compare ${vals[i]} and ${vals[j]}.`, `Subtract the smaller from the bigger.`, `Answer: ${answer}.`];
      }
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'bar_chart', data: { names, vals } },
        options,
        answer,
        hints
      };
    },

    negatives(opts = {}) {
      const mode = pick(['compare', 'lift']);
      if (mode === 'compare') {
        let a = rng(-9, -1), b = rng(-9, -1);
        while (a === b) b = rng(-9, -1);
        const answer = Math.min(a, b);
        return {
          prompt: `Which is colder: ${a}°C or ${b}°C?`,
          voice: `Which is colder: ${a} or ${b} degrees?`,
          visual: opts.fast ? { type: 'none', data: {} } : { type: 'neg_line', data: { mark: answer } },
          options: shuffle([a, b]).map((n) => ({ label: `${n}°C`, value: n })),
          answer,
          hints: ['On a number line, further left is colder.', `${answer} is further below zero.`, `Answer: ${answer}°C.`]
        };
      }
      const start = rng(-5, 3);
      const delta = rng(2, 6);
      const up = Math.random() < 0.5;
      const answer = up ? start + delta : start - delta;
      return {
        prompt: opts.fast
          ? `${start} ${up ? '+ ' : '− '}${delta} = ?`
          : `The lift is on floor ${start}. It goes ${up ? 'up' : 'down'} ${delta} floors. Which floor?`,
        voice: `Start at ${start}, go ${up ? 'up' : 'down'} ${delta}`,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'neg_line', data: { mark: answer } },
        options: numOptions(answer, -10, 10, 4, opts),
        answer,
        hints: [`Start at ${start}.`, up ? `Count up ${delta}.` : `Count down ${delta}.`, `Answer: ${answer}.`]
      };
    },

    factors_multiples(opts = {}) {
      const mode = pick(['factor', 'multiple', 'prime']);
      if (mode === 'factor') {
        const n = pick([12, 16, 18, 20, 24]);
        const factors = [];
        for (let i = 2; i < n; i++) if (n % i === 0) factors.push(i);
        const answer = pick(factors);
        const wrongs = shuffle([2, 3, 4, 5, 6, 7, 8, 9].filter((x) => n % x !== 0)).slice(0, 2);
        const options = shuffle([answer, ...wrongs]).map((x) => ({ label: String(x), value: x }));
        return {
          prompt: `Which number is a factor of ${n}?`,
          voice: `Which number is a factor of ${n}?`,
          visual: { type: 'none', data: {} },
          options,
          answer,
          hints: [`Factor means divides evenly into ${n}.`, `${answer} × ${n / answer} = ${n}.`, `Answer: ${answer}.`]
        };
      }
      if (mode === 'multiple') {
        const m = pick([3, 4, 6, 7, 8, 9]);
        const k = rng(2, 7);
        const base = m * k;
        const answer = base + m;
        return {
          prompt: `What is the next multiple of ${m} after ${base}?`,
          voice: `Next multiple of ${m} after ${base}`,
          visual: { type: 'none', data: {} },
          options: numOptions(answer, base + 1, base + 12, 4, opts),
          answer,
          hints: [`Add ${m} to ${base}.`, `${base} + ${m} = ${answer}.`, `Answer: ${answer}.`]
        };
      }
      const primes = [2, 3, 5, 7, 11, 13];
      const answer = pick(primes);
      const composites = [4, 6, 8, 9, 10, 12, 14, 15, 16];
      const wrongs = shuffle(composites).slice(0, 2);
      const options = shuffle([answer, ...wrongs]).map((x) => ({ label: String(x), value: x }));
      return {
        prompt: 'Which number is prime?',
        voice: 'Which number is prime?',
        visual: { type: 'none', data: {} },
        options,
        answer,
        hints: ['Prime has exactly 2 factors: 1 and itself.', `${answer} has only 1 and ${answer} as factors.`, `Answer: ${answer}.`]
      };
    },

    time_duration(opts = {}) {
      const startH = rng(1, 5);
      const startM = pick([0, 15, 30]);
      const dur = pick([15, 20, 30, 45]);
      let totalM = startM + dur;
      let endH = startH + Math.floor(totalM / 60);
      const endM = totalM % 60;
      const fmt = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
      const startStr = fmt(startH, startM);
      const answer = fmt(endH, endM);
      const w1 = fmt(endH, (endM + 15) % 60);
      const w2 = fmt((endH % 12) + 1, endM);
      const options = shuffle([answer, w1, w2]).map((v) => ({ label: v, value: v }));
      const prompt = `A show starts at ${startStr} and lasts ${dur} minutes. What time does it finish?`;
      return {
        prompt,
        voice: prompt,
        visual: { type: 'none', data: {} },
        options,
        answer,
        hints: [
          `Start at ${startStr}.`,
          `Add ${dur} minutes: ${startM} + ${dur} = ${startM + dur}.`,
          `Finish time is ${answer}.`
        ]
      };
    },

    measure_conv(opts = {}) {
      const kinds = [
        { from: 'cm', to: 'mm', mult: 10 },
        { from: 'm', to: 'cm', mult: 100 },
        { from: 'kg', to: 'g', mult: 1000 },
        { from: 'L', to: 'ml', mult: 1000 }
      ];
      const k = pick(kinds);
      const n = k.mult === 1000 ? rng(1, 5) : rng(2, 9);
      const answer = n * k.mult;
      const prompt = `${n} ${k.from} = ? ${k.to}`;
      return {
        prompt,
        voice: prompt,
        visual: opts.fast ? { type: 'none', data: {} } : { type: 'measure_conv', data: { from: k.from, to: k.to, n } },
        options: numOptions(answer, Math.max(1, answer - k.mult), answer + k.mult, 4, opts),
        answer,
        hints: [
          `1 ${k.from} = ${k.mult} ${k.to}.`,
          `Multiply ${n} × ${k.mult}.`,
          `${n} ${k.from} = ${answer} ${k.to}.`
        ]
      };
    }
  });

  // ---------- 4. New trick library entries ----------
  TRICKS.push(
    {
      id: 'x4_x8',
      title: '×4 and ×8: double-double',
      band: '8-10',
      subtitle: '4 × 6 = 24 · 8 × 6 = 48',
      steps: [
        { text: 'Double 6: 6 + 6 = 12.', visual: { type: 'compare', data: { left: 6, right: 6 } } },
        { text: 'Double again for ×4: 12 + 12 = 24.', visual: { type: 'array', data: { rows: 4, cols: 6 } } },
        { text: 'Double once more for ×8: 24 + 24 = 48.', visual: { type: 'array', data: { rows: 8, cols: 6 } } }
      ],
      practiceSkill: 'times_tables'
    },
    {
      id: 'x6_trick',
      title: '×6 is ×3 then double',
      band: '8-10',
      subtitle: '6 × 7 = (3 × 7) × 2 = 42',
      steps: [
        { text: 'Find 3 × 7 = 21.', visual: { type: 'array', data: { rows: 3, cols: 7 } } },
        { text: 'Double 21: 21 + 21 = 42.', visual: { type: 'array', data: { rows: 6, cols: 7 } } },
        { text: 'So 6 × 7 = 42.', visual: { type: 'tenframe', data: { filled: 10, total: 10 } } }
      ],
      practiceSkill: 'times_tables'
    },
    {
      id: 'x11_trick',
      title: '×11 is ×10 plus one more',
      band: '8-10',
      subtitle: '11 × 8 = 80 + 8 = 88',
      steps: [
        { text: 'Find 10 × 8 = 80.', visual: { type: 'array', data: { rows: 10, cols: 8 } } },
        { text: 'Add one more 8.', visual: { type: 'array', data: { rows: 11, cols: 8 } } },
        { text: '80 + 8 = 88. So 11 × 8 = 88.', visual: { type: 'array', data: { rows: 11, cols: 8 } } }
      ],
      practiceSkill: 'times_tables'
    },
    {
      id: 'sub_round',
      title: 'Subtract by rounding',
      band: '8-10',
      subtitle: '63 − 29 → 63 − 30 + 1 = 34',
      steps: [
        { text: 'Round 29 up to 30 (add 1).', visual: { type: 'numberline', data: { min: 20, max: 70, start: 63, steps: -30 } } },
        { text: '63 − 30 = 33 (easy!).', visual: { type: 'numberline', data: { min: 20, max: 70, start: 63, steps: -30 } } },
        { text: 'Add back the 1: 33 + 1 = 34.', visual: { type: 'numberline', data: { min: 20, max: 70, start: 63, steps: -29 } } }
      ],
      practiceSkill: 'add_sub_100'
    },
    {
      id: 'frac_amount_trick',
      title: 'Fraction of an amount',
      band: '8-10',
      subtitle: '3/4 of 20 → 20 ÷ 4 × 3 = 15',
      steps: [
        { text: 'Divide by the bottom number: 20 ÷ 4 = 5.', visual: { type: 'groups', data: { groups: 4, per: 5 } } },
        { text: 'Multiply by the top number: 5 × 3 = 15.', visual: { type: 'groups', data: { groups: 4, per: 5 } } },
        { text: 'So 3/4 of 20 = 15.', visual: { type: 'fraction', data: { numerator: 3, denominator: 4 } } }
      ],
      practiceSkill: 'frac_amount'
    },
    {
      id: 'percent_trick',
      title: 'Percentages from 10%',
      band: '8-10',
      subtitle: '10% ÷10 · 50% half · 25% half of half',
      steps: [
        { text: '10% means divide by 10. For 80: 80 ÷ 10 = 8.', visual: { type: 'groups', data: { groups: 10, per: 8 } } },
        { text: '20% is 10% twice: 8 × 2 = 16.', visual: { type: 'array', data: { rows: 4, cols: 4 } } },
        { text: '25% is half of half: 80 ÷ 2 ÷ 2 = 20.', visual: { type: 'array', data: { rows: 4, cols: 5 } } }
      ],
      practiceSkill: 'percentages'
    },
    {
      id: 'divisibility_trick',
      title: 'Quick divisibility checks',
      band: '8-10',
      subtitle: '2 even · 5 ends 0/5 · 3 sum digits · 9 sum digits',
      steps: [
        { text: 'Divisible by 2: ends in 0, 2, 4, 6, 8.', visual: { type: 'none', data: {} } },
        { text: 'Divisible by 5: ends in 0 or 5. By 10: ends in 0.', visual: { type: 'none', data: {} } },
        { text: 'Divisible by 3 or 9: add the digits. 126 → 1+2+6 = 9 ✓.', visual: { type: 'none', data: {} } }
      ],
      practiceSkill: 'factors_multiples'
    }
  );

  // ---------- 5. New visuals wrapper ----------
  const prevRenderVisual = renderVisual;

  renderVisual = function (visual) {
    if (!visual) return '';
    const { type, data } = visual;

    if (type === 'grid_area') {
      const cells = Array.from({ length: data.w * data.h }, () => '<span class="area-cell"></span>').join('');
      return `
        <div class="area-wrap">
          <div class="area-top">${data.w} cm</div>
          <div class="area-mid">
            <div class="area-side">${data.h} cm</div>
            <div class="area-grid" style="grid-template-columns:repeat(${data.w},1fr)">${cells}</div>
          </div>
        </div>`;
    }

    if (type === 'bar_chart') {
      const max = Math.max(...data.vals, 1);
      const bars = data.names.map((name, i) => {
        const h = Math.round((data.vals[i] / max) * 100);
        return `
          <div class="bar-col">
            <div class="bar-val">${data.vals[i]}</div>
            <div class="bar-track"><div class="bar-fill" style="height:${h}%"></div></div>
            <div class="bar-name">${name}</div>
          </div>`;
      }).join('');
      return `<div class="bar-chart">${bars}</div>`;
    }

    if (type === 'frac_compare') {
      const bar = (n, lbl) => {
        const parts = Array.from({ length: data.denom }, (_, i) =>
          `<div class="fc-part ${i < n ? 'shaded' : ''}"></div>`
        ).join('');
        return `<div class="fc-row"><div class="fc-label">${lbl || `${n}/${data.denom}`}</div><div class="fc-bar">${parts}</div></div>`;
      };
      return `<div class="frac-compare-wrap">${bar(data.a)}${bar(data.b, data.b ? `${data.b}/${data.denom}` : '')}</div>`;
    }

    if (type === 'neg_line') {
      const min = -10, max = 10;
      let marks = '';
      for (let v = min; v <= max; v += 2) {
        const x = ((v - min) / (max - min)) * 100;
        const isMark = v === data.mark;
        marks += `<div class="neg-mark ${isMark ? 'highlight' : ''}" style="left:${x}%"><span>${v}</span></div>`;
      }
      return `<div class="neg-line"><div class="neg-line-bar"></div>${marks}</div>`;
    }

    if (type === 'angle') {
      const rad = (data.deg * Math.PI) / 180;
      const len = 70;
      const x2 = 30 + len * Math.cos(rad);
      const y2 = 110 - len * Math.sin(rad);
      const arc = data.type === 'right'
        ? `<rect x="30" y="90" width="20" height="20" fill="none" stroke="var(--warn)" stroke-width="3"/>`
        : `<path d="M 50 110 A 20 20 0 0 0 ${30 + 20 * Math.cos(rad)} ${110 - 20 * Math.sin(rad)}" fill="none" stroke="var(--warn)" stroke-width="3"/>`;
      return `
        <div class="angle-wrap">
          <svg viewBox="0 0 130 130" class="angle-svg">
            <line x1="30" y1="110" x2="110" y2="110" stroke="var(--accent-d)" stroke-width="6" stroke-linecap="round"/>
            <line x1="30" y1="110" x2="${x2}" y2="${y2}" stroke="var(--accent-d)" stroke-width="6" stroke-linecap="round"/>
            ${arc}
            <text x="88" y="102" font-size="13" fill="var(--muted)">${data.deg}°</text>
          </svg>
        </div>`;
    }

    if (type === 'symmetry') {
      const svgs = {
        square: '<rect x="25" y="25" width="80" height="80" fill="var(--accent-xl)" stroke="var(--accent)" stroke-width="4"/>',
        rectangle: '<rect x="10" y="35" width="110" height="60" fill="var(--accent-xl)" stroke="var(--accent)" stroke-width="4"/>',
        triangle: '<polygon points="65,15 115,110 15,110" fill="var(--accent-xl)" stroke="var(--accent)" stroke-width="4"/>',
        circle: '<circle cx="65" cy="65" r="48" fill="var(--accent-xl)" stroke="var(--accent)" stroke-width="4"/>'
      };
      const line = data.shape === 'square' || data.shape === 'rectangle' || data.shape === 'triangle' || data.shape === 'circle'
        ? '<line x1="65" y1="10" x2="65" y2="120" stroke="var(--warn)" stroke-width="3" stroke-dasharray="6 4"/>'
        : '';
      return `<div class="sym-wrap"><svg viewBox="0 0 130 130" class="sym-svg">${svgs[data.shape] || ''}${line}</svg></div>`;
    }

    if (type === 'measure_conv') {
      return `
        <div class="measure-wrap">
          <div class="measure-card">
            <span class="measure-val">${data.n} ${data.from}</span>
            <span class="measure-arrow">→</span>
            <span class="measure-q">? ${data.to}</span>
          </div>
        </div>`;
    }

    return prevRenderVisual(visual);
  };

  // ---------- 6. Re-render ----------
  if (typeof render === 'function') render();
})();

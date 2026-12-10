/*
  © 2026 مصطفي هاني شردي (Mustafa Hany Sherdy) — كل الحقوق محفوظة.
  هذا الملف مِلك صاحبه، ومحمي بملف LICENSE في جذر المستودع.
*/
/* أساس — question generators. Every answer is derived from the content data, never typed twice. */
(function () {
  const C = window.CONTENT;

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, r) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const pick = (arr, r) => arr[Math.floor(r() * arr.length)];
  function sample(arr, n, r) { return shuffle(arr, r).slice(0, n); }

  const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function arNum(n) {
    return String(n).split('').map(d => AR_DIGITS[+d] !== undefined ? AR_DIGITS[+d] : d).join('');
  }
  const first = (w) => w.trim().charAt(0);
  function startsWithLetter(word, letter) {
    const f = first(word);
    if (letter === 'ا') return f === 'ا' || f === 'أ' || f === 'إ' || f === 'آ';
    return f === letter;
  }
  function letterOfWord(word) {
    const f = first(word);
    return (f === 'أ' || f === 'إ' || f === 'آ') ? 'ا' : f;
  }

  /* ---------- helpers that build option sets with a known answer ---------- */
  function opts(correct, distractors, r, render) {
    const list = shuffle([{ v: correct, ok: true }].concat(distractors.map(v => ({ v, ok: false }))), r);
    const answer = list.findIndex(o => o.ok);
    return { options: list.map(o => ({ html: render(o.v), speak: typeof o.v === 'string' ? o.v : '' })), answer };
  }
  const lettersOf = (pool) => pool.map(l => l.c);
  const allWords = (pool) => pool.reduce((acc, l) => acc.concat(l.words.map(w => ({ w: w.w, e: w.e, letter: l.c }))), []);

  /* ---------- Arabic ---------- */
  function qLetterName(pool, r) {
    const L = pick(pool, r);
    const others = sample(pool.filter(x => x.c !== L.c), 3, r);
    const { options, answer } = opts(L, others, r, x => '<span class="opt-ar-name">' + x.name + '</span>');
    return {
      text: 'الحرف ده اسمه إيه؟',
      visual: { type: 'letter', value: L.c },
      options, answer, speak: L.name
    };
  }
  function qWordFirstLetter(pool, r) {
    const all = allWords(pool);
    const w = pick(all, r);
    const others = sample(pool.filter(x => x.c !== w.letter), 3, r);
    const { options, answer } = opts(w.letter, others.map(x => x.c), r, v => '<span class="opt-letter">' + v + '</span>');
    return {
      text: 'بأي حرف تبدأ كلمة «' + w.w + '»؟',
      visual: { type: 'emoji-word', emoji: w.e, word: w.w },
      options, answer, speak: w.w
    };
  }
  function qPickWord(pool, r) {
    const L = pick(pool, r);
    const correct = pick(L.words, r).w;
    const others = sample(allWords(pool).filter(w => w.letter !== L.c), 3, r).map(w => w.w);
    const { options, answer } = opts(correct, others, r, v => '<span class="opt-word">' + v + '</span>');
    return {
      text: 'اختار الكلمة اللي تبدأ بحرف «' + L.c + '»',
      visual: { type: 'letter', value: L.c },
      options, answer, speak: 'اختار الكلمة اللي تبدأ بحرف ' + L.name
    };
  }
  function qFindLetter(pool, r) {
    const L = pick(pool, r);
    const others = sample(pool.filter(x => x.c !== L.c), 3, r);
    const { options, answer } = opts(L.c, others.map(x => x.c), r, v => '<span class="opt-letter">' + v + '</span>');
    return {
      text: 'فين حرف «' + L.name + '»؟',
      visual: null,
      options, answer, speak: 'فين حرف ' + L.name
    };
  }
  function genArLetters(pool, r, n) {
    const makers = [qLetterName, qWordFirstLetter, qPickWord, qFindLetter, qLetterName, qWordFirstLetter];
    const out = [];
    for (let i = 0; i < n; i++) out.push(makers[i % makers.length](pool, r));
    return out;
  }

  function forms(L) {
    if (!L.joins) return { isolated: L.c, final: 'ـ' + L.c };
    return { isolated: L.c, initial: L.c + 'ـ', medial: 'ـ' + L.c + 'ـ', final: 'ـ' + L.c };
  }
  const POS_NAME = { initial: 'أول الكلمة', medial: 'وسط الكلمة', final: 'آخر الكلمة', isolated: 'لوحده' };

  function qShapePosition(pool, r) {
    const L = pick(pool.filter(x => x.joins), r);
    const f = forms(L);
    const pos = pick(['initial', 'medial', 'final'], r);
    const distract = ['initial', 'medial', 'final'].filter(p => p !== pos);
    const { options, answer } = opts(pos, distract, r, v => '<span class="opt-pos">' + POS_NAME[v] + '</span>');
    return {
      text: 'ده شكل حرف «' + L.c + '». الشكل ده بيبقى فين؟',
      visual: { type: 'letter', value: f[pos], small: true },
      options, answer, speak: 'شكل حرف ' + L.name
    };
  }
  function qIsolatedForm(pool, r) {
    const L = pick(pool, r);
    const f = forms(L);
    const keys = Object.keys(f);
    const distract = keys.filter(k => k !== 'isolated').map(k => f[k]);
    if (!distract.length) return qShapePosition(pool, r);
    const { options, answer } = opts(f.isolated, distract, r, v => '<span class="opt-letter">' + v + '</span>');
    return {
      text: 'اختار شكل حرف «' + L.c + '» لما يكون لوحده',
      visual: null,
      options, answer, speak: 'شكل حرف ' + L.name + ' لوحده'
    };
  }
  function qInWord(pool, r) {
    const cands = [];
    pool.forEach(L => L.words.forEach(w => {
      if (w.w.split('').filter(ch => ch === L.c).length === 1) cands.push({ L, w });
    }));
    const { L, w } = pick(cands, r);
    const idx = w.w.indexOf(L.c);
    const pos = idx === 0 ? 'initial' : (idx === w.w.length - 1 ? 'final' : 'medial');
    const avail = L.joins ? ['initial', 'medial', 'final'] : ['initial', 'final'];
    const distract = avail.filter(p => p !== pos);
    const { options, answer } = opts(pos, distract, r, v => '<span class="opt-pos">' + POS_NAME[v] + '</span>');
    return {
      text: 'حرف «' + L.c + '» في كلمة «' + w.w + '» فين؟',
      visual: { type: 'emoji-word', emoji: w.e, word: w.w },
      options, answer, speak: w.w
    };
  }
  function genArShapes(pool, r, n) {
    const makers = [qShapePosition, qInWord, qIsolatedForm, qShapePosition, qInWord, qIsolatedForm];
    return makers.slice(0, n).map(m => m(pool, r));
  }

  function qHarakaName(r) {
    const H = pick(C.HARAKAT, r);
    const others = sample(C.HARAKAT.filter(h => h.mark !== H.mark), 3, r);
    const { options, answer } = opts(H.name, others.map(h => h.name), r, v => '<span class="opt-ar-name">' + v + '</span>');
    return {
      text: 'الحركة اللي على الحرف دي اسمها إيه؟',
      visual: { type: 'letter', value: H.sample.d },
      options, answer, speak: 'إيه الحركة دي'
    };
  }
  function qHarakaFind(r) {
    const H = pick(C.HARAKAT, r);
    const others = sample(C.HARAKAT.filter(h => h.mark !== H.mark), 3, r);
    const render = (h) => '<span class="opt-letter">' + h.sample.l + h.mark + '</span>';
    const list = shuffle([{ v: H, ok: true }].concat(others.map(h => ({ v: h, ok: false }))), r);
    return {
      text: 'اختار الحرف اللي عليه «' + H.label + '»',
      visual: null,
      options: list.map(o => ({ html: render(o.v), speak: o.v.sample.d })),
      answer: list.findIndex(o => o.ok),
      speak: 'اختار الحرف اللي عليه ' + H.label
    };
  }
  function qHarakaWord(r) {
    const H = pick(C.HARAKAT, r);
    const others = sample(C.HARAKAT.filter(h => h.mark !== H.mark), 3, r);
    const { options, answer } = opts(H.word, others.map(h => h.word), r, v => '<span class="opt-word">' + v + '</span>');
    return {
      text: 'اختار الكلمة اللي فيها الحرف «' + H.sample.d + '»',
      visual: { type: 'letter', value: H.sample.d, small: true },
      options, answer, speak: 'اختار الكلمة اللي فيها ' + H.sample.d
    };
  }
  function genArHarakat(pool, r, n) {
    const makers = [qHarakaName, qHarakaFind, qHarakaWord, qHarakaName, qHarakaFind, qHarakaWord];
    return makers.slice(0, n).map(m => m(r));
  }

  function qBuild(r) {
    const item = pick(C.BUILD, r);
    const others = sample(C.BUILD.filter(b => b.word !== item.word), 3, r).map(b => b.word);
    const { options, answer } = opts(item.word, others, r, v => '<span class="opt-word">' + v + '</span>');
    return {
      text: 'كمّل الكلمة: ' + item.letters.join(' + '),
      visual: { type: 'build', letters: item.letters, emoji: item.e },
      options, answer, speak: item.word
    };
  }
  function qReadWord(r) {
    const item = pick(C.READ, r);
    const others = sample(C.READ.filter(b => b.word !== item.word), 3, r).map(b => b.word);
    const { options, answer } = opts(item.word, others, r, v => '<span class="opt-word">' + v + '</span>');
    return {
      text: 'الكلمة دي إيه؟',
      visual: { type: 'word-emoji', word: item.word, emoji: item.e },
      options, answer, speak: item.word
    };
  }
  function qWordLength(r) {
    const item = pick(C.READ, r);
    const n = item.word.length;
    const others = [n + 1, n - 1, n + 2].filter(x => x > 0 && x !== n);
    const { options, answer } = opts(n, others.slice(0, 3), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: 'كلمة «' + item.word + '» فيها كام حرف؟',
      visual: { type: 'word-emoji', word: item.word, emoji: item.e },
      options, answer, speak: item.word
    };
  }
  function genArWords(pool, r, n) {
    const makers = [qBuild, qReadWord, qWordLength, qBuild, qReadWord, qWordLength];
    return makers.slice(0, n).map(m => m(r));
  }

  /* ---------- Math ---------- */
  const MATH_EMOJI = ['🍎', '⭐', '🐟', '🎈', '🍌', '🚗', '🌸', '⚽'];
  function groupHtml(n, emoji) {
    let s = '<span class="opt-group">';
    for (let i = 0; i < n; i++) s += '<span>' + emoji + '</span>';
    return s + '</span>';
  }
  function qCount(from, to, r) {
    const n = from + Math.floor(r() * (to - from + 1));
    const emoji = pick(MATH_EMOJI, r);
    const near = [n + 1, n - 1, n + 2, n - 2].filter(x => x >= 0 && x !== n);
    const { options, answer } = opts(n, sample(near, 3, r), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: 'كام واحد في الصورة؟',
      visual: { type: 'group', n, emoji },
      options, answer, speak: 'كام واحد في الصورة'
    };
  }
  function qNumName(from, to, r) {
    const n = from + Math.floor(r() * (to - from + 1));
    const near = [n + 1, n - 1, n + 2].filter(x => x >= 0 && x <= 20 && x !== n);
    const { options, answer } = opts(n, sample(near, 3, r), r, v => '<span class="opt-ar-name">' + C.NUM_NAMES[v] + '</span>');
    return {
      text: 'الرقم ده اسمه إيه؟',
      visual: { type: 'num', value: n },
      options, answer, speak: C.NUM_NAMES[n]
    };
  }
  function qNextNumber(from, to, r) {
    const n = Math.max(0, Math.min(to - 1, from + Math.floor(r() * (to - from))));
    const near = [n + 2, n + 3, n - 1].filter(x => x >= 0 && x !== n + 1 && x <= 20);
    const { options, answer } = opts(n + 1, sample(near, 3, r), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: 'اللي بعد ' + arNum(n) + ' هو؟',
      visual: { type: 'num', value: n },
      options, answer, speak: 'اللي بعد ' + C.NUM_NAMES[n]
    };
  }
  function qBeforeNumber(from, to, r) {
    const n = Math.max(1, Math.min(to, from + Math.floor(r() * (to - from + 1))));
    const near = [n + 1, n + 2, n - 2].filter(x => x >= 0 && x !== n - 1);
    const { options, answer } = opts(n - 1, sample(near, 3, r), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: 'اللي قبل ' + arNum(n) + ' هو؟',
      visual: { type: 'num', value: n },
      options, answer, speak: 'اللي قبل ' + C.NUM_NAMES[n]
    };
  }
  function genMathCount(cfg, r, n) {
    const from = cfg.from || 1, to = cfg.to || 10;
    const makers = [
      () => qCount(from, to, r),
      () => qNumName(from, to, r),
      () => qNextNumber(from, to, r),
      () => qBeforeNumber(from, to, r),
      () => qCount(from, to, r),
      () => qNumName(from, to, r)
    ];
    return makers.slice(0, n).map(m => m());
  }

  function qShapeName(r) {
    const S = pick(C.SHAPES, r);
    const others = sample(C.SHAPES.filter(s => s.id !== S.id), 3, r);
    const { options, answer } = opts(S.id, others.map(s => s.id), r, v => '<span class="opt-shape" data-shape="' + v + '"></span>');
    return {
      text: 'الشكل ده اسمه إيه؟',
      visual: { type: 'shape', value: S.id },
      options, answer, speak: S.name
    };
  }
  function qFindShape(r) {
    const S = pick(C.SHAPES, r);
    const others = sample(C.SHAPES.filter(s => s.id !== S.id), 3, r);
    const { options, answer } = opts(S.id, others.map(s => s.id), r, v => '<span class="opt-shape" data-shape="' + v + '"></span>');
    return {
      text: 'اختار «' + S.name + '»',
      visual: null,
      options, answer, speak: 'اختار ' + S.name
    };
  }
  function qSides(r) {
    const cands = C.SHAPES.filter(s => s.id === 'triangle' || s.id === 'square' || s.id === 'rectangle');
    const S = pick(cands, r);
    const n = S.sides;
    const near = [n + 1, n - 1, n + 2].filter(x => x > 0 && x !== n);
    const { options, answer } = opts(n, sample(near, 3, r), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: '«' + S.name + '» له كام ضلع؟',
      visual: { type: 'shape', value: S.id },
      options, answer, speak: S.name + ' له كام ضلع'
    };
  }
  function genMathShapes(cfg, r, n) {
    const makers = [qShapeName, qFindShape, qSides, qShapeName, qFindShape, qSides];
    return makers.slice(0, n).map(m => m(r));
  }

  function qMoreGroup(r) {
    const a = 2 + Math.floor(r() * 7), b = 2 + Math.floor(r() * 7);
    if (a === b) return qMoreGroup(r);
    const emoji = pick(MATH_EMOJI, r);
    const big = Math.max(a, b), small = Math.min(a, b);
    const list = shuffle([{ v: big, ok: true }, { v: small, ok: false }], r);
    return {
      text: 'فين الأكثر؟',
      visual: null,
      options: list.map(o => ({ html: groupHtml(o.v, emoji), speak: '' })),
      answer: list.findIndex(o => o.ok),
      speak: 'فين الأكثر'
    };
  }
  function qCompareNum(r, mode) {
    let a = 1 + Math.floor(r() * 20), b = 1 + Math.floor(r() * 20);
    if (a === b) b = a === 20 ? a - 1 : a + 1;
    const wantBig = mode === 'big';
    const target = wantBig ? Math.max(a, b) : Math.min(a, b);
    const list = shuffle([{ v: a, ok: a === target }, { v: b, ok: b === target }], r);
    return {
      text: wantBig ? 'أنهي رقم أكبر؟' : 'أنهي رقم أصغر؟',
      visual: null,
      options: list.map(o => ({ html: '<span class="opt-num">' + arNum(o.v) + '</span>', speak: arNum(o.v) })),
      answer: list.findIndex(o => o.ok),
      speak: wantBig ? 'أنهي رقم أكبر' : 'أنهي رقم أصغر'
    };
  }
  function genMathCompare(cfg, r, n) {
    const to = cfg.to || 20;
    const makers = [
      () => qMoreGroup(r),
      () => qCompareNum(r, 'big'),
      () => qCompareNum(r, 'small'),
      () => qMoreGroup(r),
      () => qCompareNum(r, 'big'),
      () => qCompareNum(r, 'small')
    ];
    return makers.slice(0, n).map(m => m());
  }

  function qAdd(max, r) {
    const a = 1 + Math.floor(r() * (max - 2));
    const b = 1 + Math.floor(r() * (max - a - 1 + 1));
    const sum = a + b;
    const near = [sum + 1, sum - 1, sum + 2].filter(x => x >= 0 && x !== sum);
    const { options, answer } = opts(sum, sample(near, 3, r), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: 'كام الناتج؟',
      visual: { type: 'equation', text: arNum(a) + ' + ' + arNum(b) + ' = ؟' },
      options, answer, speak: arNum(a) + ' زائد ' + arNum(b)
    };
  }
  function qAddStory(max, r) {
    const a = 1 + Math.floor(r() * 5), b = 1 + Math.floor(r() * Math.min(5, max - a));
    const sum = a + b;
    const near = [sum + 1, sum - 1, sum + 2].filter(x => x >= 0 && x !== sum);
    const { options, answer } = opts(sum, sample(near, 3, r), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: 'مع سامي ' + arNum(a) + ' كورة، وجاله ' + arNum(b) + ' كمان. بقى معاه كام كورة؟',
      visual: { type: 'add', a, b, emoji: '⚽' },
      options, answer, speak: 'مع سامي ' + arNum(a) + ' كورة وجاله ' + arNum(b)
    };
  }
  function genMathAdd(cfg, r, n) {
    const max = cfg.max || 20;
    const makers = [() => qAdd(max, r), () => qAddStory(max, r), () => qAdd(max, r), () => qAdd(max, r), () => qAddStory(max, r), () => qAdd(max, r)];
    return makers.slice(0, n).map(m => m());
  }
  function qSub(max, r) {
    const a = 2 + Math.floor(r() * (max - 1));
    const b = 1 + Math.floor(r() * (a - 1));
    const res = a - b;
    const near = [res + 1, res - 1, res + 2].filter(x => x >= 0 && x !== res);
    const { options, answer } = opts(res, sample(near, 3, r), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: 'كام الناتج؟',
      visual: { type: 'equation', text: arNum(a) + ' − ' + arNum(b) + ' = ؟' },
      options, answer, speak: arNum(a) + ' ناقص ' + arNum(b)
    };
  }
  function qSubStory(max, r) {
    const a = 4 + Math.floor(r() * 8), b = 1 + Math.floor(r() * (a - 2));
    const res = a - b;
    const near = [res + 1, res - 1, res + 2].filter(x => x >= 0 && x !== res);
    const { options, answer } = opts(res, sample(near, 3, r), r, v => '<span class="opt-num">' + arNum(v) + '</span>');
    return {
      text: 'كان مع سامية ' + arNum(a) + ' حلوى، أكلت ' + arNum(b) + '. فضل معاها كام؟',
      visual: { type: 'sub', a, b, emoji: '🍬' },
      options, answer, speak: 'كان مع سامية ' + arNum(a) + ' وأكلت ' + arNum(b)
    };
  }
  function genMathSub(cfg, r, n) {
    const max = cfg.max || 20;
    const makers = [() => qSub(max, r), () => qSubStory(max, r), () => qSub(max, r), () => qSub(max, r), () => qSubStory(max, r), () => qSub(max, r)];
    return makers.slice(0, n).map(m => m());
  }

  /* ---------- English ---------- */
  function qEnFirstLetter(pool, r) {
    const all = allWords(pool);
    const w = pick(all, r);
    const others = sample(pool.filter(x => x.c !== w.letter), 3, r);
    const { options, answer } = opts(w.letter, others.map(x => x.c), r, v => '<span class="opt-en">' + v + '</span>');
    return {
      text: 'إيه أول حرف في «' + w.w + '»؟',
      visual: { type: 'emoji-word', emoji: w.e, word: w.w, ltr: true },
      options, answer, speak: w.w
    };
  }
  function qEnPickWord(pool, r) {
    const L = pick(pool, r);
    const correct = pick(L.words, r).w;
    const others = sample(allWords(pool).filter(w => w.letter !== L.c), 3, r).map(w => w.w);
    const { options, answer } = opts(correct, others, r, v => '<span class="opt-en-word">' + v + '</span>');
    return {
      text: 'اختار كلمة تبدأ بحرف ' + L.c,
      visual: { type: 'letter', value: L.c, ltr: true },
      options, answer, speak: 'Which word starts with ' + L.c
    };
  }
  function qEnWordPic(pool, r) {
    const all = allWords(pool);
    const w = pick(all, r);
    const others = sample(all.filter(x => x.w !== w.w), 3, r).map(x => x.w);
    const { options, answer } = opts(w.w, others, r, v => '<span class="opt-en-word">' + v + '</span>');
    return {
      text: 'الكلمة دي إيه بالإنجليزي؟',
      visual: { type: 'emoji', emoji: w.e },
      options, answer, speak: w.w
    };
  }
  function qEnCase(pool, r) {
    const L = pick(pool, r);
    const others = sample(pool.filter(x => x.c !== L.c), 3, r);
    const { options, answer } = opts(L.c.toLowerCase(), others.map(x => x.c.toLowerCase()), r, v => '<span class="opt-en">' + v + '</span>');
    return {
      text: 'الحرف الصغير لـ ' + L.c + ' هو؟',
      visual: { type: 'letter', value: L.c, ltr: true },
      options, answer, speak: L.c
    };
  }
  function genEnLetters(pool, r, n) {
    const makers = [qEnFirstLetter, qEnPickWord, qEnWordPic, qEnCase, qEnFirstLetter, qEnPickWord];
    return makers.slice(0, n).map(m => m(pool, r));
  }

  const CONFUSE = { b: ['d', 'p', 'q'], d: ['b', 'q', 'p'], p: ['q', 'b', 'd'], q: ['p', 'd', 'b'], m: ['n', 'w', 'h'], n: ['m', 'h', 'r'], u: ['v', 'n', 'w'], v: ['u', 'y', 'w'], i: ['j', 'l', 't'], j: ['i', 'g', 'y'], h: ['n', 'b', 'k'], k: ['h', 'x', 'r'], a: ['o', 'e', 'u'], e: ['c', 'a', 'o'], g: ['q', 'j', 'c'], y: ['v', 'j', 'u'], w: ['m', 'v', 'u'], t: ['f', 'i', 'l'], f: ['t', 'e', 'p'], s: ['z', 'c', 'e'], z: ['s', 'x', 'n'], c: ['e', 'o', 's'], o: ['a', 'c', 'e'], r: ['n', 't', 'h'], l: ['i', 't', 'j'], x: ['k', 'z', 's'] };
  function qCaseMatch(pool, r, upToLow) {
    const L = pick(pool, r);
    const low = L.c.toLowerCase();
    const dist = (CONFUSE[low] || ['a', 'e', 'o']).slice(0, 3);
    const list = shuffle([{ v: low, ok: true }].concat(dist.map(d => ({ v: d, ok: false }))), r);
    const shown = upToLow ? L.c : low;
    const render = (v) => '<span class="opt-en">' + (upToLow ? v : v.toUpperCase()) + '</span>';
    return {
      text: upToLow ? 'اختار الحرف الصغير لـ ' + L.c : 'اختار الحرف الكبير لـ ' + low,
      visual: { type: 'letter', value: shown, ltr: true },
      options: list.map(o => ({ html: render(o.v), speak: o.v })),
      answer: list.findIndex(o => o.ok),
      speak: upToLow ? 'الحرف الصغير لـ ' + L.c : 'الحرف الكبير لـ ' + low
    };
  }
  function genEnCase(pool, r, n) {
    const makers = [
      () => qCaseMatch(pool, r, true),
      () => qCaseMatch(pool, r, false),
      () => qCaseMatch(pool, r, true),
      () => qCaseMatch(pool, r, false),
      () => qCaseMatch(pool, r, true),
      () => qCaseMatch(pool, r, false)
    ];
    return makers.slice(0, n).map(m => m());
  }
  function genEnFirst(pool, r, n) {
    const makers = [
      () => qEnFirstLetter(pool, r),
      () => qEnPickWord(pool, r),
      () => qEnWordPic(pool, r),
      () => qEnFirstLetter(pool, r),
      () => qEnPickWord(pool, r),
      () => qEnWordPic(pool, r)
    ];
    return makers.slice(0, n).map(m => m());
  }

  const GEN = {
    arLetters: (cfg, r, n) => genArLetters(cfg.pool, r, n),
    arShapes: (cfg, r, n) => genArShapes(cfg.pool, r, n),
    arHarakat: (cfg, r, n) => genArHarakat(null, r, n),
    arWords: (cfg, r, n) => genArWords(null, r, n),
    mathCount: (cfg, r, n) => genMathCount(cfg, r, n),
    mathShapes: (cfg, r, n) => genMathShapes(cfg, r, n),
    mathCompare: (cfg, r, n) => genMathCompare(cfg, r, n),
    mathAdd: (cfg, r, n) => genMathAdd(cfg, r, n),
    mathSub: (cfg, r, n) => genMathSub(cfg, r, n),
    enLetters: (cfg, r, n) => genEnLetters(cfg.pool, r, n),
    enCase: (cfg, r, n) => genEnCase(cfg.pool, r, n),
    enFirst: (cfg, r, n) => genEnFirst(cfg.pool, r, n)
  };

  window.makeQuiz = function (unit, seed, count) {
    const r = rng(seed || Date.now());
    const n = count || 6;
    const qs = GEN[unit.quiz.kind](unit.quiz, r, n);
    /* sanity: every question must have a valid answer index */
    qs.forEach((q, i) => {
      if (q.answer == null || q.answer < 0 || q.answer >= q.options.length) throw new Error('bad answer index in ' + unit.id + ' q' + i);
    });
    return qs;
  };
  window.quizHelpers = { rng, shuffle, arNum, forms, startsWithLetter, letterOfWord };
})();

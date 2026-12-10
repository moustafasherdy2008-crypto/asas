/*
  © 2026 مصطفي هاني شردي (Mustafa Hany Sherdy) — كل الحقوق محفوظة.
  هذا الملف مِلك صاحبه، ومحمي بملف LICENSE في جذر المستودع.
*/
/* أساس — app shell, views and progress */
(function () {
  const C = window.CONTENT;
  const H = window.quizHelpers;
  const ar = H.arNum;
  const ui = (n) => String(n);   /* UI chrome uses 0-9; the math lessons use ٠-٩ */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const app = () => document.getElementById('app');

  /* ---------------- progress store ---------------- */
  const KEY = 'asas.progress.v1';
  const FRESH = { v: 1, sound: true, speech: true, units: {}, last: null };
  let S = load();
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(FRESH));
      const p = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(FRESH)), p);
    } catch (e) { return JSON.parse(JSON.stringify(FRESH)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function U(id) {
    if (!S.units[id]) S.units[id] = { lesson: false, best: null, stars: 0, plays: 0, last: null };
    return S.units[id];
  }
  function allUnits() { return C.TRACKS.reduce((a, t) => a.concat(t.units), []); }
  function findTrack(id) { return C.TRACKS.find(t => t.id === id); }
  function findUnit(id) {
    for (const t of C.TRACKS) { const u = t.units.find(x => x.id === id); if (u) return { track: t, unit: u }; }
    return null;
  }
  function totalStars() { return Object.keys(S.units).reduce((a, k) => a + (S.units[k].stars || 0), 0); }
  function maxStars() { return allUnits().length * 3; }
  function trackStars(t) { return t.units.reduce((a, u) => a + (S.units[u.id] ? S.units[u.id].stars || 0 : 0), 0); }
  function trackDone(t) { return t.units.filter(u => S.units[u.id] && S.units[u.id].best != null).length; }
  function unlocked(t, i) { return i === 0 || (S.units[t.units[i - 1].id] && S.units[t.units[i - 1].id].lesson); }

  /* ---------------- tiny render helpers ---------------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  const IC_STAR = '<svg class="ics" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>';
  const IC_REDO = '<svg class="ics" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2.5L8 6.5l4 4V8a5 5 0 1 1-5 5H5a7 7 0 1 0 7-8z"/></svg>';
  const IC_SPK = '<svg class="ics" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.2h3.1L11.5 5v14L6.6 14.8H3.5a1 1 0 0 1-1-1v-3.6a1 1 0 0 1 1-1z"/><path d="M14.6 8.6a4.8 4.8 0 0 1 0 6.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function starRow(n, size) {
    let s = '<span class="stars ' + (size || '') + '">';
    for (let i = 0; i < 3; i++) s += '<span class="st' + (i < n ? ' on' : '') + '">' + IC_STAR + '</span>';
    return s + '</span>';
  }
  function shapeSvg(id) {
    const star = '50,4 61.2,34.6 93.8,35.8 68.1,55.9 77,87.2 50,69 23,87.2 31.9,55.9 6.3,35.8 38.8,34.6';
    const m = {
      circle: '<circle cx="50" cy="50" r="42"/>',
      square: '<rect x="10" y="10" width="80" height="80" rx="8"/>',
      triangle: '<polygon points="50,8 92,88 8,88"/>',
      rectangle: '<rect x="5" y="26" width="90" height="48" rx="8"/>',
      star: '<polygon points="' + star + '"/>',
      oval: '<ellipse cx="50" cy="50" rx="46" ry="29"/>'
    };
    return '<svg class="shape" viewBox="0 0 100 100" aria-hidden="true">' + (m[id] || '') + '</svg>';
  }
  function arForms(L) { return H.forms(L); }

  /* ---------------- shell ---------------- */
  function header(opts) {
    const back = opts.back === false ? '' : '<button class="hbtn back" data-action="back" aria-label="رجوع">‹</button>';
    return '<header class="topbar' + (opts.hue ? ' hue-' + opts.hue : '') + '">' +
      back +
      '<div class="ttl">' + esc(opts.title || '') + (opts.sub ? '<small>' + esc(opts.sub) + '</small>' : '') + '</div>' +
      '<div class="starpill" aria-label="نجوم">' + IC_STAR + ' <b>' + ui(totalStars()) + '</b></div>' +
      '</header>';
  }

  /* ---------------- home ---------------- */
  function viewHome() {
    const cards = C.TRACKS.map(t => {
      const done = trackDone(t), tot = t.units.length;
      const pct = Math.round(done / tot * 100);
      const nxt = t.units.find(u => !S.units[u.id] || S.units[u.id].best == null);
      const nextLine = nxt ? 'الجاي: ' + nxt.title : 'خلصت كل الدروس 🎉';
      return '<button class="trackcard hue-' + t.hue + '" data-action="track" data-id="' + t.id + '">' +
        '<span class="tc-glyph">' + esc(t.glyph) + '</span>' +
        '<span class="tc-main">' +
          '<span class="tc-title">' + esc(t.title) + '</span>' +
          '<span class="tc-sub">' + esc(t.sub) + '</span>' +
          '<span class="tc-bar"><i style="width:' + pct + '%"></i></span>' +
          '<span class="tc-meta"><span class="tc-ml">' + ui(done) + ' من ' + ui(tot) + ' دروس · ' + nextLine + '</span>' +
          '<span class="tc-stars">' + IC_STAR + ui(trackStars(t)) + '</span></span>' +
        '</span>' +
      '</button>';
    }).join('');
    return '<div class="screen home">' +
      '<div class="brandbar">' +
        '<img class="logo" src="img/logo-mark.png" alt="">' +
        '<div class="brandtxt"><h1>أساس</h1><p>عربي · حساب · إنجليزي</p></div>' +
        '<div class="starpill big">' + IC_STAR + ' <b>' + ui(totalStars()) + '</b></div>' +
      '</div>' +
      '<p class="hello">أهلاً يا بطل! نبدأ بإيه النهارده؟</p>' +
      '<div class="tracks">' + cards + '</div>' +
      '<div class="starcard">' +
        '<div class="scr"><span class="sclab">نجومك</span><span class="scval">' + ui(totalStars()) + ' <small>من ' + ui(maxStars()) + '</small></span></div>' +
        '<div class="scbar"><i style="width:' + Math.round(totalStars() / maxStars() * 100) + '%"></i></div>' +
        '<p class="scnote">' + (totalStars() === 0 ? 'كل اختبار بيديك لحد ٣ نجوم. ابدأ بأول درس وخد أول نجمة.' : 'كل اختبار بيديك لحد ٣ نجوم. كمّل تجمعهم كلهم.') + '</p>' +
      '</div>' +
      '<p class="trust">يشتغل من غير نت · من غير إعلانات · من غير حساب</p>' +
      '<div class="homefoot">' +
        '<button class="ghost" data-action="parents">للوالدين</button>' +
        '<span class="ver">النسخة ' + ui(1) + '.٠.١</span>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- track ---------------- */
  function viewTrack(trackId) {
    const t = findTrack(trackId);
    if (!t) return viewHome();
    const rows = t.units.map((u, i) => {
      const st = S.units[u.id] || { lesson: false, best: null, stars: 0 };
      const open = unlocked(t, i);
      const quizOpen = st.lesson;
      const status = st.best != null ? '<span class="done-tag">خلصت</span>' : (open ? '' : '<span class="lock-tag">🔒</span>');
      return '<div class="unitrow' + (open ? '' : ' locked') + ' hue-' + t.hue + '">' +
        '<div class="uhead">' +
          '<span class="unum">' + ui(i + 1) + '</span>' +
          '<span class="utxt"><b>' + esc(u.title) + '</b><small>' + esc(u.sub) + '</small></span>' +
          status +
        '</div>' +
        '<div class="ubtnrow">' +
          '<button class="btn primary" data-action="lesson" data-id="' + u.id + '"' + (open ? '' : ' disabled') + '>' +
            (st.lesson ? 'راجع الدرس' : 'اتعلّم') + '</button>' +
          '<button class="btn gold" data-action="quiz" data-id="' + u.id + '"' + (quizOpen && open ? '' : ' disabled') + '>' +
            (st.best != null ? starRow(st.stars) : (quizOpen ? 'اختبر نفسك' : 'اختبر بعد الدرس')) + '</button>' +
        '</div>' +
      '</div>';
    }).join('');
    return header({ title: t.title, sub: t.sub, hue: t.hue }) +
      '<div class="screen">' +
        '<div class="tracksum hue-' + t.hue + '">' +
          '<span class="tc-glyph big">' + esc(t.glyph) + '</span>' +
          '<div><b>' + ui(trackDone(t)) + ' من ' + ui(t.units.length) + '</b> دروس خلصت<br>' +
          '<span class="muted">جمعت ' + ui(trackStars(t)) + ' نجمة من ' + ui(t.units.length * 3) + '</span></div>' +
        '</div>' +
        rows +
      '</div>';
  }

  /* ---------------- lesson cards ---------------- */
  function sayList(first, words) {
    return [first].concat((words || []).map(w => w.w)).join('|');
  }
  function wordChip(w) {
    return '<button class="wordchip" data-action="speak" data-say="' + esc(w.w) + '" aria-label="اسمع ' + esc(w.w) + '">' +
      '<span class="we">' + w.e + '</span><b>' + w.w + '</b></button>';
  }
  function cardLetter(L) {
    const f = arForms(L);
    const keys = Object.keys(f);
    const posName = { isolated: 'لوحده', initial: 'أول', medial: 'وسط', final: 'آخر' };
    const formsRow = keys.map(k => '<span class="formtile"><b>' + f[k] + '</b><small>' + posName[k] + '</small></span>').join('');
    return '<div class="slide">' +
      '<div class="bigletter">' + L.c + '</div>' +
      '<div class="chiprow">' +
        '<span class="chip">' + L.name + '</span>' +
        '<button class="chip speakbtn" data-action="speak" data-say="' + esc(sayList(L.name, L.words)) + '" aria-label="اسمع الحرف والكلمات">' + IC_SPK + ' اسمع</button>' +
      '</div>' +
      '<div class="forms">' + formsRow + '</div>' +
      '<div class="wordrow">' + L.words.map(w => wordChip(w)).join('') + '</div>' +
    '</div>';
  }
  function cardShapeLetter(L) {
    const f = arForms(L);
    const posName = { isolated: 'لوحده', initial: 'في أول الكلمة', medial: 'في وسط الكلمة', final: 'في آخر الكلمة' };
    const row = Object.keys(f).map(k =>
      '<div class="formrow"><span class="formbig">' + f[k] + '</span><span class="formlab">' + posName[k] + '</span></div>').join('');
    const note = L.joins
      ? '<p class="note">حرف «' + L.c + '» بيتوصل بالحرف اللي بعده واللي قبله.</p>'
      : '<p class="note">حرف «' + L.c + '» مش بيتوصل بالحرف اللي بعده، بس بيتوصل باللي قبله.</p>';
    return '<div class="slide">' +
      '<div class="slidetitle">حرف «' + L.c + '» — ' + L.name + '</div>' +
      '<div class="formgrid">' + row + '</div>' + note +
      '<div class="chiprow"><button class="chip speakbtn" data-action="speak" data-say="' + esc(sayList(L.name, L.words)) + '" aria-label="اسمع الحرف والكلمات">' + IC_SPK + ' اسمع</button></div>' +
      '<div class="wordrow">' + L.words.map(w => wordChip(w)).join('') + '</div>' +
    '</div>';
  }
  function cardHaraka(h, madd) {
    if (madd) {
      return '<div class="slide">' +
        '<div class="slidetitle">المدّ</div>' +
        '<div class="bigletter">' + madd.d + '</div>' +
        '<p class="note">' + madd.note + '</p>' +
      '</div>';
    }
    return '<div class="slide">' +
      '<div class="slidetitle">' + h.name + '</div>' +
      '<div class="bigletter">' + h.sample.d + '</div>' +
      '<div class="chiprow"><span class="chip">' + h.note + '</span>' +
        '<button class="chip speakbtn" data-action="speak" data-say="' + esc(h.name + '|' + h.sample.d + '|' + h.word) + '" aria-label="اسمع الحركة والكلمة">🔊 اسمع</button></div>' +
      '<div class="wordrow">' + wordChip({ w: h.word, e: h.e }) + '</div>' +
    '</div>';
  }
  function cardBuild(b) {
    return '<div class="slide">' +
      '<div class="slidetitle">نكوّن كلمة</div>' +
      '<div class="tiles">' + b.letters.map(l => '<span class="tile">' + l + '</span>').join('<span class="plus">+</span>') + '</div>' +
      '<div class="arrowdown">↓</div>' +
      '<div class="builtword"><span class="we big">' + b.e + '</span><b>' + b.word + '</b></div>' +
      '<button class="chip speakbtn" data-action="speak" data-say="' + esc(b.word) + '">' + IC_SPK + ' اسمع الكلمة</button>' +
    '</div>';
  }
  function cardRead(w) {
    return '<div class="slide">' +
      '<div class="slidetitle">اقرا الكلمة</div>' +
      '<div class="readword">' + w.word + '</div>' +
      '<div class="reademoji">' + w.e + '</div>' +
      '<button class="chip speakbtn" data-action="speak" data-say="' + esc(w.word) + '">' + IC_SPK + ' اسمع</button>' +
    '</div>';
  }
  function dots(n, emoji) {
    let s = '<div class="dots">';
    for (let i = 0; i < n; i++) s += '<span>' + (emoji || '●') + '</span>';
    return s + '</div>';
  }
  function tenFrame(n) {
    const frames = n <= 10 ? [n] : [10, n - 10];
    return '<div class="frames">' + frames.map(f => {
      let cells = '';
      for (let i = 0; i < 10; i++) cells += '<i class="' + (i < f ? 'on' : '') + '"></i>';
      return '<div class="tenframe">' + cells + '</div>';
    }).join('') + '</div>';
  }
  function cardNumber(n) {
    return '<div class="slide">' +
      '<div class="bignum">' + ar(n) + '</div>' +
      '<div class="chiprow"><span class="chip">' + C.NUM_NAMES[n] + ' <b class="wnum">' + n + '</b></span>' +
        '<button class="chip speakbtn" data-action="speak" data-say="' + esc(C.NUM_NAMES[n]) + '">' + IC_SPK + ' اسمع</button></div>' +
      tenFrame(n) +
    '</div>';
  }
  function cardMathShape(S) {
    return '<div class="slide">' +
      '<div class="shapebig">' + shapeSvg(S.id) + '</div>' +
      '<div class="chiprow"><span class="chip big">' + S.name + '</span>' +
        '<button class="chip speakbtn" data-action="speak" data-say="' + esc(S.name) + '" aria-label="اسمع الشكل">' + IC_SPK + ' اسمع</button></div>' +
      (S.sides ? '<p class="note">له ' + ar(S.sides) + ' أضلاع</p>' : '<p class="note">مفيش فيه أضلاع ولا زوايا</p>') +
    '</div>';
  }
  function cardCompare() {
    return [
      '<div class="slide"><div class="slidetitle">أكثر وأقل</div>' +
        '<div class="cmp"><div>' + dots(5, '🍎') + '<small>أكثر</small></div><div>' + dots(2, '🍎') + '<small>أقل</small></div></div>' +
        '<p class="note">اللي عدده أكبر يبقى أكثر.</p></div>',
      '<div class="slide"><div class="slidetitle">أكبر وأصغر</div>' +
        '<div class="cmp nums"><div><b>٩</b><small>أكبر</small></div><div><b>٣</b><small>أصغر</small></div></div>' +
        '<p class="note">الرقم اللي بعيد في العدّ يبقى أكبر.</p></div>',
      '<div class="slide"><div class="slidetitle">أطول وأقصر</div>' +
        '<div class="cmp"><div><span class="bar long"></span><small>أطول</small></div><div><span class="bar short"></span><small>أقصر</small></div></div></div>'
    ];
  }
  function cardAdd() {
    return [
      '<div class="slide"><div class="slidetitle">الجمع يعني نزيد</div>' +
        '<div class="sumvis" dir="ltr">' + dots(3, '🍎') + '<b class="op">+</b>' + dots(2, '🍎') + '<b class="op">=</b><b class="res">٥</b></div>' +
        '<div class="equation" dir="ltr">٣ + ٢ = ٥</div></div>',
      '<div class="slide"><div class="slidetitle">نعدّ كل حاجة مع بعض</div>' +
        '<div class="sumvis" dir="ltr">' + dots(4, '⚽') + '<b class="op">+</b>' + dots(1, '⚽') + '<b class="op">=</b><b class="res">٥</b></div>' +
        '<div class="equation" dir="ltr">٤ + ١ = ٥</div></div>',
      '<div class="slide"><div class="slidetitle">لحد ٢٠</div>' +
        '<div class="equation big" dir="ltr">٧ + ٦ = ١٣</div>' +
        '<p class="note">٧ + ٣ = ١٠، وباقي ٣ يبقوا ١٣.</p></div>'
    ];
  }
  function cardSub() {
    return [
      '<div class="slide"><div class="slidetitle">الطرح يعني نشيل</div>' +
        '<div class="sumvis" dir="ltr">' + dots(5, '🍬') + '<b class="op">−</b>' + dots(2, '🍬') + '<b class="op">=</b><b class="res">٣</b></div>' +
        '<div class="equation" dir="ltr">٥ − ٢ = ٣</div></div>',
      '<div class="slide"><div class="slidetitle">نشيل من العدد</div>' +
        '<div class="sumvis" dir="ltr">' + dots(8, '🎈') + '<b class="op">−</b>' + dots(3, '🎈') + '<b class="op">=</b><b class="res">٥</b></div>' +
        '<div class="equation" dir="ltr">٨ − ٣ = ٥</div></div>',
      '<div class="slide"><div class="slidetitle">لحد ٢٠</div>' +
        '<div class="equation big" dir="ltr">١٥ − ٤ = ١١</div>' +
        '<p class="note">١٥ − ٥ = ١٠، وترجّع ١ يبقى ١١.</p></div>'
    ];
  }
  function cardEnLetter(E) {
    const lo = E.c.toLowerCase();
    return '<div class="slide" dir="ltr">' +
      '<div class="enletters"><span class="enbig">' + E.c + '</span><span class="enbig small">' + lo + '</span></div>' +
      '<div class="chiprow" dir="rtl"><span class="chip">' + E.c + ' / ' + lo + '</span>' +
        '<button class="chip speakbtn" data-action="speak-en" data-say="' + esc(sayList(E.c, E.words)) + '">🔊 اسمع</button></div>' +
      '<div class="wordrow" dir="ltr">' + E.words.map(w =>
        '<button class="wordchip en" data-action="speak-en" data-say="' + esc(w.w) + '" aria-label="اسمع ' + esc(w.w) + '"><span class="we">' + w.e + '</span><b>' + w.w + '</b></button>').join('') + '</div>' +
    '</div>';
  }
  function cardEnCase(pairs) {
    return '<div class="slide"><div class="slidetitle">Capital و small</div>' +
      '<div class="pairgrid">' + pairs.map(p =>
        '<div class="pair"><b>' + p.c + '</b><span>' + p.c.toLowerCase() + '</span></div>').join('') + '</div>' +
      '<p class="note">كل حرف له شكل كبير وشكل صغير.</p></div>';
  }
  function cardEnFirst(list) {
    return '<div class="slide"><div class="slidetitle">أول حرف في الكلمة</div>' +
      '<div class="firstlist" dir="ltr">' + list.map(w =>
        '<div class="firstrow"><b class="fl">' + w.w.charAt(0) + '</b><span>' + w.w.slice(1) + '</span><span class="we">' + w.e + '</span></div>').join('') + '</div>' +
    '</div>';
  }

  function lessonCards(u) {
    const L = u.lesson;
    if (L.kind === 'letters') return L.items.map(cardLetter);
    if (L.kind === 'shapes') return L.items.map(cardShapeLetter);
    if (L.kind === 'harakat') {
      const madd = [
        { d: 'بَا', note: 'ألف بعد الفتحة: الصوت بيطول' },
        { d: 'بِي', note: 'ياء بعد الكسرة: الصوت بيطول' },
        { d: 'بُو', note: 'واو بعد الضمة: الصوت بيطول' }
      ];
      return L.items.map(h => cardHaraka(h)).concat(madd.map(m => cardHaraka(null, m)));
    }
    if (L.kind === 'words') {
      const builds = C.BUILD.slice(0, 5).map(cardBuild);
      const reads = C.READ.slice(0, 3).map(cardRead);
      const mix = [];
      builds.forEach((b, i) => { mix.push(b); if (i < reads.length) mix.push(reads[i]); });
      return mix;
    }
    if (L.kind === 'numbers') {
      const out = [];
      for (let n = L.from; n <= L.to; n++) out.push(cardNumber(n));
      return out;
    }
    if (L.kind === 'shapeLesson') return L.items.map(cardMathShape);
    if (L.kind === 'compareLesson') return cardCompare();
    if (L.kind === 'addLesson') return cardAdd();
    if (L.kind === 'subLesson') return cardSub();
    if (L.kind === 'enLetters') return L.items.map(cardEnLetter);
    if (L.kind === 'enCase') return [
      cardEnCase(L.items.slice(0, 6)), cardEnCase(L.items.slice(6, 13)),
      cardEnCase(L.items.slice(13, 20)), cardEnCase(L.items.slice(20, 26))
    ];
    if (L.kind === 'enFirst') {
      const words = [];
      L.pool.forEach(e => e.words.forEach(w => words.push({ w: w.w, e: w.e })));
      return [cardEnFirst(words.slice(0, 5)), cardEnFirst(words.slice(5, 10)), cardEnFirst(words.slice(10, 15))];
    }
    return [];
  }

  let lessonIdx = 0, lessonFor = null;
  function viewLesson(unitId) {
    const f = findUnit(unitId);
    if (!f) return viewHome();
    if (lessonFor !== unitId) { lessonFor = unitId; lessonIdx = 0; }
    const cards = lessonCards(f.unit);
    if (lessonIdx >= cards.length) lessonIdx = cards.length - 1;
    if (lessonIdx < 0) lessonIdx = 0;
    const st = U(f.unit.id);
    const pct = Math.round((lessonIdx + 1) / cards.length * 100);
    const last = lessonIdx === cards.length - 1;
    return header({ title: f.unit.title, sub: f.track.title, hue: f.track.hue }) +
      '<div class="screen lesson hue-' + f.track.hue + '">' +
        '<div class="lprog"><i style="width:' + pct + '%"></i></div>' +
        '<div class="lcount">' + ui(lessonIdx + 1) + ' من ' + ui(cards.length) + '</div>' +
        '<div class="cardstage">' + cards[lessonIdx] + '</div>' +
        '<div class="lnav">' +
          '<button class="btn ghost big" data-action="lprev"' + (lessonIdx === 0 ? ' disabled' : '') + '>السابق</button>' +
          (last
            ? '<button class="btn gold big" data-action="lfinish" data-id="' + f.unit.id + '">يلا نختبر! ★</button>'
            : '<button class="btn primary big" data-action="lnext">التالي</button>') +
        '</div>' +
      '</div>';
  }

  /* ---------------- quiz ---------------- */
  let Q = null;
  function startQuiz(unitId) {
    const f = findUnit(unitId);
    if (!f) return;
    Q = {
      track: f.track, unit: f.unit,
      qs: window.makeQuiz(f.unit, (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, 6),
      i: 0, first: 0, attempts: 0, locked: false, wrongIdx: []
    };
    const target = '#/quiz/' + unitId;
    if (location.hash !== target) location.hash = target;
  }
  function viewQuiz(unitId) {
    if (!Q || Q.unit.id !== unitId) startQuiz(unitId);
    if (!Q || Q.unit.id !== unitId) return '<div class="screen"></div>';
    if (Q.i >= Q.qs.length) { const u = Q.unit.id; Q = null; return viewResult(u); }
    const q = Q.qs[Q.i];
    const cols = q.options.length <= 2 ? ' two' : ' four';
    const opts = q.options.map((o, i) =>
      '<button class="opt' + (Q.wrongIdx.indexOf(i) > -1 ? ' bad' : '') + '" data-action="answer" data-i="' + i + '"' + (Q.wrongIdx.indexOf(i) > -1 ? ' disabled' : '') + '>' +
        '<span class="optin">' + o.html + '</span>' +
      '</button>').join('');
    return header({ title: Q.unit.title, sub: 'اختبار · ' + Q.track.title, hue: Q.track.hue }) +
      '<div class="screen quiz hue-' + Q.track.hue + '">' +
        '<div class="qprog"><i style="width:' + Math.round((Q.i) / Q.qs.length * 100) + '%"></i></div>' +
        '<div class="qcount">سؤال ' + ui(Q.i + 1) + ' من ' + ui(Q.qs.length) + '</div>' +
        '<div class="qcard">' +
          (q.visual ? '<div class="qvis">' + visualHtml(q.visual) + '</div>' : '') +
          '<div class="qtext">' + esc(q.text) + '</div>' +
          '<div class="opts' + cols + '">' + opts + '</div>' +
        '</div>' +
        '<div class="qfoot"><span class="hintmsg" id="hint"></span></div>' +
      '</div>';
  }
  function visualHtml(v) {
    if (v.type === 'letter') return '<span class="vis-letter' + (v.small ? ' sm' : '') + (v.ltr ? ' ltr' : '') + '">' + v.value + '</span>';
    if (v.type === 'num') return '<span class="vis-num">' + ar(v.value) + '<small>' + v.value + '</small></span>';
    if (v.type === 'emoji-word') return '<span class="vis-ew' + (v.ltr ? ' ltr' : '') + '"><span class="vis-emoji">' + v.emoji + '</span><span class="vis-word">' + v.word + '</span></span>';
    if (v.type === 'emoji') return '<span class="vis-emoji big">' + v.emoji + '</span>';
    if (v.type === 'word-emoji') return '<span class="vis-ew"><span class="vis-word xl">' + v.word + '</span><span class="vis-emoji">' + v.emoji + '</span></span>';
    if (v.type === 'build') return '<span class="vis-build">' + v.letters.map(l => '<span class="tile sm">' + l + '</span>').join('') + '<span class="vis-emoji sm">' + v.emoji + '</span></span>';
    if (v.type === 'group') { let s = '<span class="vis-group">'; for (let i = 0; i < v.n; i++) s += '<span>' + v.emoji + '</span>'; return s + '</span>'; }
    if (v.type === 'shape') return '<span class="vis-shape">' + shapeSvg(v.value) + '</span>';
    if (v.type === 'equation') return '<span class="vis-eq" dir="ltr">' + v.text + '</span>';
    if (v.type === 'add' || v.type === 'sub') {
      const op = v.type === 'add' ? '+' : '−';
      return '<span class="vis-sum">' + groupOf(v.a, v.emoji) + '<b class="op">' + op + '</b>' + groupOf(v.b, v.emoji) + '</span>';
    }
    return '';
  }
  function groupOf(n, e) { let s = '<span class="g">'; for (let i = 0; i < n; i++) s += '<span>' + e + '</span>'; return s + '</span>'; }

  function answer(i) {
    if (!Q || Q.locked) return;
    const q = Q.qs[Q.i];
    const btn = $('.opt[data-i="' + i + '"]');
    if (i === q.answer) {
      Q.locked = true;
      if (btn) btn.classList.add('good');
      window.SFX.correct();
      if (Q.attempts === 0) Q.first++;
      const hint = $('#hint');
      if (hint) { hint.textContent = ['برافو! 👏', 'صح يا بطل! ⭐', 'ممتاز! 🎉', 'تمام كده! ✅'][Q.first % 4]; hint.className = 'hintmsg ok'; }
      setTimeout(() => { nextQuestion(); }, 850);
    } else {
      Q.attempts++;
      if (btn) { btn.classList.add('bad'); btn.disabled = true; }
      window.SFX.wrong();
      const hint = $('#hint');
      if (hint) { hint.textContent = 'مش دي، جرّب تاني 💪'; hint.className = 'hintmsg no'; }
      Q.wrongIdx.push(i);
    }
  }
  function nextQuestion() {
    Q.i++; Q.attempts = 0; Q.locked = false; Q.wrongIdx = [];
    if (Q.i >= Q.qs.length) { finishQuiz(); return; }
    render();
  }
  function finishQuiz() {
    const total = Q.qs.length, score = Q.first;
    const pct = Math.round(score / total * 100);
    const stars = pct >= 90 ? 3 : pct >= 75 ? 2 : pct >= 50 ? 1 : 0;
    const st = U(Q.unit.id);
    st.plays = (st.plays || 0) + 1;
    st.last = Date.now();
    S.last = Date.now();
    if (st.best == null || pct > st.best) st.best = pct;
    if (stars > (st.stars || 0)) st.stars = stars;
    save();
    Q.result = { score, total, pct, stars };
    const id = Q.unit.id;
    Q = Object.assign({}, Q, { finished: true });
    location.hash = '#/result/' + id;
  }
  function viewResult(unitId) {
    const f = findUnit(unitId);
    if (!f) return viewHome();
    const st = U(unitId);
    const res = (Q && Q.unit.id === unitId && Q.result) ? Q.result : { score: 0, total: 6, pct: st.best || 0, stars: st.stars || 0 };
    const msg = res.stars === 3 ? 'ممتاز يا بطل! كل حاجة صح 🎉'
      : res.stars === 2 ? 'حلو جدًا! كمان شوية وتبقى كامل ⭐'
      : res.stars === 1 ? 'تمام! جرّب تاني وتجيب نجوم أكتر 💪'
      : 'يلا نراجع الدرس ونعيدها مع بعض 🤍';
    return header({ title: 'النتيجة', sub: f.unit.title, hue: f.track.hue }) +
      '<div class="screen result hue-' + f.track.hue + '">' +
        '<div class="confetti" id="confetti"></div>' +
        '<div class="resbox">' +
        '<div class="resstars">' + starRow(res.stars, 'xbig') + '</div>' +
        '<div class="resmsg">' + msg + '</div>' +
        '<div class="resscore">جبت <b>' + ui(res.score) + '</b> من ' + ui(res.total) + '</div>' +
        '<div class="resbtns">' +
          '<button class="btn primary big" data-action="replay" data-id="' + unitId + '">' + IC_REDO + ' تاني</button>' +
          '<button class="btn ghost big" data-action="track" data-id="' + f.track.id + '">رجوع للدروس</button>' +
        '</div>' +
        '<div class="resbest">أحسن نتيجة: ' + ui(st.best == null ? 0 : st.best) + '٪</div>' +
        '</div>' +
      '</div>';
  }

  /* ---------------- parents ---------------- */
  let parentOk = false;
  function viewParents() {
    if (!parentOk) {
      return header({ title: 'للوالدين', sub: 'سؤال سريع', hue: 'ar' }) +
        '<div class="screen parents">' +
          '<div class="gate">' +
            '<p class="gateq">عشان نتأكد إنك كبير: كام ناتج <b>٧ × ٣</b>؟</p>' +
            '<input id="gateinput" class="gateinput" type="number" inputmode="numeric" placeholder="الناتج" autocomplete="off">' +
            '<button class="btn primary big" data-action="gate">دخول</button>' +
            '<p class="gateerr" id="gateerr"></p>' +
          '</div>' +
        '</div>';
    }
    const rows = C.TRACKS.map(t => {
      const done = trackDone(t), tot = t.units.length;
      const pct = Math.round(done / tot * 100);
      const nxt = t.units.find(u => !S.units[u.id] || S.units[u.id].best == null);
      const nextLine = nxt ? 'الجاي: ' + nxt.title : 'خلصت كل الدروس 🎉';
      const unitRows = t.units.map(u => {
        const st = S.units[u.id] || {};
        return '<div class="prow"><span>' + esc(u.title) + '</span><span class="pmuted">' +
          (st.lesson ? 'اتشاف' : 'لسه') + ' · ' +
          (st.best == null ? 'مفيش اختبار' : ui(st.best) + '٪') + ' · ' + starRow(st.stars || 0) + '</span></div>';
      }).join('');
      return '<div class="pcard hue-' + t.hue + '">' +
        '<div class="phead"><b>' + esc(t.title) + '</b><span>' + ui(done) + ' من ' + ui(tot) + ' · ' + IC_STAR + ' ' + ui(trackStars(t)) + '</span></div>' +
        '<div class="pbar"><i style="width:' + pct + '%"></i></div>' +
        '<details><summary>تفاصيل الدروس</summary>' + unitRows + '</details>' +
      '</div>';
    }).join('');
    return header({ title: 'متابعة الوالدين', sub: 'التقدّم على الجهاز ده', hue: 'ar' }) +
      '<div class="screen parents">' +
        '<div class="pscore"><b>' + ui(totalStars()) + '</b><span>نجمة من ' + ui(maxStars()) + '</span></div>' +
        rows +
        '<div class="psettings">' +
          '<label class="swrow"><span>الأصوات والمؤثرات</span><span class="sw"><input type="checkbox" id="setsound"' + (S.sound ? ' checked' : '') + '><i></i></span></label>' +
          '<label class="swrow"><span>نطق الحروف والكلمات</span><span class="sw"><input type="checkbox" id="setspeech"' + (S.speech ? ' checked' : '') + '><i></i></span></label>' +
          '<button class="btn danger" data-action="reset">مسح التقدّم والبدء من الأول</button>' +
          '<p class="pnote">كل حاجة بتتسجل على الجهاز نفسه، مفيش حساب ولا إنترنت. النسخة ' + ui(1) + '.٠.١</p>' +
        '</div>' +
      '</div>';
  }

  /* ---------------- router ---------------- */
  function parseHash() {
    const h = (location.hash || '#/home').replace(/^#\/?/, '');
    return h.split('/').filter(Boolean);
  }
  function render() {
    const parts = parseHash();
    const v = parts[0] || 'home';
    let html = '';
    if (v === 'track') html = viewTrack(parts[1]);
    else if (v === 'lesson') html = viewLesson(parts[1]);
    else if (v === 'quiz') html = viewQuiz(parts[1]);
    else if (v === 'result') html = viewResult(parts[1]);
    else if (v === 'parents') html = viewParents();
    else html = viewHome();
    app().innerHTML = html;
    /* shape placeholders inside quiz options */
    document.querySelectorAll('[data-shape]').forEach(el => { el.innerHTML = shapeSvg(el.dataset.shape); });
    if (v === 'result') burst();
    if (v === 'parents' && parentOk) wireSettings();
    if (v === 'quiz') { const h = $('#hint'); if (h) h.textContent = ''; }
    window.scrollTo(0, 0);
  }
  function burst() {
    const box = document.getElementById('confetti');
    if (!box) return;
    const colors = ['#FFB020', '#0FA98E', '#6366F1', '#F26B6B', '#FFD166'];
    for (let i = 0; i < 18; i++) {
      const d = document.createElement('i');
      d.style.left = (5 + Math.random() * 90) + '%';
      d.style.background = colors[i % colors.length];
      d.style.animationDelay = (Math.random() * 0.5) + 's';
      d.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      box.appendChild(d);
    }
  }
  function wireSettings() {
    const s1 = document.getElementById('setsound'), s2 = document.getElementById('setspeech');
    if (s1) s1.addEventListener('change', () => { S.sound = s1.checked; window.setSound(S.sound); save(); });
    if (s2) s2.addEventListener('change', () => { S.speech = s2.checked; window.setSpeech(S.speech); save(); });
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (ev) {
    const el = ev.target.closest('[data-action]');
    if (!el) return;
    const a = el.getAttribute('data-action');
    const id = el.getAttribute('data-id');
    window.SFX.unlock();
    if (a === 'back') { history.length > 1 ? history.back() : (location.hash = '#/home'); return; }
    if (a === 'track') { window.SFX.tap(); location.hash = '#/track/' + id; return; }
    if (a === 'lesson') { window.SFX.tap(); lessonIdx = 0; location.hash = '#/lesson/' + id; return; }
    if (a === 'quiz') { window.SFX.tap(); startQuiz(id); return; }
    if (a === 'lnext') { window.SFX.pop(); lessonIdx++; render(); return; }
    if (a === 'lprev') { window.SFX.pop(); lessonIdx--; render(); return; }
    if (a === 'lfinish') {
      const st = U(id); st.lesson = true; save();
      window.SFX.star();
      startQuiz(id);
      return;
    }
    if (a === 'answer') { answer(+el.getAttribute('data-i')); return; }
    if (a === 'replay') { startQuiz(id); return; }
    if (a === 'parents') { parentOk = false; window.SFX.tap(); location.hash = '#/parents'; return; }
    if (a === 'gate') {
      const inp = document.getElementById('gateinput');
      const err = document.getElementById('gateerr');
      if (inp && String(inp.value).trim() === '21') { parentOk = true; window.SFX.tap(); render(); }
      else if (err) { err.textContent = 'مش صح، جرّب تاني'; }
      return;
    }
    if (a === 'reset') {
      if (el.dataset.confirm === '1') {
        S = JSON.parse(JSON.stringify(FRESH)); save();
        window.setSound(S.sound); window.setSpeech(S.speech);
        el.dataset.confirm = ''; render();
      } else {
        el.dataset.confirm = '1';
        el.textContent = 'متأكد؟ اضغط تاني للمسح';
      }
      return;
    }
    if (a === 'speak' || a === 'speak-en') {
      const raw = el.getAttribute('data-say') || el.getAttribute('data-text') || '';
      const parts = raw.split('|').map(function (x) { return x.trim(); }).filter(Boolean);
      window.say(parts, a === 'speak-en' ? 'en-US' : 'ar-EG');
      return;
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && document.activeElement && document.activeElement.id === 'gateinput') {
      const btn = document.querySelector('[data-action="gate"]');
      if (btn) btn.click();
    }
  });

  window.addEventListener('hashchange', function () { if (window.stopSpeech) window.stopSpeech(); render(); });

  /* ---------------- boot ---------------- */
  window.setSound(S.sound); window.setSpeech(S.speech);
  render();
  /* splash: shown once at launch, never on in-app navigation */
  (function () {
    var sp = document.getElementById('splash');
    if (!sp) return;
    var HOLD = 1500, FADE = 430;
    setTimeout(function () {
      sp.classList.add('off');
      setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, FADE);
    }, HOLD);
  })();
  if (location.protocol.indexOf('http') === 0) {
    const ml = document.createElement('link');
    ml.rel = 'manifest'; ml.href = 'manifest.webmanifest';
    document.head.appendChild(ml);
  }
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();

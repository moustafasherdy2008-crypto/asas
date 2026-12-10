/*
  © 2026 مصطفي هاني شردي (Mustafa Hany Sherdy) — كل الحقوق محفوظة.
  هذا الملف مِلك صاحبه، ومحمي بملف LICENSE في جذر المستودع.
*/
/* أساس — sound effects (WebAudio, no files) + bundled voice clips with device-TTS fallback */
(function () {
  let ctx = null;
  let soundOn = true, speechOn = true;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, at, dur, type, gain) {
    const a = ac(); if (!a || !soundOn) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, a.currentTime + at);
    g.gain.setValueAtTime(0.0001, a.currentTime + at);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, a.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + dur);
    o.connect(g); g.connect(a.destination);
    o.start(a.currentTime + at); o.stop(a.currentTime + at + dur + 0.02);
  }
  const SFX = {
    unlock() { ac(); },
    tap() { tone(520, 0, 0.08, 'sine', 0.06); },
    correct() { tone(659.25, 0, 0.12, 'sine', 0.12); tone(987.77, 0.1, 0.18, 'sine', 0.1); },
    wrong() { tone(311, 0, 0.14, 'triangle', 0.09); tone(233, 0.12, 0.2, 'triangle', 0.08); },
    star() { [1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.07, 0.12, 'triangle', 0.07)); },
    win() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.26, 'sine', 0.1)); },
    pop() { tone(880, 0, 0.07, 'square', 0.04); }
  };

  /* ---------------- bundled clips ---------------- */
  const CLIPS = window.ASAS_CLIPS || {};
  const GAP = 200;          /* silence between items of one card */
  let el = null, seq = 0, queue = [];

  function audioEl() {
    if (!el) {
      el = new Audio();
      el.preload = 'auto';
      el.setAttribute('playsinline', '');
    }
    return el;
  }
  function clipUrl(text) {
    const id = CLIPS[text];
    return id ? 'audio/' + id + '.mp3' : null;
  }
  function stopAll() {
    seq++;
    queue = [];
    if (el) { try { el.pause(); el.removeAttribute('src'); el.load(); } catch (e) {} }
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  /* ---------------- device speech (fallback only) ---------------- */
  function hasVoice(lang) {
    if (!('speechSynthesis' in window)) return false;
    const vs = window.speechSynthesis.getVoices() || [];
    const pre = lang.slice(0, 2).toLowerCase();
    return vs.some(v => (v.lang || '').replace('_', '-').toLowerCase().indexOf(pre) === 0);
  }
  function nativeTts() {
    try { return window.AndroidTTS && window.AndroidTTS.ready && window.AndroidTTS.ready(); } catch (e) { return false; }
  }
  /* ---------------- say a card: clips first, device voice as fallback ---------------- */
  function speakTts(text, lang, onDone) {
    const done = onDone || function () {};
    if (nativeTts()) {
      try { window.AndroidTTS.speak(text, lang || 'ar-EG'); } catch (e) {}
      setTimeout(done, 380 + 95 * text.length);   /* the bridge has no callback */
      return;
    }
    if (!('speechSynthesis' in window)) { done(); return; }
    const L = lang || 'ar-EG';
    if (!hasVoice(L)) { done(); return; }          /* stay silent rather than speak the wrong language */
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = L; u.rate = 0.86; u.pitch = 1.05;
      const pre = L.slice(0, 2).toLowerCase();
      const v = (window.speechSynthesis.getVoices() || []).find(x => (x.lang || '').replace('_', '-').toLowerCase().indexOf(pre) === 0);
      if (v) u.voice = v;
      let fired = false;
      const fin = function () { if (fired) return; fired = true; clearTimeout(safety); done(); };
      u.onend = fin; u.onerror = fin;
      const safety = setTimeout(fin, 900 + 120 * text.length);
      window.speechSynthesis.speak(u);
    } catch (e) { done(); }
  }

  function say(list, lang) {
    if (!speechOn) return;
    const items = (Array.isArray(list) ? list : [list]).filter(Boolean);
    if (!items.length) return;
    stopAll();
    const my = seq;
    let i = 0;
    function next() {
      if (my !== seq || i >= items.length) return;
      const text = items[i++];
      const url = clipUrl(text);
      if (!url) { speakTts(text, lang, function () { setTimeout(next, 120); }); return; }
      const a = audioEl();
      let settled = false;
      function done(fellBack) {
        if (settled) return;
        settled = true; a.onended = null; a.onerror = null;
        if (fellBack) speakTts(text, lang, function () { setTimeout(next, 120); });
        else setTimeout(next, GAP);
      }
      a.onended = function () { done(false); };
      a.onerror = function () { done(true); };
      try {
        a.src = url;
        const pr = a.play();
        if (pr && pr.catch) pr.catch(function () { done(true); });
      } catch (e) { done(true); }
    }
    next();
  }

  /* single string keeps working (uses the same clip path) */
  function speak(text, lang) { say(text, lang); }

  window.SFX = SFX;
  window.speak = speak;
  window.say = say;
  window.stopSpeech = stopAll;
  window.clipCount = function () { return Object.keys(CLIPS).length; };
  window.setSound = (v) => { soundOn = !!v; };
  window.setSpeech = (v) => { speechOn = !!v; if (!v) stopAll(); };
  if ('speechSynthesis' in window) { try { window.speechSynthesis.getVoices(); } catch (e) {} }
})();

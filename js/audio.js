/* أساس — sound effects (WebAudio, no files) + optional speech */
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

  function hasVoice(lang) {
    if (!('speechSynthesis' in window)) return false;
    const vs = window.speechSynthesis.getVoices() || [];
    const pre = lang.slice(0, 2).toLowerCase();
    return vs.some(v => (v.lang || '').replace('_', '-').toLowerCase().indexOf(pre) === 0);
  }
  function nativeTts() {
    try { return window.AndroidTTS && window.AndroidTTS.ready && window.AndroidTTS.ready(); } catch (e) { return false; }
  }
  function speak(text, lang) {
    if (!speechOn || !text) return;
    if (nativeTts()) { try { window.AndroidTTS.speak(text, lang || 'ar-EG'); return; } catch (e) {} }
    if (!('speechSynthesis' in window)) return;
    const L = lang || 'ar-EG';
    try {
      if (!hasVoice(L)) return;               /* stay silent rather than speak the wrong language */
      const u = new SpeechSynthesisUtterance(text);
      u.lang = L; u.rate = 0.86; u.pitch = 1.05;
      const pre = L.slice(0, 2).toLowerCase();
      const v = (window.speechSynthesis.getVoices() || []).find(x => (x.lang || '').replace('_', '-').toLowerCase().indexOf(pre) === 0);
      if (v) u.voice = v;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch (e) { /* speech is optional */ }
  }

  window.SFX = SFX;
  window.speak = speak;
  window.setSound = (v) => { soundOn = !!v; };
  window.setSpeech = (v) => { speechOn = !!v; if (!v && 'speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} } };
  if ('speechSynthesis' in window) { try { window.speechSynthesis.getVoices(); } catch (e) {} }
})();

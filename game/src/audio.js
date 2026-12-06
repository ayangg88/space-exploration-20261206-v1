/* Starfall Survey — tiny ship sounds, synthesized, no audio files.
   One job: a blip for a pickup, a chime for a discovery, a low hum for a scan. */
'use strict';
window.Starfall = window.Starfall || {};

Starfall.createAudio = function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, when) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  return {
    toggleMute: function () {
      muted = !muted;
      // Muting suspends the context too, so a muted game stays silent and idle.
      if (ctx) { if (muted) ctx.suspend(); else ctx.resume(); }
      return muted;
    },
    isMuted: function () { return muted; },
    pickup: function () { tone(880, 0.12, 'sine', 0.06); tone(1318, 0.14, 'sine', 0.05, 0.06); },
    scanStart: function () { tone(420, 0.5, 'triangle', 0.045); },
    discovery: function () {
      tone(523, 0.22, 'sine', 0.08);
      tone(659, 0.22, 'sine', 0.08, 0.12);
      tone(784, 0.4, 'sine', 0.09, 0.24);
    },
    dock: function () { tone(392, 0.18, 'triangle', 0.06); tone(523, 0.3, 'triangle', 0.06, 0.14); },
    alarm: function () { tone(220, 0.25, 'sawtooth', 0.05); tone(180, 0.3, 'sawtooth', 0.05, 0.2); },
    win: function () {
      tone(523, 0.3, 'sine', 0.08);
      tone(659, 0.3, 'sine', 0.08, 0.16);
      tone(784, 0.3, 'sine', 0.08, 0.32);
      tone(1046, 0.6, 'sine', 0.09, 0.48);
    },
  };
};

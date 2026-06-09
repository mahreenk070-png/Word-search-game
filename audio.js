/**
 * audio.js — Lightweight Web Audio API sound effects
 */

let _audioCtx = null;

function _getCtx() {
  if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return _audioCtx;
}

/**
 * Play a simple oscillator beep.
 * @param {number} freq   - Frequency in Hz
 * @param {number} dur    - Duration in seconds
 * @param {string} type   - OscillatorType ('sine' | 'triangle' | 'square')
 * @param {number} gain   - Peak gain (0–1)
 */
function beep(freq, dur, type = 'sine', gain = 0.12) {
  if (!state.soundOn) return;
  try {
    const ctx = _getCtx();
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    vol.gain.setValueAtTime(gain, ctx.currentTime);
    vol.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (_) {
    // silently ignore if audio is not available
  }
}

/* ── Public sound presets ── */

function playSelect()  { beep(600, 0.04, 'sine', 0.06); }

function playFound() {
  beep(440, 0.08);
  setTimeout(() => beep(660, 0.12), 80);
  setTimeout(() => beep(880, 0.18), 160);
}

function playHint()    { beep(300, 0.10, 'triangle', 0.08); }

function playWin() {
  [440, 550, 660, 880].forEach((f, i) =>
    setTimeout(() => beep(f, 0.20), i * 80)
  );
}

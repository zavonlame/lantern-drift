// audio.js — tiny WebAudio chimes: scan ping, discovery bell, station clunk.
let ctx = null;
function tone(freq, dur, type, gain, slideTo) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* sound is a garnish, never a gate */ }
}
export const sfx = {
  scan: () => tone(880, 0.5, 'sine', 0.08, 1760),
  wonder: () => { tone(659, 0.7, 'triangle', 0.12); setTimeout(() => tone(988, 0.9, 'triangle', 0.12), 140); },
  survey: () => tone(523, 0.35, 'triangle', 0.1, 784),
  sail: () => tone(196, 0.8, 'sawtooth', 0.04, 392),
  clunk: () => tone(110, 0.25, 'square', 0.07, 70),
};

// BGM。オリジナル曲を、読み込み中に3つの重なり（低音・太鼓・旋律）として作り終える。
// 遊んでいる間は音量を変えるだけなので軽い。
const BPM = 132, BEAT = 60 / BPM, BARS = 8, LEN = BARS * 4 * BEAT, RATE = 32000;
const hz = n => 440 * 2 ** ((n - 69) / 12);
const CH = [[47, 62, 66, 71], [43, 62, 67, 71], [50, 62, 66, 69], [45, 61, 64, 69], [47, 62, 66, 71], [43, 62, 67, 71], [45, 61, 64, 69], [45, 61, 64, 73]];
// 旋律 [拍, 音, 長さ]
const TUNE = [[0, 71, 1.5], [1.5, 74, .5], [2, 78, 2], [4, 76, 1], [5, 74, .5], [5.5, 71, 2], [8, 69, 1.5], [9.5, 74, .5], [10, 78, 1.5], [11.5, 81, .5], [12, 76, 3.5],
  [16, 78, 1.5], [17.5, 79, .5], [18, 78, 1], [19, 74, 1], [20, 79, 1.5], [21.5, 78, .5], [22, 76, 1], [23, 74, 1], [24, 73, 1.5], [25.5, 76, .5], [26, 81, 2], [28, 80, .5], [28.5, 81, .5], [29, 83, .5], [29.5, 85, 2]];

function kit(sec) {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new AC(1, Math.ceil(sec * RATE), RATE), out = c.createDynamicsCompressor(); out.connect(c.destination);
  const nb = c.createBuffer(1, RATE, RATE), d = nb.getChannelData(0); for (let i = 0; i < RATE; i++) d[i] = Math.random() * 2 - 1;
  const env = (t, a, peak, dur) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); g.connect(out); return g; };
  const noise = (t, type, f, q, peak, dur) => { const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = nb; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(env(t, .002, peak, dur)); s.start(t, t % .7); s.stop(t + dur); };
  const osc = (t, type, f, dur, dest, det = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(dest); o.start(t); o.stop(t + dur); return o; };
  return {
    c, noise,
    kick(t, v = .9) { const o = osc(t, 'sine', 150, .32, env(t, .002, v, .3)); o.frequency.exponentialRampToValueAtTime(46, t + .11); },
    tom(t, f, v = .6) { const o = osc(t, 'sine', f * 1.7, .5, env(t, .002, v, .45)); o.frequency.exponentialRampToValueAtTime(f, t + .09); noise(t, 'lowpass', 700, .7, v * .3, .12); },
    clap(t, v = .4) { for (const k of [0, .012, .026]) noise(t + k, 'bandpass', 1500, 1.1, v, .05); noise(t + .03, 'bandpass', 1300, .8, v * .7, .17); },
    bass(t, n, dur, v = .4) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(190, t + dur); f.connect(env(t, .005, v, dur)); osc(t, 'sawtooth', hz(n - 12), dur, f); osc(t, 'square', hz(n - 12), dur, f, 6); },
    brass(t, n, dur, v = .16) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(3000, t + .06); f.frequency.exponentialRampToValueAtTime(1100, t + dur); f.connect(env(t, .022, v, dur + .12)); for (const k of [-8, 0, 7]) osc(t, 'sawtooth', hz(n), dur + .12, f, k); },
    cymbal(t, v = .25, dur = 1.6) { noise(t, 'highpass', 5200, .5, v, dur); }
  };
}
async function render(sec, tail, fn) {
  const k = kit(sec + tail); fn(k);
  const b = await new Promise((ok, ng) => { k.c.oncomplete = e => ok(e.renderedBuffer); const p = k.c.startRendering(); p?.then?.(ok, ng); });
  if (!tail) return b;
  const n = Math.floor(sec * RATE), src = b.getChannelData(0), loop = k.c.createBuffer(1, n, RATE), d = loop.getChannelData(0); // 余韻を頭に重ね、つなぎ目をなくす
  for (let i = 0; i < n; i++) d[i] = src[i] + (n + i < src.length ? src[n + i] : 0);
  return loop;
}

export async function composeMusic() {
  const each = fn => { for (let b = 0; b < BARS; b++) fn(b, b * 4 * BEAT, CH[b]); };
  const [low, drums, lead, win, lose] = await Promise.all([
    render(LEN, 1, k => each((b, t, c) => {
      for (let i = 0; i < 8; i++) { k.bass(t + i * BEAT / 2, c[0] + (i === 7 ? 7 : i === 3 ? 12 : 0), .2, i % 2 ? .2 : .34); k.noise(t + i * BEAT / 2, 'highpass', 7500, .7, i % 2 ? .07 : .03, .05); }
      for (let i = 0; i < 4; i++) k.kick(t + i * BEAT, .5);
    })),
    render(LEN, 1.8, k => each((b, t) => {
      for (const i of [0, 2, 2.5]) k.kick(t + i * BEAT, .9); for (const i of [1, 3]) k.clap(t + i * BEAT, .42);
      for (let i = 0; i < 16; i++) k.noise(t + i * BEAT / 4, 'highpass', 8200, .7, i % 4 === 2 ? .15 : .06, i % 4 === 2 ? .09 : .035);
      for (const [i, f] of [[0, 72], [.75, 72], [1.5, 96], [2.75, 72], [3.5, 96]]) k.tom(t + i * BEAT, f, .42);
      if (b % 4 === 3) for (let i = 0; i < 8; i++) k.tom(t + (2 + i / 4) * BEAT, 170 - i * 11, .3 + i * .05);
      if (b % 4 === 0) k.cymbal(t);
    })),
    render(LEN, 1.4, k => { each((b, t, c) => { for (const i of [0, .75, 1.5, 3]) for (const n of c.slice(1)) k.brass(t + i * BEAT, n, i === 0 ? .3 : .17, .062); }); for (const [b, n, d] of TUNE) k.brass(b * BEAT, n, d * BEAT * .92, .17); }),
    render(2.9, 0, k => { for (const [t, ns, d] of [[0, [62, 66, 69], .16], [.17, [62, 66, 69], .16], [.34, [64, 69, 73], .3], [.68, [66, 69, 74, 78], 1.7]]) for (const n of ns) k.brass(t, n, d, .14); for (const t of [0, .17, .34, .68]) { k.kick(t, .7); k.tom(t, 98, .4); } k.cymbal(.68, .3, 2); }),
    render(1.5, 0, k => { for (const [t, ns] of [[0, [59, 62, 65]], [.28, [57, 60, 63]]]) for (const n of ns) k.brass(t, n, t ? .8 : .2, .1); k.tom(0, 70, .5); k.tom(.28, 58, .6); })
  ]);
  return { stems: [low, drums, lead], win, lose };
}

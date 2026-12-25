// 効果音は読み込み画面の間にすべて波形まで作り終える（通信も、遊んでいる間の計算もない）。
let ctx = null, master = null, muted = false;
const buf = {}, live = new Set();
try { muted = localStorage.getItem('yarinage.muted') === '1'; } catch {}

function make(name, sec, fn) {
  const r = ctx.sampleRate, n = Math.floor(sec * r), b = ctx.createBuffer(1, n, r), d = b.getChannelData(0);
  const st = { lp: 0, bp: 0, bv: 0, ph: 0 };
  for (let i = 0; i < n; i++) {
    const t = i / r, edge = Math.min(1, t / .002, (sec - t) / .01);
    d[i] = fn(t, Math.random() * 2 - 1, st, r) * edge;
  }
  buf[name] = b;
}
// 共振フィルター
function band(st, x, f, q, r) {
  const k = 2 * Math.sin(Math.PI * Math.min(f, r / 7) / r);
  st.bp += k * st.bv; const hp = x - st.bp - st.bv / q; st.bv += k * hp;
  return st.bv;
}
const TAU = Math.PI * 2, tone = (f, t) => Math.sin(TAU * f * t);

export function loadAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain(); master.gain.value = muted ? 0 : .8; master.connect(ctx.destination);
    make('step', .13, (t, n, s) => { s.lp += (n - s.lp) * .14; return (s.lp * 1.6 + tone(95 - 220 * t, t) * .7) * Math.exp(-t * 38); });
    make('throw', .4, (t, n, s, r) => band(s, n, 500 + 2600 * t, 2.2, r) * .5 * Math.sin(Math.PI * t / .4) ** 2);
    make('skid', 1.3, (t, n, s, r) => {
      s.ph += (2150 - 700 * t + 90 * Math.sin(t * 71)) / r;
      const chirp = Math.sin(TAU * s.ph) * (.5 + .5 * Math.sin(t * 190)) * .22;
      return (chirp + band(s, n, 1900 - 500 * t, 3, r) * .22) * Math.exp(-t * 1.5);
    });
    make('thud', .5, (t, n, s) => { s.lp += (n - s.lp) * .08; return (tone(72 - 40 * t, t) + s.lp * 2.2) * Math.exp(-t * 15) + tone(27, t) * tone(210, t) * .16 * Math.exp(-t * 7); });
    make('good', .7, t => (tone(660, t) * Math.exp(-t * 6) + (t > .13 ? tone(990, t) * Math.exp(-(t - .13) * 5) : 0)) * .28);
    make('foul', .6, t => (Math.sign(tone(174, t)) * .13 + tone(174, t) * .2 + tone(130, t) * .22) * Math.exp(-t * 3.5));
    make('tap', .06, t => tone(520, t) * .25 * Math.exp(-t * 60));
  } catch { ctx = null; }
}

/** 指で触れたときに呼ぶ。ブラウザは触れるまで音を鳴らせない */
export function wake() { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); }

export function play(name, vol = 1, rate = 1) {
  if (!ctx || muted || ctx.state !== 'running' || !buf[name]) return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buf[name]; s.playbackRate.value = rate; g.gain.value = vol;
  s.connect(g).connect(master); live.add(s);
  s.onended = () => { live.delete(s); s.disconnect(); g.disconnect(); };
  s.start();
}
export function stopAll() { for (const s of live) try { s.stop(); } catch {} }
export const isMuted = () => muted;
export function setMuted(m) {
  muted = m; if (master) master.gain.value = m ? 0 : .8;
  try { localStorage.setItem('yarinage.muted', m ? '1' : '0'); } catch {}
}

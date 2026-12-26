// 効果音は読み込み画面の間にすべて波形まで作り終える（通信も、遊んでいる間の計算もない）。
import { composeMusic } from './music.js';
let music = null, players = null;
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

export async function loadAudio() {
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
    make('heart', .42, t => (tone(58 - 30 * t, t) * Math.exp(-t * 20) + (t > .16 ? tone(50 - 24 * (t - .16), t - .16) * Math.exp(-(t - .16) * 22) * .75 : 0)) * 1.1);
    // 観客：手拍子、歓声、ため息
    const hits = Array.from({ length: 30 }, () => [.004 + (Math.random() + Math.random()) * .045, .4 + Math.random() * .6]);
    make('clap', .3, (t, n, s, r) => { let e = 0; for (const [a, v] of hits) if (t > a) e += v * Math.exp(-(t - a) * 110); return band(s, n, 1500, 1.4, r) * Math.min(1.6, e * .3); });
    make('cheer', 2.6, (t, n, s, r) => { s.lp += (Math.abs(Math.sin(t * 23) * Math.sin(t * 37 + 1)) - s.lp) * .002; return (band(s, n, 1050 + 250 * Math.sin(t * 5), 1.6, r) * (.35 + .5 * s.lp) + (Math.random() < .004 ? n * .35 : 0)) * Math.min(1, t / .16) * Math.exp(-Math.max(0, t - .9) * 1.5); });
    const voices = Array.from({ length: 12 }, () => [105 + Math.random() * 130, Math.random()]);
    make('groan', 1.3, (t, n, s, r) => { let v = 0; for (const [f, p] of voices) v += ((f * (t - .13 * t * t) + p) % 1) - .5; return band(s, v * .3 + n * .12, 620 - 170 * t, 2, r) * .5 * Math.min(1, t / .12) * Math.exp(-Math.max(0, t - .35) * 3.2); });
    make('gold', 1.5, t => { let v = 0; [784, 988, 1175, 1568, 2349].forEach((f, i) => { const u = t - i * .075; if (u > 0) v += (tone(f, u) + .4 * tone(f * 2.01, u)) * Math.exp(-u * 4.2); }); return v * .15; });
    // 大会ごとの環境音：雨、波
    make('rain', 3, (t, n, s, r) => band(s, n, 3200, .7, r) * .3 + (Math.random() < .0025 ? n * .4 : 0));
    make('waves', 6, (t, n, s, r) => band(s, n, 520 + 500 * Math.sin(Math.PI * t / 6) ** 2, .7, r) * .5 * Math.sin(Math.PI * t / 6) ** 2);
    make('air', 2, (t, n, s, r) => band(s, n, 620, .8, r) * .5);
    make('tap', .06, t => tone(520, t) * .25 * Math.exp(-t * 60));
  } catch { ctx = null; return; }
  try { music = await composeMusic(); buf.win = music.win; buf.lose = music.lose; } catch (e) { console.warn('BGM', e); }
}

/** BGMの重なり方。[低音, 太鼓, 旋律] の音量と、曲の速さ */
export function mix(low, drums, lead, fade = .25, rate = 1) {
  if (!ctx || !music || ctx.state !== 'running') return;
  if (!players) {
    if (!(low + drums + lead)) return;
    const at = ctx.currentTime + .05;
    players = music.stems.map(b => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g).connect(master); s.start(at); return { s, g }; });
  }
  const t = ctx.currentTime; players.forEach((p, i) => { p.g.gain.setTargetAtTime([low, drums, lead][i], t, fade); p.s.playbackRate.setTargetAtTime(rate, t, .3); });
}
/** 画面を離れたら全部止め、戻ったら続きから鳴らす */
export function sleep(on) { if (!ctx) return; if (on) ctx.suspend().catch(() => {}); else if (players || air) ctx.resume().catch(() => {}); }

let amb = null, ambName = '';
/** 環境音。'' で止める */
export function ambience(name) {
  if (!ctx || name === ambName || (name && ctx.state !== 'running')) return;
  if (amb) { const { s, g } = amb; g.gain.setTargetAtTime(0, ctx.currentTime, .15); s.stop(ctx.currentTime + 1); amb = null; }
  ambName = name; if (!name) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[name]; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(.5, ctx.currentTime, .4); s.connect(g).connect(master); s.start(); amb = { s, g };
}

let air = null;
/** 風の音。k は 0〜1 */
export function wind(k) {
  if (!ctx || ctx.state !== 'running') return;
  if (!air) {
    if (k <= 0) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf.air; s.loop = true; f.type = 'lowpass'; g.gain.value = 0; s.connect(f).connect(g).connect(master); s.start(); air = { s, f, g };
  }
  const t = ctx.currentTime; air.g.gain.setTargetAtTime(k * k * .55, t, .06); air.f.frequency.setTargetAtTime(350 + 2600 * k, t, .08);
}

/** 指で触れたときに呼ぶ。ブラウザは触れるまで音を鳴らせない */
export function wake(then) { if (!ctx) return; if (ctx.state !== 'running') ctx.resume().then(() => then?.()).catch(() => {}); else then?.(); }

export function play(name, vol = 1, rate = 1) {
  if (!ctx || muted || ctx.state !== 'running' || !buf[name]) return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buf[name]; s.playbackRate.value = rate; g.gain.value = vol;
  s.connect(g).connect(master); live.add(s);
  s.onended = () => { live.delete(s); s.disconnect(); g.disconnect(); };
  s.start();
}
export function stopAll() { wind(0); for (const s of live) try { s.stop(); } catch {} }
export const isMuted = () => muted;
export function setMuted(m) {
  muted = m; if (master) master.gain.value = m ? 0 : .8;
  try { localStorage.setItem('yarinage.muted', m ? '1' : '0'); } catch {}
}

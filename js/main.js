import { TUNE, runAt, slideAt, spearAt, judge } from './physics.js';
import { strings, LANGS, GAME_URL, detect, isRtl, ltr } from './i18n.js';
import * as snd from './audio.js';

const $ = id => document.getElementById(id);
const mobile = matchMedia('(hover: none), (pointer: coarse)').matches;
const metres = d => ltr(d.toFixed(2) + 'm');
const cm = n => ltr(n >= 100 ? (n / 100).toFixed(2) + 'm' : n + 'cm');
let lang = detect(), t = strings[lang], world = null;

/* ---- 文言 ---- */
function applyLang(l) {
  lang = l; t = strings[l];
  document.documentElement.lang = l; document.documentElement.dir = isRtl(l) ? 'rtl' : 'ltr';
  document.title = t.title;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  for (const e of document.querySelectorAll('[data-label]')) e.setAttribute('aria-label', t[e.dataset.label]);
  if (!world) $('start').textContent = t.loading;
}
$('lang').append(...LANGS.map(l => new Option(strings[l].name, l)));
$('lang').value = lang;
$('lang').onchange = e => { applyLang(e.target.value); try { localStorage.setItem('yarinage.lang', lang); } catch {} };
if (mobile) $('pc').remove(); // スマホにはPCの操作を載せない
applyLang(lang);

/* ---- 画面の切り替え ---- */
const SCREENS = ['titleScreen', 'howScreen', 'throwScreen', 'resultScreen'];
function show(id, focus) {
  for (const s of SCREENS) $(s).hidden = s !== id;
  $('hud').hidden = !!id;
  if (focus && !mobile) $(focus).focus({ preventScroll: true });
}

/* ---- 1投の状態 ---- */
// title → ready → run → slide → flag → land → panel
let state = 'title', throws = [], raf = 0, last = 0;
let t0 = 0, phase = 0, stepN = 0, shot = null, clock = 0, wall = 0, pressed = null;
let slow = 0, frames = 0, beat = 0;

const still = { x: TUNE.startX, phase: 0, v: 0, brace: 0, wobble: 0, throwK: 0, held: true, time: 0 };
const put = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
// 速くなるほど、カメラが低く近くなり、視野が広がる
function runCam(x, v) {
  const k = Math.min(1, v / 7) ** 1.5, bob = k * Math.sin(phase * 2) * .035;
  world.look(x - 5.1 + 1.75 * k, 2.15 - .95 * k + bob, 2.75 - .95 * k, x + 3.2, .95 - .05 * k + bob * .5, -.3 - .1 * k, 52 + 24 * k);
  world.streaks(x - 2, 1.3, .6, (v - 3.4) / 3.2, .3 + v * .16);
}

function drawIdle(title) {
  world.setSkid(0, 0); world.setFlag(null, 0); world.streaks(0, 0, 0, 0, 0);
  if (title) {
    world.pose({ ...still, x: -4, v: 6.4, phase: 1.2 });
    world.look(-6.6, .75, 3.1, -3.9, 1.32, -.2, 46);
  } else { world.pose(still); runCam(TUNE.startX, 0); }
  world.render();
}
function goTitle() { state = 'title'; stop(); show('titleScreen', 'start'); drawIdle(true); }
function newGame() { throws = []; ready(); }
function ready() {
  if (frames > 40 && slow / frames > .021) world.lighten(); // 平均でおよそ48コマ/秒を下回ったら軽くする
  slow = frames = 0;
  state = 'ready'; shot = null; pressed = null; phase = 0; stepN = 0; stop();
  show(null); $('hud').dataset.mode = 'ready';
  put('count', `${throws.length + 1} / 3`); put('big', t.hold); put('small', '');
  drawIdle(false);
}
function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function stop() { cancelAnimationFrame(raf); raf = 0; snd.wind(0); }

/* ---- 入力：押した時刻と離した時刻をそのまま使い、画面のコマ数に左右されないようにする ---- */
const stamp = e => { const n = performance.now(); return e.timeStamp > 0 && Math.abs(n - e.timeStamp) < 250 ? e.timeStamp : n; };
function press(id, time) {
  if (state !== 'ready' || pressed !== null) return;
  snd.wake(); pressed = id; t0 = time; state = 'run'; $('hud').dataset.mode = 'run'; put('big', ''); start();
}
function release(id, time) {
  if (pressed !== id) return;
  pressed = null; if (state !== 'run') return;
  const p = runAt(Math.max(0, (time - t0) / 1000));
  if (p.x >= 0) return overrun();
  if (p.v < TUNE.minSpeed) return ready(); // うっかり触れただけなら1投に数えない
  launch(p.x, p.v, true);
}
// 着信などで操作が途切れたら、1投に数えずにやり直す
function abort(id) { if (state === 'run' && (id === undefined || pressed === id)) ready(); }
function overrun() { // 離さないまま線に届いた
  let lo = 0, hi = 60; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; runAt(m).x < 0 ? lo = m : hi = m; }
  launch(0, runAt(lo).v, false);
}
function launch(x, v, thrown) {
  shot = { x, v, thrown, ...judge(x, v), crossed: false };
  state = 'slide'; clock = wall = 0; $('hud').dataset.mode = 'slide'; put('small', '');
  snd.wind(0); world.streaks(0, 0, 0, 0, 0); beat = .5; if (thrown) snd.play('throw', .9);
  snd.play('skid', .8, .75);
}
const stage = $('stage');
stage.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('button, select, .screen')) return;
  e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch {}
  press(e.pointerId, stamp(e));
});
addEventListener('pointerup', e => release(e.pointerId, stamp(e)));
addEventListener('pointercancel', e => abort(e.pointerId));
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.code !== 'Space' || (state !== 'ready' && state !== 'run' && state !== 'slide')) return;
  e.preventDefault(); if (!e.repeat) press('key', stamp(e));
});
addEventListener('keyup', e => { if (e.code === 'Space') { if (pressed === 'key') e.preventDefault(); release('key', stamp(e)); } });
addEventListener('blur', () => abort());
document.addEventListener('visibilitychange', () => { if (document.hidden) { abort(); snd.stopAll(); } });

/* ---- 毎コマ ---- */
function frame(now) {
  raf = requestAnimationFrame(frame);
  const raw = Math.max(0, (now - last) / 1000), dt = Math.min(raw, .05); last = now;
  if (raw < .2) { slow += raw; frames++; }
  if (state === 'run') doRun(now, dt); else if (state === 'slide') doSlide(dt); else if (state === 'flag') doFlag(dt); else if (state === 'land') doLand(dt);
  if (raf) world.render();
}

function doRun(now, dt) {
  const p = runAt(Math.max(0, (now - t0) / 1000));
  if (p.x >= 0) { overrun(); return doSlide(0); }
  phase += dt * p.v / (.62 + .16 * p.v) * Math.PI;
  const n = Math.floor(phase / Math.PI);
  if (n > stepN) { stepN = n; snd.play('step', .35 + p.v * .08, .9 + p.v * .03 + (n & 1) * .05); }
  world.pose({ ...still, x: p.x, v: p.v, phase }); runCam(p.x, p.v);
  snd.wind(Math.min(1, p.v / 7)); put('small', ltr(p.v.toFixed(1) + ' m/s'));
}

const sway = v => Math.max(0, 1 - v / 3.2); // 止まる寸前に前へよろける
function poseShot(x, v, wob) {
  world.pose({ x, v, phase, brace: wall / .22, wobble: wob, throwK: shot.thrown ? Math.max(.01, wall / .26) : 0, held: !shot.thrown, time: wall });
  world.setSkid(shot.x, x);
}
function toeCam(x, v, k) {
  const d = 1.05 + Math.min(1, v / 6) * .95;
  world.look(x - .62 * d, .3 + .24 * d, .92 * d + .1, x + .03, .2, .03, 42, k);
}
function flySpear(time) {
  if (!shot.thrown) return;
  const s = spearAt(shot.x, shot.flight, time);
  world.placeSpear(s.x, s.y, s.pitch, Math.sin(time * 75) * .008);
}

function doSlide(dt) {
  wall += dt;
  let s = slideAt(shot.x, shot.v, clock);
  const k = Math.min(1, s.v / 2.5);
  clock += dt * (TUNE.slowMotionEnd + (TUNE.slowMotion - TUNE.slowMotionEnd) * k);
  s = slideAt(shot.x, shot.v, clock);
  const x = s.done ? shot.stopX : s.x;
  poseShot(x, s.v, sway(s.v)); flySpear(wall);
  if (wall > beat) { beat += .62; snd.play('heart', .9); } // 滑っている間は鼓動だけが聞こえる
  toeCam(x, s.v, 1 - Math.exp(-dt * 16));
  if (x >= 0 && !shot.crossed) { shot.crossed = true; $('hud').dataset.mode = 'foul'; snd.play('foul', .9); }
  const c = Math.max(1, Math.ceil(Math.abs(x) * 100 - 1e-9));
  put('big', s.done ? gapText(shot) : (x >= 0 ? t.over : t.toLine).replace('{n}', cm(c)));
  if (s.done) { state = 'flag'; clock = 0; if (!shot.foul) { $('hud').dataset.mode = 'safe'; snd.play('good', .8); } }
}
const gapText = r => (r.foul ? t.over : t.toLine).replace('{n}', cm(r.gapCm));

function doFlag(dt) {
  wall += dt; clock += dt;
  poseShot(shot.stopX, 0, Math.max(0, 1 - clock / .7)); flySpear(wall);
  world.setFlag(shot.foul ? 'red' : 'white', (clock - .25) / .25);
  if (clock < .4) toeCam(shot.stopX, 0, 1 - Math.exp(-dt * 10)); // 止まったつま先を一拍見せる
  else world.look(-2.7, 1.55, 3.9, .5, 1.15, -1.4, 54, 1 - Math.exp(-dt * 11));
  if (clock > (shot.foul ? 1.15 : 1.35)) {
    if (shot.foul) return finish();
    state = 'land'; clock = Math.max(0, shot.flight.time - 1.45); shot.stuck = 0; $('hud').dataset.mode = 'land'; put('big', '');
  }
}

function doLand(dt) {
  clock += dt;
  const f = shot.flight, x = shot.x + f.range, s = spearAt(shot.x, f, clock);
  if (clock < f.time) { // 槍のすぐ後ろを、いっしょに飛ぶ
    const near = Math.max(0, 1 - (f.time - clock) / .5);
    world.look(s.x - 4.6 + near * .6, Math.max(1.15, s.y + .55), 1.5 + near * .9, s.x + .5, Math.max(.6, s.y - .75), .2, 66);
    world.streaks(s.x - 4, s.y + .3, .8, .9, 1.6); snd.wind(.85);
    world.placeSpear(s.x, s.y, s.pitch, Math.sin(clock * 75) * .008);
    return put('big', metres(Math.max(0, s.x)));
  }
  world.look(x - 4.9, 1.75, 2.8, x - .3, .7, .2, 50, shot.stuck ? 1 - Math.exp(-dt * 7) : .35);
  if (!shot.stuck) { snd.wind(0); world.streaks(0, 0, 0, 0, 0); shot.stuck = 1; snd.play('thud'); put('big', metres(shot.distance)); $('hud').dataset.mode = 'mark'; }
  const e = clock - f.time;
  world.placeSpear(x + .1, -.12, s.pitch, Math.sin(e * 60) * .05 * Math.exp(-e * 5));
  if (e > .95) finish();
}

/* ---- 結果 ---- */
function finish() {
  stop(); world.render(); state = 'panel';
  throws.push(shot);
  if (throws.length < 3) return showThrow();
  showResult();
}
function showThrow() {
  const s = $('throwScreen'); s.dataset.foul = shot.foul;
  put('tMain', shot.foul ? t.foul : metres(shot.distance)); put('tGap', gapText(shot));
  $('tBest').hidden = shot.foul || throws.length < 2 || bestOf() !== shot;
  put('tCount', `${throws.length} / 3`); show('throwScreen', 'next');
}
const bestOf = () => throws.filter(r => !r.foul).sort((a, b) => b.distance - a.distance)[0];
function showResult() {
  const b = bestOf();
  put('rMain', b ? metres(b.distance) : t.noRecord); put('rGap', b ? gapText(b) : ''); $('rLabel').hidden = !b;
  $('rList').replaceChildren(...throws.map(r => {
    const li = document.createElement('li'), d = document.createElement('b'), g = document.createElement('span');
    d.textContent = r.foul ? t.foul : metres(r.distance); g.textContent = gapText(r); li.append(d, g);
    li.className = r.foul ? 'foul' : r === b ? 'best' : ''; return li;
  }));
  put('toast', ''); show('resultScreen', 'again');
}
function shareText() {
  const b = bestOf();
  const s = (b ? t.shareText.replace('{d}', metres(b.distance)).replace('{n}', cm(b.gapCm)) : t.shareFoul) + ' #techgym';
  return isRtl(lang) ? s : s.replace(/[\u2066\u2069]/g, '');
}
async function share() {
  const text = shareText();
  if (navigator.share) {
    try { return await navigator.share({ text, url: GAME_URL }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const all = text + '\n' + GAME_URL;
  try { await navigator.clipboard.writeText(all); } catch {
    const a = document.createElement('textarea'); a.value = all; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
    const ok = document.execCommand('copy'); a.remove(); if (!ok) return put('toast', all);
  }
  put('toast', t.copied);
}

const click = (id, fn) => { $(id).onclick = () => { snd.wake(); snd.play('tap'); fn(); }; };
click('start', newGame); click('how', () => show('howScreen', 'back')); click('back', () => show('titleScreen', 'start'));
click('next', ready); click('again', newGame); click('home', goTitle); click('share', share);
const soundIcon = () => $('sound').setAttribute('aria-pressed', String(!snd.isMuted()));
$('sound').onclick = () => { snd.setMuted(!snd.isMuted()); snd.wake(); soundIcon(); $('sound').blur(); }; soundIcon();
addEventListener('resize', () => {
  if (!world) return; world.resize();
  if (state === 'title') drawIdle(true); else if (state === 'ready') drawIdle(false); else if (state === 'panel') world.render();
});

/* ---- 読み込み：音と3Dの準備がすべて終わってから「はじめる」を押せるようにする ---- */
(async () => {
  try {
    const [{ createWorld }] = await Promise.all([import('./scene.js'), new Promise(r => setTimeout(() => { snd.loadAudio(); r(); }, 0))]);
    const w = createWorld($('view'), mobile);
    world = w; drawIdle(false); drawIdle(true); // 1度描いて、走り出しの引っかかりをなくす
    $('view').addEventListener('webglcontextlost', () => location.reload());
    $('start').dataset.t = 'start'; $('start').textContent = t.start; $('start').disabled = false; state = 'title';
  } catch (e) { console.error(e); $('start').textContent = t.loadError; }
})();

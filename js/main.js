import { TUNE, runAt, slideAt, spearAt, judge } from './physics.js';
import { readFlick } from './flick.js';
import { strings, LANGS, GAME_URL, detect, isRtl, ltr } from './i18n.js';
import { decode, link, drawCard } from './challenge.js';
import { MEETS, CITY, guided, tuneOf, windOf, dayKey, dailyOf, progress, record, todays, useDaily, addPhoto } from './meets.js';
import * as ads from './ads.js';
import * as snd from './audio.js';

const $ = id => document.getElementById(id);
const mobile = matchMedia('(hover: none), (pointer: coarse)').matches;
const metres = d => ltr(d.toFixed(2) + 'm');
const cm = n => ltr(n >= 100 ? (n / 100).toFixed(2) + 'm' : n + 'cm');
let lang = detect(), t = strings[lang], world = null;
let rival = decode(location.search), card = null; // 挑まれている記録と、送る絵
// 遊び方の種類。kind: 'meet'（大会）、'daily'（今日の1投）、'rival'（挑戦状）
let mode = { kind: 'meet', meet: CITY }, tune = tuneOf(CITY), total = 3, streak = 0;
const REDO_MAX = 2; // 広告を見て投げ直せる回数（1ゲーム）
let redos = 0, held = null, busy = false;

/* ---- 文言 ---- */
function applyLang(l) {
  lang = l; t = strings[l];
  document.documentElement.lang = l; document.documentElement.dir = isRtl(l) ? 'rtl' : 'ltr';
  document.title = t.title;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t[e.dataset.t];
  for (const e of document.querySelectorAll('[data-label]')) e.setAttribute('aria-label', t[e.dataset.label]);
  $('dare').hidden = !rival; if (rival) { $('dareMain').textContent = metres(rival.distance); $('dareGap').textContent = gapText(rival); }
  $('privacy').href = 'https://techgym.jp/privacy-policy' + (l === 'ja' ? '/' : '-en/');
  if (!world) $('start').textContent = t.loading;
}
$('lang').append(...LANGS.map(l => new Option(strings[l].name, l)));
$('lang').value = lang;
$('lang').onchange = e => { applyLang(e.target.value); if (world && state === 'title') drawIdle(true); try { localStorage.setItem('yarinage.lang', lang); } catch {} };
if (mobile) $('pc').remove(); // スマホにはPCの操作を載せない
applyLang(lang);

// 横に持ったスマホ：画面いっぱいを使い、槍とつま先を左右に分ける（条件は style.css と同じ）
const wide = matchMedia('(orientation: landscape) and (max-height: 500px)');

/* ---- 画面の切り替え ---- */
const SCREENS = ['titleScreen', 'meetScreen', 'howScreen', 'throwScreen', 'resultScreen', 'pauseScreen'], BANNER = ['titleScreen', 'meetScreen', 'howScreen', 'resultScreen', 'pauseScreen'];
function show(id, focus) {
  for (const s of SCREENS) $(s).hidden = s !== id;
  $('hud').hidden = !!id; ads.setBanner(BANNER.includes(id));
  if (focus && !mobile) $(focus).focus({ preventScroll: true });
}

/* ---- 1投の状態 ---- */
// title → ready → run → slide → flag → panel（槍は slide と flag の間、上の画面で飛んでいる）
let state = 'title', throws = [], raf = 0, last = 0;
let t0 = 0, phase = 0, stepN = 0, shot = null, clock = 0, wall = 0, pressed = null;
let angle = TUNE.weakAngle, wind = 0, trail = [], lastMark = null, split = 0;
let slow = 0, frames = 0, beat = 0, clapAt = -1e9;

const still = { x: TUNE.startX, phase: 0, v: 0, brace: 0, wobble: 0, throwK: 0, held: true, time: 0, tilt: 30 };
const put = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s; };
// 速くなるほど、カメラが低く近くなり、視野が広がる
function runCam(x, v) {
  const k = Math.min(1, v / 7) ** 1.5, bob = k * Math.sin(phase * 2) * .035;
  world.look(x - 5.1 + 1.75 * k, 2.15 - .95 * k + bob, 2.75 - .95 * k, x + 3.2, .95 - .05 * k + bob * .5, -.3 - .1 * k, 52 + 24 * k);
  world.streaks(x - 2, 1.3, .6, (v - 3.4) / 3.2, .3 + v * .16);
}

function drawIdle(title) {
  split = 0; world.wind(title ? 1.5 : wind, performance.now() / 1000); world.setMark(title || !guided(mode.meet) ? null : lastMark);
  world.setSkid(0, 0); world.setFlag(null, 0); world.streaks(0, 0, 0, 0, 0);
  if (title) {
    world.pose({ ...still, x: -4, v: 6.4, phase: 1.2 });
    if (wide.matches) { const k = document.documentElement.dir === 'rtl' ? -.9 : .75; world.look(-6.6, .75, 3.1, -3.9 + k, 1.5, -.2 + k * .85, 46); } // ボタンの反対側に選手を置く
    else world.look(-6.6, .75, 3.1, -3.9, 1.32, -.2, 46);
  } else { world.pose({ ...still, tilt: angle }); runCam(TUNE.startX, 0); }
  world.render();
}
function goTitle() {
  if (held) { held = null; snd.sleep(false); }
  world.meet(CITY); world.setRival(0); snd.ambience(''); lastMark = null;
  if (rival) { rival = null; const u = new URL(location.href); u.searchParams.delete('c'); history.replaceState(null, '', u); applyLang(lang); }
  state = 'title'; stop(); calm(); show('titleScreen', 'start'); drawIdle(true); }
/** 大会、今日の1投、挑戦状のどれかを始める */
function begin(kind, meet) {
  mode = { kind, meet }; tune = tuneOf(meet); total = kind === 'daily' ? 1 : 3; throws = []; lastMark = null; redos = 0;
  world.meet(meet); const g = goal(); world.setRival(g?.distance, g === rival); ready();
}
const again = () => begin(mode.kind, mode.meet);
/** 越えたい距離。挑戦状なら相手の記録、大会なら通過の線 */
function goal() { return mode.kind === 'meet' ? { distance: MEETS[mode.meet].bar } : mode.kind === 'daily' && rival?.day !== dayKey() ? null : rival; }
function play() { // タイトルの「はじめる」
  if (!rival) return showMeets();
  if (rival.day === dayKey() && !todays()) return daily(); // 今日の1投の挑戦状なら、まず今日の1投で勝負
  withAd(() => begin('rival', rival.meet))();
}
function daily() {
  const d = todays(); if (!d) return withAd(() => begin('daily', dailyOf(dayKey()).meet))();
  redos = 0;
  mode = { kind: 'daily', meet: d.meet }; tune = tuneOf(d.meet); total = 1; streak = d.streak; throws = [d]; // もう投げた日は、その結果を見せる
  if (!d.photo) return showResult();
  const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); throws = [{ ...d, photo: c }]; showResult(); }; im.onerror = () => { throws = [{ ...d, photo: null }]; showResult(); }; im.src = d.photo;
}
function showMeets() {
  const { open, best } = progress();
  $('meetList').replaceChildren(...MEETS.map((m, i) => {
    const b = document.createElement('button'), add = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; b.append(e); };
    b.disabled = i >= open; b.className = best[i] >= m.bar ? 'done' : i === open - 1 ? 'now' : '';
    add('b', t['m' + i]); add('span', t['c' + i]); add('i', t.bar.replace('{n}', ltr(m.bar + 'm')), 'bar'); if (best[i]) add('i', metres(best[i]), 'mine');
    b.onclick = () => { snd.wake(); snd.play('tap'); withAd(() => begin('meet', i))(); }; return b;
  }));
  show('meetScreen', 'meetBack'); $('meetList').querySelector('.now')?.scrollIntoView({ block: 'nearest' });
}
function ready(keepWind = false) {
  if (frames > 40 && slow / frames > .021) world.lighten(); // 平均でおよそ48コマ/秒を下回ったら軽くする
  slow = frames = 0;
  state = 'ready'; shot = null; pressed = null; phase = 0; stepN = 0; stop();
  show(null); $('hud').dataset.mode = 'ready';
  put('count', `${throws.length + 1} / ${total}`); put('big', t.hold); put('small', '');
  put('dist', ''); $('dist').className = ''; $('split').hidden = true;
  angle = TUNE.weakAngle; trail = []; $('hud').dataset.hint = ''; snd.wake(calm);
  world.crowd(false); $('near').hidden = true; const g = goal(); $('goal').hidden = !g; if (g) put('goalNum', metres(g.distance));
  snd.wake(() => snd.ambience({ 2: 'rain', 3: 'waves' }[mode.meet] || ''));
  if (mode.kind === 'daily') wind = dailyOf(dayKey()).wind;
  else if (mode.kind === 'rival') wind = rival.wind; // 挑戦状では、相手と同じ風で投げる
  else if (!keepWind) wind = windOf(mode.meet, Math.random(), Math.random()); // 投げるたびに変わる
  $('windArrow').style.transform = wind < 0 ? 'rotate(180deg)' : ''; put('windNum', ltr(Math.abs(wind).toFixed(1) + ' m/s')); put('windWord', wind < 0 ? t.head : t.tail); showAngle();
  drawIdle(false); start();
}
function showAngle() { put('angleNum', ltr(angle + '°')); $('angleLine').style.transform = `rotate(${-angle}deg)`; $('angle').dataset.low = angle < TUNE.flatBelow; }
function showPower(p) { put('powerNum', ltr(Math.round(p * 100) + '%')); $('powerBar').style.transform = `scaleX(${p})`; }
function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function stop() { cancelAnimationFrame(raf); raf = 0; snd.wind(0); }

/* ---- 入力：押した時刻と離した時刻をそのまま使い、画面のコマ数に左右されないようにする ---- */
const stamp = e => { const n = performance.now(); return e.timeStamp > 0 && Math.abs(n - e.timeStamp) < 250 ? e.timeStamp : n; };
function press(id, time) {
  if (state !== 'ready' || pressed !== null) return;
  snd.wake(); pressed = id; t0 = time; state = 'run'; $('hud').dataset.mode = 'run'; put('big', ''); start();
}
// BGM：待つ間は低音だけ、速くなるほど太鼓と旋律が重なる
const calm = () => snd.mix(.42, 0, 0, .5);
function release(id, time, point) {
  if (pressed !== id) return;
  pressed = null; if (state !== 'run') return;
  const p = runAt(Math.max(0, (time - t0) / 1000));
  if (p.x >= 0) return overrun();
  if (p.v < TUNE.minSpeed) return ready(true); // うっかり触れただけなら1投に数えない
  const f = readFlick(trail, { t: time, ...point });
  if (!f.ok) { // はじいていないので投げない。1投に数えず、はじき方を知らせて走り出しに戻る
    ready(true); put('big', t.flick); $('hud').dataset.hint = 'flick';
    return setTimeout(() => { if (state === 'ready') { put('big', t.hold); $('hud').dataset.hint = ''; } }, 1600);
  }
  angle = Math.max(TUNE.angleMin, Math.min(TUNE.angleMax, f.deg)); showTrail(f.from, point);
  launch(p.x, p.v, true, f.power);
}
// 着信などで操作が途切れたら、1投に数えずにやり直す
function abort(id) { if (state === 'run' && (id === undefined || pressed === id)) ready(true); }
function overrun() { // 離さないまま線に届いた
  let lo = 0, hi = 60; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; runAt(m).x < 0 ? lo = m : hi = m; }
  launch(0, runAt(lo).v, false);
}
function launch(x, v, thrown, power = 0) {
  shot = { x, v, thrown, angle, wind, power, meet: mode.meet, ...judge(x, v, angle, wind, power, tune), crossed: false, landed: false }; lastMark = x;
  if (mode.kind === 'daily') { const { distance, gapCm, ok, foul, flat, near } = shot; shot.day = dayKey(); streak = useDaily({ meet: mode.meet, x, v, angle, wind, power, distance, gapCm, ok, foul, flat, near }); } // 投げた時点で今日の分を使う
  state = 'slide'; clock = wall = 0; $('hud').dataset.mode = 'slide'; put('small', '');
  snd.wind(0); world.streaks(0, 0, 0, 0, 0); beat = .5; if (thrown) snd.play('throw', .9);
  showAngle(); showPower(power); snd.mix(0, 0, 0, .03); snd.play('skid', .8, .75); // 離した瞬間に曲が消え、静けさと鼓動だけが残る
}
const stage = $('stage');
document.addEventListener('pointerdown', e => { // 広い画面では、枠の外を押しても走れる
  if (e.button || e.target.closest('button, select, .screen')) return;
  e.preventDefault(); try { stage.setPointerCapture(e.pointerId); } catch {}
  trail = []; press(e.pointerId, stamp(e)); track(e);
});
// 長い辺を1とする。持ち方を変えても、同じ長さのフリックは同じ強さになる
const unit = () => wide.matches ? stage.clientWidth : stage.clientHeight;
const place = e => ({ x: e.clientX / unit(), y: e.clientY / unit() });
function track(e) {
  if (pressed !== e.pointerId || state !== 'run') return;
  const all = e.getCoalescedEvents?.(); for (const q of all?.length ? all : [e]) trail.push({ t: stamp(q), ...place(q) });
  if (trail.length > 160) trail.splice(0, 80);
}
addEventListener('pointermove', track);
/** はじいた軌跡を一瞬だけ見せる */
function showTrail(a, b) {
  const h = unit(), r = stage.getBoundingClientRect(), s = $('trail').style, dx = (b.x - a.x) * h, dy = (b.y - a.y) * h;
  s.left = a.x * h - r.left + 'px'; s.top = a.y * h - r.top + 'px'; s.width = Math.hypot(dx, dy) + 'px'; s.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  $('trail').getAnimations?.().forEach(q => q.cancel()); $('trail').animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-in' });
}
addEventListener('pointerup', e => release(e.pointerId, stamp(e), place(e)));
addEventListener('pointercancel', e => abort(e.pointerId));
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('blur', () => abort());
document.addEventListener('visibilitychange', () => { if (document.hidden) { abort(); snd.stopAll(); } snd.sleep(document.hidden); });

/* ---- 毎コマ ---- */
function frame(now) {
  raf = requestAnimationFrame(frame);
  const raw = Math.max(0, (now - last) / 1000), dt = Math.min(raw, .05); last = now;
  if (raw < .2) { slow += raw; frames++; }
  world.wind(wind, now / 1000);
  if (state === 'run') doRun(now, dt); else if (state === 'slide') doSlide(dt); else if (state === 'flag') doFlag(dt);
  if (raf) world.render(split, wide.matches);
}

function doRun(now, dt) {
  const p = runAt(Math.max(0, (now - t0) / 1000));
  if (p.x >= 0) { overrun(); return doSlide(0); }
  phase += dt * p.v / (.62 + .16 * p.v) * Math.PI;
  const n = Math.floor(phase / Math.PI);
  if (n > stepN) { stepN = n; snd.play('step', .35 + p.v * .08, .9 + p.v * .03 + (n & 1) * .05); if (!(n & 1) && p.v > 2.6) { clapAt = now; snd.play('clap', Math.min(1, (p.v - 2.2) / 4) * MEETS[mode.meet].clap, .94 + (n % 4) * .03); } }
  world.crowd(now - clapAt < 130); // 手拍子は走る調子に合って速くなる
  world.pose({ ...still, x: p.x, v: p.v, phase, tilt: TUNE.weakAngle }); runCam(p.x, p.v);
  const m = Math.min(1, p.v / 6.8); snd.mix(.4, Math.max(0, m * 1.35 - .25) * .2, Math.max(0, m * 2 - .95) * .34, .12, 1 + .07 * m);
  if (p.x > -13 && guided(mode.meet)) put('big', t.flick); // そろそろはじく合図
  snd.wind(Math.min(1, p.v / 7) * .8); put('small', ltr(p.v.toFixed(1) + ' m/s'));
}

const sway = v => Math.max(0, 1 - v / 3.2); // 止まる寸前に前へよろける
function poseShot(x, v, wob) {
  world.pose({ x, v, phase, brace: wall / .22, wobble: wob, throwK: shot.thrown ? Math.max(.01, wall / .26) : 0, held: !shot.thrown, time: wall, tilt: shot.angle });
  world.setSkid(shot.x, x);
}
function toeCam(x, v, k) {
  const d = 1.05 + Math.min(1, v / 6) * .95, s = split / part();
  world.look(x - .62 * d, .3 + .24 * d, .92 * d + .1, x + .03 + .05 * s, .2 - .1 * s, .03, 42 - 15 * s, k);
}
const part = () => wide.matches ? .5 : .46; // 上（横に持ったときは左）に映す槍の画面の割合
/** 上の画面。槍はふつうの速さで飛ぶ */
function flySpear(dt) {
  if (!shot.thrown) return;
  const f = shot.flight, time = wall, s = spearAt(shot.x, f, time);
  split = part() * (1 - (1 - Math.min(1, wall / .2)) ** 3); $('split').hidden = false;
  if (time < f.time) {
    const near = Math.max(0, 1 - (f.time - time) / .5), q = Math.sin(s.pitch), first = 1 - Math.min(1, time / .3);
    world.lookSpear(s.x - 4.4 + near * .5, Math.max(1.15, s.y + .5 - 1.9 * q), 1.6 + near * .7 + first, s.x + .6, Math.max(.5, s.y + q * .9 - .2), .2, 58);
    world.streaks(s.x - 4, s.y + .3, .8, .8, 1.5); snd.wind(.7);
    world.placeSpear(s.x, s.y, s.pitch, Math.sin(time * 75) * .008);
    return put('dist', metres(Math.max(0, s.x)));
  }
  const x = shot.x + f.range, e = time - f.time;
  if (!shot.landed) {
    shot.landed = true; snd.wind(0); world.streaks(0, 0, 0, 0, 0); snd.play('thud');
    if (f.flat) { put('dist', t.flat); $('dist').classList.add('bad'); snd.play('foul', .7); } else { put('dist', metres(shot.distance)); $('dist').classList.add('fixed'); if (!shot.foul) snd.play('win', .75); }
  }
  if (f.flat) world.placeSpear(x + .5 * (1 - Math.exp(-e * 4)), .02, 0, Math.abs(Math.sin(e * 16)) * .05 * Math.exp(-e * 5));
  else world.placeSpear(x + .1, -.12, s.pitch, Math.sin(e * 60) * .05 * Math.exp(-e * 5));
  world.lookSpear(x - 4.6, 1.7, 2.6, x - .5, .6, .2, 42, 1 - Math.exp(-dt * 7));
}

function doSlide(dt) {
  world.crowd(false);
  wall += dt;
  let s = slideAt(shot.x, shot.v, clock, shot.power, tune);
  const k = Math.min(1, s.v / 2.5);
  clock += dt * (TUNE.slowMotionEnd + (TUNE.slowMotion - TUNE.slowMotionEnd) * k);
  s = slideAt(shot.x, shot.v, clock, shot.power, tune);
  const x = s.done ? shot.stopX : s.x;
  poseShot(x, s.v, sway(s.v)); flySpear(dt);
  if (wall > beat) { beat += .62; snd.play('heart', .9); } // 滑っている間は鼓動だけが聞こえる
  toeCam(x, s.v, 1 - Math.exp(-dt * 16));
  if (x >= 0 && !shot.crossed) { shot.crossed = true; $('hud').dataset.mode = 'foul'; $('dist').classList.add('lost'); snd.play('foul', .9); snd.play('groan', 1.6); }
  const c = Math.max(1, Math.ceil(Math.abs(x) * 100 - 1e-9));
  put('big', s.done ? gapText(shot) : (x >= 0 ? t.over : t.toLine).replace('{n}', cm(c)));
  if (s.done) { state = 'flag'; clock = 0; if (!shot.foul) { $('hud').dataset.mode = 'safe'; $('near').hidden = !shot.near; snd.play(shot.near ? 'gold' : 'good', .85); } }
}
function gapText(r) { return (r.foul ? t.over : t.toLine).replace('{n}', cm(r.gapCm)); }

function doFlag(dt) {
  wall += dt; clock += dt;
  poseShot(shot.stopX, 0, Math.max(0, 1 - clock / .7)); flySpear(dt);
  world.setFlag(shot.foul ? 'red' : 'white', (clock - .25) / .25);
  if (shot.ok && shot.landed && !shot.cheered) { shot.cheered = true; snd.play('cheer', shot.near || beats(shot) ? 1.7 : 1.1); }
  world.crowd(shot.cheered && Math.floor(clock * 5) & 1);
  const side = Math.max(-3, Math.min(.5, shot.stopX)) * .6; // 選手と審判の両方が入るように寄せる
  if (clock < .4) toeCam(shot.stopX, 0, 1 - Math.exp(-dt * 10)); // 止まったつま先を一拍見せる
  else if (split) world.look(-2.6 + side, 1.5, 4.1, .8 + side, 1.32, -1.4, 40, 1 - Math.exp(-dt * 11));
  else world.look(-2.7, 1.55, 3.9, .5, 1.15, -1.4, 54, 1 - Math.exp(-dt * 11));
  if (clock > 1.2 && (shot.foul || wall > shot.flight.time + (shot.flat ? 1.3 : 1))) finish();
}

/* ---- 結果 ---- */
function finish() {
  stop(); shot.photo = world.photo(shot.stopX); world.render(split, wide.matches); state = 'panel';
  throws.push(shot);
  if (!shot.ok) snd.play('lose', .6);
  setTimeout(() => { if (state === 'panel') calm(); }, shot.ok ? 1500 : 1100);
  if (mode.kind === 'daily') try { const c = document.createElement('canvas'); c.width = c.height = 480; c.getContext('2d').drawImage(shot.photo, 0, 0, 480, 480); addPhoto(c.toDataURL('image/jpeg', .8)); } catch {}
  if (mode.kind === 'meet' && shot.ok) record(mode.meet, shot.distance);
  if (throws.length < total || canRedo()) return showThrow();
  showResult();
}
// 記録なしの1投だけ投げ直せる。「今日の1投」は全員同じ条件の1回きりなので使えない
const canRedo = () => ads.canReward() && !shot.ok && mode.kind !== 'daily' && redos < REDO_MAX;
async function redo() {
  if (busy) return; busy = true; const ok = await ads.showRewarded(); busy = false;
  if (!ok || state !== 'panel') return void ($('redo').hidden = !canRedo());
  redos++; wind = throws.pop().wind; ready(true); // その1投を取り消し、同じ風でやり直す
}
function showThrow() {
  $('redo').hidden = !canRedo(); $('next').textContent = throws.length < total ? t.next : t.toResult;
  const s = $('throwScreen'); s.dataset.foul = !shot.ok;
  put('tMain', nameOf(shot)); put('tGap', noteOf(shot)); put('tInfo', infoOf(shot));
  $('tBest').hidden = !shot.ok || throws.length < 2 || bestOf() !== shot;
  $('tNear').hidden = !shot.near; $('tPhoto').replaceChildren(shot.photo); put('tGoal', goalOf(shot));
  put('tCount', `${throws.length} / ${total}`); show('throwScreen', 'next');
}
// 大会は通過の線に届けば勝ち、挑戦状は相手の記録を越えれば勝ち
const beats = r => { const g = goal(); return !!g && !!r?.ok && (mode.kind === 'meet' ? r.distance >= g.distance : r.distance > g.distance); };
function goalOf(r) {
  const g = goal(); if (!g) return '';
  if (beats(r)) return mode.kind !== 'meet' ? t.won : mode.meet === MEETS.length - 1 ? t.champ : t.passed;
  return r?.ok ? t.behind.replace('{n}', metres(Math.max(.01, g.distance - r.distance))) : '';
}
const nameOf = r => r.foul ? t.foul : r.flat ? t.noRecord : metres(r.distance), noteOf = r => !r.foul && r.flat ? t.flat : gapText(r);
const infoOf = r => ltr(`${r.angle}°　${Math.round(r.power * 100)}%　${r.wind < 0 ? '↓' : '↑'}${Math.abs(r.wind).toFixed(1)} m/s`);
const bestOf = () => throws.filter(r => r.ok).sort((a, b) => b.distance - a.distance)[0];
function showResult() {
  const b = bestOf();
  put('rMain', b ? metres(b.distance) : t.noRecord); put('rGap', b ? gapText(b) : ''); 
  $('rList').replaceChildren(...throws.map(r => {
    const li = document.createElement('li'), d = document.createElement('b'), g = document.createElement('span');
    d.textContent = nameOf(r); g.textContent = noteOf(r); li.append(d, g);
    li.className = !r.ok ? 'foul' : r === b ? 'best' : ''; return li;
  }));
  const r = b || throws[throws.length - 1], one = mode.kind === 'daily', up = mode.kind === 'meet' && beats(b) && mode.meet < MEETS.length - 1;
  $('rList').hidden = one; $('again').hidden = one; $('rDay').hidden = !one; $('rLabel').hidden = !b && !one;
  put('rLabel', one ? `${t.today}　${dateText()}` : t.best); put('rDay', one ? (streak > 1 ? t.streak.replace('{n}', ltr(streak)) + '　' : '') + t.tomorrow : '');
  put('again', up ? t.nextMeet : t.again); $('again').onclick = tap(withAd(up ? () => begin('meet', mode.meet + 1) : again));
  put('rRedo', redos ? t.redone.replace('{n}', ltr(redos)) : '');
  $('rNear').hidden = !b?.near; $('rPhoto').hidden = !r.photo; $('rPhoto').replaceChildren(...(r.photo ? [r.photo] : [])); put('rGoal', goalOf(b)); $('rGoal').dataset.won = beats(b);
  $('share').textContent = b ? t.send : t.share;
  card = !r.photo ? null : drawCard(r.photo, { chip: one ? `${t.today} ${dateText()}` : b ? t.challenge : t.title, main: nameOf(r), sub: noteOf(r), ask: b ? t.dare : '', stamp: b?.near ? t.near : '', bad: !b, rtl: isRtl(lang) }).catch(() => null);
  put('toast', ''); show('resultScreen', 'again');
}
const dateText = () => ltr(new Date().toLocaleDateString(lang + '-u-nu-latn', { month: 'numeric', day: 'numeric' }));
function shareText() {
  const b = bestOf(), one = mode.kind === 'daily', r = throws[0];
  const s = (one ? `${t.title} ${t.today} ${dateText()}: ${nameOf(r)} (${noteOf(r)})${b ? ' ' + t.dare : ''}` : b ? t.shareText.replace('{d}', metres(b.distance)).replace('{n}', cm(b.gapCm)) + ' ' + t.dare : t.shareFoul) + (redos ? ` (${t.redone.replace('{n}', ltr(redos))})` : '') + ' #techgym';
  return isRtl(lang) ? s : s.replace(/[\u2066\u2069]/g, '');
}
/** アプリでは Android の共有メニューを出す。絵は一時ファイルにしてから渡す */
async function shareApp(text) {
  const Share = ads.plugin('Share'), Files = ads.plugin('Filesystem'), blob = await card; let files;
  try {
    if (blob && Files) {
      const data = await new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = ng; r.readAsDataURL(blob); });
      files = [(await Files.writeFile({ path: 'yarinage.jpg', data, directory: 'CACHE' })).uri];
    }
  } catch (e) { console.warn('share image', e); }
  try { await Share.share(files ? { text, files } : { text }); } catch {}
}
async function share() {
  const text = shareText(), url = link(GAME_URL, bestOf());
  if (ads.native) return shareApp(text + '\n' + url);
  if (navigator.share) {
    const blob = await card, files = blob ? [new File([blob], 'yarinage.jpg', { type: 'image/jpeg' })] : [];
    // 絵と一緒に送るとリンクを落とすアプリがあるので、リンクは文の中に入れる
    const data = files.length && navigator.canShare?.({ files }) ? { files, text: text + '\n' + url } : { text, url };
    try { return await navigator.share(data); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const all = text + '\n' + url;
  try { await navigator.clipboard.writeText(all); } catch {
    const a = document.createElement('textarea'); a.value = all; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
    const ok = document.execCommand('copy'); a.remove(); if (!ok) return put('toast', all);
  }
  put('toast', t.copied);
}

/* ---- アプリ（Android）だけの動き：一時停止、戻るボタン ---- */
/** 全画面広告が閉じてから fn に進む。Web 版ではすぐ進む */
function withAd(fn) { return async () => { if (busy) return; busy = true; try { await ads.showInterstitial(); } finally { busy = false; } fn(); }; }
function pause() {
  if (held || !['ready', 'run', 'slide', 'flag', 'panel'].includes(state) || !$('resultScreen').hidden) return;
  if (state === 'run') ready(true); // 走っている途中なら、1投に数えずに構えへ戻す
  held = state; state = 'paused'; stop(); snd.sleep(true); show('pauseScreen', 'resume');
}
function resume() {
  if (!held) return; state = held; held = null; snd.sleep(false);
  if (state === 'panel') return show('throwScreen', 'next'); show(null); start();
}
$('getApp').hidden = ads.native; // Google Play へのリンクは Web 版だけ
if (ads.native) {
  $('appInfo').hidden = false; $('build').textContent = window.APP_VERSION || '';
  ads.initDone.then(() => { $('adset').hidden = !ads.privacyRequired(); }); $('adset').onclick = ads.showPrivacyOptions;
  document.addEventListener('visibilitychange', () => { if (document.hidden && !ads.isShowing()) pause(); });
  ads.plugin('App')?.addListener('backButton', () => {
    if (busy || ads.isShowing()) return;
    if (!$('pauseScreen').hidden) return $('resume').click();
    if (!$('howScreen').hidden) return $('back').click();
    if (!$('meetScreen').hidden) return $('meetBack').click();
    if (!$('titleScreen').hidden || !$('resultScreen').hidden) return ads.plugin('App').exitApp();
    pause();
  });
}

const tap = fn => () => { snd.wake(); snd.play('tap'); fn(); }, click = (id, fn) => { $(id).onclick = tap(fn); };
click('start', play); click('daily', daily); click('meetBack', goTitle); click('how', () => show('howScreen', 'back')); click('back', withAd(() => show('titleScreen', 'start')));
click('next', () => throws.length < total ? ready() : showResult()); click('redo', redo); click('home', withAd(goTitle)); click('resume', withAd(resume)); click('quit', withAd(goTitle)); click('share', share);
const soundIcon = () => $('sound').setAttribute('aria-pressed', String(!snd.isMuted()));
$('sound').onclick = () => { snd.setMuted(!snd.isMuted()); snd.wake(); soundIcon(); $('sound').blur(); }; soundIcon();
addEventListener('resize', () => {
  if (!world) return; world.resize();
  if (state === 'title') drawIdle(true); else if (state === 'ready') drawIdle(false); else world.render(split, wide.matches);
});

/* ---- 読み込み：音と3Dの準備がすべて終わってから「はじめる」を押せるようにする ---- */
(async () => {
  try {
    const [{ createWorld }, model] = await Promise.all([import('./scene.js'), import('./figure.js').then(m => m.loadModel()), snd.loadAudio()]);
    const w = createWorld($('view'), mobile, model);
    world = w; drawIdle(false); drawIdle(true); // 1度描いて、走り出しの引っかかりをなくす
    $('view').addEventListener('webglcontextlost', () => location.reload());
    $('start').dataset.t = 'start'; $('start').textContent = t.start; $('start').disabled = $('daily').disabled = false; state = 'title'; ads.setBanner(true);
  } catch (e) { console.error(e); $('start').textContent = t.loadError; }
})();

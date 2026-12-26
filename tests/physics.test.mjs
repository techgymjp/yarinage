import test from 'node:test';
import assert from 'node:assert/strict';
import { readFlick } from '../js/flick.js';
import { encode, decode, link } from '../js/challenge.js';
import { MEETS, tuneOf, dailyOf, dayKey, windOf, progress, record, useDaily, todays } from '../js/meets.js';
import { strings, LANGS } from '../js/i18n.js';
import { runAt, slideAt, slideDistance, flight, spearAt, judge, TUNE } from '../js/physics.js';

test('押すほど速くなり、速いほど長く滑る', () => {
  let p = runAt(0);
  assert.equal(p.v, 0); assert.equal(p.x, TUNE.startX);
  for (let t = .1; t < 8; t += .1) {
    const q = runAt(t);
    assert.ok(q.v > p.v && q.x > p.x && slideDistance(q.v) > slideDistance(p.v));
    p = q;
  }
});
test('同じ速さと位置なら同じ結果', () => assert.deepEqual(judge(-3.5, 6.4), judge(-3.5, 6.4)));
test('線に触れたら無効、手前なら有効', () => {
  const d = slideDistance(6);
  assert.equal(judge(-d, 6).foul, true);
  assert.equal(judge(-d - .001, 6).foul, false);
  assert.equal(judge(-d - .001, 6).gapCm, 1);
  assert.equal(judge(-d - .03, 6).gapCm, 3);
  assert.equal(judge(-d + .03, 6).foul, true);
});
test('動きの終わりが判定と一致する', () => {
  const r = judge(-4, 6.5);
  assert.ok(Math.abs(slideAt(-4, 6.5, 99).x - r.stopX) < 1e-9);
  const p = spearAt(-4, r.flight, 99);
  assert.ok(Math.abs(p.x - r.distance) < .011 && p.y < 1e-6);
});
test('投げが成立する最低の速さでも、槍は線の先に落ちる', () => {
  let t = 0; while (runAt(t).v < TUNE.minSpeed) t += .001;
  const p = runAt(t); assert.ok(judge(p.x, p.v).distance > 0);
});
const bestAngle = w => { let b = 0, d = 0; for (let a = 10; a <= 55; a++) { const r = flight(6.6, a, w).range; if (r > d) { d = r; b = a; } } return b; };
test('無風なら32〜36度がいちばん飛び、追い風は高め、向かい風は低めがよい', () => {
  assert.ok(bestAngle(0) >= 32 && bestAngle(0) <= 36, String(bestAngle(0)));
  assert.ok(bestAngle(3) > bestAngle(0) && bestAngle(-3) < bestAngle(0));
  assert.ok(bestAngle(-3) > TUNE.flatBelow);
  assert.ok(flight(6.6, 34, 2).range > flight(6.6, 34, 0).range && flight(6.6, 34, -2).range < flight(6.6, 34, 0).range);
});
const swipe = (dx, dy, ms) => { const s = []; for (let i = 0; i < 10; i++) s.push({ t: 1000 + ms * i / 10, x: .2 + dx * i / 10, y: .7 + dy * i / 10 }); return readFlick(s, { t: 1000 + ms, x: .2 + dx, y: .7 + dy }); };
test('強く投げるほど遠くへ飛び、止まりにくい', () => {
  assert.ok(judge(-5, 6.5, 34, 0, 1).distance > judge(-5, 6.5, 34, 0, .3).distance);
  assert.ok(slideDistance(6.5, 1) > slideDistance(6.5, .3));
});
test('フリックの向きが角度、速さと長さが強さになる', () => {
  assert.equal(swipe(.1, -.1, 90).deg, 34); assert.equal(swipe(-.1, -.1, 90).deg, 34);
  assert.ok(swipe(.02, -.2, 90).deg > 50); assert.ok(!swipe(.05, .1, 90).ok); assert.ok(swipe(.2, -.035, 90).deg < TUNE.flatBelow);
  assert.ok(swipe(.1, -.1, 60).power > swipe(.1, -.1, 180).power); assert.ok(swipe(.14, -.14, 120).power > swipe(.05, -.05, 43).power);
  const still = readFlick([{ t: 900, x: .5, y: .5 }], { t: 1000, x: .5, y: .5 }); assert.ok(!still.ok && still.power === 0);
  assert.deepEqual(swipe(.1, -.12, 100), swipe(.1, -.12, 100));
});
test('離しただけ・指のぶれ・ゆっくりずれただけでは投げない', () => {
  for (const [dx, dy, ms] of [[0, 0, 100], [.01, -.02, 30], [.03, -.04, 40], [-.02, .05, 40], [.2, 0, 90], [.05, -.1, 3000], [.03, -.03, 16]]) assert.ok(!swipe(dx, dy, ms).ok, `${dx},${dy},${ms}`);
  const hold = readFlick([{ t: 0, x: .3, y: .7 }], { t: 5000, x: .32, y: .67 }); assert.ok(!hold.ok);
});
test('はじいたあと少し止まってから離しても投げる', () => {
  const s = []; for (let i = 0; i <= 8; i++) s.push({ t: 1000 + i * 10, x: .3 + .015 * i, y: .7 - .015 * i });
  const r = readFlick(s, { t: 1230, x: .42, y: .58 }); assert.ok(r.ok && r.deg === 34 && r.power > .5);
});
test('一瞬の速いフリックも取りこぼさない', () => {
  const r = readFlick([{ t: 0, x: .3, y: .7 }, { t: 5000, x: .35, y: .65 }], { t: 5010, x: .42, y: .58 });
  assert.ok(r.ok && r.deg === 34 && r.power > .8, JSON.stringify(r));
});
test('低すぎる角度は腹から落ちて無効', () => {
  const r = judge(-4, 6.5, 21); assert.ok(r.flat && !r.ok); assert.ok(judge(-4, 6.5, 22).ok);
  assert.ok(Math.abs(spearAt(-4, r.flight, 99).pitch) < 1e-9);
});
test('線に近く離すほど遠くへ飛ぶ', () => {
  let last = 0;
  for (let t = 1; runAt(t).x < 0; t += .05) { const p = runAt(t), d = judge(p.x, p.v).distance; assert.ok(d > last); last = d; }
});

test('線まで10cm以内で止まり、記録があるときだけ紙一重', () => {
  const d = slideDistance(6);
  assert.ok(judge(-d - .095, 6).near && !judge(-d - .11, 6).near && !judge(-d + .01, 6).near && !judge(-d - .05, 6, 12).near);
});
test('挑戦状のリンクは記録と風をそのまま運び、おかしな値は無視する', () => {
  for (const w of [-3, -.4, .3, 2.7]) { const r = { distance: 72.35, gapCm: 3, wind: w, meet: 2, ...(w > 0 ? { day: '261227' } : {}) }; assert.deepEqual(decode('?' + link('https://x/', r).split('?')[1]), r); }
  for (const c of ['', 'a_b_c', '99999_3_0', '0_3_0', '7235_3_99', '7235_0_1', '7235_3_1_7', '7235_3', '<b>_1_1']) assert.equal(decode('?c=' + encodeURIComponent(c)), null);
  const best = Math.max(...[30, 34, 38, 42].map(a => judge(-1, TUNE.topSpeed, a, TUNE.windMax).distance)); assert.ok(best < 120, String(best));
});
test('全言語に文言がそろっている', () => { assert.equal(LANGS.length, 20); for (const l of LANGS) for (const [k, v] of Object.entries(strings[l])) assert.ok(v, `${l}.${k}`); for (const l of LANGS) assert.ok(strings[l].behind.includes('{n}')); });

test('大会：滑りやすさは倍率どおりで、通過の線はどの大会でも届く', () => {
  for (const [i, m] of MEETS.entries()) {
    const k = tuneOf(i); assert.ok(Math.abs(slideDistance(6, .5, k) / slideDistance(6, .5) - m.slip) < 1e-9);
    const reach = (wind, far = 0) => { let best = 0; for (let t = 2; t < 9; t += .01) { const p = runAt(t, k); if (p.x < 0) for (const a of [28, 31, 34, 37]) { const r = judge(p.x, p.v, a, wind, 1, k); if (r.ok && r.gapCm >= far) best = Math.max(best, r.distance); } } return best; };
    assert.ok(reach(0) > m.bar, `${i} 無風で届く`); if (i !== 3) assert.ok(reach(-m.wind) > m.bar, `${i} 向かい風でも届く`); // 海辺だけは風を待つ大会
    assert.ok(reach(0, [1000, 600, 300, 200, 120][i]) < m.bar, `${i} 線から遠いと届かない`); if (i) assert.ok(m.bar > MEETS[i - 1].bar);
    for (const a of [0, .3, .7, .999]) for (const b of [0, .999]) assert.ok(Math.abs(windOf(i, a, b)) <= m.wind && windOf(i, a, b) !== 0);
  }
});
test('今日の1投：同じ日なら同じ条件で、大会はひととおり出る', () => {
  assert.deepEqual(dailyOf('261227'), dailyOf('261227'));
  const seen = new Set(), c = []; for (let i = 0; i < 365; i++) { const d = dailyOf(dayKey(new Date(2027, 0, 1 + i))); seen.add(d.meet); c[d.meet] = (c[d.meet] || 0) + 1; } assert.equal(seen.size, 5); assert.ok(Math.min(...c) > 40, c.join());
});
test('連続日数と、大会の進み方', () => {
  assert.equal(useDaily({}, new Date(2026, 11, 30)), 1); assert.equal(useDaily({}, new Date(2026, 11, 31)), 2); assert.equal(useDaily({}, new Date(2027, 0, 1)), 3); assert.ok(todays('270101') && !todays('270102')); assert.equal(useDaily({}, new Date(2027, 0, 5)), 1);
  assert.equal(progress().open, 1); record(0, MEETS[0].bar - .01); assert.equal(progress().open, 1); record(0, MEETS[0].bar); assert.equal(progress().open, 2); record(0, 30); assert.equal(progress().best[0], MEETS[0].bar);
});

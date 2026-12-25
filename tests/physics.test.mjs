import test from 'node:test';
import assert from 'node:assert/strict';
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
test('線に近く離すほど遠くへ飛ぶ', () => {
  let last = 0;
  for (let t = 1; runAt(t).x < 0; t += .05) { const p = runAt(t), d = judge(p.x, p.v).distance; assert.ok(d > last); last = d; }
});

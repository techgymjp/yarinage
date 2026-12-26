// フリックの読み取り。座標は画面の高さを1とした値（y は下向き）、時刻はミリ秒。
import { TUNE } from './physics.js';
const clamp = v => Math.max(0, Math.min(1, v));

/**
 * 指の動き samples=[{t,x,y}...] と、離した点 up から、角度と強さを決める。
 * 向き → 角度、速さと長さ → 強さ。左上へはじいても右上と同じに扱う。
 */
export function readFlick(samples, up) {
  const pts = samples.filter(p => p.t < up.t && p.t >= up.t - 200), old = samples.filter(p => p.t < up.t - 200).pop();
  if (old) pts.unshift({ ...old, t: (pts[0]?.t ?? up.t) - 16 }); // 指を止めていた所を、はじき始めとして数える
  let from = null, length = 0, speed = 0;
  for (const p of pts) {
    const d = Math.hypot(up.x - p.x, up.y - p.y), dt = up.t - p.t;
    if (d > length) { length = d; from = p; }
    speed = Math.max(speed, d / Math.max(dt, 24) * 1000);
  }
  // 指を離しただけ、下へ動かしただけなら、投げたことにしない
  if (!from || length < .035 || speed < .35 || from.y - up.y < .01) return { ok: false, deg: TUNE.weakAngle, power: 0, length: 0, speed: 0 };
  const raw = Math.max(0, Math.atan2(from.y - up.y, Math.abs(up.x - from.x)) * 180 / Math.PI);
  const power = clamp(.65 * clamp((speed - .4) / 2) + .35 * clamp((length - .04) / .13));
  return { ok: true, deg: Math.round(raw * .62 + 6), power: Math.round(power * 100) / 100, length, speed, from };
}

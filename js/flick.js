// フリックの読み取り。座標は画面の高さ（横に持ったスマホでは幅）を1とした値（y は下向き）、時刻はミリ秒。
import { TUNE } from './physics.js';
const clamp = v => Math.max(0, Math.min(1, v));

const MIN = { length: .06, up: .03, speed: .6 }; // これより短い・上へ動いていない・遅い動きは、はじいたと見なさない
const SPAN = 350; // 離す直前のこの時間（ミリ秒）だけを見る

/**
 * 指の動き samples=[{t,x,y}...] と、離した点 up から、角度と強さを決める。
 * 向き → 角度、速さと長さ → 強さ。左上へはじいても右上と同じに扱う。
 * はじいていなければ ok: false を返す（投げない）。
 */
export function readFlick(samples, up) {
  const pts = samples.filter(p => p.t < up.t && p.t >= up.t - SPAN), old = samples.filter(p => p.t < up.t - SPAN).pop();
  if (old) pts.unshift({ ...old, t: (pts[0]?.t ?? up.t) - 16 }); // 指を止めていた所を、はじき始めとして数える
  let from = null, length = 0, speed = 0;
  for (const p of pts) { const d = Math.hypot(up.x - p.x, up.y - p.y); if (d > length) { length = d; from = p; } }
  // いちばん速く動いた瞬間の速さ。はじいたあと少し止まってから離しても、はじいたと分かる
  const all = [...pts, up];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) speed = Math.max(speed, Math.hypot(all[j].x - all[i].x, all[j].y - all[i].y) / Math.max(all[j].t - all[i].t, 30) * 1000);
  if (!from || length < MIN.length || from.y - up.y < MIN.up || speed < MIN.speed) return { ok: false, deg: TUNE.weakAngle, power: 0, length, speed };
  const raw = Math.atan2(from.y - up.y, Math.abs(up.x - from.x)) * 180 / Math.PI;
  // 角度：ななめ45度で、いちばん飛ぶ34度。そこから外れた分は1.2倍に効く（約35度より寝かせると腹から落ちる）
  // 100% は、画面の高さの約1/4を一気にはじいたときだけ。軽いフリックは 50〜80% になる
  const power = clamp(.65 * clamp((speed - .5) / 3.3) + .35 * clamp((length - .05) / .22));
  return { ok: true, deg: Math.round(34 + (raw - 45) * 1.2), power: Math.round(power * 100) / 100, length, speed, from };
}

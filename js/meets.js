// 5つの大会と「今日の1投」の決まり、進み具合の保存。
import { TUNE } from './physics.js';

/** slip: 滑る距離の倍率、wind: 風の強さの上限(m/s)、bar: 通過に必要な距離(m)、clap: 手拍子の大きさ */
// 通過の距離の目安：全力（100%）・約34度・無風で投げたとき、線から何m以内で止まれば届くか
//   校庭 10m、競技場 4m、雨 1.4m、海辺 1m、決勝 0.7m
export const MEETS = [
  { slip: 1.2, wind: 2, bar: 60, clap: .2 },  // 放課後の校庭（土）
  { slip: 1, wind: 3, bar: 71.5, clap: .75 },   // 市の競技場（基準）
  { slip: 1.5, wind: 1, bar: 72.5, clap: .45 }, // 雨の記録会
  { slip: 1, wind: 6, bar: 76, clap: .3 },    // 海辺の大会（強い風）
  { slip: 1, wind: .5, bar: 76.5, clap: 1.3 }    // 夜の決勝
];
export const CITY = 1;
/** はじく合図と、前に離した位置の印を出すか。雨の記録会からは自分の目だけが頼り */
export const guided = i => i < 2;
/** その大会での計算用の数値 */
export const tuneOf = i => ({ ...TUNE, brakeWeak: TUNE.brakeWeak / MEETS[i].slip, brakeStrong: TUNE.brakeStrong / MEETS[i].slip });
/** 0〜1 の数 a, b から風を決める */
export const windOf = (i, a, b) => (a < .5 ? -1 : 1) * Math.round(3 + b * (MEETS[i].wind * 10 - 3)) / 10;

/** 日付 → 例 "261227" */
export const dayKey = (d = new Date()) => [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('');
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
/** その日の大会と風。日付だけで決まるので、全員が同じ条件になる */
export function dailyOf(day) {
  const meet = Math.floor(hash(day + 'm') * MEETS.length);
  return { meet, wind: windOf(meet, hash(day + 'a'), hash(day + 'b')) };
}

/* ---- 保存（使えない端末では、開いている間だけ覚える） ---- */
const mem = {};
const load = k => { try { return JSON.parse(localStorage.getItem('yarinage.' + k)) ?? mem[k]; } catch { return mem[k]; } };
const save = (k, v) => { mem[k] = v; try { localStorage.setItem('yarinage.' + k, JSON.stringify(v)); } catch {} };

/** open: 出られる大会の数、best: 大会ごとの最高記録(m) */
export function progress() {
  const p = load('meets') || {}, best = MEETS.map((_, i) => Number(p.best?.[i]) || 0);
  let open = 1; while (open < MEETS.length && best[open - 1] >= MEETS[open - 1].bar) open++;
  return { open, best };
}
export function record(i, distance) { const { best } = progress(); if (distance > best[i]) { best[i] = distance; save('meets', { best }); } }

export const todays = (day = dayKey()) => { const d = load('daily'); return d?.day === day ? d : null; };
/** 投げた時点で1日1回を使ったことにする。続けて投げた日数を返す */
export function useDaily(result, now = new Date()) {
  const last = load('daily'), y = new Date(now); y.setDate(y.getDate() - 1);
  const streak = last?.day === dayKey(y) ? last.streak + 1 : 1;
  save('daily', { ...result, day: dayKey(now), streak }); return streak;
}
export const addPhoto = photo => { const d = load('daily'); if (d) save('daily', { ...d, photo }); };

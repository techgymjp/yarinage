// 走る速さ・滑る距離・飛ぶ距離の計算は、すべてこのファイルにまとめる。
// 位置 x は「つま先」の位置(m)。線の内側のふちが 0、手前がマイナス。
// どれも入力だけで決まる式で、乱数もフレームレートの影響もない。
export const TUNE = {
  startX: -32,        // 走り出す位置
  topSpeed: 7.6,      // 走り続けたときに近づく速さ (m/s)
  accelTime: 3.0,     // 大きいほど、ゆっくり速くなる (秒)
  minSpeed: 2.0,      // これより遅く離したら、投げずにやり直し
  brake: 6.2,         // 踏ん張る力 (m/s²)。小さくすると長く滑る
  spearBase: 15,      // 槍が離れる速さ = spearBase + spearGain × 走る速さ
  spearGain: 2.15,
  angleDeg: 34,       // 段階1では固定
  releaseHeight: 1.9,
  carry: 0.97,        // 空気抵抗などをまとめた係数
  slowMotion: 0.45,   // 滑っている間の時間の進み方
  slowMotionEnd: 0.28 // 止まる寸前の時間の進み方
};
const G = 9.81;

/** 押し始めてから t 秒後の速さと位置 */
export function runAt(t, k = TUNE) {
  const e = Math.exp(-t / k.accelTime);
  return {
    v: k.topSpeed * (1 - e),
    x: k.startX + k.topSpeed * (t - k.accelTime * (1 - e))
  };
}

/** 速さ v で踏ん張ったときに滑る距離 */
export const slideDistance = (v, k = TUNE) => v * v / (2 * k.brake);

/** 踏ん張り始めてから t 秒後の速さと位置 */
export function slideAt(x0, v0, t, k = TUNE) {
  const u = Math.min(t, v0 / k.brake);
  return { v: v0 - k.brake * u, x: x0 + v0 * u - k.brake * u * u / 2, done: t >= v0 / k.brake };
}

/** 速さ v で投げた槍の飛び方。range は投げた位置からの距離 */
export function flight(v, k = TUNE) {
  const s = k.spearBase + k.spearGain * v, a = k.angleDeg * Math.PI / 180;
  const vy = s * Math.sin(a);
  const time = (vy + Math.sqrt(vy * vy + 2 * G * k.releaseHeight)) / G;
  return { time, vy, range: s * Math.cos(a) * time * k.carry };
}

/** 飛び始めてから t 秒後の槍の位置と向き */
export function spearAt(x0, f, t, k = TUNE) {
  const u = Math.min(t, f.time), vx = f.range / f.time;
  return {
    x: x0 + vx * u,
    y: Math.max(0, k.releaseHeight + f.vy * u - G * u * u / 2),
    pitch: Math.atan2(f.vy - G * u, vx)
  };
}

/** 離した瞬間の位置と速さから、結果をすべて決める */
export function judge(x, v, k = TUNE) {
  const stopX = x + slideDistance(v, k), f = flight(v, k);
  const foul = stopX >= 0;
  // 0.2cm を「0cm」と見せないよう切り上げる。距離は競技と同じく1cm未満を切り捨てる
  const gapCm = Math.max(1, Math.ceil(Math.abs(stopX) * 100 - 1e-9));
  const distance = Math.floor((x + f.range) * 100 + 1e-9) / 100;
  return { stopX, foul, gapCm, distance, flight: f };
}

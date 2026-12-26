// 走る速さ・滑る距離・飛ぶ距離の計算は、すべてこのファイルにまとめる。
// 位置 x は「つま先」の位置(m)。線の内側のふちが 0、手前がマイナス。
// どれも入力だけで決まる式で、乱数もフレームレートの影響もない。
export const TUNE = {
  startX: -32,        // 走り出す位置
  topSpeed: 7.6,      // 走り続けたときに近づく速さ (m/s)
  accelTime: 3.0,     // 大きいほど、ゆっくり速くなる (秒)
  minSpeed: 2.0,      // これより遅く離したら、投げずにやり直し
  brakeWeak: 7.4,     // 弱く投げたときの踏ん張る力 (m/s²)。小さくすると長く滑る
  brakeStrong: 5.5,   // 最も強く投げたとき。体が流れて止まりにくい
  weakThrow: 0.74,    // 最も弱く投げたときの、槍の速さの割合（最も強いときが1）
  weakAngle: 30,      // 走っている間に槍を構える角度
  spearBase: 15,      // 槍が離れる速さ = spearBase + spearGain × 走る速さ
  spearGain: 2.15,
  angleMin: 10, angleMax: 62, // 投げる角度の範囲 (度)
  flatBelow: 22,      // これより低いと、腹から落ちて無効
  steepLoss: 0.0052,  // 角度を1度上げるごとに、槍が離れる速さが落ちる割合。無風で34度前後が最も飛ぶように合わせてある
  windMax: 3,         // 風の強さの上限 (m/s)。追い風がプラス
  windGain: 0.018,    // 風1m/sごとの飛距離の増減
  windTilt: 0.002,    // 角度が高いほど風の影響が大きい
  nearCm: 10,         // 線までこの距離（cm）以内で止まれば「紙一重」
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

/** 速さ v で走り、強さ power（0〜1）で投げたときに滑る距離 */
export const brakeOf = (power, k = TUNE) => k.brakeWeak + (k.brakeStrong - k.brakeWeak) * power;
export const slideDistance = (v, power = 1, k = TUNE) => v * v / (2 * brakeOf(power, k));

/** 踏ん張り始めてから t 秒後の速さと位置 */
export function slideAt(x0, v0, t, power = 1, k = TUNE) {
  const b = brakeOf(power, k), u = Math.min(t, v0 / b);
  return { v: v0 - b * u, x: x0 + v0 * u - b * u * u / 2, done: t >= v0 / b };
}

/** 速さ v、角度 deg（度）、風 wind で投げた槍の飛び方。range は投げた位置からの距離 */
export function flight(v, deg = 34, wind = 0, power = 1, k = TUNE) {
  const s = (k.spearBase + k.spearGain * v) * (k.weakThrow + (1 - k.weakThrow) * power) * (1 - k.steepLoss * (deg - 34)), a = deg * Math.PI / 180;
  const vy = s * Math.sin(a);
  const time = (vy + Math.sqrt(vy * vy + 2 * G * k.releaseHeight)) / G;
  const air = 1 + wind * (k.windGain + k.windTilt * (deg - 34));
  return { time, vy, deg, flat: deg < k.flatBelow, range: s * Math.cos(a) * time * k.carry * air };
}

/** 飛び始めてから t 秒後の槍の位置と向き */
export function spearAt(x0, f, t, k = TUNE) {
  const u = Math.min(t, f.time), vx = f.range / f.time;
  return {
    x: x0 + vx * u,
    y: Math.max(0, k.releaseHeight + f.vy * u - G * u * u / 2),
    pitch: f.flat ? f.deg * Math.PI / 180 * (1 - u / f.time) : Math.atan2(f.vy - G * u, vx)
  };
}

/** 離した瞬間の位置、速さ、角度、風、強さから、結果をすべて決める */
export function judge(x, v, deg = 34, wind = 0, power = 1, k = TUNE) {
  const stopX = x + slideDistance(v, power, k), f = flight(v, deg, wind, power, k);
  const foul = stopX >= 0;
  // 0.2cm を「0cm」と見せないよう切り上げる。距離は競技と同じく1cm未満を切り捨てる
  const gapCm = Math.max(1, Math.ceil(Math.abs(stopX) * 100 - 1e-9));
  const distance = Math.max(0, Math.floor((x + f.range) * 100 + 1e-9)) / 100;
  const ok = !foul && !f.flat;
  return { stopX, foul, flat: f.flat, ok, near: ok && gapCm <= k.nearCm, gapCm, distance, flight: f };
}

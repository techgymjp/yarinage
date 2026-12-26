// 選手と審判。姿勢は骨の位置から計算する。
import * as THREE from '../vendor/three.module.min.js';
import { createFigure, frame } from './figure.js';
import { Batch, surf, curve, joint, lerp, clamp, ease, canvasTex, softMat } from './geo.js';

export const FOOT = .19, ANK = .088;

function shoeUpper() { // 足の長さ方向に断面を並べる（地面を0とした高さ）
  const c = curve([[-.079, .05, .012, .012], [-.07, .112, .03, .02], [-.045, .128, .037, .02], [.0, .12, .039, .02], [.035, .106, .0405, .02], [.075, .081, .044, .02], [.115, .06, .0465, .02], [.15, .049, .043, .02], [.176, .039, .029, .02], [.187, .026, .01, .02]]);
  return surf(32, 28, (u, v) => {
    const x = lerp(-.079, .187, u), [top, w, bot] = c(x), S = Math.sin(v), C = Math.cos(v), e = (a, k) => Math.sign(a) * Math.abs(a) ** k;
    const y = lerp(bot, top, .5 + .5 * e(S, .85)), narrow = 1 - .3 * clamp((y - .05) / .08);
    return [x, y - ANK, e(C, .8) * w * narrow];
  }, () => 0xffffff);
}
function shoeSole() {
  const c = curve([[-.083, .004], [-.07, .031], [-.035, .037], [.02, .034], [.075, .041], [.12, .047], [.155, .041], [.18, .024], [.19, .003]]), b = new Batch();
  const edge = (y0, y1, grow, color) => b.add(surf(34, 16, (u, v) => {
    const x = lerp(-.083, .19, u), w = c(x)[0] * grow, C = Math.cos(v), S = Math.sin(v), toe = Math.max(0, x - .11) ** 2 * 1.6; // つま先は少し反る
    return [x, lerp(y0, y1, .5 + .5 * Math.sign(S) * Math.abs(S) ** .35) + toe - ANK, Math.sign(C) * Math.abs(C) ** .5 * w];
  }, () => color), null);
  edge(.004, .026, 1.03, 0xf3f1ea); edge(.001, .009, .98, 0x2c3036);
  return b;
}

export function createAthlete(scene, mat, shadowOf, model) {
  const G = new THREE.Group(); scene.add(G); const parts = []; mat = softMat({ vertexColors: true }, .06, .5); // 肌と布のやわらかい光り方
  const add = (m, parent = G) => { m.frustumCulled = false; parent.add(m); parts.push(m); return m; };

  const fig = createFigure(model, add), J = fig.J, ROOT = J.pelvis.clone().setY(J.pelvis.y + .03), len = (a, b) => J[a].distanceTo(J[b]);
  const TH = len('hip.R', 'knee.R'), SH = len('knee.R', 'ank.R');
  const pelvis = new THREE.Object3D(), torso = new THREE.Object3D(), head = new THREE.Object3D();

  /* 靴 */
  // 靴の布地と模様。横がかかと→つま先、縦が甲のまわり（1/4が真上）
  const knit = canvasTex(512, 512, (g, W) => {
    g.fillStyle = '#f7cb1c'; g.fillRect(0, 0, W, W);
    for (let y = 0; y < 86; y++) for (let x = 0; x < 64; x++) { g.fillStyle = 'rgba(96,66,0,.26)'; g.beginPath(); g.ellipse(x * 8 + (y & 1) * 4 + 2, y * 6 + 3, 1.7, 2, 0, 0, 7); g.fill(); }
    const k = g.createLinearGradient(400, 0, 500, 0); k.addColorStop(0, 'rgba(200,140,0,0)'); k.addColorStop(1, 'rgba(200,140,0,.75)'); g.fillStyle = k; g.fillRect(400, 0, 112, W);
    g.fillStyle = '#23262b'; g.beginPath(); g.moveTo(0, 0); g.lineTo(62, 0); g.quadraticCurveTo(30, 128, 62, 256); g.lineTo(62, 512); g.lineTo(0, 512); g.fill();
    g.strokeStyle = '#d93a16'; g.lineWidth = 58; for (const x of [215]) for (const s of [1, -1]) { const m = s > 0 ? 0 : 256; g.beginPath(); g.moveTo(x - 34, m - s * 80); g.lineTo(x + 26, m + s * 74); g.stroke(); if (s > 0) { g.beginPath(); g.moveTo(x - 34, 512 - 80); g.lineTo(x - 3, 512); g.stroke(); } }
    g.fillStyle = '#e9b80f'; g.fillRect(190, 98, 180, 60);
  }); knit.flipY = false; knit.anisotropy = 4;
  const upperMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: knit });
  const legs = [1, -1].map(side => {
    const foot = new THREE.Group(); G.add(foot);
    const s = shoeSole(); s.cyl(.04, .043, .022, 0x23262b, -.02, .034, 0, 0, 0, .12);
    for (let i = 0; i < 5; i++) s.box(.007, .005, .036 + i * .003, 0xffffff, .047 + i * .0175, .012 - i * .0098, 0, 0, i % 2 ? .22 : -.22, -.55);
    s.box(.05, .004, .02, 0xffffff, -.005, .03, 0, 0, 0, -.2);
    const sole = s.mesh(mat); sole.geometry.computeBoundingBox(); foot.scale.x = FOOT / sole.geometry.boundingBox.max.x; // つま先の先端＝判定の位置
    add(sole, foot); add(new THREE.Mesh(shoeUpper(), upperMat), foot);
    return { side, foot, S: side > 0 ? 'R' : 'L' };
  });
  parts.forEach(m => shadowOf(m));

  /* 走る足首の道すじ [周期, 前後, 高さ, 足の傾き]。腰の真下を0とする */
  const step = curve([[-.14, .5, .3, .15], [0, .37, ANK, .12], [.05, .27, ANK, 0], [.13, .02, ANK, 0], [.26, -.45, .21, -.95], [.42, -.52, .53, -1.5], [.58, -.14, .53, -1.0], [.72, .3, .47, -.3], [.86, .5, .3, .15], [1, .37, ANK, .12], [1.05, .27, ANK, 0]]);
  const throwPath = curve([[0, -.54, .06, .06], [.3, -.36, .36, .14], [.5, .02, .55, .08], [.7, .36, .4, 0], [1, .38, -.22, -.22]]);
  const v = new THREE.Vector3(), vec = a => new THREE.Vector3(...a), sub = (a, b) => vec(a).sub(vec(b)), Q = () => new THREE.Quaternion();
  const local = (m, x, y, z) => v.set(x, y, z).applyMatrix4(m).toArray();
  const mix = (a, b, k) => a.map((q, i) => lerp(q, b[i], k));
  const rest = fig.rest;

  const out = { hand: [0, 0, 0], hipX: 0, pitch: 0, feet: [[0, 0, 0], [0, 0, 0]] };
  /** p: { x つま先の位置, phase 足の回転, v 速さ, brace 踏ん張り0-1, wobble よろけ0-1, throwK 腕の振り0-1, held 槍を持っているか, time } */
  function pose(p) {
    const b = ease(p.brace), run = Math.min(1, p.v / 2) * (1 - b), amp = .4 + .6 * Math.min(1.05, p.v / 6.5), th = clamp(p.throwK), w = p.wobble;
    const cock = p.held ? ease((p.x + 13) / 6) : 1; // 線が近づくと腕を後ろへ引き、半身になる
    const sway = w * Math.sin(p.time * 9), sw = Math.sin(p.phase + .6) * run;
    const hipX = p.x - lerp(.42, .53 - w * .17, b), hipY = lerp(.915 + .022 * run * Math.cos(2 * p.phase - 4.8) - .015 * run, .8 + w * .03, b);
    const unwind = p.throwK > 0 ? ease(th * 1.4) : 0;
    const yaw = lerp(lerp(-.1 - sw * .16, -.95 - sw * .1, cock * (1 - unwind)), .45 - .25 * ease(p.time * 2), unwind) + sway * .12;
    const lean = lerp(lerp(-.05 - .018 * p.v, .13, cock) * (1 - b), -.3 - w * .33, b);
    pelvis.position.set(hipX, hipY, 0); pelvis.rotation.set(sway * .1, yaw * .35 + sw * .18, lean * .5, 'ZYX');
    torso.position.set(hipX, hipY + .03, 0); torso.rotation.set(sway * .16, yaw, lean, 'ZYX');
    pelvis.updateMatrix(); torso.updateMatrix();
    head.position.set(...local(torso.matrix, J.head.x - ROOT.x, J.head.y - ROOT.y, 0)); head.rotation.set(0, yaw * .25, lean * .45 - b * (.12 + w * .22), 'ZYX');

    fig.put('pelvis', ROOT, pelvis.position, pelvis.quaternion);
    const half = Q().slerpQuaternions(pelvis.quaternion, torso.quaternion, .5), wq = Q().slerpQuaternions(torso.quaternion, head.quaternion, .45);
    fig.put('waist', ROOT, torso.position, half); fig.put('chest', ROOT, torso.position, torso.quaternion);
    fig.put('neck', J.neck, vec(local(torso.matrix, J.neck.x - ROOT.x, J.neck.y - ROOT.y, 0)), wq); fig.put('head', J.head, head.position, head.quaternion);

    legs.forEach((l, i) => {
      const ph = ((p.phase / (Math.PI * 2) + i * .5) % 1 + 1) % 1; let [fx, fy, rot] = step(ph);
      const cross = cock * l.side * .02;
      fx = hipX + lerp(i ? -.2 : .13, fx * amp + .03, run); fy = lerp(ANK, ANK + (fy - ANK) * amp, run); rot *= run * amp;
      // 踏ん張り：右足のつま先は p.x から動かさない。よろけると、つま先を軸にかかとが浮く
      let tx, ty, tr;
      if (!i) { tr = -.3 * w; const c = Math.cos(tr), s = Math.sin(tr); tx = p.x - FOOT * c - ANK * s; ty = -FOOT * s + ANK * c; }
      else { tx = hipX - .47 - w * .08; ty = .2 + w * .24; tr = -1.05 - w * .25; }
      fx = lerp(fx, tx, b); fy = lerp(fy, ty, b); rot = lerp(rot, tr, b);
      const z = l.side * lerp(.075, i ? .11 : .06, b) - cross, hip = local(pelvis.matrix, 0, -.03, J['hip.' + l.S].z), ank = [fx, fy, z];
      l.foot.position.set(fx, fy, z); l.foot.rotation.set(0, i ? .06 : -.03, rot, 'ZYX');
      const top = [fx - Math.sin(rot) * -.0, fy, z], pole = [1, .12, l.side * .1], knee = joint(hip, top, TH, SH, pole), r = rest[l.S], n = vec(pole).cross(sub(top, hip));
      fig.put('thigh.' + l.S, J['hip.' + l.S], vec(hip), frame(sub(knee, hip), n).multiply(r.thigh)); fig.put('shin.' + l.S, J['knee.' + l.S], vec(knee), frame(sub(top, knee), n).multiply(r.shin));
      fig.put('foot.' + l.S, J['ank.' + l.S], vec(top), l.foot.quaternion); out.feet[i] = ank;
    });

    const rs = local(torso.matrix, -.005, .478, .178), ls = local(torso.matrix, -.005, .478, -.178);
    let rh = mix([-.2 + sw * .03, .17, .12], [-.545, .07 + sw * .015, .05], cock), rp = mix([.7, -1, .7], [-.1, -1, .3], cock);
    if (p.throwK > 0) { rh = throwPath(th); rp = mix([-.2, .3, 1], [.1, -.3, 1], th); }
    let lh = mix([.17 + sw * .27, -.2 + sw * .16, .05], [.36, .02 - sw * .05, -.2], cock * (1 - unwind)), lp = mix([-1, -.5, -.35], [.1, -1, -.4], cock);
    if (p.throwK > 0) lh = mix(lh, [-.12, -.3, -.2], unwind);
    const hold = ease((p.time - .22) / .3) * b; // 振り抜いたあと、両腕を広げてつり合いを取る
    if (!p.held) rh = mix(rh, [.16 - w * .16, -.12 + w * .34 + sway * .22, .4], hold);
    lh = mix(lh, [-.06 - w * .12, -.02 + w * .28 - sway * .26, -.46], b * (p.held ? 1 : hold));
    const R = rs.map((q, i) => q + rh[i]), L = ls.map((q, i) => q + lh[i]);
    out.hipX = hipX; out.pitch = (p.tilt ?? 26) * Math.PI / 180 + sw * .015;
    const grip = p.held ? 1 : p.throwK > 0 ? 1 - ease(th * 3) : 0, D = vec([Math.cos(out.pitch), Math.sin(out.pitch), 0]);
    for (const [S, side, tip, po] of [['R', 1, R, rp], ['L', -1, L, lp]]) {
      const w = fig.arm(S, torso, tip, po, side > 0 ? grip : 0, D); if (side > 0) out.hand = w;
    }
    return out;
  }
  return pose;
}

/** 審判。線の横、槍の飛ばない場所に立つ。選手と同じ人体モデルに、えり付きの服と帽子を着せる */
export function createJudge(scene, mat, shadowOf, model) {
  const g = new THREE.Group(); g.position.set(2.3, 0, -3.1); g.rotation.y = -.35; scene.add(g); g.updateMatrixWorld(); const parts = [], add = m => { scene.add(m); parts.push(m); };
  const fig = createFigure(model, add, { parts: ['skin', 'eyes', 'hair', 'suit'], tint: 0xd8c4b4, base: g.matrixWorld }), J = fig.J, ROOT = J.pelvis.clone().setY(J.pelvis.y + .03), I = new THREE.Quaternion(), V3 = a => new THREE.Vector3(...a);
  for (const n of ['pelvis', 'waist', 'chest', 'neck', 'head']) fig.put(n, ROOT, ROOT, I);
  const len = (a, b) => J[a].distanceTo(J[b]);
  for (const [S, s] of [['R', 1], ['L', -1]]) {
    const r = fig.rest[S], hip = J['hip.' + S], ank = [.01, .088, s * .115], pole = [1, 0, s * .1], knee = joint(hip.toArray(), ank, len('hip.R', 'knee.R'), len('knee.R', 'ank.R'), pole), n = V3(pole).cross(V3(ank).sub(hip));
    fig.put('thigh.' + S, hip, hip, frame(V3(knee).sub(hip), n).multiply(r.thigh)); fig.put('shin.' + S, J['knee.' + S], V3(knee), frame(V3(ank).sub(V3(knee)), n).multiply(r.shin)); fig.put('foot.' + S, J['ank.' + S], V3(ank), I);
  }
  const b = new Batch(), hy = J.head.y; // 靴と帽子
  for (const s of [-1, 1]) b.ball(.05, 2.5, .95, .95, 0x22201f, .055, .045, s * .118).box(.24, .016, .088, 0x111111, .055, .009, s * .118);
  b.add(new THREE.SphereGeometry(.108, 24, 12, 0, 6.2832, 0, 1.62).scale(1.06, .86, .9), 0xf6f4ee, J.head.x + .008, hy + .078, 0, 0, 0, -.1).add(new THREE.CylinderGeometry(.078, .078, .006, 24).scale(1.1, 1, .92), 0xf6f4ee, J.head.x + .105, hy + .066, 0, 0, 0, -.2);
  const cap = b.mesh(mat); g.add(cap); parts.push(cap);
  const torso = new THREE.Object3D(); torso.position.copy(ROOT); torso.updateMatrix();
  const flags = [0xd4142a, 0xf6f6f2].map(color => {
    const a = new Batch().cyl(.009, .009, .72, 0x8a6a45, 0, .26, 0); for (let i = 0; i < 16; i++) a.box(.031, .36, .006, color, .02 + i * .03, .43, Math.sin(i * .55) * .03, 0, -Math.cos(i * .55) * .5, 0);
    const q = a.mesh(mat); g.add(q); parts.push(q); return q;
  });
  parts.forEach(m => shadowOf(m));
  /** up: 0で下ろす、1で上げる。[赤（右手）, 白（左手）] */
  return up => [['R', 1], ['L', -1]].forEach(([S, s], i) => {
    const th = lerp(.13, 2.98, up[i]), d = V3([.06 + .1 * Math.sin(th), -Math.cos(th), s * Math.sin(th)]).normalize(), sh = J['sho.' + S], tip = sh.clone().addScaledVector(d, .5).toArray();
    fig.arm(S, torso, tip, [-.5, -.4, s * .9], 0, d); const f = flags[i], along = d.clone().add(V3([.35, 0, 0])).normalize(); // 旗は握った手から先へ
    f.position.set(...tip).addScaledVector(d, .075).add(V3([.01, 0, 0])); f.quaternion.copy(frame(along, V3([0, 0, s]))); f.scale.set(up[i] > .02 ? 1 : .2, 1, 1); // 上げない旗は巻いておく
  });
}

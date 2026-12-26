// 選手と審判。姿勢は骨の位置から計算する。
import * as THREE from '../vendor/three.module.min.js';
import { Batch, Limb, surf, body, curve, joint, lerp, clamp, ease, canvasTex, softMat, random } from './geo.js';

const SKIN = 0x9c6547, SKIN2 = 0x8a543a, HAIR = 0x1b1310, SHIRT = 0xe2401c, SHIRT2 = 0x8f2210, SHORTS = 0x18233b, SOCK = 0xf2f2ee;
export const FOOT = .19, ANK = .088;
const TH = .45, SH = .45, UA = .29, FA = .28;

const LEG = [[0, .09, .1, .092], [.3, .09, .088, .086], [.7, .069, .064, .066], [.93, .06, .05, .056], [1.05, .056, .05, .054], [1.27, .046, .079, .06], [1.5, .042, .063, .051], [1.8, .033, .037, .035], [2.05, .034, .04, .034]];
const ARM = [[-.19, .012, .012, .012], [-.17, .026, .026, .026], [-.1, .047, .048, .047], [.03, .058, .058, .056], [.2, .056, .055, .054], [.34, .047, .045, .044], [.55, .049, .046, .042], [.85, .036, .036, .034], [1, .035, .035, .037], [1.22, .042, .039, .043], [1.6, .031, .028, .033], [2, .022, .02, .027]];

const bump = (p, y, z, sy, sz) => Math.exp(-(((p[1] - y) / sy) ** 2) - ((Math.abs(p[2]) - z) / sz) ** 2);
// 筋肉の起伏。s は付け根0・関節1・先2、v は前が0
const g1 = (a, b, w) => Math.exp(-(((a - b) / w) ** 2)), turn = (v, c, w) => { let d = Math.abs(v - c) % 6.2832; if (d > Math.PI) d = 6.2832 - d; return Math.exp(-((d / w) ** 2)); };
const legRelief = (s, v) => 1 + .05 * g1(s, .74, .13) * (turn(v, .75, .4) + turn(v, 5.53, .4)) - .035 * g1(s, .55, .28) * turn(v, 0, .3) + .05 * g1(s, 1, .06) * turn(v, 0, .55) - .05 * g1(s, 1.0, .07) * turn(v, Math.PI, .6)
  + .055 * g1(s, 1.27, .15) * (turn(v, 2.55, .42) + turn(v, 3.73, .42)) - .05 * g1(s, 1.3, .2) * turn(v, Math.PI, .22) - .03 * g1(s, 1.4, .3) * turn(v, .5, .3) + .05 * g1(s, 1.85, .2) * turn(v, Math.PI, .3);
const armRelief = (s, v) => 1 - .05 * g1(s, .36, .06) + .05 * g1(s, .56, .16) * (turn(v, 0, .7) + turn(v, Math.PI, .7)) - .06 * g1(s, .5, .25) * (turn(v, 1.57, .3) + turn(v, 4.71, .3)) + .04 * g1(s, 1.2, .15) * turn(v, 1.2, .6);
const clothRelief = (s, v) => 1 + .022 * Math.sin(v * 5 + s * 9) * clamp(s * 3) + .016 * Math.sin(v * 9 - s * 13) * clamp(s * 2);

/* 頭。顔の起伏は形に、眉・唇・髪の生え際は絵にする */
const HEAD = curve([[-.03, .024, .05, .043, .002], [-.008, .05, .052, .044, .01], [.012, .073, .054, .046, .014], [.04, .08, .061, .056, .012], [.075, .083, .078, .064, .008], [.115, .084, .094, .069, .004], [.155, .085, .099, .072, .001], [.19, .076, .093, .068, -.002], [.215, .056, .073, .052, -.004], [.23, .032, .044, .031, -.006], [.236, 0, 0, 0, -.007]]);
const warp = v => v - .55 * Math.sin(v); // 顔の側に点を多く集める
const hairline = x => x > .045 ? .184 - (.075 - x) * .25 : x > .014 ? lerp(.118, .172, (x - .014) / .031) : x > -.022 ? .122 : lerp(.122, .05, clamp((-.022 - x) / .05));
function headPoint(u, v) {
  const y = lerp(-.03, .236, 1 - (1 - u) ** 1.12), a = warp(v), c = Math.cos(a), [f, b, w, o] = HEAD(y), p = [c * (c > 0 ? f : b) + o, y, Math.sin(a) * w];
  const h = clamp((p[1] - hairline(p[0])) / .01); p[0] *= 1 + .03 * h; p[2] *= 1 + .035 * h; p[1] += .004 * h * clamp((y - .15) / .05);
  if (c > .15) {
    const t = clamp((.13 - y) / .047), under = y < .08 ? Math.exp(-(((.08 - y) / .0055) ** 2)) : 1;
    p[0] += .0245 * t ** 1.15 * under * Math.exp(-((p[2] / (.0075 + .005 * t)) ** 2)) + .007 * bump(p, .081, .0125, .006, .006)
      - .0125 * bump(p, .117, .031, .0115, .0155) + .005 * bump(p, .136, .026, .007, .022) + .004 * bump(p, .092, .045, .015, .014)
      + .0045 * bump(p, .058, 0, .0045, .019) + .006 * bump(p, .0465, 0, .0048, .016) - .003 * bump(p, .0525, 0, .0018, .02) - .005 * bump(p, .036, 0, .006, .02) + .007 * bump(p, .016, 0, .011, .018);
  }
  return p;
}
function headTexture(skin, hair) {
  const W = 256, n = new THREE.Color(), rnd = random(5), S = new THREE.Color(skin), D = new THREE.Color(hair), LIP = new THREE.Color(0x7c3f34), BL = new THREE.Color(0x9a4a38);
  return Object.assign(canvasTex(W, W, g => {
    const im = g.createImageData(W, W);
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
      const p = headPoint(i / (W - 1), j / (W - 1) * Math.PI * 2), front = p[0] > .03, q = (j * W + i) * 4, grain = rnd();
      n.copy(S).multiplyScalar(.95 + grain * .1);
      if (front) {
        n.lerp(BL, .3 * bump(p, .082, .042, .016, .018) + .22 * bump(p, .085, 0, .012, .012));
        n.lerp(LIP, .8 * clamp(1.5 * (bump(p, .0575, 0, .0042, .0185) + bump(p, .0465, 0, .0048, .0165)))); n.multiplyScalar(1 - .6 * bump(p, .0522, 0, .0013, .02));
        n.multiplyScalar(1 - .32 * bump(p, .119, .031, .0085, .014)); n.multiplyScalar(1 - .5 * bump(p, .0755, .0085, .0024, .0035));
        const arch = .1375 - (Math.abs(p[2]) - .03) ** 2 * 9; n.lerp(D, .88 * clamp(1.4 * Math.exp(-(((p[1] - arch) / .0036) ** 2) - ((Math.abs(p[2]) - .031) / .0165) ** 4) * (.75 + grain * .4)));
      }
      if (p[1] < .05 && p[0] > -.02) n.multiplyScalar(1 - .1 * clamp((.05 - p[1]) / .02)); // ひげのそり跡とあごの影
      const h = clamp((p[1] - hairline(p[0])) / .009 + (grain - .5) * .7); n.lerp(D, h); if (h > .5) n.multiplyScalar(.7 + grain * .75);
      const x = n.getHex(); im.data[q] = x >> 16; im.data[q + 1] = x >> 8 & 255; im.data[q + 2] = x & 255; im.data[q + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }), { flipY: false, anisotropy: 4 });
}
/** 頭（肌の絵つき）と、目・耳（色だけ）を返す */
function makeHead(skin, hair, nu, nv, mat) {
  const face = new THREE.Mesh(surf(nu, nv, headPoint, () => 0xffffff), softMat({ map: headTexture(skin, hair) }, .06, .45)), b = new Batch();
  for (const s of [-1, 1]) {
    b.add(new THREE.SphereGeometry(.0122, 14, 10), 0xe9e4dc, .0605, .1165, s * .0305).add(new THREE.SphereGeometry(.0062, 12, 8).scale(.45, 1, 1), 0x3a2316, .0712, .1163, s * .0312).add(new THREE.SphereGeometry(.0033, 8, 6).scale(.4, 1, 1), 0x080606, .0733, .1163, s * .0313);
    b.add(new THREE.SphereGeometry(.0134, 14, 8, 0, 6.2832, 0, 1.25), skin, .0603, .1168, s * .0305, 0, 0, -.62).add(new THREE.SphereGeometry(.0131, 14, 6, 0, 6.2832, 0, .95), skin, .0602, .1158, s * .0305, Math.PI, 0, .45);
    b.add(new THREE.TorusGeometry(.0165, .0045, 7, 14).scale(.78, 1.3, 1), skin, -.004, .104, s * .073, 0, s * -.35, .12).add(new THREE.SphereGeometry(.016, 10, 8).scale(.75, 1.2, .3), skin, -.002, .103, s * .0695, 0, s * -.35, .12).ball(.0062, 1, 1, .8, skin, .002, .083, s * .0705);
  }
  const rest = b.mesh(mat); face.add(rest); return [face, rest];
}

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

export function createAthlete(scene, mat, shadowOf) {
  const G = new THREE.Group(); scene.add(G); const parts = []; mat = softMat({ vertexColors: true }, .06, .5); // 肌と布のやわらかい光り方
  const add = (m, parent = G) => { m.frustumCulled = false; parent.add(m); parts.push(m); return m; };

  const cloth = softMat({ vertexColors: true }, .01, .45);
  /* 胴体 */
  const T = new Batch(), hem = [[.0, .114, .112, .15, 0], [.09, .104, .1, .14, 0], [.2, .097, .09, .13, .004], [.32, .117, .1, .15, .006], [.41, .12, .112, .164, .002], [.465, .103, .11, .162, -.004], [.505, .08, .09, .13, -.008], [.535, .058, .068, .083, -.008], [.565, .047, .053, .055, -.002], [.6, .043, .049, .047, .004], [.67, .044, .049, .046, .012]];
  const jersey = p => {
    const [x, y, z] = p, az = Math.abs(z), neck = .455 + (x < 0 ? .06 : 0) + az * az * 5;
    if (y > neck || (y > .36 && az > .118 + (.5 - y) * .22)) return SKIN;
    if (y > neck - .014 || (y > .35 && az > .108 + (.5 - y) * .22)) return 0xffffff;
    return az > .1 && y < .36 ? SHIRT2 : SHIRT;
  };
  T.add(body(hem, 44, 40, () => 0xffffff, p => { if (p[0] > .02) p[0] += .012 * bump(p, .385, .068, .045, .05) - .005 * bump(p, .4, 0, .06, .02); if (p[1] < .33) { const f = .0035 * Math.sin(p[2] * 70 + p[1] * 26) * (1 - p[1] * 2.6); p[0] += Math.sign(p[0]) * f; } return p; }), null);
  // 服の色分けは絵にして巻き付ける（ふちがなめらかになる）
  const wrap = curve(hem), kit = canvasTex(384, 384, (g, W) => {
    const im = g.createImageData(W, W), k = new THREE.Color();
    for (let i = 0; i < W; i++) { const y = i / (W - 1) * .66, [f, r, s, o] = wrap(y);
      for (let j = 0; j < W; j++) { const a = j / (W - 1) * Math.PI * 2, c = Math.cos(a); k.set(jersey([c * (c > 0 ? f : r) + o, y, Math.sin(a) * s])); const q = (j * W + i) * 4, h = k.getHex(); im.data[q] = h >> 16; im.data[q + 1] = h >> 8 & 255; im.data[q + 2] = h & 255; im.data[q + 3] = 255; } }
    g.putImageData(im, 0, 0);
  }); kit.flipY = false; kit.needsUpdate = true;
  const tg = T.geometry(), tu = []; for (let i = 0; i <= 44; i++) for (let j = 0; j <= 40; j++) tu.push(i / 44, j / 40);
  tg.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2));
  const torso = add(new THREE.Mesh(tg, softMat({ map: kit }, .015, .4)));
  // 番号札（架空。文字は数字だけ）
  const bibTex = canvasTex(128, 96, g => { g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#18233b'; g.font = '900 70px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('27', 64, 53); });
  const bibGeo = side => { // 体の丸みに沿わせる
    const g = new THREE.PlaneGeometry(.2, .15, 10, 4), P = g.attributes.position, c = curve(hem);
    for (let i = 0; i < P.count; i++) { const z = P.getX(i), y = P.getY(i) + .285, [f, b, s, o] = c(y), q = Math.sqrt(Math.max(0, 1 - (z / s) ** 2)); P.setXYZ(i, side * (q * (side > 0 ? f : b) + (side > 0 ? .011 : .006)) + o, y, -side * z); }
    g.computeVertexNormals(); return g;
  };
  const bibMat = new THREE.MeshLambertMaterial({ map: bibTex }); torso.add(new THREE.Mesh(bibGeo(1), bibMat), new THREE.Mesh(bibGeo(-1), bibMat));
  const pelvis = add(new Batch().add(body([[-.13, .03, .05, .07, 0], [-.1, .088, .115, .13, 0], [-.03, .108, .125, .152, 0], [.05, .106, .108, .147, 0], [.1, .09, .09, .13, 0]], 18, 30, p => p[1] > .035 ? 0xe2401c : SHORTS), null).mesh(cloth));
  const [head, eyes] = makeHead(SKIN, HAIR, 58, 52, mat); add(head); eyes.frustumCulled = false;

  /* 脚・腕・靴 */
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
    const skin = new Limb(LEG, .1, 2.04, 48, 16, (s, v) => s > 1.72 ? SOCK : (s > .9 && s < 1.08 && Math.cos(v) > .3 ? SKIN2 : SKIN), mat, legRelief);
    const wear = new Limb([[-.06, .1, .11, .095], [.15, .108, .112, .104], [.4, .108, .108, .106], [.56, .112, .108, .11], [.565, .09, .086, .086]], -.06, .565, 12, 20, (s, v) => Math.abs(Math.sin(v)) > .97 ? 0xe2401c : SHORTS, cloth, clothRelief);
    add(skin.mesh); add(wear.mesh);
    return { side, foot, skin, cloth: wear };
  });
  const arms = [1, -1].map(side => {
    const l = new Limb(ARM, -.19, 2.02, 38, 16, s => side < 0 && s > 1.78 && s < 1.9 ? 0xffffff : SKIN, mat, armRelief); add(l.mesh);
    const h = new Batch().ball(.036, .82, 1.15, .62, SKIN, 0, -.045, 0);
    for (let i = 0; i < 4; i++) h.ball(.0105, 1.9, 1.05, 1, i % 2 ? SKIN : SKIN2, .02, -.075 + i * .004, -.0225 + i * .015).ball(.0095, 1, 1.7, 1, SKIN, .036, -.062, -.0225 + i * .015);
    h.ball(.0105, 1, 2.1, 1, SKIN, .022, -.04, -side * .024, 0, 0, .5);
    return { side, l, hand: add(h.mesh(mat)) };
  });
  parts.forEach(m => shadowOf(m));

  /* 走る足首の道すじ [周期, 前後, 高さ, 足の傾き]。腰の真下を0とする */
  const step = curve([[-.14, .5, .3, .15], [0, .37, ANK, .12], [.05, .27, ANK, 0], [.13, .02, ANK, 0], [.26, -.45, .21, -.95], [.42, -.52, .53, -1.5], [.58, -.14, .53, -1.0], [.72, .3, .47, -.3], [.86, .5, .3, .15], [1, .37, ANK, .12], [1.05, .27, ANK, 0]]);
  const throwPath = curve([[0, -.54, .06, .06], [.3, -.36, .36, .14], [.5, .02, .55, .08], [.7, .36, .4, 0], [1, .38, -.22, -.22]]);
  const M = new THREE.Matrix4(), v = new THREE.Vector3(), E = new THREE.Euler();
  const local = (m, x, y, z) => v.set(x, y, z).applyMatrix4(m).toArray();
  const mix = (a, b, k) => a.map((q, i) => lerp(q, b[i], k));
  const from = new THREE.Vector3(), X = new THREE.Vector3(), Z = new THREE.Vector3();
  const aim = (mesh, a, b, f) => { from.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]).normalize(); X.set(...f); Z.crossVectors(X, from).normalize(); X.crossVectors(from, Z); mesh.quaternion.setFromRotationMatrix(M.makeBasis(X, from, Z)); mesh.position.set(...b); };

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
    head.position.set(...local(torso.matrix, .012, .615, 0)); head.rotation.set(0, yaw * .25, lean * .45 - b * (.12 + w * .22), 'ZYX');

    legs.forEach((l, i) => {
      const ph = ((p.phase / (Math.PI * 2) + i * .5) % 1 + 1) % 1; let [fx, fy, rot] = step(ph);
      const cross = cock * l.side * .02;
      fx = hipX + lerp(i ? -.2 : .13, fx * amp + .03, run); fy = lerp(ANK, ANK + (fy - ANK) * amp, run); rot *= run * amp;
      // 踏ん張り：右足のつま先は p.x から動かさない。よろけると、つま先を軸にかかとが浮く
      let tx, ty, tr;
      if (!i) { tr = -.3 * w; const c = Math.cos(tr), s = Math.sin(tr); tx = p.x - FOOT * c - ANK * s; ty = -FOOT * s + ANK * c; }
      else { tx = hipX - .47 - w * .08; ty = .2 + w * .24; tr = -1.05 - w * .25; }
      fx = lerp(fx, tx, b); fy = lerp(fy, ty, b); rot = lerp(rot, tr, b);
      const z = l.side * lerp(.075, i ? .11 : .06, b) - cross, hip = local(pelvis.matrix, 0, -.03, l.side * .082), ank = [fx, fy, z];
      l.foot.position.set(fx, fy, z); l.foot.rotation.set(0, i ? .06 : -.03, rot, 'ZYX');
      const top = [fx - Math.sin(rot) * -.0, fy, z], knee = joint(hip, top, TH, SH, [1, .12, l.side * .1]), n = [0, 0, 1];
      l.skin.set(hip, knee, top, n); l.cloth.set(hip, knee, top, n); out.feet[i] = ank;
    });

    const rs = local(torso.matrix, -.005, .458, .158), ls = local(torso.matrix, -.005, .458, -.158);
    let rh = mix([-.2 + sw * .03, .17, .12], [-.545, .07 + sw * .015, .05], cock), rp = mix([.7, -1, .7], [-.1, -1, .3], cock);
    if (p.throwK > 0) { rh = throwPath(th); rp = mix([-.2, .3, 1], [.1, -.3, 1], th); }
    let lh = mix([.17 + sw * .27, -.2 + sw * .16, .05], [.36, .02 - sw * .05, -.2], cock * (1 - unwind)), lp = mix([-1, -.5, -.35], [.1, -1, -.4], cock);
    if (p.throwK > 0) lh = mix(lh, [-.12, -.3, -.2], unwind);
    const hold = ease((p.time - .22) / .3) * b; // 振り抜いたあと、両腕を広げてつり合いを取る
    if (!p.held) rh = mix(rh, [.16 - w * .16, -.12 + w * .34 + sway * .22, .4], hold);
    lh = mix(lh, [-.06 - w * .12, -.02 + w * .28 - sway * .26, -.46], b * (p.held ? 1 : hold));
    const R = rs.map((q, i) => q + rh[i]), L = ls.map((q, i) => q + lh[i]);
    for (const [A, s, h, po] of [[arms[0], rs, R, rp], [arms[1], ls, L, lp]]) {
      const el = joint(s, h, UA, FA, po), f = po.map(q => -q), d = h.map((q, i) => q - s[i]); A.l.set(s, el, h, [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]].map((q, i, r) => q / (Math.hypot(...r) || 1))); aim(A.hand, el, h, f);
    }
    out.hand = [R[0], R[1] + .045, R[2]]; out.hipX = hipX; out.pitch = (p.tilt ?? 26) * Math.PI / 180 + sw * .015;
    return out;
  }
  return pose;
}

/** 審判。線の横、槍の飛ばない場所に立つ */
export function createJudge(scene, mat, shadowOf) {
  const g = new THREE.Group(); g.position.set(2.3, 0, -3.1); g.rotation.y = -.35; scene.add(g);
  const b = new Batch(), NAVY = 0x1d3a5c, PANTS = 0xcfc6ae;
  for (const s of [-1, 1]) {
    const l = new Limb([[0, .085, .095, .085], [1, .066, .064, .066], [2, .062, .066, .064]], 0, 1.98, 20, 14, () => PANTS, mat);
    l.set([0, .9, s * .085], [.015, .48, s * .095], [-.01, .07, s * .1], [0, 0, 1]); b.add(l.g, null);
    b.ball(.05, 2.3, .85, .95, 0x22201f, .045, .042, s * .1);
  }
  b.add(body([[.8, .11, .12, .15, 0], [.92, .118, .118, .155, 0], [1.05, .122, .108, .152, 0], [1.25, .122, .112, .172, 0], [1.36, .1, .108, .176, 0], [1.42, .066, .078, .11, 0], [1.45, .05, .055, .056, 0]], 30, 30, p => p[1] < .93 ? PANTS : p[1] < .96 ? 0x2a2320 : p[1] > 1.425 ? 0xf2f2ee : NAVY), null);
  b.cyl(.044, .046, .12, 0xb98465, .005, 1.5, 0);
  const [face, eyes] = makeHead(0xb98465, 0x4b4540, 34, 32, mat); face.position.set(.006, 1.535, 0); g.add(face); shadowOf(face);
  b.add(new THREE.SphereGeometry(.106, 20, 10, 0, 6.2832, 0, 1.6).scale(1.02, .8, .86), 0xf6f4ee, .002, 1.695, 0).add(new THREE.CylinderGeometry(.075, .075, .007, 20).scale(1.05, 1, .95), 0xf6f4ee, .1, 1.698, 0, 0, 0, -.14);
  const m = b.mesh(mat); g.add(m); shadowOf(m);
  return { arm(color, z) {
    const a = new Batch(), l = new Limb([[0, .05, .05, .052], [1, .046, .046, .046], [1.8, .04, .04, .042]], 0, 1.85, 16, 12, () => NAVY, mat);
    l.set([0, 0, 0], [.01, .29, 0], [.03, .55, 0], [0, 0, -1]); a.add(l.g, null).ball(.038, .9, 1.2, .8, 0xb98465, .03, .56, 0).cyl(.009, .009, .78, 0x8a6a45, .035, .88, 0);
    for (let i = 0; i < 16; i++) a.box(.031, .36, .006, color, .055 + i * .03, 1.08, Math.sin(i * .55) * .03, 0, -Math.cos(i * .55) * .5, 0);
    const q = a.mesh(mat); q.position.set(0, 1.36, z); g.add(q); shadowOf(q); return q;
  } };
}

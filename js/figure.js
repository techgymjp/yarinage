// 人体モデル（assets/athlete.bin と絵）を読み込み、骨の位置に合わせて曲げる。
import * as THREE from '../vendor/three.module.min.js';
import { softMat, joint } from './geo.js';
const V = (a = [0, 0, 0]) => new THREE.Vector3(...a);

/** モデルと絵を読み込む。ゲームが始まる前に待つ */
export async function loadModel() {
  const at = f => new URL('../assets/' + f, import.meta.url).href;
  const tex = async f => { const t = await new THREE.TextureLoader().loadAsync(at(f)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const bin = async () => { const r = await fetch(at('athlete.bin')); if (!r.ok) throw new Error('athlete.bin ' + r.status); return r.arrayBuffer(); };
  const [b, skin, kit, hair, eyes] = await Promise.all([bin(), tex('skin.jpg'), tex('kit.jpg'), tex('hair.webp'), tex('eyes.jpg')]);
  const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, geo = {};
  for (const p of h.parts) {
    const g = geo[p.name] = new THREE.BufferGeometry(), q = new Int16Array(b, o + p.p, p.count * 3), P = new Float32Array(p.count * 3);
    for (let i = 0; i < P.length; i++) P[i] = q[i] / 30000 + (i % 3 === 1 ? 1 : 0);
    const N8 = new Int8Array(b, o + p.n, p.count * 3), N4 = new Int8Array(p.count * 4); for (let i = 0; i < p.count; i++) for (let k = 0; k < 3; k++) N4[i * 4 + k] = N8[i * 3 + k];
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N4, 4), 3, 0, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b, o + p.uv, p.count * 2), 2, true));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(b, o + p.bi, p.count * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(b, o + p.bw, p.count * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o + p.i, p.index), 1));
  }
  return { bones: h.bones, joints: h.joints, geo, tex: { skin, kit, hair, eyes } };
}

/** 長ズボンで隠れる所を抜いた肌（審判用。描く量を減らす） */
function bare({ geo: { skin }, bones }) {
  const g = skin.clone(), I = skin.index.array, B = skin.attributes.skinIndex, out = [], show = bones.map(n => /head|neck|chest|clav|ua|fa|hand/.test(n));
  for (let i = 0; i < I.length; i += 3) if (show[B.getX(I[i])]) out.push(I[i], I[i + 1], I[i + 2]);
  g.setIndex(out); return g;
}

/** 向き d と、それに垂直な軸 n から姿勢を作る */
const _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4();
export function frame(d, n) { _y.copy(d).normalize(); _z.copy(n).addScaledVector(_y, -n.dot(_y)).normalize(); _x.crossVectors(_y, _z); return new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }

export function createFigure(model, add, { parts = ['skin', 'eyes', 'hair', 'kit'], tint = 0xffffff, base = null } = {}) {
  const J = Object.fromEntries(Object.entries(model.joints).map(([k, v]) => [k, V(v)])), id = Object.fromEntries(model.bones.map((n, i) => [n, i]));
  const bones = model.bones.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; }), skeleton = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4()));
  const T = model.tex, all = {
    skin: softMat({ map: T.skin, color: tint }, .045, .35), kit: softMat({ map: T.kit, side: THREE.DoubleSide }, .02, .35),
    hair: softMat({ map: T.hair, alphaTest: .4, side: THREE.DoubleSide }, .05, .25), eyes: new THREE.MeshPhongMaterial({ map: T.eyes, specular: 0x666666, shininess: 90 })
  }; all.suit = all.kit;
  for (const k of parts) { const m = new THREE.SkinnedMesh(base && k === 'skin' ? bare(model) : model.geo[k], all[k]); if (base) m.boundingSphere = new THREE.Sphere(V([0, 1.1, 0]).applyMatrix4(base), 1.4); m.bindMode = THREE.DetachedBindMode; m.bind(skeleton, new THREE.Matrix4()); add(m); }
  const t = V(), one = V([1, 1, 1]), Q = () => new THREE.Quaternion(), FWD = V([1, 0, 0]), rest = {};
  for (const S of ['R', 'L']) { // もとの姿勢での腕・脚・手の向き
    const d = (a, b) => J[b + '.' + S].clone().sub(J[a + '.' + S]), leg = V().crossVectors(FWD, d('hip', 'ank')), arm = V().crossVectors(d('sho', 'elb'), d('elb', 'wri'));
    rest[S] = { thigh: frame(d('hip', 'knee'), leg).invert(), shin: frame(d('knee', 'ank'), leg).invert(), ua: frame(d('sho', 'elb'), arm).invert(), fa: frame(d('elb', 'wri'), arm).invert(), hand: frame(d('wri', 'knu'), J['palm.' + S]).invert(), up: d('sho', 'elb').normalize(), kn: d('wri', 'knu').normalize() };
  }
  const ROOT = J.pelvis.clone().setY(J.pelvis.y + .03), UA = J['sho.R'].distanceTo(J['elb.R']), FA = J['elb.R'].distanceTo(J['wri.R']);
  /** 骨 name を、もとの位置 rest が pos に来るように、向き q で置く */
  function put(name, from, pos, q) { const m = bones[id[name]].matrixWorld.compose(t.copy(from).applyQuaternion(q).negate().add(pos), q, one); if (base) m.premultiply(base); }
  /** 腕と手を tip へ伸ばす。po はひじの向き、g は槍を握る度合い、D は槍の向き。握った槍の位置を返す */
  function arm(S, torso, tip, po, g, D) {
    const side = S === 'R' ? 1 : -1, r = rest[S], O = J['sho.' + S], E = J['elb.' + S], C = J['clav.' + S], up = V([-D.y, D.x, 0]).normalize(), hd = D.clone().negate().add(V([0, 0, .42])).normalize();
    if (g) [0, 1, 2].forEach(i => { const to = tip[i] + (i === 1 ? .045 : 0) - hd.getComponent(i) * .078 - up.getComponent(i) * .03; tip[i] += (to - tip[i]) * g; });
    // 肩は腕の向きに少しついていく
    const at = p => p.clone().sub(ROOT).applyQuaternion(torso.quaternion).add(torso.position), dir = V(tip).sub(at(O)).normalize().applyQuaternion(torso.quaternion.clone().invert());
    const cq = torso.quaternion.clone().multiply(Q().setFromEuler(new THREE.Euler(-side * (.1 + .42 * Math.max(-.2, dir.y)), side * -.3 * dir.x, 0))), cp = at(C), s = O.clone().sub(C).applyQuaternion(cq).add(cp);
    const el = V(joint(s.toArray(), tip, UA, FA, po)), h = V(tip), n = V(po).cross(h.clone().sub(s)), a = el.clone().sub(s).normalize(), f = h.clone().sub(el).normalize();
    const qu = frame(a, n).multiply(r.ua), qf = frame(f, n).multiply(r.fa), low = Q().setFromUnitVectors(r.up.clone().applyQuaternion(cq), a).multiply(cq);
    const qh = frame(f, n.clone().multiplyScalar(-side)).multiply(r.hand); if (g) qh.slerp(frame(hd, up).multiply(r.hand), g);
    const tw = Q().setFromUnitVectors(r.kn.clone().applyQuaternion(qh), f).multiply(qh); // 手首のひねりは、ひじから先に少しずつ分ける
    put('clav.' + S, C, cp, cq); put('ua1.' + S, O, s, low.slerp(qu, .5)); put('ua2.' + S, O, s, qu);
    put('fa1.' + S, E, el, qf.clone().slerp(tw, .2)); put('fa2.' + S, J['wri.' + S], h, qf.slerp(tw, .65)); put('hand.' + S, J['wri.' + S], h, qh);
    return h.addScaledVector(hd, .078).addScaledVector(up, .03).toArray();
  }
  return { J, rest, put, arm };
}

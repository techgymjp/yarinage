// 競技場・選手・審判・槍の見た目。x が走る向き、y が上、z の＋側が選手の右手側。
import * as THREE from '../vendor/three.module.min.js';
import { TUNE } from './physics.js';

const C = { grass: 0x5e9f45, grass2: 0x6aab4e, line: 0xffffff, skin: 0xb97a52, hair: 0x2a1c18, shirt: 0xf0532a, shorts: 0x23304f, sock: 0xffffff, spear: 0xf6f2e6, grip: 0x1d5fa8 };
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

/* ---- 部品を1つのメッシュにまとめ、描画回数を減らす ---- */
class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
    const c = new THREE.Color(color), k = g.attributes.position.count;
    for (const v of g.attributes.position.array) this.p.push(v);
    for (const v of g.attributes.normal.array) this.n.push(v);
    for (let i = 0; i < k; i++) this.c.push(c.r, c.g, c.b);
    return this;
  }
  box(w, h, d, color, x, y, z, rx, ry, rz) { return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz); }
  // 地面の四角（上向き）
  quad(pts, color) {
    const c = new THREE.Color(color);
    for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(pts[i][0], 0, pts[i][1]); this.n.push(0, 1, 0); this.c.push(c.r, c.g, c.b); }
    return this;
  }
  rect(x0, x1, z0, z1, color) { return this.quad([[x0, z1], [x1, z1], [x1, z0], [x0, z0]], color); }
  arc(cx, r0, r1, a0, a1, seg, color) {
    const p = (r, a) => [cx + r * Math.cos(a), r * Math.sin(a)];
    for (let i = 0; i < seg; i++) {
      const a = lerp(a0, a1, i / seg), b = lerp(a0, a1, (i + 1) / seg);
      this.quad([p(r0, b), p(r1, b), p(r1, a), p(r0, a)], color);
    }
    return this;
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return new THREE.Mesh(g, mat);
  }
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createWorld(canvas, mobile) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance', stencil: false });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, .5, .08, 330);
  scene.background = canvasTex(4, 256, (g, w, h) => {
    const k = g.createLinearGradient(0, 0, 0, h);
    k.addColorStop(0, '#2f86c9'); k.addColorStop(.45, '#9ed3ec'); k.addColorStop(.62, '#fdeccb'); k.addColorStop(1, '#fdeccb');
    g.fillStyle = k; g.fillRect(0, 0, w, h);
  });
  scene.fog = new THREE.Fog(0xf3e6cb, 70, 320);
  scene.add(new THREE.HemisphereLight(0xe8f3ff, 0x8a8a5c, 2.0));
  const sun = new THREE.DirectionalLight(0xfff0d0, 2.3); sun.position.set(-4, 7, 6); scene.add(sun);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  // 地面は1枚の中で上から塗り重ねる。奥行きを書かないので、遠くの線もちらつかない
  const flat = new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false });
  const ground = (m, order) => { m.renderOrder = order; m.frustumCulled = false; scene.add(m); return m; };

  /* 芝生 */
  const grass = new Batch().rect(-140, 260, -170, 170, C.grass);
  for (let x = 0; x < 120; x += 10) grass.rect(x, x + 5, -60, 60, C.grass2);
  ground(grass.mesh(flat), -10);

  /* 助走路：近くで見ても地面とわかるよう、粒の模様を付ける */
  const X0 = TUNE.startX - 4, half = Math.asin(2 / 8);
  const tex = canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#2f74ad'; g.fillRect(0, 0, w, w);
    let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 5200; i++) { g.fillStyle = ['#276597', '#3b84c0', '#225a89', '#4a92cb'][i & 3]; g.fillRect(rnd() * w, rnd() * w, 1 + rnd() * 2.4, 1 + rnd() * 2.4); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = mobile ? 2 : 8;
  const shape = [[X0, 2], [X0, -2]];
  for (let i = 0; i <= 16; i++) { const a = lerp(-half, half, i / 16); shape.push([-8 + 8.07 * Math.cos(a), 8.07 * Math.sin(a)]); }
  const rp = [], ruv = [];
  for (let i = 1; i < shape.length - 1; i++) for (const q of [shape[0], shape[i + 1], shape[i]]) { rp.push(q[0], 0, q[1]); ruv.push(q[0] / 1.2, q[1] / 1.2); }
  const rg = new THREE.BufferGeometry();
  rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ruv, 2));
  ground(new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: tex, depthWrite: false, side: THREE.DoubleSide })), -9);

  /* 白線：半径8mの弧。内側のふちが x=0 */
  const L = new Batch(), edge = -8 + 8 * Math.cos(half);
  L.rect(X0, edge, 1.95, 2.0, C.line).rect(X0, edge, -2.0, -1.95, C.line);
  L.arc(-8, 8, 8.07, -half, half, 24, C.line);
  L.rect(edge, edge + .07, 2, 2.75, C.line).rect(edge, edge + .07, -2.75, -2, C.line);
  for (const d of [5, 10, 15, 20, 25, 30]) for (const s of [-1, 1]) L.rect(-d - .05, -d + .05, s > 0 ? 2.1 : -2.5, s > 0 ? 2.5 : -2.1, C.line);
  // 扇形（約29度）と10mごとの弧
  const sec = 28.96 / 2 * Math.PI / 180;
  for (const s of [-1, 1]) {
    const p = (r, o) => [-8 + r * Math.cos(s * sec) - o * Math.sin(s * sec), r * Math.sin(s * sec) + o * Math.cos(s * sec)];
    L.quad([p(8.1, .06), p(112, .06), p(112, -.06), p(8.1, -.06)], C.line);
  }
  for (let d = 20; d <= 100; d += 10) L.arc(-8, 8 + d - .06, 8 + d + .06, -sec, sec, 24, C.line);
  ground(L.mesh(flat), -8);

  /* 芝生の数字（1枚の絵にまとめる） */
  const nums = [20, 30, 40, 50, 60, 70, 80, 90, 100];
  const numTex = canvasTex(1024, 64, g => {
    g.fillStyle = '#fff'; g.font = '900 60px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    nums.forEach((n, i) => g.fillText(n, 56 + i * 112, 35, 108));
  });
  const np = [], nu = [];
  nums.forEach((n, i) => {
    const x0 = n + .5, x1 = n + 3, u0 = i * 112 / 1024, u1 = (i + 1) * 112 / 1024;
    for (const zc of [-1.8]) {
      const v = [[x0, zc - 2, u0, 0], [x0, zc + 2, u1, 0], [x1, zc + 2, u1, 1], [x1, zc - 2, u0, 1]];
      for (const j of [0, 1, 2, 0, 2, 3]) { np.push(v[j][0], 0, v[j][1]); nu.push(v[j][2], v[j][3]); }
    }
  });
  const ng = new THREE.BufferGeometry();
  ng.setAttribute('position', new THREE.Float32BufferAttribute(np, 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute(nu, 2));
  ground(new THREE.Mesh(ng, new THREE.MeshBasicMaterial({ map: numTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })), -7);

  /* まわりの景色。人は置かない */
  const B = new Batch();
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    B.box(150, 1.6, 3, [0xd9dde0, 0x2f86c9][i % 2], 45, .8 + i * 1.5, s * (52 + i * 3));
  }
  for (let i = 0; i < 6; i++) B.box(3, 1.6, 90, [0xd9dde0, 0xf0a03a][i % 2], 135 + i * 3, .8 + i * 1.5, 0);
  for (const [x, z] of [[-25, 58], [115, 58], [-25, -58], [115, -58]]) B.box(1, 34, 1, 0xb9c0c4, x, 17, z).box(1.5, 5, 9, 0xffffff, x, 35, z);
  for (let i = 0; i < 26; i++) {
    const z = -95 + i * 7.6, h = 9 + (i * 37 % 7);
    B.add(new THREE.ConeGeometry(4.6, h, 6), i % 2 ? 0x3f7d4a : 0x4c8c50, 165 + (i * 13 % 9), h / 2 + 4, z);
  }
  // 助走路わきの目印の旗（線の5m手前ごと）
  for (const d of [5, 10, 15, 20, 25, 30]) B.box(.16, .34, .16, d === 5 ? 0xf0532a : 0xffffff, -d, .17, -2.8);
  scene.add(B.mesh(mat));

  /* ---- 選手 ---- */
  const runner = new THREE.Group(); scene.add(runner);
  const part = (fn) => { const b = new Batch(); fn(b); const m = b.mesh(mat); runner.add(m); return m; };
  const limb = (r0, r1, len, color, extra) => part(b => {
    b.add(new THREE.CylinderGeometry(r0, r1, len, 8), color, 0, -len / 2, 0);
    b.add(new THREE.SphereGeometry(r1, 8, 6), color, 0, -len, 0); extra?.(b);
  });
  const TH = .45, SH = .45, UA = .29, FA = .29;
  const torso = part(b => {
    b.add(new THREE.CylinderGeometry(.19, .14, .5, 10).scale(.72, 1, 1), C.shirt, 0, .3, 0);
    b.add(new THREE.SphereGeometry(.19, 10, 6).scale(.72, .4, 1), C.shirt, 0, .55, 0);
    b.add(new THREE.CylinderGeometry(.15, .165, .17, 10).scale(.8, 1, 1), C.shorts, 0, .01, 0);
    b.box(.215, .05, .28, 0xffffff, 0, .36, 0);
    b.add(new THREE.CylinderGeometry(.055, .06, .1, 8), C.skin, .01, .64, 0);
  });
  const head = part(b => {
    b.add(new THREE.SphereGeometry(.115, 12, 9).scale(1, 1.15, .92), C.skin, .015, .12, 0);
    b.add(new THREE.SphereGeometry(.122, 12, 7, 0, 6.3, 0, 1.55).scale(1.02, 1.1, .97), C.hair, -.012, .145, 0, 0, 0, .3);
    b.add(new THREE.SphereGeometry(.07, 8, 6), C.hair, -.125, .16, 0);
    b.box(.03, .03, .035, C.skin, .13, .11, 0);
    for (const s of [-1, 1]) b.box(.012, .025, .02, 0x1b1512, .117, .145, s * .042);
  });
  const legs = [1, -1].map(s => ({
    z: s * .085,
    up: limb(.088, .06, TH, C.skin, b => b.add(new THREE.CylinderGeometry(.1, .098, .24, 9), C.shorts, 0, -.1, 0)),
    lo: limb(.06, .038, SH, C.skin, b => b.add(new THREE.CylinderGeometry(.046, .044, .13, 8), C.sock, 0, -.37, 0)),
    foot: part(shoe)
  }));
  const arms = [1, -1].map(s => ({ z: s * .215, up: limb(.05, .04, UA, C.skin), lo: limb(.04, .03, FA, C.skin, b => b.add(new THREE.SphereGeometry(.045, 7, 6), C.skin, 0, -FA - .02, 0)) }));

  // 靴。原点が足首、つま先の先端がちょうど x=+TOE
  function shoe(b) {
    const side = (pts, w, color) => {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), { depth: w, bevelEnabled: true, bevelSize: .008, bevelThickness: .012, bevelSegments: 2, steps: 1 });
      g.computeBoundingBox(); g.translate(0, 0, -w / 2);
      b.add(g, color);
    };
    side([[-.075, -.08], [.165, -.08], [.182, -.066], [.18, -.058], [-.078, -.056]], .07, 0xffffff);
    side([[-.07, -.052], [.17, -.052], [.172, -.036], [.13, -.012], [.06, .012], [.035, .04], [-.05, .045], [-.072, .01]], .056, 0xffd21f);
    for (let i = 0; i < 4; i++) b.box(.012, .008, .066, 0xffffff, .055 + i * .022, .02 - i * .011, 0, 0, 0, -.42);
    for (const s of [-1, 1]) b.box(.1, .018, .004, C.shirt, .03, -.024, s * .041, 0, 0, .5);
  }

  /* 槍（長さ2.6m、原点は握り） */
  const spear = new Batch()
    .add(new THREE.CylinderGeometry(.017, .011, 1.3, 7), C.spear, -.65, 0, 0, 0, 0, -Math.PI / 2)
    .add(new THREE.CylinderGeometry(.013, .017, .95, 7), C.spear, .475, 0, 0, 0, 0, -Math.PI / 2)
    .add(new THREE.ConeGeometry(.015, .35, 7), 0x7d8790, 1.12, 0, 0, 0, 0, -Math.PI / 2)
    .add(new THREE.CylinderGeometry(.023, .023, .16, 8), C.grip, 0, 0, 0, 0, 0, -Math.PI / 2)
    .add(new THREE.CylinderGeometry(.018, .018, .12, 7), C.shirt, -.8, 0, 0, 0, 0, -Math.PI / 2).mesh(mat);
  spear.frustumCulled = false; scene.add(spear);
  const TIP = 1.295;

  /* 影と、滑った跡 */
  const shTex = canvasTex(64, 64, g => { const k = g.createRadialGradient(32, 32, 2, 32, 32, 32); k.addColorStop(0, 'rgba(0,0,0,.5)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); });
  const shGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false });
  const shadow = () => ground(new THREE.Mesh(shGeo, shMat), -5);
  const bodySh = shadow(), footSh = [shadow(), shadow()], spearSh = shadow();
  footSh.forEach(m => m.scale.set(.42, 1, .2));
  const skid = ground(new THREE.Mesh(new THREE.PlaneGeometry(1, .07).rotateX(-Math.PI / 2).translate(.5, 0, 0), new THREE.MeshBasicMaterial({ color: 0x173b58, transparent: true, opacity: .5, depthWrite: false })), -6);

  /* ---- 審判：線の横、槍の飛ばない場所に立つ ---- */
  const ref = new Batch();
  ref.box(.13, .82, .14, 0xe9e4d4, 0, .43, -.1).box(.13, .82, .14, 0xe9e4d4, 0, .43, .1).box(.2, .06, .13, 0x333333, .03, .03, -.1).box(.2, .06, .13, 0x333333, .03, .03, .1);
  ref.add(new THREE.CylinderGeometry(.2, .18, .6, 10).scale(.75, 1, 1), 0x1f4e79, 0, 1.12, 0).add(new THREE.SphereGeometry(.115, 10, 8).scale(1, 1.15, 1), 0xd9a77c, 0, 1.6, 0);
  ref.add(new THREE.CylinderGeometry(.13, .13, .08, 10), 0xffffff, 0, 1.71, 0).box(.13, .02, .17, 0xffffff, 0, 1.68, .13);
  ref.box(.1, .52, .1, 0x1f4e79, 0, 1.12, 0, 0, 0, 0);
  const judge = ref.mesh(mat); judge.position.set(1.35, 0, -3.1); scene.add(judge);
  const mkArm = color => {
    const b = new Batch().add(new THREE.CylinderGeometry(.05, .045, .58, 8), 0x1f4e79, 0, .29, 0).add(new THREE.CylinderGeometry(.012, .012, .8, 6), 0x7a5a3a, 0, .92, 0);
    for (let i = 0; i < 6; i++) b.box(.09, .34, .015, color, .055 + i * .088, 1.13, Math.sin(i * 1.1) * .035, 0, -Math.cos(i * 1.1) * .4, 0);
    const m = b.mesh(mat); judge.add(m); return m;
  };
  const armRed = mkArm(0xe0182d), armWhite = mkArm(0xffffff);
  armRed.position.set(.02, 1.36, .22); armWhite.position.set(.02, 1.36, -.22);

  /* ---- 姿勢 ---- */
  // 2本の骨で a から b へ届かせる（膝とひじの曲げ）
  function reach(up, lo, ax, ay, bx, by, l1, l2, bend, z) {
    const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), (l1 + l2) * .999) || .001;
    const base = Math.atan2(dx, -dy), k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const a1 = base + bend * k, kx = ax + Math.sin(a1) * l1, ky = ay - Math.cos(a1) * l1;
    const a2 = Math.atan2(bx - kx, -(by - ky));
    up.position.set(ax, ay, z); up.rotation.z = a1; lo.position.set(kx, ky, z); lo.rotation.z = a2;
  }
  const FOOT = .19, ANK = .088;
  // 足首から先の、つま先までの長さを部品の実寸に合わせる
  const footScale = legs.map(l => { l.foot.geometry.computeBoundingBox(); const m = l.foot.geometry.boundingBox.max.x; return FOOT / m; });
  legs.forEach((l, i) => l.foot.scale.x = footScale[i]);

  /** p: { x つま先の位置, phase 足の回転, v 速さ, brace 踏ん張りの度合い0-1, wobble, throwK 腕の振り0-1, held 槍を持っているか, idle } */
  function pose(p) {
    const b = ease(p.brace), run = Math.min(1, p.v / 2.5) * (1 - b), amp = .1 + .055 * p.v;
    const hipX = p.x - lerp(.42, .56 - p.wobble * .16, b), hipY = lerp(.9 - .02 * Math.cos(p.phase * 2) * run - .035 * run, .76, b);
    const lean = lerp(-.05 - .02 * p.v * (1 - b), -.12 - p.wobble * .42, b); // rotation.z のマイナスが前傾
    torso.position.set(hipX, hipY, 0); torso.rotation.z = lean;
    const at = (x, y) => [hipX + x * Math.cos(lean) - y * Math.sin(lean), hipY + x * Math.sin(lean) + y * Math.cos(lean)];
    const [nx, ny] = at(.01, .67); head.position.set(nx, ny, 0); head.rotation.z = lean * .3 - b * .25;
    legs.forEach((l, i) => {
      const ph = ((p.phase / (Math.PI * 2) + i * .5) % 1 + 1) % 1;
      let fx, fy, rot;
      if (ph < .42) { const k = ph / .42; fx = lerp(amp, -amp, k); fy = 0; rot = -Math.max(0, k - .6) * 1.3; }
      else { const k = (ph - .42) / .58; fx = lerp(-amp, amp, ease(k)); fy = Math.sin(Math.PI * k) * (.12 + .055 * p.v); rot = lerp(-.55, .25, k) * Math.min(1, p.v / 3); }
      // 立っているとき
      const sx = i ? -.22 : .12;
      fx = hipX + lerp(sx, fx, run); fy = lerp(0, fy, run); rot *= run;
      // 踏ん張り：右足のつま先が、判定に使う位置 p.x にぴったり重なる
      const tx = i ? hipX - .5 : p.x - FOOT, ty = i ? .05 + p.wobble * .28 : 0;
      fx = lerp(fx, tx, b); fy = lerp(fy, ty, b); rot = lerp(rot, i ? -.6 - p.wobble * .5 : 0, b);
      l.foot.position.set(fx, fy + ANK, l.z); l.foot.rotation.z = rot;
      reach(l.up, l.lo, hipX, hipY - .02, fx, fy + ANK + .02, TH, SH, 1, l.z);
      footSh[i].position.set(fx + .05, 0, l.z); footSh[i].visible = fy < .12;
    });
    const [shx, shy] = at(0, .53), th = ease(p.throwK), sw = Math.sin(p.phase) * run;
    // 右腕：槍を耳の高さで持ち、離すと前へ振り抜く。踏ん張る間は両腕でバランスを取る
    const w = p.wobble * Math.sin(p.time * 11);
    let hx = shx - .4, hy = shy + .27;
    if (th > 0) { const a = lerp(2.2, -.5, th); hx = shx + Math.cos(a) * .52; hy = shy + Math.sin(a) * .52; }
    if (b > .6 && th >= 1) { hx = shx + .38 - p.wobble * .5; hy = shy - .2 + p.wobble * .45 + w * .2; }
    reach(arms[0].up, arms[0].lo, shx, shy, hx, hy, UA, FA, p.held ? -1 : -1, arms[0].z);
    const lx = lerp(lerp(.18, .24 + sw * .26, run), -.3 - p.wobble * .15, b), ly = lerp(lerp(-.42, -.2 + Math.abs(sw) * .1, run), .05 + p.wobble * .4 - w * .25, b);
    reach(arms[1].up, arms[1].lo, shx, shy, shx + lx, shy + ly, UA, FA, -1, arms[1].z);
    if (p.held) { spear.position.set(hx, hy + .05, arms[0].z); spear.rotation.set(0, 0, .16 + sw * .02); }
    spearSh.visible = !p.held;
    bodySh.position.set(hipX, 0, 0); bodySh.scale.set(1.25, 1, .75);
  }

  /** 先端の位置で槍を置く */
  function placeSpear(tipX, tipY, pitch, shake = 0) {
    const a = pitch + shake;
    spear.position.set(tipX - Math.cos(a) * TIP, tipY - Math.sin(a) * TIP, .2); spear.rotation.set(0, 0, a);
    spearSh.position.set(tipX - Math.cos(a) * TIP, 0, .2); const s = 1 / (1 + tipY * .08); spearSh.scale.set(2 * s, 1, .25 * s);
  }
  function setSkid(x0, x1) { skid.visible = x1 > x0 + .01; if (skid.visible) { skid.position.set(x0 - .1, 0, legs[0].z); skid.scale.x = x1 - x0; } }
  function setFlag(kind, k) { // kind: null | 'red' | 'white'
    armRed.rotation.x = kind === 'red' ? lerp(2.9, 0, ease(k)) : 2.9;
    armWhite.rotation.x = kind === 'white' ? lerp(-2.9, 0, ease(k)) : -2.9;
    armRed.scale.x = kind === 'red' ? 1 : .2; armWhite.scale.x = kind === 'white' ? 1 : .2; // 上げない旗は巻いておく
  }

  /* ---- カメラ ---- */
  const cp = new THREE.Vector3(), ct = new THREE.Vector3(), a = new THREE.Vector3(), bb = new THREE.Vector3();
  function look(px, py, pz, tx, ty, tz, fov, k = 1) {
    cp.lerp(a.set(px, py, pz), k); ct.lerp(bb.set(tx, ty, tz), k);
    camera.fov = lerp(camera.fov, fov, k); camera.position.copy(cp); camera.lookAt(ct); camera.updateProjectionMatrix();
  }

  let ratio = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2), W = 1, H = 1;
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  resize();
  return {
    pose, placeSpear, setSkid, setFlag, look, resize, renderer,
    render: () => renderer.render(scene, camera),
    /** 重い端末では、投げと投げの間に解像度を下げる */
    lighten() { const n = Math.max(.75, ratio * .8); if (n < ratio) { ratio = n; resize(); } }
  };
}

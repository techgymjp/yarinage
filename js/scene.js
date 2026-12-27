// 競技場と槍とカメラ。x が走る向き、y が上、z の＋側が選手の右手側。
import * as THREE from '../vendor/three.module.min.js';
import { TUNE } from './physics.js';
import { Batch, lerp, clamp, ease, canvasTex, random } from './geo.js';
import { createAthlete, createJudge } from './athlete.js';

const WHITE = 0xf4f4ee, SUN = [1.6, 7, 5];

/* 雲と、遠くの山なみのある空 */
function skyTexture() {
  const W = 1024, H = 256, rnd = random(11), N = 64, noise = Float32Array.from({ length: N * N }, rnd);
  const at = (x, y, wx) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), g = (p, q) => noise[((q % N + N) % N) * N + (p % wx + wx) % wx]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); };
  return canvasTex(W, H, g => {
    const im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) {
      const e = 1 - y / H; // 0=地平線 1=天頂側
      const r = lerp(212, 48, e ** .6), gg = lerp(226, 112, e ** .62), bb = lerp(236, 186, e ** .75), q = 5 / (e + .22);
      for (let x = 0; x < W; x++) {
        const u = x / W; let n = at(u * 8, q, 8) * .5 + at(u * 16, q * 2.1, 16) * .26 + at(u * 32, q * 4.3, 32) * .15 + at(u * 64, q * 8.7, 64) * .09;
        const c = clamp((n - .5) * 4.2) * clamp(e * 7) * .92, sh = 1 - clamp((n - .62) * 1.7) * .22, i = (y * W + x) * 4;
        d[i] = lerp(r, 252 * sh, c); d[i + 1] = lerp(gg, 250 * sh, c); d[i + 2] = lerp(bb, 248 * sh + 5, c); d[i + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    for (const [col, h0, f, s] of [['#93a9b4', 15, 5, 3], ['#6d8a80', 9, 9, 8], ['#4c6b4d', 6, 40, 5]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 2) g.lineTo(x, H - h0 * (.45 + at(x / W * f, s, f) * 1.1)); g.lineTo(W, H); g.fill();
    }
  });
}

export function createWorld(canvas, mobile, model) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.75;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, .5, .08, 420);
  scene.background = new THREE.Color(0x6b8a58); // 空の絵の下のすき間を埋める
  scene.fog = new THREE.Fog(0xcddde4, 60, 420);
  const hemi = new THREE.HemisphereLight(0xcfe3f7, 0x8d8c78, 1.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 3.0); sun.position.set(...SUN); scene.add(sun);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });

  const skyTex = skyTexture(); skyTex.wrapS = THREE.RepeatWrapping;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2 + .012), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
  sky.renderOrder = -20; sky.frustumCulled = false; scene.add(sky);

  /* 地面。上から塗り重ね、奥行きは書かない（遠くの線がちらつかず、影も乗せやすい） */
  const ground = (m, order) => { m.renderOrder = order; m.frustumCulled = false; scene.add(m); return m; };
  // 近くの細かい模様に、大きなむらを掛けて繰り返しを目立たなくする
  const groundMat = (map, far) => {
    const m = new THREE.MeshBasicMaterial({ map, vertexColors: true, depthWrite: false, side: THREE.DoubleSide }); map.anisotropy = mobile ? 4 : 8;
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float broad = texture2D(map, vMapUv * ${far}).g * .6 + texture2D(map, vMapUv.yx * ${far} * .23).g * .4; diffuseColor.rgb *= .62 + broad * .62;`); };
    m.customProgramCacheKey = () => 'g' + far; return m;
  };
  const rnd = random(7);
  const wrapDots = (g, W, n, draw) => { for (let i = 0; i < n; i++) { const x = rnd() * W, y = rnd() * W; for (const a of [0, x < 12 ? W : -W]) for (const b of [0, y < 12 ? W : -W]) if (!(a || b) || x < 12 || y < 12 || x > W - 12 || y > W - 12) draw(x + a, y + b, i); } };
  const grassTex = canvasTex(512, 512, (g, W) => {
    g.fillStyle = '#8f8f8f'; g.fillRect(0, 0, W, W); g.lineCap = 'round';
    wrapDots(g, W, 15000, (x, y, i) => { const a = (i * 2.399) % 6.28, l = 4 + i % 8, s = 88 + (i * 53) % 130; g.strokeStyle = `rgba(${s},${s + 8},${s - 22},.8)`; g.lineWidth = 1 + i % 3 * .4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); });
  }, true);
  const rubberTex = canvasTex(512, 512, (g, W) => {
    g.fillStyle = '#9d9d9d'; g.fillRect(0, 0, W, W);
    wrapDots(g, W, 11000, (x, y, i) => { const r = 1.3 + i % 5 * .55, s = 116 + (i * 37) % 92; g.fillStyle = 'rgba(40,40,40,.32)'; g.beginPath(); g.arc(x + .8, y + 1, r, 0, 7); g.fill(); g.fillStyle = `rgb(${s},${s},${s})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
  }, true);
  const grassMat = groundMat(grassTex, .043), rubber = groundMat(rubberTex, .037), lane = groundMat(rubberTex, .037);

  const CX = 42, HALF = 44, R0 = 36.5, X0 = TUNE.startX - 4, half = Math.asin(2 / 8);
  const g1 = 0x6f9a3c, g2 = 0x82ad48, grass = new Batch().rect(-160, 260, -190, 190, 0x64893c);
  for (let x = -40; x < 126; x += 6) grass.rect(x, x + 6, -36, 36, (x / 6 & 1) ? g1 : g2);
  ground(grass.mesh(grassMat, 1.1), -10);
  const track = new Batch(), red = new Batch().oval(CX, HALF, R0, R0 + 9.8, 0xc65a3e);
  // 助走路。弧の外は芝
  const pts = []; for (let i = 0; i <= 24; i++) { const a = lerp(-half, half, i / 24); pts.push([-8 + 8.07 * Math.cos(a), 8.07 * Math.sin(a)]); }
  for (let i = 0; i < 24; i++) track.quad([[X0, pts[i + 1][1]], pts[i + 1], pts[i], [X0, pts[i][1]]], 0xffffff);
  const redM = ground(red.mesh(rubber, .62), -9); ground(track.mesh(lane, .62), -8.5);

  /* 白線：半径8mの弧。内側のふちが x=0 */
  const L = new Batch(), edge = -8 + 8 * Math.cos(half), flat = new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false });
  const LL = new Batch(); for (let i = 0; i <= 8; i++) LL.oval(CX, HALF, R0 + i * 1.22, R0 + i * 1.22 + .05, 0xe9e4da);
  L.rect(X0, edge, 1.95, 2, WHITE).rect(X0, edge, -2, -1.95, WHITE).arc(-8, 8, 8.07, -half, half, 40, WHITE);
  L.rect(edge, edge + .07, 2, 2.75, WHITE).rect(edge, edge + .07, -2.75, -2, WHITE);
  const sec = 28.96 / 2 * Math.PI / 180;
  for (const s of [-1, 1]) { const p = (r, o) => [-8 + r * Math.cos(s * sec) - o * Math.sin(s * sec), r * Math.sin(s * sec) + o * Math.cos(s * sec)]; L.quad([p(8.1, .05), p(112, .05), p(112, -.05), p(8.1, -.05)], WHITE); }
  for (let d = 20; d <= 100; d += 10) L.arc(-8, 8 + d - .05, 8 + d + .05, -sec, sec, 24, WHITE);
  for (let d = 1; d < 36; d++) for (const s of [-1, 1]) L.rect(-d - .025, -d + .025, s > 0 ? 1.72 : -1.95, s > 0 ? 1.95 : -1.72, WHITE); // 1mごとの目盛り
  const lanesM = ground(LL.mesh(flat), -8); ground(L.mesh(flat), -8);

  const nums = [20, 30, 40, 50, 60, 70, 80, 90, 100], np = [], nu = [];
  const numTex = canvasTex(1024, 64, g => { g.fillStyle = '#f4f4ee'; g.font = '900 60px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; nums.forEach((n, i) => g.fillText(n, 56 + i * 112, 35, 108)); });
  nums.forEach((n, i) => { const u0 = i * 112 / 1024, u1 = (i + 1) * 112 / 1024, v = [[n + .5, -3.8, u0, 0], [n + .5, .2, u1, 0], [n + 3, .2, u1, 1], [n + 3, -3.8, u0, 1]]; for (const j of [0, 1, 2, 0, 2, 3]) { np.push(v[j][0], 0, v[j][1]); nu.push(v[j][2], v[j][3]); } });
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(np, 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute(nu, 2));
  ground(new THREE.Mesh(ng, new THREE.MeshBasicMaterial({ map: numTex, transparent: true, opacity: .9, depthWrite: false, side: THREE.DoubleSide })), -7);

  let blades;
  /* 線の先の、立っている芝の葉（近くで映る所だけ） */
  { const p = [], n = [], c = [], k = new THREE.Color(); let i = 0, made = 0; const want = mobile ? 7000 : 12000;
    while (made < want && i++ < want * 3) {
      const z = -3 + rnd() * 5.6, x = -.25 + rnd() ** 1.6 * 3.4, r = Math.hypot(x + 8, z); if (Math.abs(z) < 2.03 ? r < 8.085 : x < edge + .09) continue; made++;
      const a = rnd() * 6.28, h = .018 + rnd() * .026, w = .0022 + rnd() * .0018, lx = (rnd() - .5) * .024, lz = (rnd() - .5) * .024, dx = Math.cos(a) * w, dz = Math.sin(a) * w;
      p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + lx, h, z + lz); for (let q = 0; q < 3; q++) { n.push(0, 1, 0); k.setHSL(.235 + (made % 7) * .006, .5, (q == 2 ? .17 : .1) + (made % 5) * .008); c.push(k.r, k.g, k.b); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    blades = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); scene.add(blades); }

  /* 観客席。観客は席の絵に描き込むので、重さは変わらない */
  // 座った絵と、手を上げた絵の2枚。手拍子に合わせて入れ替える
  const seats = cheer => canvasTex(512, 512, (g, W) => {
    const rnd = random(31); g.scale(2, 2); W = 256;
    g.fillStyle = '#aeb2b3'; g.fillRect(0, 0, W, W);
    for (let r = 0; r < 8; r++) { const y = r * 32; g.fillStyle = '#7d8386'; g.fillRect(0, y + 25, W, 7); g.fillStyle = '#c9cccb'; g.fillRect(0, y + 22, W, 3);
      for (let i = 0; i < 14; i++) { const x = 30 + i * 16; g.fillStyle = (i * 7 + r * 5) % 11 == 0 ? '#e8ecee' : i + r & 1 ? '#2d6da5' : '#2a6498'; g.fillRect(x, y + 4, 13, 15); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 14, 13, 5);
        if (rnd() < .72) { // 観客
          const cx = x + 6.5 + rnd() * 2 - 1, up = rnd() < .16 ? -5 : 0, arms = rnd() < (cheer ? .75 : up ? .7 : 0), hop = cheer ? -2.5 : 0, top = y + 1 + up + hop + rnd() * 2, skin = ['#e0b08e', '#c98f68', '#8d5a3c', '#f0c8a6'][rnd() * 4 | 0];
          g.fillStyle = ['#e9e6de', '#c8372a', '#f0b429', '#2b3a55', '#6b7f8c', '#3f7f5a', '#d97a3a', '#f4f4f0', '#8a4a6b', '#4a90c2'][rnd() * 10 | 0]; g.beginPath(); g.roundRect ? g.roundRect(cx - 5, top + 7, 10, 13 - up, 3) : g.rect(cx - 5, top + 7, 10, 13 - up); g.fill();
          if (arms) { g.fillRect(cx - 7, top - 1, 2.4, 11); g.fillRect(cx + 4.6, top - 1, 2.4, 11); }
          g.fillStyle = skin; g.beginPath(); g.arc(cx, top + 4, 3.1, 0, 7); g.fill(); g.fillStyle = ['#241a16', '#4a3222', '#1b1b1f', '#e8e4da', '#b5482f'][rnd() * 5 | 0]; g.beginPath(); g.arc(cx, top + 3, 3.2, Math.PI, 0); g.fill();
        } }
      g.fillStyle = '#c4c6c4'; g.fillRect(4, y + 8, 20, 6); }
  }, true), crowdTex = [seats(false), seats(true)];
  for (const c of crowdTex) { c.anisotropy = mobile ? 4 : 8; renderer.initTexture(c); }
  const st = { p: [], u: [] };
  const slope = (a, b, c, d, w, h) => { for (const [q, u, v] of [[a, 0, 0], [b, w, 0], [c, w, h], [a, 0, 0], [c, w, h], [d, 0, h]]) { st.p.push(...q); st.u.push(u, v); } };
  const B = new Batch(), xa = -50, xb = 134;
  for (const s of [-1, 1]) {
    const z0 = s * 53, z1 = s * 72; slope([xa, 2.4, z0], [xb, 2.4, z0], [xb, 14, z1], [xa, 14, z1], 23, 3);
    B.box(xb - xa, 2.6, .5, 0xd4d6d2, 42, 1.3, z0).box(xb - xa, 20, .6, 0xb9bebd, 42, 10, s * 72.6).box(xb - xa, .5, 24, 0xe9ebe8, 42, 21.5, s * 63, s * -.09).box(xb - xa, 1.1, .3, 0x9ea6a8, 42, 22.4, s * 51.2);
    for (let x = xa + 8; x < xb; x += 16) B.box(.5, 9.5, .5, 0x8f989b, x, 17, s * 68).box(.25, .5, 22, 0x8f989b, x, 21, s * 62, s * -.09);
  }
  slope([140, 2.4, -46], [140, 2.4, 46], [159, 14, 46], [159, 14, -46], 11.5, 3); slope([-56, 2.4, -46], [-56, 2.4, 46], [-75, 14, 46], [-75, 14, -46], 11.5, 3);
  B.box(.5, 2.6, 92, 0xd4d6d2, 140, 1.3, 0).box(.6, 14, 92, 0xb9bebd, 159.5, 7, 0).box(.5, 2.6, 92, 0xd4d6d2, -56, 1.3, 0);
  // 大型の表示板（文字なし）
  B.box(1.5, 9, 22, 0x2a2f35, 163, 21, -18).box(.2, 7.8, 20.6, 0x101820, 162.2, 21, -18).box(1, 17, 1, 0x7b8386, 163.5, 8.5, -25).box(1, 17, 1, 0x7b8386, 163.5, 8.5, -11);
  for (const [x, z] of [[-54, 66], [138, 66], [-54, -66], [138, -66]]) {
    B.cyl(.35, .7, 40, 0xb4bbbd, x, 20, z); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) B.box(.5, 1.05, 1.05, 0xfdfdf4, x - Math.sign(x - 42) * .5, 38.5 + i * 1.35, z - 3.4 + j * 1.35); B.box(.4, 6, 9, 0x8d9598, x, 40.5, z);
  }
  const stadium = new THREE.Group(), stands = B.mesh(mat); stadium.add(stands); scene.add(stadium); const M = new Batch();
  // 助走路わきの目印（線の5m手前ごと）
  for (const d of [5, 10, 15, 20, 25, 30]) M.add(new THREE.ConeGeometry(.09, .3, 14), d === 5 ? 0xf0532a : 0xf2f0e8, -d, .16, -2.5).box(.24, .02, .24, d === 5 ? 0xc93f1a : 0xd8d6ce, -d, .012, -2.5);
  // 助走路のわきの低い板（文字なし）。流れて見えるので速さが伝わる
  for (let i = 0; i < 15; i++) M.box(2.3, .72, .06, [0xf2f0e8, 0x2a6498, 0xe2562c][i % 3], -40 + i * 2.5, .42, -5.2).box(.06, .8, .3, 0x5b6266, -41.2 + i * 2.5, .4, -5.3);
  scene.add(M.mesh(mat));
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(st.p, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(st.u, 2));
  const seatMat = new THREE.MeshBasicMaterial({ map: crowdTex[0], side: THREE.DoubleSide, color: 0xd8dcdc }); stadium.add(new THREE.Mesh(sg, seatMat));
  const crowd = up => { seatMat.map = crowdTex[up ? 1 : 0]; };

  /* 影：同じ形を太陽の向きに地面へつぶして描く。影の絵を別に作らないので軽い */
  const shMat = new THREE.MeshBasicMaterial({ color: 0x0a1420, transparent: true, opacity: .46, depthWrite: false, side: THREE.DoubleSide, fog: false, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp });
  const squash = new THREE.Matrix4().set(1, -SUN[0] / SUN[1], 0, 0, 0, 0, 0, 0, 0, -SUN[2] / SUN[1], 1, 0, 0, 0, 0, 1), shadows = [];
  const shadowOf = src => { if (src.geometry === model.geo.eyes) return; const m = src.isSkinnedMesh ? new THREE.SkinnedMesh(src.geometry, shMat) : new THREE.Mesh(src.geometry, shMat); if (src.isSkinnedMesh) { m.bindMode = src.bindMode; m.bind(src.skeleton, src.bindMatrix); m.frustumCulled = false; } m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; ground(m, -5); shadows.push([m, src]); };

  const poseBody = createAthlete(scene, mat, shadowOf, model);
  const raise = createJudge(scene, mat, shadowOf, model); let raised = '';

  /* 槍（長さ2.6m、原点は握り） */
  const Q = -Math.PI / 2, spear = new Batch()
    .add(new THREE.CylinderGeometry(.0155, .007, 1.3, 12), 0xe9e7df, -.65, 0, 0, 0, 0, Q).add(new THREE.CylinderGeometry(.011, .0155, .95, 12), 0xe9e7df, .475, 0, 0, 0, 0, Q)
    .add(new THREE.ConeGeometry(.0125, .35, 12), 0x8e979d, 1.12, 0, 0, 0, 0, Q)
    .add(new THREE.CylinderGeometry(.0162, .0162, .14, 12), 0xd4361a, .32, 0, 0, 0, 0, Q).add(new THREE.CylinderGeometry(.0145, .0135, .16, 12), 0xd4361a, -.42, 0, 0, 0, 0, Q);
  for (let i = 0; i < 11; i++) spear.add(new THREE.TorusGeometry(.0165, .0062, 6, 12), i & 1 ? 0x23405f : 0x2b4e73, -.07 + i * .0125, 0, 0, 0, Math.PI / 2, 0);
  const sp = spear.mesh(mat), TIP = 1.295; sp.frustumCulled = false; scene.add(sp); shadowOf(sp);

  /* 足もとのやわらかい影と、滑った跡 */
  const blob = canvasTex(64, 64, g => { const k = g.createRadialGradient(32, 32, 2, 32, 32, 32); k.addColorStop(0, 'rgba(0,0,0,.6)'); k.addColorStop(.5, 'rgba(0,0,0,.3)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); });
  const bm = new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, fog: false });
  const feet = [0, 1].map(() => { const m = ground(new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), bm), -4); m.scale.set(.36, 1, .16); return m; });
  const scuff = canvasTex(256, 32, g => { for (let i = 0; i < 260; i++) { const y = 4 + rnd() * 24, x = rnd() * 240; g.fillStyle = `rgba(14,24,36,${.1 + rnd() * .3})`; g.fillRect(x, y, 10 + rnd() * 70, .6 + rnd() * 1.3); } });
  const skid = ground(new THREE.Mesh(new THREE.PlaneGeometry(1, .085).rotateX(-Math.PI / 2).translate(.5, 0, 0), new THREE.MeshBasicMaterial({ map: scuff, transparent: true, depthWrite: false })), -6);

  function pose(p) {
    const o = poseBody(p);
    o.feet.forEach((f, i) => { feet[i].position.set(f[0] + .05, 0, f[2]); feet[i].visible = f[1] < .16; });
    if (p.held) { sp.position.set(...o.hand); sp.rotation.set(0, 0, o.pitch); }
  }
  /** 先端の位置で槍を置く */
  function placeSpear(tipX, tipY, pitch, shake = 0) { const a = pitch + shake; sp.position.set(tipX - Math.cos(a) * TIP, tipY - Math.sin(a) * TIP, .2); sp.rotation.set(0, 0, a); }
  function setSkid(x0, x1) { skid.visible = x1 > x0 + .01; if (skid.visible) { skid.position.set(x0 - .12, 0, .06); skid.scale.x = x1 - x0; } }
  function setFlag(kind, k) { // kind: null | 'red' | 'white'
    const up = [kind === 'red' ? ease(k) : 0, kind === 'white' ? ease(k) : 0]; if (raised !== (raised = up.join())) raise(up);
  }

  /* 風の筋：速いときだけ、カメラのまわりをうっすら流れる */
  const WN = 34, wp = new Float32Array(WN * 18), wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(wp, 3).setUsage(THREE.DynamicDrawUsage));
  const wm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false }), windM = ground(new THREE.Mesh(wg, wm), 5);
  const seeds = Array.from({ length: WN }, () => { const a = rnd() * 6.28, r = 1.35 + rnd() * 2.2; return [rnd() * 14, Math.cos(a) * r, Math.sin(a) * r * .8]; });
  function streaks(x, y, z, k, len) { // k: 濃さ0-1
    wm.opacity = Math.max(0, k) * .3; windM.visible = k > .01; if (!windM.visible) return;
    seeds.forEach(([s, dy, dz], i) => { const x0 = x + ((s - x * 1.6) % 14 + 14) % 14 - 1, yy = Math.max(.12, y + dy), zz = z + dz, o = i * 18, w = .006;
      wp.set([x0, yy - w, zz, x0 + len, yy, zz, x0, yy + w, zz, x0, yy, zz - w, x0 + len, yy, zz, x0, yy, zz + w], o); });
    wg.attributes.position.needsUpdate = true;
  }

  /* カメラ */
  const cp = new THREE.Vector3(), ct = new THREE.Vector3(), a = new THREE.Vector3(), bb = new THREE.Vector3();
  function look(px, py, pz, tx, ty, tz, fov, k = 1) {
    cp.lerp(a.set(px, py, pz), k); ct.lerp(bb.set(tx, ty, tz), k);
    camera.fov = lerp(camera.fov, fov, k); camera.position.copy(cp); camera.lookAt(ct); camera.updateProjectionMatrix(); sky.position.set(cp.x, 0, cp.z);
  }
  const size = new THREE.Vector2();
  let ratio = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect(), W = Math.max(1, r.width), H = Math.max(1, r.height);
    renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  resize();
  /* 上半分に槍、下半分につま先を映すための、もう1台のカメラ */
  const cam2 = new THREE.PerspectiveCamera(60, 1, .08, 420), cp2 = new THREE.Vector3(), ct2 = new THREE.Vector3();
  function lookSpear(px, py, pz, tx, ty, tz, fov, k = 1) {
    cp2.lerp(a.set(px, py, pz), k); ct2.lerp(bb.set(tx, ty, tz), k); cam2.fov = lerp(cam2.fov, fov, k); cam2.position.copy(cp2); cam2.lookAt(ct2);
  }
  function draw(cam, y, h, W, x = 0) { // y は下からの位置
    if (rain.visible) { rain.position.set(cam.position.x, cam.position.y - 4 - performance.now() * .013 % 8, cam.position.z); rain.updateMatrixWorld(); }
    sky.position.set(cam.position.x, 0, cam.position.z); cam.aspect = W / h; cam.updateProjectionMatrix();
    renderer.setViewport(x, y, W, h); renderer.setScissor(x, y, W, h); renderer.render(scene, cam);
  }

  /* 風見の旗：なびく向きが風の向き */
  const vanes = [[-25.5, -3.7], [-9, -3.9], [8, -5.4]].map(([x, z]) => {
    const g = new THREE.Group(), pole = new Batch().cyl(.022, .028, 2.7, 0xe6e8e6, 0, 1.35, 0).ball(.04, 1, 1, 1, 0xd4361a, 0, 2.72, 0).mesh(mat);
    const strips = []; g.position.set(x, 0, z); g.add(pole); scene.add(g);
    for (let i = 0; i < 6; i++) { const m = new Batch().box(.17, .4 - i * .045, .008, i & 1 ? 0xf4f4ee : 0xf0532a, .085, 0, 0).mesh(mat); m.position.set(i ? .165 : .02, i ? 0 : 2.42, 0); (i ? strips[i - 1] : g).add(m); strips.push(m); }
    return strips;
  });
  function wind(w, t) {
    const k = clamp(Math.abs(w) / 3, 0, 1.6), droop = lerp(.32, .02, Math.min(1, Math.sqrt(k)));
    for (const s of vanes) s.forEach((m, i) => { m.rotation.set(0, (i ? 0 : w < 0 ? Math.PI : 0) + Math.sin(t * (4 + 7 * k) - i * 1.1) * (.12 + .16 * k), -droop * (i ? 1 : 1.3)); });
  }

  /* 前の投げで離した位置の印 */
  const mark = new Batch().rect(-.045, .045, 1.35, 1.95, 0xffd21f).rect(-.045, .045, -1.95, -1.35, 0xffd21f).mesh(flat); ground(mark, -7); mark.visible = false;
  const peg = new Batch().add(new THREE.ConeGeometry(.11, .42, 14), 0xffc400, 0, .21, -2.3).add(new THREE.ConeGeometry(.11, .42, 14), 0xffc400, 0, .21, 2.3).mesh(mat); scene.add(peg); peg.visible = false;
  function setMark(x) { mark.visible = peg.visible = x !== null; if (x !== null) mark.position.x = peg.position.x = x; }

  /* ---- 5つの大会の景色。物は最初に全部作っておき、見せるかどうかと色だけを変える ---- */
  // 校庭：校舎と木
  const school = new THREE.Group(); {
    const wall = canvasTex(512, 128, (g, W, H) => { g.fillStyle = '#e6dfcf'; g.fillRect(0, 0, W, H);
      for (let r = 0; r < 3; r++) { g.fillStyle = '#c9c0ad'; g.fillRect(0, r * 42 + 38, W, 5); for (let i = 0; i < 20; i++) { const x = 8 + i * 25.2; g.fillStyle = '#7f8f98'; g.fillRect(x, r * 42 + 9, 19, 24); g.fillStyle = (i * 5 + r * 3) % 7 < 3 ? '#a9c0cc' : '#5e7684'; g.fillRect(x + 1.5, r * 42 + 10.5, 7.5, 21); g.fillRect(x + 10.5, r * 42 + 10.5, 7, 21); } } });
    const b = new THREE.Mesh(new THREE.PlaneGeometry(92, 15), new THREE.MeshBasicMaterial({ map: wall, color: 0xdedede })); b.position.set(28, 7.5, -58); school.add(b);
    const T = new Batch().box(92, 15, 12, 0xd6cfbf, 28, 7.45, -64.1).box(94, .7, 14, 0x9c9688, 28, 15.2, -64).box(9, 4, 9, 0xd6cfbf, 30, 17, -64).box(8, 4.6, 3, 0xbdb4a2, 28, 2.3, -56.6), r = random(5);
    const tree = (x, z, h) => { T.cyl(.22, .34, h * .5, 0x6b4a30, x, h * .25, z); for (let i = 0; i < 4; i++) T.ball(h * (.2 + r() * .1), 1, .9, 1, [0x4d7a35, 0x5b8a3c, 0x416b30][i % 3], x + (r() - .5) * h * .3, h * (.5 + i * .11), z + (r() - .5) * h * .3); };
    for (let i = 0; i < 9; i++) tree(-38 + i * 5.2 + r() * 2 + (i > 3 ? 62 : 0), -46 - r() * 4, 6 + r() * 3); for (let i = 0; i < 12; i++) tree(134 + r() * 8, -48 + i * 8.5, 7 + r() * 4);
    for (let i = 0; i < 40; i++) T.cyl(.04, .04, 2.2, 0x7f9a86, -45 + i * 4.4, 1.1, -43); for (const y of [.5, 1.2, 2.1]) T.box(174, .04, .04, 0x7f9a86, 42, y, -43);
    school.add(T.mesh(mat)); scene.add(school); }
  // 海辺：砂浜、海、灯台
  const shore = new THREE.Group(); {
    const seaMat = groundMat(rubberTex, .021), sandMat = groundMat(rubberTex, .05);
    const S = new Batch().rect(-160, 400, -400, -48, 0xe0cb98).rect(128, 400, -48, 400, 0xe0cb98).mesh(sandMat, 2.2), W = new Batch().rect(-160, 400, -400, -62, 0x2f7f9e).rect(142, 400, -62, 400, 0x2f7f9e).mesh(seaMat, 7), F = new Batch().rect(-160, 142, -63, -61.6, 0xf2f7f6).rect(141.4, 143, -62, 400, 0xf2f7f6).rect(-160, 160, -70, -69.4, 0xb9d9df).rect(150, 150.8, -80, 400, 0xb9d9df).mesh(flat);
    [S, W, F].forEach((m, i) => { m.renderOrder = -9.8 + i * .1; m.frustumCulled = false; shore.add(m); });
    const T = new Batch().cyl(1.5, 2.3, 17, 0xf4f1e8, 172, 8.5, -58).cyl(1.75, 1.95, 3.4, 0xd4442c, 172, 8, -58).cyl(1.9, 1.9, .5, 0x4a5560, 172, 17.2, -58).cyl(1.1, 1.1, 2.2, 0xf9efb0, 172, 18.5, -58).add(new THREE.ConeGeometry(1.6, 1.6, 14), 0xd4442c, 172, 20.4, -58).ball(9, 1.6, .28, 1, 0x8b8a80, 172, 0, -58), r = random(9);
    for (let i = 0; i < 14; i++) T.ball(1.2 + r() * 1.5, 1.4, .6, 1, 0x8d8f8c, 120 + i * 2.4, .1, -61 - r() * 3); // 波消しの岩
    for (const [x, z, k] of [[60, -120, 1], [105, -165, 1.3], [215, -30, 1.4]]) T.box(9 * k, 1.4 * k, 2.6 * k, 0xf4f4ee, x, .7 * k, z).box(3 * k, 1.6 * k, 1.8 * k, 0x3b6f94, x - k, 2.1 * k, z); // 沖の船
    shore.add(T.mesh(mat)); scene.add(shore); }
  // 雨
  const rain = (() => { const n = mobile ? 260 : 420, r = random(3), p = [], c = [];
    for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 1.2 + r() * 9, x = Math.cos(a) * d, z = Math.sin(a) * d, y = r() * 8; for (const o of [0, 8]) p.push(x, y + o, z, x + .03, y + o + .3 + d * .03, z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xdbe6ee, transparent: true, opacity: .42, depthWrite: false, fog: false })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m); return m; })();
  // 夜：照明塔のまぶしい光
  const lamps = new THREE.Group(); {
    const glow = canvasTex(128, 128, g => { const k = g.createRadialGradient(64, 64, 2, 64, 64, 64); k.addColorStop(0, 'rgba(255,255,245,1)'); k.addColorStop(.14, 'rgba(235,242,255,.75)'); k.addColorStop(.4, 'rgba(150,185,255,.2)'); k.addColorStop(1, 'rgba(120,160,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
    const m = new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
    for (const [x, z] of [[-54, 66], [138, 66], [-54, -66], [138, -66]]) { const q = new THREE.Sprite(m); q.position.set(x - Math.sign(x - 42) * 1.5, 40.5, z); q.scale.setScalar(34); lamps.add(q); } scene.add(lamps); }
  // 空の色、地平の色、霧の近さと遠さ、空の光、太陽、芝、助走路、客席、影の濃さ
  const MOOD = [
    { sky: [1.02, .98, .92], back: 0xa08d66, fog: 0xdcd8cc, near: 60, far: 420, hemi: 1.6, sun: 3, sunC: 0xffeccb, grass: [3.3, 1.02, 3.1], lane: 0xbb9364, seat: 0xd8dcdc, shade: .42 },
    { sky: [1, 1, 1], back: 0x6b8a58, fog: 0xcddde4, near: 60, far: 420, hemi: 1.55, sun: 3, sunC: 0xfff1d6, grass: [1, 1, 1], lane: 0x3f7fb8, seat: 0xd8dcdc, shade: .46 },
    { sky: [.4, .43, .47], back: 0x4c5a4a, fog: 0x8d989f, near: 14, far: 210, hemi: 1.5, sun: .9, sunC: 0xdfe8f0, grass: [.52, .56, .62], lane: 0x2b567c, seat: 0x868e94, shade: .16 },
    { sky: [.92, 1.05, 1.08], back: 0x2f7f9e, fog: 0xd4ecf2, near: 90, far: 520, hemi: 1.75, sun: 3.3, sunC: 0xfff6e0, grass: [1.05, 1.08, .95], lane: 0xc4573a, seat: 0xd8dcdc, shade: .48 },
    { sky: [.016, .028, .085], back: 0x0c160f, fog: 0x0d1830, near: 50, far: 330, hemi: .95, sun: 2.7, sunC: 0xe9f0ff, grass: [.4, .46, .5], lane: 0x2b5c92, seat: 0x6a7288, shade: .5 }
  ];
  function meet(i) {
    const m = MOOD[i], town = i === 1 || i === 2 || i === 4;
    stadium.visible = town; redM.visible = lanesM.visible = i > 0; blades.visible = i > 0; school.visible = i === 0; shore.visible = i === 3; rain.visible = i === 2; lamps.visible = i === 4;
    sky.material.color.setRGB(...m.sky); scene.background.set(m.back); scene.fog.color.set(m.fog); scene.fog.near = m.near; scene.fog.far = m.far;
    hemi.intensity = m.hemi; sun.intensity = m.sun; sun.color.set(m.sunC); grassMat.color.setRGB(...m.grass); blades.material.color.setRGB(...m.grass); lane.color.set(m.lane);
    rubber.color.setScalar(i === 4 ? .5 : i === 2 ? .6 : 1); flat.color.setScalar(i === 4 ? .82 : i === 2 ? .8 : 1); seatMat.color.set(m.seat); shMat.opacity = m.shade;
  }
  meet(1);

  /* 挑む相手の記録：芝生に刺さった槍と、その距離の線 */
  let rival = null;
  function setRival(d, spear = true) { // spear: false なら線だけ（大会の通過の線）
    if (rival) { for (const m of rival.children) m.geometry.dispose(); scene.remove(rival); rival = null; }
    if (!d) return;
    rival = new THREE.Group(); const line = new Batch().arc(-8, 8 + d - .07, 8 + d + .07, -.2, .2, 24, 0xffd21f).mesh(flat); line.renderOrder = -7; line.position.y = .004;
    const s = new Batch().cyl(.03, .02, 2.3, 0xd63f16, d - .86, .72, .8, 0, 0, .87).box(.62, .36, .012, 0xffd21f, d - 1.5, 1.74, .8).box(.02, .5, .02, 0x14283c, d - 1.8, 1.67, .8).mesh(mat);
    rival.add(line); if (spear) rival.add(s); else s.geometry.dispose(); scene.add(rival);
  }

  /* つま先の写真：つま先と線が両方入る横からの1枚を撮り、絵として返す */
  const cam3 = new THREE.PerspectiveCamera(34, 1, .05, 420);
  function photo(x) {
    const s = renderer.getSize(size), w = Math.min(s.x, s.y), g = Math.min(5, Math.abs(x)), a = (x < 0 ? x : 0) - .3 - .22 * g, b = x < 0 ? .1 : Math.min(5, x) + .1;
    const D = (b - a + .12) / .58, tx = (a + b) / 2, out = document.createElement('canvas'), px = w * renderer.getPixelRatio(); out.width = out.height = 720;
    cam3.position.set(tx + .12 * D, .1 + .3 * D, .95 * D); cam3.lookAt(tx, .06 + g * .16, .03);
    scene.updateMatrixWorld(); for (const [m, q] of shadows) m.matrixWorld.multiplyMatrices(squash, q.matrixWorld);
    windM.visible = false; renderer.setScissorTest(true); draw(cam3, 0, w, w);
    out.getContext('2d').drawImage(canvas, 0, canvas.height - px, px, px, 0, 0, 720, 720);
    return out;
  }

  return {
    lookSpear, wind, setMark, setRival, crowd, photo, meet,
    pose, streaks, placeSpear, setSkid, setFlag, look, resize, renderer,
    /** split: 槍の画面が占める割合。0なら全画面。side なら上下でなく左右に分ける */
    render(split = 0, side = false) {
      scene.updateMatrixWorld(); for (const [m, s] of shadows) m.matrixWorld.multiplyMatrices(squash, s.matrixWorld);
      const s = renderer.getSize(size), top = Math.round((side ? s.x : s.y) * split); renderer.setScissorTest(true);
      if (top > 1) { windM.visible = wm.opacity > .01; if (side) draw(cam2, 0, s.y, top); else draw(cam2, s.y - top, top, s.x); windM.visible = false; }
      if (side) draw(camera, 0, s.y, s.x - top, top); else draw(camera, 0, s.y - top, s.x); windM.visible = wm.opacity > .01;
    },
    /** 重い端末では、投げと投げの間に解像度を下げる */
    lighten() { const n = Math.max(.75, ratio * .8); if (n < ratio) { ratio = n; resize(); } }
  };
}

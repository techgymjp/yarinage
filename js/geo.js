// 形を作る道具。なめらかな曲面を式から作り、部品をまとめて描画回数を減らす。
import * as THREE from '../vendor/three.module.min.js';
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const TAU = Math.PI * 2;

/** 表 rows=[[位置, 値...], ...] をなめらかに補間する */
export function curve(rows) {
  const n = rows[0].length - 1;
  return s => {
    let i = 0; while (i < rows.length - 2 && s > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], k = clamp((s - a[0]) / (b[0] - a[0])), p = rows[i - 1] || a, q = rows[i + 2] || b, out = [];
    for (let j = 1; j <= n; j++) {
      const h = b[0] - a[0], m0 = (b[j] - p[j]) / ((b[0] - p[0]) || 1) * h, m1 = (q[j] - a[j]) / ((q[0] - a[0]) || 1) * h;
      out.push((2 * k ** 3 - 3 * k * k + 1) * a[j] + (k ** 3 - 2 * k * k + k) * m0 + (3 * k * k - 2 * k ** 3) * b[j] + (k ** 3 - k * k) * m1);
    }
    return out;
  };
}

/** 筒状の曲面。f(u 0-1, 角度) が点を、col(点, u, 角度) が色を返す */
export function surf(nu, nv, f, col, uvScale = [1, 1]) {
  const pos = [], c = [], uv = [], idx = [], k = new THREE.Color();
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = i / nu, v = j / nv * TAU, p = f(u, v); pos.push(...p); uv.push(u * uvScale[0], j / nv * uvScale[1]);
    k.set(col(p, u, v)); c.push(k.r, k.g, k.b);
  }
  const w = nv + 1;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * w + j; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  let vol = 0; // 体積の符号で、面の裏表をそろえる
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, d] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    vol += pos[a] * (pos[b + 1] * pos[d + 2] - pos[b + 2] * pos[d + 1]) - pos[a + 1] * (pos[b] * pos[d + 2] - pos[b + 2] * pos[d]) + pos[a + 2] * (pos[b] * pos[d + 1] - pos[b + 1] * pos[d]);
  }
  if (vol < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; // 継ぎ目の陰影をつなぐ
  for (let i = 0; i <= nu; i++) {
    const a = i * w, b = a + nv, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1;
    N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l);
  }
  return g;
}
/** 縦に積んだ断面から作る。rows=[高さ, 前の半径, 後ろの半径, 横の半径, 前後のずれ] */
export function body(rows, nu, nv, col, dent) {
  const c = curve(rows), y0 = rows[0][0], y1 = rows[rows.length - 1][0];
  return surf(nu, nv, (u, v) => {
    const y = lerp(y0, y1, u), [f, b, s, o] = c(y), q = Math.cos(v), p = [q * Math.max(0, q > 0 ? f : b) + o, y, Math.sin(v) * Math.max(0, s)];
    return dent ? dent(p) : p;
  }, col);
}

/** 部品を1つのメッシュにまとめる */
export class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  add(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
    const o = this.p.length / 3, a = geo.attributes, k = a.position.count;
    for (const v of a.position.array) this.p.push(v);
    for (const v of a.normal.array) this.n.push(v);
    if (color === null) for (const v of a.color.array) this.c.push(v);
    else { const c = new THREE.Color(color); for (let i = 0; i < k; i++) this.c.push(c.r, c.g, c.b); }
    if (geo.index) for (const v of geo.index.array) this.i.push(v + o); else for (let i = 0; i < k; i++) this.i.push(i + o);
    return this;
  }
  box(w, h, d, color, ...r) { return this.add(new THREE.BoxGeometry(w, h, d), color, ...r); }
  cyl(r0, r1, h, color, ...r) { return this.add(new THREE.CylinderGeometry(r0, r1, h, 12), color, ...r); }
  ball(r, sx, sy, sz, color, ...q) { return this.add(new THREE.SphereGeometry(r, 10, 7).scale(sx, sy, sz), color, ...q); }
  quad(pts, color) { // 地面の四角（上向き）
    const c = new THREE.Color(color), o = this.p.length / 3;
    for (const q of pts) { this.p.push(q[0], 0, q[1]); this.n.push(0, 1, 0); this.c.push(c.r, c.g, c.b); }
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); return this;
  }
  rect(x0, x1, z0, z1, color) { return this.quad([[x0, z1], [x1, z1], [x1, z0], [x0, z0]], color); }
  arc(cx, r0, r1, a0, a1, seg, color) {
    const p = (r, a) => [cx + r * Math.cos(a), r * Math.sin(a)];
    for (let i = 0; i < seg; i++) { const a = lerp(a0, a1, i / seg), b = lerp(a0, a1, (i + 1) / seg); this.quad([p(r0, b), p(r1, b), p(r1, a), p(r0, a)], color); }
    return this;
  }
  oval(cx, half, r0, r1, color) { // 陸上トラックの形
    this.rect(cx - half, cx + half, r0, r1, color).rect(cx - half, cx + half, -r1, -r0, color);
    return this.arc(cx + half, r0, r1, -Math.PI / 2, Math.PI / 2, 40, color).arc(cx - half, r0, r1, Math.PI / 2, Math.PI * 1.5, 40, color);
  }
  geometry(uvSize) {
    const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    F('position', this.p, 3); F('normal', this.n, 3); F('color', this.c, 3); g.setIndex(this.i);
    if (uvSize) { const uv = []; for (let i = 0; i < this.p.length; i += 3) uv.push(this.p[i] / uvSize, this.p[i + 2] / uvSize); F('uv', uv, 2); }
    return g;
  }
  mesh(mat, uvSize) { return new THREE.Mesh(this.geometry(uvSize), mat); }
}

/** 関節で切れ目なく曲がる腕・脚。毎コマ、骨の位置から表面を作り直す（1本あたり数百点） */
export class Limb {
  /** relief(s, 角度) は筋肉やしわの起伏（半径への倍率） */
  constructor(rows, s0, s1, nu, nv, col, mat, relief) {
    this.s = []; this.r = []; this.nv = nv; this.nu = nu; const c = curve(rows), n = (nu + 1) * (nv + 1), cs = [], k = new THREE.Color(), idx = [], w = nv + 1;
    for (let i = 0; i <= nu; i++) { const s = lerp(s0, s1, i / nu); this.s.push(s); this.r.push(c(s)); for (let j = 0; j <= nv; j++) { k.set(col(s, j / nv * TAU)); cs.push(k.r, k.g, k.b); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * w + j; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
    this.q = []; for (const s of this.s) for (let j = 0; j <= nv; j++) this.q.push(relief ? relief(s, j / nv * TAU) : 1);
    this.g = new THREE.BufferGeometry(); this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3);
    for (const [name, a] of [['position', this.P], ['normal', this.N]]) { const b = new THREE.BufferAttribute(a, 3); b.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute(name, b); }
    this.g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); this.g.setIndex(idx);
    this.mesh = new THREE.Mesh(this.g, mat); this.mesh.frustumCulled = false;
  }
  /** a 付け根, k 関節, b 先（[x,y,z]）、n 曲がる面に垂直な向き */
  set(a, k, b, n) {
    const q = [0, 0, 0], d = [0, 0, 0]; let o = 0;
    for (let i = 0; i <= this.nu; i++) {
      const s = this.s[i], [rf, rb, rs] = this.r[i], h = .24, m = clamp((s - (1 - h)) / (2 * h));
      for (let j = 0; j < 3; j++) {
        const A = k[j] - a[j], B = b[j] - k[j];
        if (m <= 0) q[j] = a[j] + A * s; else if (m >= 1) q[j] = k[j] + B * (s - 1);
        else q[j] = k[j] - A * h * (1 - m) ** 2 + B * h * m * m;
        d[j] = lerp(A, B, m);
      }
      const dl = Math.hypot(...d) || 1, dx = d[0] / dl, dy = d[1] / dl, dz = d[2] / dl;
      let X = n[1] * dz - n[2] * dy, Y = n[2] * dx - n[0] * dz, Z = n[0] * dy - n[1] * dx; const l = Math.hypot(X, Y, Z) || 1; X /= l; Y /= l; Z /= l;
      const U = Y * dz - Z * dy, V = Z * dx - X * dz, W = X * dy - Y * dx;
      for (let j = 0; j <= this.nv; j++) {
        const v = j / this.nv * TAU, c = Math.cos(v), e = Math.sin(v), z = this.q[i * (this.nv + 1) + j], r = (c > 0 ? rf : rb) * z, y = rs * z;
        this.P[o] = q[0] + X * c * r + U * e * y; this.P[o + 1] = q[1] + Y * c * r + V * e * y; this.P[o + 2] = q[2] + Z * c * r + W * e * y; o += 3;
      }
    }
    this.normals();
  }
  normals() { // となりの点との差から面の向きを出す。起伏にも光が正しく当たる
    const { P, N, nu, nv } = this, w = nv + 1;
    for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) {
      const a = (Math.max(0, i - 1) * w + j) * 3, b = (Math.min(nu, i + 1) * w + j) * 3, c = (i * w + (j + nv - 1) % nv) * 3, d = (i * w + j + 1) * 3, o = (i * w + j) * 3;
      const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[d] - P[c], by = P[d + 1] - P[c + 1], bz = P[d + 2] - P[c + 2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
      N[o] = x; N[o + 1] = y; N[o + 2] = z; if (!j) { N[o + nv * 3] = x; N[o + nv * 3 + 1] = y; N[o + nv * 3 + 2] = z; }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

/** 2本の骨で a から b へ届く関節の位置。pole の向きへ曲がる */
export function joint(a, b, l1, l2, pole) {
  const d = b.map((v, i) => v - a[i]); let L = Math.hypot(...d) || .001; const max = (l1 + l2) * .998;
  if (L > max) { for (let i = 0; i < 3; i++) b[i] = a[i] + d[i] * max / L; d.forEach((v, i) => d[i] = v * max / L); L = max; }
  const n = d.map(v => v / L), t = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2], p = pole.map((v, i) => v - n[i] * t), pl = Math.hypot(...p) || 1;
  const x = (l1 * l1 + L * L - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return a.map((v, i) => v + n[i] * x + p[i] / pl * h);
}

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function random(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }

/** 肌や布らしい光り方：弱いつやと、輪郭に回り込む空の光 */
export function softMat(o, shine = .06, rim = .5) {
  const m = new THREE.MeshPhongMaterial({ ...o, specular: new THREE.Color(shine, shine, shine), shininess: 22 });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <specularmap_fragment>', 'float specularStrength = smoothstep(.03, .22, diffuseColor.r) * .9 + .1;').replace('#include <envmap_fragment>', `#include <envmap_fragment>
    float edge = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
    outgoingLight += (diffuseColor.rgb * .8 + .06) * vec3(.62, .78, 1.0) * edge * ${rim.toFixed(2)} * (.6 + .4 * normal.y);`); };
  m.customProgramCacheKey = () => 'soft' + rim; return m;
}

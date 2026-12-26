#!/usr/bin/env python3
"""選手の3Dモデルを組み立てて assets/ に書き出す（ゲームの実行には不要。作り直すときだけ使う）。
元データ: MakeHuman の人体データ（CC0 1.0）。npm の ara3d-data 1.4.0 の package/assets を引数で渡す。
使い方: python3 tools/build_athlete.py <assetsフォルダ> assets
"""
import sys, gzip, struct, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
DT = dict(Uint32Array='<u4', Uint16Array='<u2', Uint8Array='u1', Float32Array='<f4', Int16Array='<i2')
def load(f):
    b = gzip.decompress(open(os.path.join(SRC, f), 'rb').read()); n = struct.unpack_from('<I', b, 4)[0]
    h = json.loads(b[8:8 + n]); o = 8 + n
    return h['meta'], {a['name']: np.frombuffer(b, DT[a['type']], a['length'], o + a['offset']) for a in h['arrays']}

meta, base = load('base.pack'); tm, T = load('targets.pack')
V = base['positions'].reshape(-1, 3).astype(float).copy()
def morph(name, k):
    o, n, s = tm['targets'][name]; i = np.cumsum(T['idx'][o:o + n].astype(int)); j = slice(o, o + n)
    for a, (lo, hi) in enumerate((('xlo', 'xhi'), ('ylo', 'yhi'), ('zlo', 'zhi'))):
        d = np.cumsum(T[lo][j].astype(np.uint16) | (T[hi][j].astype(np.uint16) << 8), dtype=np.uint16).astype(np.int16)  # 番号も値も、前との差で書かれている
        np.add.at(V[:, a], i, d * s * k)
MUS = .7
for r, k in (('asian', .5), ('caucasian', .25), ('african', .25)): morph(f'macrodetails/{r}-male-young', k)
for m, k in (('maxmuscle', MUS), ('averagemuscle', 1 - MUS)):
    morph(f'macrodetails/universal-male-young-{m}-averageweight', k)
    morph(f'macrodetails/proportions/male-young-{m}-averageweight-idealproportions', k * .7)
    morph(f'macrodetails/height/male-young-{m}-averageweight-maxheight', k * .25)

# ゲームの向き（前が +x、右が +z）
def turn(p): return np.stack([p[:, 2], p[:, 1], -p[:, 0]], 1)
J = lambda n: V[meta['joints'][n]].mean(0)
bones = {b['name']: b for b in meta['bones']}
leg = np.linalg.norm(J('upperleg01.R____head') - J('lowerleg01.R____head')) + np.linalg.norm(J('lowerleg01.R____head') - J('foot.R____head'))

# 指を軽く握らせる
nV = len(V); off = base['wOff']; WB, WV = base['wBone'], base['wVal']; names = [b['name'] for b in meta['bones']]
def rot(axis, a):
    x, y, z = axis / np.linalg.norm(axis); c, s = np.cos(a), np.sin(a); C = 1 - c
    return np.array([[c + x*x*C, x*y*C - z*s, x*z*C + y*s], [y*x*C + z*s, c + y*y*C, y*z*C - x*s], [z*x*C - y*s, z*y*C + x*s, c + z*z*C]])
BM = {n: np.eye(4) for n in names}; palm = {}
for S, curl in (('R', (52, 62, 34)), ('L', (62, 74, 44))):
    k = J(f'finger2-1.{S}____head') - J(f'finger5-1.{S}____head'); k /= np.linalg.norm(k)
    d = J(f'finger3-1.{S}____head') - J(f'wrist.{S}____head'); d /= np.linalg.norm(d)
    n = np.cross(d, k); n /= np.linalg.norm(n); 
    if n @ (J(f'finger1-3.{S}____head') - J(f'finger2-1.{S}____head')) < 0: n = -n  # 親指のある側が手のひら
    palm[S] = (d, k, n); s = 1 if np.cross(k, d) @ n > 0 else -1
    for f in range(2, 6):
        M = np.eye(4)
        for q in range(3):
            b = f'finger{f}-{q+1}.{S}'; h = J(b + '____head'); R = np.eye(4); R[:3, :3] = rot(k, s * np.radians(curl[q] + (f - 2) * 3)); R[:3, 3] = h - R[:3, :3] @ h
            M = M @ R; BM[b] = M
    M = np.eye(4)
    for q, a in enumerate((18, 24, 30)):
        b = f'finger1-{q+1}.{S}'; h = J(b + '____head'); ax = np.cross(J(f'finger1-3.{S}____tail') - h, n - .25 * k + .15 * d); R = np.eye(4); R[:3, :3] = rot(ax, np.radians(a)); R[:3, 3] = h - R[:3, :3] @ h
        M = M @ R; BM[b] = M
JP = {k: V[v].mean(0) for k, v in meta['joints'].items()}
own = np.repeat(np.arange(nV), np.diff(off)); P1 = np.concatenate([V, np.ones((nV, 1))], 1)
MS = np.stack([BM[n] for n in names])[WB]; NV = np.zeros((nV, 3)); np.add.at(NV, own, np.einsum('nij,nj->ni', MS[:, :3], P1[own]) * WV[:, None])
tot = np.zeros(nV); np.add.at(tot, own, WV); ok = tot > .5; V[ok] = NV[ok] / tot[ok, None]

SCALE = .9 / leg; foot = min(JP['foot.R____head'][1], JP['foot.L____head'][1])
def world(p): q = turn(p) * SCALE; q[:, 1] += .088 - foot * SCALE; return q
W = world(V); JW = {k: world(v[None])[0] for k, v in JP.items()}
X0 = JW['upperleg01.R____head'][0]; W[:, 0] -= X0
for k in JW: JW[k][0] -= X0
print('身長', W[:13380, 1].max().round(3), {k: JW[k + '____head'].round(3).tolist() for k in ('upperleg01.R', 'lowerleg01.R', 'foot.R', 'clavicle.R', 'upperarm01.R', 'lowerarm01.R', 'wrist.R', 'neck01', 'head', 'spine03', 'spine01')})

# 骨を23本にまとめる
RB = ['pelvis', 'waist', 'chest', 'neck', 'head'] + [f'{b}.{s}' for s in 'RL' for b in ('clav', 'ua1', 'ua2', 'fa1', 'fa2', 'hand', 'thigh', 'shin', 'foot')]
def reduce(n):
    s = n[-1] if n[-2:] in ('.L', '.R') else ''
    for k, v in (('spine05', 'pelvis'), ('root', 'pelvis'), ('pelvis', 'pelvis'), ('spine04', 'waist'), ('spine03', 'waist'), ('spine', 'chest'), ('breast', 'chest'), ('neck', 'neck')):
        if n.startswith(k): return v
    for k, v in (('clavicle', 'clav'), ('shoulder', 'ua1'), ('upperarm01', 'ua1'), ('upperarm02', 'ua2'), ('lowerarm01', 'fa1'), ('lowerarm02', 'fa2'), ('wrist', 'hand'), ('metacarpal', 'hand'), ('finger', 'hand'), ('upperleg', 'thigh'), ('lowerleg', 'shin'), ('foot', 'foot'), ('toe', 'foot')):
        if n.startswith(k): return f'{v}.{s}'
    return 'head'
RI = np.array([RB.index(reduce(n)) for n in names]); WT = np.zeros((nV, len(RB))); np.add.at(WT, (own, RI[WB]), WV)
WT[WT.sum(1) == 0, 4] = 1; WT /= WT.sum(1, keepdims=True); A = lambda *k: [RB.index(x) for x in k]

FV, FU = base['faceVerts'].reshape(-1, 4).astype(int), base['faceUVs'].reshape(-1, 4).astype(int); UV = base['uvs'].reshape(-1, 2).astype(float)
def tris(f): t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); return t
def normals(P, t):
    n = np.zeros_like(P); f = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]])
    for i in range(3): np.add.at(n, t[:, i], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
TV, TU = tris(FV), tris(FU); good = (TV[:, 0] != TV[:, 1]) & (TV[:, 1] != TV[:, 2]) & (TV[:, 0] != TV[:, 2]); TV, TU = TV[good], TU[good]
NB = normals(W, TV)
if np.einsum('ij,ij->', W[TV[:, 0]], np.cross(W[TV[:, 1]], W[TV[:, 2]])) < 0: raise SystemExit('面の向きが逆')

# ---- 服：体の表面から少し浮かせた面を作り、式で決めた線できれいに切る
SHR = JW['upperarm01.R____head']; NK = JW['neck01____head']; HIP = JW['upperleg01.R____head']; CH = JW['spine03____head']
top = W[(np.abs(W[:, 2]) < SHR[2] * .75) & (np.abs(W[:, 2]) > SHR[2] * .6) & (np.arange(nV) < 13380)][:, 1].max(); WAIST = HIP[1] + .075
def topF(p):
    y, z, front = p[:, 1], np.abs(p[:, 2]), 1 / (1 + np.exp(-(p[:, 0] - NK[0] - .005) / .012))
    cy = top + .012; ry = .05 + .062 * front; neck = (np.hypot((y - cy) / ry, z / .082) - 1) * .06
    neck = np.where(y > cy, np.maximum(neck, z - .082), neck)
    arm = np.hypot((y - SHR[1] - .012) * .92, z - SHR[2] - .03) - .1
    return np.minimum(np.minimum(np.minimum(neck, arm), y - WAIST + .045), top + .03 - y)
HEM = HIP[1] - .27
def shortF(p): return np.minimum(p[:, 1] - HEM - .25 * (np.abs(p[:, 2]) - .1) * 0, WAIST + .022 + .01 * np.clip(-p[:, 0] / .1, -1, 1) - p[:, 1])
def shell(field, keep, dist, iters, tweak=None):
    P = W; F = field(P); sel = keep[TV].all(1) & (F[TV].max(1) > -.03); t = TV[sel]
    ids, inv = np.unique(t, return_inverse=True); t = inv.reshape(-1, 3); p0, n0, w = P[ids], NB[ids], WT[ids]
    # いちばん大きなつながりだけ使う
    lab = np.arange(len(ids)); 
    while True:
        m = lab[t].min(1); nl = lab.copy(); [np.minimum.at(nl, t[:, i], m) for i in range(3)]
        if (nl == lab).all(): break
        lab = nl
    f0 = field(p0); inside = np.where(f0 > 0, lab, -1); big = np.bincount(inside[inside >= 0]).argmax(); t = t[(lab[t] == big).all(1)]
    e = np.unique(np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0); deg = np.maximum(np.bincount(e.ravel(), minlength=len(ids)), 1)
    def avg(q): s = np.zeros_like(q); np.add.at(s, e[:, 0], q[e[:, 1]]); np.add.at(s, e[:, 1], q[e[:, 0]]); return s / deg[:, None]
    d = dist(p0); n = n0.copy()
    for _ in range(4): n = avg(n) * .6 + n * .4; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    p = p0 + n * d[:, None]
    for _ in range(iters):
        p = p * .45 + avg(p) * .55; g = ((p - p0) * n).sum(1); p = p0 + n * np.maximum(d * .75, g)[:, None]  # 模様がゆがまないよう、面に垂直な動きだけ残す
    if tweak: p = tweak(p, p0)
    # field=0 の線で三角形を切る
    P2, W2, O2, tri, cache = list(p), list(w), list(p0), [], {}
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if k not in cache:
            s = f0[a] / (f0[a] - f0[b]); cache[k] = len(P2)
            P2.append(p[a] + (p[b] - p[a]) * s); W2.append(w[a] + (w[b] - w[a]) * s); O2.append(p0[a] + (p0[b] - p0[a]) * s)
        return cache[k]
    for a in t:
        poly = []
        for i in range(3):
            u, v = a[i], a[(i + 1) % 3]
            if f0[u] > 0: poly.append(u)
            if (f0[u] > 0) != (f0[v] > 0): poly.append(cut(u, v))
        for i in range(1, len(poly) - 1): tri.append((poly[0], poly[i], poly[i + 1]))
    tri = np.array(tri); u, inv = np.unique(tri, return_inverse=True)
    return np.array(P2)[u], np.array(W2)[u], np.array(O2)[u], inv.reshape(-1, 3)
isBody = np.zeros(nV, bool); isBody[np.unique(TV)] = True
armW = WT[:, A('fa1.R', 'fa2.R', 'hand.R', 'fa1.L', 'fa2.L', 'hand.L')].sum(1) + WT[:, A('ua2.R', 'ua2.L')].sum(1) * .9
def folds(p, p0): # 胸からまっすぐ下がる布と、たるみ
    a = np.arctan2(p[:, 2], p[:, 0] + .012); y = p0[:, 1]; up = np.clip((SHR[1] - .1 - y) / .08, 0, 1); dn = np.clip((y - WAIST - .03) / .1, 0, 1); k = up * dn; k = k * k * (3 - 2 * k)
    f = np.where(np.cos(a) > 0, .132, .118); e = 1 / np.sqrt((np.cos(a) / f) ** 2 + (np.sin(a) / .172) ** 2); q = np.hypot(p[:, 0] + .012, p[:, 2]); m = 1 + np.maximum(0, e / np.maximum(q, 1e-6) - 1) * k; p = p.copy(); p[:, 0] = (p[:, 0] + .012) * m - .012; p[:, 2] *= m
    k = np.clip((CH[1] + .1 - p0[:, 1]) / .2, 0, 1); a = np.arctan2(p0[:, 2], p0[:, 0]); q = .0042 * k * (np.sin(a * 9 + p0[:, 1] * 38) + .7 * np.sin(a * 5 - p0[:, 1] * 61 + 1.3))
    r = np.stack([np.cos(a), 0 * a, np.sin(a)], 1); return p + r * ((q + .004 * k) * dn)[:, None]
TP, TW, TO, TT = shell(topF, isBody & (armW < .6) & (WT[:, 4] < .3), lambda p: .004 + .005 * np.clip((p[:, 1] - WAIST) / .08, 0, 1), 40, folds)
def drape(p, p0):
    k = np.clip((HIP[1] - .02 - p0[:, 1]) / (HIP[1] - HEM), 0, 1); s = np.sign(p0[:, 2]); c = np.abs(HIP[2]) * 1.02; a = np.arctan2(p[:, 2] - s * c, p[:, 0]); q = k * (.009 + .006 * np.sin(a * 6 + p0[:, 1] * 14) + .003 * np.sin(a * 11 - p0[:, 1] * 30))
    p = p + np.stack([np.cos(a), 0 * a, np.sin(a)], 1) * q[:, None]; low = p0[:, 1] < HIP[1] - .09; z = np.maximum(np.abs(p[:, 2]), .003); p[low, 2] = (s * z)[low]; return p
SP, SW, SO, ST = shell(shortF, isBody & (armW < .3), lambda p: .015 + .006 * np.clip((HIP[1] - p[:, 1]) / .25, 0, 1), 10, drape)
socks = [shell(lambda p, s=s: np.minimum(np.minimum(p[:, 1] - .1 - np.clip(p[:, 0] - .03, 0, 1) * .6, .178 - p[:, 1]), p[:, 2] * s), isBody & (armW < .1), lambda p: .0032 + 0 * p[:, 1], 5) for s in (1, -1)]
wl, wd = JW['wrist.L____head'], JW['lowerarm01.L____head'] - JW['wrist.L____head']; wd = wd / np.linalg.norm(wd)
band = shell(lambda p: np.where(np.linalg.norm(p - wl, axis=1) < .16, .024 - np.abs((p - wl) @ wd - .045), -1), isBody, lambda p: .003 + 0 * p[:, 1], 3)

# 審判の服（えり付きの半そでと長ズボン）
def poloF(p):
    y, z = p[:, 1], np.abs(p[:, 2]); u = np.array([p[:, 0], y, z]).T - SHR; a = JW['lowerarm01.R____head'] - SHR; L = np.linalg.norm(a); a = a / L
    return np.minimum(np.minimum((np.hypot((y - top - .05) / .075, z / .075) - 1) * .06, y - WAIST + .03), np.minimum(np.where(z > SHR[2], L * .86 - u @ a, 1), top + .05 - y))
def blouse(p, p0):
    low = p0[:, 1] < SHR[1] - .13; q = folds(p, p0); p = np.where((low & (np.abs(p0[:, 2]) < SHR[2]))[:, None], q, p); return p
polo = shell(poloF, isBody & (WT[:, 4] < .3) & (WT[:, A('fa1.R', 'fa2.R', 'hand.R', 'fa1.L', 'fa2.L', 'hand.L')].sum(1) < .6), lambda p: .01 + 0 * p[:, 1], 25, blouse)
pants = shell(lambda p: np.minimum(p[:, 1] - .075, WAIST + .02 - p[:, 1]), isBody & (armW < .3), lambda p: .014 + .008 * np.clip((.8 - p[:, 1]) / .5, 0, 1), 12, lambda p, p0: np.concatenate([p[:, :2], np.where((np.abs(p0[:, 1] - HIP[1] + .3) < .2)[:, None], np.sign(p0[:, 2:]) * np.maximum(np.abs(p[:, 2:]), .003), p[:, 2:])], 1))

# ---- 肌：服と靴に隠れる所を取り除く
hide = (topF(W) > .016) & (armW < .5) & (W[:, 1] > WAIST - .05) | (shortF(W) > .035) & (armW < .3) & (W[:, 1] < WAIST + .02) | (W[:, 1] < .135)
keep = ~hide[TV].all(1); bt, bu = TV[keep], TU[keep]; key = np.stack([bt.ravel(), bu.ravel()], 1); uq, inv = np.unique(key, axis=0, return_inverse=True)
parts = {'skin': dict(p=W[uq[:, 0]], n=NB[uq[:, 0]], uv=UV[uq[:, 1]], w=WT[uq[:, 0]], t=inv.reshape(-1, 3))}

# ---- 髪・まゆ・まつ毛・目
def proxy(f, box=None):
    m, a = load(f'proxies/{f}.pack'); r = a['refs'].reshape(-1, 3).astype(int); s = np.array([abs(VM[i, k] - VM[j, k]) / d for k, (i, j, d) in enumerate(m['scale'])])
    p = np.einsum('nij,ni->nj', VM[r], a['weights'].reshape(-1, 3)) + a['offsets'].reshape(-1, 3) * s; p = world(p); p[:, 0] -= X0
    fv, fu = tris(a['faceVerts'].reshape(-1, 4).astype(int)), tris(a['faceUVs'].reshape(-1, 4).astype(int)); g = (fv[:, 0] != fv[:, 1]) & (fv[:, 1] != fv[:, 2]) & (fv[:, 0] != fv[:, 2]); fv, fu = fv[g], fu[g]
    N = normals(p, fv); k, inv = np.unique(np.stack([fv.ravel(), fu.ravel()], 1), axis=0, return_inverse=True); uv = a['uvs'].reshape(-1, 2)[k[:, 1]].astype(float)
    if box: uv = uv % 1.0000001 * [box[2], box[3]] + [box[0], box[1]]
    w = np.zeros((len(k), len(RB))); w[:, 4] = 1; return dict(p=p[k[:, 0]], n=N[k[:, 0]], uv=uv, w=w, t=inv.reshape(-1, 3))
VM = V
def join(*q):
    o = 0; r = {k: [] for k in 'p n uv w t'.split()}
    for g in q:
        for k in r: r[k].append(g[k] + o if k == 't' else g[k])
        o += len(g['p'])
    return {k: np.concatenate(v) for k, v in r.items()}
HAIR = os.environ.get('HAIR', 'short01')
parts['hair'] = join(proxy('hair_' + HAIR, (0, .25, 1, .75)), proxy('eyebrows_eyebrow001', (0, 0, .5, .25)), proxy('eyelashes_eyelashes01', (.5, 0, .5, .25)))
parts['eyes'] = proxy('eyes_low-poly')

# ---- 服の絵（1枚にまとめる）: 上半分は上着の前・後ろ、左下は短パン、右下は無地
Y0, YH, ZW = WAIST - .03, .62, .5
def topUV(P, O, t):
    c = TP[:, 0].mean(); front = P[t].mean(1)[:, 0] > c; k, inv = np.unique(np.stack([t.ravel(), np.repeat(front, 3)], 1), axis=0, return_inverse=True); f = k[:, 1] == 1
    z, y = O[k[:, 0], 2], O[k[:, 0], 1]; return k[:, 0], np.stack([.25 + z / ZW * .5 * np.where(f, -1, 1) + np.where(f, 0, .5), .5 + (y - Y0) / YH * .5], 1), inv.reshape(-1, 3)
i, uv, t = topUV(TP, TO, TT); n = normals(TP, TT); gT = dict(p=TP[i], n=n[i], uv=uv, w=TW[i], t=t)
def shortUV():
    s = np.sign(SO[:, 2]); k = np.clip((HIP[1] + .05 - SO[:, 1]) / .16, 0, 1); a = np.arctan2(SO[:, 0], SO[:, 2] * s - k * HIP[2]) / (2 * np.pi)
    u = .125 + a * .5 + .125; c = u[ST]; sw = (c.max(1) - c.min(1) > .25); q = np.stack([ST.ravel(), (np.repeat(sw, 3) & (c.ravel() < .25)).astype(int)], 1)
    k, inv = np.unique(q, axis=0, return_inverse=True); uu = np.clip(u[k[:, 0]] + k[:, 1] * .5, .003, .497); return k[:, 0], np.stack([uu, .02 + (SO[k[:, 0], 1] - HEM) / (WAIST + .04 - HEM) * .46], 1), inv.reshape(-1, 3)
i, uv, t = shortUV(); n = normals(SP, ST); gS = dict(p=SP[i], n=n[i], uv=uv, w=SW[i], t=t)
def flat(s, u): return dict(p=s[0], n=normals(s[0], s[3]), uv=np.stack([u + s[0][:, 2] * .3, .25 + s[0][:, 1] % .2], 1), w=s[1], t=s[3])
parts['kit'] = join(gT, gS, *[flat(s, .75) for s in socks + [band]])

def swatch(s, v): return dict(p=s[0], n=normals(s[0], s[3]), uv=np.stack([.95 + s[0][:, 2] * .03, v + s[0][:, 1] * .03], 1), w=s[1], t=s[3])
parts['suit'] = join(swatch(polo, .32), swatch(pants, .1))

N = 1024; rng = np.random.default_rng(7); img = np.zeros((N, N, 3)); H = N // 2
RED, DARK, WHITE, NAVY = np.array([206, 44, 22.]), np.array([128, 24, 14.]), np.array([240, 238, 232.]), np.array([24, 32, 56.])
def noise(h, w, sx, sy): return np.asarray(Image.fromarray(rng.random((max(2, h // sy), max(2, w // sx))).astype(np.float32)).resize((w, h), Image.BICUBIC)) - .5
mix = lambda a, b, k: a + (b - a) * np.clip(k, 0, 1)[..., None]
yy = Y0 + (1 - (np.arange(H) + .5) / H) * YH
for side in (0, 1):
    zz = ((np.arange(H) + .5) / H - .5) * ZW * (-1 if side == 0 else 1); g = np.stack(np.meshgrid(yy, zz, indexing='ij'), -1).reshape(-1, 2); xs = np.full(len(g), .12 if side == 0 else -.2)
    f = topF(np.stack([xs + NK[0], g[:, 0], g[:, 1]], 1)).reshape(H, H); z = np.abs(g[:, 1]).reshape(H, H); y = g[:, 0].reshape(H, H)
    c = np.broadcast_to(RED, (H, H, 3)).copy(); edge = .103 - .01 * np.cos((y - WAIST) * 9); c = mix(c, DARK, (z - edge) / .0015); c = mix(c, WHITE, (.0035 - np.abs(z - edge)) / .0012); hem = (y < WAIST) | (f < 0)
    c = mix(c, WHITE, (.0115 - np.where(y > WAIST + .06, f, 1)) / .0012); c *= (1 - .25 * np.exp(-((f - .013) / .0012) ** 2) * (y > WAIST + .06))[..., None]
    img[:H, side * H:(side + 1) * H] = c
s = np.broadcast_to(NAVY, (H, H, 3)).copy(); a = np.abs((np.arange(H) + .5) / H - .5)[None].repeat(H, 0); v = 1 - (np.arange(H) + .5) / H; v = v[:, None].repeat(H, 1)
s = mix(s, RED * 1.02, (.055 - a) / .003); s = mix(s, WHITE, (.0045 - np.abs(a - .059)) / .002); s = mix(s, NAVY * .75, (v - .885) / .004); s *= (1 - .3 * np.exp(-((v - .075) / .004) ** 2))[..., None]; img[H:, :H] = s
img[H:, H:] = WHITE; img[H:H + H // 2, 900:] = (26, 50, 84); img[H + H // 2:, 900:] = (196, 186, 160); img[H:, H:] *= (1 - .1 * (np.arange(H) % 6 < 2))[None, :, None]
weave = 1 + .05 * ((np.indices((N, N)).sum(0) % 4 < 2) - .5) + .05 * noise(N, N, 3, 3) + .12 * noise(N, N, 40, 110) + .07 * noise(N, N, 90, 22); im = Image.fromarray(np.clip(img * weave[..., None], 0, 255).astype(np.uint8))
# 番号札（架空。数字だけ）
font = next(p for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf') if os.path.exists(p))
pw, ph = int(.18 / ZW * H), int(.14 / YH * H)
for side in (0, 1):
    b = Image.new('RGB', (pw * 4, ph * 4), (244, 243, 238)); d = ImageDraw.Draw(b); d.text((pw * 2, ph * 2), '27', fill=(22, 28, 48), font=ImageFont.truetype(font, ph * 3), anchor='mm')
    for x in (10, pw * 4 - 10):
        for y in (10, ph * 4 - 10): d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(120, 120, 120))
    b = b.resize((pw, ph), Image.LANCZOS); q = np.asarray(b).astype(float) * (1 + .1 * noise(ph, pw, 30, 14) + .05 * noise(ph, pw, 12, 40))[..., None]
    cy = int(H - (JW['spine01____head'][1] - .135 - Y0) / YH * H); im.paste(Image.fromarray(np.clip(q, 0, 255).astype(np.uint8)), (side * H + H // 2 - pw // 2, cy - ph // 2))
im.save(f'{OUT}/kit.jpg', quality=86)

# ---- 肌の絵：日焼けした色に寄せ、服の下は無地にする
sk = Image.open(f'{SRC}/textures/skin_young_asian_male.jpg').convert('RGB').resize((1024, 1024), Image.LANCZOS); a = np.asarray(sk).astype(float) / 255; flatc = np.median(a[380:420, 470:560].reshape(-1, 3), 0)
m = Image.new('L', (1024, 1024), 0); d = ImageDraw.Draw(m); under = hide[TV].all(1)
for q in UV[TU[under]]: d.polygon([(float(x) * 1024, (1 - float(y)) * 1024) for x, y in q], fill=255)
vis = Image.new('L', (1024, 1024), 0); d = ImageDraw.Draw(vis)
for q in UV[bu]: d.polygon([(float(x) * 1024, (1 - float(y)) * 1024) for x, y in q], fill=255, outline=255)
vis = np.asarray(vis.filter(ImageFilter.MaxFilter(7))) > 0; a[~vis] = flatc
fy = np.arange(1024)[:, None]; bodyK = ((np.arange(1024)[None] < 830) & (fy < 880)) * 1.  # 顔と手はそのまま、体は色むらを弱める
lo = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18))).astype(float) / 255; ev = a / np.maximum(lo, .05) * (flatc * .72 + lo * .28); a = a + (ev - a) * bodyK[..., None]
a = a ** 1.25 * np.array([.88, .785, .715]); Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).save(f'{OUT}/skin.jpg', quality=88)

# ---- 髪・まゆ・まつ毛の絵（黒髪にする）
at = Image.new('RGBA', (1024, 1024), (22, 16, 13, 0))
def dark(f, size, tint, gain):
    i = np.asarray(Image.open(f'{SRC}/textures/{f}').convert('RGBA').resize(size, Image.LANCZOS)).astype(float); l = i[..., :3].mean(-1) / 255; l = l / max(1e-3, np.median(l[i[..., 3] > 128])); i[..., :3] = np.clip(np.array(tint) * (l ** gain)[..., None], 0, 255); return Image.fromarray(i.astype(np.uint8))
hr = dark(f'hair_{HAIR}.png', (1024, 768), (34, 26, 22), 1.3); at.paste(hr, (0, 0)); at.paste(dark('eyebrows_eyebrow001.png', (512, 256), (30, 21, 17), 1), (0, 768)); at.paste(dark('eyelashes_eyelashes01.png', (512, 256), (16, 12, 10), 1), (512, 768)); at.save(f'{OUT}/hair.webp', quality=58, exact=True)
Image.open(f'{SRC}/textures/eyes_darkbrown.png').convert('RGB').resize((256, 256), Image.LANCZOS).save(f'{OUT}/eyes.jpg', quality=88)

# ---- 書き出し
blob, info = b'', []
def put(a):
    global blob; o = len(blob); b = a.tobytes(); blob += b + b'\0' * (-len(b) % 4); return o
for name, g in parts.items():
    w = g['w']; o = np.argsort(-w, 1)[:, :4]; q = np.take_along_axis(w, o, 1); q = q / q.sum(1, keepdims=True); q8 = np.round(q * 255).astype(int); q8[:, 0] += 255 - q8.sum(1); assert g['p'].shape[0] < 65536
    info.append(dict(name=name, count=len(g['p']), index=int(g['t'].size), p=put(np.round((g['p'] - [0, 1, 0]) * 30000).astype('<i2')), n=put(np.round(g['n'] * 127).astype('i1')), uv=put(np.round(np.clip(g['uv'], 0, 1) * 65535).astype('<u2')), bi=put(o.astype('u1')), bw=put(q8.astype('u1')), i=put(g['t'].astype('<u2'))))
    print(name, len(g['p']), '点', len(g['t']), '面')
R3 = lambda v: [round(float(x), 4) for x in v]
j = dict(pelvis=[0, HIP[1], 0], waist=JW['spine04____head'], chest=JW['spine02____head'], neck=NK, head=JW['head____head'])
for S in 'RL':
    for k, b in (('clav', 'clavicle'), ('sho', 'upperarm01'), ('elb', 'lowerarm01'), ('wri', 'wrist'), ('hip', 'upperleg01'), ('knee', 'lowerleg01'), ('ank', 'foot'), ('knu', 'finger3-1')): j[f'{k}.{S}'] = JW[f'{b}.{S}____head']
    j[f'palm.{S}'] = turn(palm[S][2][None])[0]; j[f'side.{S}'] = turn(palm[S][1][None])[0]
h = json.dumps(dict(bones=RB, joints={k: R3(v) for k, v in j.items()}, parts=info), separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
open(f'{OUT}/athlete.bin', 'wb').write(struct.pack('<I', len(h)) + h + blob); print({f: os.path.getsize(f'{OUT}/{f}') for f in sorted(os.listdir(OUT))})
print(json.dumps(json.loads(h)['joints']))

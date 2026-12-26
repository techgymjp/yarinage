// 挑戦状：記録をリンクに入れて送り、受け取った人が同じ風でその記録に挑む。送る絵もここで作る。
const KEY = 'c', LIMIT = { d: 12000, g: 5000, w: 60, m: 4 }; // 距離とすき間は cm、風は 0.1 m/s 単位

/** 記録 → リンクの文字 */
export const encode = r => [Math.round(r.distance * 100), r.gapCm, Math.round(r.wind * 10), r.meet, ...(r.day ? [r.day] : [])].join('_');
/** リンクの ?c= → 挑む記録。おかしな値なら null（ふつうに遊べる） */
export function decode(search) {
  const m = /^(\d{1,5})_(\d{1,4})_(-?\d{1,2})(?:_(\d))?(?:_(\d{6}))?$/.exec(new URLSearchParams(search).get(KEY) || '');
  if (!m) return null;
  const [d, g, w, i] = m.slice(1, 4).concat(m[4] ?? 1).map(Number); // 大会のない古いリンクは市の競技場
  if (d < 1 || d > LIMIT.d || g < 1 || g > LIMIT.g || Math.abs(w) > LIMIT.w || i > LIMIT.m) return null;
  return { distance: d / 100, gapCm: g, wind: w / 10, meet: i, ...(m[5] ? { day: m[5] } : {}) };
}
export const link = (base, r) => r ? `${base}?${KEY}=${encode(r)}` : base;

/** つま先の写真に記録を添えた、送るための絵（JPEG）を作る */
export function drawCard(photo, { chip, main, sub, ask, stamp, bad, rtl }) {
  const W = 900, H = ask ? 1125 : 1010, P = 720, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
  const face = getComputedStyle(document.body).fontFamily;
  const fit = (s, px, max) => { do g.font = `900 ${px}px ${face}`; while (g.measureText(s).width > max && (px -= 2) > 14); return px; };
  const text = (s, x, y, px, max, color) => { fit(s, px, max); g.fillStyle = color; g.fillText(s, x, y); };
  g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#fffdf7'; g.fillRect(0, 0, W, H);
  g.drawImage(photo, 0, photo.height * .1, photo.width, photo.height * .8, 0, 0, W, P);
  fit(chip, 44, 560); const w = g.measureText(chip).width + 56;
  g.fillStyle = '#d63f16'; g.fillRect(0, 36, w, 84); g.fillStyle = '#fff'; g.fillText(chip, w / 2, 79);
  if (stamp) {
    g.save(); g.translate(W - 190, P - 96); g.rotate(-.1); fit(stamp, 58, 290); const s = g.measureText(stamp).width + 54;
    g.fillStyle = '#ffd21f'; g.fillRect(-s / 2, -52, s, 104); g.strokeStyle = '#14283c'; g.lineWidth = 6; g.strokeRect(-s / 2 + 9, -43, s - 18, 86);
    g.fillStyle = '#14283c'; g.fillText(stamp, 0, 3); g.restore();
  }
  text(main, W / 2, P + 105, 148, W - 80, bad ? '#c8102e' : '#14283c');
  text(sub, W / 2, P + 220, 52, W - 80, bad ? '#c8102e' : '#2f74ad');
  if (ask) { g.fillStyle = '#ffd21f'; g.fillRect(0, H - 116, W, 116); text(ask, W / 2, H - 56, 52, W - 70, '#14283c'); }
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
}

// ストアの文章を作る：docs/store/listings/src/<言語>.txt（1行目 名前、2行目 簡単な説明、3行目から 詳しい説明）の
// {HOW} と {MEETS} に、ゲーム内の文言をそのまま入れて listings.json にまとめ、文字数を確かめる。
import fs from 'node:fs';
const load = async f => import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(new URL(f, import.meta.url), 'utf8')));
const { strings } = await load('../js/i18n.js'), src = new URL('../docs/store/listings/src/', import.meta.url);
const BARS = [...fs.readFileSync(new URL('../js/meets.js', import.meta.url), 'utf8').matchAll(/bar: ([\d.]+)/g)].map(m => m[1]);
const GAME = { 'zh-TW': 'zh-Hant' }, out = {}; let bad = 0;
for (const f of fs.readdirSync(src).sort()) {
  const code = f.replace('.txt', ''), t = strings[GAME[code] ?? code.split('-')[0]], [title, short, ...rest] = fs.readFileSync(new URL(f, src), 'utf8').trim().split('\n');
  const how = ['step1', 'step2', 'stepA', 'step3', 'step4', 'stepW', 'stepC'].map((k, i) => `${i + 1}. ${t[k]}`).join('\n');
  const meets = [0, 1, 2, 3, 4].map(i => `${i + 1}. ${t['m' + i]}: ${t['c' + i]} (${t.bar.replace('{n}', BARS[i] + 'm')})`).join('\n');
  const full = rest.join('\n').replace('{HOW}', how).replace('{MEETS}', meets), n = [title, short, full].map(s => s.length);
  const ng = n[0] > 30 || n[1] > 80 || n[2] > 4000 || n[2] < 3000 || /[{}]/.test(full); if (ng) bad++;
  console.log(code, ...n, ng ? '← 直す' : ''); out[code] = { title, short, full };
}
fs.writeFileSync(new URL('../docs/store/listings/listings.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
if (bad) process.exitCode = 1;

// アプリに同梱するファイルを www/ にまとめる。アプリ用は --app を付ける。
// Web 版（GitHub Pages）は main の中身をそのまま公開しているので、この作業はいらない。
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'www'), app = process.argv.includes('--app');
fs.rmSync(out, { recursive: true, force: true });
for (const item of ['index.html', 'style.css', 'js', 'vendor', 'assets', 'LICENSE']) fs.cpSync(path.join(root, item), path.join(out, item), { recursive: true });

// Google Play 用のビルドでは本番の広告を使う。バージョンはタイトル画面に出す（CI では VERSION_NAME / VERSION_CODE を使う）
const mode = process.env.ADMOB_MODE === 'production' ? 'production' : 'test';
const version = process.env.VERSION_CODE ? `v${process.env.VERSION_NAME || require('../package.json').version} (build ${process.env.VERSION_CODE})` : 'dev';
if (app) {
  fs.writeFileSync(path.join(out, 'js', 'app-config.js'), `// ビルド時に生成\nwindow.AD_MODE = '${mode}';\nwindow.APP_VERSION = '${version}';\n`);
  const f = path.join(out, 'index.html'), mark = '<!-- app-config -->', html = fs.readFileSync(f, 'utf8');
  if (!html.includes(mark)) throw new Error(`${mark} not found in index.html`);
  // 設定を先に読み込み、Web 版の更新用の版番号（?v=）は外す
  fs.writeFileSync(f, html.replace(mark, '<script src="js/app-config.js"></script>').replace(/\?v=\w+/g, ''));
}
console.log(`built www/ (${app ? 'app' : 'web'}, ads: ${mode}, version: ${version})`);

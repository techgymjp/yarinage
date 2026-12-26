# やり投げ（仮）

走って槍を投げ、勢いのまま線の手前で踏みとどまる、縦画面・指1本の3Dゲーム。いまは企画書の「段階4」まで入っています（5つの大会、今日の1投、フリック投げ、風、BGM、紙一重、つま先の写真、観客の手拍子、挑戦状）。

- 遊ぶ：https://techgymjp.github.io/yarinage/
- 公開：`main` にプッシュすると GitHub Pages（main / root）に反映されます。組み立て作業はありません。

| ファイル | 中身 |
|---|---|
| `js/physics.js` | 走る速さ・滑る距離・飛ぶ距離の計算と、調整用の数値（`TUNE`） |
| `js/flick.js` | フリックの向き・速さ・長さから、角度と強さを決める |
| `js/challenge.js` | 挑戦状のリンク（`?c=距離cm_すき間cm_風×10_大会番号_日付`。大会番号は0〜4、日付は今日の1投だけ）と、送る絵 |
| `js/meets.js` | 5つの大会の条件（滑りやすさ、風、通過の距離）、今日の1投、進み具合の保存 |
| `js/main.js` | 操作、1投の流れ、結果、シェア |
| `js/scene.js` | 競技場、槍、影、カメラ |
| `js/athlete.js` | 選手と審判の動き、靴、旗 |
| `js/figure.js` | 人体モデルの読み込みと、骨に合わせた変形 |
| `assets/` | 人体モデルと肌・服・髪の絵（`tools/build_athlete.py` で作成） |
| `js/geo.js` | 曲面や質感を作る道具 |
| `js/audio.js` | 効果音（読み込み中にすべて作る） |
| `js/music.js` | BGM（オリジナル曲。読み込み中に作る） |
| `js/i18n.js` | 20言語の文言 |
| `vendor/` | three.js 0.185.0（MIT） |

人体モデルのもと：[MakeHuman](http://www.makehumancommunity.org) の人体データ（CC0 1.0。npm の `ara3d-data` 1.4.0 に収録のもの）。服と番号札は自作で、実在の選手や団体とは関係ありません。

公開前に：`index.html` の `?v=` の番号を書き換えると、前に遊んだ人にも新しいファイルが届きます（`sed -i 's/?v=[0-9a-z]*/?v=新しい番号/g' index.html`）。

手元で動かす：`python3 -m http.server` → http://localhost:8000/
計算の確認：`node --test tests/*.mjs`

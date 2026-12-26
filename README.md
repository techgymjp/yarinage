# やり投げ（仮）

走って槍を投げ、勢いのまま線の手前で踏みとどまる、縦画面・指1本の3Dゲーム。いまは企画書の「段階2」の試作です（フリック投げ、風、上下に分けた画面、BGM）。

- 遊ぶ：https://techgymjp.github.io/yarinage/
- 公開：`main` にプッシュすると GitHub Pages（main / root）に反映されます。組み立て作業はありません。

| ファイル | 中身 |
|---|---|
| `js/physics.js` | 走る速さ・滑る距離・飛ぶ距離の計算と、調整用の数値（`TUNE`） |
| `js/flick.js` | フリックの向き・速さ・長さから、角度と強さを決める |
| `js/main.js` | 操作、1投の流れ、結果、シェア |
| `js/scene.js` | 競技場、槍、影、カメラ |
| `js/athlete.js` | 選手と審判の体、動き |
| `js/geo.js` | 曲面や質感を作る道具 |
| `js/audio.js` | 効果音（読み込み中にすべて作る） |
| `js/music.js` | BGM（オリジナル曲。読み込み中に作る） |
| `js/i18n.js` | 20言語の文言 |
| `vendor/` | three.js 0.185.0（MIT） |

手元で動かす：`python3 -m http.server` → http://localhost:8000/
計算の確認：`node --test tests/*.mjs`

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
| `js/ads.js` | 広告（AdMob）。Android アプリでだけ動く |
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
計算の確認：`npm test`


## Android アプリ

[Capacitor](https://capacitorjs.com/) でゲームのファイルをアプリに同梱しています（オフラインで遊べます）。パッケージ名は `jp.techgym.yarinage`（Google Play に一度出すと変更できません）。

- リリース画面：https://github.com/techgymjp/yarinage/releases/tag/android-latest
- APK：https://github.com/techgymjp/yarinage/releases/latest/download/yarinage.apk

<img src="docs/apk-qr.png" alt="リリース画面の QR コード" width="180">

`main` に push すると `.github/workflows/android.yml` が動作確認用の APK（テスト広告）を作り、上のリリースに載せます。GitHub Secrets に `ANDROID_KEYSTORE_BASE64` `ANDROID_KEYSTORE_PASSWORD` `ANDROID_KEY_ALIAS` `ANDROID_KEY_PASSWORD` を登録すると、Google Play 用の署名付き AAB（本番広告）も Artifact にできます。バージョン名は `package.json` の `version`、バージョンコードは Actions の実行回数です。

| 広告 | 出す場面 |
|---|---|
| バナー | トップ、大会一覧、遊び方、一時停止、結果（プレイ中は出さない） |
| 全画面 | 遊び始めるとき、トップへ戻るとき、再開するとき、もう一度遊ぶときに毎回 |
| リワード | 記録なしになった1投を、同じ風で投げ直す（1ゲーム2回まで。「今日の1投」では使えない）。回数は結果とシェア文に出る |

- 本番の広告ユニット ID は `js/ads.js` の `UNITS.production`、AdMob のアプリ ID は `android/app/src/main/res/values/strings.xml` の `admob_app_id` に入れます。**今はアプリ ID とバナーだけ本番の ID が入っています**（空の種類は本番ビルドで出ません）。
- 本番の広告を自分でタップしないでください。動作確認はリリースの APK で行います。
- アイコンと起動画面の元画像は `resources/`、ストア用の画像と文章は `docs/store/` にあります。

## ライセンス

著作権はテックジム株式会社に帰属します。許可のない複製・改変・再配布・公開・販売はできません（受講生の学習目的の利用を除く）。くわしくは [LICENSE](LICENSE) を見てください。three.js（MIT）と MakeHuman のデータ（CC0）は、それぞれのライセンスに従います。

# Google Play ストア掲載情報

20言語ぶんを、`techgymjp/play-publisher` の Actions から登録します。

| 場所 | 中身 |
|---|---|
| `listings/src/<言語>.txt` | 文章の元。1行目 名前（30字）、2行目 簡単な説明（80字）、3行目から詳しい説明（3000〜4000字） |
| `listings/listings.json` | 登録に使う形。`node scripts/build-listings.mjs` で作る（遊び方と大会の一覧はゲーム内の文言が入る） |
| `play/<言語>/screenshots/` | スクリーンショット 1080×1920（ゲームの実際の画面） |
| `play/<言語>/feature-graphic.png` | フィーチャーグラフィック 1024×500 |
| `play/icon-512.png` | アイコン |
| `release-notes.json` | リリースノート |

## Play Console の回答の目安

| 項目 | 回答 |
|---|---|
| プライバシーポリシー | https://techgym.jp/privacy-policy/ |
| アプリのアクセス権 | 制限なし |
| 広告 | 含む |
| 広告 ID | 使用する（広告またはマーケティング、アナリティクス） |
| ターゲットユーザー | 13 歳以上 |
| データセーフティ | アプリ自体は個人情報を集めない。AdMob が広告 ID とアプリの操作を収集・共有。通信は暗号化 |

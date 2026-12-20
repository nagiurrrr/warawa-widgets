# CLAUDE.md

このリポジトリは、Claude で作った Android ホーム画面ウィジェット（わらわウィジェット）のコード置き場。
ウィジェットは `raw.githubusercontent.com` からこのリポジトリのファイル（icon.png、ores.json、写真）を読む。

## 作るときの方針

- **スマホから外部APIに問い合わせない。** 前もって取れるデータ（写真など）は GitHub Actions で集めてリポジトリに置き、ウィジェットはそれを読むだけにする。スマホ側の通信先は `raw.githubusercontent.com` に絞る。
- **外部サービスの仕様は変わる前提で作る。** 外部サービスにはサーバー側（Actions）から、正しい User-Agent を付け、間隔をあけて取りに行く。画像の置き場や回数制限が変わっても、そこだけ直せば済む形にする。
- **取得の失敗は次の機会にやり直せる形にする。** 「取れなかった」という結果を永続的に保存しない。
- **記事名は思い込まない。** 英語版 Wikipedia の記事名は表示名と違うことがある（例：Morganite → `Morganite (gem)`、曖昧さ回避ページ）。リダイレクト・曖昧さ回避・検索での予備を用意し、それでも駄目なら `photoTitle` で手で指定する。
- **同じ症状が2回続いたら、直し方ではなく仕組みを疑う。** 手直しの前に `git log -p` で過去の対応を読み、同じ方向の修正を繰り返していないか確かめる。
- **直したら実物で確かめる。** 取得結果（`photos/MISSING.md`）や実際の URL の応答を見てから報告する。

## 今日の鉱石

- 仕様の全体は `todays-ore/SPEC.md`。仕様を変えたらそちらも直す。
- 写真：`.github/workflows/fill-photos.yml` が `todays-ore/tools/fill-photos.mjs` を動かし、`todays-ore/photos/` に保存して ores.json の `"photo"` に書く（ores.json の push 時・週1回・手動）。
- 出典：`todays-ore/photos/CREDITS.md`（Wikimedia Commons の作者とライセンス。写真を足すときも必ず残す）。
- 取れなかった石：`todays-ore/photos/MISSING.md`。
- ウィジェット本体は Claude の artifact が正で、`todays-ore/widget.js` はその控え。直したら両方そろえる。

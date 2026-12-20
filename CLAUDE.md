# CLAUDE.md

このリポジトリは、Claude で作った Android ホーム画面ウィジェット（わらわウィジェット）のコード置き場。
ウィジェットは `raw.githubusercontent.com` からこのリポジトリのファイル（icon.png、ores.json、写真）を読む。

## 今日の鉱石：写真で何度も失敗したことからの教訓

2026年12月、写真が出ない問題を5回以上手直しした。どれも「スマホが毎回 Wikipedia に写真を聞きに行く」やり方のまま、聞き方だけを変えていたので直りきらなかった。

### 気をつけること

- **外部APIへの問い合わせを、実行時にスマホからしない。** 前もって取れるデータ（写真など）は GitHub Actions で集めてリポジトリに置き、ウィジェットはそれを読むだけにする。スマホ側の通信先は `raw.githubusercontent.com` に絞る。
- **同じ症状が2回続いたら、直し方ではなく仕組みを疑う。** 手直しの前に `git log -p` で過去の対応を読み、同じ方向の修正を繰り返していないか確かめる。
- **「失敗」を永続的に保存しない。** 以前は一度「写真なし（false）」になった石を取り直さないバグがあった。取得の失敗は次の機会にやり直せる形にする。
- **記事名は思い込まない。** 英語版 Wikipedia の記事名は表示名と違うことがある（例：Morganite → `Morganite (gem)`、曖昧さ回避ページ）。リダイレクト・曖昧さ回避・検索での予備を用意し、それでも駄目なら `photoTitle` で手で指定する。
- **外部サービスの仕様は変わる前提で作る。** Wikimedia は画像の置き場（thumb / upload）や回数制限、User-Agent の扱いを変えてきた。頼るならサーバー側（Actions）で、正しい User-Agent を付け、間隔をあけて取りに行く。
- **直したら実物で確かめる。** 推測で「直ったはず」としない。取得結果（`photos/MISSING.md`）や実際の URL の応答を見てから報告する。

### 今の仕組み

- 仕様の全体は `todays-ore/SPEC.md`。仕様を変えたらそちらも直す。
- 写真：`.github/workflows/fill-photos.yml` が `todays-ore/tools/fill-photos.mjs` を動かし、`todays-ore/photos/` に保存して ores.json の `"photo"` に書く（ores.json の push 時・週1回・手動）。
- 出典：`todays-ore/photos/CREDITS.md`（Wikimedia Commons の作者とライセンス。写真を足すときも必ず残す）。
- 取れなかった石：`todays-ore/photos/MISSING.md`。
- ウィジェット本体は Claude の artifact が正で、`todays-ore/widget.js` はその控え。直したら両方そろえる。

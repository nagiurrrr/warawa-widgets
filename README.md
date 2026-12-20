# warawa-widgets

わらわ製の、Claude の Android ホーム画面ウィジェット置き場。

| フォルダ | 中身 |
| --- | --- |
| `todays-ore/` | 今日の鉱石：毎日ひとつ、鉱石の名前・産地・硬度・色・ひとことと写真（Wikipedia）を表示 |
| `todays-ore/SPEC.md` | 今日の鉱石の仕様（石の選び方・データ項目・見た目など） |
| `todays-ore/ores.json` | 今日の鉱石が読む鉱石の一覧。1行に1種。足したり直したりして push すれば、次の更新からウィジェットに出る |
| `todays-ore/photos/` | 各鉱石の写真。**GitHub Actions（`.github/workflows/fill-photos.yml`）が自動で取ってくる**ので手で置かなくてよい。出典は `CREDITS.md`、取れなかった石は `MISSING.md` |
| `todays-ore/tools/fill-photos.mjs` | 写真を取ってくるスクリプト。ores.json の push 時・週1回・手動（Actions の Run workflow）で動く |
| `chofu-transit/` | 調布から乗換：行き先の駅名を入れると、調布発の Yahoo!乗換案内をタップで開ける |
| `icon.png` | わらわの印。両ウィジェットがこのファイルを読み込んで表示する（消すとアイコンが出なくなる） |

各フォルダの `widget.js` / `widget.json` が Claude のウィジェット本体のコード。

### 写真の仕組み（恒久対応）

以前はスマホのウィジェットが毎回 Wikipedia に写真を聞きに行っていたが、記事名の違い（例：Morganite → Morganite (gem)）、Wikimedia 側の仕様変更や回数制限、失敗の記憶し続けなどで何度も写真が出なくなった。
今は GitHub Actions が前もって写真を取ってきてこのリポジトリに置き、ウィジェットは `photos/` から読むだけ（アイコンと同じ置き場）。
石を足すときは ores.json に1行足して push するだけ。写真が違う・出ないときは、その石に `"photoTitle": "英語版Wikipediaの記事名"` を足して push すると取り直す。

// 今日の鉱石：写真の恒久対応。
// ウィジェット（スマホ）が毎回 Wikipedia に写真を聞きに行くのをやめ、
// GitHub Actions がこのスクリプトで写真を前もって取ってきて todays-ore/photos/ に置く。
// ウィジェットは raw.githubusercontent.com（アイコンと同じ場所）から読むだけになる。
//
//   node todays-ore/tools/fill-photos.mjs          写真がない石だけ取りに行く
//   node todays-ore/tools/fill-photos.mjs --force  全部取り直す
//
// 探す順番：英語版の記事 → 英語版の検索（"<en> mineral"）→ 日本語版の記事 → 日本語版の検索。
// 曖昧さ回避ページと SVG（図）は使わない。結果は ores.json の "photo"、出典は photos/CREDITS.md、
// 見つからなかった石は photos/MISSING.md に書く（ores.json の "en" を直すか "photoTitle" で記事名を指定）。
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LIST = join(ROOT, "ores.json"), DIR = join(ROOT, "photos");
const UA = "warawa-widgets/1.0 (https://github.com/nagiurrrr/warawa-widgets; photo prefetch for a home screen widget)";
const WIDTH = 500, FORCE = process.argv.includes("--force");
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(url, as = "json") {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Api-User-Agent": UA } });
    if (res.status === 429 || res.status >= 500) { await sleep(2000 * (i + 1)); continue; }
    if (!res.ok) throw new Error(res.status + " " + url);
    return as === "json" ? res.json() : res;
  }
  throw new Error("retry limit " + url);
}
const api = (lang, params) => get(`https://${lang}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params }));

// ページ（または検索結果）から、使える写真のファイル名を1つ。
const usable = p => p && !p.missing && !p.pageprops?.disambiguation && p.pageimage && !/\.svg$/i.test(p.pageimage) ? p : null;
async function byTitle(lang, title) {
  const q = await api(lang, { titles: title, redirects: "1", prop: "pageimages|pageprops", piprop: "name" });
  return usable(q.query?.pages?.[0]);
}
async function bySearch(lang, text) {
  const q = await api(lang, { generator: "search", gsrsearch: text, gsrlimit: "5", prop: "pageimages|pageprops", piprop: "name" });
  const pages = (q.query?.pages ?? []).sort((a, b) => a.index - b.index);
  return pages.map(usable).find(Boolean) ?? null;
}
async function findPage(o) {
  const jaName = o.ja ?? o.aka ?? o.name;
  const tries = [
    o.photoTitle && ["en", () => byTitle("en", o.photoTitle)],
    o.en && ["en", () => byTitle("en", o.en)],
    o.en && ["en", () => bySearch("en", o.en + " mineral")],
    ["ja", () => byTitle("ja", jaName)],
    ["ja", () => bySearch("ja", jaName + " 鉱物")],
  ].filter(Boolean);
  for (const [lang, t] of tries) { try { const p = await t(); if (p) return { lang, ...p }; } catch (e) { console.warn("  ", e.message); } }
  return null;
}
// ファイルの縮小版の URL と、作者・ライセンス。
async function fileInfo(lang, file) {
  const q = await api(lang, { titles: "File:" + file, prop: "imageinfo", iiprop: "url|extmetadata|mime", iiurlwidth: String(WIDTH) });
  const ii = q.query?.pages?.[0]?.imageinfo?.[0];
  if (!ii) return null;
  const strip = s => String(s ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return { url: ii.thumburl ?? ii.url, page: ii.descriptionurl, artist: strip(ii.extmetadata?.Artist?.value) || "不明", license: strip(ii.extmetadata?.LicenseShortName?.value) || "不明" };
}
const slug = o => (o.en ?? o.name).toLowerCase().replace(/\([^)]*\)/g, "").normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "ore";
const exists = f => access(f).then(() => true, () => false);

const data = JSON.parse(await readFile(LIST, "utf8"));
await mkdir(DIR, { recursive: true });
const creditsFile = join(DIR, "credits.json");
const credits = (await exists(creditsFile)) ? JSON.parse(await readFile(creditsFile, "utf8")) : {};
const missing = [];
let changed = 0;

for (const o of data.ores) {
  const name = slug(o);
  if (!FORCE && o.photo && await exists(join(DIR, o.photo))) continue;
  console.log("…", o.name);
  try {
    const page = await findPage(o);
    if (!page) { missing.push(o); delete o.photo; continue; }
    const info = await fileInfo(page.lang, page.pageimage);
    if (!info) { missing.push(o); delete o.photo; continue; }
    const res = await get(info.url, "raw");
    const type = res.headers.get("content-type") ?? "";
    const ext = /png/.test(type) ? "png" : /jpe?g/.test(type) ? "jpg" : null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (!ext || buf.length < 2000 || buf.length > 1500000) { missing.push(o); delete o.photo; continue; }
    const file = name + "." + ext;
    await writeFile(join(DIR, file), buf);
    o.photo = file;
    credits[file] = { ore: o.name, article: `https://${page.lang}.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`, source: info.page, artist: info.artist, license: info.license };
    changed++;
    console.log("  ✓", file, "←", page.title);
  } catch (e) { console.warn("  ✗", o.name, e.message); missing.push(o); }
  await sleep(300);
}

// ores.json は1行に1種の形のまま書き戻す。
const lines = data.ores.map(o => "    " + JSON.stringify(o));
await writeFile(LIST, `{\n  "about": ${JSON.stringify(data.about)},\n  "ores": [\n${lines.join(",\n")}\n  ]\n}\n`);
await writeFile(creditsFile, JSON.stringify(credits, null, 1) + "\n");
const used = new Set(data.ores.map(o => o.photo).filter(Boolean));
await writeFile(join(DIR, "CREDITS.md"), "# 写真の出典\n\n今日の鉱石ウィジェットの写真は Wikimedia Commons のもの。各写真の作者とライセンスは以下のとおり。\n\n| ファイル | 鉱石 | 作者 | ライセンス | 元ファイル |\n| --- | --- | --- | --- | --- |\n" +
  Object.entries(credits).filter(([f]) => used.has(f)).map(([f, c]) => `| ${f} | ${c.ore} | ${c.artist.replace(/\|/g, "/")} | ${c.license} | ${c.source} |`).join("\n") + "\n");
await writeFile(join(DIR, "MISSING.md"), missing.length
  ? "# 写真が見つからなかった石\n\nores.json のこの石に `\"photoTitle\": \"英語版Wikipediaの記事名\"` を足して push すると、そこから取り直す。\n\n" + missing.map(o => `- ${o.name}（en: ${o.en ?? "なし"}）`).join("\n") + "\n"
  : "# 写真が見つからなかった石\n\nなし。全部の石に写真がある。\n");
console.log(`done: ${changed} new, ${missing.length} missing, ${used.size}/${data.ores.length} with photo`);

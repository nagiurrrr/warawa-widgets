// 今日の鉱石: 毎日ひとつ、名前・産地・硬度・色・ひとことと写真を標本ラベルのように。わらわの印つき。
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight;
// Walnut and amber, to sit with the wooden shelf and warm wall of the person's wallpaper.
const K = { ground: P("#4A3628", "#2E2118"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#EBDCC8", "#DCCBB5"), muted: P("#DDCBB4", "#C9B69E"), box: P("#614835", "#46342A"), line: P("#A88C72", "#8A7058"),
  accent: P("#F2B35E", "#F2B35E"), onAccent: P("#2E2118", "#2E2118"), track: P("#735842", "#54402F") };
const ICON = "https://raw.githubusercontent.com/nagiurrrr/warawa-widgets/main/icon.png";
const API = lang => "https://" + lang + ".wikipedia.org/w/api.php?action=query&prop=pageimages&pithumbsize=330&format=json&formatversion=2&redirects=1&titles=";
// English article names: the English pages carry a photo far more often. Same order as ORES.
const EN = ["Quartz", "Amethyst", "Pyrite", "Fluorite", "Calcite", "Malachite", "Lapis lazuli", "Cinnabar", "Rhodochrosite", "Celestine (mineral)", "Obsidian", "Jadeite",
  "Garnet", "Topaz", "Corundum", "Diamond", "Azurite", "Hematite", "Magnetite", "Stibnite", "Gold", "Native copper", "Galena", "Amazonite", "Moonstone (gemstone)",
  "Cordierite", "Tourmaline", "Emerald", "Peridot", "Halite", "Opal", "Aragonite"];

// name, origin, hardness, hardness as a number, color, color name, note
const ORES = [
  ["水晶", "ブラジル", "7", 7, "#E6EEF6", "無色", "六角柱の形に育つ石英"],
  ["アメジスト", "ブラジル", "7", 7, "#9A64C4", "紫", "熱すると黄色に変わる"],
  ["パイライト", "スペイン", "6〜6.5", 6, "#D2B748", "金色", "愚者の金とも呼ばれる"],
  ["蛍石", "中国", "4", 4, "#6FC0A8", "緑・紫", "紫外線で光るものがある"],
  ["方解石", "メキシコ", "3", 3, "#F1E6C4", "無色・白", "文字が二重に見える"],
  ["孔雀石", "コンゴ", "3.5〜4", 3, "#24A06A", "緑", "昔は緑の絵の具にした"],
  ["ラピスラズリ", "アフガニスタン", "5〜5.5", 5, "#3558C0", "青", "群青の絵の具の原料"],
  ["辰砂", "中国", "2〜2.5", 2, "#D8333A", "朱", "水銀を含む朱の原料"],
  ["菱マンガン鉱", "アルゼンチン", "3.5〜4", 3, "#E8899A", "ばら色", "インカローズとも呼ぶ"],
  ["天青石", "マダガスカル", "3〜3.5", 3, "#A9CBEE", "空色", "空色の結晶が育つ"],
  ["黒曜石", "長野県", "5〜5.5", 5, "#4A4A58", "黒", "石器の刃に使われた"],
  ["ヒスイ", "新潟県糸魚川", "6.5〜7", 6, "#5AAE7A", "緑・白", "割れにくい日本の国石"],
  ["ガーネット", "インド", "7〜7.5", 7, "#B0283E", "赤", "12面体の結晶が多い"],
  ["トパーズ", "ブラジル", "8", 8, "#EDB75A", "黄・無色", "一方向に割れやすい"],
  ["コランダム", "スリランカ", "9", 9, "#D2405C", "赤・青", "赤いものがルビー"],
  ["ダイヤモンド", "南アフリカ", "10", 10, "#E2ECF3", "無色", "一番硬い炭素の結晶"],
  ["藍銅鉱", "モロッコ", "3.5〜4", 3, "#3A5CD0", "濃い青", "やがて孔雀石に変わる"],
  ["赤鉄鉱", "ブラジル", "5〜6", 5, "#8A8A96", "鉄黒", "粉にすると赤い"],
  ["磁鉄鉱", "スウェーデン", "5.5〜6.5", 5, "#6A6A74", "黒", "磁石にくっつく"],
  ["輝安鉱", "愛媛県", "2", 2, "#A2A8B4", "銀灰", "刀のような長い結晶"],
  ["自然金", "オーストラリア", "2.5〜3", 2, "#E2B53A", "金色", "薄く延ばせるほど柔らかい"],
  ["自然銅", "アメリカ", "2.5〜3", 2, "#C9774A", "銅色", "木の枝の形でも出る"],
  ["方鉛鉱", "アメリカ", "2.5", 2, "#9A9EA8", "鉛灰", "サイコロ形に割れる"],
  ["天河石", "ロシア", "6〜6.5", 6, "#55C2B2", "青緑", "青緑色の長石の仲間"],
  ["月長石", "スリランカ", "6〜6.5", 6, "#DCE3EE", "乳白", "青白い光が浮かぶ"],
  ["菫青石", "インド", "7〜7.5", 7, "#6670C8", "すみれ色", "見る向きで色が変わる"],
  ["トルマリン", "ブラジル", "7〜7.5", 7, "#E0668C", "桃・緑", "温めると静電気を帯びる"],
  ["エメラルド", "コロンビア", "7.5〜8", 7, "#2FB068", "緑", "緑色の緑柱石"],
  ["ペリドット", "パキスタン", "6.5〜7", 6, "#A8C447", "黄緑", "マントルに多い鉱物"],
  ["岩塩", "パキスタン", "2〜2.5", 2, "#F2CFC4", "無色・桃", "水に溶ける塩の結晶"],
  ["オパール", "オーストラリア", "5.5〜6.5", 5, "#E6DCF0", "乳白", "虹色の光がゆらめく"],
  ["霰石", "スペイン", "3.5〜4", 3, "#E8BE8E", "白・茶", "方解石と同じ成分"],
];
// Wikipedia article names where they differ from the name shown.
const WIKI = { "アメジスト": "紫水晶", "パイライト": "黄鉄鉱", "ヒスイ": "翡翠", "トルマリン": "電気石" };
const titleOf = n => WIKI[n] ?? n;
const pageOf = n => "https://ja.wikipedia.org/wiki/" + encodeURIComponent(titleOf(n));

// from start.js, as they are
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const pill = (text, onClick, fill, ink, m = M, high = 40, icon, enabled = true) => Button(m.height(high), { onClick, enabled, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ start: icon ? 12 : 14, end: icon ? 16 : 14 }) }, icon ? [Icon(icon, M.size(20), { bold: true }), Spacer(M.width(6))] : null, say(text, 15, FontWeight.SemiBold));
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const tag = (K, text, width, lit = true, size = 15) => Box(M.width(width).heightIn({ min: size > 13 ? 36 : 30 }).background(lit ? K.accent : K.box, RoundedCornerShape(10)), { contentAlignment: Alignment.Center }, say(text, size, FontWeight.Bold, lit ? K.onAccent : K.ink));
const well = (K, m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));

// わらわの印: the person's own icon, as they gave it.
const fox = s => Image(ICON, M.size(s).clip(CircleShape), { contentScale: ContentScale.Crop, contentDescription: "わらわの印" });
// The ore as a cut stone in its own color, where no photo has come.
const gem = (c, s) => Canvas(M.size(s), { viewport: [40, 40] }, d => {
  d.drawPath({ path: Path("M12 6L28 6L36 16L20 36L4 16Z"), color: Color(c) });
  d.drawPath({ path: Path("M4 16L36 16M12 6L16 16L20 36M28 6L24 16L20 36M16 16L20 6L24 16"), color: Color("#FFFFFF").copy({ alpha: 0.45 }), style: Stroke({ width: 1.2, cap: StrokeCap.Round }) });
  d.drawPath({ path: Path("M12 6L28 6L36 16L20 36L4 16Z"), color: Color("#FFFFFF").copy({ alpha: 0.7 }), style: Stroke({ width: 1.4 }) });
});

widget = {
  initialState: { skip: 0, photos: null, photosAt: 0 }, refreshMinutes: 720, leftOut: { small: ["next"] },
  async load(ctx) {
    if (ctx.state.photos && ctx.now - ctx.state.photosAt < 7 * DAY) return;
    // One request for all titles; the photo of each, or null.
    const ask = async (lang, titles) => {
      const r = await fetch(API(lang) + encodeURIComponent(titles.join("|")));
      if (!r.ok) throw new Error("status " + r.status);
      const q = (await r.json())?.query;
      if (!Array.isArray(q?.pages)) throw new Error("shape");
      const follow = t => { for (const list of [q.normalized ?? [], q.redirects ?? []]) for (const n of list) if (n.from === t) t = n.to; return t; };
      const src = {}; for (const p of q.pages) src[p.title] = p.thumbnail?.source ?? null;
      return titles.map(t => { const s = String(src[follow(t)] ?? "").split("?")[0]; return /^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(s) && !/\.svg/i.test(s) ? s : null; });
    };
    const en = await ask("en", EN), pics = {}, miss = [];
    ORES.forEach((o, i) => { pics[o[0]] = en[i]; if (!en[i]) miss.push(o[0]); });
    if (miss.length) { try { const ja = await ask("ja", miss.map(titleOf)); miss.forEach((n, i) => { pics[n] = ja[i]; }); } catch (e) { } }
    ctx.state.photos = pics; ctx.state.photosAt = ctx.now;
  },
  actions: { next(ctx) { ctx.state.skip = (ctx.state.skip + 1) % ORES.length; } },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = ctx.fontScale;
    const day = dayOf(ctx.now, ctx.timeZone), o = ORES[(((day + ctx.state.skip) % ORES.length) + ORES.length) % ORES.length];
    const [name, origin, hard, hv, color, cname, note] = o;
    const low = f === "wide" && H < 160, middle = { verticalAlignment: Alignment.CenterVertically };
    const url = ctx.state.photos?.[name] ?? null;
    const photo = s => Box(M.size(s).clip(RoundedCornerShape(12)).clickable(openUrl(pageOf(name))).semantics({ contentDescription: name + "の写真" }), { contentAlignment: Alignment.Center },
      url ? Image(url, M.size(s), { contentScale: ContentScale.Crop }) : gem(color, s));
    const shuffle = (s = 40) => disc("shuffle", "別の石", action("next"), K.accent, K.onAccent, M, s);
    const lab = room => { const t = room >= 80 * fs ? "今日の鉱石" : "今日の石"; return room >= t.length * 15 * fs * 1.05 ? say(t, 15, Normal, K.soft, M.weight(1)) : Spacer(M.weight(1)); };
    const heroLine = room => say(name, [34, 28, 20, 17, 15].find(s => name.length * s <= room * 0.85 / fs) ?? 13, Bold, K.ink);
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), parts));
    const ROWS = [["硬度", hard, true], ["産地", origin, false], ["色", cname, false], ["メモ", note, false]];
    const tw = 48 * Math.min(fs, 1.3), tagged = W - 2 * E - tw - 12 >= 120 * fs;
    const line = r => tagged ? Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) }, tag(K, r[0], tw, r[2], 13), say(r[1], 15, r[2] ? SemiBold : Medium, K.ink, M.weight(1), { maxLines: 2 }))
      : say(r[0] === "メモ" ? r[1] : r[0] + "　" + r[1], 13, Medium, K.ink, M.fillMaxWidth(), { maxLines: 4 });
    const list = (m, room, pitch) => { const k = Math.min(ROWS.length, fits(room, pitch, ctx)); return LazyColumn(m, items(ROWS, { key: r => r[0] }, r => Box(M.fillMaxWidth().fillParentMaxHeight(1 / k), { contentAlignment: Alignment.CenterStart }, line(r)))); };

    if (low) return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E }), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) },
      fox(36), W >= 320 ? photo(48) : null, Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, heroLine(W - 2 * E - (W >= 320 ? 172 : 112)), say(origin + "・硬度" + hard, 13, Normal, K.soft, M, { maxLines: 2 })), shuffle()));

    if (f === "small") {
      const ps = W >= 150 ? 40 : 0, hs = [34, 28, 20, 17, 15].find(s => name.length * s <= (W - 2 * E - (ps ? ps + 8 : 0)) * 0.9 / fs) ?? 13, heroH = Math.max(hs * 1.25 * fs, ps);
      return root(Row(M.fillMaxWidth().height(32), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, fox(28), lab(W - 2 * E - 36)), Spacer(M.height(4)),
        Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, Box(M.weight(1), heroLine(W - 2 * E - (ps ? ps + 8 : 0))), ps ? photo(ps) : null),
        Spacer(M.height(4)), list(M.weight(1), H - 2 * E - 40 - heroH, 54));
    }
    if (f === "wide") {
      // The photo fills the right half, the note on a dark strip at its foot.
      const lw = (W - 2 * E - 12) / 2;
      const panel = Box(M.weight(1).fillMaxHeight().clip(RoundedCornerShape(16)).background(K.box).clickable(openUrl(pageOf(name))).semantics({ contentDescription: name + "の写真、" + note }), { contentAlignment: Alignment.BottomStart },
        url ? Image(url, M.fillMaxSize(), { contentScale: ContentScale.Crop }) : Box(M.fillMaxSize().padding({ top: 10 }), { contentAlignment: Alignment.TopCenter }, gem(color, 36)),
        Box(M.fillMaxWidth().background(Color(0xB0241910)).padding({ horizontal: 12, vertical: 8 }), say(note, 13, Normal, Color.White, M, { maxLines: 3 })));
      return root(Row(M.fillMaxSize(), { horizontalArrangement: Arrangement.spacedBy(12) },
        Column(M.weight(1).fillMaxHeight(), Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, fox(32), lab(lw - 84), shuffle(36)), Spacer(M.height(6)),
          heroLine(lw), Spacer(M.weight(1)), H >= 190 * fs ? [say(origin, origin.length * 15 * fs <= lw * 0.95 ? 15 : 13, Normal, K.soft, M, { maxLines: 2 }), Spacer(M.height(4)),
          say("硬度 " + hard + (lw >= 160 * fs ? "・" + cname : ""), 15, SemiBold, K.ink, M, { maxLines: 2 })] : say(origin + "・硬度" + hard, 13, Normal, K.soft, M, { maxLines: 2 })),
        panel));
    }
    const big = f === "large", gs = big && H >= 330 ? 56 : 0, high = big ? 44 : 40, banner = !big && H >= 380 * fs ? 72 : 0;
    const bannerBox = banner ? Box(M.fillMaxWidth().height(banner).clip(RoundedCornerShape(12)).background(K.box).clickable(openUrl(pageOf(name))).semantics({ contentDescription: name + "の写真" }), { contentAlignment: Alignment.Center },
      url ? Image(url, M.fillMaxSize(), { contentScale: ContentScale.Crop }) : gem(color, banner - 16)) : null;
    const heroRow = Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) }, Box(M.weight(1), heroLine(W - 2 * E - (gs ? gs + 12 : 0))), gs ? photo(gs) : null);
    const scale = big && H >= 330 ? Column(M.fillMaxWidth().semantics({ contentDescription: "モース硬度 " + hard }), { verticalArrangement: Arrangement.spacedBy(6) },
      Row(M.fillMaxWidth(), say("モース硬度", 13, Normal, K.soft, M.weight(1)), say("1〜10", 13, Normal, K.muted)),
      Row(M.fillMaxWidth().height(12), { horizontalArrangement: Arrangement.spacedBy(4) }, Array.from({ length: 10 }, (_, i) => Box(M.weight(1).fillMaxHeight().background(i < hv ? K.accent : K.track, RoundedCornerShape(6)))))) : null;
    const room = H - 2 * E - 40 - Math.max(gs, 40 * fs) - (scale ? 49 : 0) - (banner ? banner + 8 : 0) - 16 - high - 8;
    const rows = big && room >= ROWS.length * 40 * fs ? Column(M.weight(1), { verticalArrangement: Arrangement.SpaceEvenly }, ROWS.map(r => Box(M.fillMaxWidth().heightIn({ min: 36 }), { contentAlignment: Alignment.CenterStart }, line(r))))
      : list(M.weight(1), room, tagged ? 48 : W >= 170 ? 40 : 56);
    return root(Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, lab(W - 2 * E - 44), fox(36)), Spacer(M.height(4)), heroRow,
      bannerBox ? [Spacer(M.height(8)), bannerBox] : null, scale ? [Spacer(M.height(12)), scale] : null, Spacer(M.height(8)), rows, Spacer(M.height(8)), pill("別の石", action("next"), K.accent, K.onAccent, M.fillMaxWidth(), high));
  },
};

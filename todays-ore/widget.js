// 今日の鉱石: 毎日ひとつ、名前・産地・硬度・色・ひとことと写真を標本ラベルのように。わらわの印つき。
// The list of ores lives in the person's own repository, todays-ore/ores.json, so it can grow without a new widget.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight;
// Walnut and amber, to sit with the wooden shelf and warm wall of the person's wallpaper.
const K = { ground: P("#6E5442", "#47352A"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#F4E9DA", "#E6D7C3"), muted: P("#EADCC9", "#D4C3AD"), box: P("#86694F", "#5E4838"), line: P("#BBA088", "#9E846C"),
  accent: P("#F2B35E", "#F2B35E"), onAccent: P("#2E2118", "#2E2118"), track: P("#9A7C62", "#705A47") };
const ICON = "https://raw.githubusercontent.com/nagiurrrr/warawa-widgets/main/icon.png";
const LIST = "https://raw.githubusercontent.com/nagiurrrr/warawa-widgets/main/todays-ore/ores.json";
const API = lang => "https://" + lang + ".wikipedia.org/w/api.php?action=query&prop=pageimages&pithumbsize=330&format=json&formatversion=2&redirects=1&titles=";
// The days ahead kept on the phone, and the most taps of 別の石 in a day.
const WIN = 32, MAXSKIP = 28;
// Shown until the list has come once.
const FIRST = ["Quartz", "ブラジル", "7", 7, "#E6EEF6", "無色", "六角柱の形に育つ石英", "Quartz", "水晶", "水晶", null];
// The width of a text in ems: Latin letters are narrower than Japanese ones.
const wOf = s => [...s].reduce((a, c) => a + (c.charCodeAt(0) < 0x2000 ? 0.62 : 1), 0);

// The list is data: keep only plain, short text and safe values.
const str = (v, max) => typeof v === "string" && v.trim() && v.trim().length <= max && !/[\u0000-\u001F<>]/.test(v) ? v.trim() : null;
const clean = o => {
  if (!o || typeof o !== "object") return null;
  const name = str(o.name, 16), origin = str(o.origin, 14), hard = str(o.hardness, 10), cname = str(o.colorName, 8), note = str(o.note, 16);
  if (!name || !origin || !hard || !cname || !note) return null;
  const hv = Math.max(1, Math.min(10, Math.floor(Number(o.mohs)) || 1)), color = /^#[0-9A-Fa-f]{6}$/.test(o.color ?? "") ? o.color : "#C8B8A0";
  return [name, origin, hard, hv, color, cname, note, str(o.en, 60), str(o.aka, 12), str(o.ja, 30), null];
};
// A photo address from Wikipedia: only its own image hosts, never a drawing (SVG).
// Wikipedia now hands out thumb.wikimedia.org; the same file is on upload.wikimedia.org, the host that phones load well.
const safe = s => { s = String(s ?? "").split("?")[0].replace(/^https:\/\/thumb\.wikimedia\.org\//, "https://upload.wikimedia.org/"); return /^https:\/\/(upload|thumb)\.wikimedia\.org\/[^\s"'<>]+$/.test(s) && !/\.svg/i.test(s) ? s : null; };
// One ore's photo, one short request at a time: its English page, its Japanese page, then the English summary. false: none found.
const one = async (lang, title) => {
  const res = await fetch(API(lang) + encodeURIComponent(title));
  if (!res.ok) return null;
  const p = (await res.json())?.query?.pages?.[0];
  return safe(p?.thumbnail?.source);
};
const photoOf = async o => {
  const tries = [() => o[7] && one("en", o[7]), () => one("ja", o[9] ?? o[0]),
    async () => { if (!o[7]) return null; const res = await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(o[7].replace(/ /g, "_"))); return res.ok ? safe((await res.json())?.thumbnail?.source) : null; }];
  for (const t of tries) { try { const u = await t(); if (u) return u; } catch (e) { } }
  return false;
};
const pageOf = o => "https://ja.wikipedia.org/wiki/" + encodeURIComponent(o[9] ?? o[0]);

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
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));

// A shuffled order for each run through all ores, the same all day: no ore twice in a run.
const rand = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const orderOf = (run, n) => { const r = rand(run * 7919 + 17), a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (k, n) => orderOf(Math.floor(k / n), n)[((k % n) + n) % n];

// わらわの印: the person's own icon, as they gave it.
const fox = s => Image(ICON, M.size(s).clip(CircleShape), { contentScale: ContentScale.Crop, contentDescription: "わらわの印" });
// The ore as a cut stone in its own color, where no photo has come.
const gem = (c, s) => Canvas(M.size(s), { viewport: [40, 40] }, d => {
  d.drawPath({ path: Path("M12 6L28 6L36 16L20 36L4 16Z"), color: Color(c) });
  d.drawPath({ path: Path("M4 16L36 16M12 6L16 16L20 36M28 6L24 16L20 36M16 16L20 6L24 16"), color: Color("#FFFFFF").copy({ alpha: 0.45 }), style: Stroke({ width: 1.2, cap: StrokeCap.Round }) });
  d.drawPath({ path: Path("M12 6L28 6L36 16L20 36L4 16Z"), color: Color("#FFFFFF").copy({ alpha: 0.7 }), style: Stroke({ width: 1.4 }) });
});

widget = {
  initialState: { skip: 0, skipDay: 0, win: null }, refreshMinutes: 360, leftOut: { small: ["next"] },
  async load(ctx) {
    const r = await fetch(LIST);
    if (!r.ok) throw new Error("status " + r.status);
    const all = (await r.json())?.ores;
    if (!Array.isArray(all)) throw new Error("shape");
    const ores = all.slice(0, 2000).map(clean).filter(Boolean);
    if (!ores.length) throw new Error("empty");
    // Only the ores of the coming days go onto the phone; a photo comes only for the ore on show and tomorrow's:
    // Wikimedia refuses many new pictures at once.
    const from = dayOf(ctx.now, ctx.timeZone), items = Array.from({ length: WIN }, (_, i) => [...ores[pick(from + i, ores.length)]]);
    const old = ctx.state.win, now = ctx.state.skipDay === from ? ctx.state.skip : 0;
    // Keep the photos already found for the same ore.
    for (const o of items) { const was = old?.items?.find(p => p[0] === o[0] && p[10] != null); if (was) o[10] = was[10]; }
    for (const i of [...new Set([now, 0, 1])]) if (items[i] && items[i][10] == null) items[i][10] = await photoOf(items[i]);
    ctx.state.win = { from, count: ores.length, items };
  },
  actions: { async next(ctx) {
    const today = dayOf(ctx.now, ctx.timeZone), win = ctx.state.win;
    ctx.state.skip = ctx.state.skipDay === today ? (ctx.state.skip + 1) % MAXSKIP : 1; ctx.state.skipDay = today;
    // The photo of the new ore alone, fetched now.
    const o = win?.items?.[today + ctx.state.skip - win.from];
    if (o && o[10] == null) o[10] = await photoOf(o);
  } },
  timeline(ctx) { return midnights(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = ctx.fontScale;
    const day = dayOf(ctx.now, ctx.timeZone), skip = ctx.state.skipDay === day ? ctx.state.skip : 0, win = ctx.state.win;
    const at = win ? day + skip - win.from : -1, o = win?.items?.[at] ?? FIRST;
    const [name, origin, hard, hv, color, cname, note, , aka, , url] = o;
    const low = f === "wide" && H < 160, middle = { verticalAlignment: Alignment.CenterVertically };
    // The other name, only where its line fits whole.
    const hasSub = (room, minH) => !!aka && H >= minH * fs && (aka.length + 2) * 13 * fs * 1.15 <= room;
    const sub = (room, minH) => hasSub(room, minH) ? say("（" + aka + "）", 13, Normal, K.soft, M) : null;
    const photo = s => Box(M.size(s).clip(RoundedCornerShape(12)).clickable(openUrl(pageOf(o))).semantics({ contentDescription: name + "の写真" }), { contentAlignment: Alignment.Center },
      url ? Image(url, M.size(s), { contentScale: ContentScale.Crop }) : gem(color, s));
    const shuffle = (s = 40) => disc("shuffle", "別の石", action("next"), K.accent, K.onAccent, M, s);
    const lab = room => { const t = room >= 80 * fs ? "今日の鉱石" : "今日の石"; return room >= t.length * 15 * fs * 1.05 ? say(t, 15, Normal, K.soft, M.weight(1)) : Spacer(M.weight(1)); };
    const heroLine = room => { const s = [34, 28, 20, 17, 15].find(s => wOf(name) * s <= room * 0.85 / fs) ?? 13; return say(name, s, Bold, K.ink, M, { autoSize: TextAutoSize.StepBased({ minFontSize: 10, maxFontSize: s }) }); };
    const hardLine = lw => { const t = "硬度 " + hard + "・" + cname; return t.length * 15 * fs <= lw * 0.9 ? t : "硬度 " + hard; };
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), parts));
    const ROWS = [["硬度", hard, true], ["産地", origin, false], ["色", cname, false], ["メモ", note, false]];
    const tw = 48 * Math.min(fs, 1.3), tagged = W - 2 * E - tw - 12 >= 120 * fs;
    const line = r => tagged ? Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) }, tag(K, r[0], tw, r[2], 13), say(r[1], 15, r[2] ? SemiBold : Medium, K.ink, M.weight(1), { maxLines: 2 }))
      : say(r[0] === "メモ" ? r[1] : r[0] + "　" + r[1], 13, Medium, K.ink, M.fillMaxWidth(), { maxLines: 4 });
    const list = (m, room, pitch) => { const k = Math.min(ROWS.length, fits(room, pitch, ctx)); return LazyColumn(m, items(ROWS, { key: r => r[0] }, r => Box(M.fillMaxWidth().fillParentMaxHeight(1 / k), { contentAlignment: Alignment.CenterStart }, line(r)))); };

    if (low) return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E }), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) },
      fox(44), W >= 330 ? photo(48) : null, Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, heroLine(W - 2 * E - (W >= 330 ? 180 : 120)), say(origin + "・硬度" + hard, 13, Normal, K.soft, M, { maxLines: 2 })), shuffle()));

    if (f === "small") {
      // The photo gives way to a long name.
      const ps = W >= 150 && wOf(name) * 15 * fs <= (W - 2 * E - 48) * 0.85 ? 40 : 0, hs = [34, 28, 20, 17, 15].find(s => wOf(name) * s <= (W - 2 * E - (ps ? ps + 8 : 0)) * 0.85 / fs) ?? 13, sw = W - 2 * E - (ps ? ps + 8 : 0), heroH = Math.max(hs * 1.25 * fs + (hasSub(sw, 190) ? 20 * fs : 0), ps);
      const fx = H >= 190 * fs ? 34 : 28;
      return root(Row(M.fillMaxWidth().height(fx + 4), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, fox(fx), lab(W - 2 * E - fx - 8)), Spacer(M.height(4)),
        Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1), heroLine(sw), sub(sw, 190)), ps ? photo(ps) : null),
        Spacer(M.height(4)), list(M.weight(1), H - 2 * E - fx - 8 - heroH, 54));
    }
    if (f === "wide") {
      // The photo fills the right half, the note on a dark strip at its foot.
      const lw = (W - 2 * E - 12) / 2;
      const panel = Box(M.weight(1).fillMaxHeight().clip(RoundedCornerShape(16)).background(K.box).clickable(openUrl(pageOf(o))).semantics({ contentDescription: name + "の写真、" + note }), { contentAlignment: Alignment.BottomStart },
        url ? Image(url, M.fillMaxSize(), { contentScale: ContentScale.Crop }) : Box(M.fillMaxSize().padding({ top: 10 }), { contentAlignment: Alignment.TopCenter }, gem(color, 36)),
        Box(M.fillMaxWidth().background(Color(0xB0241910)).padding({ horizontal: 12, vertical: 8 }), say(note, 13, Normal, Color.White, M, { maxLines: 3 })));
      return root(Row(M.fillMaxSize(), { horizontalArrangement: Arrangement.spacedBy(12) },
        Column(M.weight(1).fillMaxHeight(), Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, fox(H >= 190 * fs ? 42 : 32), lab(lw - (H >= 190 * fs ? 94 : 84)), shuffle(36)), Spacer(M.height(6)),
          heroLine(lw), sub(lw, 190), Spacer(M.weight(1)), H >= 190 * fs ? [say(origin, origin.length * 15 * fs <= lw * 0.95 ? 15 : 13, Normal, K.soft, M, { maxLines: 2 }), Spacer(M.height(4)),
          say(hardLine(lw), 15, SemiBold, K.ink, M, { maxLines: 2 })] : [origin.length * 13 * fs <= lw * 0.9 ? say(origin, 13, Normal, K.soft) : null, say("硬度" + hard, 13, Normal, K.soft)]),
        panel));
    }
    const big = f === "large", gs = big && H >= 330 ? 56 : 0, high = big ? 44 : 40, banner = !big && H >= 380 * fs ? 72 : 0;
    const bannerBox = banner ? Box(M.fillMaxWidth().height(banner).clip(RoundedCornerShape(12)).background(K.box).clickable(openUrl(pageOf(o))).semantics({ contentDescription: name + "の写真" }), { contentAlignment: Alignment.Center },
      url ? Image(url, M.fillMaxSize(), { contentScale: ContentScale.Crop }) : gem(color, banner - 16)) : null;
    const heroRow = Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) }, Column(M.weight(1), heroLine(W - 2 * E - (gs ? gs + 12 : 0)), sub(W - 2 * E - (gs ? gs + 12 : 0), 330)), gs ? photo(gs) : null);
    const scale = big && H >= 330 ? Column(M.fillMaxWidth().semantics({ contentDescription: "モース硬度 " + hard }), { verticalArrangement: Arrangement.spacedBy(6) },
      Row(M.fillMaxWidth(), say("モース硬度", 13, Normal, K.soft, M.weight(1)), say("1〜10", 13, Normal, K.muted)),
      Row(M.fillMaxWidth().height(12), { horizontalArrangement: Arrangement.spacedBy(4) }, Array.from({ length: 10 }, (_, i) => Box(M.weight(1).fillMaxHeight().background(i < hv ? K.accent : K.track, RoundedCornerShape(6)))))) : null;
    const room = H - 2 * E - 44 - Math.max(gs, 40 * fs + (hasSub(W - 2 * E - (gs ? gs + 12 : 0), 330) ? 20 * fs : 0)) - (scale ? 49 : 0) - (banner ? banner + 8 : 0) - 16 - high - 8;
    const rows = big && room >= ROWS.length * 37 * fs ? Column(M.weight(1), { verticalArrangement: Arrangement.SpaceEvenly }, ROWS.map(r => Box(M.fillMaxWidth().heightIn({ min: 36 }), { contentAlignment: Alignment.CenterStart }, line(r))))
      : list(M.weight(1), room, tagged ? 48 : W >= 170 ? 40 : 56);
    return root(Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, lab(W - 2 * E - 48), fox(40)), Spacer(M.height(4)), heroRow,
      bannerBox ? [Spacer(M.height(8)), bannerBox] : null, scale ? [Spacer(M.height(12)), scale] : null, Spacer(M.height(8)), rows, Spacer(M.height(8)), pill("別の石", action("next"), K.accent, K.onAccent, M.fillMaxWidth(), high));
  },
};

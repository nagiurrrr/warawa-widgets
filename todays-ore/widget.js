// 今日の鉱石: 毎日ひとつ、名前・産地・硬度・色・ひとことと写真を標本ラベルのように。わらわの印つき。
// The list of ores lives in the person's own repository, todays-ore/ores.json, so it can grow without a new widget.
// How ores are chosen: each new ore (a new day at 5:00, or a tap of 別の石) is drawn at random from those not yet seen.
// The names seen are kept on the phone; only when every ore has been seen does the round start again.
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight;
// Walnut and amber, to sit with the wooden shelf and warm wall of the person's wallpaper. Dark mode stays close to the day's walnut.
const K = { ground: P("#6E5442", "#644B3B"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#F4E9DA", "#EDE0CE"), muted: P("#EADCC9", "#DCCBB5"), box: P("#86694F", "#7C604A"), line: P("#BBA088", "#A88D75"),
  accent: P("#F2B35E", "#F2B35E"), onAccent: P("#2E2118", "#2E2118"), track: P("#9A7C62", "#8C705A") };
const ICON = "https://raw.githubusercontent.com/nagiurrrr/warawa-widgets/main/icon.png";
const LIST = "https://raw.githubusercontent.com/nagiurrrr/warawa-widgets/main/todays-ore/ores.json";
// Photos are fetched ahead of time by the repository's own GitHub Action (todays-ore/tools/fill-photos.mjs)
// and kept beside the list, so the phone asks Wikipedia nothing: it loads them from the same place as the icon.
const PHOTOS = "https://raw.githubusercontent.com/nagiurrrr/warawa-widgets/main/todays-ore/photos/";
// Ores drawn ahead and kept on the phone, for the next days and taps; the most names remembered as seen.
const QN = 8, SEEN_MAX = 1500;
// The ore's day starts at 5 in the morning, not at midnight.
const TURN = 5, SHIFT = TURN * 3600000;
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
  // The photo: only a plain file name in photos/, never an address of its own. No photo: the cut stone in its color.
  const photo = typeof o.photo === "string" && /^[a-z0-9-]{1,60}\.(jpg|png)$/.test(o.photo) ? PHOTOS + o.photo : null;
  return [name, origin, hard, hv, color, cname, note, str(o.en, 60), str(o.aka, 12), str(o.ja, 30), photo];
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
// The ore's day: before 5 in the morning it is still yesterday's ore.
const oreDay = ctx => dayOf(ctx.now - SHIFT, ctx.timeZone);
// The next few turns of the day, each at 5:00 (and a second).
const turns = (now, n = 3) => { const d = new Date(now); return Array.from({ length: n + 1 }, (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, TURN, 0, 1).getTime()).filter(t => t > now).slice(0, n).map(at => ({ at, state: {} })); };
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const pill = (text, onClick, fill, ink, m = M, high = 40, icon, enabled = true) => Button(m.height(high), { onClick, enabled, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ start: icon ? 12 : 14, end: icon ? 16 : 14 }) }, icon ? [Icon(icon, M.size(20), { bold: true }), Spacer(M.width(6))] : null, say(text, 15, FontWeight.SemiBold));
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const tag = (K, text, width, lit = true, size = 15) => Box(M.width(width).heightIn({ min: size > 13 ? 36 : 30 }).background(lit ? K.accent : K.box, RoundedCornerShape(10)), { contentAlignment: Alignment.Center }, say(text, size, FontWeight.Bold, lit ? K.onAccent : K.ink));
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));

// ---- Random draws, with no ore twice until all have been seen ----
const seenNow = () => { const s = storage.get("seen", []); return Array.isArray(s) ? s.filter(n => typeof n === "string") : []; };
const markSeen = names => { const s = seenNow(), have = new Set(s); for (const n of names) if (n && !have.has(n)) { s.push(n); have.add(n); } storage.set("seen", s.slice(-SEEN_MAX)); };
const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function fetchOres() {
  const r = await fetch(LIST);
  if (!r.ok) throw new Error("status " + r.status);
  const all = (await r.json())?.ores;
  if (!Array.isArray(all)) throw new Error("shape");
  const ores = all.slice(0, 2000).map(clean).filter(Boolean);
  if (!ores.length) throw new Error("empty");
  return ores;
}
// The days that have passed since the ore was last set each take the next ore in line.
const settle = ctx => {
  const s = ctx.state, today = oreDay(ctx);
  s.queue = Array.isArray(s.queue) ? s.queue : [];
  if (!s.cur || s.curDay === today) return;
  const gone = Math.max(1, today - s.curDay), took = s.queue.splice(0, Math.min(gone, s.queue.length));
  if (took.length) { s.cur = took[took.length - 1]; markSeen(took.map(o => o[0])); }
  s.curDay = today;
};
// Tops up the line with ores not seen yet, drawn at random; the newest data of each ore replaces the old.
const refill = (ctx, ores) => {
  const s = ctx.state, by = new Map(ores.map(o => [o[0], o]));
  s.queue = s.queue.filter(o => by.has(o[0])).map(o => by.get(o[0]));
  if (s.cur && by.has(s.cur[0])) s.cur = by.get(s.cur[0]);
  const held = new Set([s.cur?.[0], ...s.queue.map(o => o[0])]);
  let seen = new Set(seenNow()), fresh = ores.filter(o => !seen.has(o[0]) && !held.has(o[0]));
  if (fresh.length < QN - s.queue.length) {
    // All seen: a new round, which leaves out what is on show or in line now.
    storage.set("seen", [...held].filter(Boolean)); seen = new Set();
    fresh = fresh.concat(shuffled(ores.filter(o => !held.has(o[0]) && !fresh.includes(o))));
  } else fresh = shuffled(fresh);
  s.queue.push(...fresh.slice(0, QN - s.queue.length));
  s.count = ores.length;
};
const draw = async (ctx, ores) => {
  settle(ctx);
  ores = ores ?? (ctx.state.queue.length ? null : await fetchOres());
  if (!ctx.state.queue.length && ores) refill(ctx, ores);
  const o = ctx.state.queue.shift();
  if (!o) return;
  ctx.state.cur = o; ctx.state.curDay = oreDay(ctx); markSeen([o[0]]);
};

// わらわの印: the person's own icon, as they gave it.
const fox = s => Image(ICON, M.size(s).clip(CircleShape), { contentScale: ContentScale.Crop, contentDescription: "わらわの印" });
// The ore as a cut stone in its own color, where no photo has come.
const gem = (c, s) => Canvas(M.size(s), { viewport: [40, 40] }, d => {
  d.drawPath({ path: Path("M12 6L28 6L36 16L20 36L4 16Z"), color: Color(c) });
  d.drawPath({ path: Path("M4 16L36 16M12 6L16 16L20 36M28 6L24 16L20 36M16 16L20 6L24 16"), color: Color("#FFFFFF").copy({ alpha: 0.45 }), style: Stroke({ width: 1.2, cap: StrokeCap.Round }) });
  d.drawPath({ path: Path("M12 6L28 6L36 16L20 36L4 16Z"), color: Color("#FFFFFF").copy({ alpha: 0.7 }), style: Stroke({ width: 1.4 }) });
});

widget = {
  initialState: { cur: null, curDay: null, queue: [], count: 0 }, refreshMinutes: 360, leftOut: { small: ["next"] },
  async load(ctx) {
    const ores = await fetchOres();
    settle(ctx);
    if (!ctx.state.cur) await draw(ctx, ores);
    refill(ctx, ores);
  },
  actions: { async next(ctx) {
    await draw(ctx);
    // Keep the line full when the list can be had; the new ore shows either way.
    if (ctx.state.queue.length < 3) { try { refill(ctx, await fetchOres()); } catch (e) {} }
  } },
  timeline(ctx) { return turns(ctx.now); },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = ctx.fontScale;
    // Today's ore; on a new day before load() has run, the next one in line.
    const day = oreDay(ctx), s = ctx.state, q = Array.isArray(s.queue) ? s.queue : [];
    const o = !s.cur ? FIRST : s.curDay === day ? s.cur : q[Math.min(Math.max(1, day - s.curDay), q.length) - 1] ?? s.cur;
    const [name, origin, hard, hv, color, cname, note, , aka, , url] = o;
    const low = f === "wide" && H < 160, middle = { verticalAlignment: Alignment.CenterVertically };
    // The other name, only where its line fits whole: it may step down to 10 sp to fit.
    const hasSub = (room, minH) => !!aka && H >= minH * fs && (aka.length + 2) * 10 * fs * 1.05 <= room;
    const sub = (room, minH) => hasSub(room, minH) ? say("（" + aka + "）", 13, Normal, K.soft, M, { autoSize: TextAutoSize.StepBased({ minFontSize: 10, maxFontSize: 13 }) }) : null;
    const photo = s => Box(M.size(s).clip(RoundedCornerShape(12)).clickable(openUrl(pageOf(o))).semantics({ contentDescription: name + "の写真" }), { contentAlignment: Alignment.Center },
      url ? Image(url, M.size(s), { contentScale: ContentScale.Crop }) : gem(color, s));
    const shuffle = (s = 40) => disc("shuffle", "別の石", action("next"), K.accent, K.onAccent, M, s);
    const lab = room => { const t = room >= 80 * fs ? "今日の鉱石" : "今日の石"; return room >= t.length * 15 * fs * 1.05 ? say(t, 15, Normal, K.soft, M.weight(1)) : Spacer(M.weight(1)); };
    const heroLine = (room, k = 0.85) => { const s = [34, 28, 20, 17, 15].find(s => wOf(name) * s <= room * k / fs) ?? 13; return say(name, s, Bold, K.ink, M, { autoSize: TextAutoSize.StepBased({ minFontSize: 10, maxFontSize: s }) }); };
    const hardLine = lw => { const t = "硬度 " + hard + "・" + cname; return t.length * 15 * fs <= lw * 0.9 ? t : "硬度 " + hard; };
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding(E), parts));
    const ROWS = [["硬度", hard, true], ["産地", origin, false], ["色", cname, false], ["メモ", note, false]];
    const tw = 48 * Math.min(fs, 1.3), tagged = W - 2 * E - tw - 12 >= 120 * fs;
    const line = r => tagged ? Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) }, tag(K, r[0], tw, r[2], 13), say(r[1], 15, r[2] ? SemiBold : Medium, K.ink, M.weight(1), { maxLines: 2 }))
      : say(r[0] === "メモ" ? r[1] : r[0] + "　" + r[1], 13, Medium, K.ink, M.fillMaxWidth(), { maxLines: 4 });
    const list = (m, room, pitch) => { const k = Math.min(ROWS.length, fits(room, pitch, ctx)); return LazyColumn(m, items(ROWS, { key: r => r[0] }, r => Box(M.fillMaxWidth().fillParentMaxHeight(1 / k), { contentAlignment: Alignment.CenterStart }, line(r)))); };

    if (low) return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E }), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) },
      fox(44), W >= 330 ? photo(48) : null, Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(2) }, heroLine(W - 2 * E - (W >= 330 ? 180 : 120)), say(origin, 13, Normal, K.soft, M), say("硬度 " + hard, 13, Normal, K.soft, M)), shuffle()));

    if (f === "small") {
      // The photo gives way to a long name.
      const ps = W >= 150 && wOf(name) * 15 * fs <= (W - 2 * E - 48) * 0.85 ? 40 : 0, hs = [34, 28, 20, 17, 15].find(s => wOf(name) * s <= (W - 2 * E - (ps ? ps + 8 : 0)) * 0.85 / fs) ?? 13, sw = W - 2 * E - (ps ? ps + 8 : 0), heroH = Math.max(hs * 1.25 * fs + (hasSub(sw, 190) ? 20 * fs : 0), ps);
      const fx = H >= 190 * fs ? 34 : 28;
      return root(Row(M.fillMaxWidth().height(fx + 4), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, fox(fx), lab(W - 2 * E - fx - 8)), Spacer(M.height(4)),
        Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1), heroLine(sw), sub(sw, 190)), ps ? photo(ps) : null),
        Spacer(M.height(4)), list(M.weight(1), H - 2 * E - fx - 8 - heroH, 54));
    }
    if (f === "wide") {
      // The label column is only as wide as the name needs at 20 sp (and its other name), so the photo gets the rest; the note on a dark strip at its foot.
      const avail = W - 2 * E - 12, need = Math.max(wOf(name) * 20 * fs / 0.95, aka ? (aka.length + 2) * 10.5 * fs : 0, origin.length * 13 * fs, 100);
      const lw = Math.min(need, avail * 0.6), pw = avail - lw - 24;
      // The note on one line, a little smaller if need be. In the narrowest cell, where it would break inside a word, it gives way to the photo.
      const noteText = note.length * 10 * fs * 1.05 <= pw ? say(note, 13, Normal, Color.White, M, { autoSize: TextAutoSize.StepBased({ minFontSize: 10, maxFontSize: 13 }) }) : null;
      const panel = Box(M.weight(1).fillMaxHeight().clip(RoundedCornerShape(16)).background(K.box).clickable(openUrl(pageOf(o))).semantics({ contentDescription: name + "の写真、" + note }), { contentAlignment: Alignment.BottomStart },
        url ? Image(url, M.fillMaxSize(), { contentScale: ContentScale.Crop }) : Box(M.fillMaxSize().padding({ top: 10 }), { contentAlignment: Alignment.TopCenter }, gem(color, 36)),
        noteText ? Box(M.fillMaxWidth().background(Color(0xB0241910)).padding({ horizontal: 12, vertical: 8 }), noteText) : null);
      return root(Row(M.fillMaxSize(), { horizontalArrangement: Arrangement.spacedBy(12) },
        Column(M.width(lw).fillMaxHeight(), Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, fox(H >= 190 * fs ? 42 : 32), shuffle(36)), Spacer(M.height(6)),
          heroLine(lw, 0.95), sub(lw, 170), Spacer(M.weight(1)), H >= 190 * fs ? [say(origin, origin.length * 15 * fs <= lw * 0.95 ? 15 : 13, Normal, K.soft, M, { maxLines: 2 }), Spacer(M.height(4)),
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

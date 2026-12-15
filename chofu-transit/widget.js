// 調布から乗換: 行き先を入れると、調布発のYahoo!乗換案内をタップ1回で開ける。わらわの印つき。
const M = Modifier, P = ColorProvider, { Normal, Medium, SemiBold, Bold } = FontWeight;
const K = { ground: P("#3A2D63", "#1E1736"), ink: P("#FFFFFF", "#FFFFFF"), soft: P("#D6CEEB", "#C3BADB"), muted: P("#C2B8DD", "#A99FC6"), box: P("#4B3D7C", "#2E2552"), line: P("#9A8FC4", "#7A6FA6"),
  accent: P("#F4B860", "#F4B860"), onAccent: P("#2A1F45", "#1E1736"), track: P("#5E5092", "#3E3468") };
const FROM = "調布";
const ICON = "https://raw.githubusercontent.com/nagiurrrr/warawa-widgets/main/icon.png";
const routeUrl = to => "https://transit.yahoo.co.jp/search/result?from=" + encodeURIComponent(FROM) + "&to=" + encodeURIComponent(to);
const isFull = s => s.list.length >= 100 || unescape(encodeURIComponent(JSON.stringify(s))).length > 60000;

const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const well = (K, m, ...kids) => Column(m.background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), ...kids);
const tag = (K, text, width, lit = true, size = 15) => Box(M.width(width).heightIn({ min: size > 13 ? 36 : 30 }).background(lit ? K.accent : K.box, RoundedCornerShape(10)), { contentAlignment: Alignment.Center }, say(text, size, FontWeight.Bold, lit ? K.onAccent : K.ink));
const pill = (text, onClick, fill, ink, m = M, high = 40, icon, enabled = true) => Button(m.height(high), { onClick, enabled, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: fill, contentColor: ink }), contentPadding: PaddingValues({ start: icon ? 12 : 14, end: icon ? 16 : 14 }) }, icon ? [Icon(icon, M.size(20), { bold: true }), Spacer(M.width(6))] : null, say(text, 15, FontWeight.SemiBold));
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));

// わらわの印: the person's own icon, as they gave it.
const fox = s => Image(ICON, M.size(s).clip(CircleShape), { contentScale: ContentScale.Crop, contentDescription: "わらわの印" });

widget = {
  initialState: { list: [], next: 1 },
  leftOut: { small: ["remove"], tall: ["remove"] },
  actions: {
    add(ctx, a) {
      const to = String(a.text).trim().replace(/駅$/, "");
      if (!to) throw new Error("empty");
      const rest = ctx.state.list.filter(x => x.to !== to);
      if (isFull({ ...ctx.state, list: rest })) throw new Error("full");
      ctx.state.list = [{ id: ctx.state.next++, to }, ...rest];
    },
    remove(ctx, a) { ctx.state.list = ctx.state.list.filter(x => x.id !== a.id); },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, f = ctx.size, E = edge(ctx), fs = ctx.fontScale, list = ctx.state.list, full = isFull(ctx.state);
    const middle = { verticalAlignment: Alignment.CenterVertically };
    const add = (s = 40) => disc("add", full ? "いっぱい" : "行き先を入れる、" + list.length + "件", action("add"), K.accent, K.onAccent, M, s, !full);
    const title = (room) => { const t = (full ? ["いっぱい"] : [FROM + "から乗換", FROM + "から", FROM + "発"]).find(t => room >= t.length * 17 * fs * 1.05); return t ? say(t, 17, SemiBold, K.ink, M.weight(1)) : Spacer(M.weight(1)); };
    const withX = f !== "small" && W >= 200 * fs, arrow = W >= 200 * fs, tw = 44 * Math.min(fs, 1.3);
    const row = (x, i, k) => Row(M.fillMaxWidth().fillParentMaxHeight(1 / k).clickable(openUrl(routeUrl(x.to))), { ...middle, horizontalArrangement: Arrangement.spacedBy(6) },
      tag(K, FROM, tw, i === 0, 13), arrow ? Icon("arrowRight", M.size(20), { tint: K.soft }) : null,
      say(x.to, 15, i === 0 ? SemiBold : Medium, K.ink, M.weight(1), { maxLines: 2 }),
      withX ? Box(M.size(32).clickable(action("remove", { id: x.id })), { contentAlignment: Alignment.Center }, Icon("x", M.size(20), { tint: K.soft, contentDescription: "消す、" + x.to })) : null);
    const body = (room) => list.length
      ? LazyColumn(M.weight(1), itemsIndexed(list, { key: (i, x) => x.id }, (i, x) => row(x, i, fits(room, 44, ctx))))
      : well(K, M.weight(1).fillMaxWidth(), { verticalArrangement: Arrangement.Center, horizontalAlignment: Alignment.CenterHorizontally },
          Icon("signpost", M.size(20), { tint: K.accent }), Spacer(M.height(6)), say("行き先を追加", 13, Normal, K.soft, M, { maxLines: 2, textAlign: TextAlign.Center }));
    if (f === "wide" && H < 160) return Surface({ color: K.ground, contentColor: K.ink }, Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) },
      fox(36), body(H - 24), add()));
    const fx = W < 150 ? 28 : 36, head = Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, fox(fx), title(W - 2 * E - fx - 56), add());
    const root = (...parts) => Surface({ color: K.ground, contentColor: K.ink }, Column(M.fillMaxSize().padding({ horizontal: E, top: E, bottom: E - 4 }), parts));
    if (f === "small" || f === "wide") return root(head, Spacer(M.height(8)), body(H - 2 * E - 48));
    // tall and large: the last destination as the hero with its own button, then all destinations.
    const last = list[0], big = f === "large", top = Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, title(W - 2 * E - 48), add());
    if (!last) return root(top, Column(M.weight(1).fillMaxWidth(), { verticalArrangement: Arrangement.SpaceEvenly, horizontalAlignment: Alignment.CenterHorizontally },
      fox(Math.max(48, Math.min(W - 2 * E, H - 2 * E - 170, 220))), say("行き先の駅を入れよ", 15, Normal, K.soft, M.fillMaxWidth(), { maxLines: 2, textAlign: TextAlign.Center }),
      H >= 400 * fs && say(FROM + "駅からの乗換案内を、ここからすぐ開ける", 13, Normal, K.muted, M.fillMaxWidth(), { maxLines: 4, textAlign: TextAlign.Center })), Spacer(M.height(8)),
      pill(W >= 180 * fs ? "行き先を入れる" : "入れる", action("add"), K.accent, K.onAccent, M.fillMaxWidth(), big ? 44 : 40));
    const hs = [28, 20, 17].find(s => last.to.length * s * fs <= (W - 2 * E - 48) * 0.9) ?? 15;
    const heroBlock = Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(8) },
      Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) }, Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(4) }, say(W >= 180 * fs ? "前回の行き先" : "前回", 15, Normal, K.soft), say(last.to, hs, Bold, K.ink, M, { maxLines: 2 })), fox(40)),
      pill(W >= 180 * fs ? "ルートを見る" : "ルート", openUrl(routeUrl(last.to)), K.accent, K.onAccent, M.fillMaxWidth(), big ? 44 : 40, W >= 180 * fs ? "arrowUpRight" : null));
    return root(top, Spacer(M.height(8)), heroBlock, Spacer(M.height(16)), say("行き先", 13, Normal, K.muted), Spacer(M.height(4)), body(H - 2 * E - 48 - 170));
  },
};

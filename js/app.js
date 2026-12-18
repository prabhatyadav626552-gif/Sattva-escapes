/* SATTVA ESCAPES — shared shell, data access and page controllers (vanilla JS) */
(() => {
const C = window.SATTVA || {}, S = window.SEED || {};
const sb = C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase ? supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const RATE = { INR: 1, USD: C.RATES?.USD || .012, EUR: C.RATES?.EUR || .011 };
const cur = () => localStorage.getItem("cur") || "INR";
const money = n => new Intl.NumberFormat("en-IN", { style:"currency", currency:cur(), maximumFractionDigits:0 }).format((n || 0) * RATE[cur()]);
const INTL = new Set(["Nepal","Bhutan","Thailand","United Arab Emirates","Indonesia","Singapore","Vietnam","Sri Lanka"]);
const state = (m, k = "") => `<p class="state ${k}">${m}</p>`;
const NEEDDB = state("This feature needs the Supabase backend. Add your keys in <code>js/config.js</code> (see README).", "warn");
const toast = (m, bad) => { const t = Object.assign(document.createElement("div"), { className:"toast" + (bad ? " bad" : ""), textContent:m }); document.body.append(t); setTimeout(() => t.remove(), 4000); };
const q = k => new URLSearchParams(location.search).get(k);
const form = (sel, fn) => $(sel)?.addEventListener("submit", async e => { e.preventDefault(); const b = e.submitter; b && (b.disabled = true); try { await fn(new FormData(e.target), e.target); } catch (x) { toast(x.message || "Something went wrong", 1); } b && (b.disabled = false); });
const fmtDate = d => d ? new Date(d).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : "—";
const label = s => String(s || "").replace(/_/g, " ");

/* ---------- session ---------- */
async function me() {
  if (!sb) return null;
  const { data:{ session } } = await sb.auth.getSession();
  if (!session) return null;
  const { data:p } = await sb.from("profiles").select("*").eq("id", session.user.id).single();
  return { user:session.user, profile:p || {} };
}
async function guard() {
  if (!sb) { $("#app").innerHTML = NEEDDB; return null; }
  const u = await me();
  if (!u) { location.href = "signin.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search); return null; }
  return u;
}

/* ---------- data ---------- */
async function pkgs() { if (!sb) return S.packages; const { data, error } = await sb.from("packages").select("*").eq("active", true); if (error) throw error; return data; }
async function dests() { if (!sb) return S.destinations; const { data, error } = await sb.from("destinations").select("*"); if (error) throw error; return data; }
const recent = slug => { const r = JSON.parse(localStorage.getItem("recent") || "[]").filter(x => x !== slug); r.unshift(slug); localStorage.setItem("recent", JSON.stringify(r.slice(0, 6))); };
const pkgImg = p => p.image ? `<img loading="lazy" src="${esc(p.image)}" alt="${esc(p.title)}">` : `<div class="ph" role="img" aria-label="${esc(p.title)}"><span>${esc(p.title)}</span></div>`;
const dur = p => p.duration_label || `${p.days}D / ${p.nights}N`;
const pkgCard = p => `<article class="package-card fade"><div class="package-image">${pkgImg(p)}<span>${esc(dur(p))}</span></div><div class="package-body"><p class="package-location">${esc(p.locations)}</p><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="package-bottom"><span>${priceHTML(p)}${p.rating ? " · ★ " + p.rating : ""}</span><a href="package.html?slug=${esc(p.slug)}${window.SE?.trav ? "&n=" + window.SE.trav : ""}" aria-label="View ${esc(p.title)}">↗</a></div></div></article>`;

/* ---------- shell ---------- */
const MAIN = [["destinations","Destinations"],["heritage","Heritage"],["packages","Packages"],["planner","Trip Planner"],["map","Map"],["guide","Travel Guide"],["blog","Stories"],["about","About"],["contact","Contact"]];
const MORE = [["cities","Cities"],["states","States"],["culture","Culture"],["festivals","Festivals"],["food","Food"],["experiences","Experiences"],["adventure","Adventure"],["wildlife","Wildlife"],["spiritual","Spiritual"],["faq","FAQ"]];
const NAV = [...MAIN, ...MORE];
const tel = () => String(C.PHONE || "").replace(/[^\d+]/g, "");
const contactLines = (c = "") => `<p class="note" style="font-size:12px;${c}">${C.EMAIL ? `✉ <a href="mailto:${esc(C.EMAIL)}">${esc(C.EMAIL)}</a>` : ""}${C.PHONE ? `<br>☎ <a href="tel:${esc(tel())}">${esc(C.PHONE)}</a>` : ""}</p>`;
const priceHTML = p => p.price == null ? `<strong style="font-size:14px">Price on request</strong>` : `From <strong>${money(p.price)}</strong><small> per person${p.price_verified ? "" : " · indicative"}</small>`;
async function shell() {
  const th = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
  document.documentElement.dataset.theme = th;
  const u = await me(); window._me = u;
  const acct = u ? (u.profile.role === "admin" ? ["admin.html","Admin"] : ["dashboard.html","My account"]) : ["signin.html","Sign in"];
  const page = document.body.dataset.page;
  $("#header").outerHTML = `<header class="site-header"><div class="container nav-wrap"><a class="brand" href="index.html" aria-label="Sattva Escapes home"><span class="brand-mark">S</span><span class="brand-name">SATTVA <small>ESCAPES</small></span></a>
  <nav class="main-nav" id="mainnav" aria-label="Main navigation">${MAIN.map(([h, t]) => `<a href="${h}.html"${page === h ? ' style="color:var(--gold)"' : ""}>${t}</a>`).join("")}<details class="dd"><summary>Discover ▾</summary><div>${MORE.map(([h, t]) => `<a href="${h}.html">${t}</a>`).join("")}</div></details></nav>
  <div class="nav-tools"><select id="cur" aria-label="Currency">${Object.keys(RATE).map(c => `<option${c === cur() ? " selected" : ""}>${c}</option>`).join("")}</select><button class="icon-btn" id="theme" aria-label="Toggle dark mode">◐</button>
  <a class="nav-cta" href="${acct[0]}">${acct[1]} <span>↗</span></a><button class="icon-btn burger" id="burger" aria-label="Menu">☰</button></div></div></header>`;
  $("#footer").outerHTML = `<footer class="site-footer"><div class="container footer-main"><a class="brand footer-brand" href="index.html"><span class="brand-mark">S</span><span class="brand-name">SATTVA <small>ESCAPES</small></span></a><p>Travel, thoughtfully designed.<br>For the moments that matter.</p>
  <div>${contactLines("color:#fff")}<b style="font-size:11px">Newsletter</b><form class="nl" id="nl"><input type="email" name="email" required placeholder="Your email" aria-label="Email"><button class="button button-gold">Join</button></form></div></div>
  <div class="container"><div class="footer-links" style="justify-content:flex-start;flex-wrap:wrap;padding-bottom:18px">${NAV.map(([h, t]) => `<a href="${h}.html">${t}</a>`).join("")}<a href="faq.html">FAQ</a>${(C.SOCIAL || []).map(([n, l]) => `<a href="${esc(l)}" rel="noopener" target="_blank">${esc(n)}</a>`).join("")}</div>
  <div class="footer-extra"><span>© ${new Date().getFullYear()} Sattva Escapes. All rights reserved.</span><span>Prices are indicative; final prices are confirmed in a written quote.</span><a href="#top" style="color:#d4b77f">Back to top ↑</a></div></div></footer>`;
  $("#theme").onclick = () => { const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = n; localStorage.setItem("theme", n); };
  $("#cur").onchange = e => { localStorage.setItem("cur", e.target.value); location.reload(); };
  $("#burger").onclick = () => $("#mainnav").classList.toggle("open");
  form("#nl", async (f, el) => { if (!sb) return toast("Newsletter needs the backend configured", 1); const { error } = await sb.from("subscribers").insert({ email:f.get("email") }); if (error && error.code !== "23505") throw error; toast("Thanks — you're subscribed."); el.reset(); });
  if (C.WHATSAPP) { const w = document.createElement("a"); w.href = `https://wa.me/${C.WHATSAPP}`; w.target = "_blank"; w.rel = "noopener"; w.className = "wafab"; w.setAttribute("aria-label", "Chat on WhatsApp"); w.textContent = "WhatsApp"; document.body.append(w); }
  if (!localStorage.getItem("cookies")) { const c = document.createElement("div"); c.className = "cookie"; c.innerHTML = `<span>We use essential storage for sign-in, theme and currency. No advertising trackers.</span><button class="button button-gold">OK</button>`; c.querySelector("button").onclick = () => { localStorage.setItem("cookies", 1); c.remove(); }; document.body.append(c); }
}
const head = (eyebrow, title, sub = "") => `<section class="page-head"><div class="container"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p>${sub}</p></div></section>`;
const wrap = inner => `<div class="container page">${inner}</div>`;
const waLink = t => C.WHATSAPP ? `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(t)}` : "";
const wa = t => waLink(t) ? `<a class="button button-outline" style="color:var(--ink);border-color:var(--line)" target="_blank" rel="noopener" href="${waLink(t)}">WhatsApp us</a>` : "";

/* ---------- shared search & filter kit ---------- */
const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const toks = s => norm(s).split(" ").filter(Boolean);
const hay = (...v) => " " + norm(v.flat().join(" "));
const kit = {
  norm, toks, hay,
  /* every typed word must match the start of a word in some field; returns a relevance score, or -1 for no match */
  rank(fields, ts) { let s = 0; for (const t of ts) { const w = Math.max(0, ...fields.map(([h, k]) => h.includes(" " + t) ? k : 0)); if (!w) return -1; s += w; } return s; },
  vals(f) { const o = {}; for (const e of f.elements) if (e.name) o[e.name] = e.type === "checkbox" ? (e.checked ? "1" : "") : e.value.trim(); return o; },
  read(f) { const sp = new URLSearchParams(location.search); for (const e of f.elements) if (e.name && sp.has(e.name)) { if (e.type === "checkbox") e.checked = sp.get(e.name) === "1"; else e.value = sp.get(e.name); } },
  write(f, extra = {}) { const sp = new URLSearchParams(extra); for (const [k, v] of Object.entries(kit.vals(f))) if (v) sp.set(k, v); const s = sp.toString(); history.replaceState(null, "", location.pathname + (s ? "?" + s : "")); },
  chips(box, items, onRemove, onClear) {
    box.innerHTML = items.length ? items.map(i => `<button type="button" class="fchip" data-k="${esc(i.k)}" aria-label="Remove filter: ${esc(i.t)}">${esc(i.t)} <span aria-hidden="true">×</span></button>`).join("") + `<button type="button" class="fclear">Clear all</button>` : "";
    box.onclick = e => { const b = e.target.closest("button"); if (b) b.classList.contains("fclear") ? onClear() : onRemove(b.dataset.k); };
  },
  /* "remove this filter to see N results" buttons for empty result sets */
  hints(items, countWithout) {
    const l = items.map(i => [i, countWithout(i)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
    return l.length ? `<p>Nothing matches every filter. Try removing one:</p><p>${l.map(([i, n]) => `<button type="button" class="fchip" data-hint="${esc(i.k)}">Remove ${esc(i.t)} → ${n} result${n > 1 ? "s" : ""}</button>`).join(" ")}</p>` : "";
  },
  debounce(fn, ms = 160) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
};

/* ---------- pages ---------- */
const P = {};

P.packages = async el => {
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const monthNo = m => /^\d+$/.test(String(m).trim()) ? +m : MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === String(m).trim().slice(0, 3).toLowerCase()) + 1;
  const DUR = [["1-2", "1–2 days", d => d <= 2], ["3-4", "3–4 days", d => d >= 3 && d <= 4], ["5-7", "5–7 days", d => d >= 5 && d <= 7], ["8+", "8+ days", d => d >= 8]];
  const SORTS = [["", "Recommended"], ["dur-asc", "Duration: shortest first"], ["dur-desc", "Duration: longest first"], ["lo", "Price: low to high"], ["hi", "Price: high to low"], ["az", "Name: A–Z"]];
  const cap = s => String(s || "").replace(/[_-]/g, " ").replace(/^./, c => c.toUpperCase());
  el.innerHTML = head("THE SATTVA COLLECTION", "Tour packages", "Considered itineraries, handpicked stays. Indicative prices per person.") + wrap(`
  <form class="filters pfilters" id="f" role="search" aria-label="Search and filter packages" autocomplete="off">
    <div class="pf-top">
      <label class="field pf-q">Search<input type="search" name="q" list="sug" placeholder="Destination, package or theme" enterkeyhint="search"></label>
      <label class="field pf-sort">Sort by<select name="sort">${SORTS.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>
      <button type="button" class="btn-s pf-toggle" id="ftog" aria-expanded="false" aria-controls="fx">Filters <b id="fcount"></b></button>
    </div><datalist id="sug"></datalist>
    <div class="pf-grid" id="fx"></div>
  </form>
  <div class="pf-status"><p id="cnt" role="status" aria-live="polite"></p><div class="chips" id="chips"></div></div>
  <div class="grid3" id="g"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div><div id="rv"></div>`);

  const [all0, places, exps] = await Promise.all([pkgs(), window.SE.getPlaces?.().catch(() => []) ?? [], window.SE.getExp?.().catch(() => []) ?? []]);
  const pl = new Map(places.map(p => [p.slug, p])), en = new Map(exps.map(e => [e.slug, e.name]));
  const all = all0.map(p => {
    const lp = (p.place_slugs || []).map(s => pl.get(s)).filter(Boolean), split = p.locations.split(/[·,|]/).map(s => s.trim()).filter(Boolean);
    return Object.assign(p, {
      _st: [...new Set([p.state, ...lp.map(x => x.state || x.country)].filter(Boolean))], _ds: [...new Set([...split, ...lp.map(x => x.name)])], _mo: (p.best_months || []).map(monthNo).filter(Boolean),
      _f: [[hay(p.title), 5], [hay(p.locations, lp.map(x => [x.name, x.aliases])), 4], [hay(p.state, lp.map(x => [x.state, x.country])), 3], [hay(p.category, (p.experiences || []).map(x => en.get(x) || x), p.suited_for), 2], [hay(p.summary, p.highlights, (p.itinerary || []).map(d => d.t)), 1]]
    });
  });
  const uniq = a => [...new Set(a.filter(Boolean))].sort((x, y) => String(x).localeCompare(String(y))), has = k => all.some(p => (p[k] || []).length);
  const f = $("#f"), fx = $("#fx"), unpriced = all.some(p => p.price == null), priced = all.map(p => p.price).filter(x => x != null);
  const sel = (name, lbl, opts) => `<label class="field">${lbl}<select name="${name}"><option value="">Any</option>${opts.map(([v, t]) => `<option value="${esc(v)}" data-l="${esc(t)}">${esc(t)}</option>`).join("")}</select></label>`;
  const states = uniq(all.flatMap(p => p._st)), dests = uniq(all.flatMap(p => p._ds)), cats = uniq(all.map(p => p.category)), expo = uniq(all.flatMap(p => p.experiences || [])), who = uniq(all.flatMap(p => p.suited_for || []));
  fx.innerHTML = (states.length ? sel("state", "State / country", states.map(x => [x, x])) : "") + (dests.length ? sel("dest", "Destination", dests.map(x => [x, x])) : "")
    + (cats.length ? sel("cat", "Category", cats.map(x => [x, cap(x)])) : "") + (expo.length ? sel("exp", "Experience", expo.map(x => [x, en.get(x) || cap(x)])) : "")
    + sel("dur", "Duration", DUR.map(([v, t]) => [v, t])) + (has("best_months") ? sel("month", "Travel month", MONTHS.map((m, i) => [i + 1, m])) : "") + (who.length ? sel("who", "Suited for", who.map(x => [x, cap(x)])) : "")
    + `<label class="field">Min price (INR)<input name="pmin" type="number" inputmode="numeric" min="0" step="1000" placeholder="${priced.length ? Math.min(...priced) : ""}"></label><label class="field">Max price (INR)<input name="pmax" type="number" inputmode="numeric" min="0" step="1000" placeholder="${priced.length ? Math.max(...priced) : ""}"></label>`
    + (all.some(p => p.rating) ? sel("rate", "Minimum rating", [[3, "3★ & up"], [4, "4★ & up"]]) : "")
    + (unpriced ? `<label class="pf-chk"><input type="checkbox" name="inc" value="1"> Include “price on request” when filtering by price</label>` : "")
    + `<label class="pf-chk"><input type="checkbox" name="avail" value="1"> Hide sold out</label>`;
  $("#sug").innerHTML = uniq([...all.map(p => p.title), ...dests, ...states, ...cats.map(cap), ...expo.map(x => en.get(x) || cap(x))]).map(s => `<option value="${esc(s)}">`).join("");

  /* starting values: homepage search form first, then any explicit filter in the URL */
  const trav = q("travellers"), nTrav = /^\d+$/.test(trav || "") ? +trav : 0; window.SE.trav = nTrav || 0;
  if (q("destination")) f.elements.q.value = q("destination").split(",")[0].trim();
  const style = q("style"); if (style && !q("cat") && !q("exp")) { if (cats.includes(style)) f.elements.cat.value = style; else if (expo.includes(style)) f.elements.exp.value = style; }
  if (trav === "family" && !q("exp") && expo.includes("family")) f.elements.exp.value = "family";
  kit.read(f);

  const match = (p, v, skip) => {
    const on = k => k !== skip && v[k];
    if (on("state") && !p._st.includes(v.state)) return false;
    if (on("dest") && !p._ds.includes(v.dest)) return false;
    if (on("cat") && p.category !== v.cat) return false;
    if (on("exp") && !(p.experiences || []).includes(v.exp)) return false;
    if (on("dur") && !DUR.find(d => d[0] === v.dur)?.[2](p.days)) return false;
    if (skip !== "price" && (v.pmin || v.pmax)) { if (p.price == null) { if (!v.inc) return false; } else if ((v.pmin && p.price < +v.pmin) || (v.pmax && p.price > +v.pmax)) return false; }
    if (on("month") && !p._mo.includes(+v.month)) return false;
    if (on("who") && !(p.suited_for || []).includes(v.who)) return false;
    if (on("rate") && (p.rating || 0) < +v.rate) return false;
    if (on("avail") && p.availability === "sold_out") return false;
    if (on("q") && kit.rank(p._f, kit.toks(v.q)) < 0) return false;
    return true;
  };
  const inr = n => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);
  const chipsOf = v => [
    v.q && { k: "q", t: `“${v.q}”`, clr: ["q"] }, v.state && { k: "state", t: v.state, clr: ["state"] }, v.dest && { k: "dest", t: v.dest, clr: ["dest"] }, v.cat && { k: "cat", t: cap(v.cat), clr: ["cat"] },
    v.exp && { k: "exp", t: en.get(v.exp) || cap(v.exp), clr: ["exp"] }, v.dur && { k: "dur", t: DUR.find(d => d[0] === v.dur)?.[1], clr: ["dur"] }, v.month && { k: "month", t: MONTHS[v.month - 1], clr: ["month"] }, v.who && { k: "who", t: cap(v.who), clr: ["who"] },
    (v.pmin || v.pmax) && { k: "price", t: `₹${v.pmin ? inr(v.pmin) : "0"} – ${v.pmax ? "₹" + inr(v.pmax) : "any"}`, clr: ["pmin", "pmax", "inc"] }, v.rate && { k: "rate", t: `${v.rate}★ & up`, clr: ["rate"] }, v.avail && { k: "avail", t: "Hide sold out", clr: ["avail"] }
  ].filter(Boolean);
  const setVal = (k, x) => { const e = f.elements[k]; if (e) e.type === "checkbox" ? (e.checked = false) : (e.value = x); };
  const byPrice = dir => (a, b) => a.price == null ? (b.price == null ? 0 : 1) : b.price == null ? -1 : dir * (a.price - b.price);
  const cmp = { "dur-asc": (a, b) => a.days - b.days, "dur-desc": (a, b) => b.days - a.days, lo: byPrice(1), hi: byPrice(-1), az: (a, b) => a.title.localeCompare(b.title) };

  const draw = () => {
    const v = kit.vals(f), ts = kit.toks(v.q), chips = chipsOf(v), list = all.filter(p => match(p, v));
    if (cmp[v.sort]) list.sort((a, b) => cmp[v.sort](a, b) || a.title.localeCompare(b.title));
    else list.sort((a, b) => (ts.length ? kit.rank(b._f, ts) - kit.rank(a._f, ts) : 0) || (b.popularity || 0) - (a.popularity || 0) || a.title.localeCompare(b.title));
    /* live counts beside each option, computed with every other filter applied */
    $$("select[name]", fx).forEach(s => [...s.options].forEach(o => { if (!o.value) return; const n 

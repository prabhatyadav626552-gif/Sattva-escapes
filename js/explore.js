/* SATTVA ESCAPES — destination, heritage, culture, map, planner and guide pages */
(() => {
const { C, S, sb, $, $$, esc, state, wrap, head, toast, q, form, me, guard, pkgs, pkgCard, NEEDDB, fmtDate, contactLines, tel, P, recent } = window.SE;
const cache = {}, get = (k, table, ord) => cache[k] ??= (async () => { if (!sb) return S[k] || []; let r = sb.from(table).select("*"); if (ord) r = r.order(ord, { ascending:true }); const { data, error } = await r; if (error) throw error; return data; })();
const getPlaces = () => get("places", "places", "name"), getStates = () => get("states", "states", "name"), getExp = () => get("experiences", "experiences", "name"), getCulture = () => get("culture", "culture_items", "title"), getGuides = () => get("guides", "guides", "name");
window.SE.getPlaces = getPlaces; window.SE.getExp = getExp;
const KIND = { city:"City", town:"Town", village:"Village", site:"Site", country:"Country" };
const HT = { fort:"Fort", palace:"Palace", temple:"Ancient temple", monument:"Monument", archaeological:"Archaeological site", "ancient-city":"Ancient city", museum:"Museum", stepwell:"Stepwell", architecture:"Historical architecture", village:"Traditional village" };
const paras = t => esc(t).split(/\n\s*\n/).map(x => `<p>${x}</p>`).join("");
const initials = p => esc(p.name);
const ph = p => p.image ? `<img loading="lazy" src="${esc(p.image)}" alt="${esc(p.name)}">` : `<div class="ph" role="img" aria-label="${esc(p.name)}"><span>${initials(p)}</span></div>`;
const pCard = p => `<a class="pcard fade" href="place.html?slug=${esc(p.slug)}"><div class="pimg">${ph(p)}</div><div class="pbody"><small>${esc([KIND[p.kind], p.state || p.country].filter(Boolean).join(" · ").toUpperCase())}</small><h3>${esc(p.name)}</h3>${p.summary ? `<p>${esc(p.summary)}</p>` : ""}<div>${(p.heritage_types || []).map(t => `<span class="badge">${esc(HT[t] || t)}</span>`).join(" ")}${p.unesco === true ? ' <span class="badge confirmed">UNESCO</span>' : ""}</div></div></a>`;
const text = p => [p.name, ...(p.aliases || []), p.state, p.country, ...(p.tags || []), ...(p.heritage_types || [])].join(" ").toLowerCase();
const skel = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`;
const viewed = () => JSON.parse(localStorage.getItem("recentPlaces") || "[]");
const track = slug => { const r = viewed().filter(x => x !== slug); r.unshift(slug); localStorage.setItem("recentPlaces", JSON.stringify(r.slice(0, 12))); };
const dirUrl = (name, st) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(name + (st ? ", " + st : ""))}`;
const loadLeaflet = () => window.L ? Promise.resolve() : new Promise((ok, no) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css"; document.head.append(l); const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"; s.onload = ok; s.onerror = () => no(new Error("Map library failed to load")); document.head.append(s); });
const mkMap = async (id) => { await loadLeaflet(); const m = L.map(id).setView([22.5, 79], 4); L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom:18, attribution:"© OpenStreetMap contributors" }).addTo(m); return m; };
const hasXY = p => p.lat != null && p.lng != null;
const popup = p => `<b>${esc(p.name)}</b><br>${esc(p.state || p.country || "")}<br><a href="place.html?slug=${esc(p.slug)}">Open details</a> · <a target="_blank" rel="noopener" href="${dirUrl(p.name, p.state)}">Directions</a>`;

/* ---------- generic explorer: destinations / heritage / cities ---------- */
async function explorer(el, o) {
  el.innerHTML = head(o.eyebrow, o.title, o.sub) + wrap(`<form class="filters" id="f" role="search" autocomplete="off"></form><div class="pf-status"><p id="cnt" role="status" aria-live="polite"></p><div class="chips" id="chips"></div></div><div id="secs"></div><div class="grid3" id="g">${skel}</div>`);
  const [all0, exps, packs] = await Promise.all([getPlaces(), getExp(), pkgs()]), all = all0.filter(o.base || (() => true)), f = $("#f"), has = k => o.filters.includes(k), { kit } = window.SE;
  const uniq = a => [...new Set(a.filter(Boolean))].sort(), opt = a => a.map(x => `<option value="${esc(x[0] ?? x)}">${esc(x[1] ?? x)}</option>`).join("");
  const en = new Map(exps.map(e => [e.slug, e.name]));
  all.forEach(p => p._f = [[kit.hay(p.name, p.aliases), 5], [kit.hay(p.state, p.country), 3], [kit.hay(p.kind, (p.heritage_types || []).map(t => HT[t] || t), (p.tags || []).map(t => en.get(t) || t)), 2], [kit.hay(p.summary), 1]]);
  f.innerHTML = `<label class="field">Search<input type="search" name="q" list="sug" placeholder="State, city, site or theme" autocomplete="off"><datalist id="sug">${opt(uniq(all.flatMap(p => [p.name, p.state, ...(p.aliases || [])])))}</datalist></label>`
    + (has("country") ? `<label class="field">Country<select name="country"><option value="">All</option>${opt(uniq(all.map(p => p.country)))}</select></label>` : "")
    + `<label class="field">State<select name="state"><option value="">All</option>${opt(uniq(all.map(p => p.state)))}</select></label>`
    + (has("kind") ? `<label class="field">Type<select name="kind"><option value="">All</option>${opt(uniq(all.map(p => p.kind)).map(k => [k, KIND[k]]))}</select></label>` : "")
    + (has("htype") ? `<label class="field">Heritage type<select name="htype"><option value="">All</option>${opt(uniq(all.flatMap(p => p.heritage_types || [])).map(k => [k, HT[k] || k]))}</select></label><label class="field">UNESCO<select name="unesco"><option value="">Any</option><option value="1">Verified UNESCO sites</option></select></label>` : "")
    + (has("cat") ? `<label class="field">Experience<select name="cat"><option value="">All</option>${opt(exps.map(e => [e.slug, e.name]))}</select></label>` : "")
    + (has("budget") ? `<label class="field">Max package budget (INR)<input name="budget" type="number" inputmode="numeric" min="0" step="5000"></label><label class="field">Max days<input name="dur" type="number" inputmode="numeric" min="1"></label>` : "")
    + `<label class="field">Sort<select name="sort"><option value="">Recommended</option><option value="name">Name A–Z</option></select></label>`;
  kit.read(f);
  const ok = (p, v, skip) => {
    const on = k => k !== skip && v[k];
    const okPk = !(on("budget") || on("dur")) || packs.some(k => (k.place_slugs || []).includes(p.slug) && (!on("budget") || (k.price != null && k.price <= +v.budget)) && (!on("dur") || k.days <= +v.dur));
    return (!on("q") || kit.rank(p._f, kit.toks(v.q)) >= 0) && (!on("country") || p.country === v.country) && (!on("state") || p.state === v.state) && (!on("kind") || p.kind === v.kind) && (!on("htype") || (p.heritage_types || []).includes(v.htype))
      && (!on("unesco") || p.unesco === true) && (!on("cat") || (p.tags || []).includes(v.cat)) && okPk;
  };
  const chipsOf = v => [...f.elements].filter(e => e.name && e.name !== "sort" && v[e.name]).map(e => { const l = e.closest("label")?.childNodes[0]?.textContent.trim() || e.name, t = e.tagName === "SELECT" ? e.selectedOptions[0].text : v[e.name]; return { k: e.name, clr: [e.name], t: e.name === "q" ? `“${v.q}”` : e.name === "budget" ? `Budget ≤ ₹${v.budget}` : e.name === "dur" ? `≤ ${v.dur} days` : `${l}: ${t}` }; });
  const draw = () => {
    const v = kit.vals(f), ts = kit.toks(v.q), chips = chipsOf(v), active = chips.length > 0;
    const l = all.filter(p => ok(p, v));
    l.sort((a, b) => v.sort === "name" ? a.name.localeCompare(b.name) : (ts.length ? kit.rank(b._f, ts) - kit.rank(a._f, ts) : 0) || (b.popularity || 0) - (a.popularity || 0) || a.name.localeCompare(b.name));
    $("#cnt").innerHTML = all.length ? `Showing <b>${l.length}</b>${l.length !== all.length ? ` of ${all.length}` : ""} destination${all.length === 1 ? "" : "s"}` : "";
    kit.chips($("#chips"), chips, k => { f.elements[k].value = ""; draw(); }, () => { f.reset(); draw(); });
    const hint = kit.hints(chips, c => all.filter(p => ok(p, v, c.k)).length);
    $("#g").innerHTML = !all.length ? state("Nothing has been published here yet.") : !l.length ? `<div class="state nores" style="grid-column:1/-1"><p><b>No results.</b></p>${hint}<p>Or <a href='planner.html'>plan a custom trip</a>.</p></div>`
      : o.group && !active ? Object.entries(l.reduce((m, p) => ((m[p.state || p.country] ||= []).push(p), m), {})).map(([s, a]) => `<h2 class="gh">${esc(s)}</h2><div class="grid3" style="grid-column:1/-1">${a.map(pCard).join("")}</div>`).join("") : l.map(pCard).join("");
    $$("[data-hint]", $("#g")).forEach(b => b.onclick = () => { f.elements[b.dataset.hint].value = ""; draw(); });
    $("#g").className = o.group && !active ? "" : "grid3";
    let secs = "";
    if (o.sections && !active) {
      const sec = (t, a) => a.length ? `<h2 class="gh">${t}</h2><div class="grid3">${a.slice(0, 6).map(pCard).join("")}</div>` : "";
      const rv = viewed().map(s => all.find(p => p.slug === s)).filter(Boolean), tags = new Set(rv.flatMap(p => p.tags || [])), sts = new Set(rv.map(p => p.state));
      secs = sec("Popular destinations", all.filter(p => p.featured)) + sec("Trending", [...all].filter(p => p.views > 0).sort((a, b) => b.views - a.views)) + sec("Recommended for you", rv.length ? all.filter(p => !viewed().includes(p.slug) && ((p.tags || []).some(x => tags.has(x)) || sts.has(p.state))) : []) + sec("Recently viewed", rv);
    }
    $("#secs").innerHTML = secs; kit.write(f);
  };
  const later = kit.debounce(draw);
  f.addEventListener("input", e => e.target.name === "q" ? later() : draw()); f.addEventListener("change", draw); f.onsubmit = e => { e.preventDefault(); draw(); }; draw();
}
P.destinations = el => explorer(el, { eyebrow:"EXPLORE", title:"Destinations", sub:"Search by state, city, site, theme, budget or duration.", filters:["q", "country", "kind", "cat", "budget"], sections:true });
P.heritage = el => explorer(el, { eyebrow:"HERITAGE EXPLORER", title:"Forts, palaces, temples & timeless places", sub:"Browse by heritage type or state. Every page labels what is verified and what is legend.", base:p => (p.heritage_types || []).length, filters:["q", "htype", "cat"] });
P.cities = el => explorer(el, { eyebrow:"CITIES & TOWNS", title:"Explore cities", sub:"State-wise cities, towns and villages.", base:p => ["city", "town", "village"].includes(p.kind), filters:["q", "kind"], group:true });

P.states = async el => { el.innerHTML = head("STATES", "Explore states", "Browse destinations state by state.") + wrap(`<div class="grid3" id="g">${skel}</div>`);
  const [st, pl] = await Promise.all([getStates(), getPlaces()]);
  $("#g").innerHTML = st.length ? st.map(s => `<a class="pcard fade" href="state.html?slug=${esc(s.slug)}"><div class="pimg">${ph({ name:s.name, image:s.image })}</div><div class="pbody"><h3>${esc(s.name)}</h3><p>${pl.filter(p => p.state_slug === s.slug).length} destinations</p></div></a>`).join("") : state("No states published yet."); };
P.state = async el => { const [st, pl] = await Promise.all([getStates(), getPlaces()]), s = st.find(x => x.slug === q("slug"));
  if (!s) return el.innerHTML = wrap(state("State not found. <a href='states.html'>All states</a>", "err")); document.title = `${s.name} | Sattva Escapes`;
  const l = pl.filter(p => p.state_slug === s.slug);
  el.innerHTML = head("STATE", esc(s.name), s.summary ? esc(s.summary) : "") + wrap(l.length ? `<div class="grid3">${l.map(pCard).join("")}</div>` : state("No destinations published for this state yet.")); };

/* ---------- place / heritage detail ---------- */
P.place = async el => {
  const all = await getPlaces(), p = all.find(x => x.slug === q("slug"));
  if (!p) return el.innerHTML = wrap(state("Place not found. <a href='destinations.html'>Browse destinations</a>", "err"));
  document.title = `${p.name}${p.state ? ", " + p.state : ""} | Sattva Escapes`; $('meta[name=description]')?.setAttribute("content", p.summary || `Travel guide for ${p.name}.`);
  track(p.slug); if (sb && !sessionStorage.getItem("v_" + p.slug)) { sessionStorage.setItem("v_" + p.slug, 1); sb.rpc("bump_view", { p_slug:p.slug }); }
  const heritage = (p.heritage_types || []).length, packs = (await pkgs()).filter(x => (x.place_slugs || []).includes(p.slug)), by = s => all.find(x => x.slug === s);
  const sec = (t, k) => p[k] ? `<h2>${t}</h2>${paras(p[k])}` : heritage ? `<h2>${t}</h2><p class="note">Being researched — will be added after source verification.</p>` : "";
  const nearby = (p.nearby_slugs || []).map(by).filter(Boolean), more = all.filter(x => x.state_slug && x.state_slug === p.state_slug && x.slug !== p.slug).slice(0, 4);
  const related = (p.related_slugs || []).map(by).filter(Boolean);
  const guide = [["Getting around", "getting_around"], ["Etiquette", "etiquette"], ["Visitor information", "visitor_info"]].filter(([, k]) => p[k]);
  const q2 = hasXY(p) ? `${p.lat},${p.lng}` : `${p.name}, ${p.state || p.country}`;
  el.innerHTML = `<div class="container page"><p class="note">${p.state ? `<a href="state.html?slug=${esc(p.state_slug)}">${esc(p.state)}</a> › ` : ""}${esc(p.name)}</p>
  <div class="detail"><div><div class="detail-hero">${ph(p)}</div>${p.image && p.image_credit ? `<p class="note">Photo: ${esc(p.image_credit)}</p>` : ""}
  <span class="eyebrow">${esc([KIND[p.kind], p.state || p.country].filter(Boolean).join(" · ").toUpperCase())}</span><h1 style="font:500 46px var(--serif);margin:8px 0">${esc(p.name)}</h1>
  <p>${(p.heritage_types || []).map(t => `<span class="badge">${esc(HT[t] || t)}</span>`).join(" ")} ${p.unesco === true ? `<span class="badge confirmed">UNESCO World Heritage</span>${p.unesco_source ? ` <a class="note" target="_blank" rel="noopener" href="${esc(p.unesco_source)}">source</a>` : ""}` : ""} <span class="badge ${p.verified ? "confirmed" : ""}">${p.verified ? "Content verified" : "Editorial review pending"}</span></p>
  ${p.summary ? `<p style="color:var(--muted)">${esc(p.summary)}</p>` : state("We are preparing verified information for this place. In the meantime, our team can help you plan a visit.")}
  ${sec("Historical background", "history")}${sec("Architecture & significance", "architecture")}${sec("Important events & stories", "events")}${sec("Main attractions", "attractions")}${sec("Cultural importance", "cultural")}
  ${p.legends ? `<h2>Legends & folklore</h2><p class="note"><b>Folklore — not documented history.</b></p>${paras(p.legends)}` : ""}
  ${sec("Best time to visit", "best_time")}${sec("How to reach", "how_to_reach")}${sec("Suggested itinerary", "itinerary_text")}
  ${(p.gallery || []).length ? `<h2>Gallery</h2><div class="gallery-page">${p.gallery.map(g => `<img loading="lazy" src="${esc(g)}" alt="${esc(p.name)}">`).join("")}</div>` : ""}
  <h2>Map & directions</h2><iframe class="mapframe" loading="lazy" title="Map of ${esc(p.name)}" src="https://www.google.com/maps?q=${encodeURIComponent(q2)}&output=embed"></iframe><p class="note"><a target="_blank" rel="noopener" href="${dirUrl(p.name, p.state || p.country)}">Get live directions, distance and travel time →</a></p>
  ${nearby.length ? `<h2>Nearby attractions</h2><div class="grid3">${nearby.map(pCard).join("")}</div>` : more.length ? `<h2>More in ${esc(p.state)}</h2><div class="grid3">${more.map(pCard).join("")}</div>` : ""}
  ${related.length ? `<h2>Related destinations</h2><div class="grid3">${related.map(pCard).join("")}</div>` : ""}
  ${packs.length ? `<h2>Tour packages</h2><div class="grid3">${packs.map(pkgCard).join("")}</div>` : ""}
  ${(p.sources || []).length ? `<h2>Sources</h2><ul>${p.sources.map(x => `<li>${/^https?:/.test(x) ? `<a target="_blank" rel="noopener" href="${esc(x)}">${esc(x)}</a>` : esc(x)}</li>`).join("")}</ul>` : ""}</div>
  <aside><h3 style="font:500 22px var(--serif);margin-top:0">Traveller guide</h3>${guide.map(([t, k]) => `<p><b>${t}</b><br>${esc(p[k])}</p>`).join("")}${(p.tips || []).length ? `<p><b>Tips</b></p><ul>${p.tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  ${!guide.length && !(p.tips || []).length ? `<p class="note">Local tips are being verified.</p>` : ""}<p class="note">Always check official sources for opening hours, ticket prices and entry rules before you travel.</p>
  <a class="button button-dark" style="width:100%" href="planner.html?add=${esc(p.slug)}">Add to trip planner</a><button class="btn-s" style="margin-top:8px;width:100%" id="sv">♡ Save place</button>${contactLines()}</aside></div></div>`;
  $("#sv").onclick = async () => { if (!(await me())) return location.href = "signin.html?next=" + encodeURIComponent("place.html?slug=" + p.slug); const { error } = await sb.from("saved_places").upsert({ place_id:p.id }); error ? toast(error.message, 1) : toast("Saved"); };
};

/* ---------- culture, festivals, food ---------- */
const cultureView = (title, sub, kinds) => async el => {
  el.innerHTML = head("CULTURE", title, sub) + wrap(`<p class="note" style="max-width:720px">Malwa and Nimar are cultural regions of Madhya Pradesh; use the region filter to explore them. Entries are labelled <b>documented</b>, <b>folklore</b> or <b>mixed</b> so history and legend are never confused.</p><div class="chips" id="k"></div><div class="chips" id="r"></div><div id="g">${state("Loading…")}</div>`);
  const all = (await getCulture()).filter(c => !kinds || kinds.includes(c.kind)); let kind = "", reg = "";
  const kk = [...new Set(all.map(c => c.kind))], rr = [...new Set(["Malwa", "Nimar", ...all.map(c => c.region)].filter(Boolean))];
  const draw = () => {
    $("#k").innerHTML = kinds && kinds.length === 1 ? "" : [["", "All"], ...kk.map(x => [x, x.replace(/_/g, " ")])].map(([v, t]) => `<button class="chip${kind === v ? " on" : ""}" data-k="${v}">${t}</button>`).join("");
    $("#r").innerHTML = [["", "All regions"], ...rr.map(x => [x, x])].map(([v, t]) => `<button class="chip${reg === v ? " on" : ""}" data-r="${esc(v)}">${esc(t)}</button>`).join("");
    const l = all.filter(c => (!kind || c.kind === kind) && (!reg || c.region === reg));
    $("#g").innerHTML = l.length ? `<div class="grid3">${l.map(c => `<details class="card fade"><summary><b>${esc(c.title)}</b><br><span class="badge ${c.source_type === "folklore" ? "cancelled" : "confirmed"}">${esc(c.source_type)}</span> <span class="badge">${esc(c.kind.replace(/_/g, " "))}</span> ${c.region ? `<span class="badge">${esc(c.region)}</span>` : ""}</summary><p>${esc(c.summary)}</p>${c.body ? paras(c.body) : ""}${(c.sources || []).length ? `<p class="note">Sources: ${c.sources.map(esc).join("; ")}</p>` : ""}${c.verified ? "" : `<p class="note">Editorial review pending.</p>`}</details>`).join("")}</div>` : state(reg ? `Content for ${esc(reg)} is being prepared by our editorial team.` : "Nothing published here yet.");
    $$("[data-k]").forEach(b => b.onclick = () => { kind = b.dataset.k; draw(); }); $$("[data-r]").forEach(b => b.onclick = () => { reg = b.dataset.r; draw(); });
  }; draw();
};
P.culture = cultureView("Culture & traditions", "Festivals, folk arts, crafts, clothing, languages, food and living traditions.");
P.festivals = cultureView("Festivals of India", "Celebrations across regions and seasons.", ["festival"]);
P.food = cultureView("Food & cuisine", "Regional dishes and food traditions.", ["food"]);

/* ---------- experiences ---------- */
const expView = slug => async el => {
  const [exps, pl, packs] = await Promise.all([getExp(), getPlaces(), pkgs()]), e = exps.find(x => x.slug === (slug || q("slug")));
  if (!e) return el.innerHTML = wrap(state("Experience not found. <a href='experiences.html'>All experiences</a>", "err"));
  document.title = `${e.name} | Sattva Escapes`; const rp = pl.filter(p => (p.tags || []).includes(e.slug)), rk = packs.filter(p => (p.experiences || []).includes(e.slug));
  el.innerHTML = head("EXPERIENCES", esc(e.name), esc(e.description)) + wrap(`${e.image ? `<div class="detail-hero"><img src="${esc(e.image)}" alt="${esc(e.name)}"></div>` : 

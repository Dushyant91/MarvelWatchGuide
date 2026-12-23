/* Hero dossiers: the index of files, and one file at character.html?id=… */
(function () {
  const $ = id => document.getElementById(id);
  const rx = s => new RegExp("(^|[^A-Za-z])" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![A-Za-z])");
  // story position; multiverse titles sit just before the MCU title they prepare for
  const pos = t => t.group === "mcu" ? t.chrono : (BY_ID[t.before] ? BY_ID[t.before].chrono : 99) - .4 + (+t.release.slice(0, 4) - 1990) / 1000;
  CHARACTERS.forEach(c => {
    const re = c.find.map(rx);
    c.titles = TITLES.filter(t => !(c.not || []).includes(t.id) && ((c.add || []).includes(t.id) || re.some(r => r.test(CAST[t.id] || ""))));
    c.first = [...c.titles].sort((a, b) => a.release.localeCompare(b.release))[0];
    c.color = TEAMS[c.team][1];
    c.label = c.alias && c.alias !== c.real ? `${c.name} (${c.alias})` : c.name;
    c.hay = [c.name, c.alias, c.real, c.actor, TEAMS[c.team][0]].join(" ").toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "");
  });
  const BY = Object.fromEntries(CHARACTERS.map(c => [c.id, c]));
  const mark = c => { // an original badge made from the character's initials; no official logos
    const w = c.name.replace(/^The /, "").replace(/[^A-Za-z -]/g, "").split(/[ -]+/), t = w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2);
    const n = [...c.id].reduce((a, x) => a + x.charCodeAt(0), 0), k = 3 + n % 6, pts = Array.from({ length: k * 2 }, (_, i) => { const a = i / (k * 2) * 6.283 - 1.571, r = i % 2 ? 36 + n % 7 : 46; return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
    return `<svg class="ds-mark" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="50" r="30" fill="currentColor" fill-opacity=".2"/><text x="50" y="62" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="34" fill="currentColor">${t}</text></svg>`;
  };

  /* ---------- pictures: Wikipedia page thumbnails; each file carries an address to start with, looked up again after 30 days ---------- */
  const IKEY = "mwg-hero-images-v1";
  let pics = {};
  try { pics = JSON.parse(localStorage.getItem(IKEY)) || {}; } catch (e) {}
  const face = c => `<span class="ds-pic" data-pic="${c.id}">${mark(c)}</span>`;
  function fillPics(root = document) {
    root.querySelectorAll("[data-pic]").forEach(el => {
      const c = BY[el.dataset.pic], found = (pics[c.wiki] || {}).src, src = el.dataset.bad && el.dataset.bad === (found || c.pic) ? "" : found || c.pic;
      if (!src || el.querySelector("img")) return;
      let tries = 0;
      const im = new Image();
      im.alt = c.label; im.loading = "lazy"; im.referrerPolicy = "no-referrer";
      im.onload = () => { if (im.naturalHeight > im.naturalWidth * 1.5) im.style.objectPosition = "50% 0"; el.classList.add("has"); }; 
      im.onerror = () => { // busy or slow connection: try twice more; the drawn badge shows meanwhile
        if (tries++ < 2) return void setTimeout(() => { im.src = src + (src.includes("?") ? "&" : "?") + "retry=" + tries; }, tries * 2500);
        im.remove(); el.dataset.bad = src; fillPics(el.parentElement); // a newer address may have been found since
      };
      im.src = src; el.appendChild(im);
    });
  }
  async function loadPics() {
    const need = CHARACTERS.filter(c => !pics[c.wiki] || Date.now() - pics[c.wiki].at > (pics[c.wiki].src ? 30 : 3) * 864e5).map(c => c.wiki);
    for (let i = 0; i < need.length; i += 45) {
      const chunk = need.slice(i, i + 45);
      try {
        const q = (await (await fetch("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=500&pilicense=any&titles=" + encodeURIComponent(chunk.map(w => w.replace(/_/g, " ")).join("|")))).json()).query;
        if (!q || !q.pages) continue;
        const to = Object.fromEntries((q.redirects || []).map(r => [r.from, r.to])), by = Object.fromEntries(Object.values(q.pages).map(p => [p.title, p.thumbnail ? p.thumbnail.source : ""]));
        chunk.forEach(w => { const n = w.replace(/_/g, " "), src = by[to[n] || n] || ""; if (src || !(pics[w] || {}).src) pics[w] = { src, at: Date.now() }; });
      } catch (e) { /* offline: keep the badges */ }
    }
    try { localStorage.setItem(IKEY, JSON.stringify(pics)); } catch (e) {}
    fillPics();
  }

  /* ---------- index ---------- */
  let team = "all";
  function index() {
    $("dsTeams").innerHTML = [["all", ["Everyone"]], ...Object.entries(TEAMS)].map(([k, v]) => `<button class="chip-toggle${team === k ? " on" : ""}" data-t="${k}" aria-pressed="${team === k}">${v[0]}</button>`).join("");
    const q = $("dsQ").value.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").trim().split(/\s+/);
    const list = CHARACTERS.filter(c => (team === "all" || c.team === team) && q.every(w => c.hay.includes(w)));
    $("dsGrid").innerHTML = list.map((c, i) => `<a class="ds-card rv" href="character.html?id=${c.id}" style="--c:${c.color};--d:${i % 6 * .04}s">
      <span class="ds-tab">${esc(TEAMS[c.team][0])}</span><div class="ds-face">${face(c)}</div><h2 class="display">${esc(c.name)}</h2><p>${esc(c.real === c.name ? c.actor.split(",")[0] : c.real)}</p><small>${c.titles.length} title${c.titles.length === 1 ? "" : "s"}</small></a>`).join("");
    $("dsNone").hidden = !!list.length;
    fillPics($("dsGrid")); XP.reveal($("dsGrid"));
  }

  /* ---------- one file ---------- */
  let order = "story";
  const inOrder = c => [...c.titles].sort((a, b) => order === "story" ? pos(a) - pos(b) : a.release.localeCompare(b.release));
  function type(el, text) { // typewriter; screen readers get the whole text at once
    el.innerHTML = `<span class="sr">${esc(text)}</span><span aria-hidden="true"></span>`;
    const out = el.lastChild;
    if (XP.reduced()) { out.textContent = text; return; }
    let i = 0; const id = setInterval(() => { out.textContent = text.slice(0, i += 2); if (i >= text.length || !el.isConnected) clearInterval(id); }, 24);
  }
  function path(c) {
    const list = inOrder(c), seen = list.filter(t => Watched.has(t.id)).length, next = list.find(t => !Watched.has(t.id) && statusOf(t).key !== "upcoming");
    $("dsSeen").textContent = `${seen} of ${list.length} watched`;
    $("dsBar").style.width = seen / list.length * 100 + "%";
    $("dsPath").innerHTML = list.map((t, i) => `<li class="rv${Watched.has(t.id) ? " done" : ""}${next === t ? " next" : ""}" style="--pc:${phaseOf(t).color};--d:${i % 5 * .05}s">
      <button class="ds-dot" data-w="${t.id}" aria-pressed="${Watched.has(t.id)}" aria-label="Watched: ${esc(t.title)}">${Watched.has(t.id) ? "✓" : i + 1}</button>
      <a href="index.html#${t.id}">${posterHTML(t, "", 90)}<span><b>${esc(t.title)}</b><small>${year(t.release)} · ${t.group === "mcu" ? "set in " + esc(t.setting) : esc(t.universe)}</small>${next === t ? "<em>Next for you</em>" : ""}</span></a></li>`).join("");
    document.querySelectorAll("#dsOrder button").forEach(b => { b.classList.toggle("on", b.dataset.v === order); b.setAttribute("aria-pressed", b.dataset.v === order); });
    refreshPosters($("dsPath")); XP.reveal($("dsPath"));
  }
  function file(c) {
    document.title = `${c.label} — Hero dossiers — Multiverse Watch Guide`;
    document.body.classList.add("ds-open");
    $("dsIndex").hidden = true;
    const el = $("dsFile"), n = CHARACTERS.indexOf(c), prev = CHARACTERS[(n + CHARACTERS.length - 1) % CHARACTERS.length], next = CHARACTERS[(n + 1) % CHARACTERS.length];
    const mins = c.titles.filter(t => t.type === "film").reduce((a, t) => a + (t.runtime || 0), 0);
    const ys = c.titles.map(t => +year(t.release)), span = Math.max(...ys) - Math.min(...ys);
    const crowd = CHARACTERS.filter(o => o !== c).map(o => [o, o.titles.filter(t => c.titles.includes(t)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    el.hidden = false;
    el.style.setProperty("--c", c.color);
    el.innerHTML = `<div class="ds-back"><a class="btn" href="character.html">← All files</a></div>
      <div class="folder"><div class="folder-back"></div>
        <div class="sheet"><div class="sheet-l"><div class="ds-photo">${face(c)}<span class="clip"></span></div><div class="stamp display">${esc(TEAMS[c.team][0])}</div></div>
          <div class="sheet-r"><small>File ${String(n + 1).padStart(3, "0")}</small><h1 class="display">${esc(c.name)}</h1><p class="ds-bio" id="dsBio"></p>
          <dl><div><dt>Name</dt><dd>${esc(c.real)}</dd></div><div><dt>Played by</dt><dd>${esc(c.actor)}</dd></div><div><dt>First comic</dt><dd>${esc(c.comic)}, ${c.y}</dd></div><div><dt>Created by</dt><dd>${esc(c.by)}</dd></div><div><dt>First on this list</dt><dd>${esc(c.first.title)}, ${year(c.first.release)}</dd></div></dl></div></div>
        <div class="folder-front" aria-hidden="true"><span class="display">${esc(c.name)}</span></div></div>
      <div class="ds-nums"><div><b id="n1">0</b><span>film${c.titles.length === 1 ? "" : "s"} and series</span></div><div><b id="n2">0</b><span>hours of films</span></div><div><b id="n3">0</b><span>years on screen</span></div></div>
      <section><div class="section-h" style="--sc:${c.color}"><span class="sw"></span><h2 class="display">Every appearance</h2><small id="dsSeen"></small></div>
        <div class="ds-pathtop"><div class="seg" id="dsOrder"><button data-v="story">Story order</button><button data-v="release">Release order</button></div><div class="bar"><i id="dsBar"></i></div></div>
        <ol class="ds-path" id="dsPath"></ol></section>
      ${crowd.length ? `<section><div class="section-h" style="--sc:${c.color}"><span class="sw"></span><h2 class="display">Most often seen with</h2></div><div class="ds-crowd">${crowd.map(([o, k]) => `<a class="rv" href="character.html?id=${o.id}" style="--c:${o.color}">${face(o)}<b>${esc(o.label)}</b><small>${k} title${k === 1 ? "" : "s"} together</small></a>`).join("")}</div></section>` : ""}
      <nav class="ds-turn" aria-label="Other files"><a class="btn" href="character.html?id=${prev.id}">← ${esc(prev.label)}</a><a class="btn" href="character.html?id=${next.id}">${esc(next.label)} →</a></nav>`;
    setTimeout(() => type($("dsBio"), c.bio), XP.reduced() ? 0 : 900);
    XP.count($("n1"), c.titles.length); XP.count($("n2"), Math.round(mins / 60)); XP.count($("n3"), span + 1);
    path(c); fillPics(el); XP.reveal(el);
    $("dsOrder").onclick = e => { const b = e.target.closest("button"); if (b) { order = b.dataset.v; path(c); } };
    $("dsPath").onclick = e => { const b = e.target.closest("[data-w]"); if (b) { const id = b.dataset.w; Watched.toggle(id); const again = document.querySelector(`#dsPath [data-w="${id}"]`); if (again) again.focus({ preventScroll: true }); } };
    addEventListener("watched-change", () => { path(c); $("dsPath").querySelectorAll(".rv").forEach(x => x.classList.add("in")); });
  }

  const c = BY[new URLSearchParams(location.search).get("id")];
  if (c) file(c);
  else {
    index();
    $("dsQ").oninput = index;
    $("dsTeams").onclick = e => { const b = e.target.closest("button"); if (b) { team = b.dataset.t; index(); } };
  }
  Posters.onLoad(() => refreshPosters());
  fillPics(); Posters.load(); refreshPosters(); loadPics();
})();

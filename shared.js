/* Shared helpers: posters (Wikipedia page thumbnails), formatting, watched state */
(function () {
  const BY_ID = {};
  TITLES.forEach(t => (BY_ID[t.id] = t));
  window.BY_ID = BY_ID;

  // reverse dependency map: who builds on me
  TITLES.forEach(t => (t.leadsTo = []));
  TITLES.forEach(t => (t.deps || []).forEach(([d, note]) => BY_ID[d] && BY_ID[d].leadsTo.push([t.id, note])));

  const TODAY = new Date();
  TODAY.setHours(0, 0, 0, 0);
  window.TODAY = TODAY;

  window.statusOf = function (t) {
    const d = new Date(t.release + "T00:00:00");
    const diff = Math.round((d - TODAY) / 86400000);
    if (diff > 0) return { key: "upcoming", label: "Upcoming", days: diff };
    if (diff > -35 && t.type === "film") return { key: "now", label: diff === 0 ? "Out today" : "In theaters", days: diff };
    return { key: "released", label: "Released", days: diff };
  };

  /* "Releases Dec 18, 2026" / "Expected Dec 17, 2027" instead of countdowns */
  window.releaseText = function (t) {
    const st = statusOf(t);
    if (st.key === "upcoming") return "Expected " + fmtDate(t.release);
    if (st.key === "now") return "Released " + fmtDate(t.release);
    return "Released";
  };

  window.fmtRuntime = function (m, t) {
    if (!m) return "TBA";
    const h = Math.floor(m / 60), r = m % 60;
    const s = (h ? h + "h " : "") + (r ? r + "m" : "");
    return t && t.type === "series" ? "~" + s.trim() : s.trim();
  };
  window.fmtDate = function (iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };
  window.year = iso => iso.slice(0, 4);
  window.typeLabel = t => (t.type === "film" ? "Film" : t.type === "series" ? "Series" : "Special");
  window.phaseOf = t => PHASES[t.phase];
  window.esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- watched progress (localStorage) ---------- */
  const WKEY = "mwg-watched";
  let watched = new Set(JSON.parse(localStorage.getItem(WKEY) || "[]"));
  window.Watched = {
    has: id => watched.has(id),
    toggle(id) { watched.has(id) ? watched.delete(id) : watched.add(id); localStorage.setItem(WKEY, JSON.stringify([...watched])); },
    all: () => watched,
    clear() { watched = new Set(); localStorage.setItem(WKEY, "[]"); }
  };

  /* ---------- posters from Wikipedia page thumbnails ---------- */
  const PKEY = "mwg-posters-v3";
  const cache = JSON.parse(localStorage.getItem(PKEY) || "{}");
  const listeners = [];
  window.Posters = {
    get: id => cache[id] || null,
    onLoad: fn => listeners.push(fn),
    async load() {
      const need = TITLES.filter(t => t.wiki && !(t.id in cache));
      for (let i = 0; i < need.length; i += 45) {
        const chunk = need.slice(i, i + 45);
        const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1" +
          "&prop=pageimages&piprop=thumbnail&pithumbsize=500&pilicense=any&titles=" +
          encodeURIComponent(chunk.map(t => t.wiki.replace(/_/g, " ")).join("|"));
        try {
          const res = await fetch(url);
          const js = await res.json();
          const q = js.query;
          if (!q || !q.pages) continue; // error or rate-limit: retry on next visit instead of caching "no poster"
          const map = {}; // requested title -> final title
          chunk.forEach(t => (map[t.wiki.replace(/_/g, " ")] = t.wiki.replace(/_/g, " ")));
          (q.normalized || []).forEach(n => Object.keys(map).forEach(k => map[k] === n.from && (map[k] = n.to)));
          (q.redirects || []).forEach(r => Object.keys(map).forEach(k => map[k] === r.from && (map[k] = r.to)));
          const pages = {};
          Object.values(q.pages || {}).forEach(p => (pages[p.title] = p.thumbnail ? p.thumbnail.source : ""));
          chunk.forEach(t => { cache[t.id] = pages[map[t.wiki.replace(/_/g, " ")]] || ""; });
        } catch (e) { /* offline: keep generated art */ }
      }
      try { localStorage.setItem(PKEY, JSON.stringify(cache)); } catch (e) {}
      listeners.forEach(fn => fn());
    }
  };

  /* ---------- IMDb / Rotten Tomatoes ratings ---------- */
  window.ratingsHTML = function (t) {
    const out = [];
    if (t.imdb != null) out.push(`<span class="r r-imdb" title="IMDb user rating"><b>IMDb</b> ${t.imdb.toFixed(1)}</span>`);
    if (t.rt != null) out.push(`<span class="r r-rt ${t.rt >= 60 ? "fresh" : "rotten"}" title="Rotten Tomatoes critics score">${t.rt >= 60 ? "🍅" : "🟢"} ${t.rt}%</span>`);
    return out.length ? `<div class="rates">${out.join("")}</div>` : "";
  };
  window.ratingLinks = function (t) {
    const name = t.title.replace(/[*]/g, "").replace(/\s*\(.*\)$/, "");
    const q = encodeURIComponent(name + (t.type === "film" ? " " + year(t.release) : ""));
    return {
      imdb: `https://www.imdb.com/find/?q=${q}`,
      rt: `https://www.rottentomatoes.com/search?search=${encodeURIComponent(name)}`
    };
  };

  /* generated fallback poster art (used until/unless a real thumbnail loads) */
  window.posterHTML = function (t, cls = "") {
    const c = phaseOf(t).color;
    const src = Posters.get(t.id);
    const img = src ? `<img src="${esc(src)}" alt="${esc(t.title)} poster" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : "";
    return `<div class="poster ${cls}" data-poster="${t.id}" style="--pc:${c}">
      <div class="poster-art"><span>${esc(t.title.replace(/\(.*\)/, ""))}</span><small>${year(t.release)}</small></div>${img}</div>`;
  };
  window.refreshPosters = function (root = document) {
    root.querySelectorAll("[data-poster]").forEach(el => {
      const src = Posters.get(el.dataset.poster);
      if (src && !el.querySelector("img")) {
        const im = new Image();
        im.alt = ""; im.loading = "lazy"; im.referrerPolicy = "no-referrer"; im.src = src;
        im.onerror = () => im.remove();
        el.appendChild(im);
      }
    });
  };
  /* light / dark theme toggle */
  const themeBtn = document.getElementById("themeBtn");
  const paintBtn = () => { if (themeBtn) themeBtn.textContent = document.documentElement.dataset.theme === "light" ? "☾" : "☀"; };
  if (themeBtn) themeBtn.onclick = () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("mwg-theme", next);
    paintBtn();
  };
  paintBtn();

  window.wikiURL = t => "https://en.wikipedia.org/wiki/" + encodeURIComponent(t.wiki);
})();

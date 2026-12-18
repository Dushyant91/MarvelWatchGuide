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

  /* ---------- watched progress ----------
     Saved in localStorage AND mirrored to IndexedDB (restores if one is wiped).
     Always re-read before writing, so two open tabs never overwrite each other,
     and every tab re-syncs when it becomes visible again. */
  const WKEY = "mwg-watched";
  const readLS = () => { try { return JSON.parse(localStorage.getItem(WKEY) || "[]").filter(id => BY_ID[id]); } catch (e) { return []; } };
  let watched = new Set(readLS());
  const idb = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open("mwg", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    return {
      get: k => open().then(db => new Promise(res => { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); })).catch(() => undefined),
      set: (k, v) => open().then(db => db.transaction("kv", "readwrite").objectStore("kv").put(v, k)).catch(() => {})
    };
  })();
  const changed = () => window.dispatchEvent(new Event("watched-change"));
  function save() {
    const arr = [...watched];
    try { localStorage.setItem(WKEY, JSON.stringify(arr)); } catch (e) {}
    idb.set(WKEY, arr);
  }
  function resync() {
    const fresh = new Set(readLS());
    if (fresh.size !== watched.size || [...fresh].some(id => !watched.has(id))) { watched = fresh; changed(); }
  }
  // restore from the IndexedDB copy if localStorage lost it (cleared site data, Safari clean-up, etc.)
  idb.get(WKEY).then(arr => {
    if (!Array.isArray(arr)) { if (watched.size) save(); return; }
    const before = watched.size;
    arr.filter(id => BY_ID[id]).forEach(id => watched.add(id));
    if (watched.size !== before) { save(); changed(); } else if (arr.length !== watched.size) save();
  });
  // ask the browser not to evict our storage when space runs low
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  window.addEventListener("storage", e => { if (e.key === WKEY) resync(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) resync(); });
  window.addEventListener("pageshow", resync);

  // compact backup code: one bit per title, base64url
  const toCode = set => {
    const bytes = new Uint8Array(Math.ceil(TITLES.length / 8));
    TITLES.forEach((t, i) => { if (set.has(t.id)) bytes[i >> 3] |= 1 << (i & 7); });
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const fromCode = code => {
    const b = atob(code.replace(/-/g, "+").replace(/_/g, "/")), out = [];
    TITLES.forEach((t, i) => { if ((b.charCodeAt(i >> 3) || 0) & (1 << (i & 7))) out.push(t.id); });
    return out;
  };

  window.Watched = {
    has: id => watched.has(id),
    toggle(id) {
      // start from the freshest saved copy, in case another tab changed it
      let raw = null; try { raw = localStorage.getItem(WKEY); } catch (e) {}
      if (raw !== null) watched = new Set(readLS());
      watched.has(id) ? watched.delete(id) : watched.add(id);
      save(); changed();
    },
    all: () => watched,
    clear() { watched = new Set(); save(); changed(); },
    code: () => toCode(watched),
    /* merge titles from a backup code or link; returns how many were added */
    importCode(text) {
      const m = String(text).trim().match(/(?:progress=)?([A-Za-z0-9_-]+)$/);
      if (!m) return -1;
      let ids; try { ids = fromCode(m[1]); } catch (e) { return -1; }
      const before = watched.size;
      ids.forEach(id => watched.add(id));
      save(); changed();
      return watched.size - before;
    }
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
  /* the button is a gauntlet. Clicking it lights the six stones, the gauntlet snaps its
     fingers, and the old theme crumbles into dust that blows away, revealing the new one. */
  const themeBtn = document.getElementById("themeBtn");
  const STONES = [["#3a7bff", 9.2, 12.4, 1.3], ["#f5c518", 13.1, 11.6, 1.3], ["#e23636", 17, 11.8, 1.3], ["#9b51e0", 20.85, 13, 1.25], ["#ff8a1f", 6.1, 18.6, 1.3], ["#2fbf71", 15.9, 18.6, 2.3]];
  const GAUNTLET = `<svg viewBox="0 0 32 32" aria-hidden="true">
    <defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#e0a81c"/><stop offset="1" stop-color="#9c6b06"/></linearGradient></defs>
    <g class="g-hand" fill="url(#gold)" stroke="#6e4c05" stroke-width=".7" stroke-linejoin="round">
      <rect x="7.5" y="6.6" width="3.4" height="10" rx="1.7"/>
      <rect class="f-mid" x="11.4" y="4.6" width="3.4" height="12" rx="1.7"/>
      <rect x="15.3" y="5.3" width="3.4" height="11.4" rx="1.7"/>
      <rect x="19.2" y="7.8" width="3.3" height="9" rx="1.65"/>
      <g class="f-thumb"><rect x="3.6" y="14.2" width="4.2" height="8.6" rx="2.1" transform="rotate(-32 5.7 18.5)"/></g>
      <path d="M7.4 13.6h15.2v8.6c0 2.2-1.6 3.6-3.8 3.6h-7.6c-2.2 0-3.8-1.4-3.8-3.6z"/>
      <rect x="9" y="25" width="13.4" height="5.4" rx="1.3"/>
      <path d="M9.6 27.7h12.2" fill="none" stroke-width=".6" opacity=".6"/>
    </g>
    ${STONES.map(([c, x, y, r], i) => `<circle class="gem" style="--i:${i};color:${c}" cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#4a3303" stroke-width=".45"/>`).join("")}
    <g class="spark" stroke="#fff3b0" stroke-width=".9" stroke-linecap="round">
      <path d="M10.6 9.2v-3.4M7.6 10.6l-2.6-2.2M13.6 10.6l2.6-2.2M6.8 13.4H3.6"/>
    </g>
  </svg>`;
  const setTheme = next => { document.documentElement.dataset.theme = next; try { localStorage.setItem("mwg-theme", next); } catch (e) {} };

  /* dust: a ragged edge sweeps from the gauntlet's side (right → left). Behind it the new
     theme shows, and specks in the old theme's colours peel off the edge and blow away
     over the new background, so they stay visible in both light → dark and dark → light */
  function snapDust(oldTheme, applyNew, done) {
    const W = innerWidth, H = innerHeight, DUR = 1500, ROWS = 32;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cv = document.createElement("canvas");
    cv.className = "snap-dust"; cv.width = W * dpr; cv.height = H * dpr;
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
    const pal = oldTheme === "dark"
      ? ["#07080c", "#0f1118", "#1b1e2b", "#2b2f40", "#3d4257", "#5a6078", "#e23636"]
      : ["#ffffff", "#f4f5f9", "#e6e9f2", "#d2d6e2", "#b9bfd0", "#9aa1b4", "#e23636"];
    const jit = Array.from({ length: ROWS + 1 }, () => Math.random());
    const J = Math.min(1, W / 900); // smaller ragged edge on narrow screens
    const edge = (p, i) => W + 110 - p * (W + 220) + (jit[i] - 0.5) * 120 * J + Math.sin(i * 1.9 + p * 8) * 28 * J;
    const clampX = x => Math.min(W, Math.max(0, x));
    const frames = [];
    for (let f = 0; f <= 30; f++) {
      const p = f / 30, pts = [`${W}px 0px`];
      for (let i = 0; i <= ROWS; i++) pts.push(`${clampX(edge(p, i)).toFixed(1)}px ${(i * H / ROWS).toFixed(1)}px`);
      pts.push(`${W}px ${H}px`);
      frames.push({ clipPath: `polygon(${pts.join(",")})` });
    }
    const parts = [], start = performance.now(), rate = Math.round(60 * Math.max(0.6, H / 800));
    function tick(now) {
      const p = Math.min(1, (now - start) / DUR);
      if (p < 1) for (let k = 0; k < rate; k++) {
        const y = Math.random() * H, i = Math.min(ROWS, Math.round(y / H * ROWS));
        parts.push({ x: clampX(edge(p, i)) + Math.random() * 40, y, vx: 0.8 + Math.random() * 3.4, vy: -(0.2 + Math.random() * 1.8),
          s: 0.8 + Math.random() * 2.2, life: 45 + Math.random() * 55, age: 0, c: pal[(Math.random() * pal.length) | 0], w: Math.random() * 6 });
      }
      ctx.clearRect(0, 0, W, H);
      for (let k = parts.length - 1; k >= 0; k--) {
        const d = parts[k];
        d.age++; d.vx *= 1.012; d.vy -= 0.025; d.x += d.vx + Math.sin(d.age * 0.18 + d.w) * 0.5; d.y += d.vy;
        if (d.age > d.life || d.x > W + 20) { parts.splice(k, 1); continue; }
        ctx.globalAlpha = 1 - d.age / d.life; ctx.fillStyle = d.c; ctx.fillRect(d.x, d.y, d.s, d.s);
      }
      ctx.globalAlpha = 1;
      if (p < 1 || parts.length) requestAnimationFrame(tick); else { cv.remove(); done(); }
    }
    if (document.startViewTransition) {
      const vt = document.startViewTransition(applyNew);
      vt.ready.then(() => {
        document.documentElement.animate(frames, { duration: DUR, easing: "linear", fill: "both", pseudoElement: "::view-transition-new(root)" });
        requestAnimationFrame(tick);
      }).catch(() => { cv.remove(); done(); });
    } else { applyNew(); requestAnimationFrame(tick); }
  }

  if (themeBtn) {
    themeBtn.innerHTML = GAUNTLET;
    let busy = false;
    themeBtn.onclick = () => {
      if (busy) return; busy = true;
      const cur = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      const next = cur === "light" ? "dark" : "light";
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setTheme(next); busy = false; return; }
      themeBtn.classList.remove("snap"); void themeBtn.offsetWidth; themeBtn.classList.add("snap");
      // stones light up (0–360ms), fingers snap (~420ms), then the old theme turns to dust
      setTimeout(() => snapDust(cur, () => setTheme(next), () => (busy = false)), 440);
      setTimeout(() => themeBtn.classList.remove("snap"), 1400);
    };
  }

  window.wikiURL = t => "https://en.wikipedia.org/wiki/" + encodeURIComponent(t.wiki);
})();

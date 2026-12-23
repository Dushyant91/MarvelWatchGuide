/* Shared helpers: posters (Wikipedia page thumbnails), formatting, watched state */
(function () {
  const BY_ID = {};
  TITLES.forEach(t => (BY_ID[t.id] = t));
  window.BY_ID = BY_ID;

  // reverse dependency map: who builds on me
  TITLES.forEach(t => (t.leadsTo = []));
  TITLES.forEach(t => (t.deps || []).forEach(([d, note, spoiled]) => BY_ID[d] && BY_ID[d].leadsTo.push([t.id, note, spoiled])));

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
  /* offline support (sw.js); only over https or on this computer, where browsers allow it */
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1"))
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  /* "as of" date for ratings and box office, from DATA_AS_OF in data.js */
  if (window.DATA_AS_OF) document.addEventListener("DOMContentLoaded", () =>
    document.querySelectorAll("[data-asof]").forEach(el => (el.textContent = fmtDate(DATA_AS_OF))));
  window.typeLabel = t => (t.type === "film" ? "Film" : t.type === "series" ? "Series" : "Special");
  window.phaseOf = t => PHASES[t.phase];
  /* ---------- search ----------
     forgiving match used by both pages: ignores case, accents and punctuation ("spiderman",
     "avengers endgame"), every word must start a word in the title's details (any order),
     and "phase 3" / "phase three" matches that Phase only */
  const NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
  const HAY = new Map();
  function hayOf(t) {
    let h = HAY.get(t.id);
    if (!h) {
      const ph = PHASES[t.phase];
      const txt = " " + norm([t.title, t.director, (t.intro || []).join(" "), (window.CAST || {})[t.id], t.universe, t.setting, t.release.slice(0, 4),
        t.group === "mcu" ? `phase${t.phase} ${ph.saga} mcu` : "multiverse legacy", typeLabel(t), t.synopsis].join(" "));
      h = { txt, tight: txt.replace(/ /g, "") };
      HAY.set(t.id, h);
    }
    return h;
  }
  /* fan nicknames, swapped for the names the data uses */
  const ALIAS = { spidey: "spider man", spiderman: "spider man", cap: "captain america",
    starlord: "star lord", rdj: "robert downey", tchalla: "t challa", doc: "doctor", dr: "doctor",
    mj: "michelle", shellhead: "iron man", fury: "nick fury", gotg: "guardians galaxy", ff: "fantastic four",
    xmen: "x men", antman: "ant man", wolvie: "wolverine", hulkbuster: "hulk", ock: "octopus" };
  const unalias = s => s.split(" ").map(w => ALIAS[w] || w).join(" ");
  window.normQuery = q => unalias(norm(q)).replace(/\bphase (\d|one|two|three|four|five|six)\b/g, (m, n) => "phase" + (NUMW[n] || n));
  window.matchesQuery = function (t, q) {
    const nq = normQuery(q);
    if (!nq) return true;
    const h = hayOf(t);
    if (nq.split(" ").every(w => h.txt.includes(" " + w))) return true;
    const tight = nq.replace(/ /g, "");
    return tight.length >= 5 && h.tight.includes(tight);
  };
  /* ---------- typos ----------
     closestQuery("avngers") -> "avengers": each word nobody uses is swapped for the nearest one from
     the titles, casts, characters and directors. Returns null when nothing close finds a title. */
  let VOCAB = null;
  function vocab() {
    if (VOCAB) return VOCAB;
    VOCAB = new Map(); // word -> how far down the ranking it starts (title words first)
    const add = (w, p) => { if (w.length >= 3 && !(VOCAB.get(w) <= p)) VOCAB.set(w, p); };
    TITLES.forEach(t => {
      const ws = norm(t.title).split(" ");
      ws.forEach((w, i) => { add(w, 0); if (ws[i + 1] && w.length > 2) add(w + ws[i + 1], 0.1); }); // "ironman", "antman"
      norm([(t.intro || []).join(" "), (window.CAST || {})[t.id], t.director].join(" ")).split(" ").forEach(w => add(w, 0.2));
    });
    Object.keys(ALIAS).forEach(w => add(w, 0.1));
    return VOCAB;
  }
  /* letters added, dropped, changed or swapped with a neighbour; stops counting past max */
  function editDistance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = [], p1 = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        const same = a[i - 1] === b[j - 1];
        cur[j] = Math.min(p1[j] + 1, cur[j - 1] + 1, p1[j - 1] + (same ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], p2[j - 2] + 1);
      }
      p2 = p1; p1 = cur;
    }
    return p1[b.length];
  }
  function nearWords(w) {
    const V = vocab(), out = [];
    if (w.length < 4) return [[w, 0]];
    for (const v of V.keys()) if (v.startsWith(w)) return [[w, 0]]; // already a word, or the start of one
    const max = w.length >= 7 ? 2 : 1;
    V.forEach((p, v) => {
      let d = editDistance(w, v, max);
      // still typing: compare with just the start of a longer word
      if (d > max && w.length >= 5 && v.length > w.length) d = editDistance(w, v.slice(0, w.length), 1) <= 1 ? 1.5 : 9;
      if (d <= max) out.push([v, d + p + (v[0] === w[0] ? 0 : 0.3)]);
    });
    return out.sort((a, b) => a[1] - b[1]).slice(0, 4);
  }
  window.closestQuery = function (q) {
    const ws = norm(q).split(" ").filter(Boolean);
    if (!ws.length || ws.length > 5) return null;
    let combos = [[[], 0]];
    for (const w of ws) {
      const near = nearWords(w);
      combos = combos.flatMap(([l, s]) => near.map(([v, d]) => [[...l, v], s + d])).sort((a, b) => a[1] - b[1]).slice(0, 24);
    }
    const was = ws.join(" ");
    const hit = combos.map(([l]) => l.join(" ")).find(c => c !== was && TITLES.some(t => matchesQuery(t, c)));
    return hit || null;
  };
  /* why a title matched a search, when it was only through its cast ("Wanda" finds The Winter Soldier):
     returns the matching names as written in the cast list, e.g. "Doctor Octopus", or null */
  const BASE = new Map();
  window.matchWhy = function (t, q) {
    const cast = (window.CAST || {})[t.id];
    const nq = normQuery(q);
    if (!cast || !nq) return null;
    let base = BASE.get(t.id);
    if (base == null) {
      const ph = PHASES[t.phase];
      base = " " + norm([t.title, t.director, (t.intro || []).join(" "), t.universe, t.setting, t.release.slice(0, 4),
        t.group === "mcu" ? `phase${t.phase} ${ph.saga} mcu` : "multiverse legacy", typeLabel(t), t.synopsis].join(" "));
      BASE.set(t.id, base);
    }
    const words = nq.split(" ");
    if (words.every(w => base.includes(" " + w))) return null; // the title's own details already explain it
    // cast as normalized words, each remembering which original token it came from ("T'Challa" -> "t", "challa")
    const tokens = cast.split(" "), cw = [];
    tokens.forEach((tok, i) => norm(tok).split(" ").forEach(w => w && cw.push({ w, i })));
    const hit = new Set();
    // first look for the whole query as a run of names ("doctor octopus", "t challa")
    for (let p = 0; p + words.length <= cw.length; p++)
      if (words.every((w, j) => cw[p + j].w.startsWith(w))) for (let j = 0; j < words.length; j++) hit.add(cw[p + j].i);
    // otherwise, each meaningful word on its own
    if (!hit.size) words.filter(w => w.length >= 3).forEach(w => cw.forEach(c => { if (c.w.startsWith(w)) hit.add(c.i); }));
    if (!hit.size) return null;
    // neighbouring hits read as one name ("Doctor Octopus"); separate names are joined with commas
    const idx = [...hit].sort((x, y) => x - y), names = [];
    idx.forEach((i, k) => { if (k && idx[k - 1] === i - 1) names[names.length - 1] += " " + tokens[i]; else names.push(tokens[i]); });
    return [...new Set(names)].slice(0, 3).join(", ");
  };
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

  // compact backup code: one bit per title, base64url, in the frozen BACKUP_ORDER (data.js) so adding
  // or moving titles in TITLES never changes what an old backup link restores
  const ORDER = (window.BACKUP_ORDER || []).concat(TITLES.map(t => t.id).filter(id => !(window.BACKUP_ORDER || []).includes(id)));
  const toCode = set => {
    const bytes = new Uint8Array(Math.ceil(ORDER.length / 8));
    ORDER.forEach((id, i) => { if (set.has(id)) bytes[i >> 3] |= 1 << (i & 7); });
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const fromCode = code => {
    const b = atob(code.replace(/-/g, "+").replace(/_/g, "/")), out = [];
    ORDER.forEach((id, i) => { if (BY_ID[id] && (b.charCodeAt(i >> 3) || 0) & (1 << (i & 7))) out.push(id); });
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
  /* each lookup is dated: a found poster is checked again after 30 days (upcoming titles swap
     teasers for final posters) and "no poster yet" after 3 days. Logo-shaped images (wider than
     tall) are remembered as "wide" so they are shown whole instead of cropped. */
  const PKEY = "mwg-posters-v3", AKEY = "mwg-posters-at", WIDEKEY = "mwg-posters-wide";
  const DAY = 864e5;
  const readJSON = k => { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { return {}; } };
  const cache = readJSON(PKEY), at = readJSON(AKEY), wide = readJSON(WIDEKEY);
  const stale = id => !(id in cache) || !at[id] || Date.now() - at[id] > (cache[id] ? 30 : 3) * DAY;
  const listeners = [];
  window.Posters = {
    get: id => cache[id] || null,
    isWide: id => !!wide[id],
    onLoad: fn => listeners.push(fn),
    async load() {
      const need = TITLES.filter(t => t.wiki && stale(t.id));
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
          Object.values(q.pages || {}).forEach(p => (pages[p.title] = p.thumbnail || null));
          const now = Date.now();
          chunk.forEach(t => {
            const th = pages[map[t.wiki.replace(/_/g, " ")]];
            const fresh = th ? th.source : "";
            // a failed re-check never wipes a poster that was found before
            if (fresh || !cache[t.id]) cache[t.id] = fresh;
            if (th) { if (th.width > th.height * 1.2) wide[t.id] = 1; else delete wide[t.id]; }
            at[t.id] = now;
          });
        } catch (e) { /* offline: keep generated art */ }
      }
      try { localStorage.setItem(PKEY, JSON.stringify(cache)); localStorage.setItem(AKEY, JSON.stringify(at)); localStorage.setItem(WIDEKEY, JSON.stringify(wide)); } catch (e) {}
      listeners.forEach(fn => fn());
    }
  };

  /* ---------- IMDb / Rotten Tomatoes ratings ---------- */
  window.ratingsHTML = function (t) {
    const out = [];
    if (t.imdb != null) out.push(`<span class="r r-imdb" title="IMDb user rating"><b>IMDb</b> ${t.imdb.toFixed(1)}</span>`);
    if (t.rt != null) out.push(`<span class="r r-rt ${t.rt >= 60 ? "fresh" : "rotten"}" title="Rotten Tomatoes critics score">${t.rt >= 60 ? "🍅" : "🟢"} ${t.rt}%</span>`);
    // released but no score yet: a muted pill keeps the card the same shape as its neighbours
    if (!out.length && t.release <= new Date().toISOString().slice(0, 10))
      out.push(`<span class="r r-none" title="No ratings yet">Not rated yet</span>`);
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

  /* Wikipedia thumbnails come at 500px; small spots (list rows, avatars) ask for a smaller
     standard size instead, so phones download a fraction of the bytes. Only scaled thumbnails
     ("/thumb/.../500px-Name.jpg") can be resized; originals are left as they are. */
  const THUMB_SIZES = [120, 250, 330, 500];
  window.thumbAt = function (src, cssW) {
    if (!src || !cssW) return src;
    const want = cssW * Math.min(2, window.devicePixelRatio || 1);
    const size = THUMB_SIZES.find(s => s >= want) || 500;
    return src.replace(/\/thumb\/(.+)\/(\d+)px-([^/?]+)(\?.*)?$/, (m, path, w, file, q) => +w > size ? `/thumb/${path}/${size}px-${file}${q || ""}` : m);
  };

  /* generated fallback poster art (used until/unless a real thumbnail loads).
     w: about how wide the poster is shown, in CSS px */
  window.posterHTML = function (t, cls = "", w = 500) {
    const c = phaseOf(t).color;
    const src = thumbAt(Posters.get(t.id), w);
    const img = src ? `<img src="${esc(src)}" alt="${esc(t.title)} poster" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : "";
    return `<div class="poster ${cls}${Posters.isWide(t.id) ? " wide" : ""}" data-poster="${t.id}" style="--pc:${c}">
      <div class="poster-art"><span>${esc(t.title.replace(/\(.*\)/, ""))}</span><small>${year(t.release)}</small></div>${img}</div>`;
  };
  window.refreshPosters = function (root = document) {
    root.querySelectorAll("[data-poster]").forEach(el => {
      const src = Posters.get(el.dataset.poster);
      el.classList.toggle("wide", Posters.isWide(el.dataset.poster));
      if (src && !el.querySelector("img")) {
        const im = new Image();
        im.alt = ""; im.loading = "lazy"; im.referrerPolicy = "no-referrer"; im.src = thumbAt(src, el.clientWidth || 500);
        im.onerror = () => im.remove();
        el.appendChild(im);
      }
    });
  };
  /* light / dark theme toggle */
  /* the button is a gauntlet. Clicking it lights the six stones, the gauntlet snaps its
     fingers, and the old theme crumbles into dust that blows away, revealing the new one. */
  const themeBtn = document.getElementById("themeBtn");
  /* An original armoured tech gauntlet (the site's own design): red armour plates, gold
     trim and six coloured stones. Fingers and thumb are separate groups so they snap. */
  let gid = 0;
  function gauntletSVG(cls = "") {
    const id = "ig" + (gid++);
    const R = `url(#${id}r) #b3121b`, G = `url(#${id}g) #e8b23a`;
    const finger = (cx, base, len, w, c = "") => `<g class="${c}">
        <rect x="${cx - w / 2}" y="${base - len}" width="${w}" height="${len + 6}" rx="${w / 2}" fill="${R}" stroke="#3a0306" stroke-width="1.3"/>
        <rect x="${cx - w / 2 + 1.6}" y="${base - len * 0.38}" width="${w - 3.2}" height="2.6" rx="1.3" fill="${G}"/>
        <rect x="${cx - w / 2 + 1.6}" y="${base - len * 0.7}" width="${w - 3.2}" height="2.6" rx="1.3" fill="${G}"/>
        <rect x="${cx - w / 2 + 2.4}" y="${base - len + 2}" width="${w * 0.28}" height="${len * 0.5}" rx="1.2" fill="#ff9a9a" opacity=".35"/>
      </g>`;
    const stone = (x, y, r, c, i) => `<g class="gem" style="--i:${i};color:${c}"><circle cx="${x}" cy="${y}" r="${r + 1.8}" fill="${G}" stroke="#3a0306" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#fff" opacity=".7"/></g>`;
    return `<svg class="${cls}" viewBox="0 0 100 120" aria-hidden="true">
      <defs>
        <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f04545"/><stop offset=".55" stop-color="#b3121b"/><stop offset="1" stop-color="#6a0a10"/></linearGradient>
        <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".5" stop-color="#e8b23a"/><stop offset="1" stop-color="#a7700c"/></linearGradient>
      </defs>
      <g class="hand">
        <rect x="27" y="97" width="48" height="20" rx="4" fill="${R}" stroke="#3a0306" stroke-width="1.3"/>
        <rect x="27" y="100" width="48" height="4.5" fill="${G}"/>
        ${finger(33, 56, 33, 12)}
        ${finger(59, 55, 35, 12)}
        ${finger(71, 59, 27, 10.5)}
        <path d="M23 52h56v29c0 14-10 19-20 19H43c-10 0-20-5-20-19z" fill="${R}" stroke="#3a0306" stroke-width="1.3"/>
        <path d="M30 58h42v21c0 9-6 13-13 13H43c-7 0-13-4-13-13z" fill="none" stroke="${G}" stroke-width="2.4"/>
        ${finger(46, 54, 40, 12.5, "f-mid")}
        <g class="f-thumb"><g transform="rotate(50 27 76)">
          <rect x="20" y="52" width="14" height="30" rx="7" fill="${R}" stroke="#3a0306" stroke-width="1.3"/>
          <rect x="21.8" y="62" width="10.4" height="2.6" rx="1.3" fill="${G}"/>
          ${stone(27, 72, 3.3, "#ff8a1f", 4)}
        </g></g>
        ${stone(33, 51, 3.3, "#3a7bff", 0)}
        ${stone(46, 49, 3.4, "#f5c518", 1)}
        ${stone(59, 50, 3.3, "#e23636", 2)}
        ${stone(71, 53, 3, "#9b51e0", 3)}
        ${stone(51, 75, 6.2, "#2fbf71", 5)}
      </g>
      <g class="spark" stroke="#fff3b0" stroke-width="2.4" stroke-linecap="round">
        <path d="M40 38v-10M33 42l-8-6M47 42l8-6M31 49h-9M49 49h9"/>
      </g>
      <circle class="shock" cx="40" cy="46" r="10" fill="none" stroke="#ffd86b" stroke-width="2"/>
    </svg>`;
  }
  window.gauntletSVG = gauntletSVG; // also drawn on the Infinity Stones page
  const setTheme = next => {
    document.documentElement.dataset.theme = next;
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.content = next === "light" ? "#f4f5f9" : "#07080c"; // the phone's browser bar follows the theme
    try { localStorage.setItem("mwg-theme", next); } catch (e) {}
  };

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
    // the sweep is a real CSS animation (generated keyframes), so every browser keeps the
    // view transition alive for its full length; script-driven animations got cut short on phones
    const kf = [];
    for (let f = 0; f <= 30; f++) {
      const p = f / 30, pts = [`${W}px 0px`];
      for (let i = 0; i <= ROWS; i++) pts.push(`${clampX(edge(p, i)).toFixed(1)}px ${(i * H / ROWS).toFixed(1)}px`);
      pts.push(`${W}px ${H}px`);
      kf.push(`${(p * 100).toFixed(2)}% { clip-path: polygon(${pts.join(",")}); }`);
    }
    const css = document.createElement("style");
    css.textContent = `@keyframes snap-sweep { ${kf.join(" ")} }
      ::view-transition-new(root) { animation: snap-sweep ${DUR}ms linear both !important; }
      ::view-transition-group(root) { animation-duration: ${DUR}ms !important; }`;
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
      if (cv.isConnected && (p < 1 || parts.length)) requestAnimationFrame(tick); else { cv.remove(); done(); }
    }
    if (document.startViewTransition) {
      // Safari/WebKit (and so every iPhone browser) can cut the transition short when the
      // page's color-scheme flips mid-transition, so hold it at the old value until the sweep ends
      const root = document.documentElement;
      root.style.colorScheme = getComputedStyle(root).colorScheme;
      document.head.appendChild(css);
      const vt = document.startViewTransition(applyNew);
      const doneAll = done; let left = 2;
      const fin = () => { if (--left === 0) doneAll(); }; // finish when BOTH the dust and the sweep are over
      done = fin;
      vt.finished.finally(() => { root.style.removeProperty("color-scheme"); css.remove(); }).then(fin, fin);
      vt.ready.then(() => requestAnimationFrame(tick)).catch(() => { cv.remove(); fin(); });
    } else { applyNew(); requestAnimationFrame(tick); }
  }

  if (themeBtn) {
    themeBtn.innerHTML = gauntletSVG("ig-icon");
    let busy = false;
    themeBtn.onclick = () => {
      const cur = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      const next = cur === "light" ? "dark" : "light";
      // a tap during an animation (or with reduced motion) still switches, just without the show
      if (busy || matchMedia("(prefers-reduced-motion: reduce)").matches) { setTheme(next); return; }
      busy = true;
      setTimeout(() => (busy = false), 2600); // never stay locked if the browser pauses animations
      // clear anything left from the previous snap: two layers with the same transition name
      // make the browser cancel the animation (that was the "every other time" skip)
      document.querySelectorAll(".snap-stage, .snap-dust").forEach(e => e.remove());
      themeBtn.classList.remove("snap"); void themeBtn.offsetWidth; themeBtn.classList.add("snap");
      // a big gauntlet appears and snaps on screen: cores light, thumb and middle finger press, SNAP
      const stage = document.createElement("div");
      stage.className = "snap-stage";
      stage.innerHTML = `<div class="snap-glow"></div>${gauntletSVG("ig-big")}`;
      document.body.appendChild(stage);
      // the snap lands at ~64% of the 1.45s stage animation; the old theme turns to dust right then
      let gone = false;
      const clear = () => { if (!gone) { gone = true; stage.remove(); } };
      setTimeout(() => {
        if (document.documentElement.dataset.theme !== cur) return clear(); // already switched by a quick second tap
        try { snapDust(cur, () => setTheme(next), clear); } catch (e) { setTheme(next); clear(); }
      }, 900);
      setTimeout(clear, 6000); // safety net; normally removed once the sweep and dust are done
      setTimeout(() => themeBtn.classList.remove("snap"), 1500);
    };
  }

  window.wikiURL = t => "https://en.wikipedia.org/wiki/" + encodeURIComponent(t.wiki);
})();

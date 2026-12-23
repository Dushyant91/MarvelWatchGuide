(function () {
  const state = { order: "story", view: "grid", film: true, series: true, related: false, essential: false, q: "" };
  const saved = JSON.parse(localStorage.getItem("mwg-ui") || "{}");
  Object.assign(state, saved, { q: "" });

  const ERAS = [
    [2, "The Past", "1942 – 1995"],
    [6, "The Heroes Arrive", "2008 – 2011"],
    [14, "Assembled", "2012 – 2015"],
    [23, "Civil War to Endgame", "2016 – 2023"],
    [37, "After the Blip", "2023 – 2025"],
    [54, "The Multiverse Breaks Open", "2025 – 2027"],
    [999, "Doomsday & Beyond", "2027 →"]
  ];
  const ERA_COLORS = ["#e23636", "#f28c28", "#f5c518", "#2fbf71", "#2d9cdb", "#9b51e0", "#ff4fa3"];

  const mcu = TITLES.filter(t => t.group === "mcu");
  const storySeq = [...mcu].sort((a, b) => a.chrono - b.chrono);
  const releaseSeq = [...mcu].sort((a, b) => a.release.localeCompare(b.release));
  const related = TITLES.filter(t => t.group === "related").sort((a, b) => a.release.localeCompare(b.release));

  /* full story sequence with related titles slotted just before the title they prepare for */
  function fullStory() {
    const out = [];
    storySeq.forEach(t => {
      related.filter(r => r.before === t.id).forEach(r => out.push(r));
      out.push(t);
    });
    return out;
  }

  function passes(t) {
    // a search also looks through the multiverse films, so "Logan" finds Logan with that filter off
    if (t.group === "related" && !state.related && !state.q) return false;
    if (t.type === "film" && !state.film && t.group === "mcu") return false;
    if (t.type !== "film" && !state.series) return false;
    if (state.essential && !t.essential) return false;
    if (state.q && !matchesQuery(t, state.q)) return false;
    return true;
  }

  /* numbered sequence used for the modal's prev/next and the card numbers */
  let seq = [];

  function sections() {
    if (state.order === "story") {
      const list = (state.related || state.q ? fullStory() : storySeq).filter(passes);
      seq = list;
      const groups = ERAS.map((e, i) => ({ title: e[1], sub: "In-universe " + e[2], color: ERA_COLORS[i], items: [] }));
      list.forEach(t => {
        const anchor = t.group === "related" ? BY_ID[t.before] : t;
        const gi = ERAS.findIndex(e => anchor.chrono <= e[0]);
        groups[gi].items.push(t);
      });
      return groups;
    }
    const list = releaseSeq.filter(passes);
    const groups = [1, 2, 3, 4, 5, 6].map(p => ({ title: PHASES[p].name, sub: PHASES[p].saga, color: PHASES[p].color, items: list.filter(t => t.phase === p) }));
    const rel = related.filter(passes);
    if (rel.length) groups.unshift({ title: "Multiverse & Legacy Films", sub: "Outside the MCU, but they connect", color: PHASES[0].color, items: rel });
    seq = groups.flatMap(g => g.items);
    return groups;
  }

  function card(t, n) {
    const st = statusOf(t);
    const ph = phaseOf(t);
    const w = Watched.has(t.id);
    const tags = [];
    if (t.group === "related") tags.push(`<span class="tag rel">${esc(t.universe)}</span>`);
    else tags.push(`<span class="tag phase">${ph.name.replace("Phase ", "P·")}</span>`);
    if (t.type !== "film") tags.push(`<span class="tag">${typeLabel(t)}</span>`);
    if (st.key === "upcoming") tags.push(`<span class="tag up">${releaseText(t)}</span>`);
    if (st.key === "now") tags.push(`<span class="tag now">${releaseText(t)}</span>`);
    if (t.essential) tags.push(`<span class="tag ess">★ Key</span>`);
    const prep = t.before ? `<div class="prep">Watch before <b>${esc(BY_ID[t.before].title)}</b></div>` : "";
    const why = state.q ? matchWhy(t, state.q) : null;
    const whyHTML = why ? `<div class="why">In the cast: <b>${esc(why)}</b></div>` : "";
    const wl = (w ? "Watched: " : "Mark as watched: ") + t.title;
    return `<article class="card ${w ? "watched" : ""}" style="--pc:${ph.color};animation-delay:${Math.min(n, 20) * 25}ms" data-id="${t.id}">
      <span class="num" aria-hidden="true">${n}</span>
      <button class="w-btn" data-w="${t.id}" title="${w ? "Mark as not watched" : "Mark as watched"}" aria-label="${esc(wl)}" aria-pressed="${w}">${w ? "✓" : "＋"}</button>
      ${posterHTML(t, "", state.view === "list" ? 74 : 200)}
      <div class="card-body">
        <h3 class="card-title"><a class="card-link" href="#${t.id}">${esc(t.title)}</a></h3>
        <div class="meta"><span>${year(t.release)}</span><span>${fmtRuntime(t.runtime, t)}</span>${t.eps ? `<span>${t.eps} eps</span>` : ""}${t.setting && t.setting !== "Unknown" ? `<span class="setin" title="When the story takes place">${/^(\d|Dec )/.test(t.setting) ? "Set in " : ""}${esc(t.setting)}</span>` : ""}</div>
        ${ratingsHTML(t)}
        <div class="tags">${tags.join("")}</div>${prep}${whyHTML}
      </div>
    </article>`;
  }

  function render() {
    localStorage.setItem("mwg-ui", JSON.stringify({ ...state, q: "" }));
    const groups = sections().filter(g => g.items.length);
    let n = 0;
    const html = groups.map((g, i) => `
      <div class="section-h" id="sec-${i}" style="--sc:${g.color}"><span class="sw"></span><h2 class="display">${esc(g.title)}</h2><small>${esc(g.sub)} · ${g.items.length} title${g.items.length === 1 ? "" : "s"}</small></div>
      <div class="grid ${state.view === "list" ? "list" : ""}">${g.items.map(t => card(t, ++n)).join("")}</div>`).join("");
    document.getElementById("main").innerHTML = html || `<div class="empty">${state.q ? `Nothing matches “${esc(state.q)}”${state.essential || !state.film || !state.series ? " with these filters on — try turning them off." : ". Try a title, hero, actor, director or year."}` : "Nothing matches — try clearing filters."}</div>`;
    syncControls();
    renderProgress();
    renderContinue();
    buildJumpMenu(groups);
  }

  /* "Continue": the first released title in the current order that isn't marked watched */
  const continueBtn = document.getElementById("continueBtn");
  function nextToWatch() { return seq.find(t => !Watched.has(t.id) && statusOf(t).key !== "upcoming"); }
  function renderContinue() {
    const t = nextToWatch();
    continueBtn.hidden = !t;
    if (!t) return;
    const started = seq.some(x => Watched.has(x.id));
    continueBtn.innerHTML = `<span class="cb-k">${started ? "▶ Continue" : "▶ Start here"}</span><span class="cb-t">${esc(t.title)}</span>`;
    continueBtn.dataset.id = t.id;
  }
  continueBtn.onclick = () => {
    const id = continueBtn.dataset.id, card = document.querySelector(`.card[data-id="${id}"]`);
    // put its card on screen behind the details, so closing them leaves you at your place in the list
    if (card) card.scrollIntoView({ block: "center" });
    openModal(id);
  };

  /* jump menu: a floating button, once you are in the list, that lists every section */
  const jumpBtn = document.getElementById("jumpBtn"), jumpMenu = document.getElementById("jumpMenu");
  const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  function buildJumpMenu(groups) {
    const items = groups.map((g, i) => `<button role="menuitem" data-jump="sec-${i}"><span class="sw" style="background:${g.color}"></span>${esc(g.title)}<small>${g.items.length}</small></button>`);
    if (HORIZON.length) items.push(`<button role="menuitem" data-jump="horizonH"><span class="sw" style="background:#8a8f98"></span>On the horizon</button>`);
    jumpMenu.innerHTML = `<button role="menuitem" data-jump="top">↑ Back to top</button>${items.join("")}`;
  }
  function setJumpMenu(open) {
    jumpMenu.hidden = !open;
    jumpBtn.setAttribute("aria-expanded", open);
    jumpBtn.classList.toggle("on", open);
    if (open) jumpMenu.querySelector("button").focus({ preventScroll: true });
  }
  jumpBtn.onclick = e => { e.stopPropagation(); setJumpMenu(jumpMenu.hidden); };
  jumpMenu.addEventListener("click", e => {
    const b = e.target.closest("[data-jump]");
    if (!b) return;
    e.stopPropagation();
    setJumpMenu(false);
    if (b.dataset.jump === "top") window.scrollTo({ top: 0, behavior: smooth() });
    else document.getElementById(b.dataset.jump).scrollIntoView({ behavior: smooth(), block: "start" });
  });
  document.addEventListener("click", e => { if (!jumpMenu.hidden && !jumpMenu.contains(e.target) && !jumpBtn.contains(e.target)) setJumpMenu(false); }, true);
  // the button shows once the list has scrolled into view
  let jumpTick = false;
  const updateJump = () => {
    jumpTick = false;
    const show = document.getElementById("main").getBoundingClientRect().top < innerHeight * 0.4;
    if (jumpBtn.hidden === show) { jumpBtn.hidden = !show; if (!show) setJumpMenu(false); }
  };
  addEventListener("scroll", () => { if (!jumpTick) { jumpTick = true; requestAnimationFrame(updateJump); } }, { passive: true });

  function syncControls() {
    document.querySelectorAll("#orderSeg button").forEach(b => b.classList.toggle("on", b.dataset.v === state.order));
    document.querySelectorAll("#viewSeg button").forEach(b => b.classList.toggle("on", b.dataset.v === state.view));
    document.querySelectorAll("[data-f]").forEach(b => b.classList.toggle("on", !!state[b.dataset.f]));
    // how many settings differ from the defaults, shown on the phone's Filters button
    const changed = [state.order !== "story", !state.film, !state.series, state.related, state.essential, state.view !== "grid"].filter(Boolean).length;
    document.getElementById("filterCount").textContent = changed || "";
  }

  function renderStats() {
    const films = mcu.filter(t => t.type === "film");
    const shows = mcu.filter(t => t.type !== "film");
    const mins = mcu.reduce((s, t) => s + (t.runtime || 0), 0);
    const filmMins = films.reduce((s, t) => s + (t.runtime || 0), 0);
    const released = films.filter(t => statusOf(t).key !== "upcoming").length;
    const stats = [
      [films.length, "MCU films"],
      [shows.length, "Series & specials"],
      [Math.round(filmMins / 60) + "h", "To watch every film"],
      [Math.round(mins / 60) + "h", "Films and series"],
      [related.length, "Multiverse titles"],
      [`2008–${year(films[films.length - 1].release)}`, "Release span"]
    ];
    document.getElementById("stats").innerHTML = stats.map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");
    void released;

    const upcoming = TITLES.filter(t => statusOf(t).key !== "released").sort((a, b) => a.release.localeCompare(b.release)).slice(0, 3);
    document.getElementById("nextUp").innerHTML = upcoming.map(t => {
      const st = statusOf(t);
      const k = st.key === "upcoming" ? "Expected release" : "Now in theaters";
      return `<div class="next-card" data-id="${t.id}">${posterHTML(t, "", 56)}<div><div class="k">${k}</div><div class="t"><a class="card-link" href="#${t.id}">${esc(t.title)}</a></div><div class="d">${fmtDate(t.release)} · ${esc(t.director)}</div></div></div>`;
    }).join("");
    const STAGES = ["Early stage", "In development", "In production"];
    document.getElementById("horizon").innerHTML = HORIZON.map(h => {
      const f = BY_ID[h.follows];
      return `<article class="hz">
        <div class="hz-top"><span class="hz-type">${esc(h.type)}</span><span class="hz-tba">Date TBA</span></div>
        <h3 class="display">${esc(h.title)}</h3>
        <p>${esc(h.blurb)}</p>
        <div class="hz-stage" title="${STAGES[h.stage]}"><i class="${h.stage >= 0 ? "on" : ""}"></i><i class="${h.stage >= 1 ? "on" : ""}"></i><i class="${h.stage >= 2 ? "on" : ""}"></i><span>${esc(h.status)}</span></div>
        ${f ? `<button class="hz-follow" data-open="${f.id}">Follows <b>${esc(f.title)}</b> →</button>` : ""}
      </article>`;
    }).join("");
  }

  function renderProgress() {
    const pool = state.related ? TITLES : mcu;
    const done = pool.filter(t => Watched.has(t.id));
    const mins = done.reduce((s, t) => s + (t.runtime || 0), 0);
    document.getElementById("progText").textContent = `${done.length} / ${pool.length} watched · ${Math.round(mins / 60)}h logged`;
    document.getElementById("progBar").style.width = (100 * done.length / pool.length) + "%";
  }

  /* ---------- modal ---------- */
  const bg = document.getElementById("modalBg"), modal = document.getElementById("modal");
  // a real dialog for screen readers: named by its title, and the page behind it is made inert while it is open
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "mTitle");
  modal.tabIndex = -1;
  let opener = null; // what had focus before the dialog opened, so closing can put it back
  const behind = () => [...document.body.children].filter(el => el !== bg && el.tagName !== "SCRIPT");
  function connRow([id, note]) {
    const o = BY_ID[id]; if (!o) return "";
    return `<button data-open="${o.id}"><span class="dot" style="background:${phaseOf(o).color}"></span><b>${esc(o.title)}</b> <span style="color:var(--dim)">${year(o.release)}</span><i>${esc(note)}</i></button>`;
  }
  /* where-to-watch: one or two buttons that open the streaming service itself.
     India (by time zone or language) gets JioHotstar; everyone else Disney+ / Netflix. */
  const CC = ((navigator.language || "en-US").split("-")[1] || "US").toLowerCase();
  const TZ = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  const INDIA = /Calcutta|Kolkata/.test(TZ) || CC === "in";
  const SONY = new Set(["spider-man-2002", "spider-man-2", "spider-man-3", "amazing-spider-man", "venom", "venom-carnage",
    "venom-last-dance", "into-spider-verse", "across-spider-verse", "beyond-spider-verse", "brand-new-day"]);
  const RENT_ONLY = new Set(["blade-1998"]);
  const PLATFORMS = {
    hotstar: { name: "JioHotstar", url: q => `https://www.hotstar.com/in/explore?search_query=${q}` },
    disney:  { name: "Disney+",    url: q => `https://www.disneyplus.com/search?q=${q}` },
    netflix: { name: "Netflix",    url: q => `https://www.netflix.com/search?q=${q}` },
    prime:   { name: "Prime Video", url: q => `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${q}` }
  };
  function platformsFor(t) {
    if (RENT_ONLY.has(t.id)) return [["prime", "Rent / buy"]];
    if (SONY.has(t.id)) return [["netflix", "Stream"], ["prime", "Rent / buy"]];
    // Marvel Studios, Fox (X-Men, Deadpool, Logan...) and the Netflix Daredevil all live on Disney+ now
    return [[INDIA ? "hotstar" : "disney", "Stream"]];
  }
  function watchLinks(t, st) {
    const name = t.title.replace(/[*]/g, "").replace(/\s*\(.*\)$/, "");
    const q = encodeURIComponent(name + (t.type === "film" ? " " + year(t.release) : ""));
    const L = (href, label, cls = "") => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener">${label}</a>`;
    const trailer = L(`https://www.youtube.com/results?search_query=${q}+official+trailer`, "▶ Trailer");
    if (st.key === "upcoming")
      return `<h4>Watch</h4><div class="watch">${trailer}</div><p class="watch-note">${esc("Not out yet — expected " + fmtDate(t.release) + (t.type === "film" ? " in theaters." : "."))}</p>`;
    if (st.key === "now")
      return `<h4>Watch</h4><div class="watch">${L(`https://www.google.com/search?q=${q}+showtimes+near+me`, "🎟 Find showtimes", "primary")}${trailer}</div><p class="watch-note">Now playing in theaters. Streaming comes later.</p>`;
    const plats = platformsFor(t).map(([k, kind]) => {
      const p = PLATFORMS[k];
      return `<a class="plat plat-${k}" href="${p.url(encodeURIComponent(name))}" target="_blank" rel="noopener"><b>${p.name}</b><small>${kind}</small></a>`;
    }).join("");
    const more = `<a href="https://www.justwatch.com/${INDIA ? "in" : CC}/search?q=${encodeURIComponent(name)}" target="_blank" rel="noopener">other options in your country</a>`;
    return `<h4>Where to watch</h4><div class="watch">${plats}${trailer}</div>
      <p class="watch-note">Opens the title on the service. Catalogs differ by country — see ${more}.</p>`;
  }
  /* every title this one builds on, directly or indirectly */
  function ancestors(id, acc = new Set()) {
    const t = BY_ID[id]; if (!t) return acc;
    t.deps.forEach(([d]) => { if (!acc.has(d) && BY_ID[d]) { acc.add(d); ancestors(d, acc); } });
    return acc;
  }
  const FOX = new Set(["x-men-2000", "x2", "x-men-last-stand", "x-men-first-class", "days-of-future-past", "deadpool", "deadpool-2", "logan", "elektra", "fantastic-four-2005"]);
  const SONY_MCU = new Set(["homecoming", "far-from-home", "no-way-home", "brand-new-day"]);
  function studioOf(t) {
    if (SONY_MCU.has(t.id)) return "Marvel Studios · Sony";
    if (t.id === "daredevil-netflix") return "Marvel TV · Netflix";
    if (t.id === "blade-1998") return "New Line Cinema";
    if (FOX.has(t.id)) return "20th Century Fox";
    if (/spider-verse/.test(t.id)) return "Sony Pictures Animation";
    if (SONY.has(t.id)) return "Sony Pictures";
    return "Marvel Studios";
  }
  function ratingsBlock(t) {
    const L = ratingLinks(t);
    const box = (href, cls, label, val, sub) =>
      `<a class="rbox ${cls}" href="${href}" target="_blank" rel="noopener"><span>${label}</span><b>${val}</b><small>${sub}</small></a>`;
    const imdb = t.imdb != null ? box(L.imdb, "imdb", "IMDb", t.imdb.toFixed(1) + "<i>/10</i>", "Audience rating ↗")
                                : box(L.imdb, "imdb none", "IMDb", "—", statusOf(t).key === "released" ? "Check IMDb ↗" : "Not rated yet ↗");
    const rt = t.rt != null ? box(L.rt, "rt " + (t.rt >= 60 ? "fresh" : "rotten"), "Rotten Tomatoes", (t.rt >= 60 ? "🍅 " : "🟢 ") + t.rt + "%", (t.rt >= 60 ? "Fresh" : "Rotten") + " · critics ↗")
                            : box(L.rt, "rt none", "Rotten Tomatoes", "—", statusOf(t).key === "released" ? "Check RT ↗" : "Not reviewed yet ↗");
    return `<div class="rboxes">${imdb}${rt}</div>`;
  }
  let shownId = null;
  function openModal(id, push = true) {
    const t = BY_ID[id]; if (!t) return;
    const ph = phaseOf(t), st = statusOf(t);
    const idx = seq.findIndex(x => x.id === id);
    const prev = seq[idx - 1], next = seq[idx + 1];
    const firstCount = [...ancestors(t.id)].filter(d => BY_ID[d].chrono < t.chrono).length;
    const facts = [
      [st.key === "upcoming" ? "Expected release" : "Release date", fmtDate(t.release)],
      ["Runtime", fmtRuntime(t.runtime, t)],
      ["Director", t.director],
      ["Phase / Saga", t.group === "related" ? t.universe : ph.name + " · " + ph.saga],
      ["Story set in", t.setting],
      t.type === "film" ? ["Worldwide box office", t.box || (st.key === "released" ? "—" : "TBA")] : ["Episodes", t.eps || "—"],
      ["Post-credit scenes", t.credits != null ? t.credits : "TBA"],
      ["Studio", studioOf(t)],
      ["Watch first", firstCount ? `${firstCount} title${firstCount > 1 ? "s" : ""}` : "Nothing — start here"],
      ["Watch-order #", idx >= 0 ? `${idx + 1} of ${seq.length}` : "—"]
    ];
    const w = Watched.has(t.id);
    const wasOpen = bg.classList.contains("open");
    modal.style.setProperty("--pc", ph.color);
    modal.innerHTML = `
      <button class="m-close" data-close aria-label="Close">✕</button>
      <div class="m-body">
        <div class="m-head">
          ${posterHTML(t, "m-thumb", 140)}
          <div class="m-headtext">
            <div class="m-kicker" style="color:${ph.color}">${typeLabel(t)} · ${t.group === "related" ? "Related / multiverse" : ph.name}${t.essential ? " · ★ Key title" : ""}</div>
            <h2 class="display" id="mTitle">${esc(t.title)}</h2>
            <div class="m-sub">${year(t.release)} · ${esc(fmtRuntime(t.runtime, t))} · ${esc(t.director)}</div>
          </div>
        </div>
        ${ratingsBlock(t)}
        <p class="syn">${esc(t.synopsis)}</p>
        ${watchLinks(t, st)}
        <div class="facts">${facts.map(([k, v]) => `<div class="fact"><span>${k}</span><b>${esc(v)}</b></div>`).join("")}</div>
        ${t.stones && t.stones.length ? `<h4>Infinity Stones</h4><div class="pills">${t.stones.map(s => `<span class="pill">💎 ${esc(s)}</span>`).join("")}</div>` : ""}
        ${t.intro && t.intro.length ? `<h4>Introduces / features</h4><div class="pills">${t.intro.map(s => `<span class="pill">${esc(s)}</span>`).join("")}</div>` : ""}
        ${t.before ? `<h4>Watch this before</h4><div class="conn">${connRow([t.before, "It sets this up"])}</div>` : ""}
        ${t.deps.length ? `<h4>Builds on (watch these first)</h4><div class="conn">${t.deps.map(connRow).join("")}</div>` : ""}
        ${t.leadsTo.length ? `<h4>Leads into</h4><div class="conn">${t.leadsTo.map(connRow).join("")}</div>` : ""}
        <div class="m-actions">
          <a class="btn" href="${wikiURL(t)}" target="_blank" rel="noopener">Wikipedia ↗</a>
          <a class="btn" href="connections.html#${t.id}">See on map</a>
        </div>
        <div class="m-bar">
          ${prev ? `<button class="btn m-nav" data-open="${prev.id}" aria-label="Previous: ${esc(prev.title)}">←<span class="m-nt"> ${esc(prev.title)}</span></button>` : ""}
          <button class="btn m-watch ${w ? "ok" : "primary"}" data-w="${t.id}" aria-pressed="${w}">${w ? "✓ Watched" : "Mark as watched"}</button>
          ${next ? `<button class="btn m-nav" data-open="${next.id}" aria-label="Next: ${esc(next.title)}"><span class="m-nt">${esc(next.title)} </span>→</button>` : ""}
        </div>
      </div>`;
    bg.classList.add("open");
    if (!wasOpen) {
      opener = document.activeElement;
      behind().forEach(el => (el.inert = true));
      modal.focus({ preventScroll: true });
    } else if (!modal.contains(document.activeElement)) modal.focus({ preventScroll: true }); // the button clicked was replaced
    if (!wasOpen || shownId !== id) bg.scrollTop = 0;
    shownId = id;
    document.body.style.overflow = "hidden";
    // the first open adds a history entry, so the phone's Back button closes the sheet instead of leaving the site;
    // moving to another title inside the sheet just replaces it
    if (!wasOpen && push) history.pushState({ modal: 1 }, "", "#" + id);
    else history.replaceState(history.state, "", "#" + id);
  }
  /* the card's poster grows into the one in the details sheet, where the browser can do that */
  function openFrom(card) {
    const id = card.dataset.id, from = card.querySelector(".poster");
    if (!document.startViewTransition || !from || matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector(".snap-stage, .snap-dust")) return openModal(id);
    from.style.viewTransitionName = "title-poster";
    let to = null;
    const vt = document.startViewTransition(() => {
      from.style.viewTransitionName = "";
      openModal(id);
      to = modal.querySelector(".m-thumb");
      if (to) to.style.viewTransitionName = "title-poster";
    });
    const clear = () => { from.style.viewTransitionName = ""; if (to) to.style.viewTransitionName = ""; };
    vt.finished.then(clear, clear);
    vt.ready.catch(() => {}); // skipped (for example, the tab was hidden): the sheet still opens
  }
  function hideModal() {
    const wasOpen = bg.classList.contains("open");
    bg.classList.remove("open"); document.body.style.overflow = "";
    modal.style.transform = ""; modal.style.transition = ""; // left over from a swipe-to-close
    behind().forEach(el => (el.inert = false));
    if (wasOpen && opener && document.contains(opener)) opener.focus({ preventScroll: true });
    opener = null;
  }
  function closeModal() {
    if (!bg.classList.contains("open")) return;
    if (history.state && history.state.modal) history.back(); // popstate hides it
    else { hideModal(); history.replaceState(null, "", location.pathname); }
  }
  window.addEventListener("popstate", () => {
    const id = location.hash.slice(1);
    if (BY_ID[id]) openModal(id, false); else hideModal();
  });

  /* phones: drag the sheet down to close it (when it is scrolled to the top),
     swipe left or right for the next or previous title */
  (function sheetGestures() {
    const PHONE = matchMedia("(max-width: 760px)");
    let sx = 0, sy = 0, t0 = 0, mode = "none";
    const settle = () => { modal.style.transition = "transform .25s ease"; modal.style.transform = ""; };
    bg.addEventListener("touchstart", e => {
      mode = PHONE.matches && e.touches.length === 1 && !e.target.closest("input, textarea, select") ? "" : "none";
      if (mode === "none") return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; t0 = Date.now();
    }, { passive: true });
    bg.addEventListener("touchmove", e => {
      if (mode === "none") return;
      const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (!mode) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.5) mode = "x";
        else if (dy > 0 && bg.scrollTop <= 0) mode = "down"; // only from the top, otherwise it is a normal scroll
        else { mode = "none"; return; }
      }
      modal.style.transition = "none";
      modal.style.transform = mode === "down" ? `translateY(${Math.max(0, dy)}px)` : `translateX(${dx * 0.35}px)`;
    }, { passive: true });
    const end = e => {
      if (mode === "none" || !mode) { mode = "none"; return; }
      const p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy, quick = Date.now() - t0 < 300;
      if (mode === "down" && (dy > 140 || (quick && dy > 60))) {
        modal.style.transition = "transform .2s ease"; modal.style.transform = "translateY(100%)";
        setTimeout(closeModal, 180); // hideModal clears the transform
      } else if (mode === "x" && (Math.abs(dx) > 80 || (quick && Math.abs(dx) > 40))) {
        const nav = modal.querySelector(dx < 0 ? '.m-nav[aria-label^="Next"]' : '.m-nav[aria-label^="Previous"]');
        if (nav) {
          modal.style.transition = ""; modal.style.transform = "";
          openModal(nav.dataset.open);
          if (modal.animate) modal.animate([{ transform: `translateX(${dx < 0 ? 48 : -48}px)`, opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 220, easing: "ease-out" });
        } else settle(); // first or last title: spring back
      } else settle();
      mode = "none";
    };
    bg.addEventListener("touchend", end);
    bg.addEventListener("touchcancel", () => { if (mode !== "none") settle(); mode = "none"; });
  })();

  /* ---------- events ---------- */
  document.addEventListener("click", e => {
    const wb = e.target.closest("[data-w]");
    if (wb) {
      e.stopPropagation();
      Watched.toggle(wb.dataset.w);
      const open = bg.classList.contains("open") && wb.closest("#modal");
      render();
      if (open) openModal(wb.dataset.w);
      return;
    }
    const op = e.target.closest("[data-open]");
    if (op) return openModal(op.dataset.open);
    if (e.target.closest("[data-close]") || e.target === bg) return closeModal();
    const c = e.target.closest(".card, .next-card");
    if (c) { e.preventDefault(); return openFrom(c); } // the title link is there for keyboards and screen readers
  });
  /* phones: the filters fold away behind one button so the sticky bar stays short */
  const toolbar = document.querySelector(".toolbar"), filterBtn = document.getElementById("filterBtn");
  filterBtn.onclick = () => {
    const open = toolbar.classList.toggle("open");
    filterBtn.setAttribute("aria-expanded", open);
  };
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !jumpMenu.hidden) { setJumpMenu(false); return jumpBtn.focus(); }
    if (e.key === "Escape") return closeModal();
    // keep Tab inside the open dialog
    if (e.key === "Tab" && bg.classList.contains("open")) {
      const f = [...modal.querySelectorAll("a[href], button:not([disabled]), input, [tabindex]:not([tabindex='-1'])")].filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === modal)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.querySelectorAll("#orderSeg button").forEach(b => b.onclick = () => { state.order = b.dataset.v; render(); });
  document.querySelectorAll("#viewSeg button").forEach(b => b.onclick = () => { state.view = b.dataset.v; render(); });
  document.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { state[b.dataset.f] = !state[b.dataset.f]; render(); });
  document.getElementById("q").oninput = e => { state.q = e.target.value.trim(); render(); };
  /* progress backup / restore + live sync between tabs */
  window.addEventListener("watched-change", () => {
    const openId = bg.classList.contains("open") && location.hash.slice(1);
    render();
    if (openId && BY_ID[openId]) openModal(openId); // keeps the scroll position: same title
    fillBackup();
  });
  const box = document.getElementById("backupBox"), linkIn = document.getElementById("backupLink"), msg = document.getElementById("backupMsg");
  const backupURL = () => location.origin + location.pathname + "#progress=" + Watched.code();
  function fillBackup() { if (!box.hidden) linkIn.value = backupURL(); }
  document.getElementById("backupW").onclick = () => { box.hidden = !box.hidden; msg.textContent = ""; fillBackup(); };
  document.getElementById("copyLink").onclick = async () => {
    linkIn.select();
    try { await navigator.clipboard.writeText(linkIn.value); msg.textContent = "Copied. Save it in your notes or send it to yourself."; }
    catch (e) { document.execCommand && document.execCommand("copy"); msg.textContent = "Link selected. Copy it and keep it somewhere safe."; }
  };
  document.getElementById("restoreBtn").onclick = () => {
    const n = Watched.importCode(document.getElementById("restoreIn").value);
    msg.textContent = n < 0 ? "That doesn't look like a backup link or code." : n === 0 ? "Nothing new — those titles were already marked." : `Restored ${n} title${n > 1 ? "s" : ""}.`;
  };
  // opening a backup link restores it
  const pm = location.hash.match(/^#progress=([A-Za-z0-9_-]+)/);
  if (pm) {
    const n = Watched.importCode(pm[1]);
    history.replaceState(null, "", location.pathname);
    setTimeout(() => alert(n > 0 ? `Restored ${n} watched title${n > 1 ? "s" : ""} from your backup link.` : "Your watched list already had everything in that backup link."), 300);
  }
  if (location.protocol === "file:") console.warn("Opened as a local file: some phone browsers don't keep saved progress for local files. Use the GitHub Pages link instead.");

  document.getElementById("resetW").onclick = () => { if (confirm("Clear all watched marks?")) { Watched.clear(); render(); } };

  renderStats();
  render();
  Posters.onLoad(() => refreshPosters());
  Posters.load();
  // a shared link to a title: open it on top of the list, so Back closes it instead of leaving
  const deep = location.hash.slice(1);
  if (BY_ID[deep]) { history.replaceState(null, "", location.pathname); openModal(deep); }
})();

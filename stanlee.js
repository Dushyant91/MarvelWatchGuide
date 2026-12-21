/* Stan Lee: The Man Behind Marvel: timeline, characters, co-creators, cameo hunt, quotes, tribute notes */
(function () {
  const $ = id => document.getElementById(id);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- images from Wikipedia page thumbnails (cached like the posters) ---------- */
  const IKEY = "mwg-sl-images-v1";
  let imgs = {};
  try { imgs = JSON.parse(localStorage.getItem(IKEY) || "{}"); } catch (e) {}
  const imgFor = wiki => imgs[wiki] || "";
  async function loadImages(titles) {
    const need = titles.filter(w => !(w in imgs));
    for (let i = 0; i < need.length; i += 45) {
      const chunk = need.slice(i, i + 45);
      const url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1" +
        "&prop=pageimages&piprop=thumbnail&pithumbsize=500&pilicense=any&titles=" +
        encodeURIComponent(chunk.map(w => w.replace(/_/g, " ")).join("|"));
      try {
        const js = await (await fetch(url)).json();
        const q = js.query;
        if (!q || !q.pages) continue;
        const map = {};
        chunk.forEach(w => (map[w] = w.replace(/_/g, " ")));
        (q.normalized || []).forEach(n => Object.keys(map).forEach(k => map[k] === n.from && (map[k] = n.to)));
        (q.redirects || []).forEach(r => Object.keys(map).forEach(k => map[k] === r.from && (map[k] = r.to)));
        const pages = {};
        Object.values(q.pages).forEach(p => (pages[p.title] = p.thumbnail ? p.thumbnail.source : ""));
        chunk.forEach(w => (imgs[w] = pages[map[w]] || ""));
      } catch (e) { /* offline: keep the drawn placeholders */ }
    }
    try { localStorage.setItem(IKEY, JSON.stringify(imgs)); } catch (e) {}
  }
  function fillImages() {
    document.querySelectorAll("[data-img]").forEach(el => {
      const src = imgFor(el.dataset.img);
      if (src && !el.querySelector("img")) {
        const im = new Image();
        im.alt = el.dataset.alt || ""; im.referrerPolicy = "no-referrer";
        // the portrait is at the top of the page: fetch it straight away; the rest wait until scrolled near
        if (el.id === "portrait") { im.loading = "eager"; im.fetchPriority = "high"; } else im.loading = "lazy";
        im.src = thumbAt(src, el.clientWidth || 500); // small spots (artist avatars) get a smaller file
        im.onerror = () => im.remove();
        el.appendChild(im);
      }
    });
  }

  /* ---------- legacy in numbers ---------- */
  const cameoIds = Object.keys(CAMEOS).filter(id => BY_ID[id]);
  const money = s => { const m = /\$([\d.]+)([MB])/.exec(s || ""); return m ? parseFloat(m[1]) * (m[2] === "B" ? 1000 : 1) : 0; };
  function renderStats() {
    const total = cameoIds.reduce((a, id) => a + money(BY_ID[id].box), 0);
    const mcu = cameoIds.filter(id => BY_ID[id].group === "mcu").length;
    const stats = [
      [CREATIONS.length, "Characters he co-created, below"],
      [cameoIds.length, "Screen cameos to hunt"],
      [mcu, "MCU films with a cameo"],
      ["$" + (total / 1000).toFixed(1) + "B", "Box office of those films"],
      ["79", "Years with Marvel"]
    ];
    $("slStats").innerHTML = stats.map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");
  }

  /* ---------- timeline ---------- */
  function renderTimeline() {
    $("timeline").innerHTML = LIFE.map(e => `<li class="tl-item reveal${e.big ? " big" : ""}">
      <div class="tl-year display">${esc(e.y)}</div>
      <div class="tl-card"><h3>${esc(e.t)}</h3><p>${esc(e.d)}</p></div></li>`).join("");
  }

  /* ---------- characters ---------- */
  function renderCreations() {
    $("crGrid").innerHTML = CREATIONS.map(c => {
      const t = BY_ID[c.watch];
      return `<article class="cr reveal">
        <div class="cr-img" data-img="${esc(c.wiki)}" data-alt="${esc(c.name)}"><span class="display">${esc(c.name)}</span></div>
        <div class="cr-body">
          <div class="cr-year display">${c.year}</div>
          <h3>${esc(c.name)}</h3>
          <p class="cr-first">${esc(c.first)}</p>
          <p class="cr-with">with <b>${esc(c.with)}</b></p>
          ${t ? `<a class="cr-watch" href="index.html#${t.id}">Watch: ${esc(t.title)} →</a>` : ""}
        </div></article>`;
    }).join("");
    $("twFav").insertAdjacentHTML("beforeend", CREATIONS.map(c => `<option>${esc(c.name)}</option>`).join(""));
  }

  /* ---------- co-creators ---------- */
  function renderArtists() {
    $("arGrid").innerHTML = ARTISTS.map(a => `<article class="ar reveal">
      <div class="ar-img" data-img="${esc(a.wiki)}" data-alt="${esc(a.name)}"><span class="display">${esc(a.name.split(" ").map(w => w[0]).join(""))}</span></div>
      <div><h3>${esc(a.name)} <small>${esc(a.years)}</small></h3><p>${esc(a.text)}</p></div></article>`).join("");
  }

  /* ---------- cameo hunt (saved in this browser) ---------- */
  const CKEY = "mwg-cameos";
  const readSpotted = () => { try { return new Set(JSON.parse(localStorage.getItem(CKEY) || "[]").filter(id => CAMEOS[id])); } catch (e) { return new Set(); } };
  let spotted = readSpotted();
  const saveSpotted = () => { try { localStorage.setItem(CKEY, JSON.stringify([...spotted])); } catch (e) {} };
  let cmFilter = "all";
  function renderCameos() {
    const list = cameoIds.map(id => BY_ID[id]).sort((a, b) => a.release.localeCompare(b.release))
      .filter(t => cmFilter === "all" || t.group === cmFilter);
    $("cmGrid").innerHTML = list.map(t => `<article class="cm${spotted.has(t.id) ? " got" : ""}" data-id="${t.id}">
      ${posterHTML(t, "cm-poster", 82)}
      <div class="cm-body">
        <div class="cm-meta">${year(t.release)} · ${t.group === "mcu" ? "MCU" : esc(t.universe || "Marvel")}</div>
        <h3><a href="index.html#${t.id}">${esc(t.title)}</a></h3>
        <p>${esc(CAMEOS[t.id])}</p>
        <button class="cm-btn" data-spot="${t.id}" aria-pressed="${spotted.has(t.id)}" aria-label="Spotted Stan in ${esc(t.title)}">${spotted.has(t.id) ? "✓ Spotted" : "Spotted it"}</button>
      </div></article>`).join("");
    updateCount();
  }
  function updateCount() {
    const n = cameoIds.filter(id => spotted.has(id)).length;
    $("cmCount").textContent = n;
    $("cmText").textContent = `of ${cameoIds.length} spotted` + (n === cameoIds.length ? " — Excelsior!" : "");
    $("cmBar").style.width = (n / cameoIds.length * 100) + "%";
  }
  $("cmGrid").addEventListener("click", e => {
    const b = e.target.closest("[data-spot]");
    if (!b) return;
    const id = b.dataset.spot;
    spotted = readSpotted(); // another tab may have changed it
    spotted.has(id) ? spotted.delete(id) : spotted.add(id);
    saveSpotted();
    const card = b.closest(".cm"), on = spotted.has(id);
    card.classList.toggle("got", on);
    b.textContent = on ? "✓ Spotted" : "Spotted it";
    b.setAttribute("aria-pressed", on);
    updateCount();
    if (on && cameoIds.every(x => spotted.has(x))) burst("EXCELSIOR!");
  });
  $("cmSeg").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    cmFilter = b.dataset.v;
    $("cmSeg").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    renderCameos();
  });
  $("cmReset").onclick = () => {
    if (!confirm("Clear your cameo hunt progress?")) return;
    spotted = new Set(); saveSpotted(); renderCameos();
  };
  window.addEventListener("storage", e => { if (e.key === CKEY) { spotted = readSpotted(); renderCameos(); } });

  /* ---------- Stan's Soapbox ---------- */
  let qi = 0, qTimer;
  function showQuote(i) {
    qi = (i + QUOTES.length) % QUOTES.length;
    const bq = $("sbQuote");
    bq.classList.remove("show"); void bq.offsetWidth;
    bq.textContent = "“" + QUOTES[qi].q + "”";
    $("sbSrc").textContent = "— Stan Lee, " + QUOTES[qi].s;
    bq.classList.add("show");
    $("sbDots").querySelectorAll("button").forEach((d, k) => d.classList.toggle("on", k === qi));
  }
  function startQuotes() {
    $("sbDots").innerHTML = QUOTES.map((_, k) => `<button aria-label="Quote ${k + 1}"></button>`).join("");
    $("sbDots").addEventListener("click", e => {
      const k = [...$("sbDots").children].indexOf(e.target);
      if (k >= 0) { showQuote(k); restart(); }
    });
    const restart = () => { clearInterval(qTimer); if (!reduced) qTimer = setInterval(() => showQuote(qi + 1), 7000); };
    showQuote(0); restart();
  }

  /* ---------- tribute notes (this browser only) ---------- */
  const TKEY = "mwg-tributes";
  const readNotes = () => { try { return JSON.parse(localStorage.getItem(TKEY) || "[]"); } catch (e) { return []; } };
  function renderNotes() {
    const notes = readNotes();
    $("twWall").innerHTML = notes.length ? notes.map((n, i) => `<div class="tw-note">
        <p>${esc(n.text)}</p>
        <div class="tw-by">— ${esc(n.name || "A True Believer")}${n.fav ? ` · loves <b>${esc(n.fav)}</b>` : ""}<button class="tw-del" data-del="${i}" aria-label="Delete note">×</button></div>
      </div>`).join("")
      : `<p class="tw-empty">No notes yet. Be the first True Believer to say thanks.</p>`;
  }
  $("twForm").addEventListener("submit", e => {
    e.preventDefault();
    const text = $("twText").value.trim();
    if (!text) return;
    const notes = readNotes();
    notes.unshift({ text, name: $("twName").value.trim(), fav: $("twFav").value, at: Date.now() });
    try { localStorage.setItem(TKEY, JSON.stringify(notes.slice(0, 100))); } catch (err) {}
    $("twText").value = "";
    renderNotes();
    burst("THANK YOU!");
  });
  $("twWall").addEventListener("click", e => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    const notes = readNotes();
    notes.splice(+b.dataset.del, 1);
    try { localStorage.setItem(TKEY, JSON.stringify(notes)); } catch (err) {}
    renderNotes();
  });

  /* ---------- "Excelsior!" comic burst ---------- */
  function burst(word) {
    if (reduced) return;
    document.querySelectorAll(".pow").forEach(p => p.remove());
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2, r = i % 2 ? 30 : 48 + Math.random() * 4;
      pts.push((50 + Math.cos(a) * r).toFixed(1) + "," + (50 + Math.sin(a) * r * .72).toFixed(1));
    }
    const el = document.createElement("div");
    el.className = "pow";
    el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${pts.join(" ")}"/></svg><span class="display">${esc(word)}</span>`;
    document.body.appendChild(el);
    el.addEventListener("animationend", () => el.remove());
  }
  $("excelsior").onclick = () => burst("EXCELSIOR!");

  /* ---------- reveal on scroll ---------- */
  function reveal() {
    const items = document.querySelectorAll(".reveal");
    if (reduced || !("IntersectionObserver" in window)) return items.forEach(i => i.classList.add("in"));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    items.forEach(i => io.observe(i));
  }

  renderStats();
  renderTimeline();
  renderCreations();
  renderArtists();
  renderCameos();
  renderNotes();
  startQuotes();
  reveal();

  /* section links: highlight the section on screen, and keep its link in view in the scrolling row */
  (function sectionLinks() {
    const bar = $("slJump");
    if (!bar || !("IntersectionObserver" in window)) return;
    const links = [...bar.querySelectorAll("a")];
    const setOn = id => links.forEach(a => {
      const on = a.getAttribute("href") === "#" + id;
      if (on && !a.classList.contains("on")) bar.scrollTo({ left: a.offsetLeft - 16, behavior: reduced ? "auto" : "smooth" });
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) setOn(e.target.id); });
    }, { rootMargin: "-35% 0px -60% 0px" }); // the section crossing a line about a third down the screen
    links.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) io.observe(s); });
  })();

  // the portrait, character art and artist photos
  const portrait = $("portrait");
  portrait.dataset.img = "Stan_Lee"; portrait.dataset.alt = "Stan Lee";
  loadImages(["Stan_Lee", ...CREATIONS.map(c => c.wiki), ...ARTISTS.map(a => a.wiki)]).then(fillImages);
  fillImages();
  Posters.onLoad(() => refreshPosters($("cmGrid")));
  Posters.load();
})();

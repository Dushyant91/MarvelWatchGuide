/* The Legacy: eras drawn as comic pages, comic → screen pairs, creators */
(function () {
  const $ = id => document.getElementById(id);
  const K = "#0b0c10";

  /* ---------- original drawings, one per era (no Marvel artwork is used) ---------- */
  const dots = (id, c, r = 2.2) => `<pattern id="${id}" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="${r}" fill="${c}"/></pattern>`;
  const svg = (id, bg, dot, body) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${dots("d-" + id, dot)}</defs><rect width="400" height="300" fill="${bg}"/>${body}</svg>`;
  const skyline = (y, c, seed) => { let x = -10, d = `M-10 300V${y}`, s = seed; while (x < 410) { s = (s * 73 + 41) % 101; const w = 22 + s % 26, h = y - s % 74; d += `H${x}V${h}`; x += w; d += `H${x}`; } return `<path d="${d}V300z" fill="${c}"/>`; };
  const windows = (n, seed) => { let o = "", s = seed; for (let i = 0; i < n; i++) { s = (s * 97 + 53) % 1009; const x = s % 396, y = 196 + (s * 7) % 100; o += `<rect class="tw" style="--t:${s % 40 / 10}s" x="${x}" y="${y}" width="4" height="6" fill="#ffd23f"/>`; } return o; };
  const rays = (cx, cy, c, n = 18, r = 420) => { let o = ""; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = a + 3.1416 / n; o += `<path d="M${cx} ${cy}L${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}L${cx + r * Math.cos(b)} ${cy + r * Math.sin(b)}z" fill="${c}"/>`; } return `<g class="spin" style="transform-origin:${cx}px ${cy}px">${o}</g>`; };
  const hero = (x, y, s, c, cape) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${K}" stroke-width="3" stroke-linejoin="round">${cape ? `<path class="cape" d="M-14 -44Q-46 0 -34 54L34 54Q46 0 14 -44z" fill="${cape}"/>` : ""}<path d="M-18 -42H18L14 6L20 58H5L0 20L-5 58H-20L-14 6z" fill="${c}"/><path d="M-18 -42L-34 -6L-22 4M18 -42L34 -6L22 4" fill="none" stroke-width="9" stroke-linecap="round"/><path d="M-18 -42L-34 -6L-22 4M18 -42L34 -6L22 4" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cy="-58" r="13" fill="${c}"/><path d="M-9 -61l6 4M9 -61l-6 4" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
  const ART = {
    press: () => svg("press", "#f0c674", "#d9482b", `<rect width="400" height="300" fill="url(#d-press)" opacity=".28"/>
      ${[0, 1, 2, 3].map(i => `<g class="sheet" style="--t:${i * -1.1}s"><rect x="150" y="60" width="84" height="116" fill="#fff8e6" stroke="${K}" stroke-width="4"/><rect x="158" y="68" width="68" height="18" fill="#d9482b"/><rect x="158" y="92" width="32" height="38" fill="#2476b8"/><rect x="194" y="92" width="32" height="38" fill="#ffd23f"/><rect x="158" y="134" width="68" height="34" fill="#c9bfa5"/></g>`).join("")}
      <g stroke="${K}" stroke-width="5"><rect x="40" y="206" width="320" height="110" fill="#51453a"/><circle class="roll" cx="112" cy="206" r="40" fill="#8a7866" stroke-dasharray="18 7"/><circle class="roll" cx="204" cy="206" r="40" fill="#8a7866" stroke-dasharray="18 7"/><circle class="roll" cx="296" cy="206" r="40" fill="#8a7866" stroke-dasharray="18 7"/></g>`),
    monster: () => svg("monster", "#c9b98a", "#7a6a4a", `<circle cx="300" cy="70" r="42" fill="#fff3c4" stroke="${K}" stroke-width="4"/><rect width="400" height="300" fill="url(#d-monster)" opacity=".3"/>
      <g class="stomp" stroke="${K}" stroke-width="5" stroke-linejoin="round"><path d="M112 300C96 190 120 104 200 96C284 104 304 190 290 300z" fill="#5f7a3a"/><path d="M122 180C80 168 62 130 74 98M280 180C322 168 340 130 326 98" fill="none" stroke-width="26" stroke-linecap="round"/><path d="M122 180C80 168 62 130 74 98M280 180C322 168 340 130 326 98" fill="none" stroke="#5f7a3a" stroke-width="17" stroke-linecap="round"/><path d="M160 104L144 66L176 94M240 104L258 66L226 94" fill="#5f7a3a"/><circle cx="174" cy="142" r="15" fill="#fff8e6"/><circle cx="228" cy="142" r="15" fill="#fff8e6"/><circle class="eye" cx="174" cy="142" r="5" fill="${K}"/><circle class="eye" cx="228" cy="142" r="5" fill="${K}"/><path d="M154 186Q200 222 248 186L238 206L226 196L214 212L200 200L186 212L174 196L164 206z" fill="#fff8e6"/></g>${skyline(290, "#2c2a24", 17)}`),
    city: () => svg("city", "#f4d03f", "#e23636", `${rays(200, 150, "#f7b733")}<rect width="400" height="300" fill="url(#d-city)" opacity=".2"/>${skyline(210, "#a8252b", 7)}${skyline(262, "#3a0d18", 29)}${windows(26, 5)}
      <g class="fly">${hero(200, 128, 1.25, "#2476b8", "#e23636")}</g>`),
    cosmos: () => svg("cosmos", "#1a0f38", "#ff9a3d", `<rect width="400" height="300" fill="url(#d-cosmos)" opacity=".13"/>${Array.from({ length: 46 }, (_, i) => `<circle class="tw" style="--t:${i % 9 * .4}s" cx="${(i * 97) % 400}" cy="${(i * 61) % 300}" r="${1 + i % 3 * .6}" fill="#fff"/>`).join("")}
      <circle cx="292" cy="104" r="70" fill="#e07b1f" stroke="${K}" stroke-width="4"/><path d="M228 84Q292 104 356 76M223 114Q292 140 361 112" stroke="#8c3d10" stroke-width="8" fill="none"/><ellipse class="ring" cx="292" cy="104" rx="112" ry="22" fill="none" stroke="#ffd23f" stroke-width="7" stroke-dasharray="26 9"/><circle cx="66" cy="66" r="17" fill="#56b7c9" stroke="${K}" stroke-width="3"/>
      <g class="fly" stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M64 236L176 178L148 222L170 250z" fill="#e8e4da"/><path d="M64 236L148 222L170 250z" fill="#b83b2a"/><path class="flame" d="M66 236L18 262L50 232z" fill="#ffd23f"/></g>`),
    gems: () => svg("gems", "#2b1055", "#b388ff", `${rays(200, 150, "#3b1a75", 16)}<rect width="400" height="300" fill="url(#d-gems)" opacity=".16"/>
      <g class="orbit">${["#3a7bff", "#f5c518", "#e23636", "#9b51e0", "#ff8a1f", "#2fbf71"].map((c, i) => { const a = i / 6 * 6.283 - 1.57, x = 200 + 98 * Math.cos(a), y = 150 + 98 * Math.sin(a); return `<g class="gemx" style="--t:${i * .3}s;transform-origin:${x}px ${y}px"><path d="M${x} ${y - 32}l22 22-22 38-22-38z" fill="${c}" stroke="${K}" stroke-width="4"/><path d="M${x - 22} ${y - 10}h44M${x} ${y - 32}l-7 22 7 38 7-38z" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/></g>`; }).join("")}</g>
      <circle class="tw" cx="200" cy="150" r="24" fill="#fff"/>`),
    film: () => svg("film", "#0e2a44", "#7cc4ff", `<path class="beam" d="M96 170L420 40V290z" fill="#ffeeb0" opacity=".8"/><rect width="400" height="300" fill="url(#d-film)" opacity=".16"/>${hero(300, 176, 1.3, "#17324c", "#17324c")}
      <g stroke="${K}" stroke-width="5"><rect x="28" y="138" width="86" height="64" rx="6" fill="#c33a2b"/><path d="M114 154l22-10v52l-22-10z" fill="#8a8f98"/><path d="M58 202L38 300M84 202L104 300" stroke-width="8"/><circle class="roll" cx="48" cy="112" r="27" fill="#8a8f98" stroke-dasharray="13 6"/><circle class="roll" cx="98" cy="112" r="27" fill="#8a8f98" stroke-dasharray="13 6"/></g>`),
    assemble: () => svg("assemble", "#ffb52e", "#c2410c", `${rays(200, 230, "#ffcf5c", 20)}<rect width="400" height="300" fill="url(#d-assemble)" opacity=".2"/>
      ${[[70, 214, 1, "#2fbf71"], [330, 214, 1, "#7c3fc9", "#3b1a75"], [130, 204, 1.12, "#2476b8"], [270, 204, 1.12, "#37474f", "#b8860b"], [200, 190, 1.4, "#c62828", "#ffd23f"]].map((h, i) => `<g class="pop" style="--t:${i * .12}s;transform-origin:${h[0]}px 280px">${hero(...h)}</g>`).join("")}<path d="M0 272L400 260V300H0z" fill="#3a0d18"/>`),
    portals: () => svg("portals", "#120a2a", "#c58bff", `<rect width="400" height="300" fill="url(#d-portals)" opacity=".16"/>
      ${[[92, 110, 62, "#ff9a1f", "#5a1f08"], [310, 104, 56, "#2fd3e0", "#07323a"], [204, 206, 70, "#e0327c", "#3d0a24"]].map(([x, y, r, c, b], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${b}"/><g transform="translate(${x} ${y + 8}) scale(${r / 78})">${hero(0, 0, 1, c)}</g><circle class="roll" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="7" stroke-dasharray="${[16, 9, 22][i]} 5" stroke-linecap="round"/><circle class="roll rev" cx="${x}" cy="${y}" r="${r + 8}" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="4 11"/>`).join("")}`)
  };

  /* ---------- eras ---------- */
  $("eras").innerHTML = ERAS.map((e, n) => `
    <section class="era${n % 2 ? " flip" : ""}" id="${e.id}" data-from="${e.from}" data-to="${e.to}" style="--c:${e.c}" aria-labelledby="h-${e.id}">
      <div class="era-page">
        <div class="pn pn-art rv"><div class="art">${ART[e.art]()}</div><div class="lg-bubble">${esc(e.say)}</div><div class="era-years display">${e.from}–${e.to === 2026 ? "now" : e.to}</div></div>
        <div class="pn pn-title rv" style="--d:.1s"><small>Chapter ${n + 1}</small><h2 class="display" id="h-${e.id}">${esc(e.name)}</h2><p>${esc(e.text)}</p></div>
        ${e.beats.map((b, i) => `<div class="pn pn-beat rv" style="--d:${.08 * i}s;--r:${i % 2 ? .5 : -.5}deg;--w:${[12, 12, 6, 4, 3][e.beats.length - 1]}"><b class="display">${b[0]}</b><h3>${esc(b[1])}</h3><p>${esc(b[2])}</p></div>`).join("")}
        <div class="pn pn-watch rv"><span>See it on screen</span><div>${e.watch.filter(id => BY_ID[id]).map(id => `<a href="index.html#${id}" title="${esc(BY_ID[id].title)}">${posterHTML(BY_ID[id], "", 90)}<em>${esc(BY_ID[id].title)}</em></a>`).join("")}</div></div>
      </div>
    </section>`).join("");

  /* ---------- comic → screen ---------- */
  let tag = "All";
  function pairs() {
    $("lgSeg").innerHTML = ["All", "Classic", "Modern"].map(t => `<button data-v="${t}" class="${t === tag ? "on" : ""}" aria-pressed="${t === tag}">${t === "All" ? "All" : t === "Classic" ? "Before 2000" : "After 2000"}</button>`).join("");
    $("lgPairs").innerHTML = PAIRS.filter(p => BY_ID[p.title] && (tag === "All" || p.tag === tag)).sort((a, b) => a.year - b.year).map((p, i) => {
      const t = BY_ID[p.title];
      return `<a class="pair rv" href="index.html#${t.id}" style="--pc:${phaseOf(t).color};--d:${i % 3 * .07}s">
        <div class="pair-pic"><div class="cover"><small>${p.year}</small><b class="display${/\S{9}/.test(p.comic) ? " long" : ""}">${esc(p.comic)}</b><i></i></div>${posterHTML(t, "", 160)}</div>
        <div class="pair-txt"><h3>${esc(p.comic)}</h3><span>${esc(p.by)}, ${p.year}</span><p>${esc(p.note)}</p><em>${esc(t.title)}, ${year(t.release)}</em></div></a>`;
    }).join("");
    refreshPosters($("lgPairs")); XP.reveal($("lgPairs"));
  }
  $("lgSeg").onclick = e => { const b = e.target.closest("button"); if (b) { tag = b.dataset.v; pairs(); } };
  pairs();

  $("lgPeople").innerHTML = CREATORS.map((p, i) => `<div class="who rv" style="--c:${p.c};--d:${i % 4 * .05}s"><i class="display" aria-hidden="true">${p.n.split(" ").map(w => w[0]).slice(0, 2).join("")}</i><div><h3>${esc(p.n)}</h3><small>${esc(p.r)}</small><p>${esc(p.d)}</p></div></div>`).join("");

  /* ---------- the year counter beside the page ---------- */
  const rail = $("lgRail"), yr = $("lgYear"), fill = $("lgFill"), eras = [...document.querySelectorAll(".era")];
  let queued = false;
  function track() {
    queued = false;
    const mid = innerHeight * .5, a = eras[0].getBoundingClientRect(), z = eras[eras.length - 1].getBoundingClientRect();
    const on = a.top < mid && z.bottom > mid;
    rail.classList.toggle("on", on);
    if (!on) return;
    const cur = eras.find(e => e.getBoundingClientRect().bottom > mid) || eras[eras.length - 1], r = cur.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (mid - r.top) / r.height)), f = +cur.dataset.from, t = +cur.dataset.to;
    yr.textContent = Math.round(f + (t - f) * p);
    rail.style.setProperty("--c", cur.style.getPropertyValue("--c"));
    fill.style.transform = `scaleY(${Math.max(0, Math.min(1, (mid - a.top) / (z.bottom - a.top)))})`;
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(track); } }, { passive: true });
  addEventListener("resize", track); track();

  // drawings only move while they are on screen
  if ("IntersectionObserver" in window) {
    const o = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("live", e.isIntersecting)));
    document.querySelectorAll(".art").forEach(a => o.observe(a));
  }
  Posters.onLoad(() => refreshPosters());
  Posters.load(); refreshPosters();
  XP.reveal();
})();

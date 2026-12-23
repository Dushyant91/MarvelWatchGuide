/* Multiverse Explorer: film universes as strands, crossovers as arcs.
   Strands list title ids from data.js; the arcs come from the "builds on" links between strands. */
(function () {
  const $ = id => document.getElementById(id);
  const STRANDS = [
    { id: "fox", name: "The X-Men films", c: "#f5c518", y: 90, by: "20th Century Fox", ids: ["x-men-2000", "x2", "x-men-last-stand", "x-men-first-class", "days-of-future-past", "deadpool", "logan", "deadpool-2"], d: "Mutants, from the first X-Men film to Logan and Deadpool. Its own timeline was rewritten once, by its own heroes." },
    { id: "legacy", name: "Blade, Elektra and the 2005 Four", c: "#ff7a59", y: 170, by: "New Line and Fox", ids: ["blade-1998", "elektra", "fantastic-four-2005"], d: "Separate films from the years before the MCU, drawn here as one strand. Their stars got one more fight in Deadpool & Wolverine." },
    { id: "netflix", name: "Daredevil on Netflix", c: "#d64545", y: 250, by: "Marvel Television", ids: ["daredevil-netflix"], joins: "daredevil-born-again", d: "For years nobody could say whether it counted. Then the same actors returned, and the strand joined the MCU." },
    { id: "mcu", name: "The Marvel Cinematic Universe", c: "#ff3b3b", y: 350, by: "Marvel Studios", main: true, ids: null, d: "The main strand. Everything else on this page touches it sooner or later." },
    { id: "f828", name: "Earth-828", c: "#4fa3ff", y: 440, by: "Marvel Studios", ids: ["fantastic-four-first-steps"], d: "A bright, retro-future 1960s where the Fantastic Four are the only superheroes." },
    { id: "whatif", name: "Alternate MCU worlds", c: "#2fd3b0", y: 510, by: "Marvel Animation", ids: ["what-if", "friendly-neighborhood-spider-man", "marvel-zombies"], d: "Animated series that each change one thing, or everything, about the MCU." },
    { id: "raimi", name: "Tobey Maguire's Spider-Man", c: "#ff6fa5", y: 590, by: "Sony, directed by Sam Raimi", ids: ["spider-man-2002", "spider-man-2", "spider-man-3"], d: "The trilogy that taught Hollywood what a superhero film could be." },
    { id: "webb", name: "Andrew Garfield's Spider-Man", c: "#7ec8ff", y: 660, by: "Sony, directed by Marc Webb", ids: ["amazing-spider-man"], d: "Two films about Peter Parker and Gwen Stacy, listed together in this guide." },
    { id: "venom", name: "Venom's world", c: "#b9c4d6", y: 730, by: "Sony", ids: ["venom", "venom-carnage", "venom-last-dance"], d: "Eddie Brock, his symbiote, and a brief holiday in somebody else's universe." },
    { id: "verse", name: "The Spider-Verse", c: "#c77bff", y: 800, by: "Sony Pictures Animation", ids: ["into-spider-verse", "across-spider-verse", "beyond-spider-verse"], d: "Miles Morales, and very many Spider-People, each from a universe drawn in its own style." }
  ];
  const own = {};
  STRANDS.forEach(s => (s.ids || []).forEach(id => (own[id] = s)));
  const main = STRANDS.find(s => s.main);
  main.ids = TITLES.filter(t => !own[t.id]).map(t => t.id);
  main.ids.forEach(id => (own[id] = main));

  /* the years before 2008 are quieter, so they take less room */
  const H = 870, L = 60, y0 = 1998, turn = 2008, a = 58, b = 122, yearX = y => L + (Math.min(y, turn) - y0) * a + Math.max(0, y - turn) * b, W = yearX(2028.4);
  const when = t => { const d = new Date(t.release + "T00:00:00"), y = d.getFullYear(); return y + (d - new Date(y, 0, 1)) / 31557600000; };
  const node = {};
  STRANDS.forEach(s => {
    let last = -99;
    s.ids.map(id => BY_ID[id]).sort((p, q) => p.release.localeCompare(q.release)).forEach(t => {
      const x = Math.max(yearX(when(t)), last + 15); last = x;
      node[t.id] = { t, s, x, y: s.y };
    });
  });
  const bend = (s, x) => s.y + Math.sin(x / 150 + s.y) * (s.main ? 5 : 9); // strands drift a little, like threads
  Object.values(node).forEach(n => (n.y = bend(n.s, n.x)));

  const optional = /^optional/i;
  const cross = [];
  TITLES.forEach(t => (t.deps || []).forEach(([from, note]) => {
    const A = node[from], B = node[t.id];
    if (A && B && A.s !== B.s && !optional.test(note)) cross.push({ from: A, to: B, note });
  }));

  const strandPath = s => {
    const xs = s.ids.map(id => node[id].x), x1 = s.main ? L - 30 : Math.min(...xs) - 34, x2 = s.main ? W - 20 : Math.max(...xs) + 34;
    let d = `M${x1.toFixed(0)} ${bend(s, x1).toFixed(1)}`;
    for (let x = x1 + 18; x < x2; x += 18) d += `L${x.toFixed(0)} ${bend(s, x).toFixed(1)}`;
    if (s.joins) { const j = node[s.joins], e = x2; d += `L${e} ${bend(s, e).toFixed(1)}C${e + 240} ${s.y} ${j.x - 260} ${j.y} ${j.x} ${j.y}`; }
    return d;
  };
  const arc = c => { const { from: A, to: B } = c, m = Math.max(50, Math.abs(B.x - A.x) * .5); return `M${A.x.toFixed(1)} ${A.y.toFixed(1)}C${(A.x + (B.x < A.x ? -m : m)).toFixed(0)} ${A.y.toFixed(0)} ${(B.x - (B.x < A.x ? -m : m)).toFixed(0)} ${B.y.toFixed(0)} ${B.x.toFixed(1)} ${B.y.toFixed(1)}`; };

  let years = "";
  for (let y = y0; y <= 2028; y += y < turn ? 2 : 1) years += `<line x1="${yearX(y)}" x2="${yearX(y)}" y1="40" y2="${H - 20}"/><text x="${yearX(y) + 5}" y="30">${y}</text>`;
  const svg = $("mvSvg");
  svg.setAttribute("viewBox", `0 0 ${Math.ceil(W)} ${H}`);
  svg.style.width = Math.ceil(W) + "px";
  svg.innerHTML = `<g class="mv-years">${years}</g>
    ${STRANDS.map((s, i) => { const d = strandPath(s), x = s.main ? L - 30 : Math.min(...s.ids.map(id => node[id].x)) - 34; return `<g class="mv-s${s.main ? " main" : ""}" data-s="${s.id}" style="--c:${s.c};--i:${i}"><path class="hit" d="${d}"/><path class="glow" d="${d}"/><path class="line" pathLength="1" d="${d}"/><path class="flow" d="${d}"/><text x="${x}" y="${bend(s, x) - (s.main ? 34 : 20)}">${esc(s.name)}</text></g>`; }).join("")}
    ${cross.map((c, i) => `<g class="mv-x" data-x="${i}" data-a="${c.from.s.id}" data-b="${c.to.s.id}" style="--c:${c.from.s.main ? c.to.s.c : c.from.s.c};--i:${i}"><path class="hit" d="${arc(c)}"/><path class="line" pathLength="1" d="${arc(c)}"/><path class="flow" d="${arc(c)}"/></g>`).join("")}
    ${Object.values(node).map(n => `<g class="mv-n" data-n="${n.t.id}" data-s="${n.s.id}" style="--c:${n.s.main ? phaseOf(n.t).color : n.s.c}"><circle class="hit" cx="${n.x}" cy="${n.y}" r="${n.s.main ? 8 : 20}"/><circle class="dot${Watched.has(n.t.id) ? " seen" : ""}" cx="${n.x}" cy="${n.y}" r="${n.s.main ? 6 : 9}"/><title>${esc(n.t.title)} (${year(n.t.release)})</title></g>`).join("")}`;

  $("mvKeys").innerHTML = STRANDS.map(s => `<button data-s="${s.id}" aria-pressed="false" style="--c:${s.c}"><i></i>${esc(s.name)}</button>`).join("");

  const small = t => `<a class="mv-t" href="index.html#${t.id}">${posterHTML(t, "", 90)}<span>${esc(t.title)}<small>${year(t.release)}</small></span></a>`;
  const info = $("mvInfo");
  function show(html, c) { info.style.setProperty("--c", c); info.innerHTML = html; info.classList.remove("in"); void info.offsetWidth; info.classList.add("in"); refreshPosters(info); }
  function light(test) { svg.classList.toggle("focus", !!test); svg.querySelectorAll(".mv-s,.mv-x,.mv-n").forEach(g => g.classList.toggle("on", !!test && test(g))); }
  const press = id => $("mvKeys").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.s === id));
  const wrap = $("mvWrap"), glide = x => wrap.scrollTo({ left: x - wrap.clientWidth / 2, behavior: XP.reduced() ? "auto" : "smooth" });
  let current = null;

  function strand(id, move = true) {
    if (current === id) return reset();
    const s = STRANDS.find(x => x.id === id), xs = cross.filter(c => c.from.s === s || c.to.s === s); current = id; press(id);
    light(g => g.dataset.s === id || g.dataset.a === id || g.dataset.b === id || xs.some(c => g.dataset.n === c.from.t.id || g.dataset.n === c.to.t.id));
    const list = s.main ? TITLES.filter(t => own[t.id] === s && t.essential).slice(0, 6) : s.ids.map(i => BY_ID[i]);
    show(`<h2 class="display">${esc(s.name)}</h2><p class="by">${esc(s.by)}. ${s.main ? s.ids.length + " titles in this guide, including:" : ""}</p><p>${esc(s.d)}</p><div class="mv-ts">${list.map(small).join("")}</div>`, s.c);
    if (move) glide(s.main ? node["no-way-home"].x : s.ids.reduce((q, i) => q + node[i].x, 0) / s.ids.length);
  }
  function crossing(i, move = true) {
    const c = cross[i]; current = null; press(null);
    light(g => g.dataset.x === String(i) || g.dataset.n === c.from.t.id || g.dataset.n === c.to.t.id || g.dataset.s === c.from.s.id && !g.dataset.n || g.dataset.s === c.to.s.id && !g.dataset.n);
    show(`<h2 class="display">${esc(c.from.s.name)} → ${esc(c.to.s.name)}</h2><p>${esc(c.note)}.</p><div class="mv-ts">${small(c.from.t)}${small(c.to.t)}</div>`, c.from.s.main ? c.to.s.c : c.from.s.c);
    if (move) glide((c.from.x + c.to.x) / 2);
  }
  function title(id) {
    const n = node[id]; current = null; press(null);
    const xs = cross.filter(c => c.from === n || c.to === n);
    light(g => g.dataset.n === id || xs.some(c => g.dataset.n === c.from.t.id || g.dataset.n === c.to.t.id || g.dataset.x === String(cross.indexOf(c))) || !g.dataset.n && g.dataset.s === n.s.id);
    show(`<h2 class="display">${esc(n.t.title)}</h2><p class="by">${esc(n.s.name)}, ${year(n.t.release)}</p>${xs.length ? `<ul>${xs.map(c => `<li>${esc(c.note)} <span>(${esc((c.from === n ? c.to : c.from).t.title)})</span></li>`).join("")}</ul>` : "<p>Stays inside its own universe.</p>"}<div class="mv-ts">${small(n.t)}</div>`, n.s.c);
  }
  function reset() { current = null; press(null); light(null); show(`<p class="hint">Choose a universe above, or tap any strand, dot or arc. ${cross.length} crossings so far.</p>`, "#9b51e0"); }

  svg.onclick = e => {
    if (moved) return;
    const g = e.target.closest("[data-n],[data-x],.mv-s"); if (!g) return reset();
    g.dataset.n ? title(g.dataset.n) : g.dataset.x ? crossing(+g.dataset.x, false) : strand(g.dataset.s, false);
  };
  $("mvKeys").onclick = e => { const k = e.target.closest("button"); if (k) strand(k.dataset.s); };

  // drag with the mouse to move along the years (touch scrolls by itself)
  let down = null, moved = false;
  wrap.addEventListener("pointerdown", e => { moved = false; if (e.pointerType === "mouse" && e.button === 0) down = { x: e.clientX, s: wrap.scrollLeft }; });
  addEventListener("pointermove", e => { if (!down) return; if (Math.abs(e.clientX - down.x) > 5) { moved = true; wrap.classList.add("drag"); } if (moved) wrap.scrollLeft = down.s - (e.clientX - down.x); });
  addEventListener("pointerup", () => { down = null; wrap.classList.remove("drag"); });

  $("mvList").innerHTML = cross.map((c, i) => `<button class="rv" data-x="${i}" style="--c:${c.from.s.main ? c.to.s.c : c.from.s.c};--d:${i % 3 * .06}s"><span class="mv-pair">${posterHTML(c.from.t, "", 80)}<i></i>${posterHTML(c.to.t, "", 80)}</span><b>${esc(c.note)}</b><small>${esc(c.from.t.title)} to ${esc(c.to.t.title)}</small></button>`).join("");
  $("mvList").onclick = e => { const k = e.target.closest("button"); if (k) { crossing(+k.dataset.x); wrap.scrollIntoView({ block: "center", behavior: XP.reduced() ? "auto" : "smooth" }); } };

  if ("IntersectionObserver" in window) new IntersectionObserver(es => svg.classList.toggle("still", !es[0].isIntersecting)).observe(wrap);
  reset();
  requestAnimationFrame(() => svg.classList.add("draw"));
  // begin at the start, then drift to where the strands meet
  setTimeout(() => { if (!wrap.scrollLeft && !current) glide(node["no-way-home"].x + 120); }, XP.reduced() ? 0 : 1900);
  addEventListener("watched-change", () => svg.querySelectorAll(".mv-n").forEach(g => g.querySelector(".dot").classList.toggle("seen", Watched.has(g.dataset.n))));
  Posters.onLoad(() => refreshPosters()); Posters.load(); refreshPosters(); XP.reveal();
})();

/* Post-credits guide: cards that hide what happens until they are flipped */
(function () {
  const $ = id => document.getElementById(id), open = new Set();
  let show = "all", order = "new", q = "";
  const films = TITLES.filter(t => t.type === "film" && statusOf(t).key !== "upcoming");
  const scenes = t => Array.isArray(CREDIT_SCENES[t.id]) ? CREDIT_SCENES[t.id] : [];
  const verdict = t => t.credits == null ? ["wait", "Not confirmed yet"] : !t.credits ? ["leave", "You can leave"] : scenes(t).some(s => s[2]) ? ["stay", "Stay"] : ["fun", "Stay for a laugh"];
  const VIEWS = { all: ["All films", () => true], stay: ["Matters later", t => verdict(t)[0] === "stay"], fun: ["Just for fun", t => verdict(t)[0] === "fun"], leave: ["Nothing after", t => t.credits === 0] };
  const seg = (k, cur, o) => `<div class="seg" role="group">${o.map(([v, l]) => `<button data-${k}="${v}" class="${cur === v ? "on" : ""}" aria-pressed="${cur === v}">${l}</button>`).join("")}</div>`;
  function tools() { $("pcTools").innerHTML = seg("show", show, Object.entries(VIEWS).map(([k, v]) => [k, v[0]])) + seg("order", order, [["new", "Newest first"], ["release", "Oldest first"]]) + `<input class="search" id="pcQ" type="search" placeholder="Find a film…" aria-label="Find a film" value="${esc(q)}">`; }
  const back = t => { const s = CREDIT_SCENES[t.id]; return Array.isArray(s) ? `<ol>${s.map(x => `<li><b>${x[0] === "mid" ? "During the credits" : "At the very end"}</b>${esc(x[1])}</li>`).join("")}</ol>` : `<p>${esc(s || (t.credits == null ? "We haven't confirmed the scenes for this one yet. Stay in your seat to be safe." : "Nothing after the credits."))}</p>`; };
  function draw() {
    const list = films.filter(t => VIEWS[show][1](t) && matchesQuery(t, q)).sort((a, b) => (order === "new" ? -1 : 1) * a.release.localeCompare(b.release));
    $("pcGrid").innerHTML = list.length ? list.map((t, i) => { const v = verdict(t), o = open.has(t.id); return `<article class="pc rv${o ? " flip" : ""}" style="--d:${i % 4 * .05}s;--pc:${phaseOf(t).color}"><button data-id="${t.id}" aria-expanded="${o}" aria-label="${esc(t.title)}: ${v[1]}. ${t.credits == null ? "" : t.credits + " scenes. "}${o ? "Hide" : "Show"} what happens">
      <span class="pc-in"><span class="pc-front">${posterHTML(t, "", 300)}<span class="pc-v ${v[0]} display">${v[1]}</span><span class="pc-reel" aria-hidden="true">${t.credits ? "<i></i>".repeat(t.credits) : ""}</span><span class="pc-t"><b>${esc(t.title)}</b><small>${t.credits == null ? "Scenes not confirmed" : t.credits ? `${t.credits} scene${t.credits === 1 ? "" : "s"}` : "No scenes"}, ${year(t.release)}</small></span></span>
      <span class="pc-back" ${o ? "" : 'aria-hidden="true"'}></span></span></button></article>`; }).join("") : `<p class="empty">No films match. Try another filter.</p>`;
    // the spoiler text is only put on the page once a card is open
    list.forEach(t => open.has(t.id) && fill(t.id));
    refreshPosters($("pcGrid")); XP.reveal($("pcGrid"));
  }
  const btn = id => $("pcGrid").querySelector(`[data-id="${id}"]`);
  function fill(id) { const b = btn(id).querySelector(".pc-back"); b.innerHTML = `<strong>${esc(BY_ID[id].title)}</strong>${back(BY_ID[id])}`; b.removeAttribute("aria-hidden"); }
  $("pcGrid").onclick = e => {
    const b = e.target.closest("[data-id]"); if (!b) return;
    const id = b.dataset.id, o = !open.has(id); o ? open.add(id) : open.delete(id);
    if (o) fill(id); else b.querySelector(".pc-back").setAttribute("aria-hidden", "true");
    b.closest(".pc").classList.toggle("flip", o); b.setAttribute("aria-expanded", o);
    b.setAttribute("aria-label", b.getAttribute("aria-label").replace(/(Show|Hide) what happens$/, (o ? "Hide" : "Show") + " what happens"));
  };
  $("pcTools").onclick = e => { const b = e.target.closest("button"); if (!b) return; const k = b.dataset.show ? "show" : "order", v = b.dataset[k]; k === "show" ? (show = v) : (order = v); tools(); draw(); $("pcTools").querySelector(`[data-${k}="${v}"]`).focus(); };
  $("pcTools").oninput = e => { q = e.target.value; draw(); };
  tools(); draw();
  Posters.onLoad(() => refreshPosters()); Posters.load();
})();

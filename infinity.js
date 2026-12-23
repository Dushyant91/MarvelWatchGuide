/* Infinity Stones tracker: which films each stone is in comes from `stones` in data.js */
(function () {
  const $ = id => document.getElementById(id);
  // i: the stone's place on the site's own gauntlet drawing (shared.js)
  const STONES = [
    { k: "Space", i: 0, c: "#3a7bff", h: "The Tesseract", d: "A blue cube that opens a door to anywhere. Humans, gods and armies have all tried to keep it." },
    { k: "Mind", i: 1, c: "#f5c518", h: "Loki's scepter", d: "It can turn a loyal friend with a touch, and it does not always stay a weapon." },
    { k: "Reality", i: 2, c: "#e23636", h: "The Aether", d: "Not a stone at first, but something dark and liquid that looks for a host." },
    { k: "Power", i: 3, c: "#9b51e0", h: "The Orb", d: "A thief picks it up on a dead planet. Whoever touches what's inside can end a world." },
    { k: "Time", i: 5, c: "#2fbf71", h: "The Eye of Agamotto", d: "Hung around a sorcerer's neck, and guarded by people who know better than to use it." },
    { k: "Soul", i: 4, c: "#ff8a1f", h: "The hidden one", d: "The last to be found, and the one that asks for something in return." }
  ];
  const inStory = (a, b) => a.chrono - b.chrono;
  STONES.forEach(s => (s.films = TITLES.filter(t => (t.stones || []).some(x => x.startsWith(s.k) || /^All six/.test(x))).sort(inStory)));
  const all = [...new Set(STONES.flatMap(s => s.films))].sort(inStory);
  const seen = s => s.films.filter(t => Watched.has(t.id)).length;
  const lit = s => seen(s) === s.films.length;
  let cur = 0, before = STONES.map(lit), busy = false;

  $("ifStage").innerHTML = `<div class="if-halo"></div>${gauntletSVG("if-g")}<div class="if-foot"><p id="ifText"></p><button class="btn primary" id="ifSnap">Snap your fingers</button></div>`;
  const gems = [...$("ifStage").querySelectorAll(".gem")];
  const gemOf = s => gems.find(g => +g.style.getPropertyValue("--i") === s.i);
  STONES.forEach((s, n) => { const g = gemOf(s); g.style.cursor = "pointer"; g.onclick = () => pick(n); });

  function card(anim) {
    const s = STONES[cur], n = seen(s), next = s.films.find(t => !Watched.has(t.id));
    $("ifCard").style.setProperty("--c", s.c);
    $("ifCard").className = "if-card" + (anim ? " in" : "");
    $("ifCard").innerHTML = `<h2 class="display">${s.k}</h2><h3>${s.h}</h3><p>${s.d}</p><div class="bar"><i style="width:${n / s.films.length * 100}%"></i></div>
      <p class="if-n">${lit(s) ? "Lit. You've followed it to the end." : `${n} of ${s.films.length} watched. Next: <a href="index.html#${next.id}">${esc(next.title)}</a>`}</p>`;
  }
  function pick(n) { cur = n; draw(true); }
  function draw(anim) {
    $("ifDots").innerHTML = STONES.map((s, n) => `<button data-n="${n}" style="--c:${s.c};--p:${seen(s) / s.films.length}" class="${lit(s) ? "lit" : ""}" aria-pressed="${n === cur}" aria-label="${s.k} Stone, ${seen(s)} of ${s.films.length} watched"><i></i><span>${s.k}</span></button>`).join("");
    STONES.forEach((s, n) => {
      const p = seen(s) / s.films.length, g = gemOf(s);
      g.style.setProperty("--b", (.3 + p * 1).toFixed(2)); g.style.setProperty("--gl", p === 1 ? "5px" : p ? "2px" : "0px");
      g.classList.toggle("sel", n === cur); g.classList.toggle("lit", p === 1);
    });
    const done = STONES.filter(lit).length;
    $("ifStage").style.setProperty("--done", done / 6);
    $("ifText").textContent = done === 6 ? "All six stones are yours." : `${done} of 6 stones lit`;
    $("ifSnap").disabled = done < 6;
    card(anim);
    $("ifPath").innerHTML = all.map(t => `<div class="if-row${Watched.has(t.id) ? " done" : ""}" style="--pc:${phaseOf(t).color}"><button class="if-tick" data-w="${t.id}" aria-pressed="${Watched.has(t.id)}" aria-label="Watched: ${esc(t.title)}">${Watched.has(t.id) ? "✓" : ""}</button>
      <a href="index.html#${t.id}">${posterHTML(t, "", 90)}<span><b>${esc(t.title)}</b><small>${year(t.release)}, set in ${esc(t.setting)}</small></span></a>
      <div class="if-gems">${STONES.map(s => `<i class="${s.films.includes(t) ? "on" : ""}" style="--c:${s.c}" ${s.films.includes(t) ? `title="${s.k} Stone"` : ""}></i>`).join("")}</div></div>`).join("");
    refreshPosters($("ifPath"));
  }
  // a stone that has just been completed flares
  function flare() {
    STONES.forEach((s, n) => { if (lit(s) && !before[n]) { cur = n; const g = gemOf(s); g.classList.remove("flare"); void g.getBoundingClientRect(); g.classList.add("flare"); setTimeout(() => g.classList.remove("flare"), 1400); } });
    before = STONES.map(lit);
  }
  $("ifDots").onclick = e => { const b = e.target.closest("button"); if (b) { pick(+b.dataset.n); $("ifDots").children[cur].focus(); } };
  $("ifPath").onclick = e => { const b = e.target.closest("[data-w]"); if (!b) return; const id = b.dataset.w; Watched.toggle(id); document.querySelector(`#ifPath [data-w="${id}"]`).focus({ preventScroll: true }); };
  addEventListener("watched-change", () => { flare(); draw(false); });

  $("ifSnap").onclick = async () => {
    if (busy) return; busy = true;
    const st = $("ifStage"); st.classList.add("snap");
    await new Promise(r => setTimeout(r, XP.reduced() ? 0 : 900));
    // half of the films, chosen at random, go to dust, then come back. Nothing you've watched is changed
    const rows = [...document.querySelectorAll(".if-row")].sort(() => Math.random() - .5), half = rows.slice(0, rows.length >> 1);
    $("ifPath").scrollIntoView({ block: "center", behavior: "instant" });
    $("ifText").textContent = "Perfectly balanced.";
    await XP.dust(half);
    st.classList.remove("snap");
    await new Promise(r => setTimeout(r, XP.reduced() ? 0 : 500));
    draw(false);
    document.querySelectorAll(".if-row").forEach((r, i) => { if (!XP.reduced()) r.animate([{ opacity: 0, transform: "translateX(20px)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: i * 40, fill: "backwards" }); });
    busy = false;
  };
  draw(false);
  Posters.onLoad(() => refreshPosters()); Posters.load();
})();

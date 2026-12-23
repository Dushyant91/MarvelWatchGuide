/* Explore: the list of extra pages (drawn on explore.html) and small helpers those pages share.
   To drop a page from the site, delete its line in PAGES, its files, and its entries in sw.js. */
(function () {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ico = body => `<svg viewBox="0 0 100 100" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const PAGES = [
    { href: "legacy.html", c: "#e23636", wide: true, t: "The Legacy", d: "From a ten-cent comic in 1939 to the biggest film story ever told, one comic page at a time.",
      i: ico('<path d="M14 20h32v62H14zM54 20h32v62H54zM14 50h32M70 20v32M54 52h32"/><path d="M22 34l8 8 8-14" stroke="#ffd23f"/><circle cx="70" cy="68" r="8" stroke="#ffd23f"/>') },
    { href: "multiverse.html", c: "#7c3fc9", wide: true, t: "Multiverse Explorer", d: "Every film universe as a strand of light, and the moments where the strands touch.",
      i: ico('<path d="M6 54c22 0 24-4 40-4s22 0 48 0" stroke="#ffd23f"/><path d="M28 52c14-4 14-26 32-28h34M30 53c16 4 14 26 34 28h30M46 50c12-2 14-12 24-13h24"/><circle cx="46" cy="50" r="5" fill="#fff"/>') },
    { href: "character.html", c: "#2476b8", t: "Hero dossiers", d: "Open the file on your favourite: every appearance, in order.",
      i: ico('<path d="M12 28h26l8 9h42v45H12z"/><circle cx="50" cy="55" r="8"/><path d="M36 76c2-10 26-10 28 0"/>') },
    { href: "infinity.html", c: "#b9770c", t: "Infinity Stones", d: "Watch the films, light the stones, then snap.",
      i: ico('<path d="M50 10l12 14-12 16-12-16zM22 34l9 10-9 12-9-12zM78 34l9 10-9 12-9-12zM32 64l8 9-8 11-8-11zM68 64l8 9-8 11-8-11zM50 48l6 7-6 9-6-9z"/>') },
    { href: "marathon.html", c: "#1d8a50", t: "Marathon planner", d: "Tell it your free hours and get a day-by-day plan.",
      i: ico('<rect x="14" y="20" width="72" height="66" rx="6"/><path d="M14 38h72M32 12v14M68 12v14M42 50l20 12-20 12z"/>') },
    { href: "credits.html", c: "#c2410c", t: "Stay or leave?", d: "Which films have scenes after the credits, and are they worth the wait?",
      i: ico('<path d="M16 40h68v44H16zM16 40l6-16 66-8 2 14zM36 23l-4 16M56 20l-4 18M76 18l-4 18"/><path d="M44 54l16 8-16 9z" stroke="#ffd23f"/>') },
    { href: "quiz.html", c: "#be185d", t: "Trivia", d: "Ten questions, different every time. How well do you know the timeline?",
      i: ico('<path d="M14 18h72v50H50L32 84V68H14z"/><path d="M41 35c0-12 19-12 19 0 0 8-10 7-10 15M50 58v.5" stroke="#ffd23f"/>') },
    { href: "wrapped.html", c: "#0e7f8c", t: "Your story so far", d: "Your own watch history, told back to you, with a card to share.",
      i: ico('<rect x="28" y="10" width="44" height="80" rx="7"/><path d="M36 20h8M48 20h6M58 20h6M40 70V56M50 70V42M60 70V50"/>') }
  ];

  window.XP = {
    reduced: () => reduced.matches,
    /* fade-and-rise for .rv elements; call again after adding new ones */
    reveal(root = document) {
      const els = root.querySelectorAll(".rv:not(.in)");
      if (reduced.matches || !("IntersectionObserver" in window)) return els.forEach(e => e.classList.add("in"));
      els.forEach(e => io.observe(e));
    },
    /* count a number up from zero */
    count(el, to, fmt = n => Math.round(n).toLocaleString("en-US"), ms = 1100) {
      const final = fmt(to);
      if (reduced.matches || !to) { el.textContent = final; return; }
      const t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / ms);
        el.textContent = p < 1 ? fmt(to * (1 - Math.pow(1 - p, 3))) : final;
        if (p < 1 && el.isConnected) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      setTimeout(() => { if (el.isConnected) el.textContent = final; }, ms + 400); // right even if frames are paused
    },
    /* turn elements to dust that blows away. The elements fade themselves; resolves when it is over */
    dust(els, colors) {
      els = [...els].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
      if (reduced.matches || !els.length) return Promise.resolve();
      const cv = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:200";
      document.body.appendChild(cv);
      const g = cv.getContext("2d"); g.scale(dpr, dpr);
      const per = Math.max(24, Math.min(170, Math.floor(3600 / els.length))), P = [];
      els.forEach((e, n) => {
        const r = e.getBoundingClientRect(), wait = n / els.length * 26;
        const pal = colors || [getComputedStyle(e).getPropertyValue("--pc").trim() || "#e23636", "#8a8f98", "#c9a35a", "#5a6078"];
        for (let i = 0; i < per; i++) {
          const u = Math.random();
          P.push({ x: r.left + u * r.width, y: r.top + Math.random() * r.height, vx: .4 + Math.random() * 2.2, vy: -.2 - Math.random() * 1.5, s: 1 + Math.random() * 2.6, at: wait + u * 26, life: 44 + Math.random() * 46, c: pal[i % pal.length] });
        }
        e.animate([{ opacity: 1, filter: "none" }, { opacity: 0, filter: "blur(3px) grayscale(1)" }], { duration: 620, delay: wait * 16, fill: "forwards" });
      });
      return new Promise(done => {
        let f = 0, over = false;
        const end = () => { if (!over) { over = true; cv.remove(); done(); } };
        const tick = () => {
          if (over) return;
          f++; g.clearRect(0, 0, W, H);
          let live = 0;
          for (const p of P) {
            const a = f - p.at; if (a > p.life) continue; live++;
            if (a < 0) continue;
            p.vx *= 1.02; p.x += p.vx + Math.sin(a * .15 + p.at) * .5; p.y += p.vy;
            g.globalAlpha = 1 - a / p.life; g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s);
          }
          live ? requestAnimationFrame(tick) : end();
        };
        requestAnimationFrame(tick);
        setTimeout(end, 2600);
      });
    }
  };
  const io = "IntersectionObserver" in window && new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });

  // headline words land one after another
  document.querySelectorAll(".xp-hero h1[data-split]").forEach(h => {
    let i = 0;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w.trim()) return f.append(w);
          const s = document.createElement("span"); s.className = "w"; s.style.setProperty("--i", i++); s.textContent = w; f.append(s);
        });
        c.replaceWith(f);
      } else walk(c);
    });
    walk(h);
  });

  const hub = document.getElementById("hub");
  if (hub) hub.innerHTML = PAGES.map((p, i) =>
    `<a class="hub-card rv${p.wide ? " wide" : ""}" href="${p.href}" style="--c:${p.c};--d:${(i % 3) * .07}s">${p.i}<h2 class="display">${p.t}</h2><p>${p.d}</p></a>`).join("");
  XP.reveal();
})();

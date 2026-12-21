(function () {
  const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
  const tip = document.getElementById("tip"), panel = document.getElementById("panel");
  let W = 0, H = 0, DPR = 1;
  const opts = { layout: "web", series: true, related: true, flow: true };
  const cam = { x: 0, y: 0, k: 0.8, tx: 0, ty: 0, tk: 0.8 };

  /* ---------- graph ---------- */
  const nodes = TITLES.map((t, i) => {
    const deg = t.deps.length + t.leadsTo.length;
    let r = t.type === "film" ? 11 + Math.min(11, deg * 0.9) + (t.essential ? 3 : 0) : t.type === "series" ? 10 : 8;
    if (t.group === "related") r = 9 + Math.min(4, deg);
    const a = i * 2.399, d = 30 + Math.sqrt(i) * 40; // golden-angle spiral start
    return { t, r, x: Math.cos(a) * d * 0.2, y: Math.sin(a) * d * 0.2, sx: Math.cos(a) * d, sy: Math.sin(a) * d, vx: 0, vy: 0, a: 0, img: null, color: phaseOf(t).color };
  });
  const N = {}; nodes.forEach(n => (N[n.t.id] = n));
  const edges = [];
  TITLES.forEach(t => (t.deps || []).forEach(([d, note]) => { if (N[d]) edges.push({ s: N[d], d: N[t.id], note, off: Math.random() }); }));
  // related "watch before" links
  TITLES.filter(t => t.before).forEach(t => { if (!t.deps.some(([d]) => d === t.before) && !BY_ID[t.before].deps.some(([d]) => d === t.id)) edges.push({ s: N[t.id], d: N[t.before], note: "Watch before", off: Math.random(), soft: true }); });
  edges.forEach(e => { e.s.deg = (e.s.deg || 0) + 1; e.d.deg = (e.d.deg || 0) + 1; }); // link count, used to pull loners in on phones

  const visible = n => (n.t.group === "related" ? opts.related : true) && (n.t.type === "film" || opts.series);

  /* ---------- posters ---------- */
  function attachImages() {
    nodes.forEach(n => {
      const src = Posters.get(n.t.id);
      if (src && !n.img) { const im = new Image(); im.onload = () => (n.img = im); im.src = src; }
    });
  }
  Posters.onLoad(attachImages);
  attachImages();
  Posters.load();

  /* ---------- layout targets ---------- */
  const xOf = y => (y < 2008 ? (y - 2008) * 55 : (y - 2008) * 150) - 1300;
  const dnum = iso => { const [y, m, d] = iso.split("-").map(Number); return y + ((m - 1) + (d - 1) / 30) / 12; };
  function targets() {
    const vis = nodes.filter(visible);
    if (opts.layout === "timeline") {
      const lanes = { film: 0, series: 170, special: 230, related: -210 };
      const lastX = {};
      [...vis].sort((a, b) => a.t.release.localeCompare(b.t.release)).forEach(n => {
        const lane = n.t.group === "related" ? "related" : n.t.type;
        const x = xOf(dnum(n.t.release));
        // stagger vertically when crowded
        const key = lane;
        const prev = lastX[key];
        let row = 0;
        if (prev && x - prev.x < 60) row = (prev.row + 1) % 3;
        lastX[key] = { x, row };
        n.gx = x; n.gy = lanes[lane] + (row - 1) * (lane === "film" ? 62 : 48);
      });
    } else if (opts.layout === "story") {
      const seq = vis.filter(n => n.t.group === "mcu").sort((a, b) => a.t.chrono - b.t.chrono);
      seq.forEach((n, i) => { n.gx = (i - seq.length / 2) * 74; n.gy = (n.t.type === "film" ? 0 : 120) + (i % 2 ? 26 : -26); });
      const used = {};
      vis.filter(n => n.t.group === "related").sort((a, b) => a.t.release.localeCompare(b.t.release)).forEach(n => {
        const tgt = N[n.t.before];
        const k = n.t.before; used[k] = (used[k] || 0) + 1;
        n.gx = (tgt.gx ?? 0) - 10 - (used[k] - 1) * 8 * ((used[k] % 2) ? 1 : -1);
        n.gy = -170 - used[k] * 46;
      });
    } else nodes.forEach(n => { n.gx = n.gy = undefined; });
  }

  /* ---------- simulation ---------- */
  let heat = 1;
  function step() {
    const vis = nodes.filter(visible);
    const fixed = opts.layout !== "web";
    const tall = H > W * 1.15;
    // phones get a tighter web: less push between titles, shorter links
    const rep = fixed ? 260 : tall ? 1900 : 3400;
    for (let i = 0; i < vis.length; i++) {
      const a = vis[i];
      for (let j = i + 1; j < vis.length; j++) {
        const b = vis[j];
        let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy + 0.01;
        const min = a.r + b.r + 14;
        let f = rep / d2;
        if (d2 < min * min) f += (min - Math.sqrt(d2)) * 0.06;
        const d = Math.sqrt(d2); dx /= d; dy /= d;
        a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
      }
    }
    if (!fixed) {
      edges.forEach(e => {
        if (!visible(e.s) || !visible(e.d)) return;
        const dx = e.d.x - e.s.x, dy = e.d.y - e.s.y, d = Math.hypot(dx, dy) || 1;
        const L = tall ? (e.soft ? 120 : 100) : (e.soft ? 170 : 140), f = (d - L) * (e.soft ? 0.004 : 0.008);
        e.s.vx += dx / d * f; e.s.vy += dy / d * f; e.d.vx -= dx / d * f; e.d.vy -= dy / d * f;
      });
      // gentle pull: older titles drift left and newer right, like a timeline web.
      // On tall portrait screens (phones) the time axis runs top → bottom instead, so the web fills the screen.
      if (tall) {
        // phones: place titles top → bottom by release ORDER (even spacing, no long empty tail for
        // the sparse late-90s/2000s years) and keep the web inside a phone-shaped area
        const order = [...vis].sort((a, b) => dnum(a.t.release) - dnum(b.t.release));
        const span = Math.max(520, order.length * 11), half = span * 0.33;
        order.forEach((n, i) => {
          const tpos = (i / Math.max(1, order.length - 1) - 0.5) * span;
          const lonely = !n.deg;
          n.vy += (tpos - n.y) * (lonely ? 0.006 : 0.0024);
          n.vx += -n.x * (lonely ? 0.006 : 0.0032);
          if (Math.abs(n.x) > half) n.vx -= (n.x - Math.sign(n.x) * half) * 0.03;
        });
      } else {
        vis.forEach(n => {
          const tpos = (dnum(n.t.release) - 2016) * 55;
          n.vx += (tpos - n.x) * 0.0016; n.vy += -n.y * 0.0022;
        });
      }
    } else {
      vis.forEach(n => { n.vx += (n.gx - n.x) * 0.07; n.vy += (n.gy - n.y) * 0.07; });
    }
    vis.forEach(n => {
      if (n === drag.node) { n.vx = n.vy = 0; return; }
      n.vx *= 0.82; n.vy *= 0.82;
      const m = 1 * Math.max(heat, 0.05);
      n.x += n.vx * m; n.y += n.vy * m;
    });
    heat = Math.max(0.05, heat * 0.995);
  }

  /* ---------- interaction state ---------- */
  let hover = null, selected = null, chainSet = null, downSet = null;
  function ancestors(n, acc = new Set()) {
    n.t.deps.forEach(([d]) => { const p = N[d]; if (p && visible(p) && !acc.has(p)) { acc.add(p); ancestors(p, acc); } });
    if (n.t.before === undefined) TITLES.filter(t => t.before === n.t.id).forEach(t => { const p = N[t.id]; if (visible(p) && !acc.has(p)) { acc.add(p); ancestors(p, acc); } });
    return acc;
  }
  function focusSets(n) {
    if (!n) { chainSet = downSet = null; return; }
    chainSet = ancestors(n);
    downSet = new Set(n.t.leadsTo.map(([id]) => N[id]).filter(visible));
    if (n.t.before) downSet.add(N[n.t.before]);
  }

  /* ---------- stars ---------- */
  const stars = Array.from({ length: 260 }, () => ({ x: Math.random() * 4000 - 2000, y: Math.random() * 3000 - 1500, z: Math.random() * 0.8 + 0.1, s: Math.random() * 1.4 + 0.3, p: Math.random() * 6 }));

  /* ---------- drawing ---------- */
  function resize() {
    DPR = window.devicePixelRatio || 1;
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = W * DPR; cv.height = H * DPR;
  }
  let wasTall = null;
  window.addEventListener("resize", () => {
    resize();
    // phone rotated: let the web re-settle along the new axis, then re-fit
    const tall = H > W * 1.15;
    if (wasTall !== null && tall !== wasTall && opts.layout === "web") { heat = 1; setTimeout(() => { if (!selected) fit(); }, 1500); }
    wasTall = tall;
  });
  resize();
  wasTall = H > W * 1.15;

  const toScreen = (x, y) => [(x - cam.x) * cam.k + W / 2, (y - cam.y) * cam.k + H / 2];
  const toWorld = (sx, sy) => [(sx - W / 2) / cam.k + cam.x, (sy - H / 2) / cam.k + cam.y];
  const ctrlPt = e => { const mx = (e.s.x + e.d.x) / 2, my = (e.s.y + e.d.y) / 2, dx = e.d.x - e.s.x, dy = e.d.y - e.s.y; return [mx - dy * 0.18, my + dx * 0.18]; };
  const qpt = (e, c, t) => [(1 - t) ** 2 * e.s.x + 2 * (1 - t) * t * c[0] + t * t * e.d.x, (1 - t) ** 2 * e.s.y + 2 * (1 - t) * t * c[1] + t * t * e.d.y];

  let time = 0;
  function draw() {
    time += 1 / 60;
    if (follow && time < followUntil) {
      const I = insets(false);
      cam.tx = follow.x - (I.left - I.right) / 2 / cam.tk;
      cam.ty = follow.y - (I.top - I.bottom) / 2 / cam.tk;
    } else follow = null;
    cam.x += (cam.tx - cam.x) * 0.12; cam.y += (cam.ty - cam.y) * 0.12; cam.k += (cam.tk - cam.k) * 0.12;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const g = ctx.createRadialGradient(W * .3, H * .2, 0, W * .5, H * .5, Math.max(W, H));
    const light = document.documentElement.dataset.theme === "light";
    if (light) { g.addColorStop(0, "#f1eeff"); g.addColorStop(.5, "#f4f5f9"); g.addColorStop(1, "#e6e9f2"); }
    else { g.addColorStop(0, "#141128"); g.addColorStop(.5, "#0a0b14"); g.addColorStop(1, "#05060a"); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // stars (parallax)
    stars.forEach(s => {
      const x = ((s.x - cam.x * s.z) % W + W * 1.5) % W, y = ((s.y - cam.y * s.z) % H + H * 1.5) % H;
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * 1.5 + s.p);
      ctx.fillStyle = light ? "#7d86b8" : "#cfd6ff"; ctx.fillRect(x, y, s.s, s.s);
    });
    ctx.globalAlpha = 1;

    const focus = selected || hover;
    ctx.setTransform(DPR * cam.k, 0, 0, DPR * cam.k, DPR * (W / 2 - cam.x * cam.k), DPR * (H / 2 - cam.y * cam.k));

    // timeline guides
    if (opts.layout === "timeline") {
      ctx.font = `${13 / cam.k}px Inter, sans-serif`; ctx.textAlign = "center";
      const fs = Math.min(13 / cam.k, 34);
      ctx.font = `${fs}px Inter, sans-serif`;
      for (let y = 1998; y <= 2028; y++) {
        const x = xOf(y);
        if (y < 2008 && y % 3 !== 2) continue;
        if (y >= 2008 && cam.k < 0.35 && y % 2) continue;
        ctx.strokeStyle = light ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.05)"; ctx.lineWidth = 1 / cam.k;
        ctx.beginPath(); ctx.moveTo(x, -420); ctx.lineTo(x, 380); ctx.stroke();
        ctx.fillStyle = y === TODAY.getFullYear() ? (light ? "#a77800" : "#f5c518") : (light ? "rgba(0,0,0,.45)" : "rgba(255,255,255,.3)");
        ctx.fillText(y, x, -430);
      }
      const nx = xOf(dnum(TODAY.toISOString().slice(0, 10)));
      ctx.strokeStyle = "rgba(245,197,24,.6)"; ctx.setLineDash([6 / cam.k, 6 / cam.k]);
      ctx.beginPath(); ctx.moveTo(nx, -420); ctx.lineTo(nx, 380); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = light ? "#a77800" : "#f5c518"; ctx.fillText("TODAY", nx, 400);
      ctx.textAlign = "left"; ctx.fillStyle = light ? "rgba(0,0,0,.45)" : "rgba(255,255,255,.35)";
      const lx = xOf(1998) - 30;
      [["MULTIVERSE / LEGACY", -210], ["MCU FILMS", 0], ["MCU SERIES", 170], ["SPECIALS", 230]].forEach(([l, y]) => { ctx.textAlign = "right"; ctx.fillText(l, lx, y + 4); });
    }

    // edges
    edges.forEach(e => {
      if (!visible(e.s) || !visible(e.d)) return;
      const c = ctrlPt(e);
      let alpha = light ? 0.3 : 0.16, width = 1.2;
      let col = e.s.color;
      if (focus) {
        const inChain = (e.d === focus && chainSet && chainSet.has(e.s)) || (chainSet && chainSet.has(e.s) && chainSet.has(e.d)) || (e.s === focus && downSet && downSet.has(e.d));
        if (inChain) { alpha = 0.85; width = 2.4; if (e.s === focus) col = light ? "#13151d" : "#ffffff"; }
        else alpha = 0.04;
      }
      ctx.strokeStyle = col; ctx.globalAlpha = alpha; ctx.lineWidth = width / Math.sqrt(cam.k);
      if (e.soft) ctx.setLineDash([5, 6]);
      ctx.beginPath(); ctx.moveTo(e.s.x, e.s.y); ctx.quadraticCurveTo(c[0], c[1], e.d.x, e.d.y); ctx.stroke();
      ctx.setLineDash([]);
      if (opts.flow && alpha > 0.1) {
        const sp = focus ? 0.45 : 0.22;
        const count = focus ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const tt = (time * sp + e.off + i / count) % 1;
          const [px, py] = qpt(e, c, tt);
          ctx.globalAlpha = Math.min(1, alpha * 1.6) * Math.sin(tt * Math.PI);
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(px, py, (focus ? 3.2 : 2.2) / Math.sqrt(cam.k), 0, 7); ctx.fill();
        }
      }
    });
    ctx.globalAlpha = 1;

    // nodes
    const ordered = nodes.filter(visible).sort((a, b) => (a === focus) - (b === focus));
    ordered.forEach(n => {
      n.a = Math.min(1, n.a + 0.03);
      if (n.a <= 0) return;
      let alpha = n.a;
      const lit = !focus || n === focus || (chainSet && chainSet.has(n)) || (downSet && downSet.has(n));
      if (!lit) alpha *= 0.18;
      const st = statusOf(n.t).key;
      const pulse = st !== "released" ? 1 + 0.08 * Math.sin(time * 4) : 1;
      const r = n.r * pulse * (n === focus ? 1.35 : 1) * (0.4 + 0.6 * n.a);
      ctx.globalAlpha = alpha;
      // glow
      if (lit && (n === focus || n.t.essential)) {
        const gr = ctx.createRadialGradient(n.x, n.y, r * .6, n.x, n.y, r * 2.4);
        gr.addColorStop(0, n.color + "66"); gr.addColorStop(1, n.color + "00");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(n.x, n.y, r * 2.4, 0, 7); ctx.fill();
      }
      // body
      ctx.save();
      ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 7); ctx.closePath();
      ctx.fillStyle = "#11131c"; ctx.fill(); ctx.clip();
      if (n.img) {
        const iw = n.img.naturalWidth, ih = n.img.naturalHeight, s = Math.min(iw, ih);
        ctx.drawImage(n.img, (iw - s) / 2, Math.max(0, (ih - s) * 0.15), s, s, n.x - r, n.y - r, r * 2, r * 2);
      } else {
        ctx.fillStyle = n.color + "55"; ctx.fillRect(n.x - r, n.y - r, r * 2, r * 2);
        ctx.fillStyle = "#fff"; ctx.font = `700 ${r * 0.8}px "Bebas Neue", Impact, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(n.t.title.replace(/^(The|Captain America:|Avengers:|Spider-Man:)\s*/, "").slice(0, 3).toUpperCase(), n.x, n.y + 1);
      }
      ctx.restore();
      ctx.lineWidth = (n === focus ? 3.5 : 2.2) / Math.sqrt(cam.k);
      ctx.strokeStyle = n.color;
      if (n.t.type !== "film") ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (Watched.has(n.t.id)) { ctx.fillStyle = "#2fbf71"; ctx.beginPath(); ctx.arc(n.x + r * .72, n.y - r * .72, 4.5 / Math.sqrt(cam.k), 0, 7); ctx.fill(); }
      // label
      const showLabel = n === focus || (focus && lit) || (!focus && (cam.k > 1.05 || (cam.k > 0.6 && n.t.essential && n.t.type === "film")));
      if (showLabel) {
        const fs = (n === focus ? 14 : 11.5) / cam.k;
        ctx.font = `${n === focus ? 700 : 600} ${fs}px Inter, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "top";
        const label = n.t.title.length > 30 ? n.t.title.slice(0, 28) + "…" : n.t.title;
        ctx.lineWidth = 3.5 / cam.k; ctx.strokeStyle = light ? "rgba(255,255,255,.92)" : "rgba(5,6,10,.9)"; ctx.strokeText(label, n.x, n.y + r + 4 / cam.k);
        ctx.fillStyle = light ? "#13151d" : "#eef0f6"; ctx.fillText(label, n.x, n.y + r + 4 / cam.k);
      }
    });
    ctx.globalAlpha = 1;
  }

  function loop() { step(); draw(); requestAnimationFrame(loop); }

  /* ---------- camera helpers ---------- */
  function fit() {
    follow = null;
    const vis = nodes.filter(visible);
    if (!vis.length) return;
    const pos = n => opts.layout === "web" ? [n.x, n.y] : [n.gx, n.gy];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    vis.forEach(n => { const [x, y] = pos(n); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    const pad = W > 760 ? 70 : 30;
    const I = insets(true);
    const aw = Math.max(160, W - I.left - I.right), ah = Math.max(160, H - I.top - I.bottom);
    const k = Math.max(0.12, Math.min(1.4, Math.min(aw / (x1 - x0 + pad * 2), ah / (y1 - y0 + pad * 2))));
    cam.tk = k;
    cam.tx = (x0 + x1) / 2 - (I.left - I.right) / 2 / k;
    cam.ty = (y0 + y1) / 2 - (I.top - I.bottom) / 2 / k;
    // phones: a timeline squeezed to the screen width is unreadable, so zoom in and start at its left end (swipe to scroll)
    if (MOBILE() && opts.layout !== "web") {
      const kk = Math.max(0.45, Math.min(0.8, ah / (y1 - y0 + pad * 2)));
      cam.tk = kk;
      cam.tx = x0 - pad + W / 2 / kk;
      cam.ty = (y0 + y1) / 2 - (I.top - I.bottom) / 2 / kk;
    }
  }
  /* screen space covered by the HUD and the details panel (px) */
  const MOBILE = () => W <= 760;
  const hudEl = document.querySelector(".hud");
  function insets(withHud) {
    const open = panel.classList.contains("open");
    if (MOBILE()) return { left: 0, right: 0, top: hudEl.offsetHeight + 12, bottom: open ? panel.offsetHeight + 12 : 12 };
    return { left: withHud && W > 900 ? 370 : 0, right: open ? 390 : 0, top: 0, bottom: 0 };
  }
  let follow = null, followUntil = 0;
  const centerOn = n => { cam.tk = Math.max(cam.tk, W <= 760 ? 0.75 : 0.9); follow = n; followUntil = Infinity; }; // keeps following until the user pans or zooms

  /* ---------- panel ---------- */
  function openPanel(n) {
    selected = n; focusSets(n);
    const t = n.t, ph = phaseOf(t), st = statusOf(t);
    const chain = [...chainSet].sort((a, b) => {
      const ka = a.t.group === "mcu" ? a.t.chrono : BY_ID[a.t.before].chrono - 0.5;
      const kb = b.t.group === "mcu" ? b.t.chrono : BY_ID[b.t.before].chrono - 0.5;
      return ka - kb || a.t.release.localeCompare(b.t.release);
    });
    const row = m => `<button data-node="${m.t.id}"><span class="dot" style="background:${m.color}"></span>${esc(m.t.title)} <span style="color:var(--dim);margin-left:auto">${year(m.t.release)}</span></button>`;
    panel.innerHTML = `
      <button class="m-close" data-closep aria-label="Close">✕</button>
      ${posterHTML(t)}
      <div class="p-head" data-sheet>
        ${posterHTML(t, "p-thumb")}
        <div class="p-headtext">
          <div class="m-kicker" style="color:${ph.color}">${typeLabel(t)} · ${t.group === "related" ? esc(t.universe) : ph.name}</div>
          <h3 class="display">${esc(t.title)}</h3>
          <small>${year(t.release)} · ${fmtRuntime(t.runtime, t)} · <span class="more">Details ▲</span><span class="less">Show map ▼</span></small>
        </div>
      </div>
      <div class="pbody">
        <div class="m-kicker" style="color:${ph.color}">${typeLabel(t)} · ${t.group === "related" ? esc(t.universe) : ph.name}</div>
        <h2 class="display">${esc(t.title)}</h2>
        <div class="facts">
          <div class="fact"><span>Released</span><b>${fmtDate(t.release)}</b></div>
          <div class="fact"><span>Runtime</span><b>${fmtRuntime(t.runtime, t)}</b></div>
          <div class="fact"><span>Story set in</span><b>${esc(t.setting)}</b></div>
          <div class="fact"><span>${t.box ? "Box office" : "Status"}</span><b>${t.box || (st.key === "released" ? st.label : st.key === "upcoming" ? "Expected" : "In theaters")}</b></div>
        </div>
        <p>${esc(t.synopsis)}</p>
        ${chain.length ? `<h4>Watch first — ${chain.length} title${chain.length > 1 ? "s" : ""} in its chain</h4><div class="chain">${chain.map(row).join("")}</div>` : `<h4>Watch first</h4><p style="color:var(--muted)">Nothing — a perfect starting point.</p>`}
        ${downSet.size ? `<h4>Leads into</h4><div class="chain">${[...downSet].sort((a, b) => a.t.release.localeCompare(b.t.release)).map(row).join("")}</div>` : ""}
        <div class="m-actions">
          <a class="btn primary" href="index.html#${t.id}">Full details</a>
          <a class="btn" href="${wikiURL(t)}" target="_blank" rel="noopener">Wikipedia ↗</a>
        </div>
      </div>`;
    refreshPosters(panel);
    panel.classList.add("open");
    history.replaceState(null, "", "#" + t.id);
  }
  function closePanel() { selected = null; follow = null; focusSets(hover); panel.classList.remove("open", "full"); history.replaceState(null, "", location.pathname); }
  panel.addEventListener("click", e => {
    if (e.target.closest("[data-closep]")) return closePanel();
    if (e.target.closest("[data-sheet]")) { panel.classList.toggle("full"); panel.scrollTop = 0; if (selected) centerOn(selected); return; }
    const b = e.target.closest("[data-node]");
    if (b) { const n = N[b.dataset.node]; openPanel(n); centerOn(n); }
  });

  /* ---------- pointer ---------- */
  const drag = { on: false, node: null, sx: 0, sy: 0, moved: false };
  function pick(sx, sy) {
    const [x, y] = toWorld(sx, sy);
    let best = null, bd = Infinity;
    nodes.filter(visible).forEach(n => { const d = Math.hypot(n.x - x, n.y - y); if (d < n.r + 4 / cam.k && d < bd) { bd = d; best = n; } });
    return best;
  }
  /* two-finger pinch zoom (touch) */
  const pts = new Map(); let pinch = null;
  const pdist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  cv.addEventListener("pointerdown", e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      drag.on = false; drag.node = null; drag.moved = true; follow = null;
      const [a, b] = [...pts.values()], r = cv.getBoundingClientRect();
      pinch = { d: pdist(), k: cam.k, mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top };
      pinch.w = toWorld(pinch.mx, pinch.my);
      return;
    }
    const r = cv.getBoundingClientRect();
    drag.on = true; drag.moved = false; drag.sx = e.clientX; drag.sy = e.clientY;
    drag.node = pick(e.clientX - r.left, e.clientY - r.top);
    cv.setPointerCapture(e.pointerId); cv.classList.add("dragging");
  });
  cv.addEventListener("pointermove", e => {
    if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) {
      const k = Math.max(0.12, Math.min(3, pinch.k * pdist() / pinch.d));
      cam.k = cam.tk = k;
      cam.tx = cam.x = pinch.w[0] - (pinch.mx - W / 2) / k; cam.ty = cam.y = pinch.w[1] - (pinch.my - H / 2) / k;
      return;
    }
    const r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
    if (drag.on) {
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      if (drag.node) { const [x, y] = toWorld(sx, sy); drag.node.x = x; drag.node.y = y; heat = Math.max(heat, 0.3); }
      else { cam.tx -= dx / cam.k; cam.ty -= dy / cam.k; cam.x = cam.tx; cam.y = cam.ty; }
      drag.sx = e.clientX; drag.sy = e.clientY;
      return;
    }
    const n = pick(sx, sy);
    if (n !== hover) { hover = n; if (!selected) focusSets(n); }
    cv.classList.toggle("hovering", !!n);
    if (n) {
      const t = n.t;
      tip.style.display = "block";
      tip.innerHTML = `<b>${esc(t.title)}</b><span>${year(t.release)} · ${typeLabel(t)} · ${fmtRuntime(t.runtime, t)} · builds on ${t.deps.length}, leads to ${t.leadsTo.length}</span>`;
      tip.style.left = Math.min(sx + 16, W - 270) + "px"; tip.style.top = sy + 16 + "px";
    } else tip.style.display = "none";
  });
  const endPt = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  cv.addEventListener("pointercancel", e => { endPt(e); drag.on = false; drag.node = null; });
  cv.addEventListener("pointerup", e => {
    const wasPinch = pts.size > 1 || pinch;
    endPt(e);
    cv.classList.remove("dragging");
    if (wasPinch) { drag.on = false; drag.node = null; return; }
    if (!drag.moved) {
      if (drag.node) openPanel(drag.node); else if (selected) closePanel();
    }
    drag.on = false; drag.node = null;
  });
  cv.addEventListener("pointerleave", () => { tip.style.display = "none"; hover = null; if (!selected) focusSets(null); });
  cv.addEventListener("wheel", e => {
    e.preventDefault();
    const r = cv.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
    const [wx, wy] = toWorld(sx, sy);
    const k = Math.max(0.12, Math.min(3, cam.tk * Math.exp(-e.deltaY * 0.0015)));
    cam.tk = k; cam.k = k;
    cam.tx = cam.x = wx - (sx - W / 2) / k; cam.ty = cam.y = wy - (sy - H / 2) / k;
  }, { passive: false });
  document.getElementById("zin").onclick = () => (cam.tk = Math.min(3, cam.tk * 1.3));
  document.getElementById("zout").onclick = () => (cam.tk = Math.max(0.12, cam.tk / 1.3));
  document.getElementById("zfit").onclick = fit;

  /* ---------- controls ---------- */
  function setLayout(v) {
    opts.layout = v; heat = 1;
    document.querySelectorAll("#layoutSeg button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
    targets();
    setTimeout(fit, v === "web" ? 900 : 50);
  }
  document.querySelectorAll("#layoutSeg button").forEach(b => (b.onclick = () => setLayout(b.dataset.v)));
  document.querySelectorAll("[data-f]").forEach(b => (b.onclick = () => {
    const f = b.dataset.f; opts[f] = !opts[f]; b.classList.toggle("on", opts[f]);
    nodes.forEach(n => { if (!visible(n)) n.a = 0; });
    if (selected && !visible(selected)) closePanel(); else if (selected) openPanel(selected);
    heat = 1; targets(); setTimeout(fit, 400);
  }));
  const dl = document.getElementById("titles");
  dl.innerHTML = TITLES.map(t => `<option value="${esc(t.title)}">`).join("");
  document.getElementById("find").addEventListener("change", e => {
    const v = e.target.value.trim().toLowerCase();
    const t = TITLES.find(x => x.title.toLowerCase() === v) || TITLES.find(x => x.title.toLowerCase().includes(v));
    if (t) { const n = N[t.id]; if (!visible(n)) { opts.series = opts.related = true; document.querySelectorAll("[data-f=series],[data-f=related]").forEach(b => b.classList.add("on")); } openPanel(n); centerOn(n); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closePanel(); });

  // legend
  document.getElementById("legend").innerHTML =
    [1, 2, 3, 4, 5, 6, 0].map(p => `<div><i style="background:${PHASES[p].color}"></i>${PHASES[p].name}</div>`).join("") +
    `<div><i style="border:2px dashed #9aa1b4;background:none"></i>Series / special</div>` +
    `<div><span class="ln" style="background:#9aa1b4"></span>Builds on (story link)</div>` +
    `<div><span class="ln" style="background:repeating-linear-gradient(90deg,#9aa1b4 0 4px,transparent 4px 8px)"></span>Watch before (multiverse)</div>`;

  /* ---------- intro: burst out from the centre ---------- */
  nodes.forEach((n, i) => { n.x = n.sx * 0.05; n.y = n.sy * 0.05; n.vx = n.sx * 0.08; n.vy = n.sy * 0.08; n.a = -i * 0.012; });
  cam.k = cam.tk = 0.35;
  // re-fit a few times while the burst settles (unless the user has moved the camera)
  let userMoved = false;
  ["pointerdown", "wheel"].forEach(ev => cv.addEventListener(ev, () => { userMoved = true; follow = null; }));
  [1200, 2600, 4500, 7000].forEach(ms => setTimeout(() => { if (!userMoved && !selected) fit(); }, ms));
  const hashId = location.hash.slice(1);
  if (N[hashId]) setTimeout(() => { openPanel(N[hashId]); centerOn(N[hashId]); }, 2000);
  // debug handle: MAP.tick(n) advances the animation n frames (useful when the tab is in the background)
  window.MAP = { N, cam, opts, tick: n => { for (let i = 0; i < n; i++) { step(); draw(); } } };
  loop();
})();

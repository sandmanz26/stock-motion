(() => {
  const paints = ["--ink", "--hot", "#ffc93c", "#f7f3ff", "#1f8a70"];
  const names = ["Dark", "Main", "Yellow", "White", "Green"];
  const MOST = 90; // drops kept on the water
  const POINTS = 90000; // finer than this and the lines are thinner than a pixel
  const $ = (id) => document.getElementById(id);
  const view = $("view");
  const g = view.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, dpr;
  let drops = []; // { c: paint, p: [x, y, x, y, …] }, the newest on top
  let total = 0;
  let pick = 1;
  let grow = null;
  let jobs = []; // things that happen by themselves: opening drops, the big comb
  let dirty = true;
  let colour = [];
  const tint = () => { const s = getComputedStyle(document.documentElement); colour = paints.map((c) => (c[0] === "#" ? SM.c(c) : s.getPropertyValue(c).trim())); tabs.forEach((b, i) => (b.style.background = colour[i])); dirty = true; };

  // a new drop pushes everything else outward without squeezing it: areas stay the same
  function press(x, y, r2) {
    for (const d of drops) {
      const p = d.p;
      for (let i = 0; i < p.length; i += 2) {
        const dx = p[i] - x;
        const dy = p[i + 1] - y;
        const k = Math.sqrt(1 + r2 / (dx * dx + dy * dy + 0.01));
        p[i] = x + dx * k;
        p[i + 1] = y + dy * k;
      }
    }
    dirty = true;
  }
  function start(x, y, c) {
    const p = [];
    for (let i = 0; i < 72; i++) p.push(x + Math.cos((i / 72) * 6.2832) * 2, y + Math.sin((i / 72) * 6.2832) * 2);
    press(x, y, 4);
    drops.push({ c, p });
    if (drops.length > MOST) drops.shift();
    return { x, y, r: 2 };
  }
  function swell(d, r) { if (r > d.r) { press(d.x, d.y, r * r - d.r * d.r); d.r = r; } }

  // a tooth of the comb drags the paint near it along
  function pull(ax, ay, bx, by, wide) {
    const l = Math.hypot(bx - ax, by - ay);
    if (!l || full) return;
    const steps = Math.ceil(l / (wide * 0.35));
    const mx = (bx - ax) / steps;
    const my = (by - ay) / steps;
    const w2 = wide * wide;
    for (let s = 0; s < steps; s++) {
      const x = ax + mx * s;
      const y = ay + my * s;
      for (const d of drops) {
        const p = d.p;
        for (let i = 0; i < p.length; i += 2) {
          const dx = p[i] - x;
          const dy = p[i + 1] - y;
          const q = (dx * dx + dy * dy) / w2;
          if (q > 9) continue;
          const f = Math.exp(-q) * Math.min(1, SM.a);
          p[i] += mx * f;
          p[i + 1] += my * f;
        }
      }
    }
    dirty = true;
  }
  // add points where an edge has been stretched, so curves stay smooth
  let full = false;
  function refine() {
    total = drops.reduce((s, d) => s + d.p.length / 2, 0);
    if (full !== total > POINTS) {
      full = !full;
      $("comb").disabled = full;
      $("title").textContent = full ? "Too fine to comb. Save it or clear it" : "Tap to drop, drag to comb";
    }
    if (total > POINTS * 1.5) return;
    for (const d of drops) {
      const p = d.p;
      let out = null;
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length;
        const away = (p[i] < -60 && p[j] < -60) || (p[i] > W + 60 && p[j] > W + 60) || (p[i + 1] < -60 && p[j + 1] < -60) || (p[i + 1] > H + 60 && p[j + 1] > H + 60);
        const long = Math.abs(p[j] - p[i]) + Math.abs(p[j + 1] - p[i + 1]);
        const split = long > (away ? 60 : 9);
        const spare = long < 1.6 && i % 4 === 0 && p.length > 60; // squeezed together: every other point can go
        if ((split || spare) && !out) out = p.slice(0, i);
        if (out && !spare) { out.push(p[i], p[i + 1]); if (split) out.push((p[i] + p[j]) / 2, (p[i + 1] + p[j + 1]) / 2); }
      }
      if (out) d.p = out;
    }
  }
  // the whole sheet at once: many teeth going one way, then the other
  function comb(k, across) {
    const gap = Math.max(46, Math.min(W, H) * 0.1);
    const size = across ? H : W;
    const n = Math.ceil(size / gap) + 1;
    for (const d of drops) {
      const p = d.p;
      for (let i = 0; i < p.length; i += 2) {
        const v = across ? p[i + 1] : p[i];
        const t = v / gap;
        const near = Math.abs(t - Math.round(t)) * gap;
        const way = Math.round(t) % 2 ? 1 : -1;
        const f = Math.exp(-near / (gap * 0.16)) * way * k;
        if (Math.round(t) > -2 && Math.round(t) < n + 1) { if (across) p[i] += f; else p[i + 1] += f; }
      }
    }
    dirty = true;
  }

  function paint(c, w, h, k) {
    c.setTransform(k, 0, 0, k, 0, 0);
    c.fillStyle = colour[3];
    c.fillRect(0, 0, w, h);
    for (const d of drops) {
      const p = d.p;
      c.fillStyle = colour[d.c];
      c.beginPath();
      c.moveTo(p[0], p[1]);
      for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
      c.fill();
    }
  }
  let before = 0;
  function tick(t) {
    const dt = Math.min(0.05, (t - before) / 1000) * SM.speed;
    before = t;
    if (grow && !grow.comb) { // hold to let more paint run out
      grow.t += dt;
      swell(grow.d, Math.min(Math.min(W, H) * 0.3, 14 + 95 * grow.t ** 0.7));
    }
    if (jobs.length && jobs[0](still ? 9 : dt)) jobs.shift();
    if (dirty) { refine(); paint(g, W, H, dpr); dirty = false; }
    requestAnimationFrame(tick);
  }
  const later = (x, y, r, c) => { let d; let k = 0; return (dt) => { d = d || start(x * W, y * H, c); k = Math.min(1, k + dt * 5); swell(d, 2 + (r * Math.sqrt(W * H) - 2) * (1 - (1 - k) ** 2)); return k === 1; }; };
  const sweep = (across, much) => { let k = 0; return (dt) => { const was = k; k = Math.min(1, k + dt * 1.3); const e = (v) => v * v * (3 - 2 * v); comb((e(k) - e(was)) * much * SM.a, across); return k === 1; }; };

  view.addEventListener("pointerdown", (e) => {
    if (grow || e.button) return;
    jobs = [];
    view.setPointerCapture(e.pointerId);
    const r = view.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    grow = { id: e.pointerId, x, y, x0: x, y0: y, t: 0, wait: true, comb: true };
    const mine = grow;
    setTimeout(() => { if (grow === mine && mine.wait) drip(mine); }, 130); // not moving: it is a drop
  });
  function drip(m) { m.wait = false; m.comb = false; m.d = start(m.x, m.y, pick); }
  view.addEventListener("pointermove", (e) => {
    if (grow?.id !== e.pointerId || !grow.comb) return;
    const r = view.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (grow.wait && Math.hypot(x - grow.x0, y - grow.y0) < 6) return;
    grow.wait = false;
    pull(grow.x, grow.y, x, y, Math.max(20, Math.min(W, H) * 0.045) * (0.6 + 0.4 * SM.a));
    grow.x = x;
    grow.y = y;
  });
  const drop = (e) => {
    if (grow?.id !== e.pointerId) return;
    const m = grow;
    grow = null;
    if (m.wait && e.type === "pointerup") jobs.push(later(m.x / W, m.y / H, 0.05, pick)); // a quick tap
  };
  view.addEventListener("pointerup", drop);
  view.addEventListener("pointercancel", drop);

  const tabs = paints.map((_, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", names[i] + " paint");
    b.setAttribute("aria-pressed", i === pick);
    b.addEventListener("click", () => { pick = i; tabs.forEach((c, k) => c.setAttribute("aria-pressed", k === i)); });
    return $("inks").appendChild(b);
  });
  let way = true;
  $("comb").addEventListener("click", () => { if (jobs.length < 2) jobs.push(sweep(way, Math.min(W, H) * 0.17)); way = !way; });
  $("clear").addEventListener("click", () => { drops = []; jobs = []; dirty = true; $("clear").blur(); });
  $("save").addEventListener("click", () => {
    const c = document.createElement("canvas");
    const k = Math.max(dpr, 2400 / Math.max(W, H));
    c.width = Math.round(W * k);
    c.height = Math.round(H * k);
    paint(c.getContext("2d"), W, H, k);
    c.toBlob((b) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = "marble-paper.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/png");
  });
  addEventListener("keydown", (e) => { // without a pointer: Enter or Space on the page drops paint somewhere
    if ((e.key !== "Enter" && e.key !== " ") || e.target.closest?.("button, a") || e.target !== document.body) return;
    e.preventDefault();
    jobs.push(later(0.15 + Math.random() * 0.7, 0.2 + Math.random() * 0.55, 0.04 + Math.random() * 0.05, pick));
  });

  function size() {
    const w = view.clientWidth;
    const h = view.clientHeight;
    if (!w || !h) return;
    if (W) for (const d of drops) for (let i = 0; i < d.p.length; i += 2) { d.p[i] *= w / W; d.p[i + 1] *= h / H; }
    W = w;
    H = h;
    dpr = Math.min(2, devicePixelRatio || 1);
    view.width = Math.round(W * dpr);
    view.height = Math.round(H * dpr);
    dirty = true;
  }
  size();
  tint();
  // a sheet already under way: rings of paint, then one pass of the comb
  let seed = 11;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 7; i++) {
    const x = 0.12 + 0.76 * ((i * 0.618) % 1);
    const y = 0.2 + 0.6 * r();
    for (let k = 0; k < 4; k++) jobs.push(later(x + (r() - 0.5) * 0.02, y, 0.075 + r() * 0.035, (i + k * (1 + (i % 2))) % 5));
  }
  jobs.push(sweep(true, Math.min(W, H) * 0.24));
  if (still) { while (jobs.length) { jobs.shift()(9); refine(); } dirty = true; }
  else for (let i = 0; i < 16; i++) { jobs.shift()(9); refine(); }
  new ResizeObserver(size).observe(view);
  addEventListener("sm:change", tint);
  requestAnimationFrame((t) => { before = t; tick(t); });
})();

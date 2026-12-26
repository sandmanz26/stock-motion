(() => {
  // r is the radius next to an orange
  const kinds = [
    { t: "Orange", n: "orange", r: 0.95, rp: 4000 },
    { t: "Lime", n: "lime", r: 0.72, rp: 1500 },
    { t: "Mangosteen", n: "mangosteen", r: 0.86, rp: 5000 },
    { t: "Dragon fruit", n: "dragonfruit", r: 1.12, rp: 12000 },
    { t: "Watermelon", n: "watermelon", r: 1.42, rp: 18000 },
    { t: "Coconut", n: "coconut", r: 1.2, rp: 9000 },
  ];
  const $ = (id) => document.getElementById(id);
  const yard = $("yard");
  const crates = [...document.querySelectorAll(".crate")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = [];
  const wall = 20;
  let W, H, R, cl, cr, rim;
  let held = null;
  let awake = false;
  let calm = 0;

  function size() {
    const old = { W, H, R };
    W = yard.clientWidth;
    H = yard.clientHeight;
    R = Math.min(W * 0.105, H * 0.115, 82);
    const cw = Math.min(W * 0.6, R * 7.4);
    const ch = R * 2.6;
    cl = (W - cw) / 2;
    cr = (W + cw) / 2;
    rim = H - ch;
    crates.forEach((c) => { c.style.width = `${cw}px`; c.style.height = `${ch}px`; });
    all.forEach((b) => {
      b.x = b.px = W / 2 + ((b.x - old.W / 2) * R) / old.R;
      b.y = b.py = H - ((old.H - b.y) * R) / old.R;
      fit(b);
    });
  }
  const fit = (b) => { b.r = R * kinds[b.k].r; b.im.style.width = b.im.style.height = `${b.r * 2}px`; };

  function add(k, x, y, vx = 0) {
    const im = new Image();
    im.src = `../assets/img/fr-${kinds[k].n}.webp`;
    im.alt = "";
    yard.insertBefore(im, crates[1]);
    const b = { k, im, x, y, px: x, py: y, vx, vy: 0, a: Math.random() * 0.8 - 0.4, w: 0 };
    fit(b);
    all.push(b);
    if (all.length > 26) {
      const spare = all.findIndex((o) => !inside(o) && o !== held?.b);
      all.splice(spare, 1)[0].im.remove();
    }
    wake();
  }
  const inside = (b) => !b.gone && b.x > cl && b.x < cr && b.y > rim - b.r * 0.4;

  // push a ball out of an upright board
  function board(b, x0, x1) {
    const nx = Math.max(x0, Math.min(x1, b.x));
    const ny = Math.max(rim, Math.min(H, b.y));
    let dx = b.x - nx;
    const dy = b.y - ny;
    let d = Math.hypot(dx, dy);
    if (d >= b.r) return;
    if (d < 0.01) { // the middle got inside the board: leave by the side it came from
      dx = b.px < (x0 + x1) / 2 ? -1 : 1;
      b.x = dx < 0 ? x0 - b.r : x1 + b.r;
      return;
    }
    b.x = nx + (dx / d) * b.r;
    b.y = ny + (dy / d) * b.r;
    b.hit = true;
  }

  const N = 4;
  function step(dt) {
    const h = dt / N;
    for (let s = 0; s < N; s++) {
      for (const b of all) {
        if (held?.b === b) {
          const cap = 3200;
          b.vx = Math.max(-cap, Math.min(cap, (held.x - b.x) * 22));
          b.vy = Math.max(-cap, Math.min(cap, (held.y - b.y) * 22));
        } else b.vy += 2600 * h;
        b.px = b.x;
        b.py = b.y;
        b.x += b.vx * h;
        b.y += b.vy * h;
        b.fall = b.vy;
        b.side = b.vx;
        b.hit = false;
        b.floor = b.edge = false;
      }
      for (let pass = 0; pass < 5; pass++) {
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          const a = all[i];
          const b = all[j];
          if (a.gone || b.gone) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const gap = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 >= gap * gap) continue;
          const d = Math.sqrt(d2) || 1;
          const ma = held?.b === a ? 0.08 : 1 / (a.r * a.r);
          const mb = held?.b === b ? 0.08 : 1 / (b.r * b.r);
          const wa = held?.b === a ? 0.1 : held?.b === b ? 0.9 : ma / (ma + mb);
          const push = (gap - d) / d;
          a.x -= dx * push * wa;
          a.y -= dy * push * wa;
          b.x += dx * push * (1 - wa);
          b.y += dy * push * (1 - wa);
          a.hit = b.hit = true;
        }
        for (const b of all) {
          if (b.gone) continue;
          board(b, cl, cl + wall);
          board(b, cr - wall, cr);
          if (b.x < b.r) { b.x = b.r; b.edge = true; }
          if (b.x > W - b.r) { b.x = W - b.r; b.edge = true; }
          if (b.y > H - b.r) { b.y = H - b.r; b.floor = b.hit = true; }
        }
      }
      for (const b of all) {
        b.vx = (b.x - b.px) / h;
        b.vy = (b.y - b.py) / h;
        const v = Math.hypot(b.vx, b.vy);
        if (v > 3600) { b.vx *= 3600 / v; b.vy *= 3600 / v; }
        if (b.floor && b.fall > 260) b.vy = -b.fall * Math.min(0.85, 0.38 * SM.a);
        if (b.edge) b.vx = -b.side * Math.min(0.9, 0.45 * SM.a);
        if (b.hit) {
          b.vx *= 1 - 1.4 * h;
          b.w += (b.vx / b.r - b.w) * Math.min(1, 14 * h);
          if (v < 14) { b.vx *= 0.8; b.vy *= 0.8; }
        }
        b.a += b.w * h;
      }
    }
  }

  let told = "";
  function render() {
    for (const b of all) b.im.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${b.a}rad)`;
    const n = kinds.map((_, k) => all.filter((b) => b.k === k && inside(b) && b !== held?.b).length);
    const text = n.join();
    if (text === told) return;
    told = text;
    const total = n.reduce((s, c, k) => s + c * kinds[k].rp, 0);
    $("sum").textContent = total ? `Rp ${total.toLocaleString("id-ID")}` : "Nothing yet";
    $("list").textContent = total ? n.map((c, k) => c && `${c} ${kinds[k].t.toLowerCase()}`).filter(Boolean).join(", ") : "Throw some fruit into the crate.";
  }

  let before = 0;
  function tick(t) {
    const dt = Math.min(0.022, Math.max(0.004, (t - before) / 1000));
    before = t;
    const go = dt * SM.speed;
    const parts = Math.ceil(go / 0.022); // short steps, or fast fruit passes through the crate
    for (let i = 0; i < parts; i++) step(go / parts);
    for (let i = all.length - 1; i >= 0; i--) if (all[i].gone && all[i].y > H + all[i].r) all.splice(i, 1)[0].im.remove();
    render();
    calm = held || all.some((b) => Math.hypot(b.vx, b.vy) > 9) ? 0 : calm + dt;
    if (calm > 0.5) awake = false;
    if (awake) requestAnimationFrame(tick);
  }
  function wake() {
    calm = 0;
    if (awake) return;
    awake = true;
    before = performance.now();
    requestAnimationFrame(tick);
  }

  const at = (e) => { const r = yard.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  yard.addEventListener("pointerdown", (e) => {
    const p = at(e);
    const b = all.filter((o) => !o.gone).map((o) => [Math.hypot(o.x - p.x, o.y - p.y) - o.r, o]).filter(([d]) => d < 10).sort((m, n) => m[0] - n[0])[0]?.[1];
    if (!b || held) return;
    held = { b, dx: b.x - p.x, dy: b.y - p.y, x: b.x, y: b.y, id: e.pointerId };
    yard.setPointerCapture(e.pointerId);
    yard.classList.add("held");
    wake();
  });
  yard.addEventListener("pointermove", (e) => {
    if (held?.id !== e.pointerId) return;
    const p = at(e);
    held.x = p.x + held.dx;
    held.y = p.y + held.dy;
  });
  const drop = (e) => {
    if (held?.id !== e.pointerId) return;
    held = null; // it keeps the speed of the hand
    yard.classList.remove("held");
    wake();
  };
  yard.addEventListener("pointerup", drop);
  yard.addEventListener("pointercancel", drop);

  kinds.forEach((f, k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Add ${f.t.toLowerCase()}`);
    b.innerHTML = `<img src="../assets/img/fr-${f.n}.webp" alt="" />${f.t}`;
    b.addEventListener("click", () => add(k, W / 2 + (Math.random() - 0.5) * (cr - cl) * 0.5, -R * 1.5));
    $("adds").appendChild(b);
  });
  $("empty").addEventListener("click", () => {
    crates.forEach((c) => { c.classList.remove("tip"); c.offsetWidth; c.classList.add("tip"); });
    all.filter(inside).forEach((b) => {
      if (held?.b === b) return;
      b.gone = true; // flies up past everything and falls off the page
      b.im.style.zIndex = 6;
      b.vy = -Math.sqrt(2 * 2600 * (b.y - rim + R * (2 + Math.random() * 2)));
      b.vx = (b.x - W / 2) * 1.6 + (Math.random() - 0.5) * 300;
      b.w = b.vx / b.r;
    });
    wake();
  });

  size();
  const start = W < 600 ? [0, 1, 2, 3, 4, 1] : [0, 1, 2, 3, 4, 5, 1, 0, 2, 3];
  start.forEach((k, i) => {
    const left = i % 2 === 0;
    const spread = cl * (0.2 + Math.random() * 0.6);
    add(k, i === 2 ? W / 2 : left ? spread : W - spread, -R * (1.5 + i * 1.7));
  });
  if (still) for (let i = 0; i < 260; i++) step(1 / 60);
  render();
  new ResizeObserver(() => { if (yard.clientWidth !== W || yard.clientHeight !== H) { size(); wake(); } }).observe(yard);
})();

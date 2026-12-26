(() => {
  const LEAN = 1; // how far letters turn and step aside for the pointer; 0 keeps them still
  const names = ["lime", "orange", "coconut", "watermelon", "mangosteen", "dragonfruit"];
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  const $ = (id) => document.getElementById(id);
  const field = $("field");
  const list = $("list");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const found = new Set();
  let W = 0, H = 0, cols = 0, rows = 0, cw, ch;
  let cells = []; // one entry per letter
  let spots = {}; // where each word lies
  let pick = null; // the line being drawn
  let at = null; // keyboard position
  const mouse = { x: -999, y: -999, own: false };

  const slots = Object.fromEntries(names.map((n) => {
    const li = document.createElement("li");
    li.innerHTML = `<img src="../assets/img/fr-${n}.webp" alt="" /><span>${n[0].toUpperCase()}${n.slice(1)}</span>`;
    return [n, list.appendChild(li)];
  }));

  function place() {
    for (let t = 0; t < 400; t++) {
      const g = Array(cols * rows).fill("");
      const out = {};
      const ok = [...names].reverse().every((n) => {
        for (let k = 0; k < 160; k++) {
          const [dx, dy] = dirs[Math.floor(Math.random() * 4)];
          const x = Math.floor(Math.random() * cols);
          const y = Math.floor(Math.random() * rows);
          const ex = x + dx * (n.length - 1);
          const ey = y + dy * (n.length - 1);
          if (ex >= cols || ey >= rows || ey < 0) continue;
          const path = [...n].map((c, i) => [(y + dy * i) * cols + x + dx * i, c]);
          if (path.some(([i, c]) => g[i] && g[i] !== c)) continue;
          path.forEach(([i, c]) => { g[i] = c; });
          out[n] = [x, y, ex, ey];
          return true;
        }
        return false;
      });
      if (ok) return [g.map((c) => c || "aeiounrstlgmcdpwbkfhvy"[Math.floor(Math.random() * 22)]), out];
    }
    return null;
  }

  const cell = (x, y) => cells[y * cols + x];
  const mid = (x, y) => [(x + 0.5) * cw, (y + 0.5) * ch];
  function line([x, y, ex, ey]) {
    const n = Math.max(Math.abs(ex - x), Math.abs(ey - y));
    return Array.from({ length: n + 1 }, (_, i) => cell(x + Math.sign(ex - x) * i, y + Math.sign(ey - y) * i));
  }
  function band(el, [x, y, ex, ey]) {
    const [ax, ay] = mid(x, y);
    const [bx, by] = mid(ex, ey);
    const t = Math.min(cw, ch) * 0.86;
    el.style.width = `${Math.hypot(bx - ax, by - ay) + t}px`;
    el.style.height = `${t}px`;
    el.style.transformOrigin = `${t / 2}px 50%`;
    el.style.transform = `translate(${ax - t / 2}px,${ay - t / 2}px) rotate(${Math.atan2(by - ay, bx - ax)}rad)`;
  }
  const newBand = (l, colour) => {
    const el = document.createElement("div");
    el.className = "band";
    if (colour) el.style.background = `var(--${colour})`;
    field.prepend(el);
    band(el, l);
    return el;
  };

  function build(fresh) {
    const size = clamp(Math.sqrt((W * H) / 165), 29, 92);
    const c = Math.max(4, Math.floor(W / size));
    const r = Math.max(4, Math.floor(H / size));
    if (fresh || c !== cols || r !== rows) {
      [cols, rows] = [c, r];
      const made = place();
      if (!made) return;
      spots = made[1];
      field.replaceChildren();
      cells = made[0].map((ch1, i) => {
        const el = document.createElement("span");
        el.className = "letter";
        el.innerHTML = `<i>${ch1.toUpperCase()}</i>`;
        field.append(el);
        return { el, i, r: 0, x: 0, y: 0 };
      });
      at = null;
      pick = null;
      found.forEach((n) => { newBand(spots[n], n).dataset.word = n; line(spots[n]).forEach((k) => k.el.classList.add("on")); });
    }
    cw = W / cols;
    ch = H / rows;
    cells.forEach((k) => {
      k.hx = (k.i % cols) * cw;
      k.hy = Math.floor(k.i / cols) * ch;
      k.el.style.width = `${cw}px`;
      k.el.style.height = `${ch}px`;
      k.el.style.fontSize = `${Math.min(cw, ch) * 0.56}px`;
      k.el.style.transform = `translate(${k.hx + k.x}px,${k.hy + k.y}px) rotate(${k.r}deg)`;
    });
    field.querySelectorAll("[data-word]").forEach((b) => band(b, spots[b.dataset.word]));
  }

  // the end of the line snaps to straight or diagonal and stays on the grid
  function snap(sx, sy, px, py) {
    const [ax, ay] = mid(sx, sy);
    const a = Math.round(Math.atan2((py - ay) / ch, (px - ax) / cw) / (Math.PI / 4)) * (Math.PI / 4);
    const dx = Math.round(Math.cos(a));
    const dy = Math.round(Math.sin(a));
    let n = Math.max(Math.abs((px - ax) / cw), Math.abs((py - ay) / ch));
    n = Math.round(n);
    while (n && (sx + dx * n < 0 || sx + dx * n >= cols || sy + dy * n < 0 || sy + dy * n >= rows)) n--;
    return [sx, sy, sx + dx * n, sy + dy * n];
  }
  const repaint = () => {
    cells.forEach((k) => k.el.classList.remove("on"));
    found.forEach((n) => line(spots[n]).forEach((k) => k.el.classList.add("on")));
    if (pick) line(pick.l).forEach((k) => k.el.classList.add("on"));
  };
  function start(x, y) {
    pick = { l: [x, y, x, y], x, y };
    pick.el = newBand(pick.l);
    field.append(pick.el);
    cells.forEach((k) => field.append(k.el)); // letters stay above the band
    repaint();
  }
  function extend(l) {
    if (l.join() === pick.l.join()) return;
    pick.l = l;
    band(pick.el, l);
    repaint();
  }
  function finish() {
    const { l, el } = pick;
    pick = null;
    const back = [l[2], l[3], l[0], l[1]].join();
    const hit = names.find((n) => !found.has(n) && [l.join(), back].includes(spots[n].join()));
    if (hit) { el.remove(); got(hit); return; }
    repaint();
    if (still) { el.remove(); return; }
    const t = el.style.transform;
    el.animate([{ transform: t }, { transform: `${t} translateY(7px)` }, { transform: `${t} translateY(-7px)` }, { transform: `${t} scaleX(0)`, opacity: 0.4 }], 320).onfinish = () => el.remove();
  }

  function got(n) {
    found.add(n);
    const b = newBand(spots[n], n);
    b.dataset.word = n;
    repaint();
    const l = line(spots[n]);
    const left = names.length - found.size;
    $("say").textContent = `${n} picked. ${left} left.`;
    $("head").textContent = left ? `${n[0].toUpperCase()}${n.slice(1)} picked. ${left} still hiding.` : "All six picked. Breakfast is ready.";
    $("help").textContent = left ? "Find one for me" : "Hide them again";
    if (still) { slots[n].classList.add("got"); return; }
    b.animate([{ clipPath: "inset(0 100% 0 0 round 999px)" }, { clipPath: "inset(0 0 0 0 round 999px)" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
    l.forEach((k, i) => k.el.firstChild.animate(
      [{ transform: "none" }, { transform: "translateY(-55%) rotateX(180deg) scale(1.3)" }, { transform: "rotateX(360deg)" }],
      { duration: 620, delay: i * 45, easing: "cubic-bezier(.3,.7,.3,1)" }));
    // the fruit jumps out of its name and lands in the tray
    const img = new Image();
    img.src = `../assets/img/fr-${n}.webp`;
    img.className = "fly";
    img.style.position = "fixed";
    const f = field.getBoundingClientRect();
    const to = slots[n].firstChild.getBoundingClientRect();
    const [ax, ay] = mid(spots[n][0], spots[n][1]);
    const [bx, by] = mid(spots[n][2], spots[n][3]);
    const p = (x, y, s, r) => `translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
    const x = f.left + (ax + bx) / 2;
    const y = f.top + (ay + by) / 2;
    const tx = to.left + to.width / 2;
    const ty = to.top + to.height / 2;
    document.body.append(img);
    img.animate([
      { transform: p(x, y, 0, -60), easing: "cubic-bezier(.2,1.5,.4,1)" },
      { transform: p(x, y - 30, 1.15, 8), offset: 0.38 },
      { transform: p(x, y - 30, 1.1, 0), offset: 0.55, easing: "cubic-bezier(.5,0,.8,.6)" },
      { transform: p(tx, ty, to.width / 180, 360) },
    ], { duration: 1500, delay: 180, fill: "backwards" }).onfinish = () => {
      img.remove();
      if (!found.has(n)) return;
      slots[n].classList.add("got");
      slots[n].firstChild.animate([{ transform: "scale(1.35,.7)" }, { transform: "scale(.9,1.15)" }, { transform: "none" }], 320);
    };
  }

  const spot = (e) => {
    const r = field.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const onGrid = (x, y) => [clamp(Math.floor(x / cw), 0, cols - 1), clamp(Math.floor(y / ch), 0, rows - 1)];
  let id = null;
  field.addEventListener("pointerdown", (e) => {
    if (id !== null || e.button || !cells.length) return;
    if (pick) { pick.el.remove(); pick = null; }
    id = e.pointerId;
    field.setPointerCapture(id);
    clearAt();
    const [x, y] = spot(e);
    Object.assign(mouse, { x, y, own: true });
    start(...onGrid(x, y));
  });
  field.addEventListener("pointermove", (e) => {
    const [x, y] = spot(e);
    Object.assign(mouse, { x, y, own: true });
    if (id === e.pointerId && pick) extend(snap(pick.x, pick.y, x, y));
  });
  const up = (e) => {
    if (id !== e.pointerId) return;
    id = null;
    if (pick) finish();
    if (e.pointerType !== "mouse") mouse.x = -999;
  };
  field.addEventListener("pointerup", up);
  field.addEventListener("pointercancel", (e) => {
    if (id !== e.pointerId) return;
    id = null;
    pick?.el.remove();
    pick = null;
    repaint();
  });
  field.addEventListener("pointerleave", () => { if (id === null) mouse.x = -999; });

  function clearAt() { if (at) cell(...at).el.classList.remove("at"); at = null; }
  field.addEventListener("keydown", (e) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const go = e.key === "Enter" || e.key === " ";
    if (e.key === "Escape" && pick && id === null) { pick.el.remove(); pick = null; repaint(); }
    if ((!d && !go) || id !== null || !cells.length) return;
    e.preventDefault();
    const was = at || [0, 0];
    const fresh = !at;
    clearAt();
    at = d && !fresh ? [clamp(was[0] + d[0], 0, cols - 1), clamp(was[1] + d[1], 0, rows - 1)] : was;
    cell(...at).el.classList.add("at");
    if (go) { if (pick) finish(); else start(...at); }
    else if (pick) extend(snap(pick.x, pick.y, ...mid(...at)));
    if (!go) $("say").textContent = cell(...at).el.textContent;
    mouse.own = true;
    [mouse.x, mouse.y] = mid(...at);
  });
  field.addEventListener("focus", () => { if (!at && cells.length && field.matches(":focus-visible") && id === null) { at = [0, 0]; cell(0, 0).el.classList.add("at"); } });
  field.addEventListener("blur", () => { clearAt(); if (pick && id === null) { pick.el.remove(); pick = null; repaint(); } });

  $("help").addEventListener("click", () => {
    if (pick) { pick.el.remove(); pick = null; }
    const n = names.find((k) => !found.has(k));
    if (n) { if (spots[n]) got(n); return; }
    found.clear();
    Object.values(slots).forEach((s) => s.classList.remove("got"));
    $("help").textContent = "Find one for me";
    $("head").textContent = "Six fruits are hiding. Drag across a name to pick it.";
    build(true);
  });

  // letters turn away from the pointer like people making room
  function tick(t) {
    requestAnimationFrame(tick);
    let { x, y } = mouse;
    if (!mouse.own) { x = W * (0.5 + 0.42 * Math.sin(t / 1900)); y = H * (0.5 + 0.4 * Math.sin(t / 1300 + 1)); }
    const R = Math.min(cw, ch) * 3.4;
    for (const k of cells) {
      const dx = k.hx + cw / 2 - x;
      const dy = k.hy + ch / 2 - y;
      const d = Math.hypot(dx, dy);
      const p = k.el.classList.contains("on") ? 0 : Math.max(0, 1 - d / R) ** 1.4 * LEAN * SM.a;
      const tr = p * 130 * (dx < 0 ? -1 : 1);
      const push = d ? (p * Math.min(cw, ch) * 0.42) / d : 0;
      const nr = k.r + (tr - k.r) * 0.14;
      if (p === 0 && Math.abs(k.r) < 0.05 && Math.abs(k.x) + Math.abs(k.y) < 0.05) {
        if (k.r || k.x || k.y) { k.r = k.x = k.y = 0; k.el.style.transform = `translate(${k.hx}px,${k.hy}px)`; }
        continue;
      }
      k.r = nr;
      k.x += (dx * push - k.x) * 0.14;
      k.y += (dy * push - k.y) * 0.14;
      k.el.style.transform = `translate(${(k.hx + k.x).toFixed(2)}px,${(k.hy + k.y).toFixed(2)}px) rotate(${k.r.toFixed(2)}deg)`;
    }
  }

  function size() {
    W = field.clientWidth;
    H = field.clientHeight;
    if (W && H) build();
  }
  size();
  new ResizeObserver(() => { if (field.clientWidth !== W || field.clientHeight !== H) size(); }).observe(field);
  if (!still) requestAnimationFrame(tick);
})();

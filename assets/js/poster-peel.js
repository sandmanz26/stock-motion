(() => {
  const CURL = 1; // how round the lifted paper looks: strength of the shading and size of the resting corner
  const shows = [ // picture, title, night; title colours are in the page's CSS
    ["trumpet", "Brass on the roof", "Fri 5 March"],
    ["piano", "Rain piano", "Fri 12 March"],
    ["drum", "Two sticks, one drum", "Fri 19 March"],
    ["singer", "The long note", "Fri 26 March"],
    ["cello", "Cello at high tide", "Fri 2 April"],
    ["tape", "Last side of the tape", "Fri 9 April"],
  ];
  const $ = (id) => document.getElementById(id);
  const pile = $("pile");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let w = 0, h = 0, now = 0, busy = false, touched = false;

  const sheets = shows.map(([pic, title], i) => {
    const el = document.createElement("article");
    el.className = "sheet";
    el.dataset.pic = pic;
    const src = `../assets/img/pp-${pic}.webp`;
    el.innerHTML = `<div class="cast"></div><div class="front"><img src="${src}" alt="" /><h2>${title}</h2></div><div class="lift"><div class="back"><img src="${src}" alt="" /><div class="roll"></div></div></div>`;
    pile.append(el);
    const s = { el, i, turn: [-2.2, 1.6, -0.9, 2.4, -1.7, 0.8][i], fall: 0 };
    for (const k of ["front", "back", "roll", "cast", "lift"]) s[k] = el.querySelector(`.${k}`);
    return s;
  });
  [...sheets].reverse().forEach((s) => pile.append(s.el)); // the first night hangs on top

  const nights = shows.map(([, title, date], i) => {
    const li = document.createElement("li");
    li.innerHTML = `<button type="button">${title}<span>${date}</span></button>`;
    $("nights").append(li);
    li.firstChild.addEventListener("click", () => goTo(i));
    return li.firstChild;
  });

  // keep the part of a polygon on one side of a line
  function cut(poly, mx, my, nx, ny, sign) {
    const out = [];
    const side = ([x, y]) => ((x - mx) * nx + (y - my) * ny) * sign;
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length];
      const da = side(a);
      const db = side(b);
      if (da >= 0) out.push(a);
      if (da * db < 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    return out;
  }
  const area = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
  const shape = (p) => (p.length < 3 ? "polygon(0 0, 0 0, 0 0)" : `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`);

  // corner c (each 0 or 1) is folded over so that it lies at c + (dx, dy). Returns how much is folded.
  function fold(s, c, dx, dy) {
    const cx = c[0] * w;
    const cy = c[1] * h;
    dx = c[0] ? Math.min(0, dx) : Math.max(0, dx); // paper only folds inwards
    dy = c[1] ? Math.min(0, dy) : Math.max(0, dy);
    s.el.style.transform = `translateY(${s.fall * innerHeight * 1.5}px) rotate(${s.turn + s.fall * s.turn * 9}deg)`;
    const d = Math.hypot(dx, dy);
    const full = [[0, 0], [w, 0], [w, h], [0, h]];
    if (d < 1) {
      s.front.style.clipPath = "none";
      s.lift.style.visibility = s.cast.style.visibility = "hidden";
      return 0;
    }
    s.lift.style.visibility = s.cast.style.visibility = "visible";
    const nx = -dx / d; // from the fold towards the corner
    const ny = -dy / d;
    const mx = cx + dx / 2;
    const my = cy + dy / 2;
    const flap = cut(full, mx, my, nx, ny, 1);
    s.front.style.clipPath = shape(cut(full, mx, my, nx, ny, -1));
    s.back.style.clipPath = shape(flap);
    const o = 2 * (mx * nx + my * ny);
    s.back.style.transform = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${o * nx},${o * ny})`;
    // shading runs along the direction of the pull, starting at the fold
    const angle = (Math.atan2(nx, -ny) * 180) / Math.PI;
    const len = Math.abs(w * nx) + Math.abs(h * ny);
    const at = len / 2 + (mx - w / 2) * nx + (my - h / 2) * ny;
    const r = Math.min(d * 0.5, w * 0.3); // width of the roll
    const a = (v) => clamp(v * CURL * SM.a, 0, 1).toFixed(3);
    s.roll.style.background = `linear-gradient(${angle}deg, rgba(20,30,25,${a(0.42)}) ${at}px, rgba(255,255,255,${a(0.75)}) ${at + r * 0.28}px, rgba(20,30,25,${a(0.2)}) ${at + r * 0.75}px, rgba(20,30,25,${a(0.05)}) ${at + r * 1.3}px, rgba(20,30,25,0) ${at + r * 2}px)`;
    s.cast.style.clipPath = shape(flap);
    s.cast.style.background = `linear-gradient(${angle}deg, rgba(6,20,15,${a(0.6)}) ${at}px, rgba(6,20,15,0) ${at + r * 1.2 + 14}px)`;
    return area(flap) / (w * h);
  }

  const restSize = () => (0.15 + 0.03) * w * Math.min(1.6, CURL * SM.a);
  const rest = (c) => { const k = restSize(); return [c[0] ? -k : k, (c[1] ? -k : k) * 0.8]; };
  let corner = [1, 1];
  let pull = [0, 0]; // where the lifted corner is, next to its own place
  let amount = 0;
  const top = () => sheets[now];
  const show = () => { if (top()) amount = fold(top(), corner, ...pull); };

  function sync() {
    sheets.forEach((s, i) => {
      s.el.hidden = i < now;
      s.el.inert = i !== now;
      if (i > now) { s.fall = 0; fold(s, [1, 1], 0, 0); }
    });
    nights.forEach((b, i) => b.setAttribute("aria-current", String(i === now)));
    $("peel").textContent = now < shows.length ? "Peel it off" : "Hang them all";
    $("paste").disabled = now === 0;
  }

  const ease = (t) => 1 - (1 - t) ** 3;
  const run = (ms, step) => new Promise((done) => {
    if (still) { step(1); done(); return; }
    let t0;
    const f = (t) => {
      t0 ??= t;
      const k = Math.min(1, (t - t0) / SM.ms(ms));
      step(k);
      if (k < 1) requestAnimationFrame(f); else done();
    };
    requestAnimationFrame(f);
  });

  // the corner travels across and past the far side, then the whole sheet drops
  const far = (c) => [(c[0] ? -1 : 1) * w * 2.05, (c[1] ? -1 : 1) * h * 1.5];
  async function off(ms = 820) {
    const s = top();
    if (!s) return;
    busy = true;
    const from = [...pull];
    const c = corner;
    await run(ms, (k) => {
      const e = k < 0.5 ? 2 * k * k : 1 - (1 - k) ** 2 * 2;
      const to = far(c);
      s.fall = Math.max(0, (k - 0.35) / 0.65) ** 2.2;
      fold(s, c, from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e);
    });
    now++;
    corner = [1, 1];
    pull = [0, 0];
    sync();
    busy = false;
    settle();
  }
  async function on(ms = 700) {
    if (!now) return;
    busy = true;
    if (top()) fold(top(), corner, 0, 0);
    now--;
    corner = [1, 1];
    const s = top();
    s.fall = 1;
    fold(s, corner, ...far(corner)); // place it before it is shown
    sync();
    await run(ms, (k) => {
      const e = ease(k);
      const from = far(corner);
      s.fall = (1 - Math.min(1, k / 0.6)) ** 2;
      fold(s, corner, from[0] * (1 - e), from[1] * (1 - e));
    });
    pull = [0, 0];
    busy = false;
    settle();
  }

  // a spring brings the corner back to its small resting lift
  let speed = [0, 0];
  let target = null;
  function settle(c = corner) {
    if (c !== corner) { corner = c; pull = [0, 0]; }
    target = rest(corner);
    if (still) { pull = target; target = null; show(); }
  }
  let tick0 = 0;
  function tick(t) {
    requestAnimationFrame(tick);
    const dt = Math.min(2, ((t - tick0) * SM.speed) / 16.7);
    tick0 = t;
    if (busy || held || !target || !top()) return;
    const sway = touched ? 0 : (0.5 + 0.5 * Math.sin(t / 520)) * w * 0.14;
    const goal = [target[0] + Math.sign(target[0]) * sway, target[1] + Math.sign(target[1]) * sway];
    let far0 = 0;
    for (const k of [0, 1]) {
      speed[k] = (speed[k] + (goal[k] - pull[k]) * 0.075 * dt) * 0.82 ** dt;
      pull[k] += speed[k] * dt;
      far0 += Math.abs(speed[k]) + Math.abs(goal[k] - pull[k]);
    }
    show();
    if (touched && far0 < 0.3) { target = null; speed = [0, 0]; }
  }

  // pointer position measured on the paper, whose sheet is slightly turned
  function local(e) {
    const r = pile.getBoundingClientRect();
    const a = (-top().turn * Math.PI) / 180;
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    return [x * Math.cos(a) - y * Math.sin(a) + w / 2, x * Math.sin(a) + y * Math.cos(a) + h / 2];
  }
  const near = ([x, y]) => [x > w / 2 ? 1 : 0, y > h / 2 ? 1 : 0];
  let held = null;
  pile.addEventListener("pointerdown", (e) => {
    if (busy || held || e.button || !top()) return;
    touched = true;
    const p = local(e);
    const c = near(p);
    if (c.join() !== corner.join()) { corner = c; pull = [0, 0]; }
    held = { id: e.pointerId, p, from: [...pull], v: 0, t: performance.now(), far: 0 };
    speed = [0, 0];
    pile.setPointerCapture(e.pointerId);
    pile.classList.add("held");
  });
  pile.addEventListener("pointermove", (e) => {
    if (!top() || busy) return;
    const p = local(e);
    if (!held) { // the nearest corner lifts under the mouse
      if (e.pointerType !== "mouse") return;
      touched = true;
      const c = near(p);
      if (c.join() !== corner.join()) settle(c);
      return;
    }
    if (held.id !== e.pointerId) return;
    const before = amount;
    pull = [held.from[0] + p[0] - held.p[0], held.from[1] + p[1] - held.p[1]];
    held.far = Math.max(held.far, Math.hypot(p[0] - held.p[0], p[1] - held.p[1]));
    show();
    const t = performance.now();
    held.v = held.v * 0.6 + ((amount - before) / Math.max(8, t - held.t)) * 400;
    held.t = t;
    if (amount > 0.93) letGo();
  });
  function letGo() {
    const h0 = held;
    held = null;
    pile.classList.remove("held");
    if (performance.now() - h0.t > 90) h0.v = 0;
    if (h0.far < 6 || amount > 0.3 || (h0.v > 0.5 && amount > 0.12)) off(h0.far < 6 ? 820 : 620); // a tap peels too
    else settle();
  }
  pile.addEventListener("pointerup", (e) => { if (held?.id === e.pointerId) letGo(); });
  pile.addEventListener("pointercancel", (e) => { if (held?.id === e.pointerId) { held = null; pile.classList.remove("held"); settle(); } });

  async function goTo(i) {
    if (busy || held) return;
    touched = true;
    const n = Math.abs(i - now);
    const ms = n > 1 ? 420 : undefined;
    while (now < i) await off(ms);
    while (now > i) await on(ms);
  }
  $("peel").addEventListener("click", () => goTo(now < shows.length ? now + 1 : 0));
  $("paste").addEventListener("click", () => goTo(Math.max(0, now - 1)));
  addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" && now < shows.length) goTo(now + 1);
    if (e.key === "ArrowLeft" && now) goTo(now - 1);
  });

  function size() {
    const box = pile.parentElement;
    const k = Math.min(box.clientHeight * (innerHeight < 480 ? 0.86 : 0.84), box.clientWidth * 0.82 * 1.5);
    h = Math.max(120, Math.round(k));
    w = Math.round(h / 1.5);
    pile.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px`;
    if (busy) return;
    pull = [0, 0];
    sync();
    settle();
    show();
  }
  size();
  addEventListener("sm:change", size);
  new ResizeObserver(size).observe(pile.parentElement);
  if (!still) requestAnimationFrame(tick);
})();

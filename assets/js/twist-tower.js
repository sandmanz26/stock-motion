(() => {
  const nights = [
    { t: "Friday", s: "FRI", a: ["Ibu Sri and the brass band", "Kopi Dingin", "Lantai Dua until three"] },
    { t: "Saturday", s: "SAT", a: ["Drum school, all forty of them", "Selatan", "Nona Listrik until four"] },
    { t: "Sunday", s: "SUN", a: ["Afternoon tea dance", "The Umbrella Choir", "Pasar Malam until one"] },
    { t: "Monday", s: "MON", a: ["Everyone who stayed", "One last record", "Lights on at midnight"] },
  ];
  const $ = (id) => document.getElementById(id);
  const tower = $("tower");
  const view = $("view");
  const g = view.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const Q = Math.PI / 2;
  const N = 48; // rings from top to bottom, each one pulled along by its neighbours
  const at = new Float64Array(N);
  const v = new Float64Array(N);
  let goal = 0; // resting angle, always a quarter turn
  let held = null;
  let W, H, dpr, side, high, top;
  let faces = [];
  let shown = -1;

  // one tall picture per side: three letters stretched to fill it
  function paint() {
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue("--ink").trim();
    const hot = css.getPropertyValue("--hot").trim();
    const font = css.getPropertyValue("--sm-font") || '"Archivo"';
    faces = nights.map((n, i) => {
      const c = document.createElement("canvas");
      const w = (c.width = Math.max(1, Math.round(side * dpr)));
      const h = (c.height = Math.max(1, Math.round(high * dpr)));
      const x = c.getContext("2d");
      x.fillStyle = i % 2 ? hot : ink;
      x.fillRect(0, 0, w, h);
      x.fillStyle = i % 2 ? ink : hot;
      const pad = w * 0.07;
      const row = (h - pad * 4) / 3;
      [...n.s].forEach((l, k) => {
        x.save();
        x.font = `900 200px ${font}, sans-serif`;
        const m = x.measureText(l);
        const lw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        const lh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const sx = Math.min((w - pad * 2) / lw, (row / lh) * (l === "I" ? 1.5 : 9)); // an I stretched all the way is only a block
        x.translate((w - lw * sx) / 2, pad + k * (row + pad));
        x.scale(sx, row / lh);
        x.fillText(l, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
        x.restore();
      });
      return c;
    });
  }

  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, view.width, view.height);
    const w = side * dpr;
    const h = high * dpr;
    const cx = view.width / 2;
    const y0 = top * dpr;
    const thick = Math.max(2, Math.round(dpr * 1.5));
    for (let y = 0; y < h; y += thick) {
      const p = (y / h) * (N - 1);
      const i = Math.min(N - 2, Math.floor(p));
      const a = at[i] + (at[i + 1] - at[i]) * (p - i);
      const base = Math.round(a / Q);
      const part = Math.min(thick, h - y);
      for (let k = base - 1; k <= base + 1; k++) {
        const f = k * Q - a; // where this side faces: 0 is straight at you
        const c = Math.cos(f);
        if (c < 0.004) continue;
        const mid = cx + (Math.sin(f) * w) / 2;
        const x = mid - (c * w) / 2;
        g.drawImage(faces[((k % 4) + 4) % 4], 0, y, w, part, x, y0 + y, c * w + 0.6, part + 0.6);
        const dark = (1 - c) * 0.5 + (f > 0 ? 0.1 * Math.sin(f) : 0);
        if (dark > 0.01) { g.fillStyle = `rgba(0,0,0,${dark.toFixed(3)})`; g.fillRect(x, y0 + y, c * w + 0.6, part + 0.6); }
      }
    }
  }

  function label() {
    const i = ((Math.round(goal / Q) % 4) + 4) % 4;
    if (i === shown) return;
    shown = i;
    $("name").textContent = nights[i].t;
    $("acts").innerHTML = nights[i].a.map((t) => `<li>${t}</li>`).join("");
    tower.setAttribute("aria-valuenow", i + 1);
    tower.setAttribute("aria-valuetext", nights[i].t);
  }

  function step(h, t) {
    const soft = Math.max(0.25, SM.a); // a softer tower twists further
    const K = 5200 / soft;
    for (let i = 0; i < N; i++) {
      const up = i ? at[i - 1] : at[i];
      const down = i < N - 1 ? at[i + 1] : at[i];
      let f = K * (up + down - 2 * at[i]) + (held ? 3 : 26) * (goal - at[i]) - 5.5 * v[i];
      if (!held && t > 0) f += Math.sin(t * 1.3 + (i / N) * 4) * 5 * SM.a * Math.min(1, t); // breathing while nobody touches it
      v[i] += f * h;
    }
    for (let i = 0; i < N; i++) at[i] += v[i] * h;
    if (held) {
      for (let i = Math.max(0, held.ring - 2); i <= Math.min(N - 1, held.ring + 2); i++) { at[i] = held.a; v[i] = 0; }
    }
  }

  let before = 0;
  let rest = 0; // seconds since the last touch
  function tick(t) {
    const dt = Math.min(0.033, (t - before) / 1000) * SM.speed;
    before = t;
    rest = held ? -2 : rest + dt;
    const n = Math.max(1, Math.ceil(dt / 0.005));
    for (let k = 0; k < n; k++) step(dt / n, rest);
    draw();
    requestAnimationFrame(tick);
  }
  function turn(to) {
    goal = to * Q;
    rest = -2;
    label();
    if (still) { at.fill(goal); draw(); return; }
    for (let i = 0; i < N; i++) v[i] += (goal - at[i]) * 5 * (1 - i / N); // the top leaves first
  }

  tower.addEventListener("pointerdown", (e) => {
    if (held || e.button) return;
    const y = e.clientY - tower.getBoundingClientRect().top;
    const ring = Math.max(0, Math.min(N - 1, Math.round(((y - top) / high) * (N - 1))));
    held = { id: e.pointerId, x: e.clientX, x0: e.clientX, ring, a: at[ring], from: Math.round(goal / Q), s: 0, t: e.timeStamp };
    tower.setPointerCapture(e.pointerId);
    tower.classList.add("held");
  });
  tower.addEventListener("pointermove", (e) => {
    if (held?.id !== e.pointerId) return;
    const d = ((held.x - e.clientX) / side) * 1.7;
    held.a += d;
    held.s = held.s * 0.6 + (d / Math.max(1, e.timeStamp - held.t)) * 0.4;
    held.x = e.clientX;
    held.t = e.timeStamp;
    if (still) { at.fill(held.a); draw(); }
  });
  const drop = (e) => {
    if (held?.id !== e.pointerId) return;
    const h = held;
    held = null;
    tower.classList.remove("held");
    const far = h.x - h.x0;
    if (e.type === "pointerup" && Math.abs(far) < 5) return turn(h.from + (e.clientX < tower.getBoundingClientRect().left + W / 2 ? -1 : 1)); // a tap turns it once
    let to = Math.round((h.a + (e.timeStamp - h.t < 80 ? h.s : 0) * 160) / Q);
    if (to === h.from && Math.abs(far) > side * 0.22) to += far < 0 ? 1 : -1;
    goal = to * Q;
    rest = -2;
    label();
    if (still) { at.fill(goal); draw(); }
  };
  tower.addEventListener("pointerup", drop);
  tower.addEventListener("pointercancel", drop);
  addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d || held) return;
    e.preventDefault();
    turn(Math.round(goal / Q) + d);
  });
  $("next").addEventListener("click", () => turn(Math.round(goal / Q) + 1));
  $("prev").addEventListener("click", () => turn(Math.round(goal / Q) - 1));

  function size() {
    W = tower.clientWidth;
    H = tower.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    view.width = Math.round(W * dpr);
    view.height = Math.round(H * dpr);
    const room = W <= innerWidth * 0.7 ? 0.62 : 0.56; // a square tower is 1.41 sides wide when it stands on its corner
    side = Math.min(W * room, H * 0.62);
    high = W <= innerWidth * 0.7 ? H : H * 0.98;
    top = (H - high) / 2;
    paint();
    draw();
  }
  label();
  size();
  document.fonts.load('900 100px "Archivo"').catch(() => {}).then(size);
  new ResizeObserver(size).observe(tower);
  addEventListener("sm:change", size);
  addEventListener("resize", size);
  if (!still) {
    for (let i = 0; i < N; i++) at[i] = -Q * 1.6 * (1 - i / N); // arrives already wound up
    requestAnimationFrame((t) => { before = t; tick(t); });
  }
})();

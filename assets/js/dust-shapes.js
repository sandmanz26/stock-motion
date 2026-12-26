(() => {
  const TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const view = $("view");
  const g = view.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = Math.min(innerWidth, innerHeight) < 500 ? 6500 : 11000;
  const rnd = Math.random;

  // a turned shape from its outline: [radius, height] from bottom to top
  function turned(line, extra) {
    const parts = line.slice(1).map((p, i) => {
      const q = line[i];
      const len = Math.hypot(p[0] - q[0], p[1] - q[1]);
      return { p, q, area: len * (p[0] + q[0] + 0.02) };
    });
    const sum = parts.reduce((s, p) => s + p.area, 0);
    return () => {
      if (extra) { const e = extra(); if (e) return e; }
      let k = rnd() * sum;
      const s = parts.find((p) => (k -= p.area) <= 0) || parts[0];
      const t = rnd();
      const r = s.q[0] + (s.p[0] - s.q[0]) * t;
      const a = rnd() * TAU;
      return [Math.cos(a) * r, s.q[1] + (s.p[1] - s.q[1]) * t, Math.sin(a) * r];
    };
  }
  const curve = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const tube = (f, r) => { // points on a bent pipe
    const t = rnd();
    const [x, y] = f(t);
    const a = rnd() * TAU;
    const [x2, y2] = f(t + 0.01);
    const l = Math.hypot(x2 - x, y2 - y) || 1;
    const w = typeof r === "function" ? r(t) : r;
    return [x - ((y2 - y) / l) * Math.cos(a) * w, y + ((x2 - x) / l) * Math.cos(a) * w, Math.sin(a) * w];
  };
  const shapes = [
    { n: "Teapot", tilt: 0.3, size: 0.8, f: turned([[0, -0.62], [0.42, -0.62], ...curve((t) => [0.42 + Math.sin(t * Math.PI * 0.93) * 0.38, -0.58 + t * 0.94]), [0.4, 0.4], ...curve((t) => [0.4 * Math.cos(t * 1.4), 0.42 + Math.sin(t * 1.4) * 0.15], 8), [0.05, 0.58], ...curve((t) => [0.02 + Math.sin(t * Math.PI) * 0.1, 0.6 + t * 0.17], 8)], () => {
      const k = rnd();
      if (k < 0.1) return tube((t) => [0.7 + t * 0.5 + Math.sin(t * Math.PI) * 0.03, -0.2 + t * t * 0.58], (t) => 0.15 - t * 0.085);
      if (k < 0.19) return tube((t) => [-0.62 - Math.sin(t * Math.PI) * 0.52, -0.3 + t * 0.6], 0.055);
    }) },
    { n: "Mushroom", tilt: 0.12, f: turned([[0.2, -0.85], [0.24, -0.7], [0.17, -0.3], [0.15, 0.05], [0.8, 0.0], [0.86, 0.06], ...curve((t) => [0.86 * Math.cos((t * Math.PI) / 2), 0.08 + Math.sin((t * Math.PI) / 2) * 0.68])], () => {
      if (rnd() < 0.08) { const a = rnd() * TAU; const r = 0.27 + rnd() * 0.02; return [Math.cos(a) * r, -0.12 + rnd() * 0.03, Math.sin(a) * r]; }
    }) },
    { n: "Shell", tilt: 0.5, f: () => { // a pipe that grows while it winds down a cone
      const t = Math.sqrt(rnd());
      const turn = t * TAU * 4.2;
      const grow = 0.06 + 0.94 * t ** 2.2;
      const a = rnd() * TAU;
      const rib = 1 + Math.sin(turn * 9) * 0.06;
      const tubeR = 0.36 * grow * rib;
      const R = 0.44 * grow + Math.cos(a) * tubeR;
      return [Math.cos(turn) * R, 0.95 - 1.42 * t ** 1.5 + Math.sin(a) * tubeR * 1.1, Math.sin(turn) * R];
    } },
    { n: "Pear", tilt: 0.15, f: turned([...curve((t) => { const a = t * Math.PI; const n = Math.min(1, Math.max(0, (t - 0.38) / 0.3)); return [Math.sin(a) ** 0.8 * (0.64 - n * n * (3 - 2 * n) * 0.35), -Math.cos(a) * 0.78 - 0.06]; }, 40)], () => {
      const k = rnd();
      if (k < 0.03) return tube((t) => [t * t * 0.12, 0.66 + t * 0.32], 0.025);
      if (k < 0.09) { const u = rnd(); const v = (rnd() - 0.5) * 2; const w = Math.sin(u * Math.PI) * 0.15; return [0.08 + u * 0.5, 0.86 + Math.sin(u * 2.4) * 0.12 + Math.abs(v) * 0.03, v * w]; }
    }) },
  ];
  const cloud = shapes.map((s) => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(s.f().map((v) => v * (s.size || 1)), i * 3); return a; });

  // each grain: where it is in the shape, plus how far it has been pushed on the screen
  const p = new Float32Array(N * 3).map(() => (rnd() - 0.5) * 4);
  const off = new Float32Array(N * 2);
  const vel = new Float32Array(N * 2);
  const wait = new Float32Array(N);
  const wild = new Float32Array(N).map(() => rnd());
  let now = 0;
  let W, H, dpr, cx, cy, big;
  let yaw = -0.5;
  let tilt = 0.3;
  let lean = 0;
  let spin = 0;
  let mouse = null;
  let held = null;
  let before = 0;

  function tick(t) {
    const dt = Math.min(0.04, (t - before) / 1000 || 0.016) * SM.speed;
    before = t;
    if (!held) { yaw += (still ? 0 : 0.22 * dt) + spin * dt; spin *= Math.exp(-dt * 1.6); lean *= Math.exp(-dt * 1.2); }
    tilt += (shapes[now].tilt - tilt) * (1 - Math.exp(-dt * 3));
    const css = getComputedStyle(document.documentElement);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const sy = Math.sin(yaw), cyw = Math.cos(yaw);
    const st = Math.sin(tilt + lean), ct = Math.cos(tilt + lean);
    const to = cloud[now];
    const slow = 1 - Math.exp(-dt * 5.5);
    const back = Math.exp(-dt * 5);
    const R = Math.min(W, H) * 0.13 * (0.5 + SM.a * 0.5);
    const mv = mouse ? Math.min(60, Math.hypot(mouse.vx, mouse.vy)) : 0;
    const inkPath = new Path2D();
    const hotPath = new Path2D();
    const deepPath = new Path2D();
    for (let i = 0; i < N; i++) {
      const k = i * 3;
      const j = i * 2;
      if (wait[i] > 0) wait[i] -= dt;
      else {
        const f = still ? 1 : slow * (0.55 + wild[i] * 0.9);
        p[k] += (to[k] - p[k]) * f;
        p[k + 1] += (to[k + 1] - p[k + 1]) * f;
        p[k + 2] += (to[k + 2] - p[k + 2]) * f;
      }
      const x = p[k] * cyw + p[k + 2] * sy;
      const z0 = p[k + 2] * cyw - p[k] * sy;
      const y = p[k + 1] * ct - z0 * st;
      const z = p[k + 1] * st + z0 * ct;
      const s = 3.4 / (3.4 - z);
      const X = cx + x * s * big;
      const Y = cy - y * s * big;
      if (mouse) {
        const dx = X + off[j] - mouse.x;
        const dy = Y + off[j + 1] - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < R && d > 0.01) {
          const q = (1 - d / R) * (0.35 + wild[i]) * SM.a;
          vel[j] += ((dx / d) * 1500 * q + mouse.vx * 26 * q) * dt;
          vel[j + 1] += ((dy / d) * 1500 * q + mouse.vy * 26 * q) * dt;
        }
      }
      vel[j] = (vel[j] - off[j] * 26 * dt * (0.4 + wild[i])) * back;
      vel[j + 1] = (vel[j + 1] - off[j + 1] * 26 * dt * (0.4 + wild[i])) * back;
      off[j] += vel[j] * dt * 6;
      off[j + 1] += vel[j + 1] * dt * 6;
      const near = (z + 1) / 2;
      const w = Math.max(0.9, (0.8 + near * 1.5) * Math.max(big, 260) * 0.0046);
      (wild[i] > 0.86 ? hotPath : near < 0.42 ? deepPath : inkPath).rect(X + off[j] - w / 2, Y + off[j + 1] - w / 2, w, w);
    }
    if (mouse) { mouse.vx *= 0.8; mouse.vy *= 0.8; }
    g.fillStyle = css.getPropertyValue("--ink").trim();
    g.globalAlpha = 0.4;
    g.fill(deepPath);
    g.globalAlpha = 1;
    g.fill(inkPath);
    g.fillStyle = css.getPropertyValue("--hot").trim();
    g.fill(hotPath);
    requestAnimationFrame(tick);
  }

  const tabs = shapes.map((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s.n;
    b.addEventListener("click", () => pick(i));
    return $("names").appendChild(b);
  });
  function pick(i) {
    if (i !== now && !still) {
      const side = rnd() < 0.5 ? 1 : -1;
      for (let k = 0; k < N; k++) { // blown away from one side, so the old shape empties like an hourglass
        wait[k] = (p[k * 3] * side + 1.2) * 0.22 + wild[k] * 0.16;
        vel[k * 2] += (wild[k] - 0.5) * 130 * SM.a;
        vel[k * 2 + 1] += (wild[(k * 7) % N] - 0.6) * 130 * SM.a;
      }
    }
    now = i;
    tabs.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    view.setAttribute("aria-label", `A ${shapes[i].n.toLowerCase()} made of loose dust`);
  }

  view.addEventListener("pointermove", (e) => {
    const r = view.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    mouse = { x, y, vx: mouse ? x - mouse.x : 0, vy: mouse ? y - mouse.y : 0 };
    if (held?.id !== e.pointerId) return;
    const d = (e.clientX - held.x) / big;
    yaw += d * 1.1;
    lean = Math.max(-1.2, Math.min(1.2, lean + ((e.clientY - held.y) / big) * 0.8));
    spin = spin * 0.6 + (d / Math.max(0.008, (e.timeStamp - held.t) / 1000)) * 0.4;
    held.x = e.clientX;
    held.y = e.clientY;
    held.t = e.timeStamp;
  });
  view.addEventListener("pointerdown", (e) => {
    if (held || e.button) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    spin = 0;
    view.setPointerCapture(e.pointerId);
    view.classList.add("held");
  });
  const drop = (e) => {
    if (held?.id !== e.pointerId) return;
    if (e.timeStamp - held.t > 90) spin = 0;
    spin = Math.max(-8, Math.min(8, spin));
    held = null;
    if (e.pointerType !== "mouse") mouse = null;
    view.classList.remove("held");
  };
  view.addEventListener("pointerup", drop);
  view.addEventListener("pointercancel", drop);
  view.addEventListener("pointerleave", () => (mouse = null));
  addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) spin = Math.max(-6, Math.min(6, spin + d * 2));
    if (still && d) yaw += d * 0.3;
  });
  function size() {
    W = view.clientWidth;
    H = view.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    view.width = Math.round(W * dpr);
    view.height = Math.round(H * dpr);
    const tall = W < H;
    const low = tall ? $("names").offsetHeight + 24 : 0;
    const high = tall ? 120 : 0;
    big = tall ? Math.min(W * 0.41, (H - low - high) * 0.47) : Math.min(H * 0.46, W * 0.27);
    cx = tall ? W / 2 : W * 0.63;
    cy = tall ? high + (H - low - high) / 2 : H * 0.5;
  }
  pick(0);
  size();
  document.fonts.ready.then(size);
  new ResizeObserver(size).observe(view);
  addEventListener("resize", size);
  requestAnimationFrame((t) => { before = t; tick(t); });
})();

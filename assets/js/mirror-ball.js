(() => {
  const TAU = Math.PI * 2;
  const $ = (id) => document.getElementById(id);
  const view = $("view");
  const g = view.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const unit = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); };
  // lamps stand on the viewer's side; the wall is behind the ball. x right, y up, z toward you
  const lamps = [
    { at: unit([-1.5, 0.7, 1.15]), on: 1, lit: 1, c: "--ink" },
    { at: unit([1.6, 0.35, 0.9]), on: 1, lit: 1, c: "--hot" },
    { at: unit([0.25, -1.5, 0.8]), on: 0, lit: 0, c: "#ff5fa8" },
  ];
  // square mirrors in rings, each glued on a little crooked
  const tiles = [];
  const RINGS = 21;
  for (let i = 0; i < RINGS; i++) {
    const a0 = -Math.PI / 2 + (i / RINGS) * Math.PI;
    const a1 = -Math.PI / 2 + ((i + 1) / RINGS) * Math.PI;
    const mid = (a0 + a1) / 2;
    const n = Math.max(3, Math.round((Math.cos(mid) * TAU) / (Math.PI / RINGS)));
    for (let k = 0; k < n; k++) {
      const b = ((k + 0.5) / n) * TAU;
      const half = (Math.PI / n) * 0.93;
      const cut = (a1 - a0) * 0.035;
      const on = (a, q) => [Math.cos(a) * Math.sin(q), Math.sin(a), Math.cos(a) * Math.cos(q)];
      const r = () => (Math.random() - 0.5) * 0.075;
      const c = on(mid, b);
      tiles.push({ c, crook: [r(), r(), r()], p: [on(a0 + cut, b - half), on(a0 + cut, b + half), on(a1 - cut, b + half), on(a1 - cut, b - half)] });
    }
  }
  let W, H, dpr, R, cx, cy;
  let yaw = 0.4;
  let pitch = 0.18;
  let spin = 0;
  let near = 0.3;
  let held = null;
  let before = 0;
  const hexes = {};
  const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
  function colours() {
    const s = getComputedStyle(document.documentElement);
    hexes.bg = rgb(s.getPropertyValue("--bg").trim());
    lamps.forEach((l) => (l.rgb = rgb(l.c[0] === "#" ? SM.c(l.c) : s.getPropertyValue(l.c).trim())));
  }

  function draw() {
    const sy = Math.sin(yaw), cyw = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const turn = ([x, y, z]) => {
      const X = x * cyw + z * sy;
      const Z = z * cyw - x * sy;
      return [X, y * cp - Z * sp, y * sp + Z * cp];
    };
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the room darkens where no lamp reaches
    const room = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, Math.hypot(W, H) * 0.75);
    room.addColorStop(0, css(hexes.bg));
    room.addColorStop(1, css(mix(hexes.bg, [0, 0, 0], 0.5)));
    g.globalCompositeOperation = "source-over";
    g.fillStyle = room;
    g.fillRect(0, 0, W, H);

    const face = tiles.map((t) => {
      const n = turn(t.c);
      return { t, n, m: unit([n[0] + t.crook[0], n[1] + t.crook[1], n[2] + t.crook[2]]) };
    });
    // every mirror sends a real reflection of each lamp; the ones that travel back hit the wall
    const D = 2.1;
    const spot = Math.min(W, H) * 0.017 * (0.5 + SM.a * 0.5);
    lamps.forEach((l) => {
      if (l.lit < 0.01) return;
      for (const pass of [0, 1]) { // a wide soft edge, then the bright middle
        g.fillStyle = css(l.rgb, (pass ? 0.8 : 0.24) * l.lit);
        g.beginPath();
        for (const { m } of face) {
          const d = m[0] * l.at[0] + m[1] * l.at[1] + m[2] * l.at[2];
          if (d <= 0.02) continue;
          const rx = 2 * d * m[0] - l.at[0];
          const ry = 2 * d * m[1] - l.at[1];
          const rz = 2 * d * m[2] - l.at[2];
          if (rz > -0.13) continue;
          const far = (D * SM.a ** 0.3) / -rz;
          const x = cx + (m[0] + rx * far) * wide;
          const y = cy - (m[1] + ry * far) * wide;
          if (x < -90 || x > W + 90 || y < -90 || y > H + 90) continue;
          const s = spot * (pass ? 1 : 1.55) * Math.sqrt(d);
          const long = Math.min(3.4, 1 / -rz); // spots stretch the further they slant along the wall
          const a = Math.atan2(-ry, rx);
          g.moveTo(x + Math.cos(a) * s * long, y + Math.sin(a) * s * long);
          g.ellipse(x, y, s * long, s, a, 0, TAU);
        }
        g.fill();
      }
    });

    // cord and ball
    g.strokeStyle = css(mix(hexes.bg, [0, 0, 0], 0.75));
    g.lineWidth = Math.max(2, R * 0.022);
    g.beginPath();
    g.moveTo(cx, 0);
    g.lineTo(cx, cy - R);
    g.stroke();
    g.fillStyle = css(mix(hexes.bg, [0, 0, 0], 0.8));
    g.beginPath();
    g.arc(cx, cy, R * 0.995, 0, TAU);
    g.fill();
    for (const { t, n, m } of face) {
      if (n[2] < 0.02) continue;
      // what you see in the mirror: the dim room, brighter toward the top, and a flash when a lamp lines up
      const ry = 2 * m[2] * m[1];
      const rx = 2 * m[2] * m[0];
      let c = mix(mix(hexes.bg, [0, 0, 0], 0.55), mix(hexes.bg, [255, 255, 255], 0.55), Math.max(0, Math.min(1, 0.42 + ry * 0.42 + Math.sin(rx * 7 + ry * 5) * 0.2)));
      for (const l of lamps) {
        const see = Math.max(0, rx * l.at[0] + ry * l.at[1] + (2 * m[2] * m[2] - 1) * l.at[2]);
        c = mix(c, l.rgb, Math.min(1, (see ** 5 * 0.75 + (see > 0.93 ? 0.6 : 0)) * l.lit));
        if (see > 0.965) c = mix(c, [255, 255, 255], 0.8 * l.lit);
      }
      g.fillStyle = css(c);
      g.beginPath();
      t.p.forEach((q, i) => { const [x, y] = turn(q); g[i ? "lineTo" : "moveTo"](cx + x * R, cy - y * R); });
      g.fill();
    }
  }

  let wide = 1;
  function tick(t) {
    const dt = Math.min(0.05, (t - before) / 1000) * SM.speed;
    before = t;
    if (!held) {
      yaw += (still ? 0 : 0.2 * dt) + spin * dt;
      spin *= Math.exp(-dt * 0.55); // heavy, so it runs on for a while
      pitch += (0.18 - pitch) * (1 - Math.exp(-dt * 0.8));
    }
    near += (+$("zoom").value - near) * (still ? 1 : 1 - Math.exp(-dt * 6));
    lamps.forEach((l) => (l.lit += (l.on - l.lit) * (still ? 1 : 1 - Math.exp(-dt * 9))));
    place();
    draw();
    requestAnimationFrame(tick);
  }
  function place() {
    const s = Math.min(W, H);
    R = s * (0.2 + near * 0.3) * (W < H ? 1.05 : 1);
    wide = s * (0.3 + near * 0.12);
    cx = W / 2;
    cy = H * (W < H ? 0.38 : 0.4);
  }

  [...$("lamps").children].forEach((b, i) => {
    b.setAttribute("aria-pressed", !!lamps[i].on);
    b.addEventListener("click", () => { lamps[i].on = lamps[i].on ? 0 : 1; b.setAttribute("aria-pressed", !!lamps[i].on); });
  });
  const push = (v) => (spin = Math.max(-14, Math.min(14, v)));
  const fingers = new Map();
  let pinch = 0;
  view.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    view.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    pinch = 0;
    if (held) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
    spin = 0;
    view.classList.add("held");
  });
  view.addEventListener("pointermove", (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) { // two fingers come closer or step back
      const [a, b] = [...fingers.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch) $("zoom").value = +$("zoom").value + (d - pinch) / 260;
      pinch = d;
      return;
    }
    if (held?.id !== e.pointerId) return;
    const d = (e.clientX - held.x) / R;
    yaw += d;
    pitch = Math.max(-1.1, Math.min(1.3, pitch + (e.clientY - held.y) / R));
    push(spin * 0.6 + (d / Math.max(0.006, (e.timeStamp - held.t) / 1000)) * 0.4);
    held.x = e.clientX;
    held.y = e.clientY;
    held.t = e.timeStamp;
  });
  const drop = (e) => {
    fingers.delete(e.pointerId);
    pinch = 0;
    if (held?.id !== e.pointerId) return;
    if (e.timeStamp - held.t > 90) spin = 0;
    held = null;
    view.classList.remove("held");
  };
  view.addEventListener("pointerup", drop);
  view.addEventListener("pointercancel", drop);
  view.addEventListener("wheel", (e) => {
    e.preventDefault();
    $("zoom").value = +$("zoom").value - Math.max(-100, Math.min(100, e.deltaY)) / 700;
  }, { passive: false });
  view.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    if (still) yaw += d * 0.2;
    else push(spin + d * 1.4);
  });
  function size() {
    W = view.clientWidth;
    H = view.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    view.width = Math.round(W * dpr);
    view.height = Math.round(H * dpr);
    place();
    draw();
  }
  colours();
  size();
  new ResizeObserver(size).observe(view);
  addEventListener("sm:change", colours);
  requestAnimationFrame((t) => { before = t; tick(t); });
})();

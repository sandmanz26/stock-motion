(() => {
  // ways a square plate can shake, from low to high
  const modes = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 6], [4, 5], [3, 6], [2, 7], [5, 6], [4, 7], [3, 8], [6, 7], [5, 8]];
  const $ = (id) => document.getElementById(id);
  const plate = $("plate");
  const view = $("view");
  const g = view.getContext("2d");
  const pitch = $("pitch");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAX = 26000;
  let n = Math.min(innerWidth, innerHeight) < 500 ? 10000 : 18000;
  let write = n; // the next grain to replace once the plate is full
  const x = new Float32Array(MAX).map(Math.random);
  const y = new Float32Array(MAX).map(Math.random);
  const hop = new Float32Array(MAX); // how high it just jumped, for its size
  const G = 160;
  const field = new Float32Array((G + 1) * (G + 1)); // how hard each spot shakes
  const want = new Float32Array(field.length);
  let tone = 0;
  let S, dpr, img, px;
  let colour = [];
  let pour = null;

  const hz = () => 110 * 2 ** ((+pitch.value / 1000) * 3.2);
  function tune() {
    const k = (+pitch.value / 1000) * (modes.length - 1);
    const i = Math.min(modes.length - 2, Math.floor(k));
    // each pattern holds for a while, then gives way to the next; in between the plate is confused
    const t = Math.min(1, Math.max(0, (k - i - 0.35) / 0.3));
    const wave = ([a, b], u, v) => Math.cos(a * Math.PI * u) * Math.cos(b * Math.PI * v) - Math.cos(b * Math.PI * u) * Math.cos(a * Math.PI * v);
    for (let r = 0; r <= G; r++) for (let c = 0; c <= G; c++) {
      const u = c / G;
      const v = r / G;
      want[r * (G + 1) + c] = Math.abs(wave(modes[i], u, v) * (1 - t) + wave(modes[i + 1], u, v) * t);
    }
    $("out").textContent = Math.round(hz()) + " Hz";
    pitch.setAttribute("aria-valuetext", Math.round(hz()) + " hertz");
    if (osc) osc.frequency.setTargetAtTime(hz(), ac.currentTime, 0.03);
  }

  function shake(dt) {
    const slow = still ? 1 : 1 - Math.exp(-dt * 8);
    for (let i = 0; i < field.length; i++) field[i] += (want[i] - field[i]) * slow;
    const far = 0.55 * Math.sqrt(dt) * 0.36 * SM.a;
    for (let i = 0; i < n; i++) {
      const f = field[((y[i] * G + 0.5) | 0) * (G + 1) + ((x[i] * G + 0.5) | 0)];
      const s = f * far + 0.0004;
      x[i] += (Math.random() + Math.random() - 1) * s;
      y[i] += (Math.random() + Math.random() - 1) * s;
      hop[i] = f;
      if (x[i] < 0) x[i] = -x[i];
      if (y[i] < 0) y[i] = -y[i];
      if (x[i] > 1) x[i] = 2 - x[i];
      if (y[i] > 1) y[i] = 2 - y[i];
    }
  }
  function draw() {
    px.fill(0);
    const w = img.width;
    const d = Math.max(1, Math.round(dpr * (S > 560 ? 1.7 : 1.2)));
    for (let i = 0; i < n; i++) {
      const c = hop[i] > 0.35 ? colour[1] : colour[0]; // grains still jumping show the warm colour
      const X = Math.min(w - d, (x[i] * w) | 0);
      const Y = Math.min(w - d, (y[i] * w) | 0);
      for (let q = 0; q < d; q++) px.fill(c, (Y + q) * w + X, (Y + q) * w + X + d);
    }
    g.putImageData(img, 0, 0);
  }

  let before = 0;
  function tick(t) {
    const dt = Math.min(0.04, (t - before) / 1000 || 0.016) * SM.speed;
    before = t;
    if (pour) for (let k = 0; k < 40; k++) {
      const a = Math.random() * 6.283;
      const r = Math.sqrt(Math.random()) * 0.045;
      const i = n < MAX ? n++ : (write = (write + 1) % MAX);
      x[i] = Math.min(1, Math.max(0, pour[0] + Math.cos(a) * r));
      y[i] = Math.min(1, Math.max(0, pour[1] + Math.sin(a) * r));
    }
    for (let k = 0; k < 2; k++) shake(dt / 2);
    draw();
    requestAnimationFrame(tick);
  }

  const at = (e) => { const r = plate.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  plate.addEventListener("pointerdown", (e) => { if (e.button) return; plate.setPointerCapture(e.pointerId); pour = at(e); });
  plate.addEventListener("pointermove", (e) => { if (pour) pour = at(e); });
  plate.addEventListener("pointerup", () => (pour = null));
  plate.addEventListener("pointercancel", () => (pour = null));
  pitch.addEventListener("input", tune);
  let slide = 0;
  $("next").addEventListener("click", () => { // slides to the middle of the next pattern
    const step = 1000 / (modes.length - 1);
    const now = Math.round((slide || +pitch.value) / step);
    const to = ((now + 1) % modes.length) * step;
    const mine = (slide = to || 0.01);
    const from = +pitch.value;
    const t0 = performance.now();
    const go = (t) => {
      if (slide !== mine) return;
      const k = still ? 1 : Math.min(1, Math.max(0, (t - t0) / SM.ms(420)));
      pitch.value = from + (to - from) * (1 - (1 - k) ** 2);
      tune();
      if (k < 1) requestAnimationFrame(go);
      else slide = 0;
    };
    requestAnimationFrame(go);
  });
  pitch.addEventListener("pointerdown", () => (slide = 0));

  /* ---- the tone, only when asked for ---- */
  let ac, osc, vol;
  $("sound").addEventListener("click", () => {
    const on = $("sound").getAttribute("aria-pressed") !== "true";
    if (on && !ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      osc = ac.createOscillator();
      vol = ac.createGain();
      vol.gain.value = 0;
      osc.frequency.value = hz();
      osc.connect(vol).connect(ac.destination);
      osc.start();
    }
    if (on) ac.resume();
    vol.gain.setTargetAtTime(on ? 0.07 : 0, ac.currentTime, 0.05);
    $("sound").setAttribute("aria-pressed", on);
    $("sound").textContent = on ? "Sound on" : "Sound off";
  });
  document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

  function size() {
    S = plate.clientWidth;
    if (!S) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(S * dpr);
    view.width = view.height = w;
    img = g.createImageData(w, w);
    px = new Uint32Array(img.data.buffer);
    const s = getComputedStyle(document.documentElement);
    colour = ["--ink", "--hot"].map((v) => { const h = s.getPropertyValue(v).trim(); return (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0; });
    draw();
  }
  tune();
  field.set(want);
  if (still) for (let k = 0; k < 160; k++) shake(0.02);
  size();
  new ResizeObserver(size).observe(plate);
  addEventListener("sm:change", size);
  requestAnimationFrame((t) => { before = t; tick(t); });
})();

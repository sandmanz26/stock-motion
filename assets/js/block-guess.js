(() => {
  const rounds = [
    { img: "word-moto", a: "A motorcycle", b: ["A camera", "A beetle", "An armchair"] },
    { img: "pr-umbrella", a: "A red umbrella", b: ["A cherry", "A stop sign", "A lone poppy"] },
    { img: "nm-noodles", a: "Fried noodles", b: ["A campfire", "A bird nest", "City lights"] },
    { img: "pr-dove", a: "A white dove", b: ["A paper plane", "A dropped shirt", "A lily"] },
    { img: "fw-kite", a: "A giant kite", b: ["A ship", "A circus tent", "A crow"] },
    { img: "ho-key", a: "An old key", b: ["A trumpet", "A seahorse", "A ladle"] },
    { img: "ho-hammock", a: "A hammock", b: ["A bridge", "A volleyball net", "A fishing boat"] },
  ];
  const DEEP = 7; // 128 blocks across at the finest
  const PX = 1024;
  const $ = (id) => document.getElementById(id);
  const board = $("board");
  const view = $("view");
  view.width = view.height = PX;
  const g = view.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TIME = 260;
  let round = 0;
  let levels = []; // average colours, one table per depth
  let cells = new Map(); // "depth,x,y" for every block on the board
  let moving = new Set(); // blocks still settling
  let blocks = 0;
  let over = false;
  let ready = 0;
  let awake = false;
  let auto = 0;

  const key = (d, x, y) => (d << 16) | (x << 8) | y;
  async function load() {
    const mine = ++ready;
    levels = [];
    const im = Object.assign(new Image(), { src: `../assets/img/${rounds[round].img}.webp` });
    await im.decode();
    if (mine !== ready) return;
    const n = 1 << DEEP;
    const c = document.createElement("canvas");
    c.width = c.height = n * 2;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high";
    const s = Math.min(im.naturalWidth, im.naturalHeight);
    x.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, n * 2, n * 2);
    const d = x.getImageData(0, 0, n * 2, n * 2).data;
    let up = { n: n * 2, v: Float32Array.from({ length: n * n * 12 }, (_, i) => d[((i / 3) | 0) * 4 + (i % 3)]) };
    for (let k = DEEP; k >= 0; k--) { // each table is the one below it, four blocks at a time
      const m = 1 << k;
      const v = new Float32Array(m * m * 3);
      for (let yy = 0; yy < m; yy++) for (let xx = 0; xx < m; xx++) for (let q = 0; q < 3; q++) {
        const i = (yy * 2 * up.n + xx * 2) * 3 + q;
        const j = i + up.n * 3;
        v[(yy * m + xx) * 3 + q] = (up.v[i] + up.v[i + 3] + up.v[j] + up.v[j + 3]) / 4;
      }
      levels[k] = up = { n: m, v };
    }
    cells = new Map();
    moving = new Set();
    blocks = 0;
    over = false;
    g.clearRect(0, 0, PX, PX);
    for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) add(2, xx, yy, null);
    count();
    wake();
  }
  const tone = (d, x, y) => { const l = levels[d]; const i = (y * l.n + x) * 3; return [l.v[i], l.v[i + 1], l.v[i + 2]]; };
  function add(d, x, y, from) {
    const c = { d, x, y, to: tone(d, x, y), from, t: 0 };
    if (!from) c.from = c.to;
    cells.set(key(d, x, y), c);
    moving.add(c);
    blocks++;
  }
  const count = () => ($("n").textContent = blocks.toLocaleString("en"));

  function split(c, delay = 0) {
    if (c.d >= DEEP) return;
    cells.delete(key(c.d, c.x, c.y));
    moving.delete(c);
    blocks--;
    for (let q = 0; q < 4; q++) {
      add(c.d + 1, c.x * 2 + (q & 1), c.y * 2 + (q >> 1), c.to);
      if (delay) cells.get(key(c.d + 1, c.x * 2 + (q & 1), c.y * 2 + (q >> 1))).t = -delay;
    }
  }
  // the block under a point, both from 0 to 1
  function under(u, v) {
    if (u < 0 || v < 0 || u >= 1 || v >= 1) return;
    for (let d = 2; d <= DEEP; d++) {
      const c = cells.get(key(d, Math.floor(u * (1 << d)), Math.floor(v * (1 << d))));
      if (c) return c;
    }
  }
  function cross(u, v) {
    if (over || !levels[0]) return;
    const c = under(u, v);
    if (c && c.t >= TIME * 0.4) { split(c); count(); wake(); }
  }

  function paint(c) {
    const s = PX / (1 << c.d);
    const k = Math.min(1, Math.max(0, c.t) / TIME);
    const e = 1 - (1 - k) ** 3;
    const x = c.x * s;
    const y = c.y * s;
    // new blocks pop: they start small on their parent's colour and settle into place
    g.fillStyle = `rgb(${c.from.map(Math.round)})`;
    g.fillRect(x, y, s, s);
    if (c.t < 0) return;
    const over = 1 + Math.sin(k * Math.PI) * 0.16 * SM.a;
    const w = s * (0.45 + 0.55 * e) * Math.min(over, 1.3);
    g.fillStyle = `rgb(${c.to.map((v, i) => Math.round(c.from[i] + (v - c.from[i]) * e))})`;
    const m = Math.min(w, s);
    g.fillRect(x + (s - m) / 2, y + (s - m) / 2, m, m);
  }
  let before = 0;
  function tick(t) {
    const dt = Math.min(50, t - before) * SM.speed;
    before = t;
    if (auto > 0) { // a short demonstration until someone takes over
      auto -= dt;
      const q = auto / 420;
      cross(0.5 + Math.sin(q) * 0.27, 0.47 + Math.cos(q * 0.7) * 0.3);
    }
    for (const c of moving) {
      c.t = still ? TIME : c.t + dt;
      paint(c);
      if (c.t >= TIME) moving.delete(c);
    }
    awake = moving.size > 0 || auto > 0;
    if (awake) requestAnimationFrame(tick);
  }
  const wake = () => { if (!awake) { awake = true; before = performance.now(); requestAnimationFrame(tick); } };

  /* ---- pointer: walk along the line between two events so a fast stroke skips nothing ---- */
  let last = null;
  const spot = (e) => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  function stroke(e) {
    const p = spot(e);
    auto = 0;
    const a = last || p;
    const n = Math.max(1, Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) * 90));
    for (let i = 1; i <= n; i++) cross(a[0] + ((p[0] - a[0]) * i) / n, a[1] + ((p[1] - a[1]) * i) / n);
    last = p;
    cursor = null;
  }
  board.addEventListener("pointerdown", (e) => { last = null; board.setPointerCapture(e.pointerId); stroke(e); });
  board.addEventListener("pointermove", stroke);
  board.addEventListener("pointerleave", () => (last = null));
  let cursor = null;
  board.addEventListener("keydown", (e) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    auto = 0;
    cursor = cursor ? cursor.map((v, i) => Math.min(0.99, Math.max(0.01, v + d[i] / 16))) : [0.47, 0.47];
    cross(...cursor);
  });

  /* ---- the guess ---- */
  function deal() {
    const r = rounds[round];
    $("title").textContent = "What is it?";
    $("next").textContent = "Next picture";
    $("pick").textContent = "";
    [r.a, ...r.b].map((t) => [Math.random(), t]).sort((a, b) => a[0] - b[0]).forEach(([, t]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t;
      b.addEventListener("click", () => {
        auto = 0;
        if (t !== r.a) { b.disabled = true; b.classList.add("wrong"); $("title").textContent = "Not that"; return; }
        b.classList.add("right");
        [...$("pick").children].forEach((c) => (c.disabled = true));
        $("title").textContent = "That’s it";
        reveal();
      });
      $("pick").appendChild(b);
    });
  }
  function reveal() { // every block splits down to the finest, spreading from the middle
    over = true;
    const score = blocks;
    const step = () => {
      const list = [...cells.values()].filter((c) => c.d < DEEP);
      if (!over || !list.length) return;
      for (const c of list) { const m = 1 << c.d; split(c, still ? 0 : Math.hypot((c.x + 0.5) / m - 0.5, (c.y + 0.5) / m - 0.5) * 260); }
      wake();
      setTimeout(step, still ? 0 : SM.ms(190));
    };
    step();
    $("n").textContent = score.toLocaleString("en");
  }
  $("next").addEventListener("click", () => {
    auto = 0;
    round = (round + 1) % rounds.length;
    deal();
    load();
  });
  deal();
  load().then(() => { if (!still) { auto = 2600; wake(); } });
})();

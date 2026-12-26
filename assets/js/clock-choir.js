(() => {
  const cities = [
    { n: "Jakarta", z: "Asia/Jakarta" },
    { n: "Lagos", z: "Africa/Lagos" },
    { n: "Lima", z: "America/Lima" },
    { n: "Oslo", z: "Europe/Oslo" },
  ];
  // two hands per clock, six clocks per digit. u r d l: up, right, down, left. x: resting
  const digits = ["rd ld ud ud ur ul", "xx dd xx ud xx uu", "rr ld rd ul ur ll", "rr ld rr ul rr ul", "dd dd ur ud xx uu", "rd ll ur ld rr ul", "rd ll ud ld ur ul", "rr ld xx ud xx uu", "rd ld ur ul ur ul", "rd ld ur ud rr ul"].map((d) => d.split(" "));
  const angle = { u: 0, r: 90, d: 180, l: 270, x: 225 };
  const $ = (id) => document.getElementById(id);
  const wall = $("wall");
  const view = $("view");
  const g = view.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let city = 0;
  let clocks = [];
  let W, H, dpr, S, tall;
  let time = "";
  let mouse = null;

  const now = () => new Intl.DateTimeFormat("en-GB", { timeZone: cities[city].z, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()).replace(/\D/g, "").replace(/^24/, "00");
  function words() {
    const h = +time.slice(0, 2);
    const part = h < 5 ? "is asleep" : h < 11 ? "is having breakfast" : h < 15 ? "is out for lunch" : h < 19 ? "is heading home" : "is staying up";
    $("say").textContent = `${cities[city].n} ${part}`;
  }
  // set new targets; every hand goes on in its own direction and takes extra turns
  function show(turns, from) {
    const far = Math.max(1, ...clocks.map((c) => (from ? Math.hypot(c.x - from.x, c.y - from.y) : c.x)));
    clocks.forEach((c) => {
      const d = digits[+time[c.digit]][c.cell];
      c.wait = still ? 0 : ((from ? Math.hypot(c.x - from.x, c.y - from.y) : c.x) / far) * (turns ? 0.9 : 0.25);
      c.hands.forEach((h, k) => {
        const way = k ? -1 : 1;
        const want = angle[d[k]];
        const gap = (((want - h.to) * way) % 360 + 360) % 360;
        h.to += way * (gap + 360 * Math.round(turns * SM.a));
      });
    });
    view.setAttribute("aria-label", `${cities[city].n}, ${time.slice(0, 2)}:${time.slice(2)}`);
  }

  function build() {
    W = wall.clientWidth;
    H = wall.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    view.width = Math.round(W * dpr);
    view.height = Math.round(H * dpr);
    tall = W < H * 1.25;
    const cols = tall ? 4 : 8;
    const rows = tall ? 6 : 3;
    const gapX = tall ? 0.35 : 0.9; // air between the pairs
    const gapY = tall ? 0.6 : 0;
    S = Math.min(W / (cols + gapX), H / (rows + gapY));
    const x0 = tall ? (W - S * (cols + gapX)) / 2 : 0;
    const y0 = (H - S * (rows + gapY)) / 2;
    const old = clocks;
    clocks = [];
    for (let digit = 0; digit < 4; digit++) for (let cell = 0; cell < 6; cell++) {
      const col = (cell % 2) + (digit % 2) * 2 + (!tall && digit > 1 ? 4 : 0);
      const row = ((cell / 2) | 0) + (tall && digit > 1 ? 3 : 0);
      const add = tall ? (digit % 2) * gapX : [0, 0.15, 0.75, 0.9][digit];
      const c = old[clocks.length] || { hands: [{ a: 225, to: 225 }, { a: 225, to: 225 }], wait: 0 };
      clocks.push(Object.assign(c, { digit, cell, x: x0 + S * (col + add + 0.5), y: y0 + S * (row + 0.5 + (tall && digit > 1 ? gapY : 0)) }));
    }
  }

  function draw() {
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue("--ink").trim();
    const hot = css.getPropertyValue("--hot").trim();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const r = S * 0.485;
    g.fillStyle = hot;
    g.beginPath();
    for (const c of clocks) { g.moveTo(c.x + r, c.y); g.arc(c.x, c.y, r, 0, 7); }
    g.fill();
    g.strokeStyle = ink;
    g.lineCap = "round";
    g.lineWidth = S * 0.13;
    g.beginPath();
    for (const c of clocks) for (const h of c.hands) {
      const a = ((h.a + (h.lean || 0)) * Math.PI) / 180;
      g.moveTo(c.x, c.y);
      g.lineTo(c.x + Math.sin(a) * r * 0.86, c.y - Math.cos(a) * r * 0.86);
    }
    g.stroke();
  }

  let before = 0;
  function tick(t) {
    const dt = Math.min(0.05, (t - before) / 1000) * SM.speed;
    before = t;
    const next = now();
    if (next !== time) { time = next; words(); show(0); }
    for (const c of clocks) {
      c.wait -= dt;
      const d = mouse ? Math.hypot(c.x - mouse.x, c.y - mouse.y) : 1e9;
      const pull = mouse && !still ? Math.max(0, Math.min(1, 1.5 - d / (S * 2.1))) : 0; // clocks near the pointer look at it
      const to = mouse ? (Math.atan2(mouse.x - c.x, c.y - mouse.y) * 180) / Math.PI : 0;
      c.hands.forEach((h) => {
        if (still) h.a = h.to;
        else if (c.wait <= 0) { // smooth like a motor: speeds up, keeps to a top speed, slows down
          const left = h.to - h.a;
          const best = Math.sign(left) * Math.min(Math.abs(left) * 2.6, 300);
          h.v = (h.v || 0) + (best - (h.v || 0)) * (1 - Math.exp(-dt * 6));
          h.a += h.v * dt;
          if (Math.abs(left) < 0.05 && Math.abs(h.v) < 0.5) { h.a = h.to; h.v = 0; }
        }
        const lean = h.lean || 0;
        const aim = pull ? ((((to - h.a) % 360) + 540) % 360) - 180 : 0;
        const go = (((aim * pull - lean) % 360) + 540) % 360 - 180;
        h.lean = lean + go * (1 - Math.exp(-dt * 7));
        if (Math.abs(h.lean) > 360) h.lean %= 360;
      });
    }
    draw();
    requestAnimationFrame(tick);
  }

  const at = (e) => { const r = wall.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  wall.addEventListener("pointermove", (e) => (mouse = at(e)));
  wall.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") mouse = at(e); });
  wall.addEventListener("pointerleave", () => (mouse = null));
  wall.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") mouse = null; });
  wall.addEventListener("pointercancel", () => (mouse = null));
  wall.addEventListener("click", (e) => { const p = at(e); mouse = null; show(1, p); }); // a tap sends every hand round once, starting there

  const tabs = cities.map((c, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = c.n;
    b.addEventListener("click", () => pick(i));
    return $("city").appendChild(b);
  });
  function pick(i) {
    city = i;
    tabs.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    time = now();
    words();
    show(1);
  }
  build();
  pick(0);
  new ResizeObserver(() => { build(); draw(); }).observe(wall);
  requestAnimationFrame((t) => { before = t; tick(t); });
})();

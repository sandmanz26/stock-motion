(() => {
  // from the top of the sandwich down; w is the width next to the bread
  const layers = [
    { t: "Bun", img: "ll-top", w: 1, r: 421 / 797, bg: "#ffa9b8", d: "Brioche, baked at five every morning and brushed with butter twice." },
    { t: "Pickle", img: "ll-pickle", w: 0.98, r: 538 / 837, bg: "#ffd9ec", d: "Cucumber and carrot, two days in rice vinegar and palm sugar." },
    { t: "Egg", img: "ll-egg", w: 1.08, r: 394 / 900, bg: "#ff7a59", d: "Fried hard at the edge and soft in the middle. It will run." },
    { t: "Chicken", img: "ll-chicken", w: 0.98, r: 408 / 704, bg: "#a8d8ff", d: "Double dipped for the crunch, then covered in our red sambal." },
    { t: "Tomato", img: "ll-tomato", w: 0.94, r: 421 / 718, bg: "#b9ebc4", d: "Three thick slices, salted ten minutes before they go in." },
    { t: "Lettuce", img: "ll-lettuce", w: 1.14, r: 450 / 900, bg: "#ffe45c", d: "Cold, frilly, and there to keep the bread dry." },
    { t: "Base", img: "ll-base", w: 1, r: 492 / 731, bg: "#cbb8ff", d: "Toasted on the cut side only, so it holds everything up." },
  ];
  const home = "#ffc629";
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const n = layers.length;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  layers.forEach((l, i) => {
    l.li = document.createElement("li");
    l.li.innerHTML = `<h2><span>${l.t}</span></h2><p>${l.d}</p>`;
    l.im = new Image();
    l.im.src = `../assets/img/${l.img}.webp`;
    l.im.alt = "";
    $("notes").appendChild(l.li);
    if (still) l.li.prepend(l.im);
    else {
      l.im.style.zIndex = n - i;
      stage.appendChild(l.im);
    }
  });
  if (still) {
    document.body.classList.add("flat");
    $("end").classList.add("on");
    return;
  }

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
  const mix = (a, b, t) => a + (b - a) * t;
  const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  let stops;
  const tint = () => (stops = [home, ...layers.map((l) => l.bg), home].map((h, i, all) => rgb(SM.on && (!i || i === all.length - 1) ? SM.bg : SM.c(h))));
  tint();

  let W, H, U, tall;
  function size() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    tall = W <= H;
    U = Math.min(W * 0.66, H * 0.48);
    layers.forEach((l) => { l.im.style.width = `${U * l.w * 1.35}px`; l.im.style.height = `${U * l.w * l.r * 1.35}px`; });
  }

  let s = 0; // 0 closed, 1 to 7 one stop per layer, 8 closed again
  let speed = 0;
  function render() {
    const lift = smooth((s - 0.12) / 0.75) * (1 - smooth((s - 7.25) / 0.6));
    const raw = clamp(s - 1, 0, n - 1);
    const base = Math.floor(raw);
    const f = base + smooth((raw - base - 0.18) / 0.64); // rest on each layer for a moment
    const land = clamp((s - 7.72) / 0.28);
    const squash = Math.sin(land * Math.PI) * 0.07 * (s > 7.72 ? 1 : 0);
    const fx = tall ? W * 0.5 : W * 0.7;
    const fy = tall ? H * 0.4 : H * 0.5;
    layers.forEach((l, i) => {
      const w = U * l.w;
      const h = w * l.r;
      const d = i - f;
      const near = 1 - Math.min(1, Math.abs(d));
      const cy = H * 0.66 + (i - (n - 1) / 2) * U * 0.105 * (1 - squash * 3);
      const x = mix(W * 0.5, fx, lift);
      const y = mix(cy, fy + d * H * (tall ? 0.78 : 0.52), lift);
      const z = mix(1, mix(0.78, 1.32, smooth(near)), lift);
      const turn = lift * SM.a * (d * 9 + speed * (i % 2 ? 1 : -1) * 5);
      l.im.style.transform = `translate(${x - (w * 1.35) / 2}px,${y - (h * 1.35) / 2}px) rotate(${turn}deg) scale(${(z / 1.35) * (1 + squash)},${(z / 1.35) * (1 - squash)})`;
      l.li.classList.toggle("on", lift > 0.6 && Math.round(f) === i);
    });
    const c = clamp(s < 1 ? smooth(s) : s > 7 ? 7 + smooth((s - 7) / 0.8) : f + 1, 0, stops.length - 1);
    const a = Math.min(Math.floor(c), stops.length - 2);
    stage.style.background = document.body.style.background = `rgb(${stops[a].map((v, k) => Math.round(mix(v, stops[a + 1][k], c - a)))})`;
    $("start").classList.toggle("on", s < 0.3);
    $("end").classList.toggle("on", s > 7.6);
  }

  let running = false;
  function tick() {
    const goal = clamp(scrollY / ($("run").offsetHeight - H)) * (n + 1);
    const gap = goal - s;
    s += gap * SM.k(0.12);
    speed += (clamp(gap * 1.6, -1, 1) - speed) * 0.2;
    if (Math.abs(gap) < 0.0005 && Math.abs(speed) < 0.005) { s = goal; speed = 0; running = false; }
    render();
    if (running) requestAnimationFrame(tick);
  }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", () => { size(); wake(); });
  addEventListener("sm:change", () => { tint(); wake(); });
  size();
  render();
  wake();
})();

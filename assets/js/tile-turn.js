(() => {
  const stops = [
    { t: "Morning train", img: "tt-train", d: "Sit on the left. The viaduct comes nineteen minutes after the second tea seller." },
    { t: "Lantern harbour", img: "tt-harbour", d: "The boats leave when the last lantern is lit, so nobody can tell you the time." },
    { t: "Above the clouds", img: "tt-volcano", d: "Start walking at two in the morning. Bring a jacket and something sweet." },
    { t: "Lighthouse noon", img: "tt-light", d: "One keeper, one bench, one hundred and twelve steps. The shade is free." },
  ];
  const $ = (id) => document.getElementById(id);
  const field = $("field");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const src = (i) => `url("../assets/img/${stops[i].img}.webp")`;
  const RATIO = 16 / 9;
  let tiles = [];
  let W, H, size;
  let now = 0;
  let busy = false;
  let next = null; // a choice made while the wave is still running
  let run = 0;

  const pics = stops.map((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", s.t);
    b.style.backgroundImage = src(i);
    b.addEventListener("click", () => {
      const f = field.getBoundingClientRect();
      const r = b.getBoundingClientRect();
      go(i, r.left + r.width / 2 - f.left, H); // the wave starts below the picture you chose
    });
    return $("pick").appendChild(b);
  });
  function label(i) {
    $("name").textContent = stops[i].t;
    $("text").textContent = stops[i].d;
    pics.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  }

  function build() {
    const w = field.clientWidth;
    const h = field.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    run++;
    busy = false;
    W = w;
    H = h;
    size = Math.max(44, Math.sqrt((W * H) / 66)); // about 66 tiles on any screen
    const cols = Math.max(3, Math.round(W / size));
    const rows = Math.max(2, Math.round(H / size));
    const tw = W / cols;
    const th = H / rows;
    // cover the field with the picture, like object-fit
    const pw = Math.max(W, H * RATIO);
    const ph = pw / RATIO;
    field.textContent = "";
    tiles = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const el = document.createElement("div");
      el.className = "tile";
      el.style.cssText = `left:${x * tw}px;top:${y * th}px;width:${tw}px;height:${th}px`;
      el.innerHTML = '<div class="flip"><i></i><i></i></div>';
      const flip = el.firstChild;
      const [a, b] = flip.children;
      for (const f of [a, b]) {
        f.style.backgroundSize = `${pw}px ${ph}px`;
        f.style.backgroundPosition = `${(W - pw) / 2 - x * tw - 1}px ${(H - ph) / 2 - y * th - 1}px`;
      }
      a.style.backgroundImage = src(now);
      b.hidden = true;
      field.appendChild(el);
      tiles.push({ el, flip, a, b, x: (x + 0.5) * tw, y: (y + 0.5) * th });
    }
  }

  async function go(i, px, py) {
    if (busy) { next = [i, px, py]; return; }
    if (i === now) return;
    label(i);
    if (still) {
      now = i;
      tiles.forEach((t) => (t.a.style.backgroundImage = src(i)));
      return;
    }
    busy = true;
    const mine = ++run;
    await Object.assign(new Image(), { src: `../assets/img/${stops[i].img}.webp` }).decode().catch(() => {});
    if (mine !== run) { now = i; tiles.forEach((t) => (t.a.style.backgroundImage = src(i))); return; } // rebuilt meanwhile
    const far = Math.max(...tiles.map((t) => Math.hypot(t.x - px, t.y - py)));
    now = i;
    await Promise.all(tiles.map((t) => {
      const dx = t.x - px;
      const dy = t.y - py;
      const d = Math.hypot(dx, dy) || 1;
      const axis = `${(-dy / d).toFixed(4)},${(dx / d).toFixed(4)},0`; // each tile tips away from the touch
      t.b.hidden = false;
      t.b.style.backgroundImage = src(i);
      t.b.style.transform = `rotate3d(${axis},180deg)`;
      const lift = size * 0.9 * SM.a;
      return t.flip.animate([
        { transform: `translateZ(0) rotate3d(${axis},0deg)`, easing: "cubic-bezier(.5,0,.7,.6)" },
        { transform: `translateZ(${lift}px) rotate3d(${axis},95deg)`, easing: "cubic-bezier(.25,.5,.3,1)" },
        { transform: `translateZ(0) rotate3d(${axis},180deg)` },
      ], { duration: 720, delay: (d / far) * 780, fill: "both" }).finished.then((a) => {
        t.a.style.backgroundImage = src(i);
        t.b.hidden = true;
        a.cancel();
      }, () => {});
    }));
    if (mine !== run) return;
    busy = false;
    if (next) { const n = next; next = null; go(...n); }
  }

  field.addEventListener("click", (e) => {
    const r = field.getBoundingClientRect();
    go(((next ? next[0] : now) + 1) % stops.length, e.clientX - r.left, e.clientY - r.top);
  });
  addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) go((now + d + stops.length) % stops.length, d > 0 ? W : 0, H / 2);
  });

  // tiles under the mouse rise toward it
  const rise = (px, py) => tiles.forEach((t) => {
    const dx = t.x - px;
    const dy = t.y - py;
    const k = Math.max(0, 1 - Math.hypot(dx, dy) / (size * 2.4));
    const want = k > 0 ? `translateZ(${(k * k * size * 0.75 * SM.a).toFixed(1)}px) rotateX(${((dy / size) * k * -14 * SM.a).toFixed(1)}deg) rotateY(${((dx / size) * k * 14 * SM.a).toFixed(1)}deg)` : "";
    if (t.want !== want) t.el.style.transform = t.want = want;
  });
  if (!still) {
    field.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = field.getBoundingClientRect();
      rise(e.clientX - r.left, e.clientY - r.top);
    });
    field.addEventListener("pointerleave", () => rise(-1e5, -1e5));
  }

  label(0);
  build();
  new ResizeObserver(build).observe(field);
})();

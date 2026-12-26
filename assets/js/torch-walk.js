(() => {
  // where each animal looks out of the picture, in parts of its width and height
  const animals = [
    { n: "Tapir", x: 0.17, y: 0.645, gap: 0.022 },
    { n: "Hornbill", x: 0.273, y: 0.137, gap: 0.0153 },
    { n: "Leopard cat", x: 0.382, y: 0.675, gap: 0.017 },
    { n: "Slow loris", x: 0.525, y: 0.237, gap: 0.0104 },
    { n: "Tree frog", x: 0.641, y: 0.662, gap: 0.0216 },
    { n: "Orangutan", x: 0.766, y: 0.301, gap: 0.0078 },
    { n: "Pangolin", x: 0.8585, y: 0.76, gap: 0.0172 },
  ];
  const RATIO = 16 / 9;
  const $ = (id) => document.getElementById(id);
  const night = $("night");
  const scene = $("scene");
  const lit = $("lit");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let W, H, iw, ih, R, low;
  const want = { x: 0, y: 0 }; // on the screen
  const beam = { x: 0, y: 0, r: 0 };
  let cam = 0;
  let camY = 0;
  let touched = false;
  let calm = 0; // hold still and your eyes get used to the dark
  let found = 0;
  let before = 0;

  const eyes = animals.map((a, i) => {
    const el = document.createElement("div");
    el.className = "eyes";
    el.style.cssText = `left:${a.x * 100}%;top:${a.y * 100}%;width:${a.gap * 200}%;animation-delay:${-i * 0.77}s`;
    el.innerHTML = `<i></i><i></i><b>${a.n}</b>`;
    scene.appendChild(el);
    return Object.assign(a, { el, look: 0, seen: false });
  });

  function tell() {
    const n = eyes.length;
    $("count").textContent = !found ? "None found yet" : found === n ? "All seven found" : `${found} of ${n} found`;
  }
  function lights(on) {
    $("stage").classList.toggle("done", on);
    $("lights").textContent = on ? "Dark again" : "Lights on";
    eyes.forEach((e) => { e.look = 0; if (!on) e.seen = false; e.el.classList.toggle("seen", on || e.seen); });
    if (!on) { found = 0; tell(); }
  }
  $("lights").addEventListener("click", () => lights(!$("stage").classList.contains("done")));

  function tick(t) {
    const dt = Math.min(0.05, (t - before) / 1000 || 0.016) * SM.speed;
    before = t;
    if (!touched && !still) { // until someone takes the torch it wanders by itself
      want.x = W * (0.5 + Math.sin(t / 2600) * 0.4);
      want.y = H * (0.42 + Math.sin(t / 1700) * 0.2);
    }
    const f = 1 - Math.exp(-dt * 9);
    const px = beam.x;
    const py = beam.y;
    beam.x += (want.x - beam.x) * (still ? 1 : f);
    beam.y += (want.y - beam.y) * (still ? 1 : f);
    const moved = Math.hypot(beam.x - px, beam.y - py);
    calm += ((moved < 0.8 ? 1 : 0) - calm) * (1 - Math.exp(-dt * 1.4));
    // the forest is wider than a phone: near an edge the view walks that way, in the middle it stands still
    const edge = (v, size) => { const q = v / size; return q > 0.72 ? (q - 0.72) / 0.28 : q < 0.28 ? (q - 0.28) / 0.28 : 0; };
    const walk = Math.max(W, 700) * 1.1 * dt;
    cam = clamp(cam - edge(beam.x, W) * walk, W - iw, 0);
    camY = clamp(camY - edge(beam.y, H - low) * walk * 0.6, H - low - ih, 0);
    const shake = still ? 0 : (Math.sin(t / 90) + Math.sin(t / 37)) * 0.004;
    beam.r = R * (0.8 + calm * 0.45 + shake) * (0.5 + SM.a * 0.5);
    const x = beam.x - cam;
    const y = beam.y - camY;
    scene.style.transform = `translate3d(${cam.toFixed(1)}px,${camY.toFixed(1)}px,0)`;
    lit.style.setProperty("--x", x.toFixed(1) + "px");
    lit.style.setProperty("--y", y.toFixed(1) + "px");
    lit.style.setProperty("--r", beam.r.toFixed(1) + "px");
    if (touched) for (const e of eyes) {
      if (e.seen) continue;
      const near = Math.hypot(e.x * iw - x, e.y * ih - y) < beam.r * 0.55;
      e.look = near ? e.look + dt : 0;
      if (e.look > 0.35) {
        e.seen = true;
        e.el.classList.add("seen");
        found++;
        tell();
      }
    }
    requestAnimationFrame(tick);
  }

  const aim = (e) => {
    const r = night.getBoundingClientRect();
    touched = true;
    want.x = e.clientX - r.left;
    want.y = clamp(e.clientY - r.top - (e.pointerType === "touch" ? 70 : 0), 0, H); // a finger would cover the light
  };
  night.addEventListener("pointerdown", (e) => { night.setPointerCapture(e.pointerId); aim(e); });
  night.addEventListener("pointermove", aim);
  addEventListener("keydown", (e) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    touched = true;
    want.x = clamp(want.x + d[0] * Math.min(70, W * 0.1), 0, W);
    want.y = clamp(want.y + d[1] * 50, 0, H);
  });
  function size() {
    W = night.clientWidth;
    H = night.clientHeight;
    low = $("say").offsetHeight * 0.75; // lets the undergrowth rise above the words
    ih = Math.max(H, W / RATIO);
    iw = ih * RATIO;
    R = clamp(Math.min(W, H) * 0.36, 110, 330);
    scene.style.width = iw + "px";
    scene.style.height = ih + "px";
    want.x = clamp(want.x || W * 0.5, 0, W);
    want.y = clamp(want.y || H * 0.4, 0, H);
  }
  size();
  cam = (W - iw) / 2;
  beam.x = want.x;
  beam.y = want.y;
  new ResizeObserver(size).observe(night);
  tell();
  requestAnimationFrame((t) => { before = t; tick(t); });
})();

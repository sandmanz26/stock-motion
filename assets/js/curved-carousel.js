(() => {
  // ar = natural width / height of each image, used for a cover crop
  const all = [
    { title: "Dune Song", img: "hero-dune", ar: 16 / 9 },
    { title: "Oblique Type", img: "pf-chrome", ar: 4 / 3 },
    { title: "Neon Ride", img: "word-neon", ar: 3 / 4 },
    { title: "Grand Tonic", img: "pf-collage", ar: 4 / 3 },
    { title: "Sinar Pagi", img: "story-poster", ar: 3 / 4 },
    { title: "Casa Terra", img: "pf-stairs", ar: 4 / 3 },
    { title: "Volta Motors", img: "word-moto", ar: 3 / 4 },
    { title: "Satin Room", img: "pf-satin", ar: 4 / 3 },
    { title: "Frostline", img: "word-ice", ar: 3 / 4 },
    { title: "Mellow Goods", img: "pf-vases", ar: 4 / 3 },
    { title: "Red Hall", img: "word-dancer", ar: 3 / 4 },
    { title: "Verdant", img: "word-botanic", ar: 3 / 4 },
  ];

  const P = 1000; // matches the CSS perspective
  const R = 1400; // cylinder radius
  const E = 300; // the eye sits this far from the axis, so the sides of a card come closer
  const STRIPS = 28;
  const GAP = 0.05; // radians between cards

  const scene = document.getElementById("scene");
  const ring = document.getElementById("ring");
  const floor = document.getElementById("floor");
  const modeBtns = [...document.querySelectorAll("#mode button")];

  let items = all.slice(0, 6);
  let cards = [];
  let alpha = 0; // angular width of one card
  let step = 0;
  let span = 0;

  let rot = 0; // current angle (radians)
  let target = 0;
  let vel = 0;

  function build() {
    const W = innerWidth;
    const centreScale = P / (E + R);
    const onScreen = W < 760 ? 0.78 * W : Math.min(0.42 * W, 900);
    const Wc = onScreen / centreScale;
    const Hc = Wc * 0.62;
    alpha = Wc / R;
    step = alpha + GAP * SM.a;
    span = Math.max(items.length * step, Math.PI * 1.25);
    const a = alpha / STRIPS;
    const sw = 2 * R * Math.sin(a / 2) + 1.2; // +1.2 hides hairline seams
    const nominal = Wc / STRIPS;

    ring.style.transform = `translateZ(${P - E}px)`;
    ring.innerHTML = "";
    cards = items.map((it, i) => {
      const card = document.createElement("div");
      card.className = "card";
      // cover crop
      let bw = Wc;
      let bh = Wc / it.ar;
      if (bh < Hc) {
        bh = Hc;
        bw = Hc * it.ar;
      }
      const ox = (Wc - bw) / 2;
      const oy = (Hc - bh) / 2;
      for (let k = 0; k < STRIPS; k++) {
        const s = document.createElement("div");
        s.className = "strip" + (k === 0 ? " first" : "") + (k === STRIPS - 1 ? " last" : "");
        const rel = -alpha / 2 + (k + 0.5) * a;
        s.style.width = `${sw}px`;
        s.style.height = `${Hc}px`;
        s.style.backgroundImage = `url(../assets/img/${it.img}.webp)`;
        s.style.backgroundSize = `${bw}px ${bh}px`;
        s.style.backgroundPosition = `${ox - k * nominal}px ${oy}px`;
        s.style.transform = `rotateY(${-rel}rad) translateZ(${-R}px) translate(${-sw / 2}px, ${-Hc / 2}px)`;
        s.innerHTML = `<div class="shade"></div><div class="dim"></div>`;
        card.appendChild(s);
      }
      // Title and arrow sit on flat planes just inside the wall. Inside a strip
      // they would be cut off by the neighbouring strips' depth sorting.
      const IN = 80;
      const label = document.createElement("div");
      label.className = "label";
      label.textContent = it.title;
      label.style.fontSize = `${Math.round(Wc * 0.07)}px`;
      label.style.transform = `rotateY(${alpha / 2 - 3 * a}rad) translateZ(${-R + IN}px) translate(-40px, ${Hc / 2 - Wc * 0.15}px)`;
      const go = document.createElement("div");
      go.className = "go";
      go.textContent = "→";
      const gs = Math.round(Wc * 0.075);
      go.style.width = go.style.height = `${gs}px`;
      go.style.fontSize = `${Math.round(gs * 0.38)}px`;
      go.style.transform = `rotateY(${-alpha / 2 + 2 * a}rad) translateZ(${-R + IN}px) translate(${-gs}px, ${Hc / 2 - Wc * 0.15}px)`;
      card.append(label, go);
      ring.appendChild(card);
      return { el: card, base: i * step, dims: [...card.querySelectorAll(".dim")] };
    });
  }

  const wrap = (v) => ((((v + span / 2) % span) + span) % span) - span / 2;

  function frame() {
    if (!dragging) {
      vel *= 0.9;
      target += vel;
      rot += (target - rot) * SM.k(0.1);
    }
    cards.forEach((c) => {
      const th = wrap(c.base - rot);
      const vis = Math.abs(th) < 1.45;
      c.el.style.display = vis ? "" : "none";
      if (!vis) return;
      c.el.style.transform = `rotateY(${-th}rad)`;
      const d = Math.min(0.75, Math.abs(th) / (step * 2.2) * 0.75);
      c.dims.forEach((el) => (el.style.opacity = d.toFixed(3)));
    });
    floor.style.backgroundPosition = `${-rot * R * 0.6}px 0`;
    requestAnimationFrame(frame);
  }

  // snap to the nearest card
  const snap = (v) => Math.round(v / step) * step;

  // drag / swipe
  let dragging = false;
  let lastX = 0;
  let lastT = 0;
  const pxToRad = () => (E + R) / P / R;
  scene.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastT = performance.now();
    vel = 0;
    scene.setPointerCapture(e.pointerId);
    scene.classList.add("dragging");
  });
  scene.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dt = Math.max(1, performance.now() - lastT);
    const d = -dx * pxToRad();
    rot += d;
    target = rot;
    vel = (d / dt) * 16;
    lastX = e.clientX;
    lastT = performance.now();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    scene.classList.remove("dragging");
    target = snap(rot + vel * 12);
    vel = 0;
  };
  scene.addEventListener("pointerup", release);
  scene.addEventListener("pointercancel", release);

  let wheelTimer;
  scene.addEventListener("wheel", (e) => {
    e.preventDefault();
    const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * pxToRad() * 0.8;
    target += d;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => (target = snap(target)), 140);
  }, { passive: false });

  addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") target = snap(target) + step;
    if (e.key === "ArrowLeft") target = snap(target) - step;
  });

  modeBtns.forEach((b) =>
    b.addEventListener("click", () => {
      modeBtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      items = all.slice(0, Number(b.dataset.n));
      rot = target = 0;
      build();
    })
  );

  addEventListener("resize", () => {
    const idx = Math.round(target / step);
    build();
    rot = target = idx * step;
  });

  build();
  // start one card in so there is a card on each side
  rot = target = step;
  requestAnimationFrame(frame);
})();

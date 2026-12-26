(() => {
  // cx / cy are the card centres in % of the stage; w is in vw; depth drives parallax
  const photos = [
    { img: "story-1958.webp", cx: 50, cy: 84, w: 19, ar: "3 / 4", rot: 0, depth: 0.4, year: 1958, label: "First roast in Malang", hero: true },
    { img: "story-sorting.webp", cx: 14, cy: 27, w: 13, ar: "4 / 3", rot: -3, depth: 1.2, year: 1964, label: "The sorting house opens" },
    { img: "story-truck.webp", cx: 73, cy: 64, w: 9.5, ar: "4 / 3", rot: 3, depth: 1.6, year: 1973, label: "Trucks reach the hill farms" },
    { img: "story-poster.webp", cx: 31, cy: 58, w: 8, ar: "3 / 4", rot: -8, depth: 1.9, year: 1979, label: "The poster years" },
    { img: "story-cafe.webp", cx: 10, cy: 73, w: 12, ar: "4 / 3", rot: 2, depth: 0.9, year: 1997, label: "The first Kedai opens its doors" },
    { img: "word-coffee.webp", cx: 89, cy: 26, w: 11, ar: "3 / 4", rot: 2, depth: 1.1, year: 2026, label: "Still roasting every morning" },
  ];

  // portrait screens: [x in %, y as a fraction of the space below the text]
  const tall = [[50, 0.72], [18, 0.14], [82, 0.56], [50, 0.24], [17, 0.6], [83, 0.14]];

  const NS = "http://www.w3.org/2000/svg";
  const scroller = document.getElementById("scroller");
  const stage = document.getElementById("stage");
  const holder = document.getElementById("photos");
  const svg = document.getElementById("links");
  const tip = document.getElementById("tip");
  const center = document.getElementById("center");
  const headline = document.getElementById("headline");
  const tlYear = document.getElementById("tlYear");
  const tlLabel = document.getElementById("tlLabel");
  const progress = document.getElementById("progress");

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  // cards
  const cards = photos.map((ph, i) => {
    const f = document.createElement("figure");
    f.className = "photo" + (ph.hero ? " hero-shot" : "");
    f.style.width = `calc(${ph.w} * var(--pw, 1vw))`;
    f.style.aspectRatio = ph.ar;
    f.innerHTML = `<img src="../assets/img/${ph.img}" alt="${ph.year}: ${ph.label}" />`;
    f.addEventListener("mouseenter", () => setHover(i));
    f.addEventListener("mouseleave", () => setHover(-1));
    holder.appendChild(f);
    return f;
  });

  // orbits + links
  const orbitA = document.createElementNS(NS, "ellipse");
  const orbitB = document.createElementNS(NS, "ellipse");
  svg.append(orbitA, orbitB);
  const spokes = photos.map(() => {
    const p = document.createElementNS(NS, "path");
    svg.appendChild(p);
    return p;
  });
  const chain = photos.slice(1).map(() => {
    const p = document.createElementNS(NS, "path");
    p.setAttribute("stroke-dasharray", "3 7");
    svg.appendChild(p);
    return p;
  });

  let hover = -1;
  let step = 0;
  function setHover(i) {
    hover = i;
  }

  function curve(ax, ay, bx, by, bow) {
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const dx = bx - ax;
    const dy = by - ay;
    // bend perpendicular to the segment
    const nx = -dy * bow;
    const ny = dx * bow;
    return `M${ax},${ay} C${ax + dx * 0.25 + nx},${ay + dy * 0.25 + ny} ${mx + dx * 0.25 + nx},${my + dy * 0.25 + ny} ${bx},${by}`;
  }

  function update() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const total = scroller.offsetHeight - innerHeight;
    const p = clamp(-scroller.getBoundingClientRect().top / total);
    const intro = 0.3 + 0.7 * ease(range(p, 0, 0.14));
    progress.style.width = `${p * 100}%`;

    const portrait = W <= 1000 && H > W;
    headline.style.transform = `translate(-50%, ${portrait ? 0 : -p * 14}vh)`;

    // step through the timeline after the intro
    step = Math.min(photos.length - 1, Math.floor(range(p, 0.14, 0.98) * photos.length));
    const order = photos.map((_, i) => i); // photos are already in chronological order
    const active = hover >= 0 ? hover : order[step];
    tlYear.textContent = photos[active].year;
    tlLabel.textContent = photos[active].label;

    const below = center.offsetTop + center.offsetHeight + 24;

    // place cards
    const centres = photos.map((ph, i) => {
      const cx = portrait ? tall[i][0] : ph.cx;
      const cy = portrait ? ((below + tall[i][1] * (H - below - 60)) / H) * 100 : ph.cy;
      const spread = 1 + (1 - intro) * 0.45 * SM.a; // cards drift in from the edges
      let x = (50 + (cx - 50) * spread) / 100 * W;
      let y = (45 + (cy - 45) * spread) / 100 * H;
      y += (0.5 - p) * ph.depth * SM.a * H * (portrait ? 0.03 : H <= 500 ? 0.06 : 0.16);
      x += Math.sin(p * Math.PI * 2 + i) * ph.depth * 6;
      const isActive = i === active;
      const s = (0.88 + intro * 0.12) * (isActive && !ph.hero ? 1.08 : 1);
      const r = ph.rot + (1 - intro) * ph.rot * 2 + Math.sin(p * 6 + i) * 0.8;
      cards[i].style.left = "0";
      cards[i].style.top = "0";
      cards[i].style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${r}deg) scale(${s})`;
      cards[i].style.opacity = String(intro);
      cards[i].style.zIndex = isActive ? "4" : "2";
      cards[i].classList.toggle("hot", isActive && !ph.hero);
      return { x, y };
    });

    // anchor: the middle of the text block
    const cr = center.getBoundingClientRect();
    const sr = stage.getBoundingClientRect();
    const ax = cr.left - sr.left + cr.width / 2;
    const ay = cr.top - sr.top + cr.height * 0.55;

    spokes.forEach((path, i) => {
      const c = centres[i];
      path.setAttribute("d", curve(ax, ay, c.x, c.y, i % 2 ? 0.18 : -0.18));
      const len = 2400;
      path.setAttribute("stroke-dasharray", `${len}`);
      path.setAttribute("stroke-dashoffset", `${len * (1 - intro)}`);
      path.classList.toggle("hot", i === active);
    });
    chain.forEach((path, k) => {
      const a = centres[k];
      const b = centres[k + 1];
      path.setAttribute("d", curve(a.x, a.y, b.x, b.y, 0.22));
      path.style.opacity = String(intro * 0.8);
    });

    const ox = W / 2;
    const oy = H * 0.74;
    orbitA.setAttribute("cx", ox);
    orbitA.setAttribute("cy", oy);
    orbitA.setAttribute("rx", W * 0.36 * (1 + p * 0.06));
    orbitA.setAttribute("ry", H * 0.62);
    orbitB.setAttribute("cx", ox);
    orbitB.setAttribute("cy", oy);
    orbitB.setAttribute("rx", W * 0.24);
    orbitB.setAttribute("ry", H * 0.42 * (1 + p * 0.08));

    // tooltip follows the active card
    if (hover >= 0 || p > 0.14) {
      const c = cards[active].getBoundingClientRect();
      tip.textContent = photos[active].label;
      const half = tip.offsetWidth / 2 + 12; // keep the label on screen
      const tx = c.left - sr.left + c.width / 2;
      tip.style.left = `${Math.max(half, Math.min(W - half, tx))}px`;
      tip.style.top = `${c.top - sr.top}px`;
      tip.classList.toggle("on", !photos[active].hero || hover >= 0);
    } else {
      tip.classList.remove("on");
    }
  }

  function loop() {
    update();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

(() => {
  const VB_W = 1600;
  const VB_H = 1000;
  const LETTER = "S";
  const FONT_SIZE = 900;
  const BASE_X = 800;
  const BASE_Y = 840;

  const slides = [
    { img: "../assets/img/hero-dune.webp", title: ["Du", "ne", "Song"], ghost: [0, 3], serif: ["Holding", "<em>the wind</em>"], name: "Atelier Sahra · Autumn Edition" },
    { img: "../assets/img/word-dancer.webp", title: ["Red", "Hal", "l"], ghost: [1, 4], serif: ["Moving", "<em>in concrete</em>"], name: "Mira Dance Company · Season 9" },
    { img: "../assets/img/word-moto.webp", title: ["Pin", "k", "Noon"], ghost: [2, 5], serif: ["Quiet", "<em>by design</em>"], name: "Volta Motors · Launch Film" },
  ];

  const scroller = document.getElementById("scroller");
  const outline = document.getElementById("outline");
  const clipText = document.getElementById("clipText");
  const letterImg = document.getElementById("letterImg");
  const fullImg = document.getElementById("fullImg");
  const circle = document.getElementById("circle");
  const hero = document.getElementById("hero");
  const shade = document.getElementById("shade");
  const caption = document.getElementById("caption");
  const hint = document.getElementById("hint");
  const heroTitle = document.getElementById("heroTitle");
  const heroSerif = document.getElementById("heroSerif");
  const projName = document.getElementById("projName");
  const dots = document.getElementById("dots");
  const count = document.getElementById("count");

  const NS = "http://www.w3.org/2000/svg";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeIn = (t) => t * t * t;

  // Build the extruded outline: a front face, a back face and faint depth layers
  const DEPTH_X = 80;
  const DEPTH_Y = -60;
  const LAYERS = 7;
  const outlineTexts = [];
  for (let i = LAYERS; i >= 0; i--) {
    const t = document.createElementNS(NS, "text");
    t.textContent = LETTER;
    t.setAttribute("x", BASE_X + (DEPTH_X * i) / LAYERS);
    t.setAttribute("y", BASE_Y + (DEPTH_Y * i) / LAYERS);
    t.setAttribute("text-anchor", "middle");
    t.setAttribute("font-size", FONT_SIZE);
    if (i !== 0 && i !== LAYERS) t.classList.add("depth");
    t.style.strokeDasharray = "4200";
    t.style.strokeDashoffset = "4200";
    outline.appendChild(t);
    outlineTexts.push({ el: t, i });
  }

  // Find the thickest point of the glyph so the zoom dives into solid letter, not a gap
  let focus = { x: BASE_X, y: 500 };
  function findFocus() {
    const c = document.createElement("canvas");
    const scale = 0.25;
    c.width = VB_W * scale;
    c.height = VB_H * scale;
    const ctx = c.getContext("2d");
    ctx.scale(scale, scale);
    ctx.font = `900 ${FONT_SIZE}px "Playfair Display"`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(LETTER, BASE_X, BASE_Y);
    const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
    const filled = (x, y) => data[(y * width + x) * 4 + 3] > 128;
    let best = 0;
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        if (!filled(x, y)) continue;
        // smallest run in 8 directions approximates the distance to the edge
        let d = Infinity;
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
        for (const [dx, dy] of dirs) {
          let k = 1;
          while (k < d) {
            const nx = x + dx * k;
            const ny = y + dy * k;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height || !filled(nx, ny)) break;
            k++;
          }
          d = Math.min(d, k);
        }
        // prefer points near the centre of the frame
        const centreBias = 1 - Math.hypot(x / width - 0.5, y / height - 0.5) * 0.6;
        const score = d * centreBias;
        if (score > best) {
          best = score;
          focus = { x: x / scale, y: y / scale };
        }
      }
    }
  }

  // Hero slides
  let current = 0;
  function renderSlide(i) {
    const s = slides[i];
    heroTitle.innerHTML = "";
    let n = 0;
    s.title.forEach((row) => {
      const r = document.createElement("span");
      r.className = "row";
      [...row].forEach((ch) => {
        const c = document.createElement("span");
        c.className = "ch" + (s.ghost.includes(n) ? " ghost" : "");
        c.textContent = ch;
        c.style.transitionDelay = `${n * 45}ms`;
        r.appendChild(c);
        n++;
      });
      heroTitle.appendChild(r);
    });
    heroSerif.innerHTML = s.serif.join("<br>");
    projName.textContent = s.name;
    count.textContent = `${i + 1} / ${slides.length}`;
    [...dots.querySelectorAll("button")].forEach((b, k) => b.classList.toggle("active", k === i));
  }
  slides.forEach((s, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Show project ${i + 1}`);
    b.addEventListener("click", () => goTo(i));
    dots.appendChild(b);
  });
  function goTo(i) {
    if (i === current) return;
    current = i;
    // replay the title animation
    hero.classList.remove("on");
    fullImg.style.transition = "opacity .35s";
    fullImg.style.opacity = "0";
    setTimeout(() => {
      fullImg.setAttribute("href", slides[i].img);
      letterImg.setAttribute("href", slides[i].img);
      renderSlide(i);
      fullImg.style.opacity = "1";
      requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("on")));
    }, 350);
  }
  renderSlide(0);

  // Scroll timeline
  let t0 = performance.now();
  function update() {
    const rect = scroller.getBoundingClientRect();
    const total = scroller.offsetHeight - innerHeight;
    const p = clamp(-rect.top / total);

    // 1. outline draws in
    // draws itself on load, then scroll carries it the rest of the way
    const loadT = clamp((performance.now() - t0) / SM.ms(1800)) * 0.55;
    const draw = Math.max(easeInOut(loadT), easeInOut(range(p, 0.0, 0.2)));
    if (loadT < 0.55) requestAnimationFrame(update);
    outlineTexts.forEach(({ el, i }) => {
      el.style.strokeDashoffset = String(4200 * (1 - draw));
    });

    // 2. image floods the letter
    const fill = easeInOut(range(p, 0.2, 0.38));
    letterImg.setAttribute("opacity", fill);

    // 3. zoom into the thickest part of the letter
    const zoom = easeIn(range(p, 0.4, 0.75));
    const s = 1 + zoom * 38;
    const tf = `translate(${focus.x} ${focus.y}) scale(${s}) translate(${-focus.x} ${-focus.y})`;
    clipText.setAttribute("transform", tf);
    outline.setAttribute("transform", tf);
    outline.style.opacity = String(1 - range(p, 0.4, 0.55));

    // full image grows from the focus point while the letter zooms
    const grow = easeInOut(range(p, 0.55, 0.78));
    circle.setAttribute("cx", focus.x);
    circle.setAttribute("cy", focus.y);
    circle.setAttribute("r", grow * 2000);
    const imgScale = 1 + 0.25 * SM.a - 0.25 * SM.a * range(p, 0.4, 0.85);
    const imgTf = `translate(800 500) scale(${imgScale}) translate(-800 -500)`;
    fullImg.setAttribute("transform", imgTf);
    letterImg.setAttribute("transform", imgTf);

    // 4. hero UI arrives
    const done = p > 0.8;
    hero.classList.toggle("on", done);
    shade.classList.toggle("on", done);
    caption.style.opacity = String(1 - range(p, 0.3, 0.45));
    hint.style.opacity = p > 0.05 ? "0" : "0.6";
  }

  let ticking = false;
  addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    }
  }, { passive: true });
  addEventListener("resize", update);

  document.fonts.load(`900 ${FONT_SIZE}px "Playfair Display"`).then(() => {
    findFocus();
    t0 = performance.now();
    update();
  });
  update();
})();

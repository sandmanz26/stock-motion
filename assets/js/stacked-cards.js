(() => {
  const cards = [
    { t: "Squares", p: "Paving, seating and shade that give a busy crossing a reason to slow down.", img: "mp-urban", bg: "#ffd66b", fg: "#2a1e00" },
    { t: "Parks", p: "Paths, play and planting laid out around how families already use the ground.", img: "mp-park", bg: "#1f6b45", fg: "#eaf7df" },
    { t: "Shorelines", p: "Rails, lights and signs chosen to survive salt, wind and evening crowds.", img: "mp-water", bg: "#f3a48f", fg: "#3a0f0a" },
    { t: "Schoolyards", p: "Outdoor rooms with colour, cover and enough space to run between lessons.", img: "mp-school", bg: "#1d3f8f", fg: "#e6eeff" },
  ];
  const deck = document.getElementById("deck");
  deck.innerHTML = cards
    .map((c, i) => `<article class="card" style="--i:${i};background:${c.bg};color:${c.fg}"><div class="txt"><h2>${c.t}</h2><p>${c.p}</p></div><figure><img src="../assets/img/${c.img}.webp" alt="" /></figure></article>`)
    .join("");
  const els = [...deck.children];
  const imgs = els.map((e) => e.querySelector("img"));
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let stops = [];
  let flow = [];
  let step = 1;
  function measure() {
    // resting positions come from layout, before sticky moves anything
    els.forEach((e) => (e.style.position = "static"));
    const base = scrollY;
    flow = els.map((e) => e.offsetTop);
    els.forEach((e) => (e.style.position = ""));
    scrollTo(0, base);
    stops = els.map((e, i) => flow[i] - parseFloat(getComputedStyle(e).top));
    step = stops[1] - stops[0];
  }

  let pos = scrollY;
  function frame() {
    pos += (scrollY - pos) * (still ? 1 : SM.k(0.18));
    els.forEach((e, i) => {
      // each card that lands on top pushes the ones below further back
      let depth = 0;
      for (let k = i + 1; k < els.length; k++) depth += clamp((pos - stops[k] + step * 0.75) / (step * 0.75));
      const lean = still ? 0 : Math.min(depth, 1) * (i % 2 ? 1.1 : -1.1) * SM.a;
      e.style.transform = `scale(${1 - depth * 0.045}) rotate(${lean}deg)`;
      e.style.filter = depth > 0.01 ? `brightness(${1 - Math.min(depth, 2) * 0.12})` : "none";
      const enter = clamp((pos - stops[i] + innerHeight) / (innerHeight * 1.4));
      imgs[i].style.transform = `translateY(${still ? 0 : -enter * 13.5}%)`;
    });
    requestAnimationFrame(frame);
  }
  const tint = () => els.forEach((e, i) => { e.style.background = SM.c(cards[i].bg); e.style.color = SM.c(cards[i].fg); });
  addEventListener("sm:change", tint);
  if (SM.on) tint();
  addEventListener("resize", measure);
  document.fonts.ready.then(measure);
  measure();
  requestAnimationFrame(frame);
})();

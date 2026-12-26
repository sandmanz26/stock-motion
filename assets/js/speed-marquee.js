(() => {
  const rows = [
    { words: [["Satay", "nm-satay"], ["Noodles", "nm-noodles"], ["Sweet tea", "nm-tea"]], dir: -1, speed: 1.5 },
    { words: [["Records", "nm-records"], ["Prints", "nm-prints"], ["Batik", "nm-batik"]], dir: 1, speed: 1.1 },
    { words: [["Repairs", "nm-repairs"], ["Flowers", "nm-flowers"], ["Lanterns", "nm-lanterns"]], dir: -1, speed: 1.9 },
  ];
  const stage = document.getElementById("stage");
  const pause = document.getElementById("pause");
  const els = [...stage.children];
  const state = rows.map(() => ({ x: 0, unit: 1 }));

  function build() {
    els.forEach((el, i) => {
      const unit = `<div class="unit">${rows[i].words.map(([t, f]) => `<span>${t}</span><img src="../assets/img/${f}.webp" alt="" draggable="false" />`).join("")}</div>`;
      el.innerHTML = `<div class="track">${unit}</div>`;
      const w = el.firstChild.firstChild.getBoundingClientRect().width;
      state[i].unit = w;
      // enough copies to cover the screen plus one to loop into, with slack for the slant
      el.firstChild.innerHTML = unit.repeat(Math.ceil((innerWidth * 1.3) / w) + 1);
    });
  }

  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let push = 0; // extra speed from the hand, fades out
  let slant = 0;
  let idle = paused ? 0 : 1;
  let dragX = null;

  function label() {
    pause.textContent = paused ? "Play" : "Pause";
  }
  pause.addEventListener("click", () => {
    paused = !paused;
    if (paused) push = 0;
    label();
  });
  label();

  const cap = (v) => Math.max(-70, Math.min(70, v));
  addEventListener("wheel", (e) => (push = cap(push + (e.deltaY + e.deltaX) * 0.06)), { passive: true });
  stage.addEventListener("pointerdown", (e) => {
    dragX = e.clientX;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("dragging");
  });
  stage.addEventListener("pointermove", (e) => {
    if (dragX === null) return;
    push = cap(push * 0.6 + (dragX - e.clientX) * 0.9);
    dragX = e.clientX;
  });
  ["pointerup", "pointercancel"].forEach((n) =>
    stage.addEventListener(n, () => {
      dragX = null;
      stage.classList.remove("dragging");
    })
  );

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(3, (now - last) / 16.67);
    last = now;
    idle += ((paused ? 0 : 1) - idle) * 0.08 * dt;
    if (paused && idle < 0.01) idle = 0;
    push *= Math.pow(0.94, dt);
    if (Math.abs(push) < 0.01) push = 0;
    slant += (Math.max(-24, Math.min(24, push * 0.7 * SM.a)) - slant) * 0.14 * dt;
    if (!push && Math.abs(slant) < 0.02) slant = 0;
    els.forEach((el, i) => {
      const r = rows[i];
      const s = state[i];
      s.x += r.dir * r.speed * (idle * 1.2 * SM.speed + push * 0.55) * dt;
      s.x = ((s.x % s.unit) + s.unit) % s.unit; // 0..unit
      el.firstChild.style.transform = `translate3d(${s.x - s.unit}px,0,0) skewX(${-r.dir * slant}deg)`;
    });
    requestAnimationFrame(frame);
  }
  let timer;
  addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(build, 120);
  });
  build();
  document.fonts.ready.then(build);
  requestAnimationFrame(frame);
})();

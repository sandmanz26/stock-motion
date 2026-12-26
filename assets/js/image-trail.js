(() => {
  const files = ["il-pop", "il-kebaya", "il-painter", "il-profile", "il-woman", "il-lighthouse", "il-flat", "il-stitch", "il-family", "il-flame", "il-collage", "il-pencil"];
  const stage = document.getElementById("stage");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pool = files.map((f) => {
    const d = document.createElement("div");
    d.className = "drop";
    d.innerHTML = `<img src="../assets/img/${f}.webp" alt="" />`;
    stage.prepend(d);
    return d;
  });

  // without motion: a fixed scatter around the headline
  if (still) {
    [[12, 24], [36, 14], [66, 18], [88, 30], [14, 76], [38, 79], [64, 79], [90, 72]].forEach(([x, y], i) => {
      pool[i].style.left = `${x}%`;
      pool[i].style.top = `${y}%`;
      pool[i].style.opacity = "1";
    });
    document.querySelector(".note").textContent = "Portraits by twelve illustrators.";
    return;
  }

  let next = 0;
  let z = 1;
  let last = null;
  function drop(x, y, vx, vy) {
    const el = pool[next++ % pool.length];
    const turn = Math.max(-16, Math.min(16, vx * 0.12 * SM.a));
    el.style.zIndex = String((z = (z % 900) + 1));
    el.getAnimations().forEach((a) => a.cancel());
    const at = (dx, dy, s, r) => `translate(${x + dx}px, ${y + dy}px) rotate(${r}deg) scale(${s})`;
    el.animate(
      [
        { transform: at(-vx * 0.5, -vy * 0.5, 0.3, turn * 2), opacity: 1, clipPath: "inset(50% 0 50% 0)", easing: "cubic-bezier(.15,.8,.2,1)" },
        { transform: at(0, 0, 1, turn), opacity: 1, clipPath: "inset(0)", offset: 0.35, easing: "linear" },
        { transform: at(vx * 0.25, vy * 0.25, 0.98, turn * 0.6), opacity: 1, clipPath: "inset(0)", offset: 0.62, easing: "cubic-bezier(.7,0,.85,.3)" },
        { transform: at(vx * 0.3, vy * 0.3 + 90, 0.55, 0), opacity: 1, clipPath: "inset(50% 0 50% 0)" },
      ],
      { duration: 1500 }
    );
  }

  function move(x, y) {
    if (!last) {
      last = { x, y };
      return;
    }
    const dx = x - last.x;
    const dy = y - last.y;
    if (Math.hypot(dx, dy) < Math.max(56, innerWidth * 0.065)) return;
    drop(x, y, Math.max(-160, Math.min(160, dx)), Math.max(-160, Math.min(160, dy)));
    last = { x, y };
  }

  let touched = -1e9;
  stage.addEventListener("pointerdown", (e) => (last = { x: e.clientX, y: e.clientY }));
  stage.addEventListener("pointermove", (e) => {
    if (performance.now() - touched > 1800) last = null; // jump from the idle path to the hand
    touched = performance.now();
    move(e.clientX, e.clientY);
  });

  // when nobody is moving, a slow loop keeps the page alive
  function idle(now) {
    if (now - touched > 1800) {
      const t = now / 1500;
      move(innerWidth * (0.5 + 0.36 * Math.sin(t)), innerHeight * (0.5 + 0.3 * Math.sin(t * 1.7 + 1)));
    }
    requestAnimationFrame(idle);
  }
  requestAnimationFrame(idle);
})();

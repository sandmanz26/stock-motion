(() => {
  const N = 36; // drawings
  const PW = 640;
  const PH = 440;
  const $ = (id) => document.getElementById(id);
  const desk = $("desk");
  const book = $("book");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  let W, H, w, h, tall;
  let at = 0; // the page the thumb has reached
  let speed = 0;
  let play = 0; // 1 forward, -1 rewinding
  let held = null;
  let shown = -1;

  /* ---- the drawings: every page is drawn by hand-ish lines that wobble a little from page to page ---- */
  const SIZE = Math.min(innerWidth, innerHeight) < 500 ? 1 : 1.5;
  function pen(c, n) {
    const css = getComputedStyle(document.documentElement);
    const ink = (css.getPropertyValue("--sm-dark") || css.getPropertyValue("--ink")).trim(); // the paper stays light in every look
    const hot = css.getPropertyValue("--hot").trim();
    const g = c.getContext("2d");
    let seed = n * 97 + 5;
    const wob = (k) => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2 * k;
    g.setTransform(SIZE, 0, 0, SIZE, 0, 0);
    g.clearRect(0, 0, PW, PH);
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = ink;
    g.lineWidth = 5;
    const path = (pts, close) => {
      g.beginPath();
      pts.forEach(([x, y], i) => {
        const p = [x + wob(1.3), y + wob(1.3)];
        if (!i) g.moveTo(...p);
        else {
          const q = pts[i + 1] || (close ? pts[0] : null);
          if (q) g.quadraticCurveTo(...p, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
          else g.lineTo(...p);
        }
      });
      if (close) g.closePath();
    };
    return { g, ink, hot, wob, path };
  }
  // the backs tell a second, slower story: a flower that opens and drops its petals
  function drawBack(c, n) {
    const { g, ink, hot, wob, path } = pen(c, n + 50);
    const t = n / (N - 1);
    const up = Math.min(1, t / 0.45);
    const tall = 20 + 210 * (1 - (1 - up) ** 2);
    const sway = Math.sin(n * 0.5) * 10 * up;
    const fx = 320 + sway;
    const fy = 372 - tall;
    path([[250, 384], [320, 376], [396, 385]]);
    g.stroke();
    path([[320, 378], [322 - sway * 0.6, 378 - tall * 0.5], [fx, fy]]);
    g.stroke();
    [[0.35, 1], [0.55, -1]].forEach(([h, side]) => {
      const s = clamp((up - h) * 2.4, 0, 1) * 62;
      if (s < 4) return;
      const y = 374 - tall * h * 0.9;
      path([[321, y], [321 + side * s * 0.5, y - s * 0.5], [321 + side * s, y - s * 0.35], [321 + side * s * 0.6, y + 4]], true);
      g.stroke();
    });
    const open = clamp((t - 0.35) / 0.25, 0, 1);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
      const q = clamp((t - 0.68 - ((k * 3) % 8) * 0.026) / 0.16, 0, 1); // falling
      const l = 12 + open * 50;
      if (open <= 0) break;
      g.save();
      g.translate(fx + Math.cos(a) * l * 0.62 + Math.sin(q * 7 + k) * q * 46, fy + Math.sin(a) * l * 0.62 + q * q * (372 - fy - Math.sin(a) * l * 0.62));
      g.rotate(a * (1 - q) + q * (k % 2 ? 0.1 : 3));
      g.beginPath();
      g.ellipse(0, 0, l * 0.56 + wob(1), (l * 0.3 + wob(1)) * (1 - q * 0.5), 0, 0, 7);
      g.fillStyle = hot;
      g.fill();
      g.stroke();
      g.restore();
    }
    g.fillStyle = ink;
    g.beginPath();
    g.arc(fx, fy, 9 + open * 9, 0, 7);
    g.fill();
  }
  function draw(c, n) {
    const { g, ink, hot, wob, path } = pen(c, n);
    const t = n / (N - 1);
    const jump = clamp((t - 0.3) / 0.4, 0, 1); // in the air from page 11 to 25
    const A = 150;
    const B = 490;
    const top = 268;
    // table
    path([[20, 384], [200, 386], [420, 383], [620, 385]]);
    g.stroke();
    // the two bowls, the water swings after a jump and after a landing
    [[A, jump > 0 ? Math.exp(-(t - 0.3) * 9) * Math.sin((t - 0.3) * 60) : Math.sin(t * 50) * t * 1.6], [B, jump >= 1 ? Math.exp(-(t - 0.7) * 7) * Math.cos((t - 0.7) * 60) : 0]].forEach(([x, swing]) => {
      const water = [];
      for (let k = 0; k <= 8; k++) water.push([x - 86 + k * 21.5, top + 14 + Math.sin((k / 8 - 0.5) * Math.PI) * swing * 24]);
      g.save();
      g.beginPath();
      g.moveTo(x - 86, water[0][1]);
      water.forEach((p) => g.lineTo(...p));
      g.bezierCurveTo(x + 106, 350, x + 60, 382, x, 382);
      g.bezierCurveTo(x - 60, 382, x - 106, 350, x - 86, water[0][1]);
      g.globalAlpha = 0.16;
      g.fillStyle = ink;
      g.fill();
      g.restore();
      path(water);
      g.stroke();
      path([[x - 66, top - 30], [x - 104, top + 26], [x - 92, 362], [x - 40, 383], [x + 40, 383], [x + 92, 362], [x + 104, top + 26], [x + 66, top - 30]]);
      g.stroke();
      path([[x - 72, top - 32], [x, top - 27], [x + 72, top - 32]]);
      g.stroke();
    });
    // the fish: three laps getting lower, a jump with a somersault, then a rest
    let x, y, a;
    let size = 1;
    if (jump <= 0) {
      const q = (t / 0.3) * Math.PI * 4;
      x = A + Math.sin(q) * 44;
      y = 330 + (t / 0.3) * 14;
      a = Math.cos(q) > 0 ? 0 : Math.PI;
      size = 0.45 + Math.abs(Math.cos(q)) * 0.55;
      if (t > 0.24) { x = lerp(x, A, 0.7); a = -Math.PI / 2; size = 0.85; }
    } else if (jump < 1) {
      x = lerp(A, B, jump);
      y = 320 - Math.sin(jump * Math.PI) * 250;
      a = -Math.PI / 2 + jump * Math.PI + (jump > 0.25 && jump < 0.75 ? ((jump - 0.25) / 0.5) * Math.PI * 2 : 0);
    } else {
      const q = (t - 0.7) / 0.3;
      x = B + Math.sin(q * Math.PI * 3) * 40 * (1 - q);
      y = lerp(362, 328, Math.min(1, q * 2.5));
      a = 0;
      size = q < 0.8 ? 0.55 + Math.abs(Math.cos(q * Math.PI * 3)) * 0.45 : 1;
    }
    g.save();
    g.translate(x, y);
    g.rotate(a);
    if (Math.cos(a) < -0.1 && jump <= 0) g.scale(1, -1);
    g.scale(size, 1);
    const flap = Math.sin(n * 1.9) * 9;
    g.fillStyle = hot;
    path([[-22, 0], [-46, -20 + flap], [-41, flap * 0.5], [-46, 20 + flap]], true);
    g.fill();
    g.stroke();
    path([[32, 0], [16, -20], [-8, -19], [-28, 0], [-8, 19], [16, 20]], true);
    g.fill();
    g.stroke();
    g.fillStyle = ink;
    g.beginPath();
    g.arc(14, -5, 3.6, 0, 7);
    g.fill();
    g.restore();
    // splashes
    [[A, 0.3], [B, 0.7]].forEach(([sx, st]) => {
      const q = (t - st) / 0.17;
      if (q <= 0 || q >= 1) return;
      for (let k = 0; k < 9; k++) {
        const dir = (k / 8 - 0.5) * 2.1;
        const dx = sx + dir * 105 * q;
        const dy = top - Math.sin(q * Math.PI) * (100 - Math.abs(dir) * 42) + q * q * 60;
        g.beginPath();
        g.ellipse(dx, dy, 4.5, 8 * (1 - q * 0.4), dir * 0.6, 0, 7);
        g.stroke();
      }
    });
    if (t > 0.9) { // happy at last
      g.fillStyle = ink;
      g.font = '800 44px "Archivo", sans-serif';
      g.textAlign = "center";
      g.fillText("ah", B + 8, 196 + wob(2));
    }
    g.fillStyle = ink;
    g.font = '600 19px "Archivo", sans-serif';
    g.textAlign = "right";
    g.fillText(String(n + 1), PW - 20, PH - 18);
  }

  const leaves = Array.from({ length: N }, (_, i) => {
    const el = document.createElement("div");
    el.className = "leaf";
    const c = document.createElement("canvas");
    const b = document.createElement("canvas");
    b.className = "back";
    b.width = c.width = PW * SIZE;
    b.height = c.height = PH * SIZE;
    const s = document.createElement("s");
    el.append(c, b, s);
    book.appendChild(el);
    return { el, c, b, s, a: 0, v: 0, put: -1 };
  });
  const paint = () => leaves.forEach((l, i) => { draw(l.c, i); drawBack(l.b, i); });

  function place(dt) {
    const goal = Math.round(clamp(at, 0, N - 1));
    leaves.forEach((l, i) => {
      const to = i < goal ? 1 : 0;
      if (still) l.a = to;
      else {
        // paper springs over: quick to leave, slower to lie down, so a fast flick keeps several leaves in the air
        const pull = (to - l.a) * 150 / (0.35 + 0.65 * Math.max(0.2, SM.a));
        l.v += (pull - l.v * 19) * dt;
        l.a += l.v * dt;
        if (l.a > 1) { l.a = 1; l.v = 0; }
        if (l.a < 0) { l.a = 0; l.v = 0; }
        if (Math.abs(to - l.a) < 0.002 && Math.abs(l.v) < 0.05) { l.a = to; l.v = 0; }
      }
      const flat = l.a === 0 || l.a === 1;
      const near = !flat || Math.abs(i - goal) <= 1; // the rest of the pile is hidden behind these
      if (l.show !== near) l.el.style.display = (l.show = near) ? "" : "none";
      if (!near || (l.put === l.a && l.tall === tall && l.goal === goal)) return;
      l.put = l.a;
      l.tall = tall;
      l.goal = goal;
      const deg = l.a * 180;
      const z = l.a < 0.5 ? (N - i) * 0.05 : i * 0.05;
      l.el.style.transform = `translateZ(${z}px) ${tall ? `rotateX(${deg}deg)` : `rotateY(${-deg}deg)`}`;
      l.s.style.opacity = flat ? 0 : (Math.sin(l.a * Math.PI) * 0.22).toFixed(3);
    });
    if (goal !== shown) {
      shown = goal;
      $("page").textContent = `Page ${goal + 1} of ${N}`;
      desk.setAttribute("aria-valuenow", goal + 1);
    }
  }

  let before = 0;
  function tick(t) {
    const dt = Math.min(0.04, (t - before) / 1000) * SM.speed;
    before = t;
    if (play) {
      at += play * dt * (play > 0 ? 13 : 60);
      if (play > 0 && at >= N - 1) { at = N - 1; stop(); }
      if (play < 0 && at <= 0) { at = 0; play = 1; }
    } else if (!held && Math.abs(speed) > 0.2) {
      at = clamp(at + speed * dt, 0, N - 1);
      speed *= Math.exp(-dt * 1.9);
    }
    for (let k = 0; k < 3; k++) place(dt / 3);
    requestAnimationFrame(tick);
  }
  function stop() {
    play = 0;
    speed = 0;
    $("play").textContent = "Flick through";
  }
  const go = (d) => { stop(); at = clamp(Math.round(at) + d, 0, N - 1); };

  $("play").addEventListener("click", () => {
    if (play) return stop();
    speed = 0;
    play = at > N - 2 ? -1 : 1;
    $("play").textContent = "Stop";
  });
  desk.addEventListener("pointerdown", (e) => {
    if (held || e.button) return;
    stop();
    held = { id: e.pointerId, p: tall ? e.clientY : e.clientX, from: at, t: e.timeStamp, far: 0 };
    desk.setPointerCapture(e.pointerId);
    desk.classList.add("held");
  });
  desk.addEventListener("pointermove", (e) => {
    if (held?.id !== e.pointerId) return;
    const p = tall ? e.clientY : e.clientX;
    const d = ((held.p - p) / (tall ? h : w)) * 22; // a page width is 22 pages
    held.far += Math.abs(held.p - p);
    speed = speed * 0.5 + (d / Math.max(4, e.timeStamp - held.t)) * 500;
    at = clamp(at + d, 0, N - 1);
    held.p = p;
    held.t = e.timeStamp;
  });
  const drop = (e) => {
    if (held?.id !== e.pointerId) return;
    const o = held;
    held = null;
    desk.classList.remove("held");
    if (e.timeStamp - o.t > 90) speed = 0;
    speed = clamp(speed, -45, 45);
    if (e.type === "pointerup" && o.far < 6) { // a tap turns one page
      const r = book.getBoundingClientRect();
      go((tall ? e.clientY < r.top : e.clientX < r.left) ? -1 : 1);
    }
  };
  desk.addEventListener("pointerup", drop);
  desk.addEventListener("pointercancel", drop);
  desk.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (play) stop();
    speed = 0;
    at = clamp(at + clamp(e.deltaY + e.deltaX, -120, 120) / 45, 0, N - 1);
  }, { passive: false });
  addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -N, End: N }[e.key];
    if (!d) return;
    e.preventDefault();
    go(d);
  });

  function size() {
    W = desk.clientWidth;
    H = desk.clientHeight;
    tall = W < H * 1.15; // narrow screens: bound at the top like a notepad
    book.classList.toggle("tall", tall);
    const r = PW / PH;
    if (tall) { h = Math.min((W - 64) / r, (H - 100) / 2); w = h * r; }
    else { w = Math.min(W * 0.43, (H - (H < 340 ? 30 : 100)) * r); h = w / r; }
    book.style.width = w + "px";
    book.style.height = h + "px";
    book.style.left = (tall ? (W - w) / 2 : W / 2) + "px";
    book.style.top = (tall ? 62 + (H - 76) / 2 : (H - h) / 2 + (H < 340 ? 2 : 16)) + "px";
  }
  desk.setAttribute("aria-valuemax", N);
  paint();
  size();
  place(0);
  document.fonts.load('800 44px "Archivo"').catch(() => {}).then(paint);
  new ResizeObserver(size).observe(desk);
  addEventListener("sm:change", paint);
  requestAnimationFrame((t) => { before = t; tick(t); });
  if (!still) setTimeout(() => { if (!held && !at && !play) $("play").click(); }, 700);
})();

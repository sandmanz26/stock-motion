(() => {
  const files = ["word-ice", "pf-vases", "il-kebaya", "word-moto", "story-cafe", "pf-chrome", "word-botanic", "il-lighthouse", "pf-satin", "word-dancer", "mp-water", "il-pop"];
  const N = files.length;
  const $ = (id) => document.getElementById(id);
  const scroller = $("scroller");
  const stage = $("stage");
  const back = $("back");
  const front = $("front");
  const end = $("end");
  const count = $("count");

  $("pics").innerHTML = files.map((f) => `<figure class="pic"><img src="../assets/img/${f}.webp" alt="" /></figure>`).join("");
  const pics = [...$("pics").children];

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const range = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;

  let W, H, cols, cw, ch, gap, F;
  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    cols = W < H ? 3 : W / H > 2 ? 6 : 4;
    const rows = N / cols;
    gap = Math.max(8, W * 0.014);
    cw = (W - gap * (cols + 1)) / cols;
    ch = (H * 1.06 - gap * (rows + 1)) / rows;
    pics.forEach((el) => {
      el.style.width = `${cw}px`;
      el.style.height = `${ch}px`;
    });
    const w = Math.min(W * 0.78, H * 0.68, 640);
    F = { w, h: w * 0.66, x: (W - w) / 2, y: H * 0.95 - w * 0.66 };
    [back, front].forEach((el) => (el.style.width = `${F.w}px`));
    back.style.height = `${F.h}px`;
    front.style.height = `${F.h * 0.82}px`;
  }

  let target = 0;
  let pos = 0;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  function readScroll() {
    target = clamp(-scroller.getBoundingClientRect().top / (scroller.offsetHeight - innerHeight));
  }

  function frame() {
    pos += (target - pos) * 0.11;
    if (Math.abs(target - pos) < 0.00005) pos = target;
    mouse.x += (mouse.tx - mouse.x) * 0.07;
    mouse.y += (mouse.ty - mouse.y) * 0.07;

    const rise = ease(range(pos, 0.12, 0.38));
    const shut = ease(range(pos, 0.72, 0.86));
    const lift = (1 - rise) * H;
    let filed = 0;

    pics.forEach((el, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      // each column drifts at its own speed before the pictures are filed
      const drift = -pos * H * (0.14 + ((c * 2) % 3) * 0.16);
      const gx = gap + c * (cw + gap) + cw / 2;
      const gy = gap + r * (ch + gap) + ch / 2 + drift;
      const start = 0.2 + (i / N) * 0.36;
      const raw = range(pos, start, start + 0.16);
      const t = ease(raw);
      if (raw > 0.9) filed++;

      const spread = i / (N - 1) - 0.5;
      const depth = 0.4 + i / N;
      const s = Math.min((F.w * 0.34) / cw, (F.h * 0.92) / ch);
      const fx = F.x + F.w / 2 + spread * F.w * 0.56 + mouse.x * depth * 16;
      const fy = F.y + F.h * (0.3 - (i % 3) * 0.07) + shut * F.h * 0.08 + mouse.y * depth * 8;
      const x = mix(gx, fx, t);
      const y = mix(gy, fy, t) - Math.sin(t * Math.PI) * H * 0.12;
      const rot = t * (spread * 26 + ((i % 3) - 1) * 4);
      el.style.zIndex = String(10 + i);
      el.style.transform = `translate(${x - cw / 2}px, ${y - ch / 2}px) rotate(${rot}deg) scale(${mix(1, s, t)})`;
    });

    back.style.transform = `translate(${F.x}px, ${F.y + lift}px)`;
    front.style.transform = `translate(${F.x}px, ${F.y + F.h * 0.18 + lift}px) perspective(1100px) rotateX(${mix(-46, -mouse.y * 4, shut)}deg)`;
    count.textContent = `${filed} / ${N}`;
    const e = ease(range(pos, 0.8, 0.94));
    end.style.opacity = String(e);
    end.style.transform = `translateY(${(1 - e) * 40}px)`;
    requestAnimationFrame(frame);
  }

  addEventListener("pointermove", (ev) => {
    if (ev.pointerType === "touch") return;
    mouse.tx = (ev.clientX / innerWidth - 0.5) * 2;
    mouse.ty = (ev.clientY / innerHeight - 0.5) * 2;
  });
  addEventListener("scroll", readScroll, { passive: true });
  addEventListener("resize", () => {
    measure();
    readScroll();
  });
  measure();
  readScroll();
  requestAnimationFrame(frame);
})();

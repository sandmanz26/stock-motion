(() => {
  const inks = [["#ffd9f4", "#2417e0"], ["#17120d", "#ff9d2e"], ["#0b5c3b", "#ffc7dd"], ["#ffe14a", "#c3121f"]];
  const $ = (id) => document.getElementById(id);
  const sheet = $("sheet");
  const box = $("box");
  const word = $("word");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const s = { x: 0, y: 0, w: 0, h: 0, r: 0, wt: 760, t: "Stretch" }; // centre, size, turn, weight, word
  const tall = 0.82; // height of the box next to the font size
  let W, H;
  let own = false; // true once somebody has touched it
  let theme = 0;

  // width of the word at size 100, sampled along the font's width axis
  const probe = document.createElement("span");
  probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;font:100px "Archivo",sans-serif;line-height:1;left:0;top:0';
  document.body.appendChild(probe);
  const cache = new Map();
  const axis = [62, 75, 87, 100, 112, 125];
  function widths() {
    const key = `${s.t}|${s.wt}`;
    if (!cache.has(key)) {
      if (cache.size > 200) cache.clear();
      probe.textContent = s.t || " ";
      cache.set(key, axis.map((a) => {
        probe.style.fontVariationSettings = `"wdth" ${a}, "wght" ${s.wt}`;
        return Math.max(1, probe.getBoundingClientRect().width);
      }));
    }
    return cache.get(key);
  }

  function render() {
    const size = s.h / tall;
    const want = (s.w / size) * 100;
    const m = widths();
    let k = 0;
    while (k < axis.length - 2 && want > m[k + 1]) k++;
    const wd = clamp(axis[k] + ((want - m[k]) / (m[k + 1] - m[k])) * (axis[k + 1] - axis[k]), 62, 125);
    const natural = want < m[0] ? m[0] : want > m[5] ? m[5] : want;
    const extra = want / natural; // past the ends of the font, the drawing itself is squeezed
    if (word.textContent !== s.t) word.textContent = s.t;
    word.style.fontSize = `${size}px`;
    word.style.fontVariationSettings = `"wdth" ${wd.toFixed(1)}, "wght" ${s.wt}`;
    word.style.transform = `translateY(${-size * 0.12}px) scaleX(${extra.toFixed(4)})`;
    box.style.width = `${s.w}px`;
    box.style.height = `${s.h}px`;
    box.style.transform = `translate(${s.x - s.w / 2}px,${s.y - s.h / 2}px) rotate(${s.r}rad)`;
    $("tag").textContent = `Width ${Math.round(wd * extra)}  Weight ${s.wt}  Size ${Math.round(size)}`;
  }

  const least = 46;
  const grips = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([gx, gy]) => {
    const g = document.createElement("button");
    g.type = "button";
    g.className = "grip";
    g.style.left = `${50 + gx * 50}%`;
    g.style.top = `${50 + gy * 50}%`;
    const side = [gy < 0 ? "top" : gy > 0 ? "bottom" : "", gx < 0 ? "left" : gx > 0 ? "right" : ""].filter(Boolean).join(" ");
    g.setAttribute("aria-label", `Stretch from the ${side}, use the arrow keys`);
    g.style.cursor = ["nwse-resize", "ns-resize", "nesw-resize", "ew-resize"][gx * gy > 0 ? 0 : gx === 0 ? 1 : gy === 0 ? 3 : 2];
    g.pull = (dx, dy) => { // dx and dy are on the page; turn them into the box's own direction
      const c = Math.cos(s.r);
      const n = Math.sin(s.r);
      const w = clamp(s.w + gx * (dx * c + dy * n), least, W * 1.3);
      const h = clamp(s.h + gy * (-dx * n + dy * c), least, H * 1.1);
      const ex = ((w - s.w) * gx) / 2; // the opposite side stays where it is
      const ey = ((h - s.h) * gy) / 2;
      s.x += ex * c - ey * n;
      s.y += ex * n + ey * c;
      s.w = w;
      s.h = h;
    };
    return box.appendChild(g);
  });
  const rot = document.createElement("button");
  rot.type = "button";
  rot.className = "grip rot";
  rot.style.cssText = "left:50%;top:-42px;cursor:grab";
  rot.setAttribute("aria-label", "Turn, use the left and right arrow keys");
  box.appendChild(rot);
  const keep = () => { s.x = clamp(s.x, 30, W - 30); s.y = clamp(s.y, 30, H - 30); };

  let held = null;
  box.addEventListener("pointerdown", (e) => {
    if (held || e.button) return;
    own = true;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, on: e.target.closest(".grip") };
    held.on?.classList.add("held");
    held.on?.focus({ preventScroll: true, focusVisible: false });
    box.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  box.addEventListener("pointermove", (e) => {
    if (held?.id !== e.pointerId) return;
    const dx = e.clientX - held.x;
    const dy = e.clientY - held.y;
    held.x = e.clientX;
    held.y = e.clientY;
    if (held.on === rot) {
      const r = sheet.getBoundingClientRect();
      s.r = Math.atan2(e.clientY - r.top - s.y, e.clientX - r.left - s.x) + Math.PI / 2;
      const q = Math.PI / 4;
      const snap = Math.round(s.r / q) * q;
      if (Math.abs(s.r - snap) < 0.05) s.r = snap;
    } else if (held.on) held.on.pull(dx, dy);
    else { s.x += dx; s.y += dy; }
    keep();
    render();
  });
  const drop = (e) => {
    if (held?.id !== e.pointerId) return;
    held.on?.classList.remove("held");
    held = null;
  };
  box.addEventListener("pointerup", drop);
  box.addEventListener("pointercancel", drop);
  box.addEventListener("keydown", (e) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    own = true;
    const by = e.shiftKey ? 40 : 12;
    if (e.target === rot) s.r += (d[0] || d[1]) * 0.05;
    else e.target.pull?.(d[0] * by, d[1] * by);
    keep();
    render();
  });

  $("text").value = s.t;
  $("weight").value = s.wt;
  $("text").addEventListener("input", (e) => { own = true; s.t = e.target.value || " "; render(); });
  $("weight").addEventListener("input", (e) => { own = true; s.wt = +e.target.value; render(); });
  $("ink").addEventListener("click", () => {
    theme = (theme + 1) % inks.length;
    document.documentElement.style.setProperty("--bg", inks[theme][0]);
    document.documentElement.style.setProperty("--ink", inks[theme][1]);
  });

  addEventListener("sm:change", () => { // a new look brings its own ink
    theme = 0;
    ["--bg", "--ink"].forEach((k) => document.documentElement.style.removeProperty(k));
  });

  let base;
  function size() {
    const old = W && { W, H };
    W = sheet.clientWidth;
    H = sheet.clientHeight;
    base = { x: W / 2, y: H * 0.52, w: W * (W < H ? 0.8 : 0.62), h: Math.min(H * 0.44, W * 0.62) };
    if (own && old) {
      s.x *= W / old.W;
      s.y *= H / old.H;
      s.w = clamp(s.w, least, W * 1.3);
      s.h = clamp(s.h, least, H * 1.1);
      keep();
    } else Object.assign(s, base);
    render();
  }

  // until somebody takes over, it stretches by itself
  function demo(t) {
    if (own) return;
    const a = (t * SM.speed) / 1000;
    s.w = Math.min(W * 0.92, base.w * (1 + 0.26 * Math.min(2, SM.a) * Math.sin(a * 1.1))); // the word never leaves the page
    s.h = base.h * (1 + 0.42 * Math.min(2, SM.a) * Math.sin(a * 0.83 + 2));
    s.wt = Math.round((500 + 380 * Math.sin(a * 0.6 + 0.8)) / 10) * 10;
    s.r = 0.05 * Math.sin(a * 0.7);
    $("weight").value = s.wt;
    render();
    requestAnimationFrame(demo);
  }
  size();
  document.fonts.load('700 100px "Archivo"').catch(() => {}).then(() => {
    cache.clear();
    size();
    new ResizeObserver(() => { if (sheet.clientWidth !== W || sheet.clientHeight !== H) size(); }).observe(sheet);
    if (!still) requestAnimationFrame(demo);
  });
})();

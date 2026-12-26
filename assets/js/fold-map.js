(() => {
  // pin positions are in percent of their own panel
  const stops = [
    { t: "A walking map", d: "Six stops, one path. Drag the paper open, or use the buttons." },
    { t: "Harbour", x: 78, y: 62, d: "The morning boat ties up here. Buy water and bananas before you set off." },
    { t: "Rice steps", x: 55, y: 42, d: "Forty minutes uphill along the field edge. Let the ducks pass first." },
    { t: "Village", x: 60, y: 50, d: "Lunch, shade and the only bed on the island with a fan." },
    { t: "The old volcano", x: 55, y: 26, d: "Start before sunrise. The smoke is normal, the silence at the top is not." },
    { t: "Twin falls", x: 50, y: 50, d: "You will hear them first. The lower pool is deep enough to swim." },
    { t: "Lighthouse", x: 45, y: 22, d: "End of the path. Stay for the light, then walk back along the beach." },
  ];
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const sheet = $("sheet");
  const last = stops.length - 1;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const folds = stops.map((s, i) => {
    const f = document.createElement("div");
    f.className = "fold";
    f.innerHTML = i === 0
      ? '<div class="face cover"><h1>Pulau<br>Seroja</h1><p>On foot, from harbour to lighthouse</p></div>'
      : `<div class="face map" style="background-position:${(i - 1) * 20}% 0"><i class="pin" style="left:${s.x}%;top:${s.y}%"></i></div><div class="face back"></div>`;
    return sheet.appendChild(f);
  });

  let W, H, w, h, top;
  let open = 0; // how many panels are unfolded
  let goal = 0;
  let held = null;
  let awake = false;
  let shown = -1;

  function size() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const tall = W < H;
    const small = H < 480;
    h = Math.min(H * (small ? 0.62 : tall ? 0.55 : 0.64), tall ? 1e4 : (W * 0.93) / (stops.length * 0.389));
    if (tall) h = Math.min(h, H - 84 - $("foot").offsetHeight - 34);
    w = h * 0.389;
    top = small ? 12 : tall ? 84 : Math.max(76, H * 0.43 - h / 2);
    folds.forEach((f) => { f.style.width = `${w + 0.6}px`; f.style.height = `${h}px`; });
  }

  function render() {
    let x = 0;
    let z = 0;
    folds.forEach((f, i) => {
      const t = i === 0 ? 1 : Math.max(0, Math.min(1, open - i + 1));
      const e = t * t * (3 - 2 * t);
      const crease = (i % 2 ? 1 : -1) * 7 * SM.a;
      const a = crease + (180 - crease) * (1 - e);
      const r = (a * Math.PI) / 180;
      f.style.visibility = t > 0.002 ? "visible" : "hidden";
      f.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${a}deg)`;
      f.style.setProperty("--dark", (a > 90 ? 0.25 * Math.sin(r) + 0.06 : 0.62 * Math.sin(Math.max(0, r - 0.13)) + (i % 2 ? 0.1 : 0)).toFixed(3));
      f.classList.toggle("on", t > 0.93);
      x += w * Math.cos(r);
      z -= w * Math.sin(r);
    });
    const span = w * (1 + open);
    const room = W - (W < 760 ? 32 : W * 0.06);
    const left = span <= room ? Math.max((W - span) / 2, H < 480 ? 166 : 0) : (W + room) / 2 - span; // follow the open edge
    const lean = Math.sin((open % 1) * Math.PI) * 3;
    sheet.style.transform = `translate3d(${left}px,${top}px,0) rotateX(${lean}deg)`;
    const i = Math.max(0, Math.min(last, Math.round(open)));
    if (i === shown) return;
    shown = i;
    folds.forEach((f, k) => f.classList.toggle("here", k === i));
    $("name").textContent = stops[i].t;
    $("text").textContent = stops[i].d;
    $("less").disabled = i === 0;
    $("more").disabled = i === last;
  }

  let before = 0;
  function tick(t) {
    const dt = Math.min(0.04, (t - before) / 1000);
    before = t;
    open += (goal - open) * (still ? 1 : 1 - Math.exp(-dt * (held ? 16 : 5.5) * SM.speed));
    if (!held && Math.abs(goal - open) < 0.001) { open = goal; awake = false; }
    render();
    if (awake) requestAnimationFrame(tick);
  }
  const wake = () => { if (!awake) { awake = true; before = performance.now(); requestAnimationFrame(tick); } };
  const to = (v) => { goal = Math.max(0, Math.min(last, v)); wake(); };

  stage.addEventListener("pointerdown", (e) => {
    if (e.button || held || e.target.closest("button")) return;
    held = { x: e.clientX, from: open, v: 0, t: e.timeStamp, id: e.pointerId };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("held");
  });
  stage.addEventListener("pointermove", (e) => {
    if (held?.id !== e.pointerId) return;
    const d = (e.clientX - held.x) / Math.max(w, 120);
    held.v = held.v * 0.6 + (d / Math.max(1, e.timeStamp - held.t)) * 0.4;
    held.x = e.clientX;
    held.t = e.timeStamp;
    to(goal + d);
  });
  const drop = (e) => {
    if (held?.id !== e.pointerId) return;
    const v = e.timeStamp - held.t < 80 ? held.v : 0;
    held = null;
    stage.classList.remove("held");
    to(Math.round(goal + Math.max(-1.5, Math.min(1.5, v * 220)))); // always rest on a crease
  };
  stage.addEventListener("pointerup", drop);
  stage.addEventListener("pointercancel", drop);

  let rest = 0;
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    to(goal + d * (e.deltaMode ? 30 : 1) * 0.0035);
    clearTimeout(rest);
    rest = setTimeout(() => to(Math.round(goal)), 180);
  }, { passive: false });
  addEventListener("keydown", (e) => {
    const go = { ArrowRight: Math.round(goal) + 1, ArrowLeft: Math.round(goal) - 1, Home: 0, End: last }[e.key];
    if (go !== undefined) { e.preventDefault(); to(go); }
  });
  $("more").addEventListener("click", () => to(Math.round(goal) + 1));
  $("less").addEventListener("click", () => to(Math.round(goal) - 1));
  addEventListener("resize", () => { size(); render(); });

  size();
  render();
  document.fonts.ready.then(() => { size(); render(); });
  const map = new Image();
  map.src = "../assets/img/fm-island.webp";
  map.decode().catch(() => {}).then(() => setTimeout(() => goal === 0 && !held && to(1), still ? 0 : 700));
})();

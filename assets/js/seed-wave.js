(() => {
  const seeds = [
    ["Jan", "Chilli", "chilli", "1 cm deep", "90 days", "Start them warm and be patient."],
    ["Feb", "Tomato", "tomato", "1 cm deep", "75 days", "Tie the stems before they lean."],
    ["Mar", "Corn", "corn", "3 cm deep", "80 days", "Plant in a block, never in one row."],
    ["Apr", "Sunflower", "sunflower", "2 cm deep", "70 days", "Leave a few heads for the birds."],
    ["May", "Basil", "basil", "On the surface", "45 days", "Pinch the tops and it keeps going."],
    ["Jun", "Eggplant", "eggplant", "1 cm deep", "85 days", "Pick while the skin still shines."],
    ["Jul", "Pumpkin", "pumpkin", "3 cm deep", "110 days", "Give it more room than you think."],
    ["Aug", "Cucumber", "cucumber", "2 cm deep", "55 days", "Let it climb and it stays straight."],
    ["Sep", "Carrot", "carrot", "1 cm deep", "75 days", "Loose soil, no stones, no hurry."],
    ["Oct", "Bok choy", "bokchoy", "1 cm deep", "40 days", "The first one ready in the garden."],
    ["Nov", "Long bean", "bean", "3 cm deep", "60 days", "Pick every day once they start."],
    ["Dec", "Papaya", "papaya", "1 cm deep", "9 months", "Sow three, keep the strongest."],
  ];
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = seeds.length;
  const packs = seeds.map(([, t, img, deep, days, tip]) => {
    const p = document.createElement("div");
    p.className = "pack";
    p.innerHTML = `<i></i><i></i><div class="front"><h2>${t}</h2><img src="../assets/img/sw-${img}.webp" alt="" draggable="false" /></div>
      <div class="back"><dl><dt>Sow</dt><dd>${deep}</dd><dt>Ready in</dt><dd>${days}</dd><dt>Tip</dt><dd>${tip}</dd></dl></div>`;
    return $("wave").appendChild(p);
  });
  const ticks = seeds.map(([m, t], i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = m;
    b.setAttribute("aria-label", `${m}, ${t}`);
    b.addEventListener("click", () => near(i));
    return $("rule").appendChild(b);
  });

  let W, H, w, h, gap, mid, step, bend;
  let pos = still ? 0 : -3.2; // which packet is in the middle; keeps counting, the year loops
  let goal = 0;
  let flip = 0;
  let flipTo = 0;
  let speed = 0;
  let held = null;
  let awake = false;
  let shown = -1;

  function size() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const low = $("rule").offsetTop;
    const top = W < H ? 76 : 0; // clear of the back link on phones
    h = Math.min((low - top) * (top ? 0.8 : 0.66), W * 0.86, 560);
    w = h * 0.64;
    gap = Math.max(w * 0.46, W * 0.085);
    mid = top + (low - top) * (top ? 0.49 : 0.52);
    bend = H < 480 ? 0 : Math.min(1.1, W / 1300);
    step = Math.max(70, W / 13);
    $("wave").style.setProperty("--w", `${w}px`);
    packs.forEach((p) => { p.style.width = `${w}px`; p.style.height = `${h}px`; });
  }
  const wrap = (d) => ((((d + N / 2) % N) + N) % N) - N / 2;

  function render() {
    packs.forEach((p, i) => {
      const d = wrap(i - pos);
      const a = Math.abs(d);
      const s = Math.sign(d);
      const near = Math.max(0, 1 - a); // 1 when it faces you
      const ease = near * near * (3 - 2 * near);
      const x = s * (Math.min(a, 1) * w * 0.74 + Math.max(0, a - 1) * gap);
      const y = Math.sin(d * 0.85) * h * 0.16 * SM.a * (1 - ease);
      const z = 90 * ease - a * 70;
      const ry = -s * (1 - ease) * 58 + flip * 180 * ease + speed * 16;
      const rz = Math.cos(d * 0.85) * 9 * SM.a * (1 - ease) * (s || 1);
      p.style.transform = `translate3d(${x - w / 2}px,${mid - h / 2 + y}px,${z}px) rotateZ(${rz}deg) rotateY(${ry}deg)`;
      p.style.setProperty("--dark", (Math.min(0.42, a * 0.11) * (1 - ease)).toFixed(3));
      p.style.visibility = a > 5.6 ? "hidden" : "visible";
    });
    ticks.forEach((b, i) => {
      const d = wrap(i - pos);
      b.style.transform = `translate(${d * step}px,${d * d * bend}px) rotate(${bend * d * 0.9}deg)`;
      b.style.visibility = Math.abs(d) > 5.6 || Math.abs(d * step) > W / 2 - 20 ? "hidden" : "visible";
    });
    const i = ((Math.round(pos) % N) + N) % N;
    if (i === shown) return;
    shown = i;
    ticks.forEach((b, k) => (k === i ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    $("name").textContent = seeds[i][1];
    $("text").textContent = `Sow in ${{ Jan: "January", Feb: "February", Mar: "March", Apr: "April", May: "May", Jun: "June", Jul: "July", Aug: "August", Sep: "September", Oct: "October", Nov: "November", Dec: "December" }[seeds[i][0]]}. ${seeds[i][5]}`;
  }

  let before = 0;
  function tick(t) {
    const dt = Math.min(0.04, (t - before) / 1000);
    before = t;
    const was = pos;
    pos += (goal - pos) * (still ? 1 : 1 - Math.exp(-dt * (held ? 18 : 5) * SM.speed));
    flip += (flipTo - flip) * (still ? 1 : 1 - Math.exp(-dt * 7 * SM.speed));
    speed += (Math.max(-1, Math.min(1, dt ? ((pos - was) / dt) * 0.12 : 0)) - speed) * 0.2;
    if (!held && Math.abs(goal - pos) < 0.0008 && Math.abs(flipTo - flip) < 0.001 && Math.abs(speed) < 0.004) {
      pos = goal;
      flip = flipTo;
      speed = 0;
      awake = false;
    }
    render();
    if (awake) requestAnimationFrame(tick);
  }
  const wake = () => { if (!awake) { awake = true; before = performance.now(); requestAnimationFrame(tick); } };
  const turn = (on) => { flipTo = on ? 1 : 0; $("turn").textContent = on ? "Turn back" : "Turn over"; wake(); };
  const to = (v) => { goal = v; if (flipTo) turn(false); wake(); };
  const near = (i) => to(Math.round(goal) + wrap(i - Math.round(goal))); // the short way round

  stage.addEventListener("pointerdown", (e) => {
    if (e.button || held || e.target.closest(".foot button")) return;
    held = { x: e.clientX, x0: e.clientX, v: 0, t: e.timeStamp, id: e.pointerId, on: e.target };
  });
  stage.addEventListener("pointermove", (e) => {
    if (held?.id !== e.pointerId) return;
    if (!held.moved && Math.abs(e.clientX - held.x0) < 6) return;
    if (!held.moved) { held.moved = true; stage.setPointerCapture(e.pointerId); stage.classList.add("held"); }
    const d = -(e.clientX - held.x) / (w * 0.7);
    held.v = held.v * 0.6 + (d / Math.max(1, e.timeStamp - held.t)) * 0.4;
    held.x = e.clientX;
    held.t = e.timeStamp;
    to(goal + d);
  });
  const drop = (e) => {
    if (held?.id !== e.pointerId) return;
    const g = held;
    held = null;
    stage.classList.remove("held");
    if (g.moved) return to(Math.round(goal + Math.max(-4, Math.min(4, (e.timeStamp - g.t < 80 ? g.v : 0) * 240))));
    const k = packs.indexOf(g.on.closest?.(".pack"));
    if (k < 0 || e.type === "pointercancel") return;
    if (k === shown) turn(!flipTo);
    else near(k);
  };
  stage.addEventListener("pointerup", drop);
  stage.addEventListener("pointercancel", drop);
  let rest = 0;
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    to(goal + d * (e.deltaMode ? 30 : 1) * 0.004);
    clearTimeout(rest);
    rest = setTimeout(() => to(Math.round(goal)), 160);
  }, { passive: false });
  addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); to(Math.round(goal) + d); }
  });
  $("turn").addEventListener("click", () => turn(!flipTo));
  addEventListener("resize", () => { size(); render(); });
  size();
  render();
  Promise.all(packs.map((p) => p.querySelector("img").decode().catch(() => {}))).then(wake);
})();

(() => {
  const names = ["dawn", "noon", "dusk", "night"];
  // which photo is showing at which hour; the hours in between blend
  const keys = [[0, 3], [4.6, 3], [6, 0], [7, 0], [9.5, 1], [15.5, 1], [17.6, 2], [18.6, 2], [20.4, 3], [24, 3]];
  const inks = ["#4b2158", "#0c3a70", "#2a0a1e", "#ffe7a3"].map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
  const notes = [
    [5, "Everyone is asleep. The house hums and the sea does the talking."],
    [8, "Coffee on the step while the grass is still wet."],
    [11, "Doors open on both sides. The wind goes straight through."],
    [15, "Lunch runs long, in the shade of the only tree."],
    [17, "Swim now. The path down takes six minutes."],
    [19.5, "Chairs outside. Nobody checks the time."],
    [22, "Lamps on, one pot on the stove, cards on the table."],
    [24.1, "Lights out, then look up."],
  ];
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const dial = $("dial");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const add = (box) => names.map((n) => {
    const im = new Image();
    im.src = `../assets/img/dd-${n}.webp`;
    im.alt = "";
    im.draggable = false;
    return box.appendChild(im);
  });
  const sky = add($("sky"));
  const land = add($("land"));
  sky[0].alt = "A low timber house and one tree on a grass hill above the sea";
  $("ring").innerHTML = Array.from({ length: 96 }, (_, k) => `<i class="${k % 4 ? "" : "h"}" style="transform:rotate(${k * 3.75}deg)">${k % 4 ? "" : `<b>${k / 4}</b>`}</i>`).join("");
  const digits = [...$("clock").children].filter((_, k) => k !== 2);

  const day = (h) => ((h % 24) + 24) % 24;
  let hour = still ? 6.5 : 3.5; // keeps counting past 24, so the dial never spins back
  let goal = 6.5;
  let playing = false;
  let shown = "";

  function render() {
    const h = day(hour);
    let k = 0;
    while (keys[k + 1][0] <= h && k < keys.length - 2) k++;
    const [t0, a] = keys[k];
    const [t1, b] = keys[k + 1];
    const m = (h - t0) / (t1 - t0);
    for (const set of [sky, land]) set.forEach((im, i) => {
      // the lower photo stays solid while the upper one fades, so the page never shows through
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      im.style.opacity = i === lo ? 1 : i === hi ? (hi === b ? m : 1 - m) : 0;
    });
    const ink = inks[a].map((v, i) => Math.round(v + (inks[b][i] - v) * Math.max(0, Math.min(1, (m - 0.4) / 0.2))));
    stage.style.setProperty("--ink", `rgb(${ink})`);
    $("ring").style.transform = `rotate(${-hour * 15}deg)`;
    const mins = Math.floor(h * 60 + 0.001) % 1440;
    const text = String(Math.floor(mins / 60)).padStart(2, "0") + String(mins % 60).padStart(2, "0");
    const lean = still ? 0 : Math.max(-1, Math.min(1, goal - hour)) * -16 * SM.a;
    digits.forEach((d) => (d.style.transform = Math.abs(lean) > 0.1 ? `skewX(${lean}deg)` : ""));
    if (text === shown) return;
    shown = text;
    digits.forEach((d, i) => (d.textContent = text[i]));
    const note = notes.find(([end]) => h < end)[1];
    if ($("note").textContent !== note) $("note").textContent = note;
    dial.setAttribute("aria-valuenow", (mins / 60).toFixed(2));
    dial.setAttribute("aria-valuetext", `${text.slice(0, 2)}:${text.slice(2)}`);
  }

  // stand the numbers on the horizon of the photo
  function size() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const s = Math.max(W / 1920, H / 1080);
    const line = 768 * s + (H - 1080 * s) * 0.8;
    const top = $("note").getBoundingClientRect().top + 72;
    const two = getComputedStyle($("clock")).flexWrap === "wrap"; // hours above minutes on phones
    const f = two ? Math.min((W * 0.94) / 1.2, (line - top) / 1.64) : Math.min((W * 0.97) / 2.7, (line - top) / 0.7);
    $("clock").style.fontSize = `${f}px`;
    $("clock").style.transform = `translateY(${line - f * (two ? 1.76 : 0.86)}px)`;
  }

  let before = 0;
  let awake = false;
  function tick(t) {
    const dt = Math.min(0.05, (t - before) / 1000);
    before = t;
    if (playing) goal += dt * 1.5 * SM.speed; // a full day in sixteen seconds
    hour += (goal - hour) * (still ? 1 : 1 - Math.exp(-dt * 5 * SM.speed));
    if (!playing && !held && Math.abs(goal - hour) < 0.002) { hour = goal; awake = false; }
    render();
    if (awake) requestAnimationFrame(tick);
  }
  const wake = () => { if (!awake) { awake = true; before = performance.now(); requestAnimationFrame(tick); } };
  const play = (on) => { playing = on; $("play").textContent = on ? "Pause" : "Play the day"; wake(); };

  let held = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.button || e.target.closest("button, a")) return;
    play(false);
    held = { x: e.clientX, v: 0, t: e.timeStamp };
    goal = hour;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("held");
  });
  stage.addEventListener("pointermove", (e) => {
    if (!held) return;
    const turn = -((e.clientX - held.x) / (dial.offsetWidth / 2)) * (180 / Math.PI) / 15;
    goal += turn;
    const dt = Math.max(1, e.timeStamp - held.t);
    held = { x: e.clientX, v: held.v * 0.6 + (turn / dt) * 0.4, t: e.timeStamp };
    wake();
  });
  const drop = (e) => {
    if (!held) return;
    if (!still && e.timeStamp - held.t < 80) goal += Math.max(-5, Math.min(5, held.v * 260));
    held = null;
    stage.classList.remove("held");
    wake();
  };
  stage.addEventListener("pointerup", drop);
  stage.addEventListener("pointercancel", drop);
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    play(false);
    goal += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1) * 0.004;
    wake();
  }, { passive: false });
  dial.addEventListener("keydown", (e) => {
    const by = { ArrowRight: 0.25, ArrowUp: 0.25, ArrowLeft: -0.25, ArrowDown: -0.25, PageUp: 3, PageDown: -3 }[e.key];
    const to = { Home: 0, End: 23.75 }[e.key];
    if (by === undefined && to === undefined) return;
    e.preventDefault();
    play(false);
    goal = by === undefined ? goal - day(goal) + to : goal + by;
    wake();
  });
  $("play").addEventListener("click", () => play(!playing));
  addEventListener("resize", size);
  render();
  size();
  document.fonts.ready.then(size);
  Promise.all(sky.map((im) => im.decode().catch(() => {}))).then(wake);
})();

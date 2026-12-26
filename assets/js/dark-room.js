(() => {
  const frames = [
    { img: "fw-kite", alt: "Men launching a large kite on a dusty field" },
    { img: "fw-net", alt: "A fisherman throwing a round net from a boat" },
    { img: "fw-mask", alt: "Hands carving a wooden mask" },
    { img: "fw-salt", alt: "A salt farmer raking white cones" },
    { img: "fw-train", alt: "A woman asleep by a train window" },
    { img: "fw-terrace", alt: "Curved rice terraces after rain" },
  ];
  const $ = (id) => document.getElementById(id);
  const room = $("room");
  const paper = $("paper");
  const photo = $("photo");
  const hold = $("hold");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const src = (f) => `../assets/img/${f.img}.webp`;
  frames.forEach((f) => (new Image().src = src(f)));
  let at = 0;
  let time = 0; // seconds in the bath
  let good = 0;
  let mode = "ready"; // ready, down, busy, done

  // shadows arrive first, highlights last, and in the end everything is black
  const depth = () => (time / 2.6) ** 1.7;
  const show = () => paper.style.setProperty("--k", depth().toFixed(3));
  const say = (h, p) => { $("head").textContent = h; $("say").textContent = p; };

  function load() {
    time = 0;
    show();
    photo.src = src(frames[at]);
    photo.alt = "";
    room.classList.remove("lit");
    hold.disabled = false;
    hold.textContent = "Hold to develop";
    mode = "ready";
    say(`Frame ${at + 1} of ${frames.length}`, at ? "Same again. Let go when it looks right." : "Press and hold. Let go when the photo looks right.");
  }

  let before = 0;
  function tick(t) {
    if (mode !== "down") return;
    time = Math.min(6.5, time + Math.min(0.05, (t - before) / 1000) * SM.speed);
    before = t;
    show();
    if (time >= 6.5) up();
    else requestAnimationFrame(tick);
  }
  function down() {
    if (mode === "done") {
      $("line").textContent = "";
      at = good = 0;
      load();
      return;
    }
    if (mode !== "ready") return;
    mode = "down";
    room.classList.add("rock");
    hold.textContent = "Let go to stop";
    before = performance.now();
    requestAnimationFrame(tick);
  }
  async function up() {
    if (mode !== "down") return;
    room.classList.remove("rock");
    if (time < 0.7) { // a tap is not enough, so keep the sheet in the bath
      mode = "ready";
      hold.textContent = "Hold to develop";
      say("Keep holding", "The picture needs about three seconds to come up.");
      return;
    }
    mode = "busy";
    hold.disabled = true;
    hold.textContent = "Hanging to dry";
    const k = depth();
    const right = k >= 0.78 && k <= 1.32;
    good += right;
    photo.alt = frames[at].alt;
    room.classList.add("lit");
    if (right) say("That’s the one", "Clean whites, deep shadows. Hang it up.");
    else if (k < 0.78) say("Too pale", "It came out early. Give the next one a little longer.");
    else if (k < 3) say("Too dark", "It stayed in too long. Let go a little sooner.");
    else say("Burnt black", "Nobody will ever know what this was.");
    await wait(1700);
    await hang();
    at++;
    if (at < frames.length) load();
    else {
      mode = "done";
      paper.style.visibility = "hidden";
      hold.disabled = false;
      hold.textContent = "New roll";
      say(`${good} of ${frames.length} came out right`, good > 4 ? "You have a feel for this." : "Every roll teaches you something.");
    }
  }

  // the wet print leaves the tray and swings on the line
  async function hang() {
    const from = paper.getBoundingClientRect();
    const peg = document.createElement("div");
    peg.className = "peg";
    const copy = paper.cloneNode(true);
    copy.removeAttribute("id");
    copy.querySelector("img").removeAttribute("id");
    peg.appendChild(copy);
    copy.style.visibility = "hidden";
    $("line").appendChild(peg);
    const to = copy.getBoundingClientRect();
    const f = paper.cloneNode(true);
    f.removeAttribute("id");
    f.classList.add("fly");
    f.style.cssText += `;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;padding:${from.width * 0.026}px`;
    document.body.appendChild(f);
    paper.style.visibility = "hidden";
    await f.animate([
      { transform: "none" },
      { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${to.width / from.width},${to.height / from.height})` },
    ], { duration: still ? 1 : 900, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" }).finished;
    copy.style.visibility = "";
    copy.style.animation = "none";
    copy.offsetWidth;
    copy.style.animation = "";
    f.remove();
    if (at + 1 < frames.length) {
      paper.style.setProperty("--k", 0);
      paper.style.visibility = "";
      if (!still) await paper.animate([{ transform: "translateY(110%)" }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" }).finished;
    }
  }

  for (const el of [hold, $("tray")]) {
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      if (el !== hold && mode === "done") return;
      el.setPointerCapture(e.pointerId);
      if (mode === "done") { fresh(); return; }
      down();
    });
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  const fresh = () => { paper.style.visibility = ""; down(); };
  const key = (e) => e.key === " " || e.key === "Enter";
  hold.addEventListener("keydown", (e) => {
    if (!key(e)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (mode === "done") fresh();
    else down();
  });
  hold.addEventListener("keyup", (e) => { if (key(e)) { e.preventDefault(); up(); } });
  addEventListener("blur", up);
  load();
})();

(() => {
  const ideas = [
    ["nap", "Nap", "Find the patch of sun and follow it across the floor."],
    ["swim", "Swim", "Go in head first. The cold lasts about four seconds."],
    ["fix", "Fix it", "That thing you walk past every day. Today is the day."],
    ["soup", "Make soup", "Use whatever is left. Nobody has ever written it down."],
    ["climb", "Climb", "Pick the nearest hill and eat lunch at the top."],
    ["call", "Call her", "She will say she was just thinking about you."],
    ["plant", "Plant", "One tree, one bucket of water, forty years of shade."],
    ["nothing", "Nothing", "Put out a chair. Look up. That is the whole plan."],
  ];
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, still ? 0 : SM.ms(ms)));
  const rays = Array.from({ length: 36 }, (_, k) => `<path d="M100 150L${100 + 300 * Math.cos((k * Math.PI) / 18)} ${150 + 300 * Math.sin((k * Math.PI) / 18)}"/>`).join("");
  const back = `<svg viewBox="0 0 200 300" aria-hidden="true"><rect width="200" height="300" fill="#7a1fd1"/><g stroke="#c9a0ff" stroke-width="2.4" fill="none">${rays}</g><rect x="9" y="9" width="182" height="282" rx="6" fill="none" stroke="#fff" stroke-width="3"/><circle cx="100" cy="150" r="42" fill="#7a1fd1" stroke="#fff" stroke-width="3"/><circle cx="100" cy="150" r="24" fill="#ffd23c"/></svg>`;

  const cards = ideas.map(() => {
    const c = document.createElement("button");
    c.type = "button";
    c.className = "card";
    c.innerHTML = `<span class="turn"><span class="side">${back}<span class="foil"></span></span><span class="side face"><img alt="" draggable="false" /><span class="foil"></span><span class="glare"></span></span></span>`;
    c.tilt = c.querySelector(".turn");
    return stage.appendChild(c);
  });
  ideas.forEach(([id]) => (new Image().src = `../assets/img/fd-${id}.webp`));

  let order = [];
  let up = -1;
  let busy = false;
  let hot = -1;
  let last = -1;
  let W, H, w, tall;
  const n = cards.length;

  function size() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    tall = W <= H;
    w = tall ? Math.min(W * 0.56, H * 0.27) : Math.min(W * 0.27, H * 0.52);
    stage.style.setProperty("--w", `${w}px`);
  }
  // places: a fan to pick from, a closed pile, and the picked card in front
  const put = (c, x, y, z, r, s = 1) => (c.style.transform = `translate3d(${x - w / 2}px,${y - w * 0.75}px,${z}px) rotate(${r}deg) scale(${s})`);
  const centre = () => (tall ? { x: W * 0.5, y: H * 0.56 } : { x: W * 0.68, y: H * 0.47 });
  function lay(mode) {
    const m = centre();
    cards.forEach((c, i) => {
      const k = i - (n - 1) / 2;
      c.style.zIndex = i === up ? 50 : i + 1;
      if (i === up) return put(c, m.x, tall ? H * 0.57 : m.y, 120, 0, tall ? 1.12 : 1.06);
      if (mode === "fan") {
        const a = k * (tall ? 7.5 : 8);
        const room = tall ? W * 0.6 : Math.min(W - m.x, m.x - W * 0.38);
        const s = Math.min(0.86, room / (w * (tall ? 1.95 : 2.25))); // keep the whole fan on the page
        const R = w * s * (tall ? 2.9 : 3.4);
        const lift = i === hot ? w * s * 0.18 : 0;
        const rad = (a * Math.PI) / 180;
        return put(c, m.x + Math.sin(rad) * (R + lift), m.y + (tall ? H * 0.02 : 0) + R - Math.cos(rad) * (R + lift), i, a, s);
      }
      put(c, m.x + k * 1.5, mode === "pile" ? m.y : H + w * (tall ? 0.42 : 0.36), i, mode === "pile" ? k * 0.7 : k * 2.4, 0.86);
    });
  }
  const say = (h, p, b) => { $("name").textContent = h; $("text").textContent = p; $("again").textContent = b; };
  function ready() {
    say("Sunday, sorted", "Eight cards, eight good ways to spend the day. Pick one.", "Pick for me");
    cards.forEach((c, i) => { c.disabled = false; c.setAttribute("aria-label", `Card ${i + 1}, face down`); });
  }

  async function pick(i) {
    if (busy || up >= 0) return;
    if (order[i] === last) { // never the same idea twice in a row
      const j = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
      [order[i], order[j]] = [order[j], order[i]];
    }
    busy = true;
    hot = -1;
    up = i;
    last = order[i];
    const [id, t, d] = ideas[order[i]];
    const im = cards[i].querySelector("img");
    im.src = `../assets/img/fd-${id}.webp`;
    im.alt = t;
    await im.decode().catch(() => {});
    lay("away");
    cards.forEach((c, k) => (c.disabled = k !== i));
    cards[i].setAttribute("aria-label", `${t}. ${d}`);
    await wait(180);
    cards[i].classList.add("up");
    say(t, d, "Draw again");
    await wait(850);
    busy = false;
  }

  function shuffle() {
    order = ideas.map((_, k) => k);
    for (let k = n - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [order[k], order[j]] = [order[j], order[k]];
    }
  }

  async function reset() {
    if (busy) return;
    busy = true;
    const c = cards[up];
    c.classList.remove("up");
    level(c);
    await wait(450);
    up = -1;
    lay("pile");
    await wait(650);
    // riffle: every other card slides out and back in
    for (let r = 0; r < (still ? 0 : 2); r++) {
      const m = centre();
      cards.forEach((q, i) => put(q, m.x + (i % 2 ? 1 : -1) * w * 0.42, m.y, i, (i % 2 ? 1 : -1) * 7, 0.86));
      await wait(260);
      lay("pile");
      await wait(300);
    }
    shuffle();
    lay("fan");
    ready();
    await wait(500);
    busy = false;
  }

  // the open card leans toward the pointer and the foil slides with it
  function lean(c, mx, my) {
    c.style.setProperty("--mx", mx.toFixed(3));
    c.style.setProperty("--my", my.toFixed(3));
    c.tilt.style.transition = "transform .18s ease-out";
    c.tilt.style.transform = `rotateX(${(0.5 - my) * 26 * SM.a}deg) rotateY(${180 + (mx - 0.5) * 34 * SM.a}deg)`;
  }
  function level(c) {
    c.tilt.style.transition = "";
    c.tilt.style.transform = "";
  }
  stage.addEventListener("pointermove", (e) => {
    if (up >= 0) {
      if (busy) return;
      const m = centre();
      const mx = Math.max(0, Math.min(1, 0.5 + (e.clientX - m.x) / (w * 1.7)));
      const my = Math.max(0, Math.min(1, 0.5 + (e.clientY - m.y) / (w * 2.2)));
      if (!still) lean(cards[up], mx, my);
      return;
    }
    const i = e.pointerType === "mouse" ? cards.indexOf(e.target.closest?.(".card")) : -1;
    if (i !== hot && !busy) { hot = i; lay("fan"); }
    stage.style.setProperty("--mx", (e.clientX / W).toFixed(3));
    stage.style.setProperty("--my", (e.clientY / H).toFixed(3));
  });
  cards.forEach((c, i) => {
    c.addEventListener("click", () => pick(i));
    c.addEventListener("focus", () => { if (up < 0 && !busy && c.matches(":focus-visible")) { hot = i; lay("fan"); } });
  });
  $("again").addEventListener("click", () => (up < 0 ? pick(Math.floor(Math.random() * n)) : reset()));
  addEventListener("keydown", (e) => e.key === "Escape" && up >= 0 && reset());
  addEventListener("resize", () => { size(); lay(up < 0 ? "fan" : "away"); });

  size();
  shuffle();
  ready();
  lay("pile");
  requestAnimationFrame(() => setTimeout(() => up < 0 && lay("fan"), still ? 0 : 500));

  // with nobody touching it, the foil still catches the light
  if (!still) {
    let quiet = 0;
    stage.addEventListener("pointermove", () => (quiet = performance.now()));
    (function idle(t) {
      if (up >= 0 && !busy && t - quiet > 1600) lean(cards[up], 0.5 + Math.sin(t / 900) * 0.36, 0.5 + Math.cos(t / 1300) * 0.3);
      requestAnimationFrame(idle);
    })(0);
  }
})();

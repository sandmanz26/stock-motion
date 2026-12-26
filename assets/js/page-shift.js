(() => {
  const prints = [
    { id: "long-shadow", t: "Long shadow", img: "pr-shadow", d: "One cyclist, one empty square, and the last ten minutes of sun. Printed on heavy cotton paper.", tint: "#f3d9a6", deep: "#4d2a06" },
    { id: "red-umbrella", t: "Red umbrella", img: "pr-umbrella", d: "It had rained for three days. Then someone walked into the frame with the only colour in town.", tint: "#d5d8da", deep: "#8c1220" },
    { id: "last-kiosk", t: "Last kiosk", img: "pr-kiosk", d: "The street went dark one window at a time until this was the only light left.", tint: "#101f3d", deep: "#ffc588" },
    { id: "still-water", t: "Still water", img: "pr-lake", d: "Floating without moving, for as long as the ripples took to reach the bank.", tint: "#0b3b31", deep: "#c8f0dc" },
    { id: "soft-landing", t: "Soft landing", img: "pr-dove", d: "Taken a blink before the feet touched. The wall is exactly that pink.", tint: "#f5c5c0", deep: "#4b1a22" },
    { id: "the-crossing", t: "The crossing", img: "pr-crossing", d: "Five friends, five raincoats and a salt flat after the first rain of the year.", tint: "#cbdcf0", deep: "#1a2d5a" },
  ];
  const $ = (id) => document.getElementById(id);
  const grid = $("grid");
  const detail = $("detail");
  const hero = $("hero");
  const home = $("home");
  const root = document.body;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const src = (p) => `../assets/img/${p.img}.webp`;
  const ease = "cubic-bezier(.76,0,.16,1)";

  grid.innerHTML = prints.map((p) => `<button type="button" class="tile"><span class="im"><img src="${src(p)}" alt="" /></span>${p.t}</button>`).join("");
  const tiles = [...grid.children];
  let open = -1;
  let busy = false;

  function fill(i) {
    const p = prints[i];
    detail.style.setProperty("--tint", SM.c(p.tint));
    detail.style.setProperty("--deep", SM.c(p.deep));
    $("dImg").src = src(p);
    $("dImg").alt = p.t;
    $("dTitle").innerHTML = [...p.t].map((c, k) => `<span aria-hidden="true" style="--i:${k}">${c}</span>`).join("");
    $("dTitle").setAttribute("aria-label", p.t);
    $("dText").textContent = p.d;
    $("next").textContent = `Next: ${prints[(i + 1) % prints.length].t}`;
    detail.scrollTop = 0;
  }

  // one picture travels between two boxes on screen
  async function fly(i, from, to, r1, r2) {
    const f = document.createElement("figure");
    f.className = "fly";
    f.innerHTML = `<img src="${src(prints[i])}" alt="" />`;
    root.appendChild(f);
    const box = (r, rad) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: `${rad}px` });
    await f.animate([{ ...box(from, r1), transform: "rotate(0deg)" }, { transform: `rotate(${8 * SM.a}deg)`, offset: 0.5 }, { ...box(to, r2), transform: "rotate(0deg)" }], { duration: still ? 1 : 850, easing: ease, fill: "forwards" }).finished;
    return f;
  }
  const heroBox = () => ({ left: 0, top: 0, width: detail.clientWidth || innerWidth, height: hero.offsetHeight });

  async function show(i) {
    busy = true;
    const im = tiles[i].querySelector(".im");
    const from = im.getBoundingClientRect();
    tiles[i].classList.add("picked");
    root.classList.add("away");
    root.style.transition = "background .7s";
    root.style.background = SM.c(prints[i].tint);
    fill(i);
    const f = await fly(i, from, heroBox(), 6, 0);
    detail.classList.add("on");
    root.style.overflow = "hidden";
    home.inert = true;
    await $("dImg").decode().catch(() => {});
    detail.classList.add("in");
    f.remove();
    open = i;
    $("back").focus({ preventScroll: true });
    busy = false;
  }

  async function hide() {
    busy = true;
    const i = open;
    detail.scrollTop = 0;
    root.style.overflow = "";
    const im = tiles[i].querySelector(".im");
    let to = im.getBoundingClientRect();
    if (to.bottom < 0 || to.top > innerHeight) {
      im.scrollIntoView({ block: "center", behavior: "instant" });
      to = im.getBoundingClientRect();
    }
    const go = fly(i, heroBox(), to, 0, 6);
    detail.classList.remove("on", "in");
    root.style.background = "";
    const f = await go;
    tiles.forEach((t) => t.classList.remove("picked"));
    root.classList.remove("away");
    home.inert = false;
    f.remove();
    open = -1;
    tiles[i].focus({ preventScroll: true });
    busy = false;
  }

  // next: the new picture wipes up over the old page
  async function swap(i) {
    busy = true;
    const w = document.createElement("figure");
    w.className = "fly";
    w.style.cssText = `inset:0;background:${SM.c(prints[i].tint)}`;
    w.innerHTML = `<img src="${src(prints[i])}" alt="" style="height:${hero.offsetHeight}px" />`;
    root.appendChild(w);
    await w.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], { duration: still ? 1 : 800, easing: ease, fill: "forwards" }).finished;
    detail.classList.remove("in");
    tiles.forEach((t, k) => t.classList.toggle("picked", k === i));
    root.style.background = SM.c(prints[i].tint);
    fill(i);
    await $("dImg").decode().catch(() => {});
    detail.offsetWidth; // restart the title
    detail.classList.add("in");
    w.remove();
    open = i;
    busy = false;
  }

  // the address decides which page is showing, so the browser's Back button works
  const wanted = () => prints.findIndex((p) => `#${p.id}` === location.hash);
  async function sync() {
    if (busy) return;
    const i = wanted();
    if (i === open) return;
    if (i < 0) await hide();
    else if (open < 0) await show(i);
    else await swap(i);
    sync(); // catch a change made while moving
  }
  const visit = (hash) => {
    if (busy) return;
    history.pushState(null, "", hash || location.pathname + location.search);
    sync();
  };
  tiles.forEach((t, i) => t.addEventListener("click", () => visit(`#${prints[i].id}`)));
  $("back").addEventListener("click", () => visit(""));
  $("next").addEventListener("click", () => visit(`#${prints[(open + 1) % prints.length].id}`));
  addEventListener("popstate", sync);
  addEventListener("keydown", (e) => e.key === "Escape" && open >= 0 && visit(""));
  addEventListener("sm:change", () => {
    if (open < 0) return;
    root.style.background = SM.c(prints[open].tint);
    detail.style.setProperty("--tint", SM.c(prints[open].tint));
    detail.style.setProperty("--deep", SM.c(prints[open].deep));
  });
  if (wanted() >= 0) sync();
})();

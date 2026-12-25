(() => {
  const prints = [
    { id: "white-stair", t: "White stair", img: "pf-stairs", d: "A staircase in the hour when the wall behind it turns from pink to rust. Printed on heavy cotton paper.", tint: "#f6d9c6", deep: "#54200f" },
    { id: "red-turn", t: "Red turn", img: "word-dancer", d: "One turn, one shutter click, one shaft of light. The dress did the rest.", tint: "#e3d8cf", deep: "#6d0f12" },
    { id: "first-cup", t: "First cup", img: "word-coffee", d: "Steam at five in the morning, shot on the rocks where the road ends.", tint: "#3a2116", deep: "#f4cfa5" },
    { id: "paradise", t: "Paradise", img: "word-botanic", d: "Three blooms after rain. The green is as the camera saw it.", tint: "#0e3f26", deep: "#ffb765" },
    { id: "quiet-engine", t: "Quiet engine", img: "word-moto", d: "An electric bike against a wall that had been painted that morning.", tint: "#f7c4c0", deep: "#3b1c1a" },
    { id: "three-coats", t: "Three coats", img: "hero-dune", d: "The wind arrived halfway through the shoot, and nobody wanted it to stop.", tint: "#c9451d", deep: "#ffe9cf" },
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
    detail.style.setProperty("--tint", p.tint);
    detail.style.setProperty("--deep", p.deep);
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
    await f.animate([box(from, r1), box(to, r2)], { duration: still ? 1 : 850, easing: ease, fill: "forwards" }).finished;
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
    root.style.background = prints[i].tint;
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
    w.style.cssText = `inset:0;background:${prints[i].tint}`;
    w.innerHTML = `<img src="${src(prints[i])}" alt="" style="height:${hero.offsetHeight}px" />`;
    root.appendChild(w);
    await w.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], { duration: still ? 1 : 800, easing: ease, fill: "forwards" }).finished;
    detail.classList.remove("in");
    tiles.forEach((t, k) => t.classList.toggle("picked", k === i));
    root.style.background = prints[i].tint;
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
  if (wanted() >= 0) sync();
})();

(() => {
  const clients = [
    { name: "Maison Ilan", text: "A fragrance house that wanted its first website to feel like opening a perfume drawer.", meta: "Beauty · Identity & web" },
    { name: "Northfold", text: "A venture fund that asked for calm. We gave them white space and one moving line.", meta: "Finance · Website" },
    { name: "Vela Audio", text: "Headphones launched with a site you can almost hear, built around the sound of each driver.", meta: "Tech · Launch campaign" },
    { name: "Kirana", text: "A heritage jeweller moving online without losing the hush of its Jakarta showroom.", meta: "Luxury · E-commerce" },
    { name: "Solace", text: "A skincare start-up with one hero cream and a site that lets the texture do the talking.", meta: "Skincare · Brand world" },
    { name: "Aster", text: "A night-sky app for kids, with constellations that draw themselves as you scroll.", meta: "Education · Product design" },
    { name: "Terra Mia", text: "Olive oil from one valley, told through the year of a single tree.", meta: "Food · Packaging & web" },
    { name: "Oriel", text: "An architecture practice whose portfolio opens like a set of windows.", meta: "Architecture · Portfolio" },
    { name: "Halcyon", text: "A boutique hotel group with a booking flow as slow and pleasant as checking in.", meta: "Hospitality · Booking" },
    { name: "Mirai", text: "An electric scooter maker that wanted to look less like tech and more like fashion.", meta: "Mobility · Campaign site" },
    { name: "Bloom Lab", text: "A plant-based beauty lab where every product page grows from a seed.", meta: "Beauty · E-commerce" },
    { name: "Seren", text: "A meditation studio whose site breathes in and out with you.", meta: "Wellness · Website" },
    { name: "Atlas Rail", text: "A night train company, mapped one sleeping car at a time.", meta: "Travel · Digital product" },
  ];
  const N = clients.length;
  const $ = (id) => document.getElementById(id);
  const scroller = $("scroller");
  const stage = $("stage");
  const wheel = $("wheel");
  const side = $("side");
  const glow = $("glow");

  const STEP_VH = 45;
  scroller.style.height = `${(N - 1) * STEP_VH + 100}vh`;

  const els = clients.map((c, i) => {
    const el = document.createElement("div");
    el.className = "name";
    el.textContent = c.name;
    el.addEventListener("click", () => jump(i));
    wheel.appendChild(el);
    return el;
  });

  function jump(i) {
    const total = scroller.offsetHeight - innerHeight;
    scrollTo({ top: scroller.offsetTop + (i / (N - 1)) * total, behavior: "smooth" });
  }

  let target = 0;
  let pos = 0;
  let active = -1;
  function readScroll() {
    const total = scroller.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -scroller.getBoundingClientRect().top / total));
    target = p * (N - 1);
    $("bar").style.width = `${p * 24}%`;
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    side.classList.add("swap");
    clearTimeout(setActive.t);
    setActive.t = setTimeout(() => {
      $("sName").textContent = clients[i].name + ".";
      $("sText").textContent = clients[i].text;
      $("sMeta").textContent = clients[i].meta;
      side.classList.remove("swap");
    }, 220);
    $("count").textContent = `${String(i + 1).padStart(2, "0")} / ${N}`;
  }

  // names ride the rim of a big wheel whose hub sits off-screen to the left
  function frame() {
    pos += (target - pos) * SM.k(0.1);
    if (Math.abs(target - pos) < 0.0005) pos = target;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const small = W < 860;
    const R = small ? H * 0.75 : Math.max(H * 0.95, 760);
    const cx = (small ? 0.06 : 0.23) * W - R;
    const cy = small ? H * 0.38 : H / 2;
    const STEP = (small ? 0.16 : 0.15) * (0.7 + 0.3 * SM.a); // radians between names

    els.forEach((el, i) => {
      const d = i - pos;
      const th = d * STEP;
      const ad = Math.abs(d);
      if (ad > 7) {
        el.style.visibility = "hidden";
        return;
      }
      el.style.visibility = "visible";
      const h = el.offsetHeight;
      const x = cx + R * Math.cos(th);
      const y = cy + R * Math.sin(th) - h / 2;
      const s = 1.08 - Math.min(ad, 4) * 0.06;
      el.style.transform = `translate(${x}px, ${y}px) rotate(${th}rad) scale(${s})`;
      // names past the active one sink back: dimmer below, blurrier above
      const fade = d > 0 ? 0.32 + 0.4 * Math.max(0, 1 - ad) : 1 - Math.min(ad, 4) * 0.08;
      el.style.opacity = String(Math.max(0.12, ad < 0.5 ? 1 : fade));
      el.style.filter = d < -0.5 ? `blur(${Math.min(6, (ad - 0.5) * 1.6)}px)` : d > 3 ? `blur(${(ad - 3) * 0.8}px)` : "none";
    });
    setActive(Math.round(pos));
    requestAnimationFrame(frame);
  }

  stage.addEventListener("pointermove", (e) => {
    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";
  });
  glow.style.left = "70%";
  glow.style.top = "40%";

  addEventListener("scroll", readScroll, { passive: true });
  addEventListener("resize", readScroll);
  readScroll();
  requestAnimationFrame(frame);
})();

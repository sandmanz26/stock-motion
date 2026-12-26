(() => {
  const P = "../assets/img/";
  const projects = [
    { cat: "Type Foundry", name: "Oblique", img: "pf-chrome.webp", desc: "A home for a moving type library, built to show letters in motion and under load.", role: ["Art Director", "Website Design"], launch: "March 2026", rec: ["Site of the Day", "Typewolf Pick"], sw: ["#d9d9d6", "#7d7d7a", "#111"] },
    { cat: "Venture Capital", name: "Northfold", img: "pf-stairs.webp", desc: "A calm, white site that mirrors the fund's quiet identity and sets it apart from louder firms.", role: ["Art Director", "Website Design"], launch: "January 2026", rec: ["Site of the Day", "Honorable Mention"], sw: ["#c7653f", "#f4efe7", "#2d2a26"] },
    { cat: "Agency & Studio", name: "By Sora", img: "pf-founders.webp", desc: "A playful site for an interior studio, with a layout switch that shows its many sides.", role: ["Art Director", "Website Design", "Showcase"], launch: "November 2025", rec: ["Site of the Day", "Developer Award", "UI Gallery"], sw: ["#f0643c", "#efe9df", "#f6dc7c"] },
    { cat: "Agency & Studio", name: "Grand Tonic", img: "pf-collage.webp", desc: "A new drinks brand turned into a loud, tactile site people want to scroll twice.", role: ["Website Design", "Motion"], launch: "September 2025", rec: ["Site of the Day"], sw: ["#d42fd0", "#e2793e", "#9ec4e8"] },
    { cat: "Homeware", name: "Mellow Goods", img: "pf-vases.webp", desc: "A shop where every product photo is a small stage, lit like a magazine shoot.", role: ["Art Director", "E-commerce"], launch: "June 2025", rec: ["E-commerce Honors"], sw: ["#7ec3ea", "#f2c83a", "#e4553f"] },
    { cat: "Fashion", name: "Atelier Sahra", img: "hero-dune.webp", desc: "An autumn edition told in wind and sand, with a full-screen editorial slider.", role: ["Art Director", "Campaign Site"], launch: "April 2025", rec: ["Site of the Day", "FWA Mention"], sw: ["#b8461e", "#e7d3b5", "#1f3e46"] },
    { cat: "Performing Arts", name: "Red Hall", img: "word-dancer.webp", desc: "A season site for a dance company, cut to the rhythm of each performance.", role: ["Website Design", "Motion"], launch: "February 2025", rec: ["Honorable Mention"], sw: ["#b4161b", "#c9c2b8", "#3a3632"] },
    { cat: "Mobility", name: "Volta Motors", img: "word-moto.webp", desc: "A launch film and pre-order flow for a quiet electric motorbike.", role: ["Art Director", "Launch Site"], launch: "December 2024", rec: ["Site of the Day", "Mobile Excellence"], sw: ["#f2b8b8", "#cdbb9a", "#222"] },
    { cat: "Beauty", name: "Verdant", img: "word-botanic.webp", desc: "A fragrance line in deep greens, with scent notes that grow as you scroll.", role: ["Website Design"], launch: "October 2024", rec: ["UI Gallery"], sw: ["#1f8a3a", "#f07b1d", "#0f3d1f"] },
    { cat: "Fabric", name: "Satin Room", img: "pf-satin.webp", desc: "A textile archive where every fold can be zoomed, turned and compared.", role: ["Art Director", "WebGL"], launch: "August 2024", rec: ["Site of the Day", "Developer Award"], sw: ["#e5708a", "#14163a", "#f3d9df"] },
    { cat: "Streetwear", name: "Neon Ride", img: "word-neon.webp", desc: "A night-time lookbook lit only by the colours of the city.", role: ["Website Design", "Lookbook"], launch: "May 2024", rec: ["Honorable Mention"], sw: ["#e42b9b", "#19d3e6", "#0b0b16"] },
    { cat: "Outerwear", name: "Frostline", img: "word-ice.webp", desc: "A winter campaign shot on a frozen lake, built for the first cold week.", role: ["Art Director", "Campaign Site"], launch: "January 2024", rec: ["Site of the Day"], sw: ["#2f5fb8", "#c8d2e0", "#0b1a3a"] },
  ];
  const N = projects.length;

  const $ = (id) => document.getElementById(id);
  const scroller = $("scroller");
  const stream = $("stream");
  const list = $("list");
  const digits = $("digits");
  const meta = $("meta");
  const swatches = [...$("swatches").children];
  const bar = $("bar");
  $("of").textContent = "/" + N;

  const STEP_VH = 55;
  scroller.style.height = `${(N - 1) * STEP_VH + 100}vh`;

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // planes
  const planes = projects.map((p, i) => {
    const d = document.createElement("div");
    d.className = "plane";
    d.innerHTML = `<img src="${P + p.img}" alt="${esc(p.name)}" loading="${i < 4 ? "eager" : "lazy"}" />`;
    d.addEventListener("click", () => jump(i));
    stream.appendChild(d);
    return d;
  });

  // right list
  list.innerHTML = projects
    .map((p) => `<div class="item"><small>${esc(p.cat)}</small><h3>${esc(p.name)}</h3><i></i><p>${esc(p.desc)}</p></div>`)
    .join("");
  const items = [...list.children];
  items.forEach((el, i) => el.addEventListener("click", () => jump(i)));

  // rolling counter: two columns of 0-9
  digits.innerHTML = [0, 1]
    .map(() => `<div class="digit">${[...Array(10).keys()].map((n) => `<span>${n}</span>`).join("")}</div>`)
    .join("");
  const cols = [...digits.children];

  function jump(i) {
    const total = scroller.offsetHeight - innerHeight;
    scrollTo({ top: scroller.offsetTop + (i / (N - 1)) * total, behavior: "smooth" });
  }

  let target = 0;
  let pos = 0;
  let vel = 0;
  let active = -1;

  function readScroll() {
    const total = scroller.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -scroller.getBoundingClientRect().top / total));
    target = p * (N - 1);
    bar.style.width = `${p * 38}%`;
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    const p = projects[i];
    items.forEach((el, k) => el.classList.toggle("on", k === i));
    const n = String(i + 1).padStart(2, "0");
    cols.forEach((c, k) => (c.style.transform = `translateY(${-Number(n[k]) * 0.85}em)`));
    swatches.forEach((s, k) => (s.style.background = p.sw[k]));
    meta.classList.add("swap");
    clearTimeout(setActive.t);
    setActive.t = setTimeout(() => {
      $("mRole").innerHTML = p.role.map(esc).join("<br>");
      $("mLaunch").textContent = p.launch;
      $("mRec").innerHTML = p.rec.map(esc).join("<br>");
      meta.classList.remove("swap");
    }, 220);
  }

  function frame() {
    const prev = pos;
    pos += (target - pos) * SM.k(0.09);
    if (Math.abs(target - pos) < 0.0005) pos = target;
    vel += ((pos - prev) - vel) * 0.2;
    const bend = Math.max(-1, Math.min(1, vel * 18)); // faster scroll, more bend

    const W = innerWidth;
    const H = innerHeight;
    const mobile = W <= 1200;
    planes.forEach((el, i) => {
      const d = i - pos;
      const ad = Math.abs(d);
      if (ad > 3.4) {
        el.style.visibility = "hidden";
        return;
      }
      el.style.visibility = "visible";
      // planes travel on a diagonal: up and to the right as they leave
      const x = d * W * (mobile ? 0.1 : 0.2) + d * d * (mobile ? 0 : 18);
      const y = -d * H * (mobile ? 0.42 : 0.4);
      const z = -ad * 260;
      const ry = (-d * 24 + bend * 14) * SM.a;
      const rx = (d * 12 - bend * 8) * SM.a;
      const rz = -d * 7 * SM.a;
      const sk = bend * 10 * SM.a;
      const s = 1 - Math.min(ad, 3) * 0.06;
      el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry}deg) rotateX(${rx}deg) rotateZ(${rz}deg) skewY(${sk}deg) scale(${s})`;
      el.style.opacity = String(Math.max(0, Math.min(1, 3.2 - ad)));
      el.style.zIndex = String(100 - Math.round(ad * 10));
    });

    // right list keeps the active item centred
    const ih = items[0].offsetHeight;
    const beside = mobile && H <= 500; // short screens: name sits beside the image
    const mid = mobile && !beside ? H * 0.48 + planes[0].offsetHeight / 2 + 44 : H / 2;
    list.style.transform = `${mobile && !beside ? "translateX(50%) " : ""}translateY(${mid - ih / 2 - pos * ih}px)`;

    // small screens: the name steps aside while two images pass each other
    list.style.opacity = mobile ? String(Math.max(0, Math.min(1, 2 - Math.abs(pos - Math.round(pos)) * 5))) : "";

    setActive(Math.round(pos));
    requestAnimationFrame(frame);
  }

  // live clock
  const clock = $("clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
  const tick = () => (clock.textContent = `JKT, ${fmt.format(new Date())}`);
  tick();
  setInterval(tick, 15000);

  // audio toggle is visual only
  const audio = $("audio");
  audio.addEventListener("click", () => {
    const on = audio.getAttribute("aria-pressed") !== "true";
    audio.setAttribute("aria-pressed", String(on));
    audio.textContent = on ? "On ~" : "Off —";
  });

  addEventListener("scroll", readScroll, { passive: true });
  addEventListener("resize", readScroll);
  readScroll();
  requestAnimationFrame(frame);
})();

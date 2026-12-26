(() => {
  const icons = {
    city: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 21V5h8v16M11 9h10v12M6 9h2M6 13h2M6 17h2M14 13h4M14 17h4M2 21h20"/></svg>',
    tree: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22v-7M7 15h10l-5-12z"/><path d="M8 11h8"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 21c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/></svg>',
    school: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m2 9 10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6"/></svg>',
  };
  const sections = [
    { img: "mp-urban", label: "Made to last", pill: "Urban", icon: "city", accent: "#ef6a3c", title: ["Signage, furniture and", "equipment for welcoming", "city squares"], cta: "See urban products", card: "Urban catalogue" },
    { img: "mp-park", label: "Play outside", pill: "Parks & play", icon: "tree", accent: "#3f9a5b", title: ["Benches, play frames and", "shade for parks that", "families come back to"], cta: "See park products", card: "Parks catalogue" },
    { img: "mp-water", label: "By the water", pill: "Waterfront", icon: "wave", accent: "#2f7fc1", title: ["Wayfinding and seating", "built for salt, wind and", "long evening walks"], cta: "See waterfront products", card: "Coastal catalogue" },
    { img: "mp-school", label: "Room to learn", pill: "Schools", icon: "school", accent: "#e2a91f", title: ["Outdoor classrooms and", "seating that turn a yard", "into a place to learn"], cta: "See school products", card: "Schools catalogue" },
  ];
  const N = sections.length;
  const $ = (id) => document.getElementById(id);
  const scroller = $("scroller");
  const stage = $("stage");

  scroller.style.height = `${N * 100}vh`;

  // backgrounds, stacked; each new one wipes up from the bottom
  $("bg").innerHTML = sections.map((s, i) => `<figure><img src="../assets/img/${s.img}.webp" alt="" ${i ? 'loading="lazy"' : ""} /></figure>`).join("");
  const figs = [...$("bg").children];
  const imgs = figs.map((f) => f.querySelector("img"));

  // ticks on the middle line mark where each section starts
  const line = document.querySelector(".line");
  for (let i = 1; i < N; i++) {
    const t = document.createElement("span");
    t.className = "tick";
    t.style.left = `${(i / N) * 100}%`;
    line.appendChild(t);
  }

  // rolling number + label
  $("num").innerHTML = sections.map((_, i) => `<span>${String(i + 1).padStart(2, "0")}</span>`).join("");
  $("lbl").innerHTML = sections.map((s) => `<span>${s.label}</span>`).join("");

  const title = $("title");
  let active = -1;
  let swapTimer;
  const accent = () => stage.style.setProperty("--accent", SM.on ? SM.ac : sections[active].accent);
  addEventListener("sm:change", accent);
  function setActive(i, first) {
    if (i === active) return;
    active = i;
    const s = sections[i];
    accent();
    $("num").style.transform = `translateY(${-i * 20}px)`;
    $("lbl").style.transform = `translateY(${-i * 22}px)`;
    $("pill").innerHTML = `${icons[s.icon]}<span></span>`;
    $("pill").querySelector("span").textContent = s.pill;
    $("ctaIcon").innerHTML = icons[s.icon];
    $("ctaIcon").firstChild.setAttribute("width", "26");
    $("ctaText").textContent = s.cta;
    $("cardTitle").innerHTML = s.card.replace(" ", " <br>");
    $("cover").innerHTML = icons[s.icon];
    // headline: lines drop out, then the new lines rise in
    title.classList.remove("in");
    clearTimeout(swapTimer);
    swapTimer = setTimeout(() => {
      title.innerHTML = s.title.map(() => `<span class="ln"><span></span></span>`).join("");
      [...title.querySelectorAll(".ln span")].forEach((el, k) => {
        el.textContent = s.title[k];
        el.style.transitionDelay = `${k * 70}ms`;
      });
      requestAnimationFrame(() => requestAnimationFrame(() => title.classList.add("in")));
    }, first ? 0 : 380);
  }

  const smooth = (x) => {
    const t = Math.max(0, Math.min(1, x));
    return t * t * (3 - 2 * t);
  };

  let target = 0;
  let pos = 0;
  function readScroll() {
    const total = scroller.offsetHeight - innerHeight;
    target = Math.min(1, Math.max(0, -scroller.getBoundingClientRect().top / total));
  }

  function frame() {
    pos += (target - pos) * SM.k(0.12);
    if (Math.abs(target - pos) < 0.00005) pos = target;
    $("fill").style.width = `${pos * 100}%`;
    $("explore").style.opacity = pos > 0.02 ? "0" : "1";

    const f = pos * N; // 0..N, one unit per section
    let current = 0;
    figs.forEach((fig, i) => {
      if (i === 0) {
        imgs[0].style.transform = `scale(${1 + Math.min(f, 1) * 0.08 * SM.a})`;
        return;
      }
      // hold each section, then wipe in the middle of the step
      const t = smooth((f - i + 0.6) / 0.6);
      fig.style.clipPath = `inset(${(1 - t) * 100}% 0 0 0)`;
      imgs[i].style.transform = `scale(${1 + (0.18 - t * 0.18 + Math.max(0, f - i) * 0.08) * SM.a})`;
      if (t > 0.5) current = i;
    });
    setActive(current);
    requestAnimationFrame(frame);
  }

  addEventListener("scroll", readScroll, { passive: true });
  addEventListener("resize", readScroll);
  readScroll();
  setActive(0, true);
  requestAnimationFrame(frame);
})();

(() => {
  // [image, aspect ratio (w/h), title, line]
  const works = [
    ["hero-dune", 16 / 9, "The Wind Atlas", "A sweeping score of strings and throat song for a desert road film that crosses four borders in one summer."],
    ["word-ice", 3 / 4, "Frost Line", "Glass harmonica and low brass for a thriller set on a frozen lake, where every crack in the ice has its own note."],
    ["word-dancer", 3 / 4, "Red Hall", "A score built from a dancer's breathing, cut to the rhythm of a company's final season."],
    ["word-neon", 3 / 4, "Night Rider", "Analogue synths and rain recordings for a neo-noir series about a courier who never stops moving."],
    ["story-1958", 3 / 4, "Sinar Pagi", "Kroncong guitar and a small string section for a family saga that begins in a village roastery in 1958."],
    ["pf-founders", 4 / 3, "Two Brothers", "A warm, folk-led score for a documentary about two founders and the shed where it started."],
    ["pf-chrome", 4 / 3, "Oblique", "Metallic percussion and tape loops for an animated title sequence about a letter that refuses to stay still."],
    ["il-lighthouse", 1, "The Keeper", "A lullaby theme for a harbour keeper, carried by solo cello across three storms."],
    ["story-truck", 4 / 3, "Hill Road", "A road-movie score of slide guitar and gamelan, written to the sound of an old truck engine."],
    ["word-moto", 3 / 4, "Volta", "A minimal electronic score for a launch film where the hero makes no sound at all."],
    ["pf-satin", 4 / 3, "Satin Room", "Lush, slow strings for a period drama told almost entirely in one dressing room."],
    ["il-pop", 1, "Loud Andi", "A brass-band comedy score for the story of a radio host with very bright hair."],
    ["word-botanic", 3 / 4, "Verdant", "Woodwinds and field recordings for a nature series filmed inside a single greenhouse."],
    ["story-cafe", 4 / 3, "Kedai", "A jazz trio score recorded live in a coffee shop for a slice-of-life series."],
    ["il-family", 1, "Five of Us", "A playful chamber score for an animated family film about growing up in Malang."],
  ];
  const extra = [
    ["pf-stairs", "White Stairs", "Piano and distant bells for a quiet architecture film shot in a single sunlit house."],
    ["pf-vases", "Still Life", "Pizzicato strings and marimba for a playful short about objects that rearrange themselves."],
    ["pf-collage", "Paper Cuts", "A percussive score made from tearing paper, for an animated anthology of torn stories."],
    ["word-coffee", "Morning Cup", "A slow, warm theme for a coffee documentary filmed over one long sunrise."],
    ["story-sorting", "Sorting House", "Archival hums and a string quartet for a history of the women who sorted the harvest."],
    ["story-poster", "The Poster Years", "Bright big-band cues for a comedy about a 1970s advertising studio."],
    ["il-profile", "Bima", "An intimate guitar score for a portrait of a market singer and his Friday songs."],
    ["il-pencil", "The Notebook", "Solo piano for a teacher who kept every pupil's name for forty years."],
    ["il-stitch", "The Tailor", "A ticking, needle-like score for a tailor who sewed a star into every collar."],
    ["il-woman", "First Eleven", "Drums and brass for the story of an island's first girls' football team."],
    ["il-collage", "Back of the Page", "A light ukulele theme for a boy who drew on every exam paper."],
    ["il-flat", "Far From the Sea", "Synth strings and waves for a fisherman's son leaving home for university."],
    ["il-painter", "Wall to Wall", "Hand claps and xylophone for a nine-year-old muralist's first summer."],
    ["il-flame", "Carry Out", "A tense, rising score for a volunteer firefighter and the cats he rescued."],
    ["il-kebaya", "Hot Wax", "Gamelan and cello for a batik maker who taught three generations to draw."],
  ];
  const arOf = (n) => (n.startsWith("il-") ? 1 : n.startsWith("word-") || n === "story-poster" ? 3 / 4 : n === "hero-dune" ? 16 / 9 : 4 / 3);
  const pool = works
    .map((w) => ({ img: w[0], ar: w[1], title: w[2], text: w[3] }))
    .concat(extra.map(([img, title, text]) => ({ img, ar: arOf(img), title, text })));

  const S = 2000; // half the room size
  const P = 800; // CSS perspective
  const scene = document.getElementById("scene");
  const room = document.getElementById("room");
  const feature = document.getElementById("feature");

  // deterministic random so the room looks the same on every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  const faces = [
    { tf: "rotateY(0deg)", ax: "y", a: 0, n: 16 },
    { tf: "rotateY(-90deg)", ax: "y", a: -Math.PI / 2, n: 16 },
    { tf: "rotateY(180deg)", ax: "y", a: Math.PI, n: 16 },
    { tf: "rotateY(90deg)", ax: "y", a: Math.PI / 2, n: 16 },
    { tf: "rotateX(90deg)", ax: "x", a: Math.PI / 2, n: 10 },
    { tf: "rotateX(-90deg)", ax: "x", a: -Math.PI / 2, n: 10 },
  ];

  const rotY = (p, t) => ({ x: p.x * Math.cos(t) + p.z * Math.sin(t), y: p.y, z: -p.x * Math.sin(t) + p.z * Math.cos(t) });
  const rotX = (p, t) => ({ x: p.x, y: p.y * Math.cos(t) - p.z * Math.sin(t), z: p.y * Math.sin(t) + p.z * Math.cos(t) });

  const panels = [];
  let k = 0;
  faces.forEach((f) => {
    const placed = [];
    let tries = 0;
    while (placed.length < f.n && tries < 1500) {
      tries++;
      const w = 240 + rnd() * 420;
      const it = pool[k % pool.length];
      const h = w / it.ar;
      const u = (rnd() * 2 - 1) * (S - w / 2 - 40);
      const v = (rnd() * 2 - 1) * (S - h / 2 - 40);
      // keep the area in front of the title clear on the front wall
      if (f.a === 0 && f.ax === "y" && Math.abs(u) < 560 + w / 2 && Math.abs(v) < 420 + h / 2) continue;
      if (placed.some((q) => Math.abs(q.u - u) < (q.w + w) / 2 * 0.8 && Math.abs(q.v - v) < (q.h + h) / 2 * 0.8)) continue;
      const inset = rnd() * 700;
      placed.push({ u, v, w, h });
      const el = document.createElement("div");
      el.className = "panel";
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.backgroundImage = `url(../assets/img/${it.img}.webp)`;
      el.style.transform = `${f.tf} translateZ(${-S + inset}px) translate(${u - w / 2}px, ${v - h / 2}px)`;
      room.appendChild(el);
      const local = { x: u, y: v, z: -S + inset };
      const world = f.ax === "y" ? rotY(local, f.a) : rotX(local, f.a);
      panels.push({ el, world, item: it, lit: false });
      el.addEventListener("click", () => {
        if (!moved) openSheet(it);
      });
      k++;
    }
  });

  /* ---------- camera ---------- */
  let yaw = 0;
  let pitch = 0;
  let baseYaw = 0;
  let basePitch = 0;
  let lookX = 0;
  let lookY = 0;
  let dragging = false;
  let moved = false;
  let last = null;
  let idle = 0;

  scene.addEventListener("pointermove", (e) => {
    if (dragging) {
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      baseYaw -= dx * 0.004;
      basePitch = Math.max(-1.1, Math.min(1.1, basePitch + dy * 0.004));
      last = { x: e.clientX, y: e.clientY };
    } else if (e.pointerType === "mouse") {
      lookX = (e.clientX / innerWidth - 0.5) * 2;
      lookY = (e.clientY / innerHeight - 0.5) * 2;
    }
    idle = 0;
  });
  scene.addEventListener("pointerdown", (e) => {
    dragging = true;
    moved = false;
    last = { x: e.clientX, y: e.clientY };
    scene.classList.add("dragging");
  });
  const up = () => {
    dragging = false;
    scene.classList.remove("dragging");
    setTimeout(() => (moved = false), 0);
  };
  scene.addEventListener("pointerup", up);
  scene.addEventListener("pointercancel", up);
  scene.addEventListener("pointerleave", () => {
    lookX = lookY = 0;
  });
  scene.addEventListener("wheel", (e) => {
    e.preventDefault();
    baseYaw += (e.deltaX || e.deltaY) * 0.0015;
    idle = 0;
  }, { passive: false });
  addEventListener("keydown", (e) => {
    const m = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
    if (!m) return;
    baseYaw += m[0];
    basePitch = Math.max(-1.1, Math.min(1.1, basePitch + m[1]));
    idle = 0;
  });

  /* ---------- featured work follows your gaze ---------- */
  let featured = null;
  let swapTimer;
  function setFeatured(it) {
    if (it === featured) return;
    featured = it;
    feature.classList.add("swap");
    clearTimeout(swapTimer);
    swapTimer = setTimeout(() => {
      document.getElementById("fTitle").textContent = it.title;
      document.getElementById("fText").textContent = it.text;
      feature.classList.remove("swap");
    }, 300);
  }

  const smooth = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  function frame() {
    idle++;
    if (idle > 240 && !dragging) baseYaw += 0.0007 * SM.speed; // slow drift when untouched
    const ty = baseYaw + lookX * 0.32 * SM.a;
    const tp = basePitch - lookY * 0.18 * SM.a;
    yaw += (ty - yaw) * SM.k(0.06);
    pitch += (tp - pitch) * SM.k(0.06);
    room.style.transform = `translateZ(${P}px) rotateX(${pitch}rad) rotateY(${yaw}rad)`;

    let best = null;
    let bestDot = 0.9;
    panels.forEach((p) => {
      const v = rotX(rotY(p.world, yaw), pitch);
      const len = Math.hypot(v.x, v.y, v.z);
      const dot = -v.z / len; // 1 = dead ahead
      const light = smooth(0.9, 0.985, dot);
      p.el.style.setProperty("--shade", (0.88 - light * 0.5).toFixed(3));
      if (dot > bestDot) {
        bestDot = dot;
        best = p;
      }
    });
    panels.forEach((p) => {
      const on = p === best;
      if (on !== p.lit) {
        p.lit = on;
        p.el.classList.toggle("lit", on);
      }
    });
    if (best) setFeatured(best.item);
    requestAnimationFrame(frame);
  }

  /* ---------- detail sheet ---------- */
  const sheet = document.getElementById("sheet");
  function openSheet(it) {
    document.getElementById("sImg").src = `../assets/img/${it.img}.webp`;
    document.getElementById("sImg").alt = it.title;
    document.getElementById("sTitle").textContent = it.title;
    document.getElementById("sText").textContent = it.text;
    sheet.classList.add("on");
  }
  document.getElementById("sClose").addEventListener("click", () => sheet.classList.remove("on"));
  addEventListener("keydown", (e) => e.key === "Escape" && sheet.classList.remove("on"));
  const more = document.getElementById("more");
  more.addEventListener("click", () => featured && openSheet(featured));
  more.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && featured && openSheet(featured));

  /* ---------- ambient pad: a soft chord that plays only after a click ---------- */
  const audioBtn = document.getElementById("audio");
  let ctx = null;
  let master = null;
  audioBtn.addEventListener("click", async () => {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = 0;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 900;
        filter.connect(master);
        master.connect(ctx.destination);
        [110, 164.8, 220, 277.2, 329.6].forEach((f, i) => {
          const o = ctx.createOscillator();
          o.type = i % 2 ? "triangle" : "sine";
          o.frequency.value = f;
          o.detune.value = (i - 2) * 4;
          const g = ctx.createGain();
          g.gain.value = 0.06;
          const lfo = ctx.createOscillator();
          lfo.frequency.value = 0.05 + i * 0.03;
          const lg = ctx.createGain();
          lg.gain.value = 0.04;
          lfo.connect(lg).connect(g.gain);
          o.connect(g).connect(filter);
          o.start();
          lfo.start();
        });
      }
      const on = audioBtn.getAttribute("aria-pressed") !== "true";
      if (on) await ctx.resume();
      master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.8);
      audioBtn.setAttribute("aria-pressed", String(on));
      audioBtn.setAttribute("aria-label", on ? "Mute ambient sound" : "Play ambient sound");
      document.getElementById("waves").setAttribute("opacity", on ? "1" : ".35");
    } catch (err) {
      audioBtn.disabled = true;
    }
  });

  setFeatured(pool[0]);
  requestAnimationFrame(frame);
})();

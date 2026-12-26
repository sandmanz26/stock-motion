(() => {
  const people = [
    { name: "Hendra Wiratama", town: "Ambon", by: "Laras P.", year: 1987, img: "il-lighthouse", text: "A ferry mechanic who kept the harbour light running through three storms and never once missed a night shift." },
    { name: "Bima Saputra", town: "Medan", by: "Raka S.", year: 1992, img: "il-profile", text: "He sang in the market every Friday, and people still hum his songs without knowing whose they were." },
    { name: "Yusuf Halim", town: "Bogor", by: "Dewi A.", year: 1979, img: "il-pencil", text: "A schoolteacher who wrote every pupil's name in a notebook he kept for forty years." },
    { name: "Keluarga Rahman", town: "Malang", by: "Sari K.", year: 2001, img: "il-family", text: "Five siblings and a garden of red flowers that their mother planted the year they moved in." },
    { name: "Darmawan Putra", town: "Solo", by: "Ayu N.", year: 1968, img: "il-stitch", text: "A tailor who stitched a small star inside every collar so his customers would come back." },
    { name: "Sinta Maharani", town: "Denpasar", by: "Gita L.", year: 1995, img: "il-woman", text: "She ran the island's first girls' football team from a borrowed field behind the temple." },
    { name: "Arief Nugroho", town: "Bandung", by: "Tomi R.", year: 2004, img: "il-collage", text: "A boy who loved guitars and basketball, and drew both on the back of every exam paper." },
    { name: "Rizal Pratama", town: "Makassar", by: "Indah M.", year: 1999, img: "il-flat", text: "A fisherman's son who became the first in his street to finish university." },
    { name: "Gilang Ramadhan", town: "Yogyakarta", by: "Nadia F.", year: 2010, img: "il-painter", text: "He painted murals on every wall his neighbours would lend him, starting at age nine." },
    { name: "Fajar Kusuma", town: "Semarang", by: "Lina H.", year: 1983, img: "il-flame", text: "A volunteer firefighter remembered for carrying a cat out of every house he entered." },
    { name: "Andi Merah", town: "Palu", by: "Bayu W.", year: 1976, img: "il-pop", text: "A radio host whose bright red hair and loud ties made him the town's best-known voice." },
    { name: "Ibu Siti Aminah", town: "Pekalongan", by: "Rani D.", year: 1961, img: "il-kebaya", text: "A batik maker who taught three generations of her village to draw with hot wax." },
  ];
  const N = people.length;
  const IMG = (p) => `../assets/img/${p.img}.webp`;
  const $ = (id) => document.getElementById(id);

  /* ---------- views ---------- */
  const views = { grid: $("grid"), list: $("list"), gallery: $("gallery") };
  const viewBtns = [...document.querySelectorAll("[data-view]")];
  let current = "grid";
  function setView(v) {
    current = v;
    Object.entries(views).forEach(([k, el]) => el.classList.toggle("on", k === v));
    viewBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    $("hint").textContent = { grid: "Drag, scroll or swipe to explore", list: "Hover a row to preview", gallery: "Swipe or use the arrow keys" }[v] + " · Stock Motion 05";
    if (v === "gallery") updateGallery();
  }
  viewBtns.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));

  /* ---------- detail ---------- */
  const detail = $("detail");
  function open(i) {
    const p = people[i];
    $("dImg").src = IMG(p);
    $("dImg").alt = `Illustrated portrait of ${p.name}`;
    $("dNum").textContent = `${String(i + 1).padStart(3, "0")}.`;
    $("dName").textContent = p.name;
    $("dText").textContent = p.text;
    $("dMeta").textContent = `${p.town} · Illustrated by ${p.by} · ${p.year}`;
    detail.classList.add("on");
    $("close").focus();
  }
  $("close").addEventListener("click", () => detail.classList.remove("on"));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") detail.classList.remove("on");
  });

  /* ---------- search highlights matches in every view ---------- */
  let query = "";
  const matches = (p) => !query || (p.name + " " + p.town).toLowerCase().includes(query);
  $("searchBtn").addEventListener("click", () => {
    $("search").classList.toggle("open");
    $("q").focus();
  });
  $("q").addEventListener("input", (e) => {
    query = e.target.value.trim().toLowerCase();
    renderList();
    tiles.forEach((t) => t.el.classList.toggle("dim", !matches(people[t.id])));
  });

  /* ---------- GRID: infinite canvas ---------- */
  const grid = views.grid;
  let cellW = 350;
  let cellH = 380;
  let tileW = 178;
  let pool = [];
  let tiles = [];
  let cols = 0;
  let rows = 0;
  let camX = 0;
  let camY = 0;
  let vx = 0;
  let vy = 0;

  const mod = (a, n) => ((a % n) + n) % n;
  // neighbours never share a portrait: step 1 across, 5 down
  const idAt = (c, r) => mod(c + r * 5, N);

  function buildPool() {
    const small = innerWidth < 760;
    cellW = small ? 220 : 350;
    cellH = small ? 250 : 380;
    tileW = small ? 130 : 178;
    cols = Math.ceil(innerWidth / cellW) + 2;
    rows = Math.ceil(innerHeight / cellH) + 3;
    grid.innerHTML = "";
    pool = [];
    for (let k = 0; k < cols * rows; k++) {
      const el = document.createElement("div");
      el.className = "tile";
      el.innerHTML = `<div class="cap"><span></span><span></span></div><div class="pic"><img alt="" draggable="false" /></div>`;
      grid.appendChild(el);
      pool.push({ el, num: el.querySelector(".cap span"), name: el.querySelector(".cap span:last-child"), img: el.querySelector("img"), id: -1, key: "" });
    }
    tiles = pool;
  }

  function layout() {
    const startC = Math.floor(-camX / cellW) - 1;
    const startR = Math.floor(-camY / cellH) - 1;
    const squash = Math.min(0.08, Math.hypot(vx, vy) * 0.002); // tiles shrink a little while flying
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const c = startC + i;
        const r = startR + j;
        const slot = pool[mod(c, cols) + mod(r, rows) * cols];
        const key = c + ":" + r;
        if (slot.key !== key) {
          slot.key = key;
          const id = idAt(c, r);
          if (slot.id !== id) {
            const p = people[id];
            slot.id = id;
            slot.img.src = IMG(p);
            slot.img.alt = `Illustrated portrait of ${p.name}`;
            slot.num.textContent = `${String(id + 1).padStart(2, "0")}.`;
            slot.name.textContent = p.name;
            slot.el.classList.toggle("dim", !matches(p));
          }
        }
        // odd columns sit lower, like a staggered contact sheet
        const x = c * cellW + camX + (cellW - tileW) / 2;
        const y = r * cellH + camY + (mod(c, 2) ? cellH * 0.24 : 0) + 40;
        slot.el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${1 - squash})`;
      }
    }
  }

  let dragging = false;
  let moved = 0;
  let last = null;
  grid.addEventListener("pointerdown", (e) => {
    dragging = true;
    moved = 0;
    last = { x: e.clientX, y: e.clientY, t: performance.now() };
    vx = vy = 0;
    grid.setPointerCapture(e.pointerId);
    grid.classList.add("dragging");
  });
  grid.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    const dt = Math.max(1, performance.now() - last.t);
    camX += dx;
    camY += dy;
    vx = (dx / dt) * 16;
    vy = (dy / dt) * 16;
    moved += Math.abs(dx) + Math.abs(dy);
    last = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  const end = (e) => {
    if (!dragging) return;
    dragging = false;
    grid.classList.remove("dragging");
    if (moved < 6) {
      // a click, not a drag: open the tile under the pointer
      grid.releasePointerCapture?.(e.pointerId);
      const hit = document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.classList?.contains("tile"));
      const slot = hit && pool.find((s) => s.el === hit);
      if (slot) open(slot.id);
    }
  };
  grid.addEventListener("pointerup", end);
  grid.addEventListener("pointercancel", end);
  grid.addEventListener("wheel", (e) => {
    e.preventDefault();
    vx -= e.deltaX * 0.12 + (e.shiftKey ? e.deltaY * 0.12 : 0);
    vy -= e.shiftKey ? 0 : e.deltaY * 0.12;
  }, { passive: false });
  addEventListener("keydown", (e) => {
    if (current !== "grid" || detail.classList.contains("on")) return;
    const k = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key];
    if (k) { vx += k[0]; vy += k[1]; }
  });

  function loop() {
    if (!dragging) {
      const glide = 1 - 0.07 / Math.max(0.3, SM.a); // how long the wall keeps moving after a throw
      camX += vx * SM.speed;
      camY += vy * SM.speed;
      vx *= glide;
      vy *= glide;
      if (Math.abs(vx) < 0.01) vx = 0;
      if (Math.abs(vy) < 0.01) vy = 0;
    }
    if (current === "grid") layout();
    requestAnimationFrame(loop);
  }

  /* ---------- LIST ---------- */
  const tbody = document.querySelector("#list tbody");
  const peek = $("peek");
  function renderList() {
    tbody.innerHTML = "";
    people.forEach((p, i) => {
      if (!matches(p)) return;
      const tr = document.createElement("tr");
      [String(i + 1).padStart(3, "0") + ".", p.name, p.town, p.by, p.year].forEach((v, k) => {
        const td = document.createElement("td");
        td.textContent = v;
        if (k === 4) td.className = "r";
        tr.appendChild(td);
      });
      tr.addEventListener("mouseenter", () => {
        peek.querySelector("img").src = IMG(p);
        peek.classList.add("on");
      });
      tr.addEventListener("mouseleave", () => peek.classList.remove("on"));
      tr.addEventListener("click", () => open(i));
      tbody.appendChild(tr);
    });
  }
  views.list.addEventListener("mousemove", (e) => {
    peek.style.left = e.clientX + "px";
    peek.style.top = e.clientY + "px";
  });

  /* ---------- GALLERY ---------- */
  const strip = $("strip");
  strip.innerHTML = people
    .map((p, i) => `<figure class="slide" data-i="${i}"><img src="${IMG(p)}" alt="Illustrated portrait of ${p.name}" loading="lazy" /><p><span>${String(i + 1).padStart(3, "0")}.</span><span>${p.name}</span></p></figure>`)
    .join("");
  const slides = [...strip.children];
  let gi = 0;
  function updateGallery() {
    const mid = strip.scrollLeft + strip.clientWidth / 2;
    let best = 0;
    let bd = Infinity;
    slides.forEach((s, i) => {
      const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
      if (d < bd) { bd = d; best = i; }
    });
    gi = best;
    slides.forEach((s, i) => s.classList.toggle("on", i === gi));
    $("gcount").textContent = `${String(gi + 1).padStart(2, "0")} / ${N}`;
  }
  const goG = (i) => slides[Math.max(0, Math.min(N - 1, i))].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  strip.addEventListener("scroll", () => requestAnimationFrame(updateGallery), { passive: true });
  $("prev").addEventListener("click", () => goG(gi - 1));
  $("next").addEventListener("click", () => goG(gi + 1));
  slides.forEach((s, i) => s.addEventListener("click", () => (i === gi ? open(i) : goG(i))));
  addEventListener("keydown", (e) => {
    if (current !== "gallery" || detail.classList.contains("on")) return;
    if (e.key === "ArrowRight") goG(gi + 1);
    if (e.key === "ArrowLeft") goG(gi - 1);
  });

  /* ---------- misc ---------- */
  $("aboutBtn").addEventListener("click", () => {
    $("dImg").src = IMG(people[11]);
    $("dNum").textContent = "About";
    $("dName").textContent = "Kisah Bergambar";
    $("dText").textContent = "An archive of ordinary lives, each one drawn by a different illustrator. Drag the canvas to wander, switch to the list to search, or flip through them one at a time in the gallery. The people and stories here are fictional.";
    $("dMeta").textContent = "Stock Motion · 05";
    detail.classList.add("on");
  });
  $("filterBtn").addEventListener("click", () => {
    $("search").classList.add("open");
    $("q").focus();
  });
  const langs = [...document.querySelectorAll(".lang button")];
  langs.forEach((b) => b.addEventListener("click", () => langs.forEach((x) => x.setAttribute("aria-pressed", String(x === b)))));

  addEventListener("resize", () => {
    buildPool();
    updateGallery();
  });
  buildPool();
  renderList();
  updateGallery();
  requestAnimationFrame(loop);
})();

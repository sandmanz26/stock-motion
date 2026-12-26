(() => {
  const items = [
    { word: "Frostline", acc: 4, img: "../assets/img/word-ice.webp", client: "Outerwear campaign", shift: -8 },
    { word: "Ember Cup", acc: 2, img: "../assets/img/word-coffee.webp", client: "Coffee packaging film", shift: 6 },
    { word: "Red Hall", acc: 4, img: "../assets/img/word-dancer.webp", client: "Dance company season", shift: -2 },
    { word: "Verdant", acc: 3, img: "../assets/img/word-botanic.webp", client: "Botanical fragrance", shift: 10 },
    { word: "Neon Ride", acc: 1, img: "../assets/img/word-neon.webp", client: "Streetwear lookbook", shift: -11 },
    { word: "Volta", acc: 2, img: "../assets/img/word-moto.webp", client: "Electric motorbike launch", shift: 4 },
  ];

  const scroller = document.getElementById("scroller");
  const stage = document.getElementById("stage");
  const card = document.getElementById("card");
  const clipped = [...document.querySelectorAll("#clip [data-layer]")];
  const lists = [...document.querySelectorAll("[data-layer]")];
  const grid = document.getElementById("grid");
  const btnList = document.getElementById("btnList");
  const btnGrid = document.getElementById("btnGrid");

  // Every layer holds identical markup, so the words line up exactly
  const rowHTML = items
    .map((it, i) => {
      const letters = [...it.word]
        .map((ch, k) => `<span${k === it.acc ? ' class="acc"' : ""}>${ch === " " ? "&nbsp;" : ch}</span>`)
        .join("");
      return `<li style="transform:translateX(${it.shift}vw)"><span class="word"><span class="num">${String(i + 1).padStart(2, "0")}</span>${letters}</span></li>`;
    })
    .join("");
  lists.forEach((l) => (l.innerHTML = rowHTML));

  card.innerHTML = items.map((it) => `<img src="${it.img}" alt="${it.word}, ${it.client}" />`).join("");
  const imgs = [...card.querySelectorAll("img")];

  grid.innerHTML = items
    .map((it, i) => `<figure><img src="${it.img}" alt="" loading="lazy" /><figcaption>${String(i + 1).padStart(2, "0")} ${it.word}<small>${it.client}</small></figcaption></figure>`)
    .join("");

  // Scroll length: one "step" per word
  const STEP_VH = 70;
  scroller.style.height = `${(items.length - 1) * STEP_VH + 100}vh`;

  let rowH = 0;
  let cardBox = null;
  function measure() {
    rowH = lists[0].querySelector("li").offsetHeight;
    const s = stage.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    cardBox = { top: c.top - s.top, bottom: c.bottom - s.top, left: c.left - s.left, right: s.right - c.right };
  }

  // The top layers are clipped to the card. clip-path sits on the blended
  // element itself (a clipped wrapper would isolate the blend), and since the
  // lists move, the inset is recomputed in list coordinates every frame.
  function clipTo(y) {
    if (!cardBox) return;
    const h = lists[0].offsetHeight;
    const inset = `inset(${cardBox.top - y}px ${cardBox.right}px ${h - (cardBox.bottom - y)}px ${cardBox.left}px)`;
    clipped.forEach((l) => (l.style.clipPath = inset));
  }

  let target = 0;
  let pos = 0;
  let lean = 0;
  let active = -1;

  function readScroll() {
    const total = scroller.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -scroller.getBoundingClientRect().top / total));
    target = p * (items.length - 1);
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    lists.forEach((l) => [...l.children].forEach((li, k) => li.classList.toggle("active", k === i)));
    imgs.forEach((im, k) => im.classList.toggle("active", k === i));
  }

  function frame() {
    pos += (target - pos) * SM.k(0.12);
    lean += (Math.max(-1, Math.min(1, target - pos)) * 14 * SM.a - lean) * 0.2;
    if (Math.abs(target - pos) < 0.0005) pos = target;
    const y = stage.clientHeight / 2 - rowH / 2 - pos * rowH;
    lists.forEach((l) => (l.style.transform = `translateY(${y}px)${Math.abs(lean) > 0.05 ? ` skewX(${lean}deg)` : ""}`));
    clipTo(y);
    setActive(Math.round(pos));
    requestAnimationFrame(frame);
  }

  addEventListener("scroll", readScroll, { passive: true });
  addEventListener("resize", () => {
    measure();
    readScroll();
  });

  function setView(gridOn) {
    grid.classList.toggle("on", gridOn);
    btnGrid.setAttribute("aria-pressed", String(gridOn));
    btnList.setAttribute("aria-pressed", String(!gridOn));
  }
  btnList.addEventListener("click", () => setView(false));
  btnGrid.addEventListener("click", () => setView(true));

  document.fonts.ready.then(() => {
    measure();
    readScroll();
  });
  measure();
  readScroll();
  requestAnimationFrame(frame);
})();

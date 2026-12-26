(() => {
  const items = [
    ["Vases", "pf-vases"], ["Textiles", "wr-textiles"], ["Paper", "wr-paper"], ["Coffee ware", "wr-coffee"], ["Garden", "wr-garden"], ["Our shop", "wr-shop"],
  ];
  const $ = (id) => document.getElementById(id);
  const root = document.body;
  const toggle = $("toggle");
  const menu = $("menu");
  const peek = $("peek");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  $("links").innerHTML = items.map(([t], i) => `<li><a href="#" style="--i:${i}" aria-label="${t}">${t}</a></li>`).join("");
  const links = [...menu.querySelectorAll("a")];
  peek.innerHTML = items.map(([, f]) => `<img src="../assets/img/${f}.webp" alt="" />`).join("");
  const imgs = [...peek.children];
  let top = 1;
  let current = 0;
  imgs[0].style.zIndex = "1";

  // the new picture wipes over the old one, from below or above to match the list
  function show(i) {
    if (i === current) return;
    const from = i > current ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)";
    current = i;
    imgs[i].style.zIndex = String(++top);
    if (still) return;
    imgs[i].animate([{ clipPath: from, transform: `scale(${1 + 0.2 * SM.a})` }, { clipPath: "inset(0)", transform: "none" }], { duration: 650, easing: "cubic-bezier(.7,0,.15,1)" });
  }

  // letters shuffle, then settle from left to right
  const set = "abcdefghijklmnoprstuvw";
  function scramble(el, text) {
    if (still) return;
    clearInterval(el.timer);
    let n = 0;
    el.timer = setInterval(() => {
      n += 0.6 * SM.speed;
      el.textContent = [...text].map((c, k) => (k < n || c === " " ? c : set[Math.floor(Math.random() * set.length)])).join("");
      if (n >= text.length) clearInterval(el.timer);
    }, 28);
  }

  links.forEach((a, i) => {
    a.addEventListener("pointerenter", () => {
      show(i);
      scramble(a, items[i][0]);
    });
    a.addEventListener("focus", () => show(i));
    a.addEventListener("click", (e) => {
      e.preventDefault();
      setOpen(false);
    });
  });

  function setOpen(open) {
    root.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  toggle.addEventListener("click", () => setOpen(!root.classList.contains("open")));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });
})();

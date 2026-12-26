(() => {
  // block letters drawn on a 100 x 100 box, so each can stretch to any width
  const glyphs = [
    "M0 0H34V74H100V100H0Z",
    "M0 0H33V74H67V0H100V100H0Z",
    "M0 0H30L50 42L70 0H100V100H72V48L58 78H42L28 48V100H0Z",
    "M28 0H72L100 100H68L64 82H36L32 100H0ZM41 60H59L50 24Z",
  ];
  const word = document.getElementById("word");
  const footer = document.getElementById("footer");
  const main = document.querySelector("main");
  word.innerHTML = glyphs
    .map((d) => `<span><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill-rule="evenodd" d="${d}" /></svg></span>`)
    .join("");
  const cells = [...word.children];
  const art = cells.map((c) => c.firstChild);
  const gap = () => Math.max(4, innerWidth * 0.008);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const grow = cells.map(() => 1);
  const rise = cells.map(() => 0);
  let pointer = null; // 0..1 across the word, or null when nobody is touching it

  word.addEventListener("pointermove", (e) => {
    const r = word.getBoundingClientRect();
    pointer = (e.clientX - r.left) / r.width;
  });
  ["pointerleave", "pointercancel"].forEach((n) => word.addEventListener(n, () => (pointer = null)));

  function frame(now) {
    const H = footer.offsetHeight;
    // how much of the footer the page has uncovered
    const open = Math.min(1, Math.max(0, (innerHeight - main.getBoundingClientRect().bottom) / H));
    const n = cells.length;
    word.style.gap = `${gap()}px`;
    cells.forEach((c, i) => {
      const at = (i + 0.5) / n;
      // with no pointer, a slow wave keeps the word breathing
      const near = pointer === null ? (still ? 0 : 0.35 + 0.35 * Math.sin((now * SM.speed) / 1100 - i * 1.3)) : Math.exp(-Math.pow((pointer - at) * 3.2, 2)) * 2.4;
      grow[i] += (1 + near * SM.a - grow[i]) * SM.k(0.09);
      c.style.flexGrow = grow[i].toFixed(4);
      const t = Math.min(1, Math.max(0, (open - 0.3 - i * 0.07) / 0.45));
      const goal = 1 - Math.pow(1 - t, 3);
      rise[i] += (goal - rise[i]) * SM.k(0.16);
      art[i].style.transform = `scaleY(${rise[i].toFixed(4)})`;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

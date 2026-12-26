(() => {
  const small = ["ho-bed", "ho-breakfast", "ho-key", "ho-hammock", "ho-shower", "ho-boat"];
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const frame = $("frame");
  const num = $("num");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  frame.innerHTML =
    '<img class="hero" src="../assets/img/ho-shore.webp" alt="A row of thatched rooms on a quiet shore at sunrise" />' +
    small.map((f) => `<img class="small" src="../assets/img/${f}.webp" alt="" />`).join("");
  const imgs = [...frame.children];
  $("title").innerHTML = [..."Pesisir"].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join("");

  // real progress: the count can never run ahead of the images
  let loaded = 0;
  imgs.forEach((im) => {
    const ok = () => loaded++;
    if (im.complete) ok();
    else {
      im.addEventListener("load", ok, { once: true });
      im.addEventListener("error", ok, { once: true });
    }
  });

  const TIME = 2600; // shortest run, so the pictures can be seen
  let shown = 0;
  let last = 0;
  let run = 0;

  function show(k) {
    imgs.forEach((im, i) => im.classList.toggle("on", i === k));
  }

  function tick(now, id) {
    if (id !== run) return;
    const dt = Math.min(50, now - last);
    last = now;
    shown = Math.min(still ? 1 : shown + (dt * SM.speed) / TIME, loaded / imgs.length);
    // eased count: quick start, slow finish
    num.textContent = Math.round((1 - Math.pow(1 - shown, 1.8)) * 100);
    if (shown < 1) {
      show(1 + (Math.floor(shown * 14) % small.length));
      requestAnimationFrame((t) => tick(t, id));
      return;
    }
    show(0);
    setTimeout(() => id === run && stage.classList.add("done"), 260);
  }

  function play() {
    run++;
    const id = run;
    stage.classList.remove("done");
    shown = still ? 1 : 0;
    last = performance.now();
    requestAnimationFrame((t) => tick(t, id));
  }

  $("again").addEventListener("click", play);
  play();
})();

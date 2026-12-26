(() => {
  const $ = (id) => document.getElementById(id);
  const scroller = $("scroller");
  const stage = $("stage");
  const track = $("track");
  const hill = $("hill");
  const [ghost, live] = hill.querySelectorAll("path");
  const bean = hill.querySelector("circle");
  const pics = [...track.querySelectorAll(".stop")].map((el) => ({ el, img: el.querySelector("img"), x: 0, w: 0 }));

  let W, H, TW, travel, len;
  let table = []; // x position -> length along the road
  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    TW = track.scrollWidth;
    travel = TW - W;
    // one pixel of scroll moves the track one pixel
    scroller.style.height = `${travel + innerHeight}px`;
    pics.forEach((p) => {
      p.x = p.el.offsetLeft;
      p.w = p.el.offsetWidth;
    });
    hill.setAttribute("width", TW);
    hill.setAttribute("height", H);
    const step = Math.max(260, W * 0.42);
    let d = `M0 ${H * 0.8}`;
    let y = H * 0.8;
    for (let x = 0, k = 0; x < TW; x += step, k++) {
      const ny = H * (0.54 + ((k % 2 ? 0.24 : -0.24) + Math.sin(k * 1.7) * 0.08) * Math.min(SM.a, 1.4)); // higher would leave the page
      d += ` C${x + step / 2} ${y} ${x + step / 2} ${ny} ${x + step} ${ny}`;
      y = ny;
    }
    ghost.setAttribute("d", d);
    live.setAttribute("d", d);
    len = live.getTotalLength();
    live.style.strokeDasharray = len;
    table = Array.from({ length: 401 }, (_, i) => {
      const l = (i / 400) * len;
      return { l, x: live.getPointAtLength(l).x };
    });
  }

  function lengthAt(x) {
    let i = 1;
    while (i < table.length - 1 && table[i].x < x) i++;
    const a = table[i - 1];
    const b = table[i];
    return a.l + (b.l - a.l) * Math.min(1, Math.max(0, (x - a.x) / (b.x - a.x || 1)));
  }

  let target = 0;
  let pos = 0;
  function readScroll() {
    target = Math.min(travel, Math.max(0, -scroller.getBoundingClientRect().top));
  }
  function frame() {
    pos += (target - pos) * SM.k(0.12);
    if (Math.abs(target - pos) < 0.05) pos = target;
    track.style.transform = `translate3d(${-pos}px,0,0)`;
    // the bean starts at the left and ends near the right edge
    const p = travel ? pos / travel : 0;
    const l = lengthAt(pos + W * (0.08 + p * 0.8));
    live.style.strokeDashoffset = len - l;
    const pt = live.getPointAtLength(l);
    bean.setAttribute("cx", pt.x);
    bean.setAttribute("cy", pt.y);
    pics.forEach((c) => {
      const t = Math.min(1, Math.max(0, (c.x + c.w - pos) / (W + c.w))); // 1 entering, 0 gone
      c.img.style.transform = `translateX(${-t * 19.3}%)`;
    });
    requestAnimationFrame(frame);
  }
  const redo = () => {
    measure();
    readScroll();
  };
  addEventListener("scroll", readScroll, { passive: true });
  addEventListener("resize", redo);
  document.fonts.ready.then(redo);
  addEventListener("load", redo);
  redo();
  requestAnimationFrame(frame);
})();

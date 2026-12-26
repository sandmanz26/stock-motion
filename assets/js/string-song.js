(() => {
  const N = 10;
  const names = ["G", "A", "B", "D", "E", "G", "A", "B", "D", "E"];
  const pitch = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21].map((s) => 196 * 2 ** (s / 12));
  const song = [[0, 0], [4, 0.3], [5, 0.6], [7, 0.9], [6, 1.35], [5, 1.65], [3, 1.95], [4, 2.4], [1, 2.4], [5, 2.85], [7, 3.15], [8, 3.45], [9, 3.9], [7, 4.2], [8, 4.5], [5, 4.95], [0, 4.95], [6, 5.4], [5, 5.7], [4, 6], [3, 6.3], [5, 6.75], [2, 6.75], [0, 6.85]];
  const $ = (id) => document.getElementById(id);
  const harp = $("harp");
  const view = $("view");
  const g = view.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const strings = Array.from({ length: N }, () => ({ x: 0, y0: 0, y1: 0, amp: 0, at: 0.5, t: 0, pull: null, glow: 0 }));
  let W, H, dpr, gap;
  let sound = true;
  let mine = []; // the last notes played by hand: [string, seconds]
  let playing = 0; // timers of a tune that is running
  let timers = [];

  /* ---- sound: a burst of noise going round a short loop, which is how a plucked string behaves ---- */
  let ac = null;
  let out;
  const bank = [];
  function wakeSound() {
    if (!sound) return;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      out = ac.createGain();
      out.gain.value = 0.5;
      out.connect(ac.destination);
    }
    if (ac.state === "suspended") ac.resume();
  }
  function note(i) {
    if (bank[i]) return bank[i];
    const rate = ac.sampleRate;
    const b = ac.createBuffer(1, Math.round(rate * 2.2), rate);
    const d = b.getChannelData(0);
    const loop = Math.round(rate / pitch[i]);
    let low = 0;
    for (let k = 0; k < loop; k++) d[k] = low = low * 0.45 + (Math.random() * 2 - 1) * 0.55;
    for (let k = loop; k < d.length; k++) d[k] = (d[k - loop] + d[Math.max(0, k - loop - 1)]) * 0.4985;
    for (let k = 0; k < rate * 0.3; k++) d[d.length - 1 - k] *= k / (rate * 0.3);
    return (bank[i] = b);
  }
  function ring(i, force) {
    if (!sound || !ac || ac.state !== "running") return;
    const s = ac.createBufferSource();
    const v = ac.createGain();
    s.buffer = note(i);
    v.gain.value = 0.25 + force * 0.75;
    s.connect(v).connect(out);
    s.start();
  }

  /* ---- strings ---- */
  function pluck(i, off, at = 0.5, hand = true) {
    const s = strings[i];
    const most = gap * 0.85;
    const o = Math.max(-most, Math.min(most, off));
    s.amp = still ? 0 : o * SM.a;
    s.at = Math.max(0.08, Math.min(0.92, at));
    s.t = 0;
    s.glow = 1;
    s.pull = null;
    ring(i, Math.min(1, Math.abs(o) / most));
    if (hand && !playing) {
      const now = performance.now() / 1000;
      if (mine.length && now - mine.at(-1)[1] > 4) mine = []; // a long rest starts a new phrase
      mine.push([i, now]);
      if (mine.length > 60) mine.shift();
      $("mine").disabled = mine.length < 2;
    }
    wake();
  }

  function draw() {
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue("--ink").trim();
    const hot = css.getPropertyValue("--hot").trim();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    // the neck the strings hang from
    g.strokeStyle = g.fillStyle = ink;
    g.lineWidth = Math.max(9, Math.min(16, W * 0.012));
    g.lineCap = g.lineJoin = "round";
    g.beginPath();
    strings.forEach((s, i) => {
      const p = strings[i - 1];
      if (!i) g.moveTo(s.x, s.y0);
      else g.bezierCurveTo((p.x + s.x) / 2, p.y0, (p.x + s.x) / 2, s.y0, s.x, s.y0);
    });
    g.stroke();
    strings.forEach((s, i) => {
      const L = s.y1 - s.y0;
      const thick = 5.5 - i * 0.36;
      g.lineWidth = thick;
      g.strokeStyle = ink;
      g.beginPath();
      g.moveTo(s.x, s.y0);
      if (s.pull) g.lineTo(s.x + s.pull.off, s.y0 + L * s.pull.at);
      else if (Math.abs(s.amp) > 0.15) {
        // bent like a triangle at first, then the higher bends die away and one long swing is left
        const n = 5;
        const parts = Array.from({ length: n }, (_, k) => {
          const m = k + 1;
          const start = (2 * Math.sin(m * Math.PI * s.at)) / (m * m * Math.PI ** 2 * s.at * (1 - s.at));
          return start * Math.exp(-s.t * (1.5 + m * m * 0.55)) * Math.cos(s.t * m * (24 + i * 2.2));
        });
        for (let k = 1; k < 40; k++) {
          const q = k / 40;
          g.lineTo(s.x + s.amp * parts.reduce((v, a, m) => v + a * Math.sin((m + 1) * Math.PI * q), 0), s.y0 + L * q);
        }
      }
      g.lineTo(s.x, s.y1);
      g.stroke();
      if (s.glow > 0.02 || s.pull) {
        g.globalAlpha = s.pull ? 1 : Math.min(1, s.glow * 1.6);
        g.strokeStyle = hot;
        g.stroke();
        g.globalAlpha = 1;
      }
      g.beginPath();
      g.arc(s.x, s.y1, thick * 1.1 + 2, 0, 7);
      g.fill();
    });
  }

  let awake = false;
  let before = 0;
  function tick(t) {
    const dt = Math.min(0.04, (t - before) / 1000) * SM.speed;
    before = t;
    let busy = false;
    strings.forEach((s) => {
      s.t += dt;
      s.glow *= Math.exp(-dt * 1.7);
      if (s.t > 3.5) s.amp = 0;
      if (s.pull || s.amp || s.glow > 0.02) busy = true;
    });
    awake = busy;
    draw();
    if (awake) requestAnimationFrame(tick);
  }
  const wake = () => { if (!awake) { awake = true; before = performance.now(); requestAnimationFrame(tick); } };

  /* ---- fingers: a string catches, bends, and lets go; several fingers can play at once ---- */
  const fingers = new Map();
  const where = (e) => { const r = harp.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function drag(f, p) {
    if (f.on !== undefined) {
      const s = strings[f.on];
      const off = p.x - s.x;
      if (Math.abs(off) > gap * 0.42 || p.y < s.y0 || p.y > s.y1) {
        pluck(f.on, off, (p.y - s.y0) / (s.y1 - s.y0));
        f.on = undefined;
      } else s.pull = { off, at: Math.max(0.03, Math.min(0.97, (p.y - s.y0) / (s.y1 - s.y0))) };
    }
    if (f.on === undefined && p.x !== f.x) {
      const way = Math.sign(p.x - f.x);
      const met = strings.map((s, i) => i).filter((i) => {
        const s = strings[i];
        if ((s.x - f.x) * way <= 0 || (p.x - s.x) * way < 0) return false;
        const y = f.y + ((p.y - f.y) * (s.x - f.x)) / (p.x - f.x);
        return y > s.y0 && y < s.y1;
      });
      if (way < 0) met.reverse();
      met.forEach((i, k) => {
        const s = strings[i];
        const at = (p.y - s.y0) / (s.y1 - s.y0);
        if (k === met.length - 1 && Math.abs(p.x - s.x) < gap * 0.42) { f.on = i; s.pull = { off: p.x - s.x, at: Math.max(0.03, Math.min(0.97, at)) }; } // slow: hold on to it
        else pluck(i, way * gap * 0.7, at);
      });
    }
    f.x = p.x;
    f.y = p.y;
    wake();
  }
  harp.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || e.button) return;
    wakeSound();
    stop();
    const p = where(e);
    harp.setPointerCapture(e.pointerId);
    const f = { x: p.x, y: p.y };
    const near = strings.findIndex((s) => Math.abs(s.x - p.x) < gap * 0.3 && p.y > s.y0 && p.y < s.y1);
    if (near >= 0) { f.on = near; strings[near].pull = { off: p.x - strings[near].x, at: (p.y - strings[near].y0) / (strings[near].y1 - strings[near].y0) }; }
    fingers.set(e.pointerId, f);
    wake();
  });
  harp.addEventListener("pointermove", (e) => {
    const f = fingers.get(e.pointerId);
    if (f) drag(f, where(e));
  });
  const lift = (e) => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    fingers.delete(e.pointerId);
    if (f.on === undefined) return;
    const o = strings[f.on].pull?.off || 0;
    pluck(f.on, Math.abs(o) < gap * 0.15 ? gap * 0.35 : o, strings[f.on].pull?.at);
  };
  harp.addEventListener("pointerup", lift);
  harp.addEventListener("pointercancel", lift);

  const pegs = names.map((n, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = n;
    b.setAttribute("aria-label", `String ${i + 1}, ${n}`);
    b.addEventListener("click", () => { wakeSound(); stop(); pluck(i, gap * 0.6); });
    return $("pegs").appendChild(b);
  });
  addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[0-9]$/.test(e.key)) return;
    wakeSound();
    stop();
    pluck((+e.key + 9) % 10, gap * 0.6);
  });

  /* ---- tunes ---- */
  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
    playing = 0;
    $("tune").textContent = "Play a tune";
    $("mine").textContent = "Repeat mine";
  }
  function play(list, button) {
    const same = playing === button;
    stop();
    if (same) return;
    wakeSound();
    playing = button;
    $(button).textContent = "Stop";
    list.forEach(([i, t]) => timers.push(setTimeout(() => pluck(i, gap * (i % 2 ? -0.6 : 0.6), 0.35, false), SM.ms(t * 1000) + 60)));
    timers.push(setTimeout(stop, SM.ms(list.at(-1)[1] * 1000) + 900));
  }
  $("tune").addEventListener("click", () => play(song, "tune"));
  $("mine").addEventListener("click", () => play(mine.map(([i, t]) => [i, t - mine[0][1]]), "mine"));
  $("mute").addEventListener("click", () => {
    sound = !sound;
    $("mute").setAttribute("aria-pressed", sound);
    $("mute").textContent = sound ? "Sound on" : "Sound off";
    if (sound) wakeSound();
    else ac?.suspend();
  });

  function size() {
    W = harp.clientWidth;
    H = harp.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    view.width = Math.round(W * dpr);
    view.height = Math.round(H * dpr);
    const left = Math.max(26, W * 0.05);
    const right = W - Math.max(62, W * 0.06); // the last string stays clear of the Looks tab
    gap = (right - left) / (N - 1);
    const t = $("title");
    const under = t.offsetTop + t.offsetHeight + 26;
    const start = Math.min(78, H * 0.3);
    const edge = (t.offsetLeft - left) / (right - left); // the neck dips before the heading begins
    strings.forEach((s, i) => {
      s.x = left + gap * i;
      const k = Math.max(0, Math.min(1, i / (N - 1) / Math.max(0.12, edge)));
      s.y0 = start + (under - start) * k * k * (3 - 2 * k) + (i / (N - 1)) * H * 0.05;
      s.y1 = H - (H < 340 ? 38 : 56);
      pegs[i].style.left = `${s.x - gap / 2}px`;
      pegs[i].style.width = `${gap}px`;
    });
    draw();
  }
  size();
  document.fonts.ready.then(size);
  new ResizeObserver(size).observe(harp);
  addEventListener("sm:change", size);
  addEventListener("resize", size);
  if (!still) strings.forEach((_, i) => setTimeout(() => pluck(i, gap * 0.6, 0.4, false), 500 + i * 70)); // one silent sweep to show they move
})();

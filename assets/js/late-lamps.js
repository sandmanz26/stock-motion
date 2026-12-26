(() => {
  const GLOW = 1; // starting strength of the red film glow; the slider goes from 0 to 2
  const signs = [["Open", "late"], ["Last", "show"], ["Stay", "up"], ["Two", "seats"]];
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const view = $("view");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let W = 1, H = 1, scale = 1, sign = 0, dirty = true;
  $("glow").value = GLOW * SM.a;
  const bulbs = { "--amber": "#ffab45", "--rose": "#ff3f7f", "--sky": "#4cc3ff" };
  const relight = () => { // a new look: other wall, glow and bulbs
    const root = document.documentElement.style;
    for (const [k, v] of Object.entries(bulbs)) SM.on ? root.setProperty(k, SM.c(v)) : root.removeProperty(k);
  };
  if (SM.on) relight();
  addEventListener("sm:change", () => {
    relight();
    $("glow").value = GLOW * SM.a;
    dirty = true;
  });

  const lamps = [...stage.querySelectorAll(".lamp")].map((el, i) => ({ el, x: [0.2, 0.55, 0.84][i], y: [0.3, 0.5, 0.26][i], on: 1, lit: 1, own: false, i }));
  const put = (l) => { l.el.style.transform = `translate(${l.x * W}px,${l.y * H}px)`; dirty = true; };

  // ---- picture ----
  const gl = view.getContext("webgl", { antialias: false, alpha: false });
  const vert = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  const frag = `
    precision highp float;
    varying vec2 v;
    uniform sampler2D sign;      // r: letters, g: soft letters
    uniform vec2 size;
    uniform vec3 lamp[3];        // x, y, brightness
    uniform vec3 tint[3];
    uniform vec3 wall, face, halo;
    uniform float glow, seed;
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main(){
      vec2 px = vec2(v.x, 1. - v.y);
      vec2 a = size / min(size.x, size.y);
      vec2 here = texture2D(sign, px).rg;
      float n = hash(gl_FragCoord.xy + seed);
      vec3 col = wall * .035;
      vec3 burn = vec3(0.);
      for (int i = 0; i < 3; i++) {
        vec2 to = lamp[i].xy - px;
        float d = length(to * a);
        float shade = 0.;
        for (int k = 0; k < 30; k++) {
          float s = (float(k) + n) / 30.;
          shade += texture2D(sign, px + to * s).r;
        }
        float open = exp(-shade * (.09 + d * .32));
        float fall = 1. / (1. + d * d * 9.);
        vec3 light = tint[i] * lamp[i].z;
        col += (1. - here.r) * wall * light * open * fall * 2.6;
        col += here.r * face * light * fall * .8;
        // light that slips round the edge of a letter
        float edge = here.g * (1. - here.g) * 4.;
        col += light * edge * fall * fall * .3;
        // film glow: a red ring where the picture is far too bright
        burn += halo * lamp[i].z * glow * (exp(-pow((d - .085) * 26., 2.)) * .38 + exp(-d * 7.) * .42 + edge * fall * fall * fall * .55);
        col += lamp[i].z * mix(tint[i], vec3(1.), .55) * exp(-d * d * 900.) * 2.2 + light * exp(-d * 15.) * .8;
      }
      col += burn;
      col = 1. - exp(-col * 1.5);
      float l = dot(col, vec3(.3, .6, .1));
      col += (n - .5) * (.045 + l * .13);
      gl_FragColor = vec4(col, 1.);
    }`;
  let u;
  const art = document.createElement("canvas");
  const soft = document.createElement("canvas");
  function setup() {
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, w] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
    u = (name) => (u[name] ??= gl.getUniformLocation(prog, name));
    return true;
  }
  let works = !!gl && setup();
  view.addEventListener("webglcontextlost", (e) => { e.preventDefault(); works = false; stage.classList.add("plain"); });
  view.addEventListener("webglcontextrestored", () => { u = null; works = setup(); stage.classList.toggle("plain", !works); drawSign(); });

  function drawSign() {
    $("word").textContent = signs[sign].join(H > W ? "\n" : " ");
    if (!works) return;
    const k = Math.min(1, 1400 / Math.max(W, H));
    const w = (art.width = Math.round(W * k));
    const h = (art.height = Math.round(H * k));
    const c = art.getContext("2d");
    c.fillStyle = "#000000";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ff0000";
    c.textBaseline = "alphabetic";
    const tall = h > w;
    const lines = tall ? signs[sign] : [signs[sign].join(" ")];
    const top = h * (H < 480 ? 0.2 : 0.15);
    const room = h * (H < 480 ? 0.55 : tall ? 0.58 : 0.62);
    lines.forEach((t, i) => {
      c.save();
      const own = getComputedStyle(document.documentElement);
      c.font = `900 ${own.getPropertyValue("--sm-wd") ? "extra-condensed" : ""} 100px ${own.getPropertyValue("--sm-font") || '"Archivo"'}, sans-serif`;
      const m = c.measureText(t);
      const slot = room / lines.length;
      const s = Math.min((w * 0.9) / m.width, (slot * 0.92) / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * 1.0);
      const sx = Math.min((w * 0.9) / m.width, s * 1.25);
      const mh = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * s;
      c.translate(w / 2 - ((m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2) * sx, top + slot * i + (slot - mh) / 2 + m.actualBoundingBoxAscent * s);
      c.scale(sx, s);
      c.fillText(t, 0, 0);
      c.restore();
    });
    // soft copy in the green channel: a small picture, blurred by hand (Safari has no canvas blur)
    const sw = (soft.width = Math.max(8, Math.round(w / 5)));
    const sh = (soft.height = Math.max(8, Math.round(h / 5)));
    const sc = soft.getContext("2d");
    sc.drawImage(art, 0, 0, sw, sh);
    const d = sc.getImageData(0, 0, sw, sh);
    let a = Float32Array.from({ length: sw * sh }, (_, i) => d.data[i * 4]);
    const reach = Math.max(1, Math.round(Math.min(sw, sh) / 75));
    for (let pass = 0; pass < 4; pass++) {
      const step = pass % 2 ? sw : 1;
      const b = new Float32Array(a.length);
      for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
        const at = pass % 2 ? y : x;
        const end = pass % 2 ? sh : sw;
        let sum = 0;
        for (let q = -reach; q <= reach; q++) sum += a[y * sw + x + (clamp(at + q, 0, end - 1) - at) * step];
        b[y * sw + x] = sum / (reach * 2 + 1);
      }
      a = b;
    }
    a.forEach((g, i) => { d.data[i * 4] = 0; d.data[i * 4 + 1] = g; d.data[i * 4 + 2] = 0; d.data[i * 4 + 3] = 255; });
    sc.putImageData(d, 0, 0);
    c.globalCompositeOperation = "lighter";
    c.imageSmoothingQuality = "high";
    c.drawImage(soft, 0, 0, w, h);
    c.globalCompositeOperation = "source-over";
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    dirty = true;
  }

  const rgb = (css, name) => {
    const n = parseInt(css.getPropertyValue(name).trim().slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255].map((c) => (c / 255) ** 1.6);
  };
  function draw(seed) {
    if (!works) return;
    const css = getComputedStyle(document.documentElement);
    gl.viewport(0, 0, view.width, view.height);
    gl.uniform2f(u("size"), W, H);
    gl.uniform3fv(u("lamp"), lamps.flatMap((l) => [l.x, l.y, l.lit]));
    gl.uniform3fv(u("tint"), ["--amber", "--rose", "--sky"].flatMap((n) => rgb(css, n)));
    gl.uniform3fv(u("wall"), rgb(css, "--wall").map((c) => c * 2.2));
    gl.uniform3fv(u("face"), rgb(css, "--sign"));
    gl.uniform3fv(u("halo"), rgb(css, "--halo"));
    gl.uniform1f(u("glow"), +$("glow").value);
    gl.uniform1f(u("seed"), seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function fit() {
    const most = Math.sqrt(1300000 / (W * H));
    const k = Math.min(devicePixelRatio || 1, 1.5, most) * scale;
    view.width = Math.max(1, Math.round(W * k));
    view.height = Math.max(1, Math.round(H * k));
    dirty = true;
  }
  function size() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    fit();
    drawSign();
    lamps.forEach(put);
  }

  // ---- lamps ----
  const flip = (l) => {
    l.on = l.on ? 0 : 1;
    l.el.setAttribute("aria-pressed", String(!!l.on));
    if (still) l.lit = l.on;
    dirty = true;
  };
  for (const l of lamps) {
    let held = null;
    l.el.addEventListener("pointerdown", (e) => {
      if (held || e.button) return;
      held = { id: e.pointerId, dx: l.x * W - e.clientX, dy: l.y * H - e.clientY, x: e.clientX, y: e.clientY, far: false };
      l.own = true;
      l.el.setPointerCapture(e.pointerId);
      l.el.classList.add("held");
    });
    l.el.addEventListener("pointermove", (e) => {
      if (held?.id !== e.pointerId) return;
      if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 6) held.far = true;
      if (!held.far) return;
      l.x = clamp((e.clientX + held.dx) / W, 0.02, 0.98);
      l.y = clamp((e.clientY + held.dy) / H, 0.03, 0.97);
      put(l);
    });
    const drop = (e) => {
      if (held?.id !== e.pointerId) return;
      l.moved = held.far;
      held = null;
      l.el.classList.remove("held");
    };
    l.el.addEventListener("pointerup", drop);
    l.el.addEventListener("pointercancel", drop);
    l.el.addEventListener("click", () => { // a tap or Enter switches, a drag does not
      if (l.moved) { l.moved = false; return; }
      l.own = true;
      flip(l);
    });
    l.el.addEventListener("keydown", (e) => {
      const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      l.moved = false;
      if (!d) return;
      e.preventDefault();
      l.own = true;
      const by = e.shiftKey ? 60 : 18;
      l.x = clamp(l.x + (d[0] * by) / W, 0.02, 0.98);
      l.y = clamp(l.y + (d[1] * by) / H, 0.03, 0.97);
      put(l);
    });
  }
  $("glow").addEventListener("input", () => { dirty = true; });
  $("next").addEventListener("click", () => {
    sign = (sign + 1) % signs.length;
    drawSign();
    if (still) return;
    lamps.forEach((l, i) => { l.lit = 0; l.wait = i * 7; }); // the lamps come back one by one
  });

  // grain changes twelve times a second, like film; moving lamps draw every frame
  let last = 0, seed = 0, slow = 0;
  function tick(t) {
    requestAnimationFrame(tick);
    const gap = t - last;
    for (const l of lamps) {
      if (!l.own && !still) {
        const a = (t * SM.speed) / 1000;
        l.x = [0.2, 0.55, 0.84][l.i] + 0.12 * Math.sin(a * [0.5, 0.37, 0.44][l.i] + l.i * 2);
        l.y = [0.3, 0.5, 0.26][l.i] + 0.1 * Math.sin(a * [0.41, 0.53, 0.36][l.i] + l.i);
        put(l);
      }
      if (l.wait > 0) l.wait--;
      else if (Math.abs(l.lit - l.on) > 0.004) {
        l.lit += (l.on - l.lit) * SM.k(0.16);
        if (l.on && Math.random() < 0.12) l.lit *= 0.45; // an old bulb catching
        dirty = true;
      } else l.lit = l.on;
    }
    if (!dirty && (still || gap < 83)) return;
    if (dirty && gap > 60 && gap < 400 && scale > 0.4) { if (++slow > 8) { slow = 0; scale *= 0.75; fit(); } } // slow machine: fewer pixels
    else slow = Math.max(0, slow - 1);
    last = t;
    if (!still) seed = Math.floor(t / 83) % 97 * 13.7;
    dirty = false;
    draw(seed);
  }

  stage.classList.toggle("plain", !works);
  size();
  document.fonts.load('900 100px "Archivo"').catch(() => {}).then(drawSign);
  new ResizeObserver(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) size(); }).observe(stage);
  addEventListener("resize", drawSign); // a new look can bring new letters
  requestAnimationFrame(tick);
})();

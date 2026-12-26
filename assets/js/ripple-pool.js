(() => {
  const pools = [
    { t: ["Morning", "lanes"], img: "rp-lanes", ink: "#05262e", bar: "#06323d", on: "#d9fbff", d: "Fifty metres, open from first light. Touch the water, or pick another pool." },
    { t: ["Deep", "end"], img: "rp-deep", ink: "#ffffff", bar: "#04275c", on: "#d6e8ff", d: "Five metres down and very quiet. Bring your own breath." },
    { t: ["Rock", "pool"], img: "rp-rock", ink: "#d8ff9e", bar: "#12291a", on: "#dcf7c8", d: "Fed by the hill, never heated. The cold wears off after the second lap." },
    { t: ["Night", "swim"], img: "rp-night", ink: "#fff7b0", bar: "#4a0f1f", on: "#ffdcd2", d: "Fridays after nine. The lights stay low and the music stays off." },
  ];
  const $ = (id) => document.getElementById(id);
  const water = $("water");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const src = (p) => `../assets/img/${p.img}.webp`;
  const buttons = pools.map((p, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = p.t.join(" ");
    b.addEventListener("click", () => go(i));
    $("pools").appendChild(b);
    return b;
  });
  let now = 0;
  let turn = null; // the change in progress: { to, x, y, t }
  let last = { x: 0.5, y: 0.5 };

  const inkOf = (p) => (SM.on ? SM.ac : p.ink);
  function label(i) {
    const p = pools[i];
    const root = document.documentElement.style;
    root.setProperty("--bar", SM.on ? SM.bg : p.bar);
    root.setProperty("--on", SM.on ? SM.ink : p.on);
    $("title").textContent = p.t.join(" ");
    $("title").style.color = inkOf(p);
    $("text").textContent = p.d;
    $("flat").src = src(p);
    buttons.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  }
  label(0);
  addEventListener("sm:change", () => label(turn ? turn.to : now));

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", { antialias: false });
  let go = (i) => { now = i; label(i); };
  addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) go(((turn ? turn.to : now) + d + pools.length) % pools.length);
  });
  if (!gl) return; // the plain photo and heading stay in place

  const vs = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
  const fs = `precision highp float;varying vec2 v;
    uniform sampler2D a,b,ta,tb,w;uniform vec3 ca,cb;uniform vec2 fit,box,o;uniform float front,on,amt;
    vec3 page(sampler2D i,sampler2D t,vec3 c,vec2 u){vec3 k=texture2D(i,(u-.5)*fit+.5).rgb;return mix(k,c,texture2D(t,u).a);}
    void main(){
      vec2 n=(texture2D(w,v).rg-.50196)*2.;
      vec2 d=(v-o)*box;float r=length(d);
      float ring=exp(-pow((r-front)/.09,2.))*on;
      vec2 u=v+(n*.055*amt+normalize(d+1e-4)*ring*.07)/box;
      float m=on*(1.-smoothstep(front-.012,front+.012,r+(n.x+n.y)*.12));
      vec3 c=mix(page(a,ta,ca,u),page(b,tb,cb,u),m);
      gl_FragColor=vec4(c+(n.x+n.y)*.28*amt+ring*.12,1.);
    }`;
  const prog = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(prog, n);
  const u = Object.fromEntries(["a", "b", "ta", "tb", "w", "ca", "cb", "fit", "box", "o", "front", "on", "amt"].map((n) => [n, U(n)]));
  ["a", "b", "ta", "tb", "w"].forEach((n, k) => gl.uniform1i(u[n], k));

  function texture() {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }
  const load = (t, source) => {
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  };
  const waves = texture();
  const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);

  let W = 0;
  let H = 0;
  // the title is drawn into the water, so it bends with it
  function drawTitle(p) {
    const c = document.createElement("canvas");
    c.width = canvas.width;
    c.height = canvas.height;
    const x = c.getContext("2d");
    const lines = W / H < 1.1 ? p.t : [p.t.join(" ")];
    const own = getComputedStyle(document.documentElement);
    const fam = own.getPropertyValue("--sm-font") || "Archivo";
    const wide = SM.on && fam !== "Archivo" ? (own.getPropertyValue("--sm-wd") ? "extra-condensed" : "") : "expanded";
    const face = (s) => `800 ${wide} ${s}px ${fam}, sans-serif`;
    x.font = face(100);
    if (SM.on && "wordSpacing" in x) x.wordSpacing = "0.12em";
    if ("letterSpacing" in x) x.letterSpacing = "-5px";
    const widest = Math.max(...lines.map((l) => x.measureText(l).width));
    const size = Math.min((c.width * 0.94 * 100) / widest, (c.height * 0.5) / lines.length);
    x.font = face(size);
    if ("letterSpacing" in x) x.letterSpacing = `${-size * 0.05}px`;
    x.fillStyle = inkOf(p);
    lines.forEach((l, k) => x.fillText(l, c.width * 0.025, c.height - size * (0.26 + (lines.length - 1 - k) * 0.84)));
    load(p.text, c);
  }

  // small height field: every cell follows its neighbours
  let gw = 0;
  let gh = 0;
  let h0, h1, px;
  function size() {
    W = water.clientWidth;
    H = water.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gw = Math.round(Math.sqrt(15000 * (W / H)));
    gh = Math.round(gw * (H / W));
    h0 = new Float32Array(gw * gh);
    h1 = new Float32Array(gw * gh);
    px = new Uint8Array(gw * gh * 4).fill(128);
    pools.forEach(drawTitle);
  }
  function drop(x, y, force, r = 3) {
    const cx = Math.round(x * gw);
    const cy = Math.round(y * gh);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const a = cx + i;
      const b = cy + j;
      const f = 1 - Math.hypot(i, j) / (r + 1);
      if (a > 0 && b > 0 && a < gw - 1 && b < gh - 1 && f > 0) h1[b * gw + a] -= force * f;
    }
  }
  function step() {
    for (let y = 1; y < gh - 1; y++) for (let x = 1, i = y * gw + 1; x < gw - 1; x++, i++) {
      h0[i] = ((h1[i - 1] + h1[i + 1] + h1[i - gw] + h1[i + gw]) / 2 - h0[i]) * 0.976;
    }
    [h0, h1] = [h1, h0];
  }
  function upload() {
    for (let y = 1; y < gh - 1; y++) for (let x = 1, i = y * gw + 1; x < gw - 1; x++, i++) {
      px[i * 4] = Math.max(0, Math.min(255, 128 + (h1[i - 1] - h1[i + 1]) * 127));
      px[i * 4 + 1] = Math.max(0, Math.min(255, 128 + (h1[i - gw] - h1[i + gw]) * 127));
    }
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, waves);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  }

  const bind = (k, t) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); };
  function draw() {
    const A = pools[now];
    const B = pools[turn ? turn.to : now];
    [A.pic, B.pic, A.text, B.text, waves].forEach((t, k) => bind(k, t));
    gl.uniform3fv(u.ca, rgb(inkOf(A)));
    gl.uniform3fv(u.cb, rgb(inkOf(B)));
    const view = W / H;
    const pic = 16 / 9;
    gl.uniform2f(u.fit, Math.min(1, view / pic), Math.min(1, pic / view));
    gl.uniform2f(u.box, view, 1);
    gl.uniform2f(u.o, turn ? turn.x : 0.5, turn ? turn.y : 0.5);
    const e = turn ? 1 - (1 - turn.t) ** 2 : 0;
    gl.uniform1f(u.front, e * (Math.hypot(view, 1) + 0.25) - 0.1);
    gl.uniform1f(u.amt, SM.a);
    gl.uniform1f(u.on, turn ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let before = 0;
  let owed = 0;
  let quiet = 0;
  function frame(t) {
    const dt = Math.min(0.05, (t - before) / 1000 || 0);
    before = t;
    owed = Math.min(owed + dt * 60 * SM.speed, 4);
    while (owed >= 1) { step(); owed--; }
    quiet += dt;
    if (quiet > 2.2) { quiet = 0; drop(0.15 + Math.random() * 0.7, 0.2 + Math.random() * 0.6, 1.1); }
    if (turn && (turn.t += (dt * SM.speed) / 1.5) >= 1) { now = turn.to; turn = null; }
    upload();
    draw();
    requestAnimationFrame(frame);
  }

  go = (i) => {
    if (i === (turn ? turn.to : now)) return;
    if (turn) now = turn.to;
    label(i);
    if (still) { now = i; draw(); return; }
    turn = { to: i, x: last.x, y: last.y, t: 0 };
    drop(last.x, last.y, 4, 6);
  };

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };
  canvas.addEventListener("pointermove", (e) => {
    if (still) return;
    const p = at(e);
    const far = Math.hypot((p.x - last.x) * gw, (p.y - last.y) * gh);
    const n = Math.min(12, Math.ceil(far / 3));
    for (let k = 1; k <= n; k++) drop(last.x + ((p.x - last.x) * k) / n, last.y + ((p.y - last.y) * k) / n, Math.min(0.5, far * 0.05), 2);
    last = p;
    quiet = 0;
  });
  canvas.addEventListener("pointerdown", (e) => {
    last = at(e);
    if (!still) drop(last.x, last.y, 3, 5);
    quiet = 0;
  });
  canvas.addEventListener("webglcontextlost", () => { canvas.remove(); water.classList.remove("gl"); go = (i) => { now = i; label(i); }; });

  const picture = (p) => new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => { p.pic = texture(); load(p.pic, im); p.text = texture(); ok(); };
    im.onerror = no;
    im.src = src(p);
  });
  Promise.all([...pools.map(picture), document.fonts.load('800 expanded 100px "Archivo"').catch(() => {})]).then(() => {
    water.classList.add("gl");
    water.insertBefore(canvas, $("title"));
    size();
    upload();
    draw();
    new ResizeObserver(() => { size(); upload(); draw(); }).observe(water);
    addEventListener("resize", () => { if (px) pools.forEach(drawTitle); draw(); }); // a new look can bring new letters
    if (!still) { drop(0.5, 0.45, 4, 6); requestAnimationFrame(frame); }
  }).catch(() => {});
})();

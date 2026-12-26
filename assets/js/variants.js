// Looks: every piece has four ready looks and a Custom one.
// The first look is the piece as it was made; nothing on the page is touched until another one is picked.
//
// A piece reads these while it runs:
//   SM.k(0.12)  easing step per frame, scaled by the chosen speed
//   SM.ms(500)  a wait, scaled by the chosen speed
//   SM.speed, SM.a  speed and effect strength (1 = as designed)
//   SM.c("#hex")  a scene colour, turned along with the background
// and listens for the "sm:change" event when it has to redraw.
(() => {
  // colours: the colours in the piece's <style> that play each part (the first one is shown in the panel)
  // map: colours that follow a part. "ac-88" is 88% accent and black, "ac+40" 40% accent and white, "on" is black or white on the accent
  // effect: [label, value in the original look]
  // looks: name, background, text, accent, font, speed, effect
  const PIECES = {
    "letter-reveal": { bg: "#f0efec", ink: "#111111", effect: ["Photo zoom", 1], looks: [
      ["Clay", "#e9b99a", "#3a1206", "", "o", 0.8, 1.6], ["Night", "#101a3a", "#f3e6c4", "", "b", 1, 0.4], ["Mint", "#bfe8d2", "#07372b", "", "i", 1.4, 2]] },
    "word-index": { bg: "#f0efec", ink: "#111111", ac: "#c8922a", effect: ["Lean", 0], looks: [
      ["Pool", "#c5e4f7", "#06264a", "#e0532f", "c", 1.3, 1], ["Oven", "#3a0d0a", "#ffd9b0", "#ff8a3d", "s", 0.7, 0], ["Lime", "#dcf26b", "#1d2a06", "#7a2be0", "b", 1.7, 1.8]] },
    "connected-stories": { bg: "#2a1913", css: "@media (max-width: 760px) { .headline { --sm-fs: .78; } }", ink: ["#e9cdb9", "#f1d9c8"], ac: ["#e7a26f", "#f1be96"], effect: ["Depth", 1], looks: [
      ["Harbour", "#0d2a3a", "#d3ecf2", "#ffc24d", "c", 1, 1.6], ["Paper", "#f3e7cf", "#40210f", "#c4441c", "s", 0.8, 0.6], ["Plum", "#331238", "#f8d6ea", "#8fe0c2", "b", 1.3, 2]] },
    "drift-portfolio": { bg: "#eeeeec", ink: "#111111", effect: ["Bend", 1], looks: [
      ["Coral", "#ff9d86", "#3b0a12", "", "b", 1.2, 1.6], ["Deep", "#0c2f2a", "#d5f5df", "", "c", 0.7, 0.5], ["Lilac", "#d9ccff", "#24105c", "", "s", 1, 2]] },
    "drag-canvas": { bg: "#ffffff", ink: "#111111", effect: ["Glide", 1], looks: [
      ["Butter", "#ffe9a3", "#3d2600", "", "b", 1, 1.6], ["Slate", "#18222c", "#e2edf5", "", "o", 1, 0.5], ["Rose", "#ffd0da", "#5a0a2a", "", "s", 1, 2]] },
    "curved-carousel": { bg: "#000000", ink: "#ffffff", css: ".sm-back { background: rgba(20, 20, 20, .72); }", effect: ["Gap", 1], looks: [
      ["Dusk", "#2c1250", "#ffe2b8", "", "s", 0.8, 2], ["Day", "#dff0ff", "#0b2546", "", "b", 1.2, 0.4], ["Ember", "#4a0f08", "#ffd8c2", "", "c", 1.6, 1.4]] },
    "gallery-room": { bg: ["#050505", "#000000"], ink: "#e9e6df", css: ".sm-back { background: rgba(20, 20, 20, .72); }", effect: ["Look range", 1], looks: [
      ["Velvet", "#2b0410", "#ffd9c9", "", "s", 0.7, 0.6], ["Tide", "#03222b", "#c9f3f1", "", "i", 1, 1.6], ["White cube", "#f4f2ec", "#1b1a17", "", "b", 1.4, 1]] },
    "name-wheel": { bg: "#344840", ink: "#eef0d9", effect: ["Spacing", 1], looks: [
      ["Brick", "#7d2618", "#ffe3cb", "", "c", 1.3, 1.5], ["Sky", "#bfe0f5", "#0d2c47", "", "b", 0.8, 0.7], ["Ink", "#14113d", "#dcd7ff", "", "s", 1, 2]] },
    "middle-progress": { bg: "#ffffff", ink: "#111111", ac: "#ef6a3c", names: ["Light", "Dark", "Accent"], keep: ["#1a1a1a"], css: ".pill, nav a:hover, .cta:hover span, .card .cover svg { color: var(--sm-on); }", effect: ["Zoom", 1], looks: [
      ["Cream", "#fff0cf", "#33200a", "#b8410f", "s", 0.8, 1.6], ["Cool", "#dcf1ff", "#0a2540", "#1760b8", "c", 1.3, 0.5], ["Berry", "#ffe0ec", "#3d0a26", "#a8175e", "b", 1, 2]] },
    "folder-stack": { bg: "#dce4ea", ink: "#14202b", ac: "#ff6a2b", map: { "#e2541a": "ac-88", "#2b0f02": "on" }, effect: ["Arc", 1], looks: [
      ["Archive", "#efe2c6", "#35230c", "#c79a4b", "s", 0.8, 0.5], ["Night shift", "#17203f", "#dfe6ff", "#8ee3a0", "c", 1.3, 1.6], ["Candy", "#ffd3e4", "#4a0d33", "#3fb8e8", "b", 1.6, 2]] },
    "intro-loader": { bg: "#e8ecdf", ink: "#17301f", keep: ["#08181e"], effect: ["Zoom", 1], looks: [
      ["Sunset", "#ffb487", "#4a1022", "", "s", 0.7, 1.6], ["Lagoon", "#06343f", "#c5f5ec", "", "b", 1, 0.5], ["Fast", "#ffe14d", "#2a2200", "", "c", 1.9, 2]] },
    "footer-reveal": { bg: "#f6f2f4", ink: ["#5b1230", "#2b0d1a"], ac: "#ffb3cf", effect: ["Stretch", 1], looks: [
      ["Indigo", "#eaf0ff", "#17246b", "#ffd45e", "b", 1, 1.6], ["Turmeric", "#fff3d1", "#5e3300", "#ffbe2e", "s", 0.7, 0.6], ["Moss", "#e8f2d8", "#1f3d1a", "#b9ec6a", "c", 1.5, 2]] },
    "curtain-menu": { bg: "#ffcf33", ink: "#221a06", names: ["Curtain", "Text", ""], css: ".toggle { background: var(--sm-ink); color: var(--sm-bg); } .menu a { padding-bottom: .14em; }", effect: ["Zoom", 1], looks: [
      ["Tomato", "#ff6b4a", "#330803", "", "c", 1.3, 2], ["Midnight", "#13204f", "#dbe5ff", "", "s", 0.7, 0.5], ["Pistachio", "#c4e59a", "#1c3208", "", "b", 1, 1.5]] },
    "stacked-cards": { bg: "#eef1ec", ink: "#10231b", css: "html, body { overflow-x: clip; }", effect: ["Lean", 1], looks: [
      ["Peach", "#ffe0cf", "#46170a", "", "s", 0.8, 2], ["Blue hour", "#d6e2ff", "#101f5c", "", "c", 1, 0], ["After dark", "#1a1626", "#efe6ff", "", "b", 1.4, 3]] },
    "speed-marquee": { bg: "#23104f", ink: "#ffe08a", ac: "#ff7a59", map: { "#9be7d8": "mid", "#ffffff": "ink" }, effect: ["Slant", 1], looks: [
      ["Morning", "#fff1c9", "#8a1f0a", "#0b6b5a", "s", 0.6, 0.5], ["Jungle", "#0a3b28", "#d8f77a", "#ff9ec2", "c", 1.5, 1.5], ["Sea", "#bfe9f2", "#0b2d5c", "#c2246b", "b", 1, 2]] },
    "side-track": { bg: "#f7c9a4", ink: "#3c1408", ac: "#c2401c", effect: ["Road height", 1], looks: [
      ["Mist", "#d5e6e3", "#12332f", "#e0682a", "s", 0.8, 0.4], ["Harvest", "#ffdb5c", "#3f2100", "#1d7a4a", "c", 1.3, 1.3], ["Dark roast", "#2b1610", "#f7dcc4", "#ff9c4a", "b", 1, 0.8]] },
    "image-trail": { bg: "#ffffff", effect: ["Spin", 1], css: "h1, .note { color: #fff; }", looks: [
      ["Yolk", "#ffd72e", "", "", "c", 1.3, 2], ["Black", "#0d0b12", "", "", "s", 0.7, 0.5], ["Ice", "#cdeeff", "", "", "b", 0.5, 3]] },
    "page-shift": { bg: "#e9e6f4", ink: "#1a1440", effect: ["Turn in flight", 0], looks: [
      ["Sand", "#f2e2c4", "#3d2208", "", "s", 0.7, 0.6], ["Forest", "#0f2f24", "#dbf3d6", "", "c", 1.2, 1.2], ["Blush", "#ffd4d8", "#57102b", "", "b", 1.5, 2]] },
    "ripple-pool": { bg: "#06323d", ink: "#d9fbff", ac: "#05262e", names: ["Bar", "Bar text", "Title"], effect: ["Waves", 1], looks: [
      ["Lemon", "#ffe45c", "#2e2600", "#fff3a1", "c", 1.4, 1.8], ["Coral", "#ff8f76", "#3d0b06", "#ffe3d9", "s", 0.7, 0.6], ["Violet", "#2a0f57", "#eadcff", "#e6ccff", "b", 1, 2.6]] },
    "layer-lift": { bg: "#ffc629", ink: "#2b0f06", effect: ["Turn", 1], looks: [
      ["Mint", "#a9ecc6", "#0a3322", "", "c", 1.3, 2], ["Bubblegum", "#ffb0d3", "#4d0a30", "", "b", 0.8, 0.3], ["Late night", "#2a1450", "#ffe9b5", "", "s", 1, 1.6]] },
    "day-dial": { bg: "#fbf3df", ink: "#1d1a16", ac: "#e0401c", names: ["Dial", "Numbers", "Hand"], effect: ["Lean while turning", 0], looks: [
      ["Brass", "#e8c26a", "#33200a", "#8a1c1c", "s", 0.6, 0.5], ["Blueprint", "#123a8c", "#e2edff", "#ffcf3f", "c", 1.3, 1], ["Lagoon", "#b5ecdf", "#083a33", "#e0356b", "b", 2, 2]] },
    "fruit-toss": { bg: "#b7c8ff", ink: "#2b0b3f", ac: "#ffb52e", map: { "#e8920c": "ac-88", "#a85f07": "ac-62", "#ffc860": "ac+80", "#ffffff": "bg", "#43195f": "line15", "#5c2a7e": "line28" }, css: ".empty { color: var(--sm-on); } .yard h1 { color: var(--sm-ink); }", effect: ["Bounce", 1], looks: [
      ["Market", "#ffe39c", "#4a1408", "#3fae6a", "c", 1.2, 0.4], ["Moon", "#1b1f4a", "#e4e8ff", "#ff8fb0", "b", 0.5, 2], ["Melon", "#ffc2b5", "#14402a", "#e8433a", "s", 1, 1.7]] },
    "fold-map": { bg: "#ffb3cf", ink: "#143c44", ac: "#ffd23e", keep: ["#0b2a33"], css: ".btns button { color: var(--sm-bg); } .cover { color: var(--sm-on); }", names: ["Background", "Text", "Paper"], effect: ["Crease", 1], looks: [
      ["Atlas", "#cfe3c4", "#173524", "#f08a5b", "s", 0.7, 2], ["Tram", "#2f56d9", "#ffffff", "#ffe85c", "c", 1.6, 0.4], ["Dusk", "#3b1b4a", "#ffe0f0", "#7fd8d0", "b", 1, 1.6]] },
    "dark-room": { bg: "#dfe5e8", ink: "#1d2427", ac: "#c30f1b", names: ["Wall", "Text", "Lamp"], map: { "#7c0710": "ac-60" }, keep: ["#50585c", "#c98a3d"], css: ".room.lit .hold { color: var(--sm-bg); }", effect: ["Rocking", 1], looks: [
      ["Amber", "#f2e6cd", "#38240a", "#a84a00", "s", 0.7, 1.6], ["Green lamp", "#dcefe0", "#0f3320", "#0b6b34", "c", 1.3, 0.5], ["Violet lamp", "#e8e0f7", "#261047", "#6420b0", "b", 1, 3]] },
    "seed-wave": { bg: "#c9f2df", ink: "#0c3b2c", ac: "#d0321a", map: { "#ffffff": "bg" }, keep: ["#d9d3c1"], css: ".front, .back { background: color-mix(in srgb, var(--sm-light) 30%, #fff); color: var(--sm-dark); }", effect: ["Wave", 1], looks: [
      ["Marigold", "#ffcf5c", "#4a1d00", "#b3261a", "s", 0.7, 1.8], ["Greenhouse", "#0e3a2a", "#d9f7c2", "#ffab5c", "c", 1.3, 0.4], ["Lavender", "#dccfff", "#2c1263", "#b01763", "b", 1, 1.9]] },
    "foil-deck": { bg: "#f4502a", ink: "#21060d", ac: "#7a1fd1", names: ["Background", "Text", "Card back"], map: { "#ffffff": "bg" }, css: ".side svg rect:first-child, .side svg circle:nth-of-type(1) { fill: var(--sm-ac); } .side svg g { stroke: color-mix(in srgb, var(--sm-ac) 55%, #fff); } .words button:hover { background: var(--sm-ac); color: var(--sm-on); }", effect: ["Tilt", 1], looks: [
      ["Lagoon", "#7fdcd2", "#06312f", "#d63a6a", "c", 1.3, 1.7], ["Casino", "#0c4a2f", "#fff0c2", "#b3182a", "s", 0.8, 0.5], ["Lilac", "#cbb6ff", "#210a55", "#0f7a6c", "b", 1, 2.2]] },
    "type-stretch": { bg: "#ffd9f4", ink: "#2417e0", noFont: true, effect: ["Stretch", 1], looks: [
      ["Leaf", "#c8f09a", "#134a1c", "", "o", 0.6, 1.5], ["Signal", "#101010", "#ff5a36", "", "o", 1.8, 0.7], ["Clay", "#c9563a", "#fff0dc", "", "o", 1, 1.8]] },
    "letter-hunt": { bg: "#1f4fe0", ink: "#fff3d6", map: { "#0b1a52": "dark" }, css: ".band { background: color-mix(in srgb, var(--sm-light) 25%, #fff); } .tray button { background: var(--sm-ink); color: var(--sm-bg); }", effect: ["Turn away", 1], looks: [
      ["Leaf", "#cdeb8b", "#17380f", "", "s", 0.8, 1.8], ["Jam", "#8c1238", "#ffe3dc", "", "c", 1.3, 0.5], ["Night market", "#15122e", "#f5e9ff", "", "b", 1, 2.6]] },
    "late-lamps": { bg: "#3a5a63", ink: "#ffe9cf", ac: "#ff3a12", names: ["Wall", "Text", "Glow"], keep: ["#0a0f14"], effect: ["Glow", 1], looks: [
      ["Velvet", "#6b2440", "#ffe1ea", "#ff2a6d", "s", 0.6, 1.5], ["Harbour", "#1f4a7a", "#dff0ff", "#1fc4ff", "c", 1, 0.6], ["Absinthe", "#3f6330", "#f0ffd6", "#8dff2a", "b", 1.6, 2]] },
    "poster-peel": { bg: "#07a56f", ink: "#06261c", ac: "#f6efdc", names: ["Wall", "Text", "Paper back"], map: { "#068a5d": "bg-84" },
      css: ".side li button[aria-current='true'], .act button:first-child { color: var(--sm-bg); } .sheet h2 { --sm-font: \"Archivo\"; --sm-wd: 64%; --sm-wt: 900; --sm-ls: -.015em; --sm-fs: 1; --sm-ff: normal; }", effect: ["Curl", 1], looks: [
      ["Brick", "#e2603f", "#2e0a04", "#ffe9b8", "c", 1.3, 1.6], ["Lavender", "#b9a5f0", "#1f0f4d", "#fff7ea", "s", 0.7, 0.6], ["Backstage", "#232a33", "#e9eef2", "#d9c7a0", "b", 1, 1.3]] },
    "twist-tower": { bg: "#8fd0ff", ink: "#10152e", ac: "#ff4f2e", names: ["Background", "Text and sides", "Other sides"], effect: ["Twist", 1], looks: [
      ["Jade", "#0f5c46", "#f4e9c9", "#ff9d5c", "s", 0.8, 1.8], ["Cherry soda", "#ffc2d6", "#4a0620", "#f0225e", "b", 1.4, 0.6], ["Warehouse", "#17171c", "#e8ff3a", "#6a5cff", "c", 1, 2.4]] },
    "tile-turn": { bg: "#3b1338", ink: "#ffdfae", ac: "#ff8a5c", names: ["Background", "Text", "Chosen picture"], effect: ["Lift", 1], looks: [
      ["Postcard", "#ffd9c7", "#5a1230", "#e0364a", "s", 0.8, 1.8], ["Night bus", "#0c2340", "#cfe6ff", "#ffc83d", "c", 1.4, 0.6], ["Lagoon", "#0c6e6e", "#f2ffe0", "#ffb3c8", "b", 1, 2.4]] },
    "string-song": { bg: "#cfe84a", ink: "#1f2b06", ac: "#d92b16", names: ["Background", "Strings", "Played string"], effect: ["Swing", 1], looks: [
      ["Fado", "#7a1626", "#ffe0c2", "#ffc02e", "s", 0.8, 1.4], ["Slate", "#28323d", "#dfe9ee", "#5ff0c0", "c", 1.3, 0.6], ["Bubblegum", "#ff9fc6", "#2b1060", "#1450d8", "b", 1, 1.8]] },
    "torch-walk": { bg: "#052a26", ink: "#ffe9b0", ac: "#ff7a4d", names: ["Night", "Text and eyes", "Name tags"], effect: ["Light", 1], looks: [
      ["Moonlight", "#101a4a", "#dbe6ff", "#8fd3ff", "s", 0.7, 1.6], ["Red lamp", "#3a0512", "#ffd9d2", "#ff3b4e", "c", 1.3, 0.5], ["Fireflies", "#1d1433", "#e6ff6b", "#e6ff6b", "b", 1, 1.2]] },
    "flick-book": { bg: "#f7a11b", ink: "#2b0f3f", ac: "#e2281c", names: ["Table", "Ink", "Fish"], map: { "#fffaf0": "light" }, keep: ["#000000"], effect: ["Riffle", 1], looks: [
      ["Blueprint", "#1846c4", "#e8f1ff", "#ffcf3d", "c", 1.4, 1.6], ["Bath time", "#9fe0d0", "#0d3b4a", "#ff6f91", "s", 0.7, 0.5], ["Late show", "#26222b", "#ffd6e8", "#ff4b33", "b", 1, 2.4]] },
    "block-guess": { bg: "#d9d3ff", ink: "#1c0f52", ac: "#ff4a3d", names: ["Background", "Text and buttons", "Right answer"], effect: ["Pop", 1], looks: [
      ["Classroom", "#1f5a3d", "#f6f3d0", "#ffc531", "s", 0.7, 1.8], ["Arcade", "#141018", "#5cf2ff", "#ff4fd0", "c", 1.5, 2.6], ["Apricot", "#ffbf80", "#571a0b", "#e5243f", "b", 1, 0.5]] },
    "clock-choir": { bg: "#e5383b", ink: "#2a0410", ac: "#ffe3c2", names: ["Wall", "Hands and text", "Clock faces"], effect: ["Turns", 1], looks: [
      ["Station", "#d7e6df", "#0c3b2e", "#ffffff", "c", 1.4, 1], ["Midnight", "#13203f", "#ffd873", "#24386b", "s", 0.6, 2], ["Lemonade", "#ffe14a", "#c22a6b", "#fff7c9", "b", 1, 1.6]],
      css: ".city button[aria-pressed='true'] { color: var(--sm-bg); }" },
    "dust-shapes": { bg: "#ffb9a3", ink: "#45082c", ac: "#0b6a5e", names: ["Background", "Dust and text", "Speckles"], effect: ["Brush", 1], looks: [
      ["Salt", "#17324d", "#eaf4ff", "#ff9e7a", "s", 0.6, 1.8], ["Matcha", "#c5dc8b", "#223d12", "#d1471f", "c", 1.4, 0.6], ["Graphite", "#1b1b1f", "#d8d4cf", "#ffb52e", "b", 1, 2.4]] },
    "mirror-ball": { bg: "#54189a", ink: "#ffe4f6", ac: "#ffd02e", names: ["Room", "Text and left lamp", "Right lamp"], effect: ["Spots", 1], looks: [
      ["Ballroom", "#7a1f2b", "#ffe9c9", "#ffb454", "s", 0.5, 1.5], ["Roller rink", "#0b4fc2", "#dffcff", "#ff5cb3", "c", 1.7, 0.7], ["Basement", "#1c3b2f", "#eaffd9", "#8dff4a", "b", 1, 2]] },
    "sand-plate": { bg: "#0a5c52", ink: "#ffe3a3", ac: "#ff8b5e", names: ["Background", "Sand and text", "Jumping sand"], map: { "#06302b": "bg-55" }, effect: ["Shaking", 1], looks: [
      ["Salt pan", "#30415f", "#f2f6ff", "#7fd6ff", "s", 0.6, 0.6], ["Rust", "#a8371f", "#ffe9d1", "#ffc13d", "c", 1.4, 1.6], ["Pollen", "#3c1d4f", "#fff25c", "#ff7ac2", "b", 1, 1.2]] },
    "marble-paper": { bg: "#bcd8f2", ink: "#10223f", ac: "#f0442e", names: ["Background", "Text and dark paint", "Main paint"], effect: ["Comb", 1], looks: [
      ["Endpaper", "#ead2b5", "#4a1220", "#b3272d", "s", 0.7, 1.6], ["Oil slick", "#17181f", "#c8f7ff", "#7b4dff", "c", 1.4, 0.7], ["Gelato", "#ffc7dc", "#2a3a8f", "#ff6f5e", "b", 1, 1.3]] },
  };

  const FONTS = {
    o: { t: "Original" },
    c: { t: "Condensed", css: '"Archivo"', wd: "62%", ls: "-.025em" },
    b: { t: "Quirky", css: '"Bricolage Grotesque"', ls: "-.045em", fs: ".9", load: "Bricolage+Grotesque:wght@400..800" },
    s: { t: "Serif", css: '"Playfair Display"', ls: "-.03em", fs: ".9" },
    i: { t: "Thin serif", css: '"Instrument Serif"', wt: "400", ls: "-.03em" },
  };

  const root = document.documentElement;
  const id = location.pathname.split("/").pop().replace(/\.html$/, "");
  const piece = PIECES[id];
  const SM = (window.SM = {
    speed: 1,
    a: piece ? piece.effect[1] : 1,
    on: false, // true when any look but the first is showing
    k: (v) => (SM.speed === 1 ? v : 1 - Math.pow(1 - v, SM.speed)),
    ms: (v) => v / SM.speed,
    c: (h) => h,
  });
  if (!piece) return;

  /* ---- colour ---- */
  const list = (v) => (v ? [].concat(v) : []);
  const full = (h) => (h.length === 4 ? "#" + [...h.slice(1)].map((c) => c + c).join("") : h).toLowerCase();
  const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
  const hex = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
  const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const gam = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055);
  const lum = (h) => rgb(h).reduce((s, v, i) => s + lin(v) * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function toLch(h) {
    const [r, g, b] = rgb(h).map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
  }
  function fromLch([L, C, H]) {
    for (; ; C *= 0.92) { // less colour until the screen can show it
      const A = C * Math.cos(H);
      const B = C * Math.sin(H);
      const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
      const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
      const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
      const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
      if (C < 0.002 || c.every((v) => v > -0.002 && v < 1.002)) return hex(c.map(gam));
    }
  }

  /* ---- the page's own <style>: hang its colours and headline fonts on variables, once ---- */
  const base = { bg: full(list(piece.bg)[0]), ink: piece.ink && full(list(piece.ink)[0]), ac: piece.ac && full(list(piece.ac)[0]) };
  const part = {};
  for (const p of ["bg", "ink", "ac"]) list(piece[p]).forEach((h) => (part[full(h)] = `var(--sm-${p}, ${full(h)})`));
  const kept = list(piece.keep);
  const follow = (rule) => {
    if (rule === "on") return "var(--sm-on)";
    if (rule === "mid") return "color-mix(in srgb, var(--sm-ink), var(--sm-ac))";
    if (part[rule]) return part[rule];
    let m = /^line(\d+)$/.exec(rule);
    if (m) return `color-mix(in srgb, var(--sm-bg) ${m[1]}%, var(--sm-ink))`;
    m = /^(\w+)([-+])(\d+)$/.exec(rule);
    return m ? `color-mix(in srgb, var(--sm-${m[1]}) ${m[3]}%, ${m[2] === "-" ? "#000" : "#fff"})` : `var(--sm-${rule})`;
  };
  function colour(h) {
    if (piece.map?.[h]) return follow(piece.map[h]);
    if (part[h]) return part[h];
    if (kept.includes(h) || h === "#ffffff" || h === "#000000" || !base.ink) return null;
    // a tone between background and text keeps its place between the new ones
    const [a, b, c] = [rgb(base.bg), rgb(base.ink), rgb(h)];
    const d = b.map((v, i) => v - a[i]);
    const t = Math.max(0, Math.min(1, d.reduce((s, v, i) => s + v * (c[i] - a[i]), 0) / d.reduce((s, v) => s + v * v, 0)));
    if (Math.hypot(...c.map((v, i) => v - a[i] - d[i] * t)) > 30) return null;
    return `color-mix(in srgb, var(--sm-ink) ${(t * 100).toFixed(1)}%, var(--sm-bg))`;
  }
  let ready = false;
  function prepare() {
    if (ready) return;
    ready = true;
    const style = document.querySelector("head style");
    const isInk = (v) => /var\(--ink\)/.test(v) || (/#[0-9a-f]{3,6}/i.test(v) && part[full(/#[0-9a-f]{3,6}/i.exec(v)[0])]?.includes("--sm-ink"));
    style.textContent = style.textContent.replace(/\{([^{}]*)\}/g, (_, body) => {
      // dark text on a white button: turn both, or neither can be read
      const own = /(?:^|[;\s])color:\s*([^;]+)/.exec(body);
      if (own && isInk(own[1]) && !piece.map?.["#ffffff"]) body = body.replace(/(background(?:-color)?:\s*)#fff(?:fff)?\b/i, "$1var(--sm-bg)");
      if (!piece.noFont) {
        let big = false;
        body = body.replace(/font:([^;"]*)"([^"]+)"/g, (all, head, fam) => {
          const px = [...head.matchAll(/([\d.]+)px/g)].map((m) => +m[1]);
          if (px.length ? Math.max(...px) < 26 : !/v[wh]|cqw|var\(/.test(head)) return all; // small text keeps its letters
          big = true;
          head = head.replace(/^(\s*)(\d00)\b/, "$1var(--sm-wt, $2)").replace(/(\s)([\d.]+(?:px|v[wh]|cqw)|(?:clamp|min|calc)\(.*\)|var\(--fs\))(\/|\s)/, "$1calc($2 * var(--sm-fs, 1))$3");
          return `font:${head}var(--sm-font, "${fam}")`;
        });
        body = body.replace(/font-size:\s*([^;]+)/g, (all, v) => {
          const px = [...v.matchAll(/([\d.]+)px/g)].map((m) => +m[1]);
          return /v[wh]/.test(v) && (!px.length || Math.max(...px) >= 26) ? `font-size: calc(${v.trim()} * var(--sm-fs, 1))` : all;
        });
        if (big) {
          body = body.replace(/letter-spacing:\s*([^;]+)/, "letter-spacing: var(--sm-ls, $1)");
          body = /font-stretch:/.test(body) ? body.replace(/font-stretch:\s*([^;]+)/, "font-stretch: var(--sm-wd, $1)") : `${body.replace(/[;\s]*$/, "")}; font-stretch: var(--sm-wd, normal); `;
          body = `${body.replace(/[;\s]*$/, "")}; font-feature-settings: var(--sm-ff, normal); `;
        }
      }
      body = body.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, (h, at) => (/var\(--sm-\w+, $/.test(body.slice(0, at)) ? h : colour(full(h)) || h));
      body = body.replace(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*[,/]\s*([\d.]+)\s*\)/g, (all, r, g, b, a) => {
        const c = colour(hex([+r, +g, +b]));
        return c ? `color-mix(in srgb, ${c} ${(a * 100).toFixed(1)}%, transparent)` : all;
      });
      return `{${body}}`;
    });
    const more = document.createElement("style");
    more.id = "sm-more";
    document.head.appendChild(more);
  }

  /* ---- speed: CSS transitions and Web Animations follow without the piece knowing ---- */
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (...args) {
    const a = animate.apply(this, args);
    if (SM.speed !== 1) a.playbackRate = SM.speed;
    return a;
  };
  const pace = (e) => {
    if (SM.speed === 1 || e.target === host) return;
    e.target.getAnimations({ subtree: true }).forEach((a) => { if (a.transitionProperty || a.animationName) a.playbackRate = SM.speed; });
  };
  document.addEventListener("transitionrun", pace, true);
  document.addEventListener("animationstart", pace, true);

  /* ---- state ---- */
  const [effectName, effectBase] = piece.effect;
  const looks = [["Original", base.bg, base.ink || "", base.ac || "", "o", 1, effectBase], ...piece.looks].map(([t, bg, ink, ac, font, speed, a]) => ({ t, bg, ink, ac, font, speed, a }));
  const store = `sm-look:${id}`;
  const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v || "");
  const num = (v, lo, hi, d) => (v !== null && v !== "" && isFinite(v) ? Math.max(lo, Math.min(hi, +v)) : d);
  function clean(o) {
    const d = looks[0];
    return {
      t: "Custom", bg: isHex(o.bg) ? o.bg : d.bg, ink: d.ink && (isHex(o.ink) ? o.ink : d.ink), ac: d.ac && (isHex(o.ac) ? o.ac : d.ac),
      font: FONTS[o.font] && !piece.noFont ? o.font : "o", speed: num(o.speed ?? null, 0.3, 2.5, 1), a: num(o.a ?? null, 0, 3, d.a),
    };
  }
  let mine = null;
  try { mine = JSON.parse(localStorage.getItem(store)); } catch {}
  if (mine) mine = clean(mine);
  let at = 0; // 0 to 3 ready looks, 4 custom
  const query = new URLSearchParams(location.search);
  if (query.get("look") === "custom") {
    const h = (k) => query.get(k) && `#${query.get(k)}`;
    mine = clean({ bg: h("bg"), ink: h("ink"), ac: h("ac"), font: query.get("font"), speed: query.get("speed"), a: query.get("effect") });
    at = 4;
  } else at = Math.round(num(query.get("look"), 1, 4, 1)) - 1;

  function address() {
    const u = new URL(location.href);
    for (const k of ["look", "bg", "ink", "ac", "font", "speed", "effect"]) u.searchParams.delete(k);
    if (at === 4) {
      u.searchParams.set("look", "custom");
      for (const k of ["bg", "ink", "ac"]) if (mine[k]) u.searchParams.set(k, mine[k].slice(1));
      u.searchParams.set("font", mine.font);
      u.searchParams.set("speed", mine.speed);
      u.searchParams.set("effect", mine.a);
    } else if (at) u.searchParams.set("look", at + 1);
    return u.href;
  }

  let quiet = 0;
  function apply() {
    const l = at === 4 ? mine : looks[at];
    const css = root.style;
    SM.on = at > 0;
    SM.speed = l.speed;
    SM.a = l.a;
    if (at) prepare();
    const set = (k, v) => (v ? css.setProperty(k, v) : css.removeProperty(k));
    const f = FONTS[at ? l.font : "o"];
    for (const p of ["bg", "ink", "ac"]) { set(`--sm-${p}`, at && l[p]); SM[p] = l[p]; }
    const [lo, hi] = l.ink && lum(l.ink) > lum(l.bg) ? [l.bg, l.ink] : [l.ink || "#000000", l.bg];
    set("--sm-light", at && hi);
    set("--sm-dark", at && lo);
    set("--sm-on", at && l.ac && (contrast(l.ac, "#111111") > contrast(l.ac, "#ffffff") ? "#111111" : "#ffffff"));
    set("--sm-font", f.css);
    set("--sm-wd", f.wd);
    set("--sm-wt", f.wt);
    set("--sm-ls", f.ls);
    set("--sm-fs", f.fs);
    set("--sm-ff", f.css && '"lnum"');
    set("--sm-a", SM.a !== 1 && String(SM.a));
    if (f.load && !document.getElementById(`sm-${l.font}`)) {
      const k = document.createElement("link");
      k.id = `sm-${l.font}`;
      k.rel = "stylesheet";
      k.href = `https://fonts.googleapis.com/css2?family=${f.load}&display=swap`;
      k.onload = () => document.fonts.load(`800 40px ${f.css}`).then(settle, settle);
      document.head.appendChild(k);
    }
    const more = document.getElementById("sm-more");
    if (more) more.textContent = at ? piece.css || "" : "";

    // scene colours turn with the background, and swap light for dark when the text does
    const [, c0, h0] = toLch(base.bg);
    const [, c1, h1] = toLch(l.bg);
    const turn = c0 > 0.012 && c1 > 0.012 ? h1 - h0 : c1 > 0.012 ? h1 - 1.5 : 0;
    const swap = base.ink && lum(base.bg) > lum(base.ink) !== lum(l.bg) > lum(l.ink);
    SM.c = at ? (h) => { const [L, C, H] = toLch(h); return fromLch([swap ? 1.08 - L : L, C, H + turn]); } : (h) => h;

    if (booted) {
      dispatchEvent(new Event("sm:change"));
      clearTimeout(quiet);
      quiet = setTimeout(settle, 60);
    }
  }
  const settle = () => dispatchEvent(new Event("resize")); // pieces measure themselves again
  let booted = false;
  function save() {
    history.replaceState(history.state, "", address());
    if (mine) try { localStorage.setItem(store, JSON.stringify(mine)); } catch {}
  }

  /* ---- panel ---- */
  const host = document.createElement("div");
  host.id = "sm-looks";
  host.style.cssText = "position:fixed;inset:0;z-index:2147483000;pointer-events:none";
  const ui = host.attachShadow({ mode: "open" });
  const names = piece.names || ["Background", "Text", "Accent"];
  const inputs = ["bg", "ink", "ac"].filter((k) => base[k]).map((k, i) => `<label class="ink"><input type="color" data-k="${k}" /><span>${names[["bg", "ink", "ac"].indexOf(k)]}</span></label>`).join("");
  ui.innerHTML = `<style>
    :host { font: 500 15px/1.3 "Archivo", system-ui, sans-serif; color: #161616; -webkit-text-size-adjust: 100%; }
    * { box-sizing: border-box; }
    button, input { font: inherit; color: inherit; letter-spacing: normal; }
    [hidden] { display: none !important; }
    :focus-visible { outline: 3px solid #1f5fff; outline-offset: 2px; }
    .open { position: absolute; right: 0; top: var(--tab, 50%); transform: translateY(-50%); pointer-events: auto; width: 44px; height: 92px; padding: 0; border: 0; border-radius: 10px 0 0 10px; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.14); cursor: pointer; display: grid; place-items: center; }
    .open span { writing-mode: vertical-rl; font-weight: 600; }
    .open:hover { background: #161616; color: #fff; }
    .panel { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); width: 304px; max-height: calc(100% - 24px); overflow: auto; overscroll-behavior: contain; pointer-events: auto; background: #fff; border-radius: 12px; box-shadow: 0 0 0 1px rgba(0,0,0,.12), 0 18px 50px -12px rgba(0,0,0,.45); padding: 8px 14px 14px; }
    .top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
    .top h2 { margin: 0; font-size: 18px; font-weight: 700; }
    .top button { min-width: 44px; min-height: 44px; margin-right: -10px; border: 0; background: none; cursor: pointer; font-weight: 600; }
    .top button:hover { text-decoration: underline; }
    .looks button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 46px; padding: 0 10px; border: 0; border-radius: 8px; background: none; text-align: left; cursor: pointer; }
    .looks button:hover { background: #f0f0f0; }
    .looks button[aria-pressed="true"] { background: #161616; color: #fff; }
    .sw { display: flex; width: 54px; height: 26px; border-radius: 5px; overflow: hidden; box-shadow: 0 0 0 1px rgba(128,128,128,.5); flex: none; }
    .sw i { flex: 1; } .sw i:first-child { flex: 2; }
    .mine { padding: 12px 2px 0; display: grid; gap: 14px; }
    .row { display: flex; gap: 8px; }
    .ink { flex: 1; min-width: 0; display: grid; gap: 5px; font-size: 13px; cursor: pointer; }
    .ink input { width: 100%; height: 44px; padding: 0; border: 1px solid #bbb; border-radius: 8px; background: none; cursor: pointer; }
    .ink input::-webkit-color-swatch-wrapper { padding: 3px; } .ink input::-webkit-color-swatch { border: 0; border-radius: 5px; }
    .fonts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .fonts button { min-height: 44px; border: 1px solid #bbb; border-radius: 8px; background: none; cursor: pointer; font-size: 17px; }
    .fonts button[aria-pressed="true"] { border-color: #161616; box-shadow: inset 0 0 0 1px #161616; }
    .fonts button:last-child:nth-child(odd) { grid-column: 1 / -1; }
    .slide { display: grid; grid-template-columns: 1fr auto; font-size: 14px; }
    .slide input { grid-column: 1 / -1; width: 100%; height: 34px; margin: 0; accent-color: #161616; }
    .slide output { font-variant-numeric: tabular-nums; }
    .do button { flex: 1; min-height: 46px; border: 1px solid #161616; border-radius: 8px; background: none; cursor: pointer; font-weight: 600; }
    .do button:first-child { background: #161616; color: #fff; }
    .warn { margin: 0; font-size: 14px; color: #a01c00; }
    .link { width: 100%; height: 44px; border: 1px solid #bbb; border-radius: 8px; padding: 0 10px; }
    @media (max-width: 760px) and (orientation: portrait) {
      .panel { left: 0; right: 0; top: auto; bottom: 0; transform: none; width: auto; max-height: 48%; border-radius: 14px 14px 0 0; padding-bottom: max(14px, env(safe-area-inset-bottom)); }
      .looks { display: flex; gap: 6px; overflow-x: auto; margin: 0 -14px; padding: 2px 14px 4px; }
      .looks button { flex: none; width: auto; min-width: 84px; flex-direction: column; justify-content: center; gap: 6px; min-height: 68px; box-shadow: inset 0 0 0 1px #ddd; }
    }
    @media (max-height: 480px) { .open { height: 80px; } }
  </style>
  <button type="button" class="open" aria-expanded="false" aria-label="Looks: change colours, letters and motion"><span>Looks</span></button>
  <section class="panel" hidden aria-label="Looks">
    <div class="top"><h2>Looks</h2><button type="button" class="shut">Close</button></div>
    <div class="looks"></div>
    <div class="mine">
      <div class="row">${inputs}</div>
      <p class="warn" role="status" hidden>These colours are too close. The text will be hard to read.</p>
      ${piece.noFont ? "" : `<div class="fonts" role="group" aria-label="Headline letters">${Object.entries(FONTS).map(([k, f]) => `<button type="button" data-f="${k}" style='font-family:${f.css || "inherit"},sans-serif;font-stretch:${f.wd || "normal"}'>${f.t}</button>`).join("")}</div>`}
      <label class="slide"><span>Speed</span><output></output><input type="range" data-n="speed" min="0.3" max="2.5" step="0.1" /></label>
      <label class="slide"><span>${effectName}</span><output></output><input type="range" data-n="a" min="0" max="3" step="0.1" /></label>
      <div class="row do"><button type="button" class="copy">Copy link</button><button type="button" class="again">Start over</button></div>
      <input class="link" readonly hidden aria-label="Link to this look" />
    </div>
  </section>`;
  const $ = (s) => ui.querySelector(s);
  const all = (s) => [...ui.querySelectorAll(s)];
  const panel = $(".panel");

  function paint() {
    const now = at === 4 ? mine : looks[at];
    $(".looks").innerHTML || [...looks, { t: "Custom" }].forEach((l, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.innerHTML = `<span class="sw" aria-hidden="true"></span>${l.t}`;
      b.addEventListener("click", () => pick(i));
      $(".looks").appendChild(b);
    });
    all(".looks button").forEach((b, i) => {
      const l = i === 4 ? mine || now : looks[i];
      b.setAttribute("aria-pressed", i === at);
      b.firstChild.innerHTML = [l.bg, l.ink, l.ac].filter(Boolean).map((c) => `<i style="background:${c}"></i>`).join("");
    });
    $(".mine").hidden = at !== 4;
    if (at !== 4) return;
    all("[data-k]").forEach((i) => (i.value = mine[i.dataset.k]));
    all("[data-f]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === mine.font));
    all("[data-n]").forEach((i) => { i.value = mine[i.dataset.n]; i.previousElementSibling.textContent = (+i.value).toFixed(1); });
    $(".warn").hidden = !mine.ink || contrast(mine.bg, mine.ink) >= 3;
  }
  const show = () => { apply(); save(); paint(); };
  function pick(i) {
    if (i === 4 && !mine) mine = clean(looks[at]); // start from what is on screen
    at = i;
    $(".link").hidden = true;
    show();
    all(".looks button")[i].scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function open(on) {
    panel.hidden = !on;
    $(".open").hidden = on;
    $(".open").setAttribute("aria-expanded", on);
    (on ? all(".looks button")[at] : $(".open")).focus({ preventScroll: true });
  }
  $(".open").addEventListener("click", () => open(true));
  $(".shut").addEventListener("click", () => open(false));
  all("[data-k]").forEach((i) => i.addEventListener("input", () => { mine[i.dataset.k] = i.value; show(); }));
  all("[data-n]").forEach((i) => i.addEventListener("input", () => { mine[i.dataset.n] = +i.value; show(); }));
  all("[data-f]").forEach((b) => b.addEventListener("click", () => { mine.font = b.dataset.f; show(); }));
  $(".again").addEventListener("click", () => { mine = clean(looks[0]); show(); });
  $(".copy").addEventListener("click", async (e) => {
    try {
      await navigator.clipboard.writeText(address());
      e.target.textContent = "Copied";
      setTimeout(() => (e.target.textContent = "Copy link"), 1600);
    } catch { // no clipboard here: show the link to copy by hand
      const l = $(".link");
      l.hidden = false;
      l.value = address();
      l.focus();
      l.select();
    }
  });
  // the piece must not react to anything done in the panel
  for (const t of ["pointerdown", "pointermove", "pointerup", "pointerover", "mousedown", "mousemove", "click", "wheel", "touchstart", "touchmove", "keyup"]) host.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  host.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Escape" && !panel.hidden) open(false);
  });

  apply();
  paint();
  document.body.appendChild(host);
  booted = true;
  if (at) addEventListener("load", settle, { once: true });
})();

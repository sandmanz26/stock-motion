# Stock Motion

A collection of scroll and drag motion studies. Plain HTML, CSS and JavaScript, no build step.

| # | Piece | Technique |
|---|-------|-----------|
| 01 | [Letter Reveal](pieces/letter-reveal.html) | Outlined serif "S" with depth draws in, fills with a photo (SVG `clipPath` on text), then zooms into its thickest stroke until the photo is a full-screen hero with a slider. |
| 02 | [Word Index](pieces/word-index.html) | Big-type project list. The active title turns to ink, its photo slides in behind it, and letters over the photo invert (`mix-blend-mode: difference` clipped to the card). List/Grid toggle. |
| 03 | [Connected Stories](pieces/connected-stories.html) | Archive photos float with parallax around a central story, joined by curved SVG lines. Scrolling walks a timeline and lights up each photo. |
| 04 | [Drift Portfolio](pieces/drift-portfolio.html) | Project images drift on a 3D diagonal (`perspective`, `rotateX/Y`) and bend with scroll speed. A centred project list, details, colour swatches and a rolling counter (`mix-blend-mode: difference`) follow the scroll. |
| 05 | [Drag Canvas](pieces/drag-canvas.html) | Endless wall of illustrated portraits with drag, inertia, wheel and arrow keys (recycled tile pool, so it never runs out). View switcher: Grid, List with hover preview, Gallery (native scroll-snap). Search dims non-matching tiles. |
| 06 | [Curved Carousel](pieces/curved-carousel.html) | Cards sliced into strips and set on the inside of a CSS 3D cylinder, viewed from off-axis so the sides bend toward you. Drag/swipe/wheel/arrow keys with snapping, moving floor grid, Featured/Full toggle. |
| 07 | [Gallery Room](pieces/gallery-room.html) | Camera stands inside a CSS 3D box lined with stills on all six faces. Drag, pointer, wheel or arrow keys to look around; the still nearest your line of sight lights up and drives the centred title. Optional ambient pad (Web Audio) on click. |
| 08 | [Name Wheel](pieces/name-wheel.html) | Client names placed on the rim of a wheel whose hub is off-screen left; scroll turns it. Active name sharpens, others dim and blur; details swap on the right. Pointer-following glow and grain. |
| 09 | [Middle Progress](pieces/middle-progress.html) | Sticky full-screen sections that wipe up (`clip-path`) with a slow zoom. A line across the middle of the viewport is the progress bar, with section ticks, rolling number and label, accent-coloured tag, headline and catalogue card. |
| 10 | [Folder Stack](pieces/folder-stack.html) | Photo wall with per-column parallax. Scrolling flies each photo on an arc into a folder, then the front flap closes (`rotateX`). The filed stack has pointer parallax. |
| 11 | [Intro Loader](pieces/intro-loader.html) | Counter tied to real image loading, photos flicking through a small window that opens into the hero (`clip-path: inset`). Replay button; skipped for reduced motion. |
| 12 | [Footer Reveal](pieces/footer-reveal.html) | Sticky footer uncovered by the page above it. SVG block letters grow with scroll (`scaleY`) and widen near the pointer (`flex-grow`), with an idle wave on touch. |
| 13 | [Curtain Menu](pieces/curtain-menu.html) | Overlay of staggered `scaleY` strips, links rising from a mask, scramble on hover, picture wipe (`clip-path`) that follows list direction. Escape closes. |
| 14 | [Stacked Cards](pieces/stacked-cards.html) | `position: sticky` cards; depth from scroll sets scale, tilt and brightness of the ones below. Image parallax inside each card. |
| 15 | [Speed Marquee](pieces/speed-marquee.html) | Looping rows with drag and wheel momentum; speed drives `skewX`. Pause button, and starts paused for reduced motion. |
| 16 | [Side Track](pieces/side-track.html) | Pinned horizontal scroll, one pixel for one pixel. SVG road drawn with `stroke-dashoffset`, a dot riding it, and image parallax. |
| 17 | [Image Trail](pieces/image-trail.html) | Recycled pool of images dropped along the pointer path (Web Animations), headline in `mix-blend-mode: difference`. Idle loop when untouched; static layout for reduced motion. |
| 18 | [Page Shift](pieces/page-shift.html) | Shared-element transition from grid to page and back, with a wipe between pages. Uses the History API, so links and Back work. |
| 19 | [Ripple Pool](pieces/ripple-pool.html) | WebGL shader bent by a small height-field water simulation. The title is drawn into the water. Pools change with a spreading ring. Plain photo if WebGL is missing. |
| 20 | [Layer Lift](pieces/layer-lift.html) | Sticky scroll through seven cut-out layers: they separate, take turns in focus with a background colour each, then restack with a squash. Plain list for reduced motion. |
| 21 | [Day Dial](pieces/day-dial.html) | Four matching photos blended by hour. Drag, wheel or arrow keys turn a 24-hour dial (`role="slider"`). A CSS mask puts the clock behind the house. |
| 22 | [Fruit Toss](pieces/fruit-toss.html) | Small position-based physics solver (no library): circles with gravity, stacking, rolling and throwing, plus a crate with solid sides. Buttons add fruit without dragging. |
| 23 | [Fold Map](pieces/fold-map.html) | Seven CSS 3D panels chained at their creases, with paper backs and angle-based shading. Drag, wheel, keys or buttons; it always rests on a crease and follows the open edge on phones. |
| 24 | [Dark Room](pieces/dark-room.html) | Press and hold (pointer, touch, Space or Enter). `invert` + `brightness` + `invert` darkens shadows first, like a real print; `mix-blend-mode: multiply` makes the red light. |
| 25 | [Seed Wave](pieces/seed-wave.html) | Looping row of CSS 3D packets placed on a sine wave; the centred one turns to face you and flips. Curved month ruler. Drag with throw, wheel, keys, or click any packet or month. |
| 26 | [Foil Deck](pieces/foil-deck.html) | Card fan laid out on an arc, 3D flip, pointer tilt and a foil layer (`mix-blend-mode: color-dodge`) that slides with it. Riffle shuffle between draws; no card twice in a row. |
| 27 | [Type Stretch](pieces/type-stretch.html) | Selection box with nine handles driving a variable font: box width is solved to the `wdth` axis, height to size, slider to weight. Handles also work with arrow keys. |
| 28 | [Letter Hunt](pieces/letter-hunt.html) | Word search built to fit the screen: lines snap to eight directions, letters turn and step aside for the pointer, found words flip and release a fruit. Full keyboard play. |
| 29 | [Late Lamps](pieces/late-lamps.html) | WebGL shader that walks from each pixel to three draggable lamps to find soft shadows, plus a red film glow and grain that changes 12 times a second. Lamps are real buttons. Plain lettering if WebGL is missing. |
| 30 | [Poster Peel](pieces/poster-peel.html) | Paper fold from any corner: the fold line is halfway between the corner and the pointer, `clip-path` cuts the sheet and a reflection matrix draws its back. Tap, drag, arrow keys or the programme list. |
| 31 | [Twist Tower](pieces/twist-tower.html) | A square tower of stretched letters in 48 spring-linked rings on a canvas: turn one end and the twist travels to the other. Drag, tap, arrow keys. |
| 32 | [Tile Turn](pieces/tile-turn.html) | Picture cut into about 66 tiles that flip in a wave from the point you touch, each tipping away from it. Tiles rise under the mouse. |
| 33 | [String Song](pieces/string-song.html) | Ten strings that catch, bend and swing, with plucked sound made in the browser. Several fingers, keys 1 to 0, a built-in tune, and repeat of your own. |
| 34 | [Torch Walk](pieces/torch-walk.html) | Dark picture with a masked bright copy that follows the pointer. Seven animals to find; the light grows while it is held still, and the view walks when the torch nears an edge. |
| 35 | [Flick Book](pieces/flick-book.html) | Thirty-six sprung CSS 3D leaves with drawings on both sides, made in code. Drag, throw, wheel, tap or keys. Bound at the top on narrow screens. |
| 36 | [Block Guess](pieces/block-guess.html) | Photo as a quadtree of average colours on a canvas: each block crossed splits in four. Four answers, seven photos, scored by blocks used. |
| 37 | [Clock Choir](pieces/clock-choir.html) | Twenty-four clocks with motor-like hands that draw the real time in four cities, lean toward the pointer, and spin out from a tap. |
| 38 | [Dust Shapes](pieces/dust-shapes.html) | About 11,000 grains sampled on 3D shapes, brushed aside on screen and sprung back. Drag to turn; shapes pour into each other. |
| 39 | [Mirror Ball](pieces/mirror-ball.html) | Every tile reflects each lamp onto the wall with real mirror maths. Spin with inertia, zoom by wheel, pinch or slider, three lamps. |
| 40 | [Sand Plate](pieces/sand-plate.html) | Chladni figures: grains hop by how hard the plate shakes at that spot and settle on the still lines. Pitch slider, pour more sand, optional tone. |
| 41 | [Marble Paper](pieces/marble-paper.html) | Paint as polygons: a drop pushes the others outward and keeps their area, a comb drags them. Saves the sheet as a PNG. |

## Looks

Every piece has a **Looks** tab with four ready looks and a fifth, **Custom**, where you choose the colours, headline letters, speed and the strength of the main effect. The first look is the piece as it was made.

- The look is kept in the address: `?look=2`, or `?look=custom&bg=ffc2e2&ink=5a0a3c&ac=ffab5c&font=s&speed=1.3&effect=2`. **Copy link** in the panel gives that address. The browser also remembers your last Custom look for each piece.
- It all lives in `assets/js/variants.js`. The `PIECES` table at the top holds the colours, looks and effect name of each piece.
- When you copy a piece into a client site, copy `variants.js` with it: the piece reads its speed and effect strength from there. To ship one fixed look without the tab, remove the `document.body.appendChild(host)` line and open the page with that look's address.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

Images in `assets/img` were generated for this collection. Brands and projects shown are fictional.

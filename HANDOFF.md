# Handoff

Last updated: 2026-12-26

## State

- Forty-one pieces plus the collection page. Plain HTML, CSS and JavaScript, no build step. See `README.md` for the list.
- Every page adapts to phones (portrait and landscape), tablets and small laptops. For pieces 01 to 09, the desktop layout at 1440x900 was compared before and after and did not change beyond animation timing.

## Responsive rules

- Fixes sit at the end of each piece's `<style>`, under `/* responsive */`. Add new small-screen rules there.
- Pieces 01 to 09 were checked at 320x568, 390x844, 844x390, 820x1180 and 1100x720; pieces 10 to 30 at 320x568, 390x844, 844x390 and 1440x900. All 41 were then checked again for errors and sideways overflow at those sizes plus 820x1180. All in Chromium with touch emulation. Not checked on real phones or in Safari.
- Full-screen stages use `100dvh` on small screens so the mobile address bar does not hide the bottom controls.
- `connected-stories.js` has separate photo positions for portrait screens (`tall`).
- `drift-portfolio` uses its small-screen layout up to 1200px. The width is set in both the CSS and the JS (`mobile`), so change them together.

## Looks (variants)

- `assets/js/variants.js` loads before each piece's own script and adds the Looks tab: Original, three more ready looks, and Custom. It is one shared file, so a change there reaches every piece.
- Original touches nothing on the page. Compared with the version before looks existed, 24 of the first 27 pieces were pixel-identical at 1440x900 with reduced motion; Drift Portfolio, Gallery Room and Name Wheel keep moving, so their screenshots differ slightly from run to run.
- For the other looks, the page's inline `<style>` is rewritten once so its colours and headline fonts hang on `--sm-*` variables. Colours between background and text keep their place between the new ones.
- Pieces use `SM.k()`, `SM.ms()`, `SM.speed` and `SM.a` for motion and `SM.c()` for scene colours. CSS transitions and Web Animations follow the speed without extra code.
- A new piece needs a row in the `PIECES` table, the script tag, and `SM.a` in its main effect. Without a row the tab does not appear.
- Custom changes colours, headline letters, speed and effect. It does not change copy or pictures.
- Poster Peel changes the letters around the posters, not on them. In Late Lamps the bulb colours turn with the wall.
- Type Stretch has no letter choice (it needs Archivo's width axis). Image Trail has no text colour (its headline inverts the background).

## Images

- Forty photos were generated with Higgsfield for pieces 10, 11, 12, 13, 15 and 18, using 22 of the 40 credits the owner allowed on 2026-12-25. Prefixes: `fw` field work, `ho` hotel, `dye` cloth, `wr` homeware, `nm` night market, `pr` prints.
- Fifteen more were made for pieces 19 to 21, using 9.5 credits (31.5 of the 40 in total). Prefixes: `rp` pools, `ll` sandwich layers (blue background removed), `dd` house. `dd-mask.webp` marks everything in front of the sky and must stay the same size and position as the `dd` photos.
- Seven more were made for pieces 22 and 23, using 3.75 credits (35.25 of the 40 in total). Prefixes: `fr` fruit, `fm` map. Dark Room reuses the `fw` photos.
- Two sheets were made for pieces 25 and 26 and cut into 20 pictures, using 1.5 credits (36.75 of the 40 in total). Prefixes: `sw` seeds, `fd` cards.
- One picture was made for piece 34 (`tw-forest`), about 0.75 credits by our tally: 39 of the 40 in total. The eye positions in `torch-walk.js` belong to that picture. Block Guess reuses `word`, `pr`, `nm`, `fw` and `ho` photos; pieces 35 and 37 to 41 are drawn in code. The `th-*` files are screenshots of those pieces for the collection page.
- One sheet was made for piece 32 and cut into four pictures (`tt`). It cost about 0.75 credits by our tally: 38.25 of the 40 in total. Twist Tower and String Song have no pictures.
- One sheet was made for piece 30 and cut into six posters, using 0.75 credits (37.5 of the 40 in total). Prefix: `pp`. Letter Hunt reuses the `fr` fruit; Late Lamps has no pictures.
- They are resized WebP, 760 to 1800 px wide. Pieces 01 to 09, 14, 16 and 17 keep their earlier images.

## Awwwards nominees

The browser and curl still cannot open `www.awwwards.com` itself (connection reset, page status 502). A web-fetch agent can read many of its pages as text, with some 503 errors, and that gives the address of each live site.

On 2026-12-26 the owner allowed six live sites and they were opened in Chromium: `discarchive.art`, `playback.design`, `monopo.paris`, `www.itsmarga.me` and `www.latentfilm.com` worked; `spark.ethanchiu.io` needs WebGPU and showed only its fallback page. Pieces 25 to 30 start from what was seen there. Later the same day `monopo.paris` answered with a browser check, so piece 30 relies on the first visit. For pieces 10 to 24 only titles were read.

| Piece | Starting idea | Nominee pages that list it |
|---|---|---|
| 10 Folder Stack | "Image grid into folder" parallax | [Slate](https://www.awwwards.com/sites/slate) |
| 11 Intro Loader | Preloader into homepage | [fitlab](https://www.awwwards.com/sites/fitlab-1), [Viki Studio](https://www.awwwards.com/sites/viki-studio), [Immersive Personal Portfolio](https://www.awwwards.com/sites/immersive-personal-portfolio) |
| 12 Footer Reveal | Footer motion | [fitlab](https://www.awwwards.com/sites/fitlab-1) |

| 13 Curtain Menu | Full-screen menu, scramble on hover | [Klmnko](https://www.awwwards.com/sites/klmnko) |
| 14 Stacked Cards | Service cards stacking on scroll | [Oaksun Studio element](https://www.awwwards.com/inspiration/service-cards-stacking-scroll-animation-oaksun-studio) |
| 15 Speed Marquee | Scroll marquee, draggable marquee | [Chetwoods](https://www.awwwards.com/sites/chetwoods), [Oaksun Studio element](https://www.awwwards.com/inspiration/silky-smooth-marquee-scroll-oaksun-studio) |
| 16 Side Track | Horizontal scroll | [Klmnko](https://www.awwwards.com/sites/klmnko), [Iertqa](https://www.awwwards.com/sites/iertqa) |
| 17 Image Trail | Cursor image trail | [Charlotte Beaude element](https://www.awwwards.com/inspiration/charlotte-beaude-cursor-trail-effect) |
| 18 Page Shift | Page transition | [The Performance Lab element](https://www.awwwards.com/inspiration/page-transition-the-performance-lab) |

| 22 Fruit Toss | Physics objects you drag and throw | [Jean-Cédrik Dorelas element](https://www.awwwards.com/inspiration/physics-skills-you-can-drag-and-throw-jean-cedrik-dorelas), [Falling Filters element](https://www.awwwards.com/inspiration/filter-selection-digital-fans) |
| 23 Fold Map | 3D folding, drag to reveal | ["Typography With 3D Folding Effect" in Hot Right Now](https://www.awwwards.com/awwwards/collections/hot-right-now/), [Go Love Yourself element](https://www.awwwards.com/inspiration/go-love-yourself-drag-to-reveal) |
| 24 Dark Room | Press and hold | [Cowboy Bikes element](https://www.awwwards.com/inspiration/cowboys-u-s-launch-press-and-hold-interaction), [Press and hold to discover the team](https://www.awwwards.com/inspiration/press-and-hold-to-discover-the-team) |

| 25 Seed Wave | 3D objects in a wave over a year ruler (seen live) | [DISC™](https://www.awwwards.com/sites/disctm-3d-cd-archive), nominee 2026-12-22 |
| 26 Foil Deck | Stack of hologram cards (seen live) | [Playback 2026](https://www.awwwards.com/sites/playback-2026), nominee 2026-12-23 |
| 27 Type Stretch | Word inside a design selection box (seen live) | [Marga Navarro element](https://www.awwwards.com/inspiration/hover-trails-and-mask-reveal-on-cursor-move-marga-navarro) |
| 28 Letter Hunt | Field of letters that turn near the pointer and can be selected (seen live on the About page) | [Marga Navarro element](https://www.awwwards.com/inspiration/hover-trails-and-mask-reveal-on-cursor-move-marga-navarro) |
| 29 Late Lamps | Film glow and moving grain around bright light (seen live) | Latent, `www.latentfilm.com` |
| 30 Poster Peel | Tilted sheet of paper that slides away over colour (seen live); the peeling itself is our own | Monopo Paris, `monopo.paris` |
| 31 Twist Tower | Kinetic type with a twist distortion (title and tags read, no live site); the tower and dragging are our own | [Element](https://www.awwwards.com/inspiration/kinetic-type-with-twist-distortion) |
| 32 Tile Turn | Interactive 3D grid (title and tags read, site not opened); the flipping wave is our own | [Denys Loveiko element](https://www.awwwards.com/inspiration/interactive-3d-grid-illustrations-menu) |
| 33 String Song | No source site: our own idea | – |
| 34 Torch Walk | Flashlight cursor (title and tags read, site not opened) | [Moooi Paper Play](https://www.awwwards.com/inspiration/moooi-paper-play-webgl-cursor-interaction), [Matcha Cartel](https://www.awwwards.com/inspiration/flashlight-interaction-matcha-cartel) |
| 35 Flick Book | Page flip (title and tags read, site not opened) | [Seasoned](https://www.awwwards.com/inspiration/page-flip-seasoned) |
| 36 Block Guess | Pixelated transition (title and tags read, site not opened) | [TELETECH](https://www.awwwards.com/inspiration/pixelated-transition-teletech) |
| 37 Clock Choir | Rotating timepiece (title and tags read, site not opened) | [WRK-ACF-01](https://www.awwwards.com/inspiration/rotating-timepi-ece-wrk-acf-01) |
| 38 Dust Shapes | Point cloud that reacts to the mouse (title and tags read, site not opened) | [Amaterasu](https://www.awwwards.com/inspiration/webgl-point-cloud-mouse-effect-amaterasu) |
| 39 Mirror Ball | Click and drag to spin, scroll to zoom (title and tags read, site not opened) | [Mirrorball](https://www.awwwards.com/inspiration/click-and-drag-to-spin-scroll-to-zoom-mirrorball) |
| 40 Sand Plate | Chladni patterns (title and tags read, site not opened) | [Chladni, A Geometry of Sound](https://www.awwwards.com/sites/chladni-a-geometry-of-sound) |
| 41 Marble Paper | Fluid that follows the mouse (title and tags read, site not opened) | [House of Dreamers](https://www.awwwards.com/inspiration/mouse-move-fluid-effect-house-of-dreamers) |

For pieces 34 to 41 only the Awwwards title or listing was read. What each piece does with the idea is our own.

Pieces 19 to 21 are our own ideas and do not start from a nominee.

"Element" links are Awwwards inspiration entries, not confirmed nominees.

The motion, layout, copy and code in these pieces are our own; they do not reproduce those sites.

## Next

- To study another nominee, get its live address with a web-fetch agent, then ask the owner to allow that exact host.
- Rebuild techniques only. Do not copy a site's code, brand or assets.
- Each new piece needs: `pieces/<name>.html`, `assets/js/<name>.js`, a row in `index.html` and `README.md`, a row in `PIECES` in `assets/js/variants.js`, and an updated count in the `claude:search` description.
- Do not change existing pieces while adding new ones.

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

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

Images in `assets/img` were generated for this collection. Brands and projects shown are fictional.

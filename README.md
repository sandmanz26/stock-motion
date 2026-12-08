# Stock Motion

A collection of scroll-driven motion studies. Plain HTML, CSS and JavaScript, no build step.

| # | Piece | Technique |
|---|-------|-----------|
| 01 | [Letter Reveal](pieces/letter-reveal.html) | Outlined serif "S" with depth draws in, fills with a photo (SVG `clipPath` on text), then zooms into its thickest stroke until the photo is a full-screen hero with a slider. |
| 02 | [Word Index](pieces/word-index.html) | Big-type project list. The active title turns to ink, its photo slides in behind it, and letters over the photo invert (`mix-blend-mode: difference` clipped to the card). List/Grid toggle. |
| 03 | [Connected Stories](pieces/connected-stories.html) | Archive photos float with parallax around a central story, joined by curved SVG lines. Scrolling walks a timeline and lights up each photo. |

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

Images in `assets/img` were generated for this collection. Brands and projects shown are fictional.

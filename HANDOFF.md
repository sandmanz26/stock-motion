# Handoff

Last updated: 2026-12-25

## State

- Twelve pieces plus the collection page. Plain HTML, CSS and JavaScript, no build step. See `README.md` for the list.
- Every page adapts to phones (portrait and landscape), tablets and small laptops. For pieces 01 to 09, the desktop layout at 1440x900 was compared before and after and did not change beyond animation timing.

## Responsive rules

- Fixes sit at the end of each piece's `<style>`, under `/* responsive */`. Add new small-screen rules there.
- Pieces 01 to 09 were checked at 320x568, 390x844, 844x390, 820x1180 and 1100x720; pieces 10 to 12 at 320x568, 390x844, 844x390 and 1440x900. All in Chromium with touch emulation. Not checked on real phones or in Safari.
- Full-screen stages use `100dvh` on small screens so the mobile address bar does not hide the bottom controls.
- `connected-stories.js` has separate photo positions for portrait screens (`tall`).
- `drift-portfolio` uses its small-screen layout up to 1200px. The width is set in both the CSS and the JS (`mobile`), so change them together.

## Awwwards nominees

The live sites have **not** been seen yet. `www.awwwards.com` was added to the environment's allowed hosts, but connections from the browser and curl were still cut off during the TLS handshake (page status 502). Only element titles, read through web search, were available.

| Piece | Starting idea | Nominee pages that list it |
|---|---|---|
| 10 Folder Stack | "Image grid into folder" parallax | [Slate](https://www.awwwards.com/sites/slate) |
| 11 Intro Loader | Preloader into homepage | [fitlab](https://www.awwwards.com/sites/fitlab-1), [Viki Studio](https://www.awwwards.com/sites/viki-studio), [Immersive Personal Portfolio](https://www.awwwards.com/sites/immersive-personal-portfolio) |
| 12 Footer Reveal | Footer motion | [fitlab](https://www.awwwards.com/sites/fitlab-1) |

The motion, layout, copy and code in these pieces are our own; they do not reproduce those sites.

## Next

- Open the nominees' homepages once they are reachable (each site's own domain must be allowed too, or use a browser on a computer), then compare and add more pieces.
- Rebuild techniques only. Do not copy a site's code, brand or assets.
- Each new piece needs: `pieces/<name>.html`, `assets/js/<name>.js`, a row in `index.html` and `README.md`, and an updated count in the `claude:search` description.
- Do not change existing pieces while adding new ones.

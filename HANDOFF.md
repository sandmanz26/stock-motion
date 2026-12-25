# Handoff

Last updated: 2026-12-25

## State

- Nine pieces plus the collection page. Plain HTML, CSS and JavaScript, no build step. See `README.md` for the list.
- Every page now adapts to phones (portrait and landscape), tablets and small laptops. The desktop layout at 1440x900 was compared before and after and did not change beyond animation timing.

## Responsive rules

- Fixes sit at the end of each piece's `<style>`, under `/* responsive */`. Add new small-screen rules there.
- Checked at 320x568, 390x844, 844x390, 820x1180 and 1100x720 in Chromium with touch emulation. Not checked on real phones or in Safari.
- Full-screen stages use `100dvh` on small screens so the mobile address bar does not hide the bottom controls.
- `connected-stories.js` has separate photo positions for portrait screens (`tall`).
- `drift-portfolio` uses its small-screen layout up to 1200px. The width is set in both the CSS and the JS (`mobile`), so change them together.

## Next: motion ideas from Awwwards nominees

- Goal: open several current nominees, study the motion on their homepages, and add pieces 10 onward.
- Status: not started. The cloud environment's network blocks `www.awwwards.com`; the nominees' own domains need allowing too.
- Rebuild the technique only. Use our own layout, copy and images; do not copy a site's code, brand or assets.
- Each new piece needs: `pieces/<name>.html`, `assets/js/<name>.js`, a row in `index.html` and `README.md`, and an updated count in the `claude:search` description.
- Do not change the existing nine pieces while adding new ones.

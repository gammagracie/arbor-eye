<!-- Handoff, 2026-12-23, Grace; chat: "mobile exploration"; made in a cloud coding session -->
# Handoff, 2026-12-23

Everything below is on `main` at commit `42a6a73` or later. Nothing is uncommitted. `SITE-STATE.md` has a dated line for every change and is the fuller record.

Site: https://gammagracie.github.io/arbor-eye/

## How this work was done

- Edits go straight to `main` (Grace's call). No pull requests.
- No mention of the tool that wrote the code anywhere in files or commits.
- Each file made in a chat carries the chat's name and where it was made, in a comment.
- Every change gets a line in `SITE-STATE.md`.
- GitHub Pages takes a minute or two to publish and browsers hold pages for up to 10 minutes. Give Grace a `?v=N` link after each push.
- The `.dc.html` pages need React and Babel from unpkg to render. For local screenshots, route `https://unpkg.com/**` to local npm copies in Playwright.
- "Mobile only" requests apply to `mobile-exploration.html` unless Grace says otherwise.

## Mobile Exploration (`mobile-exploration.html`)

One self-contained page, hash routed, dark and light, linked from More.

- Screens: `#ned`, `#tree`, `#process`, `#studio`, `#contact`, `#index`, `#gallery`, `#work`, `#series`, `#grid`.
- Header and menu match the original mobile site (83px header, 13px caps menu, Dark / Light row).
- Header gradient is the mobile homepage's own (`home-panel.css`, 74% black over 24% of the height), as its own element `.scrim`.
- Gallery, artwork, series and grid screens use 16px side margins. The others use 24px.
- Gallery backdrop: pans slowly without stopping (24.6s a pass, alternating), changes at once on a move with a 0.25s crossfade, thumbnail stands in until the large image loads.
- Expand opens the site's zoom view (`zoom-view.js`).
- Series list: no title, rows share the height evenly, Back to the Gallery at the foot, last two lines 2px apart.
- Upright next-work thumbnail: no white box, 80px tall.
- Gallery V2 (`#gallery_V2`): details top right under Grid. Gallery V3 (`#gallery_V3`): details bottom right. Both right-aligned, View full work under the thumbnail. Neither is linked from More.

## Homepage

- `index.html` is now Home Hover 2. The one before is `index122326.html` (on More).
- Hover text (desktop): series line 14px in a box, title 5px smaller than the trials, no View this work, a 3px 25% glow on the words. Clicking the painting opens the work. Same on `home-hover-2.html` and `home-flash.html`.
- Flash from Ned's photo: 0.48s up, 1.65s off (`home-drift.js`), on every page that has it.
- `home-flash.html` (on More): the flash whitens the whole page, holds 0.18s, then everything comes back in 0.22s.
- Mobile intro: the Tree of Life and wordmark sit at 45% of the height, not 50%, on every page that loads `home-panel.css`. Keep it that way.

## Detail and buy pages (`Gallery.dc.html`, and the copy in `darker/`)

- Buy pages: no Custom frame option.
- Desktop back and next: the square boxed arrows, 43.7px, 14px apart. Right edge under the last letter of "Email to enquire about this piece", bottom edge on the magnify icon's. Placed by a script at the end of the file. Under 1024px unchanged (50px squares).

## About (`About.dc.html`, and the copy in `darker/`)

- Process and Studio, desktop: glass arrows back beside the dots (class `keep-arrow`, excepted in `nav-index.css?v=33`).
- Studio slide 2: the two photos swapped. The hidden third photo is `aria-hidden` so its description no longer shows over the slide.

## Open items

- Grace was still tuning the detail page arrow size. 43.7px is nearly the 44px she earlier called too big. Not yet confirmed.
- Nothing was checked on the live site or a real phone. All testing was in a local Chromium.
- Several late pushes were not rendered at all: the 3px hover glow, the 0.22s Flash fade, the 38px and 43.7px arrow sizes.
- Confirm with Ned the "certificate of authenticity" and "limited edition prints" wording on the mobile artwork screen, and the medium line.
- Phones and tablets: Process and Studio have no arrows beside the dots.
- The mobile contact sheet image predates the Gallery work and is out of date.
- The merged branch `mobile-exploration` can be deleted.
- `home-flash.html`, `home-hover-2.html` and `index122326.html` are copies of `index.html`. Remake or re-sync them when the homepage changes.

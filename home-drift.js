// (2026-12-09, Grace) Desktop homepage trials after the phone homepage, each a copy of index.html plus this script (data-mode):
//   home-desk-1.html (1), home-desk-1a.html (1a), home-desk-2.html (2), home-desk-2a.html (2a). Not linked; noindex.
// Desktop only (1024px and wider, with a mouse); phones and tablets keep the homepage as it is.
//  1: after the intro, the framed painting slowly zooms in and pans across for 8s, then fades to the next work in the thumbnail
//     line-up (the tray moves on with it), round all nine, until the visitor uses a thumbnail, an arrow, a key or the scroll wheel.
//     Hovering the painting holds it and shows its series, title and tagline; a click opens the work.
//  1a: (2026-12-11, Grace) as 1, but the zoom spreads the painting out of its frame to the full width, from the line under the
//     header to the foot of the screen: 1.5s framed, 2.2s spreading out, 8s panning, 2.2s back into the frame, then the next work.
//  2: (2026-12-11, Grace) full screen under the header, the paint edge to edge (no paper, no frame), from the first moment: the
//     intro over the first work, then each work moves for 8s and fades into the next. The thumbnails over its foot (lifted to sit
//     on the screen); a thumbnail or an arrow key brings that work up. It never goes back into the framed painting. A click opens the work.
//  2a: (2026-12-11, Grace) as 2, but the painting runs to the top of the screen behind the header, which is the phone's: white logo,
//     white search icon, white menu icon (no nav words, no bag), a menu that opens under it; the thumbnails at 90%, black
//     shading behind both, the movement at 75% of 2's speed.
//  2b: (2026-12-16, Grace; home-desk-2b.html) as 2a, but the header is the homepage's own nav (GALLERY, ABOUT, CONTACT, INDEX, search, bag)
//     in white in place of the menu icon, the logo at 120%, and a deeper shading behind them. Once the Tree of Life has gone, moving the
//     pointer over the painting brings up its series, title and "View this work", as a tap does on the phone homepage; the painting keeps moving, and
//     the type goes 2.5s after the pointer rests (not while it is on the button) or when it leaves the painting.
//  3: (later on 2026-12-11, Grace) as 1, but the paper stays still: only the painted area moves, inside its own edges (zooming in
//     slowly and panning to one side, the other side next time), for 8s, then the next work fades in.
//     (2026-12-16, Grace) one straight, finely textured edge for every painting (assets/home-h4/frame/window.png) and one still paper
//     (frame/paper.webp), from the first moment; both made by _incoming/smooth-edge-2026-12-16/make_edge.py.
//  3a: (2026-12-16, Grace; home-desk-3a.html) as 3 without the paper: the painting fills the whole box, out to where the paper's edges were, and
//     moves as on the phone homepage (its whole height first, then growing 1.18x while it pans across, 24.6s a work).
//  4: (2026-12-16, Grace; home-desk-4.html) as 3a, opening on the Contact page's photo of Ned at his window: it fades in, fills the box, zooms in slowly
//     for about 6s (4s at first), lightens part way and crossfades into the painting (it used to flash to white); then 3a's opening (Brilliance, the Tree of Life, the logo) and the rest, as they are.
//  4a: (2026-12-18, Grace; home-desk-4a.html) as 4, but no flash: at about 5.3s the photo's slow zoom quickens into a push towards the window as
//     it fades, and Brilliance comes in over it, a little large, settling into the box (about 1s), then moves on as 3a.
//  4b: (2026-12-18, Grace; home-desk-4b.html) as 4, but the slow zoom heads for Ned's easel at his mouth; Brilliance fades in there very gradually, about the
//     easel's size (whole only once it fills the box), then the zoom gathers speed and carries it, easing, out to fill the box, where it moves on as 3a.
// Everything here is drawn in its own layer on top of the page (the homepage redraws its own painting link, so nothing is put inside it).
(() => {
  if (!matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches) return;
  const MODE = (document.currentScript.dataset.mode || '1').toLowerCase();
  const PAGEFLASH = document.currentScript.dataset.flash === 'page'; let pageFl = null;   // (2026-12-23, Grace; home-flash.html) the flash whitens the whole page, nav and thumbnails too
  const NAV = MODE === '2b', TOP = MODE === '2a' || NAV, FULL = MODE === '2' || TOP, SPREAD = MODE === '1a', INNER = MODE === '3', NED = /^4/.test(MODE), N4A = MODE === '4a', N4B = MODE === '4b', BARE = MODE === '3a' || NED, BOX = INNER || BARE;
  // (since 2026-12-21, Grace) the homepage: once Ned's photo has turned into Brilliance, the logo (on any page, in the same tab) opens it straight on Brilliance;
  // a new visit or a refresh still opens on the photo, and so does home-desk-4.html
  const SKEY = 'ae-ned-seen', HOME = MODE === '4' && !/home-desk/.test(location.pathname);
  const KEEP = HOME;   // (since 2026-12-21, Grace) the homepage and Home Hover 1-3: the painting keeps moving, and the works keep changing, while the pointer rests on it
  const SEEN = HOME && (() => { try { const n = performance.getEntriesByType('navigation')[0];
    const kept = sessionStorage.getItem('ae-home-back') === '1'; sessionStorage.removeItem('ae-home-back');
    return sessionStorage.getItem(SKEY) === '1' && (kept || (!!n && (n.type === 'back_forward' || (n.type === 'navigate' && !!document.referrer && new URL(document.referrer).origin === location.origin)))); } catch (e) { return false; } })();
  // (since 2026-12-28, Grace) Ned's photo and the Tree of Life only on the first load; back from any page of the site (a link, the logo, the browser's Back): ARBOR & EYE over
  // Brilliance, then the paintings go on. A page the browser had kept as it was starts that way too
  if (HOME) addEventListener('pageshow', e => { if (e.persisted) { try { sessionStorage.setItem('ae-home-back', '1'); } catch (x) {} location.reload(); } });
  const ARTS = [
    ['Brilliance', 'brilliance', 'Series 4 · Select', 'Light reveals what was always there.', [0.118, 0.878, 0.170, 0.830]],
    ['Symbiosis', 'symbiosis', 'Series 3 · Core', 'Distinct forms exist through mutual relationships.', [0.120, 0.883, 0.188, 0.818]],
    ['Emergence', 'emergence', 'Series 3 · Core', 'Variation gives rise to complexity.', [0.117, 0.882, 0.172, 0.828]],
    ['Script', 'script', 'Series 3 · Core', 'Repeated strokes form a visual language.', [0.118, 0.882, 0.177, 0.828]],
    ['Habitat', 'habitat', 'Series 3 · Core', 'Living forms establish a shared environment.', [0.122, 0.882, 0.177, 0.823]],
    ['Chamber', 'chamber', 'Series 3 · Core', 'Defined spaces establish internal relationships.', [0.122, 0.877, 0.185, 0.823]],
    ['Affinity', 'affinity', 'Series 3 · Core', 'Related forms create a unified field.', [0.117, 0.880, 0.175, 0.833]],
    ['Conduit', 'conduit', 'Series 3 · Core', 'Pathways connect a shared structure.', [0.108, 0.892, 0.163, 0.823]],
    ['Upwelling', 'upwelling', 'Series 3 · Core', 'Parallel forms organize a living field.', [0.075, 0.927, 0.090, 0.900]]];
  const SLOW = TOP ? 1 / 0.75 : 1;   // 2a: 75% of the speed
  const N = ARTS.length, HOLD = 8000 * SLOW, XFADE = FULL ? 1800 : 1200, MORPH = 2200, FRAMED = 1500, INTRO = 13000, ZOOM = 1.6, GROW = 1.2, INSET = 0.012;
  const EASE = 'cubic-bezier(0.3, 0.12, 0.7, 0.88)', SOFT = 'cubic-bezier(0.45, 0, 0.25, 1)';
  const src = k => 'assets/home-h4/' + ARTS[k][1] + '.jpg';
  const root = document.documentElement;
  root.classList.add('hd-m' + MODE); if (NAV) root.classList.add('hd-m2a'); if (BARE) root.classList.add('hd-m3', 'hd-m3a');   // 2b has all of 2a but its header, 3a all of 3 but its paper
  const css = document.createElement('style');
  css.textContent = `
  [data-rail] { z-index: 30; }
  html.hd-full [data-rail] { translate: 0 var(--hd-lift, 0px); }
  [data-rail] { transition: opacity 0.5s ease, translate 1s cubic-bezier(0.45, 0, 0.25, 1) !important; }
  .hd-fs { position: fixed; inset: 0; z-index: 25; pointer-events: none; }
  .hd-hit { position: absolute; left: 0; right: 0; bottom: 0; cursor: pointer; pointer-events: auto; }
  .hd-ly { position: absolute; inset: 0; overflow: hidden; }
  /* 3 and 3a: the box (its shadow, and 3's paper) and the opening are drawn here; the homepage's own framed painting stays hidden under them */
  html.hd-m3 main section > a { opacity: 0 !important; }
  .hd-box { position: absolute; box-shadow: 0 6px 16px rgba(20,20,20,0.175); background: center / 100% 100% no-repeat; }
  html.hd-m3 .hd-intro .tr { height: 46%; transform: translateX(25px); transition-duration: 1.6s; }
  html.hd-m3 .hd-intro .w { position: absolute; width: 45.45%; padding: 2.69% 2.14%; background: none; line-height: 0; opacity: 0; filter: none; transition: opacity 0.9s cubic-bezier(0.45, 0, 0.55, 1); }
  /* (since 2026-12-21, Grace) the panel as light as the phone's (9.75% black, was 24%), 30px wider on each side, its two side edges fading out softly */
  html.hd-m3 .hd-intro .w::before { content: ''; position: absolute; top: 0; bottom: 0; left: -30px; right: -30px; background: linear-gradient(to right, rgba(0,0,0,0), rgba(0,0,0,0.0265) 24px, rgba(0,0,0,0.071) 48px, rgba(0,0,0,0.0975) 76px, rgba(0,0,0,0.0975) calc(100% - 76px), rgba(0,0,0,0.071) calc(100% - 48px), rgba(0,0,0,0.0265) calc(100% - 24px), rgba(0,0,0,0)); }
  html.hd-m3 .hd-intro .w img { position: relative; width: 100%; opacity: 1; filter: drop-shadow(0 0.1vw 0.35vw rgba(0,0,0,0.55)); }
  .hd-ly img { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; filter: saturate(1.12); will-change: transform; user-select: none; -webkit-user-drag: none; }
  .hd-info { position: absolute; z-index: 3; padding: 90px 4% 4%; box-sizing: border-box; background: linear-gradient(to top, rgba(10,10,10,0.55), rgba(10,10,10,0.28) 55%, rgba(10,10,10,0)); color: #FDFDFB; opacity: 0; transition: opacity 0.5s ease; pointer-events: none; text-align: left; }
  .hd-info.show { opacity: 1; }
  /* 3: (later on 2026-12-11, Grace) the hover type as on the phone homepage: centred over the whole painting on a light tint, the
     series, the title in spaced capitals, no tagline, an outlined "View this work" */
  html:is(.hd-m3, .hd-m2b) .hd-info { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 10%; background: rgba(10,10,10,0.16); text-shadow: 0 1px 14px rgba(0,0,0,0.45); transition-duration: 0.6s; }
  html:is(.hd-m3, .hd-m2b) .hd-info .k { margin: 0; font-size: 11px; letter-spacing: 0.2em; }
  html:is(.hd-m3, .hd-m2b) .hd-info .t { margin: 14px 0 0; font-size: clamp(34px, 4vw, 58px); line-height: 1.05; letter-spacing: 0.12em; text-transform: uppercase; }
  html:is(.hd-m3, .hd-m2b) .hd-info .d { display: none; }
  html:is(.hd-m3, .hd-m2b) .hd-info .v { margin-top: 26px; padding: 11px 20px; border: 1px solid rgba(255,255,255,0.9); border-bottom-width: 1px; font-size: 11px; letter-spacing: 0.18em; text-shadow: none; background: rgba(0,0,0,0.12); }
  .hd-info .k { margin: 0 0 8px; font-size: calc(11px * var(--fs)); letter-spacing: 0.22em; text-transform: uppercase; }
  .hd-info .t { margin: 0; font-family: 'EB Garamond', Georgia, serif; font-weight: 400; font-size: calc(34px * var(--fs)); line-height: 1.1; }
  .hd-info .d { margin: 8px 0 14px; font-size: calc(14px * var(--fs)); line-height: 1.45; opacity: 0.92; }
  .hd-info .v { display: inline-block; font-size: calc(11px * var(--fs)); letter-spacing: 0.18em; text-transform: uppercase; border-bottom: 1px solid rgba(253,253,251,0.7); padding-bottom: 3px; }
  .hd-intro { position: absolute; left: 0; right: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
  .hd-intro img { position: absolute; transition: opacity 3.2s cubic-bezier(0.4, 0, 0.6, 1); opacity: 0; }
  .hd-intro .w { width: min(46vw, 900px); transition-duration: 1.8s; filter: drop-shadow(rgba(0,0,0,0.55) 0 0.1vw 0.35vw); }
  /* 2 and 2a: only this script's intro (the homepage's own one stays hidden under it, so the Tree of Life is drawn once) */
  html.hd-m2 main section > a > img[src*="arbor-mark-white"], html.hd-m2a main section > a > img[src*="arbor-mark-white"],
  html.hd-m2 main section > a > span[aria-hidden], html.hd-m2a main section > a > span[aria-hidden] { display: none !important; }
  /* (2026-12-15, Grace) the framed painting under the full-screen one never shows (it stays in the page, for the keyboard and for its measurements) */
  html.hd-m2 main section > a, html.hd-m2a main section > a { opacity: 0 !important; }
  /* 2a: the phone's header over the painting */
  html.hd-m2a:not(.hd-m2b) header nav, html.hd-m2a:not(.hd-m2b) header a[aria-label="Cart"] { display: none !important; }
  html.hd-m2a header { transition: background-color 0.3s ease; }
  html.hd-m2a.hd-go:not(.hd-menu) header { background: transparent !important; border-bottom-color: transparent !important; }
  /* (2026-12-15, Grace) black shading at the top, behind the header, and at the bottom, behind the thumbnails */
  .hd-grad { position: absolute; inset: 0; z-index: 1; pointer-events: none; opacity: 0; transition: opacity 0.9s ease; background: linear-gradient(rgba(0,0,0,0.72), rgba(0,0,0,0.42) 45%, rgba(0,0,0,0.12) 80%, rgba(0,0,0,0)) top / 100% 25vh no-repeat, linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.46) 45%, rgba(0,0,0,0.13) 80%, rgba(0,0,0,0)) bottom / 100% 36vh no-repeat; }
  html.hd-go .hd-grad { opacity: 1; } html.hd-m2a .hd-grad { inset: -8px; }
  .hd-back { position: absolute; inset: -8px; background: #1c1b19; opacity: 0; } html.hd-dark .hd-back { opacity: 1; }
  html.hd-m3a .hd-box { box-shadow: 0 6px 22px rgba(20,20,20,0.36); }   /* (2026-12-16, Grace) twice the homepage's: beside the dark paint, without the pale paper, the same glow hardly showed */
  html.hd-m3a.hd-dark .hd-box { background-color: #1c1b19; }
  /* 4: Ned's photo over the box, and the white it flashes to; the thumbnails wait for the paintings */
  html.hd-m4:not(.hd-dark) .hd-box { background-color: #fff; } html.hd-m4:not(.hd-go) [data-rail] { pointer-events: none !important; } html.hd-m4:not(.hd-go) .hd-hit { cursor: default; }
  .hd-ned { position: absolute; overflow: hidden; background: #fff; opacity: 0; z-index: 2; }
  .hd-ned img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 46% 50%; transform-origin: 45% 30%; will-change: transform; }
  .hd-ned i { position: absolute; inset: 0; background: #fff; opacity: 0; }
  .hd-hit { z-index: 2; } .hd-intro { z-index: 3; }
  html.hd-m2a.hd-go:not(.hd-menu) header a[aria-label="Arbor & Eye"] img { filter: brightness(0) invert(1) drop-shadow(0 1px 6px rgba(0,0,0,0.35)); }
  html.hd-m2a.hd-go:not(.hd-menu) header [data-search-open] { color: #fff !important; filter: drop-shadow(0 1px 4px rgba(0,0,0,0.4)); }
  /* (2026-12-15, Grace) the search and menu icons larger, and everything in the header level with the middle of the logo's letters */
  html.hd-m2a:not(.hd-m2b) header > div { align-items: center !important; }
  html.hd-m2a:not(.hd-m2b) header [data-search-open], html.hd-m2a .hd-burger { transform: translateY(var(--hd-mid, 0px)) !important; }
  html.hd-m2a:not(.hd-m2b) header [data-search-open] svg { width: 27px !important; height: 27px !important; transform: none !important; }
  .hd-burger { border: none; background: transparent; padding: 8px 0 8px 8px; cursor: pointer; display: grid; gap: 8px; position: relative; }
  .hd-burger span { display: block; width: 34px; height: 2px; background: #141414; transition: transform 0.25s ease, opacity 0.2s ease, background-color 0.3s ease; }
  html.hd-go:not(.hd-menu) .hd-burger { filter: drop-shadow(0 1px 4px rgba(0,0,0,0.4)); }
  html.hd-go:not(.hd-menu) .hd-burger span { background: #fff; }
  html.hd-menu .hd-burger span:nth-child(1) { transform: translateY(10px) rotate(45deg); }
  html.hd-menu .hd-burger span:nth-child(2) { opacity: 0; }
  html.hd-menu .hd-burger span:nth-child(3) { transform: translateY(-10px) rotate(-45deg); }
  .hd-menu-panel { position: fixed; left: 0; right: 0; top: var(--header-h); bottom: 0; z-index: 29; background: #FDFDFB; display: grid; align-content: start; padding: 8px var(--side-pad) 20px; font-size: calc(13px * var(--fs)); letter-spacing: 0.16em; text-transform: uppercase; opacity: 0; visibility: hidden; transition: opacity 0.3s ease, visibility 0.3s; }
  .hd-menu-panel a { padding: 28px 0; border-bottom: 1px solid #F0EDE7; }
  html.hd-menu .hd-menu-panel { opacity: 1; visibility: visible; }
  html.hd-menu header { border-bottom-color: #E7E4DE !important; }
  html.hd-menu [data-rail] { opacity: 0 !important; pointer-events: none; }
  html.hd-m2b .hd-info { inset: -8px; } html.hd-m2b .hd-info.show .v { pointer-events: auto; cursor: pointer; }
  html.hd-m2b .hd-info .v { color: #fff; transition: background-color 0.3s ease, color 0.3s ease; } html.hd-m2b .hd-info .v:hover { background: #fff; color: #141414; }
  /* 2b: the homepage's nav in white, the logo 120% of 2a's (150%, then 80% of that, later on 2026-12-16; grown down and to the right from the same corner), the shading behind them deeper */
  html.hd-m2b header { background: transparent !important; border-bottom-color: transparent !important; }
  html.hd-m2b header a[aria-label="Arbor & Eye"] > img { width: 259.72px !important; height: 70.66px !important; }
  html.hd-m2b header > div > div { translate: 0 var(--hd-mid, 0px); }
  html.hd-m2b header nav a, html.hd-m2b header a[aria-label="Cart"] { transition: color 0.3s ease, opacity 0.3s ease; }
  html.hd-m2b.hd-go header nav a, html.hd-m2b.hd-go header a[aria-label="Cart"] { color: #fff !important; }
  html.hd-m2b.hd-go header nav a, html.hd-m2b.hd-go header nav a::after { text-shadow: 0 1px 5px rgba(0,0,0,0.55); }
  html.hd-m2b.hd-go header a[aria-label="Cart"] { filter: drop-shadow(0 1px 4px rgba(0,0,0,0.4)); }
  html.hd-m2b.hd-go header a[aria-label="Cart"] > span { background: #fff !important; color: #141414 !important; }
  html.hd-m2b header nav a:hover, html.hd-m2b header [data-search-open]:hover, html.hd-m2b header a[aria-label="Cart"]:hover { opacity: 0.7; }
  html.hd-m2b .hd-grad { background: linear-gradient(rgba(0,0,0,0.78), rgba(0,0,0,0.6) 40%, rgba(0,0,0,0.22) 75%, rgba(0,0,0,0)) top / 100% max(27vh, 230px) no-repeat, linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.46) 45%, rgba(0,0,0,0.13) 80%, rgba(0,0,0,0)) bottom / 100% 36vh no-repeat; }
  /* 2a: (2026-12-15, Grace) the thumbnails at 90%, whole on hover, with the paper's grain showing on their edges */
  html.hd-m2a [data-rail] button[aria-label^="Show"] { opacity: 0.9 !important; transition: opacity 0.35s ease; }
  html.hd-m2a [data-rail] button[aria-label^="Show"]:hover { opacity: 1 !important; }
  html.hd-m2a [data-rail] [data-tip] { color: #FDFDFB !important; text-shadow: 0 1px 6px rgba(0,0,0,0.6); }
  html.hd-m2a [data-rail] button[aria-label^="Show"] > span { isolation: isolate; }
  html.hd-m2a [data-rail] button[aria-label^="Show"] > span::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: url(uploads/paper-grain-thumb.jpg) center / cover no-repeat; mix-blend-mode: multiply; opacity: 0.6; }
  html.hd-m2a [data-rail] button[aria-label$="artwork"] { color: #fff !important; filter: drop-shadow(0 1px 4px rgba(0,0,0,0.45)); }`;
  document.head.appendChild(css);

  let fs, hit, infoEl, cur = 0, lives = [], hoverHold = false, stopped = false, cycleId = 0;
  const frameA = () => document.querySelector('main section > a');   // looked up each time: the homepage replaces it
  const box = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const dcIndex = () => { const a = frameA(), t = decodeURIComponent(((a && a.getAttribute('href')) || '').split('#')[1] || ''); const k = ARTS.findIndex(x => x[0] === t); return k < 0 ? cur : k; };
  const dcStep = d => dispatchEvent(new KeyboardEvent('keydown', { key: d < 0 ? 'ArrowLeft' : 'ArrowRight' }));   // the homepage's own step: the tray moves on
  const sync = k => { let g = 0; while (dcIndex() !== k && g++ < N) dcStep(1); };

  // poses: where the scan sits on the screen. The scan is drawn at the frame's size (R) and scaled.
  //  frame: the scan filling the frame; zoom: ZOOM x, its view at one side of the paint; full: the paint covering box F
  const pFrame = R => ({ x: R.x, y: R.y, s: 1 });
  function pZoom(R, k, side) {
    const [l, r, t, b] = ARTS[k][4], v = 1 / ZOOM, vx = side > 0 ? r - v - INSET : l + INSET, vy = (t + b) / 2 - v / 2;
    return { x: R.x - Math.max(0, Math.min(1 - v, vx)) * ZOOM * R.w, y: R.y - Math.max(0, Math.min(1 - v, vy)) * ZOOM * R.h, s: ZOOM };
  }
  function pFull(R, F, k, grow, side) {
    const [l0, r0, t0, b0] = ARTS[k][4], l = l0 + INSET, r = r0 - INSET, t = t0 + INSET, b = b0 - INSET;
    const s = Math.max(F.w / ((r - l) * R.w), F.h / ((b - t) * R.h)) * grow, pw = (r - l) * R.w * s, cx = (l + r) / 2 * R.w * s, cy = (t + b) / 2 * R.h * s;
    const shift = side * Math.max(0, (pw - F.w) / 2);
    return { x: F.x + F.w / 2 - cx - shift, y: F.y + F.h / 2 - cy, s };
  }
  // 3 and 3a: the solid paint in each scan, inside its rough edge (left, right, top, bottom; make_edge.py), and 3's window in the paper. TRIM goes
  // a little further in, past most of the thin outlines painted round the edge, so the edges look alike from work to work
  const SOLID = [[0.056, 0.922, 0.085, 0.913], [0.051, 0.954, 0.085, 0.917], [0.059, 0.920, 0.086, 0.918], [0.049, 0.951, 0.087, 0.907],
    [0.046, 0.953, 0.084, 0.914], [0.047, 0.954, 0.083, 0.914], [0.049, 0.949, 0.087, 0.907], [0.052, 0.942, 0.086, 0.919], [0.065, 0.950, 0.099, 0.893]];
  const WIN = [0.0400, 0.9600, 0.0715, 0.9285], TRIM = 0.010;
  function pBox(R, F, k, grow, side) {
    const [l0, r0, t0, b0] = SOLID[k], l = l0 + TRIM, r = r0 - TRIM, t = t0 + TRIM, b = b0 - TRIM;
    const s = Math.max(F.w / ((r - l) * R.w), F.h / ((b - t) * R.h)) * grow, shift = side * Math.max(0, ((r - l) * R.w * s - F.w) / 2);
    return { x: F.x + F.w / 2 - (l + r) / 2 * R.w * s - shift, y: F.y + F.h / 2 - (t + b) / 2 * R.h * s, s };
  }
  // (2026-12-16, Grace: a thin white line blinked at the window's edge) on scaled screens the moving paint's outer pixels can round a hair short of the
  // window. 2, 2a and 2b run it BLEED px past the window's edges, uncut there, with a dark sheet behind (.hd-back), so nothing white can show
  const BLEED = 8, wide = F => { const y = TOP ? BLEED : 0; return { x: F.x - BLEED, y: F.y - y, w: F.w + 2 * BLEED, h: F.h + BLEED + y }; };
  const tf = p => `translate(${p.x}px, ${p.y}px) scale(${p.s})`;
  const clipR = R => `inset(${R.y}px ${innerWidth - R.x - R.w}px ${innerHeight - R.y - R.h}px ${R.x}px)`;
  const clipF = F => `inset(${F.y}px 0px 0px 0px)`;
  function geo() { const hb = TOP ? 0 : document.querySelector('header').getBoundingClientRect().bottom;
    const R = box(frameA()); if (BOX) { const x = Math.round(R.x), y = Math.round(R.y); R.w = Math.round(R.x + R.w) - x; R.h = Math.round(R.y + R.h) - y; R.x = x; R.y = y; }   // whole pixels: the box's edge stays crisp
    return { R, F: { x: 0, y: hb, w: innerWidth, h: innerHeight - hb } }; }

  // one work's movement: keyframes for the scan (transform) and its window (clip), and how long. lead: extra time at the start.
  function moves(k, n, lead) {
    const { R, F } = geo(), side = n % 2 ? -1 : 1;
    if (FULL) { const d = HOLD + lead, G = wide(F); return { d, t: [{ transform: tf(pFull(R, G, k, 1, -side)), easing: EASE }, { transform: tf(pFull(R, G, k, GROW, side)) }], clip: TOP ? 'none' : `inset(${F.y}px -${BLEED}px -${BLEED}px)` }; }
    // 3 and 3a: the paint moves behind a window that stays still. up: how long the work stays; d: how long its whole move would take
    if (BOX) { const G = INNER ? { x: R.x + WIN[0] * R.w, y: R.y + WIN[2] * R.h, w: (WIN[1] - WIN[0]) * R.w, h: (WIN[3] - WIN[2]) * R.h } : R, clip = INNER ? 'none' : clipR(R);
      const up = INNER ? HOLD + lead : lead ? 23000 : 24600, d = INNER ? up : lead ? 40000 : 24600;
      return { d, up, t: [{ transform: tf(pBox(R, G, k, 1, -side)), easing: EASE }, { transform: tf(pBox(R, G, k, INNER ? 1.094 : 1.18, side)) }], clip }; }
    if (!SPREAD) { const d = HOLD + lead; return { d, t: [{ transform: tf(pFrame(R)), easing: EASE }, { transform: tf(pZoom(R, k, side)) }], c: [{ clipPath: clipR(R) }, { clipPath: clipR(R) }] }; }
    // 1a: framed, spreading out to the full width, panning, back into the frame
    const a = FRAMED + lead, d = a + MORPH + HOLD + MORPH, o1 = a / d, o2 = (a + MORPH) / d, o3 = (a + MORPH + HOLD) / d;
    const fr = tf(pFrame(R)), f0 = tf(pFull(R, F, k, 1, -side)), f1 = tf(pFull(R, F, k, GROW, side));
    return { d,
      t: [{ offset: 0, transform: fr }, { offset: o1, transform: fr, easing: SOFT }, { offset: o2, transform: f0, easing: EASE }, { offset: o3, transform: f1, easing: SOFT }, { offset: 1, transform: fr }],
      c: [{ offset: 0, clipPath: clipR(R) }, { offset: o1, clipPath: clipR(R), easing: SOFT }, { offset: o2, clipPath: clipF(F) }, { offset: o3, clipPath: clipF(F), easing: SOFT }, { offset: 1, clipPath: clipR(R) }] };
  }

  function layer(k, n, opacity, first) {
    const { R } = geo(), m = moves(k, n, 0);
    const ly = document.createElement('div'); ly.className = 'hd-ly'; ly.style.opacity = opacity; ly.style.clipPath = m.clip || m.c[0].clipPath; if (FULL) ly.style.overflow = 'visible';
    const im = document.createElement('img'); im.src = first && k === 0 ? 'assets/home-h4/first/brilliance.webp' : src(k); im.alt = ''; im.draggable = false;
    im.style.width = R.w + 'px'; im.style.height = R.h + 'px'; im.style.transform = m.t[0].transform;
    if (INNER) { const u = 'url(assets/home-h4/frame/window.png)', ps = `${R.x}px ${R.y}px`, sz = `${R.w}px ${R.h}px`;
      Object.assign(ly.style, { webkitMaskImage: u, maskImage: u, webkitMaskPosition: ps, maskPosition: ps, webkitMaskSize: sz, maskSize: sz, webkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }); }
    ly.appendChild(im); fs.insertBefore(ly, hit); ly.k = k; return ly;
  }
  const decoded = ly => { const im = ly.querySelector('img'); return (im.decode ? im.decode() : Promise.resolve()).catch(() => {}); };
  const layers = () => [...fs.querySelectorAll('.hd-ly')];
  const current = () => layers().pop();

  // ---------- the cycle: the current layer moves, then the next fades in over it ----------
  function play(ly, n, lead) {
    const m = moves(ly.k, n, lead), im = ly.querySelector('img');
    // (2026-12-15, Grace: no jumps) the work going out keeps its place and its movement under the one fading in; it used to spring back to its start here
    const opt = { duration: m.d, fill: 'forwards' };
    lives = [im.animate(m.t, opt)]; if (m.c) lives.push(ly.animate(m.c, opt));   // (a window that stays still is not animated)
    if (hoverHold && !KEEP) lives.forEach(a => a.pause());
    const id = cycleId;
    const next = () => { if (id === cycleId && !stopped) step(ly, n, (ly.k + 1) % N, true); };
    if (BOX) { const im2 = new Image(); im2.src = src((ly.k + 1) % N); im2.decode && im2.decode().catch(() => {});   // as 2, but timed by the movement itself, which a hover holds
      const mv = lives[0], wait = () => { if (id !== cycleId) return; const left = m.up - XFADE - (mv.currentTime || 0); if (left <= 0 && (!hoverHold || KEEP)) next(); else setTimeout(wait, Math.max(40, Math.min(250, left))); }; wait(); }
    else if (FULL) { const im2 = new Image(); im2.src = src((ly.k + 1) % N);   // the next one ready in time; it comes in while this one is still moving
      im2.decode && im2.decode().catch(() => {}); setTimeout(next, m.d - XFADE); }
    else lives[0].finished.then(next, () => {});
  }
  // bring work k up over the current one; tray: move the homepage's tray on with it
  function step(old, n, k, tray) {
    const id = ++cycleId, ly = layer(k, n + 1, 0);
    decoded(ly).then(() => (FULL || BOX) && new Promise(r => { ly.style.opacity = 0.001; requestAnimationFrame(() => requestAnimationFrame(r)); })).then(() => {   // (2, 2a and 3: drawn once, unseen, before it fades in)
      if (id !== cycleId) { ly.remove(); return; }
      cur = k; setInfo(k); if (tray) sync(k);
      ly.animate([{ opacity: 0 }, { opacity: 1 }], { duration: XFADE, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => { const L = layers(); L.slice(0, Math.max(0, L.indexOf(ly))).forEach(l => l.remove()); }, () => {});   // everything under it goes only once it is whole
      play(ly, n + 1, XFADE);
    });
  }

  // ---------- 1 and 1a: over the framed painting ----------
  function setInfo(k) {
    if (!infoEl) return; const tag = NAV ? `a tabindex="-1" href="Gallery.dc.html#${encodeURIComponent(ARTS[k][0])}"` : 'span';
    const put = () => { infoEl.innerHTML = `<p class="k">${ARTS[k][2]}</p><h2 class="t">${ARTS[k][0]}</h2><p class="d">${ARTS[k][3]}</p><${tag} class="v">View this work</${NAV ? 'a' : 'span'}>`; };
    // the words showing as the work changes: they fade over to the new ones with it
    if (!KEEP || !infoEl.classList.contains('show') || !infoEl.firstChild) return put();
    const all = (o, d) => [...infoEl.children].map(e => e.animate(o, { duration: d, easing: 'ease', fill: 'forwards' }));
    all([{ opacity: 1 }, { opacity: 0 }], 450)[0].finished.then(() => { if (cur !== k) return; put(); all([{ opacity: 0 }, { opacity: 1 }], 650); }, () => {});
  }
  function start1() {
    hit.style.display = 'none';   // clicks go to the page's own painting link
    infoEl = document.createElement('div'); infoEl.className = 'hd-info'; infoEl.setAttribute('aria-hidden', 'true'); fs.appendChild(infoEl);
    const { R } = geo(); Object.assign(infoEl.style, { left: R.x + 'px', top: R.y + R.h / 2 + 'px', width: R.w + 'px', height: R.h / 2 + 'px' });
    cur = dcIndex(); setInfo(cur);
    const ly = layer(cur, 0, 0);
    decoded(ly).then(() => { ly.style.opacity = 1; play(ly, 0, 0); });
    addEventListener('mousemove', e => {   // hover over the painting: hold the movement and show the info
      if (stopped) return; const a = frameA(), on = !!(a && a.contains(e.target));
      if (on === hoverHold) return; hoverHold = on; infoEl.classList.toggle('show', on);
      lives.forEach(x => on ? x.pause() : x.play());
    });
    const stop = e => { if (!e.isTrusted || stopped) return; stopped = true; cycleId++; lives.forEach(x => x.pause());
      fs.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease', fill: 'forwards' }).finished.then(() => fs.remove()); };
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-rail]')) stop(e); }, true);
    addEventListener('keydown', stop); addEventListener('wheel', stop, { passive: true });
    addEventListener('resize', () => { if (!stopped) { stopped = true; cycleId++; fs.remove(); } });
  }

  // ---------- 2 and 2a: full screen ----------
  function lift() {   // the thumbnails lifted to sit 28px above the foot of the screen
    const rail = document.querySelector('[data-rail]'); if (!rail) return;
    const was = root.classList.contains('hd-full') ? parseFloat(root.style.getPropertyValue('--hd-lift')) || 0 : 0;
    root.style.setProperty('--hd-lift', Math.min(0, innerHeight - 28 - (rail.getBoundingClientRect().bottom - was)) + 'px');
    root.classList.add('hd-full');
  }
  let introEls = [], treeGone = false;
  function intro() {
    const { F } = geo(), wrap = document.createElement('div'); wrap.className = 'hd-intro'; wrap.style.top = F.y + 'px'; wrap.style.height = F.h + 'px';
    wrap.innerHTML = '<img class="tr" src="uploads/arbor-mark-white.svg" alt="" style="height: 38%; transform: translateX(25px)"><img class="w" src="uploads/intro-logo-spaced.png" alt="">';
    fs.insertBefore(wrap, hit); introEls = [wrap];
    const [tr, w] = wrap.querySelectorAll('img'), T = (ms, f) => setTimeout(f, ms);
    T(150, () => tr.style.opacity = 1); T(3550, () => tr.style.opacity = 0); T(6750, () => treeGone = true); T(5150, () => w.style.opacity = 1); T(11150, () => w.style.opacity = 0);
    T(13200, () => wrap.remove());
  }
  function menu() {   // 2a: the phone's menu icon and a menu under the header
    const icons = document.querySelector('header [data-search-open]').parentElement;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hd-burger'; b.setAttribute('aria-label', 'Menu'); b.innerHTML = '<span></span><span></span><span></span>';
    icons.parentElement.appendChild(b);
    const p = document.createElement('nav'); p.className = 'hd-menu-panel'; p.setAttribute('aria-label', 'Menu');
    p.innerHTML = '<a href="gallery.html">Gallery</a><a href="About.dc.html">About</a><a href="Contact-tabs.dc.html">Contact</a><a href="works-index.html">Index</a>';
    document.body.appendChild(p);
    b.addEventListener('click', () => { const on = root.classList.toggle('hd-menu'); b.setAttribute('aria-expanded', on); });
    addEventListener('keydown', e => { if (e.key === 'Escape') root.classList.remove('hd-menu'); });
  }
  // 2a: the search and menu icons brought level with the middle of the logo's letters (65.6% down the logo: the tree stands above them)
  function level() {
    const lg = document.querySelector('header a[aria-label="Arbor & Eye"] img').getBoundingClientRect(), mid = lg.top + lg.height * 0.656;
    if (NAV) {   // 2b: the nav and its icons move together; the bag sits 2px above the middle of the nav's capitals
      const g = document.querySelector('header > div > div'), c = document.querySelector('header a[aria-label="Cart"] svg').getBoundingClientRect(), was = parseFloat(g.style.getPropertyValue('--hd-mid')) || 0;
      g.style.setProperty('--hd-mid', (was + mid - c.top - c.height / 2 - 2).toFixed(2) + 'px'); return; }
    const mp = document.querySelector('.hd-menu-panel'); mp.style.paddingLeft = lg.left + 'px'; mp.style.paddingRight = innerWidth - document.querySelector('.hd-burger').getBoundingClientRect().right + 'px';   // the menu's words under the logo
    for (const [q, part] of [['header [data-search-open]', 'svg'], ['.hd-burger', 'span:nth-child(2)']]) {
      const el = document.querySelector(q), was = parseFloat(el.style.getPropertyValue('--hd-mid')) || 0, b = el.querySelector(part).getBoundingClientRect();
      el.style.setProperty('--hd-mid', (was + mid - b.top - b.height / 2).toFixed(2) + 'px'); }
  }
  // 2b: the type over the painting while the pointer moves on it. It cuts what is left of the opening short, as a tap does on phones
  function hover2() {
    infoEl = document.createElement('div'); infoEl.className = 'hd-info'; infoEl.setAttribute('aria-hidden', 'true'); fs.insertBefore(infoEl, hit); infoEl.style.zIndex = 4; setInfo(cur);
    let t = 0; const off = () => { clearTimeout(t); infoEl.classList.remove('show'); };
    addEventListener('mousemove', e => {
      if (!treeGone) return; const btn = e.target.closest && e.target.closest('.hd-info .v'); if (e.target !== hit && !btn) return off();
      introEls.forEach(w => w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(() => w.remove())); introEls = [];
      infoEl.classList.add('show'); clearTimeout(t); if (!btn) t = setTimeout(off, 2500);
    });
    document.addEventListener('mouseleave', off);
  }
  function start2() {
    lift(); setTimeout(lift, 3500);   // again once the tray is in place
    if (TOP) { if (!NAV) menu(); level(); [300, 1500, 4000].forEach(t => setTimeout(level, t)); addEventListener('resize', () => requestAnimationFrame(level)); }   // again once the fonts and the logo are in
    cur = dcIndex();
    // (2026-12-15, Grace: straight to the big painting) it opens on a light copy of the first painting, there at once, which turns into the full one when that has loaded
    const ly = layer(cur, 0, 0, true);
    decoded(ly).then(() => {
      if (!ly.parentNode) return;
      const full = new Image(); full.src = src(cur); (full.decode ? full.decode() : Promise.resolve()).then(() => { const im = ly.querySelector('img'); if (!im.src.endsWith(src(ly.k))) im.src = full.src; }).catch(() => {});
      ly.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease', fill: 'forwards' });
      root.classList.add('hd-go'); setTimeout(() => root.classList.add('hd-dark'), 1200);   // (behind the painting once it is whole)
      play(ly, 0, INTRO * SLOW - HOLD / 2); intro();
    });
    hit.addEventListener('click', () => location.href = 'Gallery.dc.html#' + encodeURIComponent(ARTS[cur][0]));
    if (NAV) hover2();
    // a thumbnail or an arrow key: that work comes up
    const follow = () => setTimeout(() => { const k = dcIndex(); if (k !== cur) { introEls.forEach(e => e.remove()); introEls = []; treeGone = true; step(current(), 0, k, false); } }, 60);
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-rail]')) follow(); }, true);
    addEventListener('keydown', e => { if (e.isTrusted && /^Arrow(Left|Right)$/.test(e.key)) follow(); });
    let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { hit.style.top = geo().F.y + 'px'; lift(); step(current(), 0, cur, false); }, 200); });
  }

  // ---------- 3 and 3a: in the homepage's box ----------
  // 4: Ned's photo. Done when the box is white. A photo that fails, or takes over 5s to come, is left out
  function nedPhoto(bx, w, k) {
    const im = new Image(), fl = document.createElement('i'); im.alt = ''; im.draggable = false; im.sizes = '85vw'; im.srcset = 'assets/hero-1600.webp 1600w, assets/hero-2400.webp 2400w, assets/hero-3600.webp 3600w';
    const run = (e, o, d, delay, easing) => e.animate(o, { duration: d, delay: delay || 0, easing: easing || 'ease', fill: 'forwards' });
    // 4a and 4b: the first painting as its layer will first show it, drawn inside the photo's box (mini), so the hand-over is seamless
    let cam = null, mini = null;
    if (N4A || N4B) {
      const { R } = geo(), m0 = moves(k, 0, 0); cam = document.createElement('div'); mini = document.createElement('div');
      Object.assign(cam.style, { position: 'absolute', left: 0, top: 0, width: R.w + 'px', height: R.h + 'px', transformOrigin: '0 0', willChange: 'transform' });
      Object.assign(mini.style, { position: 'absolute', left: 0, top: 0, width: R.w + 'px', height: R.h + 'px', overflow: 'hidden', opacity: 0, willChange: 'transform, opacity' });
      const mi = new Image(); mi.alt = ''; mi.src = k === 0 ? 'assets/home-h4/first/brilliance.webp' : src(k);
      Object.assign(mi.style, { inset: 'auto', left: 0, top: 0, width: R.w + 'px', height: R.h + 'px', objectFit: 'fill', transformOrigin: '0 0', filter: 'saturate(1.12)', transform: `translate(${-R.x}px, ${-R.y}px) ` + m0.t[0].transform });
      mini.appendChild(mi); cam.append(im); if (N4B) cam.append(mini); w.append(cam, fl); if (N4A) w.append(mini);
    } else w.append(im, fl);
    return Promise.race([im.decode(), new Promise((_, no) => setTimeout(no, 5000))]).then(() => {
      if (HOME) try { sessionStorage.setItem(SKEY, '1'); } catch (e) {}   // seen from its first moment
      [bx, w].forEach(e => run(e, [{ opacity: 0 }, { opacity: 1 }], 1000));   // the photo and the box's shadow together
      setTimeout(() => { new Image().src = src(0); }, 600);   // the full Brilliance, while the photo is up
      if (N4A) {   // the slow zoom quickens into a push as the photo fades; the painting comes in a little large and settles into the box
        run(im, [{ transform: 'scale(1)', easing: 'cubic-bezier(0.3, 0.1, 0.7, 0.9)' }, { offset: 0.883, transform: 'scale(1.08)', easing: 'cubic-bezier(0.55, 0, 1, 0.45)' }, { transform: 'scale(1.55)' }], 6000);
        run(im, [{ filter: 'blur(0px)' }, { filter: 'blur(6px)' }], 650, 5350, 'ease-in');
        mini.style.transformOrigin = '50% 50%';
        run(mini, [{ opacity: 0 }, { opacity: 1 }], 420, 5450, 'ease-out');
        return run(mini, [{ transform: 'scale(1.22)' }, { transform: 'scale(1)' }], 1050, 5450, 'cubic-bezier(0.16, 1, 0.3, 1)').finished;
      }
      if (N4B) {   // the camera heads for the easel at Ned's mouth (x 778, y 197 of the 1600 x 800 photo); the painting fades in there, easel-sized,
                   // then the zoom gathers speed and carries it, easing, out to fill the box
        const { R } = geo(), c = Math.max(R.w / 1600, R.h / 800), ox = (R.w - 1600 * c) * 0.46, oy = (R.h - 800 * c) * 0.5;
        const P = { x: ox + 778 * c, y: oy + 197 * c }, pw = 150 * c, kk = pw / R.w, ph = R.h * kk, mx = P.x - pw / 2, my = P.y - ph / 2, S = R.w / pw;
        im.style.transform = 'none';
        mini.style.transformOrigin = '0 0'; mini.style.transform = `translate(${mx}px, ${my}px) scale(${kk})`;
        const at = s => `translate(${P.x * (1 - s)}px, ${P.y * (1 - s)}px) scale(${s})`;
        // (2026-12-18, Grace) a very gradual fade, only whole once it fills the box: faint on the easel, the rest as it sweeps out
        // (later that day) the sweep out slower (3.8s, was 2.1s), and the painting whole by the time it looks full size (85% into the sweep), not only at the very end
        // (later again) still see-through through most of the sweep, then quickly whole (0.4s) as it reaches full size
        // (2026-12-19, Grace: it stalled on the palette before the painting showed) no slowing at the palette: the approach speeds up into
        // the sweep, and the sweep out to the full painting takes 0.6s (was 2.3s, first 3.8s), the painting whole as it fills the box
        run(mini, [{ opacity: 0, easing: 'ease-in' }, { offset: 0.85, opacity: 0.3 }, { opacity: 1 }], 3620, 2400, 'linear');
        return run(cam, [{ transform: at(1), easing: 'cubic-bezier(0.4, 0, 0.9, 0.6)' }, { offset: 0.901, transform: at(1.16), easing: 'cubic-bezier(0.2, 0.4, 0.3, 1)' },
          { transform: `translate(${-mx * S}px, ${-my * S}px) scale(${S})` }], 6070).finished;
      }
      run(im, [{ transform: 'scale(1)' }, { transform: 'scale(1.17)' }], 7000, 0, 'cubic-bezier(0.3, 0.1, 0.7, 0.9)');   // (2026-12-19, Grace) the zoom a bit quicker: to 1.17 in the same time (was 1.1)
      // (2026-12-18, Grace: more fluid, less white flash) the photo only lightens part way (45% white, over 0.9s), then crossfades into the painting under it
      // (2026-12-19, Grace: smoother, faster, with a white flash) a quick flash to full white (0.35s) while the zoom is still moving, then the white fades off the painting (0.6s)
      // (later that day, Grace: softer, slower) the flash up over 0.8s, the white off the painting over 1.3s, both eased gently
      // (2026-12-21, Grace: more of a flash, faster) up to full white in 0.16s, then off the painting in 0.55s, quickly at first
      // (2026-12-23, Grace: 3x slower, a burst with easing) up to full white in 0.48s, gathering then settling, then off the painting in 1.65s
      if (PAGEFLASH) { pageFl = document.createElement('div'); pageFl.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#fff;opacity:0;pointer-events:none'; document.body.appendChild(pageFl); run(pageFl, [{ opacity: 0 }, { opacity: 1 }], 480, 5200, 'cubic-bezier(0.55, 0, 0.3, 1)'); }
      return run(fl, [{ opacity: 0 }, { opacity: 1 }], 480, 5200, 'cubic-bezier(0.55, 0, 0.3, 1)').finished;
    }).catch(() => {});
  }
  function start3() {
    const bx = document.createElement('div'); bx.className = 'hd-box'; fs.insertBefore(bx, fs.firstChild); if (INNER) bx.style.backgroundImage = 'url(assets/home-h4/frame/paper.webp)';
    infoEl = document.createElement('div'); infoEl.className = 'hd-info'; infoEl.setAttribute('aria-hidden', 'true'); fs.insertBefore(infoEl, hit);
    const ned = document.createElement('div'); ned.className = 'hd-ned'; if (NED) fs.insertBefore(ned, hit); let started = false;
    const place = () => { const { R } = geo(); [bx, infoEl, hit, ned].forEach(e => Object.assign(e.style, { left: R.x + 'px', top: R.y + 'px', right: 'auto', bottom: 'auto', width: R.w + 'px', height: R.h + 'px' })); };
    place(); cur = dcIndex(); setInfo(cur); bx.style.opacity = 0;
    let ly = layer(cur, 0, 0, true), opened = false; const photo = NED && !SEEN ? nedPhoto(bx, ned, cur) : null;
    const ready = new Image(); if (INNER) ready.src = 'assets/home-h4/frame/paper.webp'; const edge = new Image(); edge.crossOrigin = 'anonymous'; if (INNER) edge.src = 'assets/home-h4/frame/window.png';
    Promise.all([decoded(ly)].concat(INNER ? [ready, edge].map(i => i.decode().catch(() => {})) : [])).then(() => photo).then(() => {
      if (!ly.parentNode) return; started = true; place(); if (HOME) try { sessionStorage.setItem(SKEY, '1'); } catch (e) {}
      if (N4A || N4B) { ly.style.opacity = 1; requestAnimationFrame(() => ned.remove()); }
      else if (NED && getComputedStyle(ned).opacity > 0.5) { ly.style.opacity = 1; const OFF = PAGEFLASH ? { duration: 220, delay: 180, easing: 'cubic-bezier(0.3, 0, 0.3, 1)', fill: 'forwards' } : { duration: 1650, easing: 'cubic-bezier(0.2, 0.6, 0.35, 1)', fill: 'forwards' };   // (2026-12-23, Grace; Flash) the white holds a beat (0.18s), then the painting comes up quickly, 0 to 100 in 0.22s (0.45s at first)
        ned.animate([{ opacity: 1 }, { opacity: 0 }], OFF).finished.then(() => ned.remove()); if (pageFl) { const pf = pageFl; pf.animate([{ opacity: 1 }, { opacity: 0 }], OFF).finished.then(() => pf.remove()); } }   // 4: the photo fades off the painting
      else { ned.remove(); if (pageFl) pageFl.remove(); }   // 4a and 4b: the painting is already there, drawn the same in the photo's box
      const full = new Image(); full.src = src(cur); (full.decode ? full.decode() : Promise.resolve()).then(() => { const im = ly.querySelector('img'); if (!im.src.endsWith(src(ly.k))) im.src = full.src; }).catch(() => {});
      if (!(NED && ly.style.opacity === '1')) (getComputedStyle(bx).opacity > 0.5 ? [ly] : [bx, ly]).forEach(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: 'ease', fill: 'forwards' }));   // the painting and the box's shadow together
      root.classList.add('hd-go'); setTimeout(() => root.classList.add('hd-dark'), 1300); play(ly, 0, INTRO / 2 + 2500);
      const { R } = geo(), w = document.createElement('div'); w.className = 'hd-intro'; Object.assign(w.style, { left: R.x + 'px', right: 'auto', top: R.y + 'px', width: R.w + 'px', height: R.h + 'px' });
      w.innerHTML = '<img class="tr" src="uploads/arbor-mark-white.svg" alt=""><span class="w"><img src="uploads/intro-logo-spaced.png" alt=""></span>'; fs.insertBefore(w, hit); introEls = [w];
      const tr = w.firstChild, wd = w.lastChild, T = (ms, f) => setTimeout(f, ms);   // the homepage's own timings
      if (SEEN) { tr.remove(); T(500, () => wd.style.opacity = 1); T(5000, () => wd.style.opacity = 0); T(6000, () => { w.remove(); opened = true; }); }   // (since 2026-12-28, Grace) no tree
      else { T(100, () => tr.style.opacity = 1); T(1800, () => tr.style.opacity = 0); T(2600, () => wd.style.opacity = 1); T(8100, () => wd.style.opacity = 0); T(9100, () => { w.remove(); opened = true; }); }   // (since 2026-12-21, Grace) the words stay 2.5s longer
      if (NED) follow();   // an arrow key pressed while the photo was up
    });
    hit.addEventListener('click', () => { if (NED && !started) return; const to = 'Gallery.dc.html#' + encodeURIComponent(ARTS[cur][0]); if (window.aeGo) aeGo(to); else location.href = to; });
    addEventListener('mousemove', e => { const on = opened && e.target === hit; if (on === hoverHold) return; hoverHold = on; infoEl.classList.toggle('show', on); if (!KEEP) lives.forEach(x => on ? x.pause() : x.play()); });   // resting on the painting shows its title (and, but for the homepage, holds it)
    const follow = () => setTimeout(() => { if (NED && !started) return; const k = dcIndex(); if (k !== cur) { introEls.forEach(e => e.remove()); introEls = []; opened = true; step(current(), 0, k, false); } }, 60);
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-rail]')) follow(); }, true);
    addEventListener('keydown', e => { if (e.isTrusted && /^Arrow(Left|Right)$/.test(e.key)) follow(); });
    let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { place(); if (!started) { ly.remove(); ly = layer(cur, 0, 0, true); return; } introEls.forEach(e => e.remove()); introEls = []; opened = true; layers().slice(0, -1).forEach(l => l.remove()); step(current(), 0, cur, false); }, 200); });
  }

  function boot() {
    const a = frameA();
    if (!a || !document.querySelector('[data-rail]') || a.getBoundingClientRect().width < 200) return setTimeout(boot, 60);
    fs = document.createElement('div'); fs.className = 'hd-fs'; document.body.appendChild(fs);
    hit = document.createElement('div'); hit.className = 'hd-hit'; hit.style.top = geo().F.y + 'px'; fs.appendChild(hit);
    if (TOP) { const g = document.createElement('div'); g.className = 'hd-grad'; fs.insertBefore(g, hit); }
    if (FULL) { const k = document.createElement('div'); k.className = 'hd-back'; if (!TOP) k.style.top = geo().F.y + 'px'; fs.insertBefore(k, fs.firstChild); }
    if (FULL) start2(); else if (BOX) start3(); else setTimeout(start1, INTRO);
  }
  if (document.readyState !== 'loading') boot(); else addEventListener('DOMContentLoaded', boot);   // not 'load': that waits for all nine paintings
})();

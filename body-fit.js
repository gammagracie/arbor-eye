// (since 2026-11-05 on Home, About and Contact; since 2026-11-06 on every page, where only the footer uses it) sets --body-pad so the page's content and the footer end exactly under the last letter
// of CONTACT in the header nav, the left edge the same distance in from the window's left. Measured from the letter itself (its
// trailing letter-spacing left out), again on resize and once the fonts have loaded; at 2500px and below the content lines up with the nav itself (the stylesheet's side margin).
//
// (since 2026-11-08, Grace; on H77's lines since 2026-11-09) pages whose tag carries data-nav="home" also get the homepage's header and footer, in exactly the
// homepage's place at every window size (desktop, 1280px up): the same sums as index.html's header-fit script and its --hp. The
// logo's Tree of Life (138.7px into the logo) and CONTACT's last T sit where the homepage's painting edges would be; the footer's
// copy on those lines too. The page's own content stays where it was: --body-pad is measured from where CONTACT would sit with the
// header on its old side margins, so only the header and footer move.
(function () {
  const root = document.documentElement;
  const me = document.currentScript || document.querySelector('script[src*="body-fit.js"]');
  const NAV = !!(me && me.getAttribute('data-nav') === 'home');
  let shift = 0;   // how far left of its old place the header moved CONTACT's last T (px)

  // (since 2026-12-03, Grace) var(--header-h) as the stylesheet has it, not as the screen's grid rounds it: the rounding put the nav up to 1/64px off the
  // homepage's (which works its margins out in its stylesheet), and its letters redrew going to and from Home. Measured 1000 times over.
  let probe = null;
  function headerH(bar) {
    if (!probe) {   // made once and left in place (taking it in and out would set off the watcher below again and again)
      probe = document.createElement('div'); probe.setAttribute('aria-hidden', 'true');
      probe.style.cssText = 'position:fixed;left:0;top:-10px;height:0;visibility:hidden;pointer-events:none;width:calc(var(--header-h) * 1000)';
      root.appendChild(probe);
    }
    const w = probe.getBoundingClientRect().width / 1000;
    return w > 0 ? w : bar.getBoundingClientRect().height;
  }

  function navFit() {
    const bar = document.querySelector('header > div'), logo = bar && bar.querySelector('a'), c = document.querySelector('header a[data-t="Contact"]');
    const foot = document.querySelector('footer > div');
    if (!bar || !logo || !c) return;
    if (!matchMedia('(min-width: 1024px)').matches) {
      // (since 2026-11-28, Grace) below 1024px the header and footer on the usual side margin (--side-pad, as on the homepage); clearing
      // them took the templated pages' own margin away too, so About, Contact and the artwork page had their header against the window's edges
      bar.style.paddingLeft = bar.style.paddingRight = 'var(--side-pad)'; if (foot) foot.style.paddingLeft = foot.style.paddingRight = 'var(--side-pad)'; shift = 0; return; }
    // (since 2026-11-09, Grace) the homepage is H77: the header and footer on its lines, the logo's left edge and the bag icon's
    // right edge (the footer's copy too) on the edges of its painting: --h77-pad, the same sum as index.html's stylesheet
    bar.style.paddingLeft = bar.style.paddingRight = '';
    // (since 2026-12-02, Grace) the window's whole width, scrollbar or not, as the stylesheets' 100vw and size breakpoints: the header no longer
    // moved between pages that scroll and pages that don't where scrollbars take room (steady.js keeps that room on every page)
    const W = innerWidth, H = innerHeight, hH = headerH(bar);   // var(--header-h)
    // (since 2026-11-23, Grace, at 1280) 1280-1439px wide: the margins at 80%, as --nav-hp in nav-index.css
    const k = W < 1440 ? 0.8 : 1;
    // (since 2026-11-24, Grace) desktops 1024-1279px wide (the desktop layout since that day): never less than 11.1% of the width before the
    // 80%, as at 1280 x 720 (142px, 114px after it), where the painting's own sum leaves almost no margin
    const pad = (k * Math.max(24, (W - 1.1 * (0.86 * (H - hH) - 32.9) * 1.7048) / 2, W < 1280 ? 0.111 * W : 0)).toFixed(4) + 'px';   // (since 2026-12-03, Grace) four decimals, as the homepage's own stylesheet works it out: at two the nav sat 1/64px off the homepage's and its letters redrew
    bar.style.paddingLeft = bar.style.paddingRight = pad;
    shift = 0;
    if (foot && foot.style.paddingLeft !== pad) foot.style.paddingLeft = foot.style.paddingRight = pad;
  }

  function fit() {
    if (NAV) { navFit(); root.style.removeProperty('--body-pad'); return; }   // (since 2026-11-08) nav-match.css sets the margins on these pages
    const a = document.querySelector('header a[data-t="Contact"]');
    if (!a || !a.offsetWidth || !matchMedia('(min-width: 2501px)').matches) { root.style.removeProperty('--body-pad'); return; }   // screens over 2500px only
    // the link's box is as wide as its bold self on every page (a hidden bold copy under it), so the box keeps the footer in the same
    // place on Contact, where CONTACT is bold, as everywhere else (since 2026-11-06; measuring the letters put them 0.8px apart)
    const right = a.getBoundingClientRect().right - (parseFloat(getComputedStyle(a).letterSpacing) || 0) + shift;   // (since 2026-11-08) where it sat before the header moved
    const pad = (root.clientWidth - (parseFloat(root.style.paddingRight) || 0) - right).toFixed(2) + 'px';   // (since 2026-12-02) inside steady.js's scrollbar room
    if (root.style.getPropertyValue('--body-pad') !== pad) root.style.setProperty('--body-pad', pad);
  }
  let n = 0; (function early() { fit(); if (++n < 120) requestAnimationFrame(early); })();   // through the first couple of seconds, while the page renders
  if (NAV && window.MutationObserver) {   // (since 2026-11-08) templated pages draw their header after this runs: placed before it is ever painted
    const mo = new MutationObserver(fit); mo.observe(root, { childList: true, subtree: true });
    setTimeout(() => mo.disconnect(), 4000);
  }
  addEventListener('resize', fit);
  addEventListener('load', fit);
  if (document.fonts) document.fonts.ready.then(fit);
})();

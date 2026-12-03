/* (since 2026-12-03, Grace) The open hamburger menu's links start on the logo's left edge, and end where the header's icons end, at every
   width the hamburger shows (1024px and narrower) and on every page. The header's side margin changes with the width (24px on phones,
   more at 1024), and the menu kept 24px, so at 1024 its links sat well left of the logo. */
(function () {
  var root = document.documentElement, queued = false;
  var css = document.createElement('style');
  css.textContent = '@media (max-width: 1024px) { nav.menu, nav[data-screen-label="Mobile menu"], nav[aria-label="Mobile menu"] {'
    + ' padding-left: var(--menu-line-l, 24px) !important; padding-right: var(--menu-line-r, 24px) !important; } }';
  (document.head || root).appendChild(css);
  function line() {
    queued = false;
    var logo = document.querySelector('header a[aria-label="Arbor & Eye"]') || document.querySelector('header a[href="index.html"]');
    if (!logo || !logo.offsetWidth) return;
    // the logo's left: its first visible picture or lettering (the link itself can be wider than what shows)
    var L = Infinity;
    [].forEach.call(logo.querySelectorAll('img, svg, span'), function (e) {
      var r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (r.width && cs.visibility !== 'hidden' && cs.opacity !== '0' && cs.display !== 'none') L = Math.min(L, r.left);
    });
    if (L === Infinity) L = logo.getBoundingClientRect().left;
    // the right: the last header icon's right edge (the menu button)
    var R = 0;
    [].forEach.call(document.querySelectorAll('header button, header a'), function (e) {
      if (!e.offsetWidth || getComputedStyle(e).position === 'fixed') return;
      R = Math.max(R, e.getBoundingClientRect().right);
    });
    var W = root.clientWidth, r = R ? Math.max(0, W - R) : L;
    root.style.setProperty('--menu-line-l', Math.max(0, L).toFixed(2) + 'px');
    root.style.setProperty('--menu-line-r', r.toFixed(2) + 'px');
  }
  function soon() { if (!queued) { queued = true; requestAnimationFrame(line); } }
  function start() {
    line();
    addEventListener('resize', soon); addEventListener('load', soon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
    if (window.ResizeObserver) new ResizeObserver(soon).observe(document.body);
    // the built pages draw their header later: watch for it once
    var mo = new MutationObserver(function () { if (document.querySelector('header')) { soon(); } });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 8000);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('header button')) soon(); }, true);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

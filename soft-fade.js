/* (since 2026-12-28, Grace) desktop, 1024px and wider: soft fades, as between the tabs on phones.
   From page to page (the top menu, any link to another page of the site): what is under the header fades out (0.2s), the next page's fades in once it is
   drawn and its pictures are in (0.45s). The header stays (nav-hold.js).
   Inside a page: aeSwap(what fades, the change). aeGo(address): the same as a link, for clicks made by script.
   Nothing here under 1024px, or where the visitor asks for less movement. */
(function () {
  var WIDE = matchMedia('(min-width: 1024px)'), CALM = matchMedia('(prefers-reduced-motion: reduce)'), OUT = 200, IN = 450;
  var PAGE = 'main, footer, .tools, #caption, #stripWrap, [data-rail]', LEAVE = PAGE + ', .hd-fs';   // (.hd-fs: the homepage's painting, which has its own way in)
  function on() { return WIDE.matches && !CALM.matches; }
  function sheet() { var s = document.createElement('style'); (document.head || document.documentElement).appendChild(s); return s; }
  function hide(s, sel, ms) { s.textContent = ':is(' + sel + ') { opacity: 0 !important; transition: opacity ' + ms + 'ms ease-in !important; }'; }
  function reveal(s, sel) { s.textContent = ':is(' + sel + ') { opacity: 1; transition: opacity ' + IN + 'ms ease-out !important; }'; setTimeout(function () { s.remove(); }, IN + 60); }
  // drawn: something there, and the pictures on screen loaded; never longer than max
  function drawn(sel, max, then) {
    var t0 = Date.now(), n = 0, done = false;
    function end() { if (!done) { done = true; then(); } }
    function look() { if (done) return;
      var els = [].slice.call(document.querySelectorAll(sel)).filter(function (e) { return e.offsetHeight > 0; });
      var wait = !els.length || els.some(function (e) { return [].some.call(e.querySelectorAll('img'), function (i) { var r = i.getBoundingClientRect();
        return r.width > 40 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && !i.complete; }); });
      if (++n > 2 && !wait) end(); else if (Date.now() - t0 > max) end(); else requestAnimationFrame(look); }
    requestAnimationFrame(look); setTimeout(end, max + 200);   // (a hidden tab draws no frames)
  }

  var turn = null;
  window.aeSwap = function (sel, change) {
    if (!on()) { change(); return; }
    if (turn) { turn.change = change; return; }   // a second click while the first fades out: the last one counts
    var me = turn = { change: change }, s = sheet(); hide(s, sel, OUT);
    setTimeout(function () { turn = null; try { me.change(); } finally { drawn(sel, 900, function () { if (turn) { s.remove(); return; } reveal(s, sel); }); } }, OUT);
  };

  var gone = null;
  window.aeGo = function (url) {
    if (!on()) { location.href = url; return; }
    if (gone) return; gone = sheet(); hide(gone, LEAVE, OUT);
    setTimeout(function () { location.href = url; }, OUT);
    setTimeout(back, 6000);   // the next page never came
  };
  function back() { if (gone) { reveal(gone, LEAVE); gone = null; } }
  addEventListener('pageshow', function (e) { if (e.persisted) back(); });   // Back to a page the browser kept

  addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !on()) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || !/(\/|\.html)$/.test(u.pathname)) return;
    if (u.pathname === location.pathname && u.search === location.search && u.hash) return;   // the same page
    e.preventDefault(); window.aeGo(u.href);
  });
  // the page a menu word leads to is fetched as the pointer reaches it
  var had = {}; addEventListener('pointerover', function (e) {
    var a = on() && e.target.closest && e.target.closest('header a[href]'); if (!a || a.origin !== location.origin || a.pathname === location.pathname || had[a.pathname]) return;
    had[a.pathname] = 1; var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href.split('#')[0]; document.head.appendChild(l); }, { passive: true });

  // coming from another page of the site (or Back / Forward): in softly
  var from = false; try { var n = performance.getEntriesByType('navigation')[0]; from = (n && n.type === 'back_forward') || (!(n && n.type === 'reload') && !!document.referrer && new URL(document.referrer).origin === location.origin); } catch (e) {}
  if (from && on()) { var s = sheet(); hide(s, PAGE, 0); drawn('main', 1200, function () { reveal(s, PAGE); }); }
})();

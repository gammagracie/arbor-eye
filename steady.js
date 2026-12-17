/* (since 2026-12-02, Grace) The header stays put from page to page.
   Where scrollbars take room (a Mac with a mouse, Windows), a page that scrolls is narrower by the scrollbar than one that doesn't,
   and the header moved by that much going between them, or when Search or a lightbox stopped the page scrolling.
   This keeps the scrollbar's room on the right on every page, scrolling or not (as scrollbar-gutter: stable does, which Safari ignores).
   Where scrollbars float over the page (phones, tablets, a Mac with a trackpad) the room is 0 and nothing changes.
   (since 2026-12-03, Grace) This is now the only thing keeping that room: the pages' own scrollbar-gutter: stable is switched off here, because
   Chrome kept its room as well as this one, twice over, on pages that don't scroll, so the header sat 15px further left there than on pages
   that do. It also acts from the page's first frame and in the same frame as any change, where it used to follow a frame behind. */
(function () {
  var root = document.documentElement, room = null;
  root.style.scrollbarGutter = 'auto';
  function measure() {
    var p = document.createElement('div');
    p.style.cssText = 'position:absolute;top:-9999px;left:0;width:100px;height:100px;overflow:scroll;visibility:hidden';
    (document.body || root).appendChild(p); room = p.offsetWidth - p.clientWidth; p.remove();
  }
  function fix() {
    if (room === null) measure();
    var taken = innerWidth - root.clientWidth, pad = room ? Math.max(0, room - Math.max(0, taken)) : 0;   // (since 2026-12-16, Grace) never on phones and tablets (room 0): pinched in, an iPhone gives innerWidth as the zoomed part only, which read as a scrollbar hundreds of px wide and squeezed the whole page again and again
    var want = pad ? pad + 'px' : '';
    if (root.style.paddingRight !== want) root.style.paddingRight = want;
    if (root.style.getPropertyValue('--steady-pad') !== (want || '0px')) root.style.setProperty('--steady-pad', want || '0px');   // for what is fixed to the window's right edge (sticky-nav.css)
  }
  fix();
  addEventListener('resize', function () { room = null; fix(); });
  addEventListener('load', fix);
  var ro = window.ResizeObserver ? new ResizeObserver(fix) : null; if (ro) ro.observe(root);
  var mo = new MutationObserver(fix);
  mo.observe(root, { attributes: true, attributeFilter: ['style', 'class'] });
  function body() { fix(); if (ro) ro.observe(document.body); mo.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] }); }
  if (document.body) body(); else document.addEventListener('DOMContentLoaded', body);
})();

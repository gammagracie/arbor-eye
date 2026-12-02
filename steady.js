/* (since 2026-12-02, Grace) The header stays put from page to page.
   Where scrollbars take room (a Mac with a mouse, Windows), a page that scrolls is narrower by the scrollbar than one that doesn't,
   and the header moved by that much going between them, or when Search or a lightbox stopped the page scrolling.
   This keeps the scrollbar's room on the right on every page, scrolling or not (as scrollbar-gutter: stable does, which Safari ignores).
   Where scrollbars float over the page (phones, tablets, a Mac with a trackpad) the room is 0 and nothing changes. */
(function () {
  var root = document.documentElement, room = null, queued = false;
  function measure() {
    var p = document.createElement('div');
    p.style.cssText = 'position:absolute;top:-9999px;left:0;width:100px;height:100px;overflow:scroll;visibility:hidden';
    document.body.appendChild(p); room = p.offsetWidth - p.clientWidth; p.remove();
  }
  function fix() {
    queued = false; if (!document.body) return;
    if (room === null) measure();
    var taken = innerWidth - root.clientWidth, pad = Math.max(0, room - taken);
    var want = pad ? pad + 'px' : '';
    if (root.style.paddingRight !== want) root.style.paddingRight = want;
  }
  function soon() { if (!queued) { queued = true; requestAnimationFrame(fix); } }
  function start() {
    fix();
    addEventListener('resize', function () { room = null; soon(); });
    addEventListener('load', soon);
    new ResizeObserver(soon).observe(document.body);
    var mo = new MutationObserver(soon);
    mo.observe(root, { attributes: true, attributeFilter: ['style', 'class'] });
    mo.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

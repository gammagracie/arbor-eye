// (since 2026-12-15, Grace) the homepages only: a screen exactly 1024px wide (a tablet on its side, or a browser window that size) gets the
// phones' full-screen painting. The other pages keep changing layout at 1024px, and they share stylesheets and scripts with the homepage, so
// the shared "under 1024" / "1024 and wider" conditions are moved up by one pixel here, as the page loads. The homepages' own are written that way.
(function () {
  function up(q) { return q.replace(/max-width:\s*1023px/g, 'max-width: 1024px').replace(/min-width:\s*1024px/g, 'min-width: 1025px').replace(/\(width:\s*1024px\)/g, '(width: 1px)'); }
  var mm = window.matchMedia.bind(window); window.matchMedia = function (q) { return mm(up(String(q))); };
  function shift(list) { for (var i = 0; i < list.length; i++) { var r = list[i]; if (r.media && r.media.mediaText) { var t = r.media.mediaText, n = up(t); if (n !== t) r.media.mediaText = n; } if (r.cssRules) shift(r.cssRules); } }
  window.home1024 = function () { [].forEach.call(document.styleSheets, function (s) { try { shift(s.cssRules); } catch (e) {} }); };   // (a font stylesheet from another site can't be read, and has none)
  addEventListener('DOMContentLoaded', window.home1024); addEventListener('load', window.home1024);
})();

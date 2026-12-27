/* (2026-12-27, Grace) Index under 1024px: the script for the block #mx in works-index.html (the works by series, the series menu, the menu).
   Styles in index-mobile.css. The works come from search-data.js; whether a work is upright or wide comes from its real shape in the page's own rows
   (the list has one wide work of Core down as upright). Loaded with defer, after search-data.js. */
(function () {
  function $(id) { return document.getElementById(id); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  var mx = $('mx'), menu = $('mxMenu'), box = $('mxWorks'), drop = $('mxDrop'), sBtn = $('mxSeries');
  var order = ['Ascent', 'Convergence', 'Core', 'Select', 'Spectrum', 'Structure', 'The Turning', 'Tonal'], works = (window.SEARCH_DATA && window.SEARCH_DATA.works) || [], shape = {}, pick = '';
  each(document.querySelectorAll('#idx .idx-item img'), function (i) { var r = (i.style.aspectRatio || '').split('/'); if (r.length === 2) shape[i.getAttribute('src').split('/').pop()] = r[0] / r[1]; });
  function ratio(w) { return shape[w.f] || (w.v ? 2 / 3 : 1.55); }

  box.insertAdjacentHTML('afterbegin', order.map(function (s, i) { var mine = works.filter(function (w) { return w.s === s; }); if (!mine.length) return '';
    return '<section data-s="' + esc(s) + '"><h2>Series 0' + (i + 1) + ' / ' + esc(s) + '</h2>' + [true, false].map(function (up) { var set = mine.filter(function (w) { return ratio(w) < 1 === up; }); if (!set.length) return '';
      return '<div class="ig ' + (up ? 'v' : 'h') + '">' + set.map(function (w) { return '<a href="gallery.html?from=index#work=' + encodeURIComponent(w.f) + '"><img' + (ratio(w) > 2 ? ' class="own"' : '') + ' src="assets/thumbs-m70/' + esc(w.f) + '" alt="' + esc(w.t) + '" loading="lazy" width="' + (up ? 400 : 600) + '" height="' + Math.round((up ? 400 : 600) / ratio(w)) + '"></a>'; }).join('') + '</div>'; }).join('') + '</section>'; }).join(''));

  /* the series menu */
  drop.innerHTML = [''].concat(order).map(function (s) { return '<button type="button" role="menuitem" data-s="' + esc(s) + '">' + (s ? esc(s) : 'All Series') + '</button>'; }).join('');
  function closeDrop() { mx.classList.remove('drop-open'); sBtn.setAttribute('aria-expanded', 'false'); }
  function setSeries(s) { pick = s; sBtn.firstElementChild.textContent = s || 'All Series';
    each(box.querySelectorAll('section'), function (x) { x.hidden = !!s && x.getAttribute('data-s') !== s; });
    each(drop.children, function (b) { if (b.getAttribute('data-s') === s) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); box.scrollTop = 0; }
  sBtn.addEventListener('click', function (e) { e.stopPropagation(); sBtn.setAttribute('aria-expanded', mx.classList.toggle('drop-open')); });
  drop.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; setSeries(b.getAttribute('data-s')); closeDrop(); });
  document.addEventListener('click', function (e) { if (!e.target.closest('#mxDrop')) closeDrop(); });
  setSeries('');

  /* back from a work: the same series, at the same place; any other arrival starts at the top */
  var KEY = 'mx-index';
  addEventListener('pagehide', function () { try { sessionStorage.setItem(KEY, JSON.stringify([pick, box.scrollTop])); } catch (e) {} });
  try { var nav = performance.getEntriesByType('navigation')[0], was = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (was && (/gallery\.html\?from=index/.test(document.referrer) || (nav && nav.type === 'back_forward'))) { setSeries(was[0]); box.scrollTop = was[1]; } } catch (e) {}

  /* menu */
  var btn = $('mxMenuBtn');
  function closeMenu() { document.body.classList.remove('mx-menu-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Menu'); }
  btn.addEventListener('click', function () { var o = document.body.classList.toggle('mx-menu-open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); });
  menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#') { e.preventDefault(); return; } if (e.target === menu || a) closeMenu(); });
  mx.querySelector('[data-search-open]').addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeDrop(); } });
})();

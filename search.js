// Site search (since 2026-11-04): the magnifying glass in the header, left of the account icon, opens a search panel over the
// page. It searches every work shown on the site by title, series, description, medium and orientation, and the site's pages
// (search-data.js, built from the works list by _incoming/make_search.py). Every word typed must match; titles rank first.
// (since 2026-11-30, Grace) a work's year counts too (typing 2024 lists that year's works) and shows after the series; thumbnails
// from assets/thumbs-m70 (the current images; the old assets/thumbs lacked the newer works)
// Keyboard: / opens it, Escape closes, the up / down arrows move through the results and Enter opens one.
(function () {
  const css = `
.srch { position: fixed; inset: 0; z-index: 1000; background: rgba(253, 253, 251, 0.8);   /* (since 2026-11-13, Grace) 80%: the page shows faintly behind */ overflow: auto; display: none; }
.srch.open { display: block; }
.srch-in { width: min(760px, calc(100vw - 48px)); margin: 0 auto; padding: calc(var(--header-h, 80px) + 32px) 0 80px; box-sizing: border-box; }
/* (since 2026-11-06) with nothing typed the search field sits dead centre on the screen (--srch-mid, set from the field's own height);
   once there are results (or a "nothing matches") it rises to the top and they show below it */
.srch:not(.q) .srch-in { padding-top: var(--srch-mid, 40vh); }
@media (prefers-reduced-motion: no-preference) { .srch-in { transition: padding-top 0.4s cubic-bezier(0.22, 1, 0.36, 1); } }
.srch-row { display: flex; align-items: center; gap: 16px; border-bottom: 1px solid #141414; padding-bottom: 10px; }
.srch-row svg { flex: none; color: #141414; }
/* (since 2026-11-15, Grace) the field sits on solid white reaching 25px past the row on every side (a spread shadow, so nothing moves), and the search box has no focus outline: the open panel and the caret already show where typing goes */
.srch-row { background: #FFFFFF; box-shadow: 0 0 0 25px #FFFFFF; }
.srch input:focus, .srch input:focus-visible { outline: none !important; box-shadow: none !important; }
.srch input { flex: 1; min-width: 0; border: none; background: transparent; outline: none; font-family: "Neuzeit Grotesk", "Helvetica Neue", Helvetica, sans-serif; font-size: calc(28px * var(--fs, 1)); letter-spacing: 0.06em; color: #141414; padding: 4px 0; }
.srch input::placeholder { color: #6E6A63; }
/* (since 2026-11-25, Grace) the caret and what is typed sit centred in the field; 40px on the right balances the magnifier and its gap on the left, so they centre on the whole underlined row */
.srch input { text-align: center; padding-right: 40px; }
/* the browser's own clear x (Safari, Chrome) takes 16px on the right once something is typed: 16px on the left balances it */
.srch input::-webkit-search-cancel-button { width: 16px; height: 16px; margin: 0; }
@supports selector(::-webkit-search-cancel-button) { .srch input:not(:placeholder-shown) { padding-left: 16px; } }
.srch-x { position: fixed; top: 20px; right: 24px; width: 44px; height: 44px; border-radius: 9999px; border: none; padding: 0; background: #FFFFFF; color: #1C1C1C; box-shadow: 0 2px 10px rgba(28, 28, 28, 0.15); display: grid; place-items: center; cursor: pointer; }
.srch-count { margin: 14px 0 0; font-family: "Neuzeit Grotesk", "Helvetica Neue", Helvetica, sans-serif; font-size: calc(12px * var(--fs, 1)); letter-spacing: 0.16em; text-transform: uppercase; color: #6E6B66; }
.srch h2 { margin: 36px 0 10px; font-family: "Neuzeit Grotesk", "Helvetica Neue", Helvetica, sans-serif; font-weight: 400; font-size: calc(12px * var(--fs, 1)); letter-spacing: 0.2em; text-transform: uppercase; color: #6E6B66; }
.srch ul { list-style: none; margin: 0; padding: 0; }
/* (since 2026-11-13, Grace) the results (or "nothing matches") on a white box, 40px inside it;
   (since 2026-11-15, Grace) as wide as the field's white (25px past the column each side) */
.srch.q #srch-list { background: #FFFFFF; padding: 40px; margin: 0 -25px; }
/* (since 2026-11-30, Grace) the result count sits on the same white, so no strip of the page shows between the field and the results */
.srch.q .srch-count { background: #FFFFFF; margin: 0 -25px; padding: 14px 25px 24px; }
.srch.q #srch-list > :first-child { margin-top: 0; }
.srch li a { display: flex; align-items: center; gap: 18px; padding: 10px 8px; color: #141414; text-decoration: none; border-radius: 2px; }
.srch li a:hover, .srch li a[aria-selected="true"] { background: #F0F2EF; }
.srch li a:focus-visible { outline: 2px solid #141414; outline-offset: 2px; }
.srch li img { flex: none; width: 72px; height: 48px; object-fit: contain; }
.srch li img.v { width: 48px; height: 72px; margin: 0 12px; }
.srch .t { display: block; font-family: 'EB Garamond', serif; font-size: calc(17px * var(--fs, 1)); letter-spacing: 0.1em; text-transform: uppercase; }
@media (max-width: 400px) { .srch .t { font-size: min(17px, 4.4vw); letter-spacing: 0.06em; } }
.srch .d { display: block; margin-top: 3px; font-family: "Neuzeit Grotesk", "Helvetica Neue", Helvetica, sans-serif; font-size: calc(13px * var(--fs, 1)); color: #5E5B56; }
.srch mark { background: none; color: inherit; text-decoration: underline; text-underline-offset: 3px; }
.srch-empty { margin: 28px 0 0; font-family: "Neuzeit Grotesk", "Helvetica Neue", Helvetica, sans-serif; font-size: calc(14px * var(--fs, 1)); color: #5E5B56; }
/* (since 2026-12-28, Grace: no white on phones and tablets) dark under 1024px, on the live pages (html.m-dark) */
@media (max-width: 1023px) {
  .m-dark .srch { background: rgba(12, 13, 15, 0.9); }
  .m-dark .srch-row, .m-dark .srch.q #srch-list, .m-dark .srch.q .srch-count { background: #1D1F22; } .m-dark .srch-row { box-shadow: 0 0 0 25px #1D1F22; border-bottom-color: #FFFFFF; }
  .m-dark .srch :is(.srch-row svg, input, li a) { color: #FFFFFF; } .m-dark .srch input::placeholder { color: #A9A7A2; } .m-dark .srch input::-webkit-search-cancel-button { filter: invert(1) grayscale(1); }
  .m-dark .srch :is(h2, .srch-count, .d, .srch-empty) { color: #C9C7C2; }
  .m-dark .srch li a:hover, .m-dark .srch li a[aria-selected="true"] { background: rgba(255, 255, 255, 0.1); } .m-dark .srch li a:focus-visible { outline-color: #FFFFFF; }
  .m-dark .srch-x { background: #1D1F22; color: #FFFFFF; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5); }
}
@media (prefers-reduced-motion: no-preference) { .srch.open { animation: srch-in 0.25s ease; } @keyframes srch-in { from { opacity: 0; } } }
`;
  const fold = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const esc = s => (s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let box, input, list, count, opener, sel = -1, links = [];

  function build() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    box = document.createElement('div');
    box.className = 'srch';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Search the site');
    box.innerHTML = `<button type="button" class="srch-x" aria-label="Close search"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m1 1 14 14M1 15 15 1" stroke="currentColor"></path></svg></button>
<div class="srch-in">
  <div class="srch-row"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.75"></circle><path d="m15.5 15.5 5.5 5.5" stroke-linecap="round"></path></svg>
  <input type="search" placeholder="Search works, series, descriptions…" aria-label="Search works, series, descriptions and pages" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="srch-list" aria-autocomplete="list"></div>
  <p class="srch-count" role="status" aria-live="polite"></p>
  <div id="srch-list"></div>
</div>`;
    document.body.appendChild(box);
    input = box.querySelector('input'); list = box.querySelector('#srch-list'); count = box.querySelector('.srch-count');
    // (since 2026-12-15, Grace) upright phones: the prompt is just "Search", the long one was cut off. Tablets (laid out 767px wide when upright) and phones on their side have the long one
    const up = matchMedia('(max-width: 766px) and (orientation: portrait)'), prompt = () => { input.placeholder = up.matches ? 'Search' : 'Search works, series, descriptions…'; };
    prompt(); up.addEventListener('change', prompt);
    box.querySelector('.srch-x').addEventListener('click', close);
    box.addEventListener('click', e => { if (e.target === box) close(); });
    input.addEventListener('input', run);
    addEventListener('resize', centre);
  }
  // the field's middle on the screen's middle: the space above it is half the screen less half the field (the panel's own height,
  // so a browser's toolbar coming and going on a phone is allowed for)
  function centre() { if (box) box.style.setProperty('--srch-mid', Math.max(0, (box.clientHeight - box.querySelector('.srch-row').offsetHeight) / 2) + 'px'); }

  function score(item, words, fields) {
    let s = 0;
    for (const w of words) {
      let hit = false;
      fields.forEach(([text, weight]) => { const t = fold(text); if (t.includes(w)) { hit = true; s += weight * (t.startsWith(w) || t.includes(' ' + w) ? 2 : 1); } });
      if (!hit) return 0;
    }
    return s;
  }
  const mark = (text, words) => { let h = esc(text); words.forEach(w => { if (w.length > 1) h = h.replace(new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); }); return h; };

  const pair = t => (t || '').replace(/ (\S+)$/, '\u00a0$1');   // (since 2026-12-07, Grace) a title's last two words stay together, never one alone on the last line

  function run() {
    const D = window.SEARCH_DATA || { works: [], pages: [] };
    const words = fold(input.value).split(/\s+/).filter(Boolean);
    sel = -1;
    box.classList.toggle('q', words.length > 0);
    if (!words.length) { list.innerHTML = ''; count.textContent = ''; links = []; return; }
    const works = D.works.map(w => ({ w, s: score(w, words, [[w.t, 10], [w.s, 5], [w.d, 3], [w.y || '', 5], [w.m, 1], [w.v ? 'vertical portrait' : 'horizontal landscape', 1]]) })).filter(x => x.s).sort((a, b) => b.s - a.s);
    const pages = D.pages.map(p => ({ p, s: score(p, words, [[p.t, 10], [p.k, 2]]) })).filter(x => x.s).sort((a, b) => b.s - a.s);
    let html = '';
    if (works.length) html += '<h2>Works</h2><ul role="listbox" aria-label="Works">' + works.map(({ w }) =>
      `<li><a role="option" href="${matchMedia('(max-width: 1023px)').matches ? 'gallery.html#work=' : 'Gallery.dc.html#'}${encodeURIComponent(w.f)}"><img class="${w.v ? 'v' : ''}" src="assets/gal-thumbs-m70/${esc(w.f)}" alt="" loading="lazy"><span><span class="t">${mark(pair(w.t), words)}</span><span class="d">${mark(w.s, words)}${w.y ? ' · ' + mark(w.y, words) : ''}${w.d ? ' · ' + mark(w.d, words) : ''}</span></span></a></li>`).join('') + '</ul>';
    if (pages.length) html += '<h2>Pages</h2><ul role="listbox" aria-label="Pages">' + pages.map(({ p }) => `<li><a role="option" href="${esc(p.u)}"><span><span class="t">${mark(pair(p.t), words)}</span></span></a></li>`).join('') + '</ul>';
    list.innerHTML = html || '';
    const n = works.length + pages.length;
    count.textContent = n ? n + (n === 1 ? ' result' : ' results') : '';
    if (!n) list.innerHTML = '<p class="srch-empty">Nothing matches “' + esc(input.value.trim()) + '”. Try a title, a series (Ascent, Core, Structure…), a year (2025, 2024…) or a word from a description.</p>';
    links = [...list.querySelectorAll('a')];
    // a link to the page already open (another work on the gallery, a different About tab) only changes the hash: close the panel too
    links.forEach(a => a.addEventListener('click', () => setTimeout(close, 0)));
  }
  function move(d) {
    if (!links.length) return;
    if (sel >= 0) links[sel].removeAttribute('aria-selected');
    sel = (sel + d + links.length) % links.length;
    links[sel].setAttribute('aria-selected', 'true'); links[sel].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', '');
  }
  let bodyWas = '';
  function open(from) {
    if (!box) build();
    opener = from || document.activeElement;
    // (since 2026-12-02, Grace) the page under it stops scrolling; the body too, so a page whose body scrolls (Gallery, Index) shows no scrollbar of its own and the header stays put
    box.classList.add('open'); document.documentElement.style.overflow = 'hidden'; bodyWas = document.body.style.overflow; document.body.style.overflow = 'hidden';
    centre(); input.focus(); input.select(); run();
  }
  function close() {
    if (!box || !box.classList.contains('open')) return;
    box.classList.remove('open'); document.documentElement.style.overflow = ''; document.body.style.overflow = bodyWas;
    if (opener && opener.focus) opener.focus();
  }

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-search-open]'); if (b) { e.preventDefault(); open(b); } });
  // (since 2026-12-04, Grace: long result lists would not scroll) while the panel is open it takes the wheel itself, in the
  // capture phase, ahead of pages that glide or hijack scrolling underneath (the Index's whole-page glide preventDefaults every
  // wheel) and of the browser latching onto the hidden page scroller; ctrl+wheel (pinch zoom) is left to the browser
  window.addEventListener('wheel', e => {
    if (!box || !box.classList.contains('open') || e.ctrlKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? box.clientHeight : 1;
    box.scrollTop += e.deltaY * unit;
  }, { capture: true, passive: false });
  // the panel's keys come first, so the page's own arrow-key carousels do not move underneath it
  window.addEventListener('keydown', e => {
    const isOpen = box && box.classList.contains('open');
    if (!isOpen) {
      if (e.key === '/' && !(e.target.closest && e.target.closest('input, textarea, select, [contenteditable]'))) { e.preventDefault(); open(); }
      return;
    }
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); links[sel].click(); }
    else if (e.key === 'Tab') {   // keep the focus inside the panel
      const f = [box.querySelector('.srch-x'), input, ...links]; const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
})();

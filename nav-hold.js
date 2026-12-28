/* (since 2026-12-02, Grace) The header no longer blinks going from page to page.
   Home, About, Contact and the artwork page draw their header with the rest of the page once their script has loaded, so for a moment
   after a click the window showed no header at all. A click on a link to another page of the site now notes the header as it stands
   (each box's place, size and look, the page it goes to already in bold), and those pages paint that copy in their first frame, until
   their own header is drawn on the same spot. Gallery and Index have their header in the page itself and only note it.
   (since 2026-12-03, Grace) Nothing in the header jumps or blinks on the way: Gallery and Index paint the copy too, the copy's logo is
   carried inside it (the picture itself, not its address, so it does not have to arrive again), and the copy stays until the page's own
   header is whole: in place, its logo drawn and the nav's font ready. */
(function () {
  var KEY = 'ae-nav-hold', HOLD = document.currentScript && document.currentScript.hasAttribute('data-hold');
  var TEXT = ['font-family', 'font-size', 'font-weight', 'font-style', 'font-variant', 'font-feature-settings', 'font-kerning', 'letter-spacing', 'word-spacing',
    'line-height', 'text-transform', 'text-align', 'text-decoration', 'text-shadow', 'white-space', 'color', '-webkit-font-smoothing'];
  var BOX = ['display', 'flex-direction', 'align-items', 'justify-content', 'gap', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'border-top', 'border-right', 'border-bottom', 'border-left',
    'border-radius', 'box-shadow', 'opacity', 'visibility', 'overflow', 'transform-origin', 'filter', 'mix-blend-mode', 'object-fit', 'object-position', 'vertical-align'];
  function file(href) { try { var u = new URL(href, location.href); return u.origin === location.origin ? (u.pathname.split('/').pop() || 'index.html') : null; } catch (e) { return null; } }
  function css(cs, list, extra) { var s = extra || ''; for (var i = 0; i < list.length; i++) { var v = cs.getPropertyValue(list[i]); if (v !== '') s += list[i] + ':' + v + ';'; } return s; }
  function esc(v) { return String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  // transforms (the logo is scaled) are measured off and put back on the copy, so the copy is not scaled twice
  var TF = null; function tf(el) { var t = TF && TF.get(el); return t ? 'transform:' + t + ';' : ''; }
  function hasText(el) { for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true; return false; }

  // one element as it stands: placed on its parent's box (pr) unless it sits in a line of text
  function copy(el, pr, swap) {
    var cs = getComputedStyle(el);
    if (cs.display === 'none') return '';
    var tag = el.tagName.toLowerCase();
    if (tag === 'svg') {
      var r = el.getBoundingClientRect(), c = el.cloneNode(true); c.removeAttribute('id'); c.removeAttribute('class');
      c.setAttribute('style', 'position:absolute;left:' + (r.left - pr.left) + 'px;top:' + (r.top - pr.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px;margin:0;' + css(cs, ['color', 'opacity', 'visibility', 'overflow', 'transform-origin']) + tf(el));
      return c.outerHTML;
    }
    var inLine = /^inline/.test(cs.display) && el.parentElement && hasText(el.parentElement);
    var r2 = el.getBoundingClientRect(), st = css(cs, TEXT) + css(cs, BOX) + tf(el);
    var sw = swap && swap.get(el); if (sw) st += 'font-weight:' + sw.weight + ';color:' + sw.color + ';';
    if (inLine) st += 'position:relative;margin:0;';
    else st = 'position:absolute;box-sizing:border-box;margin:0;left:' + (r2.left - pr.left) + 'px;top:' + (r2.top - pr.top) + 'px;width:' + r2.width + 'px;height:' + r2.height + 'px;' + st.replace(/(^|;)display:inline-(flex|grid);/, '$1display:$2;').replace(/(^|;)display:inline[^;]*;/, '$1display:block;');   // (since 2026-12-03) flex and grid kept, so a nav word stays centred in its box as on the page (it sat a fraction of a pixel left)
    var a = ''; if (tag === 'img') a = ' src="' + esc(PICS[el.currentSrc || el.src] || el.currentSrc || el.src) + '" alt=""';
    var inner = '', cr = { left: r2.left + el.clientLeft, top: r2.top + el.clientTop };
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) inner += esc(n.nodeValue);
      else if (n.nodeType === 1) inner += copy(n, cr, swap);
    }
    var t = tag === 'img' ? 'img' : (tag === 'span' || tag === 'a' ? 'span' : 'div');
    return t === 'img' ? '<img' + a + ' style="' + esc(st) + '">' : '<' + t + ' style="' + esc(st) + '">' + inner + '</' + t + '>';
  }

  // the header's pictures (the logo) kept as data, so the copy on the next page shows them in its first frame
  var PICS = {}, PKEY = 'ae-nav-pics';
  try { PICS = JSON.parse(sessionStorage.getItem(PKEY) || '{}') || {}; } catch (e) { PICS = {}; }
  function keep() {
    [].slice.call(document.querySelectorAll('header img')).forEach(function (im) {
      var u = im.currentSrc || im.src; if (!u || PICS[u] || /^data:/.test(u) || !window.fetch || !window.FileReader) return;
      PICS[u] = '';   // asked for
      fetch(u).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
        if (!b || b.size > 400000) return;
        var fr = new FileReader(); fr.onload = function () { PICS[u] = fr.result; try { var o = {}; for (var k in PICS) if (PICS[k]) o[k] = PICS[k]; sessionStorage.setItem(PKEY, JSON.stringify(o)); } catch (e) {} }; fr.readAsDataURL(b);
      }).catch(function () {});
    });
  }
  addEventListener('load', function () { keep(); setTimeout(keep, 1500); });

  // (since 2026-12-28, Grace) how many words the menu has: Home's has one more (MORE), so its words stand elsewhere. Between two menus that differ the copy goes as
  // soon as the page's own header is drawn (it waited the full 5 seconds for the words to come to the same place, and then the menu jumped)
  function words(h) { return [].slice.call(h.querySelectorAll('a')).filter(function (a) { return a.offsetWidth && a.textContent.trim(); }).length; }

  function note(to) {
    // desktop header only (over 1024px wide): at 1024 and below, Home's header is not the same as the other pages', so a copy would show the wrong one
    if (!matchMedia('(min-width: 1025px)').matches) return;
    var h = document.querySelector('header'); if (!h || !h.offsetWidth) return;
    var hr = h.getBoundingClientRect(), hs = getComputedStyle(h);
    // the page it goes to in bold, the one it leaves as the others
    var links = [].slice.call(h.querySelectorAll('a[data-t]')).filter(function (a) { return a.offsetWidth; }), on = null, off = null;
    links.forEach(function (a) { var w = parseInt(getComputedStyle(a).fontWeight, 10); if (w >= 600) on = on || a; else if (!a.matches(':hover')) off = off || a; });
    var onW = on ? getComputedStyle(on).fontWeight : '700', onC = on ? getComputedStyle(on).color : 'rgb(20, 20, 20)';
    var offW = off ? getComputedStyle(off).fontWeight : '400', offC = off ? getComputedStyle(off).color : null;
    var swaps = new Map(); links.forEach(function (a) { if (file(a.href) === to) swaps.set(a, { weight: onW, color: onC }); else if (offC) swaps.set(a, { weight: offW, color: offC }); });
    var all = [h].concat([].slice.call(h.querySelectorAll('*'))), undo = [];
    TF = new Map();
    all.forEach(function (el) { var t = getComputedStyle(el).transform; if (t && t !== 'none') { TF.set(el, t); undo.push([el, el.style.getPropertyValue('transform'), el.style.getPropertyPriority('transform'), el.style.getPropertyValue('transition'), el.style.getPropertyPriority('transition')]); el.style.setProperty('transition', 'none', 'important'); el.style.setProperty('transform', 'none', 'important'); } });
    hr = h.getBoundingClientRect();
    var html = copy(h, { left: hr.left, top: hr.top }, swaps);
    undo.forEach(function (u) { u[0].style.setProperty('transform', u[1], u[2]); });
    undo.forEach(function (u) { void getComputedStyle(u[0]).transform; u[0].style.setProperty('transition', u[3], u[4]); });   // settled before the transition is back, so nothing animates
    TF = null;
    var marks = {}; links.forEach(function (a) { var r = a.getBoundingClientRect(); marks[a.getAttribute('data-t')] = [r.left, r.top]; });
    try { sessionStorage.setItem(KEY, JSON.stringify({ n: words(h), html: html, bg: hs.backgroundColor, w: innerWidth, h: innerHeight, to: to, t: Date.now(), marks: marks, left: hr.left, top: hr.top })); } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || (a.target && a.target !== '_self')) return;
    var to = file(a.href), here = file(location.href); if (!to || to === here) return;
    note(to);
  }, true);

  // the copy itself is painted by the short script at the top of each page's <head>, in the page's first frame; this takes it away
  var held = window.__aeNavHold; if (!HOLD || !held) return;
  var d = held.d, box = held.box, t0 = held.t0;
  // gone once the page's own header is drawn where the copy is, with its logo and the nav's font (or after 5 seconds whatever happens)
  function whole(h) {
    var ims = h.querySelectorAll('img'); for (var i = 0; i < ims.length; i++) if (ims[i].offsetWidth && !(ims[i].complete && ims[i].naturalWidth)) return false;
    try { if (document.fonts && !(document.fonts.check('400 12px "Neuzeit Grotesk"') && document.fonts.check('700 12px "Neuzeit Grotesk"'))) return false; } catch (e) {}
    return true;
  }
  (function wait() {
    var h = document.querySelector('header'), ok = false;
    if (h && h.offsetWidth && whole(h)) {
      ok = true;
      if (d.n === words(h)) [].slice.call(h.querySelectorAll('a[data-t]')).forEach(function (a) { var m = d.marks[a.getAttribute('data-t')]; if (!m || !a.offsetWidth) return; var r = a.getBoundingClientRect(); if (Math.abs(r.left - m[0]) > 0.6 || Math.abs(r.top - m[1]) > 0.6) ok = false; });
    }
    if (ok || Date.now() - t0 > 5000) requestAnimationFrame(function () { requestAnimationFrame(function () { box.remove(); }); });
    else requestAnimationFrame(wait);
  })();
})();

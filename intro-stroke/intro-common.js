/* Shared helpers for the intro trials (options 2 to 4). */
(function () {
  'use strict';
  var I = window.Intro = {};

  I.mk = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  I.rng = function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  I.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  I.reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Find the sheet of paper and the painted rectangle on it. */
  I.analyse = function (img, AW) {
    AW = AW || 400;
    var AH = Math.round(AW * img.naturalHeight / img.naturalWidth), n = AW * AH;
    var c = I.mk(AW, AH), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, AW, AH);
    var d = x.getImageData(0, 0, AW, AH).data;
    var pr = 0, pg = 0, pb = 0, cnt = 0, i, X, Y;
    [[2, 2], [AW - 8, 2], [2, AH - 8], [AW - 8, AH - 8]].forEach(function (p) {
      for (Y = p[1]; Y < p[1] + 6; Y++) for (X = p[0]; X < p[0] + 6; X++) { i = (Y * AW + X) * 4; pr += d[i]; pg += d[i + 1]; pb += d[i + 2]; cnt++; }
    });
    pr /= cnt; pg /= cnt; pb /= cnt;
    var like = new Uint8Array(n), paper = new Uint8Array(n), st = new Int32Array(n), sp = 0;
    for (i = 0; i < n; i++) {
      var dr = d[i * 4] - pr, dg = d[i * 4 + 1] - pg, db = d[i * 4 + 2] - pb;
      like[i] = dr * dr + dg * dg + db * db < 34 * 34 ? 1 : 0;
    }
    function seed(i) { if (like[i] && !paper[i]) { paper[i] = 1; st[sp++] = i; } }
    for (X = 0; X < AW; X++) { seed(X); seed((AH - 1) * AW + X); }
    for (Y = 0; Y < AH; Y++) { seed(Y * AW); seed(Y * AW + AW - 1); }
    while (sp) {
      i = st[--sp]; X = i % AW; Y = (i / AW) | 0;
      if (X > 0) seed(i - 1); if (X < AW - 1) seed(i + 1); if (Y > 0) seed(i - AW); if (Y < AH - 1) seed(i + AW);
    }
    var x0 = AW, x1 = 0, y0 = AH, y1 = 0, k;
    for (Y = 0; Y < AH; Y++) { k = 0; for (X = 0; X < AW; X++) if (!paper[Y * AW + X]) k++; if (k > AW * 0.2) { if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
    for (X = 0; X < AW; X++) { k = 0; for (Y = 0; Y < AH; Y++) if (!paper[Y * AW + X]) k++; if (k > AH * 0.2) { if (X < x0) x0 = X; if (X > x1) x1 = X; } }
    if (x1 <= x0 || y1 <= y0) { x0 = 0; y0 = 0; x1 = AW - 1; y1 = AH - 1; }
    return {
      AW: AW, AH: AH, data: d, paper: paper,
      paperCss: 'rgb(' + (pr | 0) + ',' + (pg | 0) + ',' + (pb | 0) + ')',
      box: { x0: x0 / AW, y0: y0 / AH, x1: (x1 + 1) / AW, y1: (y1 + 1) / AH }
    };
  };

  /* The sheet before any paint: the real paper outside, its own grain repeated inside. */
  I.blank = function (img, WW, WH, info) {
    var base = I.mk(WW, WH), b = base.getContext('2d');
    b.drawImage(img, 0, 0, WW, WH);
    var px0 = Math.floor(info.box.x0 * WW) - 5, py0 = Math.floor(info.box.y0 * WH) - 5,
        px1 = Math.ceil(info.box.x1 * WW) + 5, py1 = Math.ceil(info.box.y1 * WH) + 5;
    var th = Math.min(py0 - 6, 120), tw = 240;
    if (th >= 14) {
      var tile = I.mk(tw * 2, th * 2), t = tile.getContext('2d'), sx = Math.floor(WW / 2 - tw / 2), sy = 3;
      t.drawImage(base, sx, sy, tw, th, 0, 0, tw, th);
      t.save(); t.translate(tw * 2, 0); t.scale(-1, 1); t.drawImage(base, sx, sy, tw, th, 0, 0, tw, th); t.restore();
      t.save(); t.translate(0, th * 2); t.scale(1, -1); t.drawImage(tile, 0, 0, tw * 2, th, 0, 0, tw * 2, th); t.restore();
      b.fillStyle = b.createPattern(tile, 'repeat');
    } else { b.fillStyle = info.paperCss; }
    b.fillRect(px0, py0, px1 - px0, py1 - py0);
    I.quilt(base, px0, py0, px1, py1, 17);
    return base;
  };

  /* Cover a rectangle with the sheet's own paper: soft patches lifted at random from the
     side margins, so the grain carries across with no repeat. Returns false if the margins are too thin. */
  I.quilt = function (base, px0, py0, px1, py1, seed) {
    var WW = base.width, WH = base.height, b = base.getContext('2d'), r = I.rng(seed || 17);
    var src = I.mk(WW, WH); src.getContext('2d').drawImage(base, 0, 0);
    var strips = [];
    if (px0 - 12 >= 30) strips.push([6, px0 - 6]);
    if (WW - px1 - 12 >= 30) strips.push([px1 + 6, WW - 6]);
    if (!strips.length) return false;
    var ps = 96; strips.forEach(function (s) { ps = Math.min(ps, s[1] - s[0]); });
    var pc = I.mk(ps, ps), pcx = pc.getContext('2d'), step = ps * 0.45, x, y;
    var g = pcx.createRadialGradient(ps / 2, ps / 2, ps * 0.38, ps / 2, ps / 2, ps * 0.5);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    b.save(); b.beginPath(); b.rect(px0, py0, px1 - px0, py1 - py0); b.clip();
    for (var pass = 0; pass < 2; pass++) {
      for (y = py0 - ps / 2; y < py1; y += step) for (x = px0 - ps / 2; x < px1; x += step) {
        var s = strips[Math.floor(r() * strips.length)];
        var sx = s[0] + r() * (s[1] - s[0] - ps), sy = 4 + r() * (WH - ps - 8);
        pcx.globalCompositeOperation = 'source-over'; pcx.clearRect(0, 0, ps, ps);
        pcx.drawImage(src, sx, sy, ps, ps, 0, 0, ps, ps);
        pcx.globalCompositeOperation = 'destination-in'; pcx.fillStyle = g; pcx.fillRect(0, 0, ps, ps);
        b.drawImage(pc, x + (r() - 0.5) * step * 0.6, y + (r() - 0.5) * step * 0.6);
      }
    }
    b.restore();
    return true;
  };

  /* Soft cloud noise, 0 to 1. */
  I.cloud = function (w, h, seed, cell) {
    var r = I.rng(seed), out = new Float32Array(w * h), amp = 1, tot = 0, o, x, y;
    for (o = 0; o < 4; o++) {
      var cs = Math.max(2, cell / Math.pow(2, o)), gw = Math.ceil(w / cs) + 2, gh = Math.ceil(h / cs) + 2, g = new Float32Array(gw * gh);
      for (x = 0; x < g.length; x++) g[x] = r();
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        var fx = x / cs, fy = y / cs, ix = fx | 0, iy = fy | 0, ax = fx - ix, ay = fy - iy;
        ax = ax * ax * (3 - 2 * ax); ay = ay * ay * (3 - 2 * ay);
        var a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
        out[y * w + x] += amp * (a + (b - a) * ax + (c - a) * ay + (a - b - c + d) * ax * ay);
      }
      tot += amp; amp *= 0.5;
    }
    for (x = 0; x < out.length; x++) out[x] /= tot;
    return out;
  };

  /* Shared ending: the wordmark over the finished painting. */
  I.wordmark = function (el, delay) {
    setTimeout(function () { el.className = 'wordmark on'; }, delay || 0);
    setTimeout(function () { el.className = 'wordmark'; }, (delay || 0) + 2600);
  };

  I.params = function () {
    var qs = new URLSearchParams(location.search);
    return { p: qs.get('p') || 'symbiosis', speed: parseFloat(qs.get('speed')) || 1, qs: qs };
  };
  I.bind = function (ids) {
    function go() {
      var s = [];
      ids.forEach(function (id) { var e = document.getElementById(id); s.push(e.dataset.key + '=' + e.value); });
      location.search = '?' + s.join('&');
    }
    var qs = new URLSearchParams(location.search);
    ids.forEach(function (id) {
      var e = document.getElementById(id), v = qs.get(e.dataset.key);
      if (v) e.value = v;
      e.onchange = go;
    });
  };
})();

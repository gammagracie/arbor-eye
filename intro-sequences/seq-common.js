/* Shared engine for the sequence trials: reads a painting into its colours,
   shapes and strokes, and runs a short sequence that ends on the real picture. */
(function () {
  'use strict';
  var Seq = window.Seq = {};
  var mk = window.Intro.mk, mulberry32 = window.Intro.rng;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  var AW, AH, S, WW, WH;
  Seq.clamp = clamp; Seq.rgb = rgb;

  Seq.read = function (img, width) {
    var base, layers;
    WW = width; WH = Math.round(WW * img.naturalHeight / img.naturalWidth);
    AW = 600; AH = Math.round(AW * WH / WW); S = WW / AW;

    // ---- read the painting small and sort its pixels into colour families ----
    var ac = mk(AW, AH), ax = ac.getContext('2d', { willReadFrequently: true });
    ax.drawImage(img, 0, 0, AW, AH);
    var d = ax.getImageData(0, 0, AW, AH).data, n = AW * AH;
    var rnd = mulberry32(11), K = 12, cen = [[d[0], d[1], d[2]]];
    var i, k, j, x, y;
    var dist = new Float32Array(n);
    for (i = 0; i < n; i++) dist[i] = 1e9;
    while (cen.length < K) {
      var c0 = cen[cen.length - 1], tot = 0;
      for (i = 0; i < n; i += 5) {
        var dr = d[i * 4] - c0[0], dg = d[i * 4 + 1] - c0[1], db = d[i * 4 + 2] - c0[2];
        var q = dr * dr + dg * dg + db * db;
        if (q < dist[i]) dist[i] = q;
        tot += dist[i];
      }
      var pick = rnd() * tot, acc = 0, chosen = 0;
      for (i = 0; i < n; i += 5) { acc += dist[i]; if (acc >= pick) { chosen = i; break; } }
      cen.push([d[chosen * 4], d[chosen * 4 + 1], d[chosen * 4 + 2]]);
    }
    var label = new Uint8Array(n);
    function assign() {
      for (var i = 0; i < n; i++) {
        var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], best = 0, bd = 1e12;
        for (var k = 0; k < cen.length; k++) {
          if (!cen[k]) continue;
          var dr = r - cen[k][0], dg = g - cen[k][1], db = b - cen[k][2], q = dr * dr + dg * dg + db * db;
          if (q < bd) { bd = q; best = k; }
        }
        label[i] = best;
      }
    }
    for (var it = 0; it < 10; it++) {
      assign();
      var sum = []; for (k = 0; k < K; k++) sum.push([0, 0, 0, 0]);
      for (i = 0; i < n; i++) { var s = sum[label[i]]; s[0] += d[i * 4]; s[1] += d[i * 4 + 1]; s[2] += d[i * 4 + 2]; s[3]++; }
      for (k = 0; k < K; k++) if (sum[k][3]) cen[k] = [sum[k][0] / sum[k][3], sum[k][1] / sum[k][3], sum[k][2] / sum[k][3]];
    }

    // ---- the paper: the corner colour, wherever it connects to the edge ----
    var paperK = label[0];
    for (k = 0; k < K; k++) {
      if (k === paperK) continue;
      var e0 = cen[k][0] - cen[paperK][0], e1 = cen[k][1] - cen[paperK][1], e2 = cen[k][2] - cen[paperK][2];
      if (e0 * e0 + e1 * e1 + e2 * e2 < 22 * 22) { for (i = 0; i < n; i++) if (label[i] === k) label[i] = paperK; cen[k] = null; }
    }
    var paper = new Uint8Array(n), st = new Int32Array(n), sp = 0;
    function seed(i) { if (label[i] === paperK && !paper[i]) { paper[i] = 1; st[sp++] = i; } }
    for (x = 0; x < AW; x++) { seed(x); seed((AH - 1) * AW + x); }
    for (y = 0; y < AH; y++) { seed(y * AW); seed(y * AW + AW - 1); }
    while (sp) {
      i = st[--sp]; x = i % AW; y = (i / AW) | 0;
      if (x > 0) seed(i - 1); if (x < AW - 1) seed(i + 1); if (y > 0) seed(i - AW); if (y < AH - 1) seed(i + AW);
    }
    var WHITE = K; // paper-coloured paint inside the picture
    for (i = 0; i < n; i++) if (label[i] === paperK && !paper[i]) label[i] = WHITE;
    cen[WHITE] = cen[paperK].slice();

    // picture bounds
    var bx0 = AW, bx1 = 0, by0 = AH, by1 = 0, cnt;
    for (y = 0; y < AH; y++) { cnt = 0; for (x = 0; x < AW; x++) if (!paper[y * AW + x]) cnt++; if (cnt > AW * 0.2) { if (y < by0) by0 = y; if (y > by1) by1 = y; } }
    for (x = 0; x < AW; x++) { cnt = 0; for (y = 0; y < AH; y++) if (!paper[y * AW + x]) cnt++; if (cnt > AH * 0.2) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; } }
    if (bx1 <= bx0 || by1 <= by0) { bx0 = 0; by0 = 0; bx1 = AW - 1; by1 = AH - 1; }

    // areas; fold specks into the nearest real family
    var area = []; for (k = 0; k <= K; k++) area.push(0);
    for (i = 0; i < n; i++) if (!paper[i]) area[label[i]]++;
    var keep = [];
    for (k = 0; k <= K; k++) if (cen[k] && k !== paperK && area[k] > n * 0.0012) keep.push(k);
    for (i = 0; i < n; i++) {
      if (paper[i] || keep.indexOf(label[i]) >= 0) continue;
      var bd = 1e12, best = keep[0];
      for (j = 0; j < keep.length; j++) {
        var c = cen[keep[j]], q2 = Math.pow(d[i * 4] - c[0], 2) + Math.pow(d[i * 4 + 1] - c[1], 2) + Math.pow(d[i * 4 + 2] - c[2], 2);
        if (q2 < bd) { bd = q2; best = keep[j]; }
      }
      label[i] = best;
    }
    for (k = 0; k <= K; k++) area[k] = 0;
    for (i = 0; i < n; i++) if (!paper[i]) area[label[i]]++;

    // painting order: ground wash, colours large to small, dark line work, white last
    function lum(c) { return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; }
    keep.sort(function (a, b) { return area[b] - area[a]; });
    var bg = keep[0], dark = -1, dl = 80;
    // shades of the ground belong to the ground
    keep.slice(1).forEach(function (k) {
      if (k === WHITE) return;
      var c = cen[k], g = cen[bg];
      if (Math.pow(c[0] - g[0], 2) + Math.pow(c[1] - g[1], 2) + Math.pow(c[2] - g[2], 2) < 60 * 60 && Math.abs((c[0] - c[1]) - (g[0] - g[1])) < 42) {
        for (var i = 0; i < n; i++) if (label[i] === k) label[i] = bg;
        area[bg] += area[k]; area[k] = 0;
      }
    });
    // shades of one paint are painted together
    for (var ka = 1; ka < keep.length; ka++) for (var kb = ka + 1; kb < keep.length; kb++) {
      var A = keep[ka], B = keep[kb];
      if (!area[A] || !area[B] || A === WHITE || B === WHITE) continue;
      var u = cen[A], v = cen[B], dA = Math.max(u[0], u[1], u[2]), dB = Math.max(v[0], v[1], v[2]);
      if (Math.pow(u[0] - v[0], 2) + Math.pow(u[1] - v[1], 2) + Math.pow(u[2] - v[2], 2) < 52 * 52 && Math.abs((u[0] - u[2]) - (v[0] - v[2])) < 40) {
        for (i = 0; i < n; i++) if (label[i] === B) label[i] = A;
        area[A] += area[B]; area[B] = 0;
      }
    }
    var rest = keep.slice(1).filter(function (k) { return area[k] > 0; });
    rest.forEach(function (k) { var m = Math.max(cen[k][0], cen[k][1], cen[k][2]); if (k !== WHITE && m < dl) { dl = m; dark = k; } });
    var order = rest.filter(function (k) { return k !== dark && k !== WHITE; });
    if (dark >= 0) order.push(dark);
    if (rest.indexOf(WHITE) >= 0) order.push(WHITE);

    // ---- tidy the colour map: no thin fringes or specks, only shapes a brush could make ----
    function regrow(good) {
      var q = new Int32Array(n), h = 0, e = 0, i, x, y;
      for (i = 0; i < n; i++) if (good[i]) q[e++] = i;
      if (!e) return;
      while (h < e) {
        i = q[h++]; x = i % AW; y = (i / AW) | 0;
        [x > 0 ? i - 1 : -1, x < AW - 1 ? i + 1 : -1, y > 0 ? i - AW : -1, y < AH - 1 ? i + AW : -1].forEach(function (m) {
          if (m >= 0 && !good[m] && !paper[m]) { good[m] = 1; label[m] = label[i]; q[e++] = m; }
        });
      }
    }
    (function () {
      var solid = new Uint8Array(n), x, y, i, dx, dy, ok;
      for (y = 1; y < AH - 1; y++) for (x = 1; x < AW - 1; x++) {
        i = y * AW + x; if (paper[i]) continue; ok = true;
        for (dy = -1; dy <= 1 && ok; dy++) for (dx = -1; dx <= 1; dx++) if (paper[i + dy * AW + dx] || label[i + dy * AW + dx] !== label[i]) { ok = false; break; }
        if (ok) for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) solid[i + dy * AW + dx] = 1;
      }
      regrow(solid);
      var seen = new Uint8Array(n), good = new Uint8Array(n), stk = new Int32Array(n);
      for (var i0 = 0; i0 < n; i0++) {
        if (paper[i0] || seen[i0]) continue;
        var sp = 0, px = []; stk[sp++] = i0; seen[i0] = 1;
        while (sp) {
          i = stk[--sp]; px.push(i); x = i % AW; y = (i / AW) | 0;
          [x > 0 ? i - 1 : -1, x < AW - 1 ? i + 1 : -1, y > 0 ? i - AW : -1, y < AH - 1 ? i + AW : -1].forEach(function (m) {
            if (m >= 0 && !seen[m] && !paper[m] && label[m] === label[i0]) { seen[m] = 1; stk[sp++] = m; }
          });
        }
        if (px.length >= 26) px.forEach(function (p) { good[p] = 1; });
      }
      regrow(good);
    })();

    // ---- canvases ----
    base = mk(WW, WH);

    // a colour family as a soft-edged shape: blurred, then firmed up, so outlines curve instead of stepping
    function maskCanvas(test, lo, hi) {
      var a = new Float32Array(n), b = new Float32Array(n), i, x, y, v, pass, R = 2;
      for (i = 0; i < n; i++) a[i] = test(i) ? 1 : 0;
      for (pass = 0; pass < 2; pass++) {
        for (y = 0; y < AH; y++) { v = 0; for (x = -R; x < AW; x++) { if (x + R < AW) v += a[y * AW + x + R]; if (x - R - 1 >= 0) v -= a[y * AW + x - R - 1]; if (x >= 0) b[y * AW + x] = v / (Math.min(AW - 1, x + R) - Math.max(0, x - R) + 1); } }
        for (x = 0; x < AW; x++) { v = 0; for (y = -R; y < AH; y++) { if (y + R < AH) v += b[(y + R) * AW + x]; if (y - R - 1 >= 0) v -= b[(y - R - 1) * AW + x]; if (y >= 0) a[y * AW + x] = v / (Math.min(AH - 1, y + R) - Math.max(0, y - R) + 1); } }
      }
      if (lo === undefined) { lo = 0.12; hi = 0.5; }
      var m = mk(AW, AH), mx = m.getContext('2d'), id = mx.createImageData(AW, AH);
      for (i = 0; i < n; i++) {
        v = clamp((a[i] - lo) / (hi - lo), 0, 1); v = v * v * (3 - 2 * v);
        id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = 255; id.data[i * 4 + 3] = v * 255;
      }
      mx.putImageData(id, 0, 0); return m;
    }
    var paperCut = null;
    // one paint only: the family's own colour, keeping just the light and dark of the brushwork
    var full = null, fullLum = null;
    function onePaint(col) {
      var i, N = WW * WH;
      if (!full) {
        var fc = mk(WW, WH), fx = fc.getContext('2d', { willReadFrequently: true });
        fx.drawImage(img, 0, 0, WW, WH); full = fx.getImageData(0, 0, WW, WH).data;
        fullLum = new Float32Array(N);
        for (i = 0; i < N; i++) fullLum[i] = 0.3 * full[i * 4] + 0.59 * full[i * 4 + 1] + 0.11 * full[i * 4 + 2];
      }
      var c = mk(WW, WH), x = c.getContext('2d'), id = x.createImageData(WW, WH), o = id.data;
      var cl = Math.max(1, 0.3 * col[0] + 0.59 * col[1] + 0.11 * col[2]);
      for (i = 0; i < N; i++) {
        var f = clamp(fullLum[i] / cl, 0.84, 1.16);
        o[i * 4] = Math.min(255, col[0] * f); o[i * 4 + 1] = Math.min(255, col[1] * f); o[i * 4 + 2] = Math.min(255, col[2] * f); o[i * 4 + 3] = 255;
      }
      x.putImageData(id, 0, 0); return c;
    }
    function layerImage(test, dilate, col, firm) {
      var m = firm ? maskCanvas(test, 0.3, 0.5) : maskCanvas(test), L = mk(WW, WH), lx = L.getContext('2d');
      lx.imageSmoothingEnabled = true; lx.imageSmoothingQuality = 'high';
      var r; lx.drawImage(m, 0, 0, WW, WH);
      lx.globalCompositeOperation = 'source-in';
      lx.drawImage(col ? onePaint(col) : img, 0, 0, WW, WH);
      if (paperCut) { lx.globalCompositeOperation = 'destination-out'; lx.drawImage(paperCut, 0, 0, WW, WH); }
      return L;
    }

    // blank paper: the real sheet outside the picture, its own grain repeated inside
    var bcx = base.getContext('2d');
    bcx.drawImage(img, 0, 0, WW, WH);
    var px0 = Math.floor(bx0 * S) - 4, py0 = Math.floor(by0 * S) - 4, px1 = Math.ceil((bx1 + 1) * S) + 4, py1 = Math.ceil((by1 + 1) * S) + 4;
    var pc = cen[paperK], paperCss = 'rgb(' + (pc[0] | 0) + ',' + (pc[1] | 0) + ',' + (pc[2] | 0) + ')';
    var th = Math.min(py0 - 6, 120), tw = 240;
    if (th >= 14) {
      var tile = mk(tw * 2, th * 2), tx = tile.getContext('2d');
      var sx = Math.max(4, Math.floor(WW / 2 - tw / 2)), sy = 3;
      tx.drawImage(base, sx, sy, tw, th, 0, 0, tw, th);
      tx.save(); tx.translate(tw * 2, 0); tx.scale(-1, 1); tx.drawImage(base, sx, sy, tw, th, 0, 0, tw, th); tx.restore();
      tx.save(); tx.translate(0, th * 2); tx.scale(1, -1); tx.drawImage(tile, 0, 0, tw * 2, th, 0, 0, tw * 2, th); tx.restore();
      bcx.fillStyle = bcx.createPattern(tile, 'repeat');
    } else { bcx.fillStyle = paperCss; }
    bcx.fillRect(px0, py0, px1 - px0, py1 - py0);
    window.Intro.quilt(base, px0, py0, px1, py1, 17);
    paperCut = maskCanvas(function (i) { return paper[i] === 1; }, 0.4, 0.75);
    // ground wash: the background colour carried under everything that sits on it
    var bgSrc = mk(AW, AH), gx = bgSrc.getContext('2d');
    var plain = new Uint8Array(n);
    for (i = 0; i < n; i++) plain[i] = label[i] === bg && (lum(cen[bg]) < 80 || Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 88) ? 1 : 0;
    function ground(rad) {
      return function (i) {
        if (!plain[i] || paper[i]) return false;
        var x = i % AW, y = (i / AW) | 0;
        for (var dy = -rad; dy <= rad; dy++) for (var dx = -rad; dx <= rad; dx++) {
          var nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= AW || ny >= AH) continue;
          if (!plain[ny * AW + nx] && !paper[ny * AW + nx]) return false;
        }
        return true;
      };
    }
    gx.drawImage(maskCanvas(ground(3), 0.5, 0.95), 0, 0);
    gx.globalCompositeOperation = 'source-in'; gx.drawImage(img, 0, 0, AW, AH);
    var pyr = [bgSrc], w = AW, h = AH;
    while (w > 6 && h > 6) {
      w = Math.ceil(w / 2); h = Math.ceil(h / 2);
      var p = mk(w, h); p.getContext('2d').drawImage(pyr[pyr.length - 1], 0, 0, w, h); pyr.push(p);
    }
    var wash = mk(WW, WH), wx = wash.getContext('2d');
    wx.imageSmoothingQuality = 'high';
    wx.fillStyle = 'rgb(' + (cen[bg][0] | 0) + ',' + (cen[bg][1] | 0) + ',' + (cen[bg][2] | 0) + ')';
    wx.fillRect(0, 0, WW, WH);
    for (j = pyr.length - 1; j >= 1; j--) for (var r = 0; r < 4; r++) wx.drawImage(pyr[j], 0, 0, WW, WH);
    wx.drawImage(layerImage(ground(3), 1, cen[bg]), 0, 0);
    wx.globalCompositeOperation = 'destination-out';
    wx.drawImage(paperCut, 0, 0, WW, WH);
    wx.globalCompositeOperation = 'source-over';

    layers = [{ wash: true, img: wash, strokes: washStrokes(bx0 * S, by0 * S, (bx1 + 1) * S, (by1 + 1) * S, rnd) }];
    order.forEach(function (k) {
      layers.push({
        col: cen[k], k: k, dark: k === dark, white: k === WHITE,
        img: layerImage(function (i) { return label[i] === k && !paper[i]; }, 3, cen[k], true),
        strokes: strokesFor(label, paper, k, rnd)
      });
    });

    // the painted picture alone, lifted off its paper
    var art = mk(WW, WH), arx = art.getContext('2d');
    arx.drawImage(img, 0, 0, WW, WH);
    arx.globalCompositeOperation = 'destination-out'; arx.drawImage(paperCut, 0, 0, WW, WH);

    // every shape on the ground as one closed outline, biggest first so small ones sit on top
    var pieces = [], seenP = new Uint8Array(n), stkP = new Int32Array(n), groundMain = 0;
    var all = [];
    for (var i1 = 0; i1 < n; i1++) {
      if (paper[i1] || seenP[i1]) continue;
      var spp = 0, pxs = [], lab = label[i1]; stkP[spp++] = i1; seenP[i1] = 1;
      while (spp) {
        i = stkP[--spp]; pxs.push(i); x = i % AW; y = (i / AW) | 0;
        var nb4 = [x > 0 ? i - 1 : -1, x < AW - 1 ? i + 1 : -1, y > 0 ? i - AW : -1, y < AH - 1 ? i + AW : -1];
        for (j = 0; j < 4; j++) { var m4 = nb4[j]; if (m4 >= 0 && !seenP[m4] && !paper[m4] && label[m4] === lab) { seenP[m4] = 1; stkP[spp++] = m4; } }
      }
      if (lab === bg) groundMain = Math.max(groundMain, pxs.length);
      if (pxs.length >= 45) all.push({ k: lab, px: pxs });
    }
    all.forEach(function (c) {
      if (c.k === bg && c.px.length > groundMain * 0.25) return;
      var pts = outline(c.px); if (!pts) return;
      var A = 0, cx = 0, cy = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      pts.forEach(function (p, i) {
        var q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; cx += p[0]; cy += p[1];
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
      });
      pieces.push({ k: c.k, col: cen[c.k], pts: pts, area: Math.abs(A / 2), cx: cx / pts.length, cy: cy / pts.length,
        x0: x0, y0: y0, x1: x1, y1: y1, rank: c.k === bg ? 99 : order.indexOf(c.k), dark: c.k === dark });
    });
    pieces.sort(function (a, b) { return b.area - a.area; });

    return { img: img, WW: WW, WH: WH, S: S, blank: base, wash: wash, art: art, layers: layers, pieces: pieces, order: order,
      bg: cen[bg], paperCss: paperCss, box: { x0: bx0 * S, y0: by0 * S, x1: (bx1 + 1) * S, y1: (by1 + 1) * S } };
  };

  // walk round the outside of a shape, then ease the steps out of the line
  function outline(px) {
    var on = {}, i, top = px[0];
    for (i = 0; i < px.length; i++) { on[px[i]] = 1; if (px[i] < top) top = px[i]; }
    var D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    function has(x, y) { return x >= 0 && y >= 0 && x < AW && y < AH && on[y * AW + x]; }
    var sx = top % AW, sy = (top / AW) | 0, x = sx, y = sy, dir = 0, out = [], guard = 0, first = -1;
    do {
      var f = false;
      for (i = 0; i < 8; i++) {
        var q = (dir + 6 + i) % 8;
        if (has(x + D[q][0], y + D[q][1])) {
          if (x === sx && y === sy) { if (first < 0) first = q; else if (q === first && out.length > 2) { guard = 1e9; f = true; break; } }
          out.push([x, y]); x += D[q][0]; y += D[q][1]; dir = q; f = true; break;
        }
      }
      if (!f) return null;
    } while (++guard < 20000);
    if (out.length < 12) return null;
    var pass, k;
    for (pass = 0; pass < 5; pass++) {
      k = out.length;
      out = out.map(function (p, i) { var a = out[(i + k - 1) % k], b = out[(i + 1) % k]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
    }
    // even spacing, and out to the pixel edge
    var N = 110, cum = [0], tot = 0; k = out.length;
    for (i = 0; i < k; i++) { var a = out[i], b = out[(i + 1) % k]; tot += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(tot); }
    var res = [], g = 0;
    for (i = 0; i < N; i++) {
      var d = tot * i / N; while (cum[g + 1] < d) g++;
      var u = out[g % k], v = out[(g + 1) % k], h = (d - cum[g]) / ((cum[g + 1] - cum[g]) || 1);
      res.push([u[0] + (v[0] - u[0]) * h, u[1] + (v[1] - u[1]) * h]);
    }
    return res.map(function (p, i) {
      var a = res[(i + N - 1) % N], b = res[(i + 1) % N], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
      return [(p[0] + 0.5 + ty / l * 0.8) * S, (p[1] + 0.5 - tx / l * 0.8) * S];
    });
  }
  Seq.trace = function (ctx, pts) {
    var n = pts.length, a = pts[n - 1], b = pts[0]; ctx.beginPath(); ctx.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    for (var i = 0; i < n; i++) { a = pts[i]; b = pts[(i + 1) % n]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    ctx.closePath();
  };

  // big wet swipes for the ground
  function washStrokes(x0, y0, x1, y1, rnd) {
    var out = [], nS = 5, bh = (y1 - y0) / nS;
    for (var i = 0; i < nS; i++) {
      var pts = [], yy = y0 + (i + 0.5) * bh, ph = rnd() * 6.28, amp = bh * 0.18, m = 26;
      for (var j = 0; j <= m; j++) {
        var f = j / m, xx = x0 - 30 + (x1 - x0 + 60) * f;
        pts.push([xx, yy + Math.sin(ph + f * 5.5) * amp]);
      }
      if (i % 2) pts.reverse();
      out.push(finish({ pts: pts, w: bh * 2 }, rnd));
    }
    return out;
  }

  // strokes that cover one colour family, shape by shape
  function strokesFor(label, paper, k, rnd) {
    var n = AW * AH, seen = new Uint8Array(n), stack = new Int32Array(n), comps = [];
    for (var i0 = 0; i0 < n; i0++) {
      if (label[i0] !== k || paper[i0] || seen[i0]) continue;
      var sp = 0, px = []; stack[sp++] = i0; seen[i0] = 1;
      while (sp) {
        var i = stack[--sp]; px.push(i);
        var x = i % AW, y = (i / AW) | 0;
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          var nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= AW || ny >= AH) continue;
          var q = ny * AW + nx;
          if (!seen[q] && label[q] === k && !paper[q]) { seen[q] = 1; stack[sp++] = q; }
        }
      }
      comps.push(px);
    }
    var groups = [];
    comps.forEach(function (px) {
      var a = px.length, cx = 0, cy = 0, i;
      for (i = 0; i < a; i++) { cx += px[i] % AW; cy += (px[i] / AW) | 0; }
      cx /= a; cy /= a;
      var g = { cx: cx, cy: cy, strokes: [] };
      if (a < 6) {
        g.strokes.push(finish({ pts: [[cx * S - 1, cy * S], [cx * S + 2, cy * S + 1]], w: (2.6 * Math.sqrt(a / 3.14) + 2) * S }, rnd));
        groups.push(g); return;
      }
      var sxx = 0, syy = 0, sxy = 0;
      for (i = 0; i < a; i++) { var ex = px[i] % AW - cx, ey = ((px[i] / AW) | 0) - cy; sxx += ex * ex; syy += ey * ey; sxy += ex * ey; }
      var th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ux = Math.cos(th), uy = Math.sin(th), vx = -uy, vy = ux;
      var us = new Float32Array(a), vs = new Float32Array(a), uMin = 1e9, uMax = -1e9, vMin = 1e9, vMax = -1e9;
      for (i = 0; i < a; i++) {
        var X = px[i] % AW, Y = (px[i] / AW) | 0, u = X * ux + Y * uy, v = X * vx + Y * vy;
        us[i] = u; vs[i] = v; if (u < uMin) uMin = u; if (u > uMax) uMax = u; if (v < vMin) vMin = v; if (v > vMax) vMax = v;
      }
      var uR = uMax - uMin + 1, vR = vMax - vMin + 1;

      // outlines: one line drawn round the shape
      if (a > 110 && a / (uR * vR) < 0.42) {
        var NB = 44, bc = new Float32Array(NB), br = new Float32Array(NB), br2 = new Float32Array(NB);
        for (i = 0; i < a; i++) {
          var rx = px[i] % AW - cx, ry = ((px[i] / AW) | 0) - cy, rr = Math.sqrt(rx * rx + ry * ry);
          var b = Math.floor((Math.atan2(ry, rx) + Math.PI) / (2 * Math.PI) * NB) % NB;
          bc[b]++; br[b] += rr; br2[b] += rr * rr;
        }
        var occ = 0, coh = 0, mr = 0;
        for (b = 0; b < NB; b++) if (bc[b]) {
          occ++; var m = br[b] / bc[b], sd = Math.sqrt(Math.max(0, br2[b] / bc[b] - m * m));
          if (sd < 0.22 * m + 1.5) coh++; mr += m;
        }
        if (occ >= NB * 0.93 && coh >= NB * 0.85) {
          mr /= occ; var pts = [], j0 = Math.floor(rnd() * NB), dir = rnd() < 0.5 ? 1 : -1, last = mr;
          for (var jj = 0; jj <= NB + 2; jj++) {
            b = ((j0 + dir * jj) % NB + NB) % NB;
            var rad = bc[b] ? br[b] / bc[b] : last; last = rad;
            var ang = (b + 0.5) / NB * 2 * Math.PI - Math.PI;
            pts.push([(cx + Math.cos(ang) * rad) * S, (cy + Math.sin(ang) * rad) * S]);
          }
          g.strokes.push(finish({ pts: smooth(pts), w: (a / (6.283 * mr) * 2.5 + 3.5) * S }, rnd));
          groups.push(g); return;
        }
      }

      // everything else: brush-wide passes along the shape's own direction
      var thick = a / uR, bw = clamp(thick, 11, 26), nb = vR <= bw * 1.5 ? 1 : Math.ceil(vR / bw), bh = vR / nb;
      var step = 2, nbins = Math.ceil(uR / step) + 1;
      var cntA = new Float32Array(nb * nbins), sv = new Float32Array(nb * nbins);
      for (i = 0; i < a; i++) {
        var bb = Math.min(nb - 1, Math.floor((vs[i] - vMin) / bh)), jb = Math.floor((us[i] - uMin) / step);
        cntA[bb * nbins + jb]++; sv[bb * nbins + jb] += vs[i];
      }
      for (var b2 = 0; b2 < nb; b2++) {
        var run = [], gap = 0, maxc = 0;
        var flush = function () {
          if (!run.length) return;
          if (run.length === 1) run.push([run[0][0] + step, run[0][1]]);
          var pts = run.map(function (p) { return [(p[0] * ux + p[1] * vx) * S + S / 2, (p[0] * uy + p[1] * vy) * S + S / 2]; });
          if (b2 % 2) pts.reverse();
          var wA = nb === 1 ? Math.min(vR, maxc / step * 1.25) * 1.45 + 3 : bh * 1.95 + 2;
          g.strokes.push(finish({ pts: smooth(pts), w: wA * S }, rnd));
          run = []; maxc = 0;
        };
        for (var jq = 0; jq < nbins; jq++) {
          var cc = cntA[b2 * nbins + jq];
          if (cc) { run.push([uMin + (jq + 0.5) * step, sv[b2 * nbins + jq] / cc]); gap = 0; if (cc > maxc) maxc = cc; }
          else if (run.length && ++gap > 2) flush();
        }
        flush();
      }
      groups.push(g);
    });
    // work across the sheet the way a hand would, left to right in loose rows
    groups.sort(function (p, q) {
      var rp = Math.floor(p.cy / (AH / 2.2)), rq = Math.floor(q.cy / (AH / 2.2));
      return rp !== rq ? rp - rq : p.cx - q.cx;
    });
    var out = [];
    groups.forEach(function (g) { g.strokes.forEach(function (s) { out.push(s); }); });
    return out;
  }

  function smooth(pts) {
    if (pts.length < 4) return pts;
    var out = [pts[0]];
    for (var i = 1; i < pts.length - 1; i++) out.push([(pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4]);
    out.push(pts[pts.length - 1]); return out;
  }
  function finish(s, rnd) {
    var cum = [0], L = 0, i;
    for (i = 1; i < s.pts.length; i++) { L += Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]); cum.push(L); }
    s.cum = cum; s.len = Math.max(L, 0.01); s.done = 0;
    s.vl = Math.max(s.len, s.w * 0.6); s.tip = Math.floor(rnd() * 3); s.flip = rnd() < 0.5 ? 1 : -1;
    return s;
  }
  function schedule(L, dur) {
    var t = 0, ov = 0.34, i, s;
    for (i = 0; i < L.strokes.length; i++) { s = L.strokes[i]; s.d = 0.22 + Math.pow(s.len + s.w, 0.75) / 110; s.t = t; t += s.d * ov; }
    var total = 0; L.strokes.forEach(function (s) { total = Math.max(total, s.t + s.d); });
    var f = total ? dur / total : 1;
    L.strokes.forEach(function (s) { s.t *= f; s.d *= f; });
  }
  function at(s, dd, off, out) {
    var c = s.cum, i = s._i || 0;
    if (c[i] > dd) i = 0;
    while (i < c.length - 2 && c[i + 1] < dd) i++;
    s._i = i;
    var a = s.pts[i], b = s.pts[i + 1], seg = c[i + 1] - c[i] || 1, f = clamp((dd - c[i]) / seg, 0, 1);
    var tx = (b[0] - a[0]) / seg, ty = (b[1] - a[1]) / seg;
    out[0] = a[0] + (b[0] - a[0]) * f - ty * off; out[1] = a[1] + (b[1] - a[1]) * f + tx * off;
  }
  var P = [0, 0];
  // the brush: a soft flat tip whose hairs are laid out once, so they leave long faint streaks
  var tips = [5, 8, 13].map(function (seed) {
    var r = mulberry32(seed), T = 160, c = mk(T, T), x = c.getContext('2d'), g, i;
    function blob(px, py, rad, a) {
      g = x.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.5, 'rgba(255,255,255,' + a * 0.55 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }
    x.save(); x.translate(T / 2, T / 2); x.scale(0.55, 1); blob(0, 0, T * 0.48, 0.34); x.restore();
    for (i = 0; i < 17; i++) {
      var o = (i + 0.5) / 17 * 2 - 1, reach = Math.sqrt(1 - o * o);
      blob(T / 2 + (r() - 0.5) * T * 0.3 * reach, T / 2 + o * T * 0.42, T * (0.035 + r() * 0.045), 0.12 + r() * 0.5);
    }
    return c;
  });
  // a firmer brush for the colours laid over the ground: a loaded flat tip with a crisp edge and a few dry hairs
  var hardTips = [21, 34, 55].map(function (seed) {
    var r = mulberry32(seed), T = 160, c = mk(T, T), x = c.getContext('2d'), i;
    x.fillStyle = '#fff';
    x.beginPath(); x.ellipse(T / 2, T / 2, T * 0.2, T * 0.44, 0, 0, 6.2832); x.fill();
    for (i = 0; i < 9; i++) {
      var o = (i + 0.5) / 9 * 2 - 1;
      x.beginPath(); x.ellipse(T / 2 + (r() - 0.5) * T * 0.16, T / 2 + o * T * 0.45, T * (0.03 + r() * 0.03), T * (0.03 + r() * 0.03), 0, 0, 6.2832); x.fill();
    }
    // dry gaps between hairs
    x.globalCompositeOperation = 'destination-out';
    for (i = 0; i < 5; i++) { x.globalAlpha = 0.35 + r() * 0.4; x.fillRect(0, T * (0.12 + r() * 0.76), T, T * (0.008 + r() * 0.012)); }
    return c;
  });
  var Q = [0, 0];
  function paint(ctx, s, d0, d1, hard) {
    var gap = Math.max(2.5, s.w * 0.07), k = Math.ceil(d0 / gap), dd, pos, sc;
    ctx.globalAlpha = hard ? 0.95 : 0.5;
    for (; (dd = k * gap) < d1; k++) {
      pos = Math.min(dd, s.len); at(s, pos, 0, P);
      at(s, Math.min(s.len, pos + gap * 2), 0, Q); var bx = Q[0], by = Q[1];
      at(s, Math.max(0, pos - gap * 2), 0, Q);
      // press down as the mark begins
      sc = 0.6 + 0.4 * ease(dd / (s.w * 0.5));
      ctx.save(); ctx.translate(P[0], P[1]); ctx.rotate(Math.atan2(by - Q[1], bx - Q[0])); ctx.scale(sc, sc * s.flip);
      ctx.drawImage((hard ? hardTips : tips)[s.tip], -s.w / 2, -s.w / 2, s.w, s.w); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function ease(x) { return x <= 0 ? 0 : x >= 1 ? 1 : 0.5 - Math.cos(Math.PI * x) / 2; }

  Seq.ease = ease; Seq.finish = finish; Seq.schedule = schedule; Seq.paint = paint;
  Seq.out = function (x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); };

  // a brush mask that fills in as its strokes are drawn
  Seq.Mask = function (w, h, strokes, hard) {
    var MS = 0.4, c = mk(Math.round(w * MS), Math.round(h * MS)), x = c.getContext('2d');
    x.setTransform(MS, 0, 0, MS, 0, 0);
    this.c = c; this.full = 0;
    this.reset = function () { x.clearRect(0, 0, w, h); this.full = 0; strokes.forEach(function (s) { s.done = 0; }); };
    this.draw = function (lt) {
      strokes.forEach(function (s) {
        if (lt < s.t || s.done >= s.vl) return;
        var to = ease((lt - s.t) / s.d) * s.vl;
        if (to > s.done) { paint(x, s, s.done, to, hard); s.done = to; }
      });
    };
    // the last thin places fill gently
    this.fill = function (u) {
      if (u <= this.full) return;
      x.globalAlpha = Math.min(1, (u - this.full) / (1 - this.full)); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; this.full = u;
    };
  };
  Seq.through = function (tmp, mask, img) {
    var t = tmp.getContext('2d'); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, tmp.width, tmp.height);
    t.imageSmoothingQuality = 'high'; t.drawImage(mask.c, 0, 0, tmp.width, tmp.height);
    t.globalCompositeOperation = 'source-in'; t.drawImage(img, 0, 0); return tmp;
  };

  /* The page around a sequence: loading, menus, replay, skip, ending. */
  Seq.run = function (build) {
    var qs = new URLSearchParams(location.search), $ = function (i) { return document.getElementById(i); };
    var end = qs.get('p') || 'symbiosis', speed = parseFloat(qs.get('speed')) || 1;
    var selP = $('selP'), selS = $('selSpeed'); selP.value = end; selS.value = String(speed);
    selP.onchange = selS.onchange = function () { location.search = '?p=' + selP.value + '&speed=' + selS.value; };
    var trio = ['emergence', 'affinity', 'script'].filter(function (p) { return p !== end; }).slice(0, 2).concat(end);
    if (end === 'emergence' || end === 'affinity') trio = ['symbiosis', end === 'affinity' ? 'emergence' : 'affinity', end];
    var canvas = $('c'), ctx = canvas.getContext('2d'), wm = $('wordmark'), raf = 0, t0 = 0, over = false, seq, timers = [];
    var imgs = trio.map(function (p) { var i = new Image(); i.src = '../assets/home-h4/' + p + '.jpg'; return i; });
    $('final').style.opacity = 0;
    Promise.all(imgs.map(function (i) { return new Promise(function (ok) { if (i.complete) ok(); else i.onload = ok; }); })).then(function () {
      var reads = [], k = 0;
      (function next() {
        if (k < 3) { reads.push(Seq.read(imgs[k++], 1400)); setTimeout(next, 0); return; }
        var last = reads[2];
        canvas.width = last.WW; canvas.height = last.WH; $('frame').style.aspectRatio = last.WW + ' / ' + last.WH;
        document.body.style.background = last.paperCss; $('final').src = imgs[2].src;
        seq = build(reads, last.WW, last.WH);
        window.__intro = { end: seq.end, reads: reads, seek: function (t) { cancelAnimationFrame(raf); clear(); seq.reset(); canvas.style.transition = 'none'; canvas.style.opacity = 1; wm.className = 'wordmark'; for (var q = 0; q < t; q += 1 / 30) seq.draw(ctx, q); seq.draw(ctx, t); } };
        if (Intro.reduce) finish(true); else start();
      })();
    });
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function start() {
      cancelAnimationFrame(raf); clear(); over = false; seq.reset(); wm.className = 'wordmark';
      canvas.style.transition = 'none'; canvas.style.opacity = 1; t0 = performance.now(); raf = requestAnimationFrame(tick);
    }
    function tick(now) {
      var t = Math.max(0, (now - t0) / 1000 * speed); seq.draw(ctx, Math.min(t, seq.end));
      if (t >= seq.end) finish(false); else raf = requestAnimationFrame(tick);
    }
    function finish(now) {
      if (over) return; over = true; cancelAnimationFrame(raf);
      var f = now ? 0 : 0.9; $('final').style.opacity = 1; canvas.style.transition = 'opacity ' + f + 's ease'; canvas.style.opacity = 0;
      timers.push(setTimeout(function () { wm.className = 'wordmark on'; }, f * 600), setTimeout(function () { wm.className = 'wordmark'; }, f * 600 + 2600));
    }
    $('stage').addEventListener('click', function () { if (seq && !over) finish(false); });
    $('replay').addEventListener('click', function () { if (seq) start(); });
  };
})();

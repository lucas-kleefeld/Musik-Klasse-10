/* Kleiner QR-Code-Erzeuger (Byte-Modus, Fehlerkorrektur L, Version 1–40), ohne fremde Bibliotheken.
   Aufbau nach ISO/IEC 18004. window.QR.svg(text) liefert ein SVG. */
(function () {
  var ECC = [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
  var BLOECKE = [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25];

  function rohModule(v) {
    var n = (16 * v + 128) * v + 64;
    if (v >= 2) { var a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v >= 7) n -= 36; }
    return n;
  }
  function datenBytes(v) { return Math.floor(rohModule(v) / 8) - ECC[v] * BLOECKE[v]; }
  function mul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
    return z & 0xFF;
  }
  function teiler(grad) {
    var r = []; for (var i = 0; i < grad - 1; i++) r.push(0); r.push(1);
    var w = 1;
    for (i = 0; i < grad; i++) {
      for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], w); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
      w = mul(w, 2);
    }
    return r;
  }
  function rest(daten, t) {
    var r = t.map(function () { return 0; });
    daten.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      t.forEach(function (c, i) { r[i] ^= mul(c, f); });
    });
    return r;
  }
  function ausrichtung(v) {
    if (v === 1) return [];
    var n = Math.floor(v / 7) + 2, groesse = v * 4 + 17;
    var schritt = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2;
    var p = [6];
    for (var i = groesse - 7; p.length < n; i -= schritt) p.splice(1, 0, i);
    return p;
  }

  function matrix(text) {
    var bytes = Array.prototype.slice.call(new TextEncoder().encode(text));
    var v;
    for (v = 1; v <= 40; v++) {
      var bits = 4 + (v <= 9 ? 8 : 16) + bytes.length * 8;
      if (bits <= datenBytes(v) * 8) break;
    }
    if (v > 40) throw new Error("Text zu lang für einen QR-Code");
    // Bitstrom
    var bb = [];
    function put(wert, n) { for (var i = n - 1; i >= 0; i--) bb.push((wert >>> i) & 1); }
    put(4, 4); put(bytes.length, v <= 9 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
    var kap = datenBytes(v) * 8;
    put(0, Math.min(4, kap - bb.length));
    put(0, (8 - bb.length % 8) % 8);
    for (var pad = 0xEC; bb.length < kap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var daten = [];
    for (var i = 0; i < bb.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bb[i + j]; daten.push(b); }
    // Blöcke + Fehlerkorrektur, verschränkt
    var nb = BLOECKE[v], ecc = ECC[v], roh = Math.floor(rohModule(v) / 8);
    var kurz = nb - roh % nb, kurzLen = Math.floor(roh / nb);
    var t = teiler(ecc), bl = [], k = 0;
    for (i = 0; i < nb; i++) {
      var d = daten.slice(k, k + kurzLen - ecc + (i < kurz ? 0 : 1)); k += d.length;
      bl.push({ d: d, e: rest(d, t) });
    }
    var alle = [];
    for (i = 0; i <= kurzLen - ecc; i++) bl.forEach(function (x) { if (i < x.d.length) alle.push(x.d[i]); });
    for (i = 0; i < ecc; i++) bl.forEach(function (x) { alle.push(x.e[i]); });

    var n = v * 4 + 17, m = [], fn = [];
    for (i = 0; i < n; i++) { m.push(new Array(n).fill(false)); fn.push(new Array(n).fill(false)); }
    function setz(x, y, dunkel) { m[y][x] = dunkel; fn[y][x] = true; }
    // Timing
    for (i = 0; i < n; i++) { setz(6, i, i % 2 === 0); setz(i, 6, i % 2 === 0); }
    // Finder
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var x = c[0] + dx, y = c[1] + dy, dist = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < n && y >= 0 && y < n) setz(x, y, dist !== 2 && dist !== 4);
      }
    });
    // Ausrichtung
    var ap = ausrichtung(v);
    ap.forEach(function (ax, ia) {
      ap.forEach(function (ay, ib) {
        if ((ia === 0 && ib === 0) || (ia === 0 && ib === ap.length - 1) || (ia === ap.length - 1 && ib === 0)) return;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) setz(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      });
    });
    // Platz für Formatinfo reservieren
    function format(maske) {
      var dat = (1 << 3) | maske, r = dat;   // L = 01
      for (var q = 0; q < 10; q++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var bits = ((dat << 10) | r) ^ 0x5412;
      function bit(q) { return ((bits >>> q) & 1) !== 0; }
      for (q = 0; q <= 5; q++) setz(8, q, bit(q));
      setz(8, 7, bit(6)); setz(8, 8, bit(7)); setz(7, 8, bit(8));
      for (q = 9; q < 15; q++) setz(14 - q, 8, bit(q));
      for (q = 0; q < 8; q++) setz(n - 1 - q, 8, bit(q));
      for (q = 8; q < 15; q++) setz(8, n - 15 + q, bit(q));
      setz(8, n - 8, true);
    }
    format(0);
    // Versionsinfo
    if (v >= 7) {
      var r = v;
      for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25);
      var vb = (v << 12) | r;
      for (i = 0; i < 18; i++) {
        var bit = ((vb >>> i) & 1) !== 0, a = n - 11 + i % 3, c = Math.floor(i / 3);
        setz(a, c, bit); setz(c, a, bit);
      }
    }
    // Daten im Zickzack
    var bi = 0;
    for (var rechts = n - 1; rechts >= 1; rechts -= 2) {
      if (rechts === 6) rechts = 5;
      for (var vert = 0; vert < n; vert++) {
        for (j = 0; j < 2; j++) {
          var x = rechts - j, hoch = ((rechts + 1) & 2) === 0, y = hoch ? n - 1 - vert : vert;
          if (!fn[y][x] && bi < alle.length * 8) { m[y][x] = ((alle[bi >>> 3] >>> (7 - (bi & 7))) & 1) !== 0; bi++; }
        }
      }
    }
    // Maske wählen (Strafpunkte)
    function maskieren(mk) {
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
        if (fn[y][x]) continue;
        var inv;
        switch (mk) {
          case 0: inv = (x + y) % 2 === 0; break;
          case 1: inv = y % 2 === 0; break;
          case 2: inv = x % 3 === 0; break;
          case 3: inv = (x + y) % 3 === 0; break;
          case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
          case 5: inv = (x * y) % 2 + (x * y) % 3 === 0; break;
          case 6: inv = ((x * y) % 2 + (x * y) % 3) % 2 === 0; break;
          default: inv = ((x + y) % 2 + (x * y) % 3) % 2 === 0;
        }
        if (inv) m[y][x] = !m[y][x];
      }
    }
    function strafe() {
      var p = 0, y, x, lauf, dunkel = 0;
      for (y = 0; y < n; y++) {
        lauf = 1;
        for (x = 1; x < n; x++) { if (m[y][x] === m[y][x - 1]) { lauf++; if (lauf === 5) p += 3; else if (lauf > 5) p++; } else lauf = 1; }
      }
      for (x = 0; x < n; x++) {
        lauf = 1;
        for (y = 1; y < n; y++) { if (m[y][x] === m[y - 1][x]) { lauf++; if (lauf === 5) p += 3; else if (lauf > 5) p++; } else lauf = 1; }
      }
      for (y = 0; y < n - 1; y++) for (x = 0; x < n - 1; x++) {
        var c = m[y][x];
        if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
      }
      for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (m[y][x]) dunkel++;
      p += Math.floor(Math.abs(dunkel * 20 - n * n * 10) / (n * n)) * 10;
      return p;
    }
    var beste = 0, min = Infinity;
    for (var mk = 0; mk < 8; mk++) {
      maskieren(mk); format(mk);
      var s = strafe();
      if (s < min) { min = s; beste = mk; }
      maskieren(mk);
    }
    maskieren(beste); format(beste);
    return m;
  }

  function svg(text, titel) {
    var m = matrix(text), n = m.length, rand = 4, d = "";
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (m[y][x]) d += "M" + (x + rand) + " " + (y + rand) + "h1v1h-1z";
    var g = n + 2 * rand;
    return '<svg class="qr" viewBox="0 0 ' + g + " " + g + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (titel || "QR-Code") +
      '" shape-rendering="crispEdges"><rect width="' + g + '" height="' + g + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }
  window.QR = { svg: svg, matrix: matrix };
})();

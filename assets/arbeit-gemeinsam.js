/* Gemeinsame Hilfen für die iPad-Arbeit (Schülerseite und Lehrerseite) */
(function () {
  var BUCHST = "CDEFGAB";

  /* "F#4" -> "fis′" */
  function notenName(t) {
    var m = /^([A-G])(#|b)?(\d)$/.exec(t || "");
    if (!m) return t || "";
    var g = { C: "c", D: "d", E: "e", F: "f", G: "g", A: "a", B: "h" }[m[1]];
    var n;
    if (m[2] === "#") n = g + "is";
    else if (m[2] === "b") n = g === "h" ? "b" : (g === "e" ? "es" : (g === "a" ? "as" : g + "es"));
    else n = g;
    var o = +m[3];
    if (o <= 2) return n.charAt(0).toUpperCase() + n.slice(1);
    return n + ["", "′", "″", "‴"][o - 3];
  }
  function stufeZuTon(st, vz) { return BUCHST[((st % 7) + 7) % 7] + (vz || "") + Math.floor(st / 7); }
  function tonZuStufe(t) { var m = /^([A-G])(#|b)?(\d)$/.exec(t); return BUCHST.indexOf(m[1]) + 7 * +m[3]; }

  /* reproduzierbares Mischen */
  function mischen(liste, saat) {
    var a = liste.slice(), h = 0;
    for (var i = 0; i < saat.length; i++) h = (h * 31 + saat.charCodeAt(i)) >>> 0;
    for (i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; var j = h % (i + 1); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  }

  /* Taktstrich-Aufgabe: Elemente mit Nummern und gewählten Strichen */
  function taktNoten(elemente, striche, mitNummern) {
    return elemente.map(function (e, i) {
      var t = e.split(" ");
      if (mitNummern) {
        for (var k = 0; k < t.length; k++) if (/^[A-GR]/.test(t[k])) { t[k] += "@" + (i + 1); break; }
      }
      return t.join(" ") + (striche.indexOf(i) >= 0 ? " |" : "");
    }).join(" ") + " |.";
  }

  /* Alle Eingabefelder einer Arbeit: [{id, aufgabe, teil, typ}] */
  function felder(arbeit) {
    var out = [];
    arbeit.aufgaben.forEach(function (a, ai) {
      a.teile.forEach(function (t) {
        if (t.typ === "mc" || t.typ === "takt") out.push({ id: t.id, aufgabe: ai, teil: t, typ: t.typ });
        else (t.felder || t.zeilen).forEach(function (f) { out.push({ id: f.id, aufgabe: ai, teil: t, feld: f, typ: t.typ }); });
      });
    });
    return out;
  }

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase()
      .replace(/[’'´`‘]/g, "′").replace(/["“”]/g, "″").replace(/′′/g, "″")
      .replace(/＋/g, "+").replace(/\s+/g, "").trim();
  }

  /* Punkte für ein Feld */
  function bewerten(l, antwort) {
    if (antwort == null || antwort === "" || (Array.isArray(antwort) && !antwort.length && l.typ !== "takt")) return 0;
    if (l.typ === "mc" || l.typ === "auswahl" || l.typ === "notieren") return antwort === l.l ? l.p : 0;
    if (l.typ === "text") return l.l.some(function (x) { return norm(x) === norm(antwort); }) ? l.p : 0;
    if (l.typ === "takt") {
      var a = antwort || [], richtig = 0, falsch = 0;
      a.forEach(function (i) { if (l.l.indexOf(i) >= 0) richtig++; else falsch++; });
      return Math.max(0, richtig - falsch) * l.je;
    }
    return 0;
  }

  window.Arbeit = { notenName: notenName, stufeZuTon: stufeZuTon, tonZuStufe: tonZuStufe, mischen: mischen,
    taktNoten: taktNoten, felder: felder, norm: norm, bewerten: bewerten };
})();

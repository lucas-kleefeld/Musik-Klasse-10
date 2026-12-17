/* iPad-Arbeit: Lehrerseite. Alles bleibt auf diesem Gerät.
   - Einrichten: Zugangscode (Aufgaben- und Lösungsschlüssel) + eigenes Passwort; erzeugt ein Schlüsselpaar.
   - Schülerlink mit QR-Code
   - Abgaben (#r=…) entschlüsseln, bewerten, korrigieren, als Tabelle exportieren */
(function () {
  var wurzel = document.getElementById("lehrkraft");
  if (!wurzel) return;
  var K = window.Krypto, AR = window.Arbeit, N = window.Noten;
  var KONFIG = "m10-lehrkraft", OFFEN = "m10-lehrkraft-offen", ERG = "m10-ergebnisse";
  var geheim = null, arbeit = null, loesung = null;

  function el(tag, attr, inhalt) {
    var e = document.createElement(tag);
    if (attr) Object.keys(attr).forEach(function (k) {
      if (k === "text") e.textContent = attr[k];
      else if (k === "html") e.innerHTML = attr[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), attr[k]);
      else e.setAttribute(k, attr[k]);
    });
    (inhalt || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function lies(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function schreib(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fmt(p) { return (Math.round(p * 10) / 10).toString().replace(".", ","); }
  function uhr(t) { var d = new Date(t); return d.toLocaleDateString("de-DE") + " " + d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }); }
  function karte(kinder, klasse) { return el("section", { "class": "pr-karte " + (klasse || "") }, kinder); }

  var abgabeCode = new URLSearchParams(location.hash.slice(1)).get("r");

  async function start() {
    var offen = lies(OFFEN);
    if (offen && offen.bis > Date.now()) { geheim = offen.g; return weiter(); }
    if (offen) localStorage.removeItem(OFFEN);
    if (!lies(KONFIG)) return einrichten();
    entsperren();
  }

  /* ---------------------------------------------------------------- Einrichten */
  function einrichten() {
    wurzel.innerHTML = "";
    var code = el("input", { type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
    var pw1 = el("input", { type: "password", autocomplete: "new-password" });
    var pw2 = el("input", { type: "password", autocomplete: "new-password" });
    var info = el("p", { "class": "pr-fehler", "aria-live": "polite" });
    var datei = el("input", { type: "file", accept: ".json,application/json" });
    wurzel.appendChild(el("h1", { text: "Lehrerseite einrichten" }));
    if (abgabeCode) wurzel.appendChild(el("p", { "class": "pr-hinweis", text: "Es wurde eine Abgabe geöffnet. Richte die Seite zuerst ein oder lade deine Sicherung, dann wird die Abgabe angezeigt." }));
    wurzel.appendChild(karte([
      el("h2", { text: "Neu einrichten" }),
      el("p", { text: "Den Zugangscode hast du zusammen mit der Arbeit bekommen. Das Passwort legst du jetzt selbst fest. Es verlässt dieses Gerät nie. Bitte mindestens 10 Zeichen." }),
      el("label", { text: "Zugangscode" }), code,
      el("label", { text: "Eigenes Passwort" }), pw1,
      el("label", { text: "Passwort wiederholen" }), pw2, info,
      el("button", { "class": "knopf", type: "button", text: "Einrichten", onclick: async function () {
        info.textContent = "";
        var teile = code.value.trim().split(".");
        if (teile.length !== 2) { info.textContent = "Der Zugangscode hat nicht das richtige Format."; return; }
        if (pw1.value.length < 10) { info.textContent = "Das Passwort muss mindestens 10 Zeichen haben."; return; }
        if (pw1.value !== pw2.value) { info.textContent = "Die beiden Passwörter sind nicht gleich."; return; }
        try {
          await K.dateiOeffnen(await (await fetch("arbeit.enc.json", { cache: "no-store" })).json(), teile[0]);
          await K.dateiOeffnen(await (await fetch("loesung.enc.json", { cache: "no-store" })).json(), teile[1]);
        } catch (e) { info.textContent = "Der Zugangscode passt nicht zu dieser Arbeit."; return; }
        info.textContent = "Schlüssel werden erzeugt …";
        var paar = await K.schluesselpaar();
        geheim = { priv: paar.priv, pub: paar.pub, a: teile[0], l: teile[1] };
        var box = await K.mitPasswortVerschluesseln(geheim, pw1.value);
        schreib(KONFIG, { v: 1, pub: paar.pub, box: box, erstellt: Date.now() });
        weiter(true);
      } })
    ]));
    wurzel.appendChild(karte([
      el("h2", { text: "Oder: Sicherung laden" }),
      el("p", { text: "Wenn du die Seite schon auf einem anderen Gerät eingerichtet hast, lade hier die Sicherungsdatei. Danach brauchst du dasselbe Passwort." }),
      datei
    ]));
    datei.addEventListener("change", async function () {
      var f = datei.files[0]; if (!f) return;
      try {
        var k = JSON.parse(await f.text());
        if (!k.box || !k.pub) throw 0;
        schreib(KONFIG, k);
        if (k.ergebnisse) schreib(ERG, Object.assign(lies(ERG) || {}, k.ergebnisse));
        entsperren();
      } catch (e) { alert("Diese Datei ist keine gültige Sicherung."); }
    });
  }

  function entsperren() {
    wurzel.innerHTML = "";
    var pw = el("input", { type: "password", autocomplete: "current-password" });
    var merken = el("input", { type: "checkbox", id: "lk-merken" }); merken.checked = true;
    var info = el("p", { "class": "pr-fehler", "aria-live": "polite" });
    async function los() {
      info.textContent = "Wird geöffnet …";
      try { geheim = await K.mitPasswortEntschluesseln(lies(KONFIG).box, pw.value); }
      catch (e) { info.textContent = "Das Passwort ist falsch."; return; }
      if (merken.checked) schreib(OFFEN, { bis: Date.now() + 3 * 3600 * 1000, g: geheim });
      weiter();
    }
    pw.addEventListener("keydown", function (e) { if (e.key === "Enter") los(); });
    wurzel.appendChild(el("h1", { text: "Lehrerseite" }));
    wurzel.appendChild(karte([
      el("h2", { text: abgabeCode ? "Abgabe öffnen" : "Entsperren" }),
      el("label", { text: "Passwort" }), pw,
      el("label", { "class": "pr-check", "for": "lk-merken" }, [merken, el("span", { text: " Auf diesem Gerät 3 Stunden entsperrt lassen (praktisch beim Einscannen vieler Abgaben)" })]),
      info,
      el("button", { "class": "knopf", type: "button", text: "Öffnen", onclick: los })
    ]));
    pw.focus();
  }

  /* ---------------------------------------------------------------- Übersicht */
  async function weiter(neu) {
    arbeit = await K.dateiOeffnen(await (await fetch("arbeit.enc.json", { cache: "no-store" })).json(), geheim.a);
    loesung = await K.dateiOeffnen(await (await fetch("loesung.enc.json", { cache: "no-store" })).json(), geheim.l);
    if (abgabeCode) {
      var code = abgabeCode; abgabeCode = null;
      history.replaceState(null, "", location.pathname);
      return abgabeAufnehmen(code);
    }
    uebersicht(neu);
  }

  async function abgabeAufnehmen(code) {
    var daten;
    try { daten = await K.abgabeEntschluesseln(code, geheim.priv); }
    catch (e) {
      wurzel.innerHTML = "";
      wurzel.appendChild(karte([el("h2", { text: "Abgabe konnte nicht geöffnet werden" }),
        el("p", { text: "Der Code ist unvollständig oder gehört zu einem anderen Schlüssel (zum Beispiel, wenn die Schülerin oder der Schüler einen anderen Link benutzt hat)." }),
        el("button", { "class": "knopf", type: "button", text: "Zur Übersicht", onclick: function () { uebersicht(); } })]));
      return;
    }
    var pruef = await K.pruefnummer(code);
    var erg = lies(ERG) || {};
    var vorhanden = !!erg[pruef];
    if (!vorhanden) erg[pruef] = { p: pruef, d: daten, korr: {}, eingelesen: Date.now() };
    schreib(ERG, erg);
    detail(pruef, vorhanden ? "Diese Abgabe war schon gespeichert." : "Abgabe gespeichert.");
  }

  function punkteVon(e) {
    var proAufgabe = arbeit.aufgaben.map(function () { return 0; }), summe = 0;
    AR.felder(arbeit).forEach(function (f) {
      var l = loesung[f.id];
      var p = e.korr[f.id] != null ? e.korr[f.id] : AR.bewerten(l, e.d.a[f.id]);
      proAufgabe[f.aufgabe] += p; summe += p;
    });
    return { summe: summe, aufgaben: proAufgabe };
  }

  function linkKarte() {
    var url = new URL("index.html", location.href.split("#")[0]).href + "#a=" + geheim.a + "&k=" + geheim.pub;
    var qr = el("div", { "class": "pr-qr klein" }); qr.innerHTML = QR.svg(url, "QR-Code für die Schüler");
    var feld = el("input", { type: "text", readonly: "readonly", value: url });
    return karte([
      el("h2", { text: "Link für die Schülerinnen und Schüler" }),
      el("p", { text: "Gib diesen Link erst zu Beginn der Arbeit heraus, zum Beispiel als QR-Code an der Tafel oder über eure Schulplattform. Ohne den Link kann niemand die Aufgaben lesen." }),
      qr, feld,
      el("div", { "class": "knopfreihe" }, [
        el("button", { "class": "knopf leise", type: "button", text: "Link kopieren", onclick: function (ev) {
          var b = ev.currentTarget; navigator.clipboard.writeText(url).then(function () { b.textContent = "Kopiert"; }, function () { feld.select(); });
        } }),
        el("button", { "class": "knopf leise", type: "button", text: "QR-Code groß anzeigen", onclick: function () {
          var d = el("div", { "class": "pr-dialog", onclick: function () { d.remove(); } });
          var q = el("div", { "class": "pr-qr gross" }); q.innerHTML = QR.svg(url);
          d.appendChild(el("div", { "class": "pr-karte" }, [q, el("p", { text: "Antippen zum Schließen" })]));
          document.body.appendChild(d);
        } })
      ])
    ]);
  }

  function uebersicht(neu) {
    wurzel.classList.remove("lk-detail");
    wurzel.innerHTML = "";
    wurzel.appendChild(el("h1", { text: "Lehrerseite: " + arbeit.titel }));
    if (neu) wurzel.appendChild(karte([el("p", { html: "<b>Eingerichtet.</b> Lade jetzt unten die <b>Sicherung</b> herunter und bewahre sie gut auf. Ohne Sicherung und Passwort lassen sich Abgaben nicht mehr öffnen, wenn die Browserdaten gelöscht werden." })], "pr-hinweis-karte"));
    var erg = lies(ERG) || {};
    var liste = Object.keys(erg).map(function (k) { return erg[k]; }).filter(function (e) { return e.d.i === arbeit.id; })
      .sort(function (a, b) { return a.d.n.localeCompare(b.d.n, "de"); });
    var tab = el("table", { "class": "pr-tabelle" });
    tab.appendChild(el("tr", {}, ["Name", "Klasse", "Abgabe", "Punkte", "%", "Prüfnummer"].map(function (t) { return el("th", { text: t }); })));
    liste.forEach(function (e) {
      var p = punkteVon(e);
      var tr = el("tr", { "class": "pr-zeile", tabindex: "0", onclick: function () { detail(e.p); } }, [
        el("td", { text: e.d.n }), el("td", { text: e.d.k }), el("td", { text: uhr(e.d.e) }),
        el("td", { text: fmt(p.summe) + " / " + fmt(arbeit.gesamt) }), el("td", { text: Math.round(100 * p.summe / arbeit.gesamt) + " %" }), el("td", { text: e.p })
      ]);
      tab.appendChild(tr);
    });
    var code = el("textarea", { rows: "2", placeholder: "Abgabe-Link oder Code hier einfügen" });
    wurzel.appendChild(karte([
      el("h2", { text: "Abgaben (" + liste.length + ")" }),
      el("p", { "class": "pr-hinweis", text: "Scanne den QR-Code auf dem iPad mit der Kamera dieses Geräts. Die Abgabe öffnet sich dann hier und wird gespeichert. Tippe auf eine Zeile, um die Antworten zu sehen und zu korrigieren." }),
      liste.length ? tab : el("p", { text: "Noch keine Abgaben eingelesen." }),
      el("div", { "class": "knopfreihe" }, [
        el("button", { "class": "knopf leise", type: "button", text: "Tabelle herunterladen (CSV)", onclick: function () { csv(liste); } })
      ]),
      el("details", {}, [el("summary", { text: "Abgabe manuell einfügen" }), code,
        el("button", { "class": "knopf leise klein", type: "button", text: "Öffnen", onclick: function () {
          var t = code.value.trim(), m = /#r=([A-Za-z0-9_-]+)/.exec(t);
          abgabeAufnehmen(m ? m[1] : t);
        } })])
    ]));
    wurzel.appendChild(linkKarte());
    wurzel.appendChild(karte([
      el("h2", { text: "Arbeit mit Lösungen" }),
      el("button", { "class": "knopf leise", type: "button", text: "Aufgaben und Lösungen ansehen", onclick: function () { detail(null); } })
    ]));
    wurzel.appendChild(karte([
      el("h2", { text: "Sicherung und Gerät" }),
      el("p", { text: "Die Sicherung enthält deine Schlüssel (mit deinem Passwort verschlüsselt) und alle eingelesenen Abgaben. Mit ihr kannst du die Lehrerseite auch auf einem zweiten Gerät einrichten." }),
      el("div", { "class": "knopfreihe" }, [
        el("button", { "class": "knopf", type: "button", text: "Sicherung herunterladen", onclick: sicherung }),
        el("button", { "class": "knopf leise", type: "button", text: "Jetzt sperren", onclick: function () { localStorage.removeItem(OFFEN); geheim = null; entsperren(); } })
      ]),
      el("details", {}, [el("summary", { text: "Alles von diesem Gerät löschen" }),
        el("p", { text: "Löscht Schlüssel und Abgaben auf diesem Gerät. Nur sinnvoll, wenn du eine Sicherung hast." }),
        el("button", { "class": "knopf leise klein", type: "button", text: "Endgültig löschen", onclick: function () {
          if (!confirm("Wirklich alles auf diesem Gerät löschen?")) return;
          [KONFIG, OFFEN, ERG].forEach(function (k) { localStorage.removeItem(k); }); location.reload();
        } })])
    ]));
  }

  function herunterladen(name, text, typ) {
    var a = el("a", { href: URL.createObjectURL(new Blob([text], { type: typ })), download: name });
    document.body.appendChild(a); a.click(); a.remove();
  }
  function sicherung() {
    var k = lies(KONFIG); k.ergebnisse = lies(ERG) || {};
    herunterladen("Lehrkraft-Sicherung-Musik10.json", JSON.stringify(k), "application/json");
  }
  function csv(liste) {
    var kopf = ["Name", "Klasse", "Beginn", "Abgabe", "Punkte", "Maximum", "Prozent", "Prüfnummer"].concat(arbeit.aufgaben.map(function (a, i) { return "A" + (i + 1); }));
    var zeilen = [kopf].concat(liste.map(function (e) {
      var p = punkteVon(e);
      return [e.d.n, e.d.k, uhr(e.d.s), uhr(e.d.e), fmt(p.summe), fmt(arbeit.gesamt), Math.round(100 * p.summe / arbeit.gesamt), e.p].concat(p.aufgaben.map(fmt));
    }));
    herunterladen("Ergebnisse-" + arbeit.id + ".csv", "﻿" + zeilen.map(function (z) {
      return z.map(function (x) { return '"' + String(x).replace(/"/g, '""') + '"'; }).join(";");
    }).join("\r\n"), "text/csv");
  }

  /* ---------------------------------------------------------------- Detailansicht */
  function antwortText(t, f, wert) {
    if (wert == null || wert === "" || (Array.isArray(wert) && !wert.length)) return "–";
    if (t.typ === "mc") { var o = t.optionen[wert]; return "ABCDEFG"[wert] + ") " + (typeof o === "string" ? o : "(Notenbild)"); }
    if (t.typ === "notieren") return AR.notenName(wert);
    if (t.typ === "takt") return "Taktstriche nach Note " + wert.map(function (i) { return i + 1; }).join(", ");
    return String(wert);
  }
  function loesungText(t, l) {
    if (t.typ === "mc") { var o = t.optionen[l.l]; return "ABCDEFG"[l.l] + ") " + (typeof o === "string" ? o : "(Notenbild)"); }
    if (t.typ === "notieren") return AR.notenName(l.l);
    if (t.typ === "takt") return "nach Note " + l.l.map(function (i) { return i + 1; }).join(", ");
    if (t.typ === "text") return l.l.join(" oder ");
    return l.l;
  }

  function detail(pruef, hinweis) {
    var erg = lies(ERG) || {}, e = pruef ? erg[pruef] : null;
    wurzel.innerHTML = "";
    wurzel.classList.add("lk-detail");
    wurzel.appendChild(el("div", { "class": "knopfreihe" }, [el("button", { "class": "knopf leise", type: "button", text: "← Zur Übersicht", onclick: function () { uebersicht(); } })]));
    if (hinweis) wurzel.appendChild(el("p", { "class": "pr-hinweis", text: hinweis }));
    var summeEl = el("p", { "class": "pr-summe" });
    if (e) {
      wurzel.appendChild(el("h1", { text: e.d.n }));
      wurzel.appendChild(el("p", { html: "Klasse " + esc(e.d.k) + " · Beginn " + uhr(e.d.s) + " · Abgabe " + uhr(e.d.e) + " · Dauer " + Math.round((e.d.e - e.d.s) / 60000) + " Min. · Prüfnummer <b>" + esc(e.p) + "</b>" }));
      wurzel.appendChild(summeEl);
    } else wurzel.appendChild(el("h1", { text: arbeit.titel + ": Aufgaben und Lösungen" }));
    function summeNeu() { if (e) { var p = punkteVon(e); summeEl.innerHTML = "Ergebnis: <b>" + fmt(p.summe) + " von " + fmt(arbeit.gesamt) + " Punkten</b> (" + Math.round(100 * p.summe / arbeit.gesamt) + " %)"; } }
    summeNeu();
    var felder = AR.felder(arbeit);
    var spalten = el("div", { "class": "lk-spalten" });
    wurzel.appendChild(spalten);
    arbeit.aufgaben.forEach(function (a, ai) {
      var sek = el("section", { "class": "pr-aufgabe" }, [el("h2", { html: "Aufgabe " + (ai + 1) + ": " + esc(a.titel) + ' <span class="pr-punkte">' + fmt(a.punkte) + " P.</span>" })]);
      a.teile.forEach(function (t) {
        var box = el("div", { "class": "pr-teil" }, [el("p", { "class": "pr-frage", text: t.frage })]);
        if (t.noten) { var d = el("div", { "class": "pr-noten" }); d.innerHTML = N.render(Object.assign({ noten: t.noten }, t.spec || {})).svg; box.appendChild(d); }
        if (t.typ === "takt") { var d2 = el("div", { "class": "pr-noten" }); d2.innerHTML = N.render({ noten: AR.taktNoten(t.elemente, loesung[t.id].l, true), rhythmus: true, takt: t.takt }).svg; box.appendChild(d2); }
        var tab = el("table", { "class": "pr-tabelle pr-auswertung" });
        tab.appendChild(el("tr", {}, ["", "Antwort", "Lösung", "Punkte"].map(function (x) { return el("th", { text: x }); })));
        felder.filter(function (f) { return f.teil === t; }).forEach(function (f) {
          var l = loesung[f.id], label = f.feld ? (f.feld.label || f.feld.links) : "";
          var wert = e ? e.d.a[f.id] : null;
          var auto = e ? AR.bewerten(l, wert) : l.p;
          var pz = el("td", { "class": "pr-pz" });
          function zeigen() {
            pz.innerHTML = "";
            var ist = e && e.korr[f.id] != null ? e.korr[f.id] : auto;
            var cls = ist >= l.p ? "voll" : (ist > 0 ? "teil" : "null");
            pz.appendChild(el("span", { "class": "pr-p " + cls, text: fmt(ist) + " / " + fmt(l.p) + (e && e.korr[f.id] != null ? " ✎" : "") }));
            if (e) {
              [["−", -0.5], ["+", 0.5]].forEach(function (x) {
                pz.appendChild(el("button", { type: "button", "class": "knopf leise klein", text: x[0], "aria-label": x[0] === "+" ? "einen halben Punkt mehr" : "einen halben Punkt weniger", onclick: function () {
                  var alle = lies(ERG) || {}, ee = alle[e.p];
                  var neu = Math.max(0, Math.min(l.p, (ee.korr[f.id] != null ? ee.korr[f.id] : auto) + x[1]));
                  if (neu === auto) delete ee.korr[f.id]; else ee.korr[f.id] = neu;
                  schreib(ERG, alle); e = ee; zeigen(); summeNeu();
                } }));
              });
            }
          }
          zeigen();
          tab.appendChild(el("tr", {}, [el("td", { text: label }), el("td", { text: e ? antwortText(t, f, wert) : "" }), el("td", { text: loesungText(t, l) }), pz]));
        });
        box.appendChild(tab); sek.appendChild(box);
      });
      spalten.appendChild(sek);
    });
    if (e) wurzel.appendChild(el("div", { "class": "knopfreihe nicht-drucken" }, [
      el("button", { "class": "knopf leise", type: "button", text: "Drucken", onclick: function () { window.print(); } }),
      el("button", { "class": "knopf leise", type: "button", text: "Diese Abgabe löschen", onclick: function () {
        if (!confirm("Abgabe von " + e.d.n + " wirklich löschen?")) return;
        var alle = lies(ERG) || {}; delete alle[e.p]; schreib(ERG, alle); uebersicht();
      } })
    ]));
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", function () {
    var r = new URLSearchParams(location.hash.slice(1)).get("r");
    if (!r) return;
    if (geheim && arbeit) { history.replaceState(null, "", location.pathname); abgabeAufnehmen(r); }
    else location.reload();
  });

  start();
})();

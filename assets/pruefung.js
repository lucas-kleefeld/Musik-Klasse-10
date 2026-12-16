/* iPad-Arbeit: Schülerseite.
   Aufgaben kommen verschlüsselt (arbeit.enc.json); der Schlüssel steht im Link der Lehrkraft (#a=…&k=…).
   Es gibt keine Rückmeldung und keine Lösungen. Bei der Abgabe entsteht ein verschlüsselter Code,
   den nur die Lehrkraft mit ihrem Passwort öffnen kann. Nichts wird übertragen. */
(function () {
  var wurzel = document.getElementById("pruefung");
  if (!wurzel) return;
  var N = window.Noten, AR = window.Arbeit, K = window.Krypto;
  var SP = N.SP;
  var arbeit, schluessel = {}, zustand, SPEICHER;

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
  function noten(spec) { var d = el("div", { "class": "pr-noten" }); d.innerHTML = N.render(spec).svg; return d; }
  function speichern() { try { localStorage.setItem(SPEICHER, JSON.stringify(zustand)); } catch (e) {} }
  function laden() { try { return JSON.parse(localStorage.getItem(SPEICHER) || "null"); } catch (e) { return null; } }
  function uhr(t) { var d = new Date(t); return d.toLocaleDateString("de-DE") + ", " + d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }); }
  function meldung(text) { wurzel.innerHTML = ""; wurzel.appendChild(el("div", { "class": "pr-karte" }, [el("p", { text: text })])); }

  /* ---------------------------------------------------------------- Start */
  async function start() {
    var h = new URLSearchParams(location.hash.slice(1));
    schluessel.a = h.get("a"); schluessel.k = h.get("k");
    if (!schluessel.a || !schluessel.k) {
      meldung("Öffne die Arbeit bitte über den Link oder den QR-Code deiner Lehrkraft.");
      return;
    }
    try {
      var r = await fetch("arbeit.enc.json", { cache: "no-store" });
      arbeit = await K.dateiOeffnen(await r.json(), schluessel.a);
    } catch (e) {
      meldung("Die Arbeit konnte nicht geöffnet werden. Der Link ist vermutlich unvollständig. Frag deine Lehrkraft.");
      return;
    }
    SPEICHER = "m10-ipad:" + arbeit.id;
    zustand = laden() || { a: {} };
    if (zustand.abgegeben) zeigeAbgabe();
    else if (zustand.name) zeigeArbeit();
    else zeigeStart();
  }

  function zeigeStart() {
    wurzel.innerHTML = "";
    var name = el("input", { type: "text", id: "pr-name", autocomplete: "off", autocorrect: "off", spellcheck: "false" });
    var klasse = el("input", { type: "text", id: "pr-klasse", autocomplete: "off", autocorrect: "off", spellcheck: "false", value: "10" });
    var fehler = el("p", { "class": "pr-fehler", "aria-live": "polite" });
    wurzel.appendChild(el("div", { "class": "pr-karte pr-startkarte" }, [
      el("p", { "class": "kapitel-nr", text: "Musik Klasse 10" }),
      el("h1", { text: arbeit.titel }),
      el("p", { html: "Bearbeitungszeit: <b>" + arbeit.zeit + " Minuten</b> · Insgesamt <b>" + arbeit.gesamt + " Punkte</b>" }),
      el("ul", { "class": "pr-regeln" }, [
        el("li", { text: "Bearbeite alle Aufgaben. Du bekommst keine Rückmeldung, ob deine Antwort richtig ist." }),
        el("li", { text: "Deine Eingaben werden auf diesem iPad gespeichert. Wenn die Seite neu lädt, ist nichts verloren." }),
        el("li", { text: "Am Ende tippst du auf „Abgeben“. Danach kannst du nichts mehr ändern." }),
        el("li", { text: "Zeige deiner Lehrkraft dann den QR-Code auf dem Bildschirm." })
      ]),
      el("label", { "for": "pr-name", text: "Vor- und Nachname" }), name,
      el("label", { "for": "pr-klasse", text: "Klasse" }), klasse, fehler,
      el("button", { "class": "knopf", type: "button", text: "Arbeit beginnen", onclick: function () {
        if (name.value.trim().length < 3) { fehler.textContent = "Bitte gib deinen Vor- und Nachnamen ein."; name.focus(); return; }
        zustand.name = name.value.trim(); zustand.klasse = klasse.value.trim(); zustand.start = Date.now();
        speichern(); zeigeArbeit(); window.scrollTo(0, 0);
      } })
    ]));
  }

  /* ---------------------------------------------------------------- Arbeit */
  var zaehler, alleFelder;
  function beantwortet(id) {
    var v = zustand.a[id];
    return !(v == null || v === "" || (Array.isArray(v) && !v.length));
  }
  function fortschritt() {
    var n = alleFelder.filter(function (f) { return beantwortet(f.id); }).length;
    zaehler.textContent = n + " von " + alleFelder.length + " beantwortet";
  }
  function setze(id, wert) { zustand.a[id] = wert; speichern(); fortschritt(); }

  function zeigeArbeit() {
    wurzel.innerHTML = "";
    alleFelder = AR.felder(arbeit);
    wurzel.appendChild(el("div", { "class": "pr-kopf" }, [
      el("div", {}, [el("p", { "class": "kapitel-nr", text: "Musik Klasse 10" }), el("h1", { text: arbeit.titel })]),
      el("p", { "class": "pr-person", html: "<b>" + escapeHtml(zustand.name) + "</b> · Klasse " + escapeHtml(zustand.klasse || "") + "<br>Beginn: " + uhr(zustand.start) + " · " + arbeit.zeit + " Minuten" })
    ]));
    arbeit.aufgaben.forEach(function (a, i) {
      var sek = el("section", { "class": "pr-aufgabe" }, [
        el("h2", { html: "Aufgabe " + (i + 1) + ": " + escapeHtml(a.titel) + ' <span class="pr-punkte">' + fmt(a.punkte) + " P.</span>" })
      ]);
      a.teile.forEach(function (t) { sek.appendChild(teil(t)); });
      wurzel.appendChild(sek);
    });
    zaehler = el("span", { "class": "pr-zaehler" });
    wurzel.appendChild(el("div", { "class": "pr-leiste" }, [zaehler, el("button", { "class": "knopf", type: "button", text: "Abgeben", onclick: abgebenFragen })]));
    fortschritt();
  }
  function fmt(p) { return String(p).replace(".", ","); }
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function teil(t) {
    var box = el("div", { "class": "pr-teil pr-" + t.typ });
    box.appendChild(el("p", { "class": "pr-frage", text: t.frage }));
    if (t.hinweis) box.appendChild(el("p", { "class": "pr-hinweis", text: t.hinweis }));
    if (t.noten && t.typ !== "takt") box.appendChild(noten(Object.assign({ noten: t.noten }, t.spec || {})));
    ({ mc: mc, text: textfelder, notieren: notieren, auswahl: auswahl, takt: takt })[t.typ](t, box);
    return box;
  }

  function mc(t, box) {
    var liste = el("div", { "class": "pr-optionen", role: "radiogroup" });
    t.optionen.forEach(function (o, i) {
      var b = el("button", { type: "button", "class": "pr-option", role: "radio", "aria-checked": String(zustand.a[t.id] === i) });
      b.appendChild(el("span", { "class": "pr-buchst", text: "ABCDEFG"[i] }));
      if (typeof o === "string") b.appendChild(el("span", { text: o }));
      else b.appendChild(noten(Object.assign({ noten: o.noten }, o.spec || {})));
      b.addEventListener("click", function () {
        liste.querySelectorAll(".pr-option").forEach(function (x) { x.setAttribute("aria-checked", "false"); });
        b.setAttribute("aria-checked", "true"); setze(t.id, i);
      });
      liste.appendChild(b);
    });
    box.appendChild(liste);
  }

  var letztesFeld = null;
  function textfelder(t, box) {
    var g = el("div", { "class": "pr-felder" });
    t.felder.forEach(function (f) {
      var inp = el("input", { type: "text", autocomplete: "off", autocorrect: "off", autocapitalize: "off", spellcheck: "false", "aria-label": f.label });
      inp.value = zustand.a[f.id] || "";
      inp.addEventListener("input", function () { setze(f.id, inp.value); });
      inp.addEventListener("focus", function () { letztesFeld = inp; });
      g.appendChild(el("label", { "class": "pr-feld" }, [el("span", { text: f.label }), inp]));
    });
    box.appendChild(g);
    if (t.oktav) {
      var hilfe = el("div", { "class": "pr-oktav" }, [el("span", { text: "Oktavstriche einfügen:" })]);
      ["′", "″"].forEach(function (z) {
        var b = el("button", { type: "button", "class": "knopf leise klein", text: z + (z === "′" ? "  (eingestrichen)" : "  (zweigestrichen)") });
        function einf(ev) {
          ev.preventDefault();
          var inp = letztesFeld && box.contains(letztesFeld) ? letztesFeld : null;
          if (!inp) return;
          inp.value = inp.value.replace(/[′″]+$/, "") + z; inp.dispatchEvent(new Event("input")); inp.focus();
        }
        b.addEventListener("mousedown", function (ev) { ev.preventDefault(); });
        b.addEventListener("touchstart", einf, { passive: false });
        b.addEventListener("click", einf);
        hilfe.appendChild(b);
      });
      box.appendChild(hilfe);
    }
  }

  function auswahl(t, box) {
    var opt = AR.mischen(t.optionen, arbeit.id + t.id);
    var tab = el("div", { "class": "pr-auswahl-liste" });
    t.zeilen.forEach(function (z) {
      var s = el("select", { "aria-label": z.links });
      s.appendChild(el("option", { value: "", text: "– bitte wählen –" }));
      opt.forEach(function (o) { var op = el("option", { value: o, text: o }); if (zustand.a[z.id] === o) op.selected = true; s.appendChild(op); });
      s.addEventListener("change", function () { setze(z.id, s.value); });
      tab.appendChild(el("label", { "class": "pr-auswahl-zeile" }, [el("b", { text: z.links }), s]));
    });
    box.appendChild(tab);
  }

  /* Noten notieren: Antippen setzt die Note, Knöpfe setzen Vorzeichen */
  function notieren(t, box) {
    var reihe = el("div", { "class": "pr-notenfelder" });
    var bass = t.schluessel === "bass";
    if (t.vorgabe) {
      var v = el("div", { "class": "pr-notenfeld pr-vorgabe" }, [el("span", { "class": "pr-nf-label", text: "Grundton" })]);
      v.appendChild(noten({ noten: t.vorgabe + "/1", breite: 110, oben: 4, unten: 4, schluessel: t.schluessel }));
      reihe.appendChild(v);
    }
    t.felder.forEach(function (f) {
      var feld = el("div", { "class": "pr-notenfeld" });
      var bild = el("div", { "class": "pr-nf-bild" });
      var vzKnoepfe = {};
      function zeichnen() {
        var wert = zustand.a[f.id] || "";
        var spec = { noten: wert ? wert + "/1" : "_", breite: 110, oben: 4, unten: 4, schluessel: t.schluessel, titel: "Notenzeile für " + f.label };
        var r = N.render(spec);
        bild.innerHTML = r.svg;
        bild._r = r;
        var m = /^([A-G])(#|b)?(\d)$/.exec(wert);
        var vz = m ? (m[2] || "") : null;
        Object.keys(vzKnoepfe).forEach(function (k) {
          if (k.indexOf("pfeil") !== 0) vzKnoepfe[k].setAttribute("aria-pressed", String(vz === k));
          vzKnoepfe[k].disabled = !m;
        });
      }
      bild.addEventListener("click", function (ev) {
        var svg = bild.querySelector("svg"), r = bild._r;
        var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        var p = pt.matrixTransform(svg.getScreenCTM().inverse());
        var n = Math.round((r.yUnten - p.y) / (SP / 2));
        n = Math.max(-4, Math.min(12, n));
        var basis = bass ? 18 : 30;
        var alt = /^([A-G])(#|b)?(\d)$/.exec(zustand.a[f.id] || "");
        setze(f.id, AR.stufeZuTon(basis + n, alt ? (alt[2] || "") : ""));
        zeichnen();
      });
      var knoepfe = el("div", { "class": "pr-nf-knoepfe" });
      [[1, "▲", "einen Ton höher"], [-1, "▼", "einen Ton tiefer"]].forEach(function (x) {
        var b = el("button", { type: "button", "class": "knopf leise klein", text: x[1], "aria-label": x[2] });
        b.addEventListener("click", function () {
          var m = /^([A-G])(#|b)?(\d)$/.exec(zustand.a[f.id] || "");
          if (!m) return;
          var st = AR.tonZuStufe(m[1] + m[3]) + x[0], basis = bass ? 18 : 30;
          if (st < basis - 4 || st > basis + 12) return;
          setze(f.id, AR.stufeZuTon(st, m[2] || "")); zeichnen();
        });
        vzKnoepfe["pfeil" + x[0]] = b; knoepfe.appendChild(b);
      });
      [["#", "♯"], ["b", "♭"], ["", "♮ ohne"]].forEach(function (x) {
        var b = el("button", { type: "button", "class": "knopf leise klein", text: x[1], "aria-label": x[0] === "#" ? "Kreuz" : (x[0] === "b" ? "b" : "ohne Vorzeichen") });
        b.addEventListener("click", function () {
          var m = /^([A-G])(#|b)?(\d)$/.exec(zustand.a[f.id] || "");
          if (!m) return;
          setze(f.id, m[1] + x[0] + m[3]); zeichnen();
        });
        vzKnoepfe[x[0]] = b; knoepfe.appendChild(b);
      });
      knoepfe.appendChild(el("button", { type: "button", "class": "knopf leise klein", text: "löschen", onclick: function () { setze(f.id, ""); zeichnen(); } }));
      feld.appendChild(el("span", { "class": "pr-nf-label", text: f.label }));
      feld.appendChild(bild); feld.appendChild(knoepfe);
      reihe.appendChild(feld);
      zeichnen();
    });
    box.appendChild(reihe);
  }

  /* Taktstriche: Knöpfe „nach Note …“ */
  function takt(t, box) {
    var bild = el("div", { "class": "pr-noten pr-takt-bild" });
    var knoepfe = el("div", { "class": "pr-takt-knoepfe" });
    function zeichnen() {
      var gew = zustand.a[t.id] || [];
      bild.innerHTML = N.render({ noten: AR.taktNoten(t.elemente, gew, true), rhythmus: true, takt: t.takt, titel: "Rhythmus" }).svg;
      knoepfe.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(gew.indexOf(+b.dataset.i) >= 0)); });
    }
    for (var i = 0; i < t.elemente.length - 1; i++) {
      (function (i) {
        knoepfe.appendChild(el("button", { type: "button", "class": "knopf leise klein", "data-i": String(i), text: "| nach " + (i + 1), onclick: function () {
          var gew = (zustand.a[t.id] || []).slice(), p = gew.indexOf(i);
          if (p >= 0) gew.splice(p, 1); else gew.push(i);
          gew.sort(function (a, b) { return a - b; });
          setze(t.id, gew); zeichnen();
        } }));
      })(i);
    }
    box.appendChild(bild);
    box.appendChild(el("p", { "class": "pr-hinweis", text: "Die kleinen Zahlen unter den Noten helfen dir. Tippe noch einmal, um einen Taktstrich wieder zu entfernen." }));
    box.appendChild(knoepfe);
    zeichnen();
  }

  /* ---------------------------------------------------------------- Abgabe */
  function abgebenFragen() {
    var offen = alleFelder.filter(function (f) { return !beantwortet(f.id); }).length;
    var dlg = el("div", { "class": "pr-dialog", role: "dialog", "aria-modal": "true" });
    var karte = el("div", { "class": "pr-karte" }, [
      el("h2", { text: "Wirklich abgeben?" }),
      el("p", { text: offen ? "Du hast noch " + offen + " Felder nicht bearbeitet." : "Du hast alle Felder bearbeitet." }),
      el("p", { text: "Nach der Abgabe kannst du nichts mehr ändern." }),
      el("div", { "class": "knopfreihe" }, [
        el("button", { type: "button", "class": "knopf leise", text: "Zurück zur Arbeit", onclick: function () { dlg.remove(); } }),
        el("button", { type: "button", "class": "knopf", text: "Endgültig abgeben", onclick: function () { dlg.remove(); abgeben(); } })
      ])
    ]);
    dlg.appendChild(karte);
    document.body.appendChild(dlg);
  }

  async function abgeben() {
    var daten = { i: arbeit.id, n: zustand.name, k: zustand.klasse, s: zustand.start, e: Date.now(), a: zustand.a };
    var code = await K.abgabeVerschluesseln(daten, schluessel.k);
    var url = new URL("lehrkraft.html", location.href.split("#")[0]).href + "#r=" + code;
    zustand.abgegeben = daten.e; zustand.url = url; zustand.pruef = await K.pruefnummer(code);
    speichern();
    zeigeAbgabe();
    window.scrollTo(0, 0);
  }

  function zeigeAbgabe() {
    wurzel.innerHTML = "";
    var qr = el("div", { "class": "pr-qr" }); qr.innerHTML = QR.svg(zustand.url, "QR-Code der Abgabe");
    var knoepfe = el("div", { "class": "knopfreihe" });
    if (navigator.share) knoepfe.appendChild(el("button", { type: "button", "class": "knopf leise", text: "Abgabe teilen (z. B. AirDrop)", onclick: function () {
      navigator.share({ title: "Abgabe " + zustand.name, url: zustand.url }).catch(function () {});
    } }));
    knoepfe.appendChild(el("button", { type: "button", "class": "knopf leise", text: "Link kopieren", onclick: function (ev) {
      var b = ev.currentTarget;
      (navigator.clipboard ? navigator.clipboard.writeText(zustand.url) : Promise.reject()).then(function () { b.textContent = "Kopiert"; }, function () {});
    } }));
    wurzel.appendChild(el("div", { "class": "pr-karte pr-abgabe" }, [
      el("p", { "class": "kapitel-nr", text: "Abgegeben" }),
      el("h1", { text: zustand.name }),
      el("p", { html: "Abgegeben am " + uhr(zustand.abgegeben) + "<br>Prüfnummer: <b class='pr-pruef'>" + zustand.pruef + "</b>" }),
      el("p", { text: "Zeige diesen QR-Code deiner Lehrkraft. Nur sie kann deine Antworten öffnen." }),
      qr, knoepfe,
      el("details", { "class": "pr-reset" }, [
        el("summary", { text: "Für eine andere Person zurücksetzen" }),
        el("p", { text: "Nur auf Anweisung der Lehrkraft. Gib zur Bestätigung NEU ein." }),
        (function () {
          var i = el("input", { type: "text", autocapitalize: "characters", autocomplete: "off" });
          var b = el("button", { type: "button", "class": "knopf leise klein", text: "Zurücksetzen", onclick: function () {
            if (i.value.trim().toUpperCase() !== "NEU") return;
            zustand = { a: {} }; speichern(); zeigeStart();
          } });
          return el("div", { "class": "knopfreihe" }, [i, b]);
        })()
      ])
    ]));
  }

  start();
})();

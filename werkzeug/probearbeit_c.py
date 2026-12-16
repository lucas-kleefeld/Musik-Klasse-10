"""Probearbeit C zum Ausdrucken: etwa 30 Minuten, zwei DIN-A4-Seiten, mit Lösungsblatt.
Themen wie die Checkliste (ohne Intervalle und Quintenzirkel)."""
import html
from notensatz import svg

LINIE = "——————"


def _fig(noten, breite_mm=None, **spec):
    if not spec.get("rhythmus"):
        spec.setdefault("oben", 3)
        spec.setdefault("unten", 2.5)
    stil = f' style="width:{breite_mm}mm;max-width:100%"' if breite_mm else ""
    return f'<div class="pc-noten"{stil}>{svg(noten, **spec)}</div>'


def _zeile(texte, loesung, versatz="12%"):
    """Schreiblinien unter einem Notensystem (für leere Systeme)"""
    zellen = "".join(f'<span><b>{html.escape(t)}</b></span>' for t in texte)
    return f'<div class="pc-unter" style="padding-left:{versatz}">{zellen}</div>'


def _antw(text, loesung, breite="100%"):
    inhalt = f'<span class="pc-lsg">{text}</span>' if loesung else ""
    return f'<span class="pc-antwort" style="min-width:{breite}">{inhalt}</span>'


def aufgaben(L):
    """L = True: Lösungsblatt"""
    a = []

    # 1 ------------------------------------------------------------------
    namen = ["halbe Note", "Viertelpause", "Achtelnote", "ganze Pause"]
    lab = namen if L else [LINIE] * 4
    a.append(("Notenwerte, Pausen und Punktierung", 4, f"""
<p><b>a)</b> Schreibe den Namen unter jedes Zeichen.</p>
{_fig(" ".join(f"{t}@{l.replace(' ', '_')}" for t, l in zip(["C4/2", "R/4", "C4/8", "R/1"], lab)), 130 if L else 75, rhythmus=True)}
<p><b>b)</b> Wie viele Viertel dauert eine punktierte halbe Note? {_antw("3 Viertel (2 + 1)", L, "40mm")}</p>
<p><b>c)</b> Wie viele Achtelnoten dauern so lange wie eine halbe Note? {_antw("4 Achtel", L, "40mm")}</p>
<p class="pc-pv">Punkte: a) je ½ · b) 1 · c) 1</p>"""))

    # 2 ------------------------------------------------------------------
    zaehl = ["1", "2_+", "3", "4_+"]
    rh = "C4/4@{0} ( C4/8@{1} C4/8 ) C4/4@{2} ( C4/8@{3} C4/8 )"
    rh = rh.format(*(zaehl if L else [LINIE] * 4))
    tl = ("C4/2 C4/4 | C4/4 C4/4 C4/4 | R/4 ( C4/8 C4/8 ) C4/4 | C4/2. |." if L
          else "C4/2 C4/4 C4/4 C4/4 C4/4 R/4 ( C4/8 C4/8 ) C4/4 C4/2.")
    a.append(("Rhythmus und Takt", 5, f"""
<p><b>a)</b> Schreibe die Zählzeiten unter den Takt.</p>
{_fig(rh, 75, rhythmus=True, takt="4/4")}
<p><b>b)</b> Setze im 3/4-Takt die fehlenden Taktstriche.</p>
{_fig(tl, 120, rhythmus=True, takt="3/4")}
<p class="pc-pv">Punkte: a) je Schlag ½ · b) je richtigem Taktstrich 1</p>"""))

    # 3 ------------------------------------------------------------------
    v = ["G4", "E5", "C5", "F#4", "A4", "Bb4"]
    vn = ["g′", "e″", "c″", "fis′", "a′", "b′"]
    b = ["C3", "F3", "A2", "G2"]
    bn = ["c", "f", "A", "G"]
    a.append(("Noten lesen", 5, f"""
<div class="pc-zwei"><div style="flex:3">
<p><b>a)</b> Schreibe die Tonnamen mit Oktavlage (z. B. c′, c″) unter die Noten.</p>
{_fig(" ".join(f"{t}/1@{n if L else LINIE}" for t, n in zip(v, vn)), 108)}
</div><div style="flex:2">
<p><b>b)</b> Schreibe die Tonnamen unter die Noten im Bassschlüssel.</p>
{_fig(" ".join(f"{t}/1@{n if L else LINIE}" for t, n in zip(b, bn)), 72, schluessel="bass")}
</div></div>
<p class="pc-pv">Punkte: je Ton ½{" · im Bassschlüssel genügt der Buchstabe" if L else ""}</p>"""))

    # 4 ------------------------------------------------------------------
    ziel = ["G4", "F#4", "C5", "A4", "Bb4", "D5"]
    zn = ["g′", "fis′", "c″", "a′", "b′", "d″"]
    if L:
        n4 = _fig(" ".join(f"{t}/1@{n}" for t, n in zip(ziel, zn)), 110)
    else:
        n4 = _fig("_ " * 19, 110, breite=360, oben=3, unten=2) + _zeile(zn, L, "16%")
    a.append(("Noten notieren", 3, f"""
<p>Notiere die Töne als ganze Noten im Violinschlüssel. Denk an die Vorzeichen.</p>
{n4}
<p class="pc-pv">Punkte: je Ton ½</p>"""))

    # 5 ------------------------------------------------------------------
    dyn = [("p", "leise"), ("mf", "mittellaut"), ("ff", "sehr laut"), ("f", "laut"),
           ("crescendo", "allmählich lauter werden"), ("decrescendo", "allmählich leiser werden")]
    zeilen = "".join(f'<tr><th>{dyn[k][0]}</th><td>{_antw(dyn[k][1], L)}</td><th>{dyn[k + 3][0]}</th><td>{_antw(dyn[k + 3][1], L)}</td></tr>' for k in range(3))
    a.append(("Dynamik", 3, f"""
<p>Erkläre die Zeichen.</p>
<table class="pc-tab">{zeilen}</table>
<p class="pc-pv">Punkte: je ½</p>"""))

    # 6 ------------------------------------------------------------------
    if L:
        sk = _fig("G4/1 A4/1 *B4/1@HT *C5/1@HT D5/1 E5/1 *F#5/1@HT *G5/1@HT", 110)
    else:
        sk = _fig("G4/1 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ _", 110, breite=360, oben=3.5, unten=2.5)
    a.append(("Dur und Moll", 5, f"""
<p><b>a)</b> Notiere die G-Dur-Tonleiter aufwärts mit dem nötigen Vorzeichen. Der Grundton ist vorgegeben. Markiere die Halbtonschritte mit einem Bogen.</p>
{sk}
<p><b>b)</b> Wie heißt die parallele Moll-Tonart zu C-Dur? {_antw("a-Moll", L, "50mm")}</p>
<p><b>c)</b> Zwischen welchen Stammtönen liegen die natürlichen Halbtonschritte? {_antw("e – f und h – c", L, "45mm")}</p>
<p class="pc-pv">Punkte: a) Töne mit Vorzeichen 2, Halbtöne (3–4 und 7–8) 1 · b) 1 · c) 1</p>"""))

    # 7 ------------------------------------------------------------------
    art = ["Dur", "Moll", "Dur"]
    if L:
        notiert = _fig("[F4 A4 C5]/1@F-Dur _ _ [D4 F4 A4]/1@d-Moll", 60)
    else:
        notiert = _fig("F4/1@F-Dur _ _ _ _ D4/1@d-Moll", 60)
    a.append(("Dreiklänge", 5, f"""
<div class="pc-zwei"><div style="flex:3">
<p><b>a)</b> Welche Dreiklänge sind das? Schreibe Dur oder Moll darunter.</p>
{_fig(" ".join(f"{t}/1@{n if L else LINIE} _" for t, n in zip(["[C4 E4 G4]", "[A4 C5 E5]", "[G4 B4 D5]"], art)), 90)}
</div><div style="flex:2">
<p><b>b)</b> Ergänze die Dreiklänge über dem Grundton.</p>
{notiert}
</div></div>
<p class="pc-pv">Punkte: a) je 1 · b) je 1{" (F-Dur: f – a – c · d-Moll: d – f – a)" if L else ""}</p>"""))
    return a


CSS = """
.pc-blatt { font-size: 1rem; }
.pc-blatt h2.pc-h { font-size: 1.15rem; margin: 1.4rem 0 .4rem; display: flex; justify-content: space-between; gap: 1rem; border-bottom: 2px solid var(--farbe); padding-bottom: .2rem; }
.pc-blatt h2.pc-h span { font-size: .9rem; white-space: nowrap; }
.pc-blatt .pc-noten { margin: .3rem 0 .6rem; }
.pc-blatt .pc-noten .noten { margin-inline: 0; max-width: 100% !important; }
.pc-blatt .pc-noten .nlabel { font-size: 11px; }
.pc-blatt .pc-unter { display: flex; justify-content: space-between; max-width: 110mm; margin: -.4rem 0 .6rem; font-size: .9rem; }
.pc-blatt .pc-antwort { display: inline-block; border-bottom: 1px solid #777; min-height: 1.3em; vertical-align: bottom; }
.pc-blatt .pc-lsg, .pc-loesung .noten .nlabel { color: #b00020; font-weight: 700; }
.pc-blatt .pc-pv { font-size: .8rem; color: #666; margin: .1rem 0 .4rem; }
.pc-blatt .pc-tab { border-collapse: collapse; width: 100%; }
.pc-blatt .pc-tab th { text-align: left; width: 19%; white-space: nowrap; padding: .35rem .5rem; font-weight: 700; }
.pc-blatt .pc-zwei { display: flex; gap: 6mm; align-items: flex-start; }
.pc-blatt .pc-zwei > div { min-width: 0; }
.pc-blatt .pc-tab td { padding: .35rem .5rem; }
.pc-blatt .pc-tab td .pc-antwort { width: 100%; }
.pc-blatt .pc-kopf { display: grid; grid-template-columns: 1fr auto; gap: .4rem 1rem; align-items: end; border: 2px solid var(--farbe); border-radius: 10px; padding: .6rem .9rem; margin: .4rem 0 .6rem; }
.pc-blatt .pc-kopf .pc-name { font-size: .95rem; }
.pc-blatt .pc-seitenumbruch { break-before: page; }
@media print {
  @page { size: A4; margin: 13mm 14mm; }
  .pc-blatt { font-size: 10.5pt; }
  .pc-blatt h2.pc-h { font-size: 12pt; margin: 3mm 0 1mm; }
  .pc-blatt .pc-tab, .pc-blatt .pc-tab th, .pc-blatt .pc-tab td { border: 0 !important; background: none !important; }
  .pc-blatt .pc-noten { margin: 1mm 0 2mm; }
  .pc-blatt .pc-pv { font-size: 8pt; margin: 0 0 1mm !important; }
  .pc-blatt .pc-tab th, .pc-blatt .pc-tab td { padding: 1.2mm 2mm; }
  .pc-blatt section { break-inside: avoid; }
}
"""

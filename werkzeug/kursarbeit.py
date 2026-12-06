"""Vorbereitung auf die Kursarbeit Notenlehre: Checkliste und zwei Probearbeiten.
Themen: Kapitel 1 bis 9 und 11 (ohne Intervalle und Quintenzirkel)."""

R = {"rhythmus": True}
P = {"schluessel": False, "oben": 4, "unten": 1}

# (Thema, Kapitelnummer(n), [(Ich kann …, [Übungs-Slugs])])
CHECKLISTE = [
 ("Notenwerte und Takt", [1], [
   ("die Notenwerte von der ganzen Note bis zur Sechzehntelnote erkennen und sagen, wie lange sie dauern.", ["k1-notenwerte"]),
   ("Rhythmen mit Zählzeiten versehen (Viertel: 1, 2, 3, 4; Achtel: 1 + 2 +; Sechzehntel: 1 a + a).", []),
   ("die Taktangaben 2/4, 3/4 und 4/4 erklären.", ["k1-begriffe"]),
   ("Taktstriche richtig setzen und unvollständige Takte ergänzen.", ["k1-taktstriche", "k1-takt-vervollstaendigen"]),
 ]),
 ("Pausen", [2], [
   ("alle Pausenzeichen von der ganzen bis zur Sechzehntelpause erkennen und zeichnen.", ["k2-pausen"]),
   ("Pausen und Noten gleicher Länge einander zuordnen.", ["k2-wert-sortieren"]),
   ("Taktstriche auch in Rhythmen mit Pausen setzen.", ["k2-taktstriche"]),
 ]),
 ("Punktierte Noten, Haltebögen und Triolen", [3], [
   ("erklären, wie lange eine punktierte Note dauert (der Punkt verlängert um die Hälfte).", ["k3-punkt-triole"]),
   ("ausrechnen, wie lange ein Ton mit Haltebogen klingt.", ["k3-haltebogen"]),
   ("Triolen erkennen und zählen (1-tri-o, 2-tri-o).", ["k3-punkt-triole", "k1-3-training"]),
 ]),
 ("Noten im Violinschlüssel", [4], [
   ("alle Noten im Violinschlüssel lesen, auch mit Hilfslinien.", ["k4-noten-lesen"]),
   ("die Oktavlage richtig angeben (c′, c″).", ["k4-noten-lesen-oktave"]),
   ("Noten selbst in das Notensystem schreiben.", ["k4-noten-notieren"]),
 ]),
 ("Noten im Bassschlüssel", [5], [
   ("Noten im Bassschlüssel lesen.", ["k5-bass-lesen", "k5-bass-lesen-oktave"]),
   ("Noten im Bassschlüssel notieren.", ["k5-bass-notieren"]),
 ]),
 ("Vorzeichen", [6], [
   ("erklären, was Kreuz, b und Auflösungszeichen bewirken.", ["k5-quiz"]),
   ("Töne mit Vorzeichen richtig benennen, auch die Ausnahmen es, as und b.", ["k5-lesen"]),
   ("Töne mit Vorzeichen notieren und wissen, dass ein Vorzeichen bis zum Taktende gilt.", ["k5-notieren"]),
 ]),
 ("Dynamik", [7], [
   ("die Dynamikzeichen von ppp bis fff nennen, ordnen und erklären.", ["k6-zuordnen", "k6-reihenfolge"]),
   ("crescendo, decrescendo und sforzato erkennen und erklären.", ["k6-quiz"]),
 ]),
 ("Ganz- und Halbtöne, Dur-Tonleiter", [8], [
   ("Ganztöne und Halbtöne unterscheiden (natürliche Halbtöne e–f und h–c).", ["k7-quiz"]),
   ("den Aufbau der Dur-Tonleiter erklären (Halbtöne zwischen der 3. und 4. sowie der 7. und 8. Stufe).", ["k7-halbtoene"]),
   ("Dur-Tonleitern mit den nötigen Vorzeichen notieren.", ["k7-tonleiter-notieren"]),
 ]),
 ("Moll-Tonleitern", [9], [
   ("den Aufbau der natürlichen Moll-Tonleiter erklären (Halbtöne zwischen der 2. und 3. sowie der 5. und 6. Stufe).", ["k8-halbtoene"]),
   ("natürliches, harmonisches und melodisches Moll unterscheiden.", ["k8-quiz"]),
   ("Moll-Tonleitern notieren und die Paralleltonart zu einer Dur-Tonart finden.", ["k8-notieren", "k8-parallel"]),
 ]),
 ("Dreiklänge", [11], [
   ("Dur-, Moll-, verminderte und übermäßige Dreiklänge erkennen.", ["k10-bestimmen"]),
   ("Dur- und Moll-Dreiklänge zu einem Grundton notieren.", ["k10-notieren"]),
   ("Akkordsymbole lesen (zum Beispiel C, Am, H°).", ["k10-symbole"]),
   ("die Hauptdreiklänge Tonika, Subdominante und Dominante einer Dur-Tonart bestimmen.", ["k10-hauptdreiklaenge"]),
 ]),
]


def _q(frage, optionen, erkl, noten=None, spec=None):
    d = {"frage": frage, "optionen": optionen, "richtig": 0, "erklaerung": erkl}
    if noten:
        d["noten"] = noten
        if spec:
            d["spec"] = spec
    return d


PROBEARBEITEN = {
"a": {
 "titel": "Probearbeit A",
 "aufgaben": [
  ("Notenwerte und Pausen", "notenquiz", {"pruefung": True, "fragen": [
     _q("Wie heißt diese Note?", ["Achtelnote", "Viertelnote", "Sechzehntelnote", "halbe Note"], "Ausgefüllter Kopf mit einem Fähnchen.", "C4/8", R),
     _q("Wie heißt diese Pause?", ["halbe Pause", "ganze Pause", "Viertelpause", "Achtelpause"], "Sie liegt auf der Mittellinie.", "R/2", P),
     _q("Wie heißt diese Pause?", ["Achtelpause", "Viertelpause", "Sechzehntelpause", "halbe Pause"], "Ein Fähnchen: Achtelpause.", "R/8", P),
     _q("Wie viele Achtelnoten dauern so lange wie eine halbe Note?", ["4", "2", "8", "3"], "Eine halbe Note = 2 Viertel = 4 Achtel."),
     _q("Wie viele Sechzehntelnoten dauern so lange wie eine Viertelnote?", ["4", "2", "8", "16"], "Eine Viertel = 2 Achtel = 4 Sechzehntel."),
     _q("Welche Pause ist gleich lang wie diese Note?", [{"noten": "R/1", "spec": P}, {"noten": "R/2", "spec": P}, {"noten": "R/4", "spec": P}, {"noten": "R/8", "spec": P}],
        "Ganze Note, ganze Pause (hängt unter der vierten Linie).", "C4/1", R),
   ]}),
  ("Taktstriche setzen", "taktstriche", {"aufgaben": [
     {"takt": "3/4", "noten": "C4/4 C4/2 ( C4/8 C4/8 ) C4/4 C4/4 C4/4 C4/4 C4/4 C4/2.", "loesung": [1, 5, 8]},
     {"takt": "4/4", "noten": "C4/2 R/4 C4/4 R/1 ( C4/8 C4/8 ) C4/4 C4/2 C4/4 R/4 C4/2", "loesung": [2, 3, 7]},
     {"takt": "2/4", "noten": "C4/4. C4/8 ( C4/16 C4/16 C4/16 C4/16 ) C4/4 C4/2 ( C4/8 C4/8 ) C4/4", "loesung": [1, 6, 7]},
   ]}),
  ("Punktierung, Haltebogen und Triole", "notenquiz", {"pruefung": True, "fragen": [
     _q("Wie viele Viertel dauert diese Note?", ["3", "2", "2½", "4"], "Halbe (2) + die Hälfte davon (1) = 3.", "C4/2.", R),
     _q("Wie viele Sechzehntel dauert eine punktierte Achtelnote?", ["3", "2", "4", "1½"], "Achtel = 2 Sechzehntel, plus die Hälfte = 3."),
     _q("Wie viele Schläge (Viertel) klingt der erste Ton?", ["3", "2", "4", "1"], "Halbe (2) + Viertel (1) = 3.", "G4/2 ~ G4/4 C5/4 |", {"takt": "4/4"}),
     _q("Wie zählt man eine Achteltriole auf Schlag 1?", ["1-tri-o", "1 + 2 +", "1 a + a", "1 2 3"], "Drei Silben auf einen Schlag."),
     _q("Wie zählt man vier Achtelnoten auf den Schlägen 1 und 2?", ["1 + 2 +", "1 a + a", "1-tri-o 2", "1 2 3 4"], "Jede Achtel bekommt eine Silbe: 1 + 2 +."),
   ]}),
  ("Noten lesen im Violinschlüssel", "notenlesen", {"aufgaben": [
     {"noten": "G4/1 E5/1 B4/1 F4/1 C5/1 D4/1", "spec": {}, "antworten": [["g"], ["e"], ["h"], ["f"], ["c"], ["d"]]},
     {"noten": "F#4/1 Bb4/1 Eb5/1 C#5/1 Ab4/1 G#4/1", "spec": {}, "antworten": [["fis"], ["b"], ["es"], ["cis"], ["as"], ["gis"]]},
   ]}),
  ("Noten lesen im Bassschlüssel", "notenlesen", {"aufgaben": [
     {"noten": "C3/1 G2/1 E3/1 A2/1 F3/1 D3/1", "spec": {"schluessel": "bass"}, "antworten": [["c"], ["g"], ["e"], ["a"], ["f"], ["d"]]},
   ]}),
  ("Noten notieren", "notieren", {"vorzeichen": True, "aufgaben": [
     {"frage": "Notiere fis′", "ziel": ["F#4"]}, {"frage": "Notiere es″", "ziel": ["Eb5"]}, {"frage": "Notiere a′", "ziel": ["A4"]},
     {"frage": "Notiere cis″", "ziel": ["C#5"]}, {"frage": "Notiere b′", "ziel": ["Bb4"]}, {"frage": "Notiere d′", "ziel": ["D4"]},
   ]}),
  ("Dynamik", "zuordnen", {"paare": [
     {"links": "pp", "rechts": "sehr leise"}, {"links": "p", "rechts": "leise"}, {"links": "mf", "rechts": "mittellaut"},
     {"links": "ff", "rechts": "sehr laut"}, {"links": "crescendo", "rechts": "allmählich lauter werden"}, {"links": "decrescendo", "rechts": "allmählich leiser werden"},
   ]}),
  ("Dur-Tonleiter: Halbtöne finden", "halbtoene", {"aufgaben": [
     {"frage": "G-Dur: Wo liegen die Halbtöne?", "noten": "G4/1 A4/1 B4/1 C5/1 D5/1 E5/1 F#5/1 G5/1", "loesung": [2, 6]},
   ]}),
  ("Dur-Tonleiter notieren", "notieren", {"vorzeichen": True, "aufgaben": [
     {"frage": "Notiere die D-Dur-Tonleiter aufwärts. Der Grundton ist vorgegeben.", "vorgabe": ["D4"], "ziel": ["E4", "F#4", "G4", "A4", "B4", "C#5", "D5"], "folge": True},
   ]}),
  ("Moll-Tonleitern", "notenquiz", {"pruefung": True, "fragen": [
     _q("Ist das eine Dur- oder eine Moll-Tonleiter?", ["Moll (e-Moll)", "Dur (E-Dur)"], "Halbtöne zwischen der 2./3. und 5./6. Stufe: natürliches Moll.", "E4/1 F#4/1 G4/1 A4/1 B4/1 C5/1 D5/1 E5/1"),
     _q("Welche Stufe wird im harmonischen Moll erhöht?", ["die 7. Stufe", "die 3. Stufe", "die 6. Stufe", "die 5. Stufe"], "In a-Moll wird g zu gis."),
     _q("Wie heißt die parallele Moll-Tonart zu C-Dur?", ["a-Moll", "c-Moll", "e-Moll", "d-Moll"], "Gleiche Vorzeichen (keine), Grundton eine kleine Terz tiefer."),
     _q("Wie heißt die parallele Moll-Tonart zu G-Dur?", ["e-Moll", "g-Moll", "h-Moll", "d-Moll"], "Beide haben ein Kreuz (fis)."),
   ]}),
  ("Dreiklänge notieren", "notieren", {"vorzeichen": True, "aufgaben": [
     {"frage": "C-Dur-Dreiklang", "vorgabe": ["C4"], "ziel": ["E4", "G4"], "akkord": True},
     {"frage": "d-Moll-Dreiklang", "vorgabe": ["D4"], "ziel": ["F4", "A4"], "akkord": True},
     {"frage": "G-Dur-Dreiklang", "vorgabe": ["G4"], "ziel": ["B4", "D5"], "akkord": True},
   ]}),
  ("Dreiklänge bestimmen", "notenquiz", {"pruefung": True, "fragen": [
     _q("Welcher Dreiklang ist das?", ["Dur-Dreiklang", "Moll-Dreiklang", "verminderter Dreiklang", "übermäßiger Dreiklang"], "f – a – c: unten große, oben kleine Terz.", "[F4 A4 C5]/1"),
     _q("Welcher Dreiklang ist das?", ["Moll-Dreiklang", "Dur-Dreiklang", "verminderter Dreiklang", "übermäßiger Dreiklang"], "e – g – h: unten kleine, oben große Terz.", "[E4 G4 B4]/1"),
     _q("Welcher Dreiklang ist das?", ["verminderter Dreiklang", "Moll-Dreiklang", "Dur-Dreiklang", "übermäßiger Dreiklang"], "h – d – f: zwei kleine Terzen.", "[B4 D5 F5]/1"),
     _q("Wie heißt die Dominante in F-Dur?", ["C-Dur", "B-Dur", "G-Dur", "d-Moll"], "Die Dominante steht auf der V. Stufe: c."),
   ]}),
 ]},
"b": {
 "titel": "Probearbeit B",
 "aufgaben": [
  ("Notenwerte und Pausen", "notenquiz", {"pruefung": True, "fragen": [
     _q("Wie heißt diese Note?", ["Sechzehntelnote", "Achtelnote", "Viertelnote", "ganze Note"], "Zwei Fähnchen: Sechzehntel.", "C4/16", R),
     _q("Wie heißt diese Pause?", ["Viertelpause", "Achtelpause", "halbe Pause", "ganze Pause"], "Die Viertelpause sieht aus wie ein Blitz.", "R/4", P),
     _q("Wie heißt diese Pause?", ["ganze Pause", "halbe Pause", "Viertelpause", "Achtelpause"], "Sie hängt unter der vierten Linie.", "R/1", P),
     _q("Wie viele Viertel dauert eine ganze Note?", ["4", "2", "3", "8"], "Ganze Note = 4 Viertel."),
     _q("Wie zählt man vier Sechzehntelnoten auf Schlag 1?", ["1 a + a", "1 + 2 +", "1-tri-o", "1 2 3 4"], "Jede Sechzehntel bekommt eine Silbe: 1 a + a."),
     _q("Wie viele Viertel passen in einen Takt mit der Taktangabe 3/4?", ["3", "4", "2", "6"], "Die obere Zahl gibt die Anzahl der Schläge an, die untere den Notenwert."),
   ]}),
  ("Taktstriche setzen", "taktstriche", {"aufgaben": [
     {"takt": "2/4", "noten": "C4/2 ( C4/8 C4/8 ) C4/4 R/4 C4/4 C4/2", "loesung": [0, 3, 5]},
     {"takt": "3/4", "noten": "C4/2. C4/4 R/4 C4/4 ( C4/16 C4/16 C4/16 C4/16 ) C4/2 R/4 C4/2", "loesung": [0, 3, 8]},
     {"takt": "4/4", "noten": "C4/4 C4/4 C4/4 C4/4 C4/2. C4/4 ( C4/8 C4/8 ) ( C4/8 C4/8 ) C4/2 R/1", "loesung": [3, 5, 10]},
   ]}),
  ("Punktierung, Haltebogen und Triole", "notenquiz", {"pruefung": True, "fragen": [
     _q("Wie viele Achtel dauert diese Note?", ["3", "2", "4", "1½"], "Viertel = 2 Achtel, plus die Hälfte = 3 Achtel.", "C4/4.", R),
     _q("Was bewirkt der Punkt hinter einer Note?", ["Er verlängert die Note um die Hälfte ihres Wertes.", "Er verdoppelt die Note.", "Er verkürzt die Note um die Hälfte.", "Die Note wird kurz und abgestoßen gespielt."], "Halbe mit Punkt = 2 + 1 = 3 Viertel."),
     _q("Wie viele Schläge klingt der gebundene Ton?", ["4", "2", "3", "6"], "Halbe + Halbe = 4 Schläge, über den Taktstrich hinweg.", "C5/4 E4/4 E4/2 ~ | E4/2 G4/2 |", {"takt": "4/4"}),
     _q("Eine Achteltriole dauert insgesamt so lange wie …", ["eine Viertelnote", "eine Achtelnote", "eine halbe Note", "drei Viertelnoten"], "Drei Achtel in der Zeit von zwei Achteln, also einer Viertel."),
     _q("Was verbindet ein Haltebogen?", ["zwei Noten gleicher Tonhöhe zu einem langen Ton", "zwei verschiedene Töne zu einem Akkord", "zwei Takte zu einem Doppeltakt", "eine Note mit einer Pause"], "Der zweite Ton wird nicht neu angeschlagen."),
   ]}),
  ("Noten lesen im Violinschlüssel", "notenlesen", {"aufgaben": [
     {"noten": "D5/1 A4/1 F5/1 C4/1 G5/1 E4/1", "spec": {}, "antworten": [["d"], ["a"], ["f"], ["c"], ["g"], ["e"]]},
     {"noten": "Db5/1 F#5/1 Bb4/1 G#4/1 Eb4/1 A#4/1", "spec": {}, "antworten": [["des"], ["fis"], ["b"], ["gis"], ["es"], ["ais"]]},
   ]}),
  ("Noten lesen im Bassschlüssel", "notenlesen", {"aufgaben": [
     {"noten": "F3/1 A2/1 D3/1 G3/1 B2/1 E3/1", "spec": {"schluessel": "bass"}, "antworten": [["f"], ["a"], ["d"], ["g"], ["h"], ["e"]]},
   ]}),
  ("Noten notieren", "notieren", {"vorzeichen": True, "aufgaben": [
     {"frage": "Notiere g″", "ziel": ["G5"]}, {"frage": "Notiere c′", "ziel": ["C4"]}, {"frage": "Notiere as′", "ziel": ["Ab4"]},
     {"frage": "Notiere dis″", "ziel": ["D#5"]}, {"frage": "Notiere e″", "ziel": ["E5"]}, {"frage": "Notiere ges′", "ziel": ["Gb4"]},
   ]}),
  ("Dynamik", "zuordnen", {"paare": [
     {"links": "ppp", "rechts": "so leise wie möglich"}, {"links": "mp", "rechts": "halbleise"}, {"links": "f", "rechts": "laut"},
     {"links": "fff", "rechts": "so laut wie möglich"}, {"links": "sfz", "rechts": "plötzlich stark betont"}, {"links": "diminuendo", "rechts": "allmählich leiser werden"},
   ]}),
  ("Dur-Tonleiter: Halbtöne finden", "halbtoene", {"aufgaben": [
     {"frage": "D-Dur: Wo liegen die Halbtöne?", "noten": "D4/1 E4/1 F#4/1 G4/1 A4/1 B4/1 C#5/1 D5/1", "loesung": [2, 6]},
   ]}),
  ("Dur-Tonleiter notieren", "notieren", {"vorzeichen": True, "aufgaben": [
     {"frage": "Notiere die F-Dur-Tonleiter aufwärts. Der Grundton ist vorgegeben.", "vorgabe": ["F4"], "ziel": ["G4", "A4", "Bb4", "C5", "D5", "E5", "F5"], "folge": True},
   ]}),
  ("Moll-Tonleitern", "notenquiz", {"pruefung": True, "fragen": [
     _q("Welche Moll-Form ist das?", ["harmonisches Moll", "natürliches Moll", "melodisches Moll", "Dur"], "Nur die 7. Stufe (gis) ist erhöht.", "A4/1 B4/1 C5/1 D5/1 E5/1 F5/1 G#5/1 A5/1"),
     _q("Wo liegen die Halbtöne in der natürlichen Moll-Tonleiter?", ["zwischen der 2. und 3. sowie der 5. und 6. Stufe", "zwischen der 3. und 4. sowie der 7. und 8. Stufe", "zwischen der 1. und 2. sowie der 4. und 5. Stufe", "zwischen der 6. und 7. sowie der 7. und 8. Stufe"], "Zum Beispiel a-Moll: h–c und e–f."),
     _q("Wie heißt die parallele Moll-Tonart zu F-Dur?", ["d-Moll", "f-Moll", "a-Moll", "g-Moll"], "Beide haben ein b."),
     _q("Was ist beim melodischen Moll aufwärts anders als beim natürlichen Moll?", ["Die 6. und 7. Stufe sind erhöht.", "Nur die 3. Stufe ist erhöht.", "Alle Stufen sind erniedrigt.", "Die 5. Stufe fehlt."], "Abwärts spielt man es wie natürliches Moll."),
   ]}),
  ("Dreiklänge notieren", "notieren", {"vorzeichen": True, "aufgaben": [
     {"frage": "F-Dur-Dreiklang", "vorgabe": ["F4"], "ziel": ["A4", "C5"], "akkord": True},
     {"frage": "a-Moll-Dreiklang", "vorgabe": ["A4"], "ziel": ["C5", "E5"], "akkord": True},
     {"frage": "D-Dur-Dreiklang", "vorgabe": ["D4"], "ziel": ["F#4", "A4"], "akkord": True},
   ]}),
  ("Dreiklänge bestimmen", "notenquiz", {"pruefung": True, "fragen": [
     _q("Welcher Dreiklang ist das?", ["Moll-Dreiklang", "Dur-Dreiklang", "verminderter Dreiklang", "übermäßiger Dreiklang"], "c – es – g: unten kleine, oben große Terz.", "[C4 Eb4 G4]/1"),
     _q("Welcher Dreiklang ist das?", ["Dur-Dreiklang", "Moll-Dreiklang", "verminderter Dreiklang", "übermäßiger Dreiklang"], "g – h – d: unten große, oben kleine Terz.", "[G4 B4 D5]/1"),
     _q("Welcher Dreiklang ist das?", ["übermäßiger Dreiklang", "Dur-Dreiklang", "Moll-Dreiklang", "verminderter Dreiklang"], "c – e – gis: zwei große Terzen.", "[C4 E4 G#4]/1"),
     _q("Wie heißt die Subdominante in C-Dur?", ["F-Dur", "G-Dur", "a-Moll", "D-Dur"], "Die Subdominante steht auf der IV. Stufe: f."),
   ]}),
 ]},
}


def punkte(typ, daten):
    if typ == "notenquiz":
        return len(daten["fragen"])
    if typ == "notenlesen":
        return sum(len(a["antworten"]) for a in daten["aufgaben"])
    if typ == "notieren":
        return sum(len(a["ziel"]) for a in daten["aufgaben"])
    if typ == "taktstriche":
        return sum(len(a["loesung"]) for a in daten["aufgaben"])
    if typ == "halbtoene":
        return 2 * len(daten["aufgaben"])
    if typ == "zuordnen":
        return len(daten["paare"])
    return 0

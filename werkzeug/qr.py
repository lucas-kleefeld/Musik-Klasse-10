"""Kleiner QR-Code-Erzeuger (Byte-Modus, Fehlerkorrektur M), ohne fremde Bibliotheken.
Erzeugt ein SVG. Aufbau nach der QR-Code-Norm (ISO/IEC 18004)."""

# Fehlerkorrektur M: Prüfbytes je Block und Anzahl Blöcke für Version 1–10
_ECC_M = [None, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26]
_BLOECKE_M = [None, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5]
_FORMAT_M = 0  # Bits für Fehlerkorrektur M


def _rohmodule(v):
    n = (16 * v + 128) * v + 64
    if v >= 2:
        a = v // 7 + 2
        n -= (25 * a - 10) * a - 55
        if v >= 7:
            n -= 36
    return n


def _datenbytes(v):
    return _rohmodule(v) // 8 - _ECC_M[v] * _BLOECKE_M[v]


def _gf_mul(x, y):
    z = 0
    for i in range(7, -1, -1):
        z = (z << 1) ^ ((z >> 7) * 0x11D)
        z ^= ((y >> i) & 1) * x
    return z & 0xFF


def _rs_teiler(grad):
    r = [0] * (grad - 1) + [1]
    wurzel = 1
    for _ in range(grad):
        for j in range(grad):
            r[j] = _gf_mul(r[j], wurzel)
            if j + 1 < grad:
                r[j] ^= r[j + 1]
        wurzel = _gf_mul(wurzel, 0x02)
    return r


def _rs_rest(daten, teiler):
    r = [0] * len(teiler)
    for b in daten:
        f = b ^ r.pop(0)
        r.append(0)
        for i, c in enumerate(teiler):
            r[i] ^= _gf_mul(c, f)
    return r


def _ausrichtung(v):
    if v == 1:
        return []
    anz = v // 7 + 2
    schritt = 26 if v == 32 else (v * 4 + anz * 2 + 1) // (anz * 2 - 2) * 2
    pos = [v * 4 + 10 - i * schritt for i in range(anz - 1)] + [6]
    return sorted(pos)


def matrix(text):
    daten = text.encode("utf-8")
    for v in range(1, 11):
        if len(daten) + 3 <= _datenbytes(v):
            break
    else:
        raise ValueError("Text zu lang")
    groesse = v * 4 + 17
    # Bitfolge
    bits = []
    def anh(wert, n):
        bits.extend((wert >> i) & 1 for i in range(n - 1, -1, -1))
    anh(4, 4)
    anh(len(daten), 8 if v < 10 else 16)
    for b in daten:
        anh(b, 8)
    kap = _datenbytes(v) * 8
    anh(0, min(4, kap - len(bits)))
    anh(0, (8 - len(bits) % 8) % 8)
    fuell = [0xEC, 0x11]
    i = 0
    while len(bits) < kap:
        anh(fuell[i % 2], 8); i += 1
    bytes_ = [int("".join(map(str, bits[k:k + 8])), 2) for k in range(0, len(bits), 8)]
    # Blöcke und Fehlerkorrektur
    nb, ecc = _BLOECKE_M[v], _ECC_M[v]
    roh = _rohmodule(v) // 8
    kurz = nb - roh % nb
    kurzlaenge = roh // nb
    teiler = _rs_teiler(ecc)
    bloecke, k = [], 0
    for i in range(nb):
        n = kurzlaenge - ecc + (0 if i < kurz else 1)
        d = bytes_[k:k + n]; k += n
        bloecke.append((d, _rs_rest(d, teiler)))
    folge = []
    for i in range(kurzlaenge - ecc + 1):
        for j, (d, _) in enumerate(bloecke):
            if i < len(d):
                folge.append(d[i])
    for i in range(ecc):
        for d, e in bloecke:
            folge.append(e[i])
    # Matrix mit Funktionsmustern
    M = [[False] * groesse for _ in range(groesse)]
    F = [[False] * groesse for _ in range(groesse)]
    def setze(x, y, w):
        M[y][x] = w; F[y][x] = True
    for i in range(groesse):
        setze(6, i, i % 2 == 0); setze(i, 6, i % 2 == 0)
    def finder(cx, cy):
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                x, y = cx + dx, cy + dy
                if 0 <= x < groesse and 0 <= y < groesse:
                    d = max(abs(dx), abs(dy))
                    setze(x, y, d not in (2, 4))
    finder(3, 3); finder(groesse - 4, 3); finder(3, groesse - 4)
    al = _ausrichtung(v)
    for a in al:
        for b in al:
            if (a == 6 and b == 6) or (a == 6 and b == al[-1]) or (a == al[-1] and b == 6):
                continue
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    setze(a + dx, b + dy, max(abs(dx), abs(dy)) != 1)
    def format_bits(maske):
        d = (_FORMAT_M << 3) | maske
        r = d
        for _ in range(10):
            r = (r << 1) ^ ((r >> 9) * 0x537)
        return ((d << 10) | r) ^ 0x5412
    def format_setzen(maske):
        b = format_bits(maske)
        for i in range(6):
            setze(8, i, (b >> i) & 1)
        setze(8, 7, (b >> 6) & 1); setze(8, 8, (b >> 7) & 1); setze(7, 8, (b >> 8) & 1)
        for i in range(9, 15):
            setze(14 - i, 8, (b >> i) & 1)
        for i in range(8):
            setze(groesse - 1 - i, 8, (b >> i) & 1)
        for i in range(8, 15):
            setze(8, groesse - 15 + i, (b >> i) & 1)
        setze(8, groesse - 8, True)
    format_setzen(0)
    if v >= 7:
        r = v
        for _ in range(12):
            r = (r << 1) ^ ((r >> 11) * 0x1F25)
        b = (v << 12) | r
        for i in range(18):
            w = (b >> i) & 1
            a_, b_ = groesse - 11 + i % 3, i // 3
            setze(a_, b_, w); setze(b_, a_, w)
    # Daten einsetzen (Zickzack)
    bitfolge = [(byte >> (7 - j)) & 1 for byte in folge for j in range(8)]
    i = 0
    rechts = groesse - 1
    while rechts >= 1:
        if rechts == 6:
            rechts = 5
        for vert in range(groesse):
            for j in range(2):
                x = rechts - j
                hoch = ((rechts + 1) & 2) == 0
                y = groesse - 1 - vert if hoch else vert
                if not F[y][x] and i < len(bitfolge):
                    M[y][x] = bool(bitfolge[i]); i += 1
        rechts -= 2
    # Maske wählen
    def maskiert(maske):
        A = [row[:] for row in M]
        for y in range(groesse):
            for x in range(groesse):
                if F[y][x]:
                    continue
                inv = [(x + y) % 2 == 0, y % 2 == 0, x % 3 == 0, (x + y) % 3 == 0, (x // 3 + y // 2) % 2 == 0,
                       x * y % 2 + x * y % 3 == 0, (x * y % 2 + x * y % 3) % 2 == 0, ((x + y) % 2 + x * y % 3) % 2 == 0][maske]
                if inv:
                    A[y][x] = not A[y][x]
        return A
    def strafe(A):
        p = 0
        for zeilen in (A, [list(c) for c in zip(*A)]):
            for z in zeilen:
                lauf, farbe = 0, None
                for w in z:
                    if w == farbe:
                        lauf += 1
                        if lauf == 5: p += 3
                        elif lauf > 5: p += 1
                    else:
                        farbe, lauf = w, 1
                s = "".join("1" if w else "0" for w in z)
                p += 40 * (s.count("10111010000") + s.count("00001011101"))
        for y in range(groesse - 1):
            for x in range(groesse - 1):
                if A[y][x] == A[y][x + 1] == A[y + 1][x] == A[y + 1][x + 1]:
                    p += 3
        dunkel = sum(sum(z) for z in A)
        p += abs(dunkel * 20 - groesse * groesse * 10) // (groesse * groesse) * 10
        return p
    beste = None
    for m in range(8):
        format_setzen(m)
        A = maskiert(m)
        s = strafe(A)
        if beste is None or s < beste[0]:
            beste = (s, m, A)
    format_setzen(beste[1])
    return maskiert(beste[1])


def svg(text, titel="QR-Code"):
    A = matrix(text)
    n = len(A)
    rand = 4
    pfad = "".join(f"M{x + rand} {y + rand}h1v1h-1z" for y in range(n) for x in range(n) if A[y][x])
    g = n + 2 * rand
    return (f'<svg class="qr" viewBox="0 0 {g} {g}" role="img" aria-label="{titel}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">'
            f'<rect width="{g}" height="{g}" fill="#fff"/><path d="{pfad}" fill="#000"/></svg>')

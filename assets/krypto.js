/* Verschlüsselung für die iPad-Arbeit (nur Web Crypto des Browsers, keine Datenübertragung).
   - Aufgaben und Lösungen: AES-GCM mit zufälligen Schlüsseln
   - Abgabe: ECDH (P-256) mit dem öffentlichen Schlüssel der Lehrkraft, dann AES-GCM
   - Lehrkraft-Schlüssel: mit dem Passwort (PBKDF2) verschlüsselt im Browser gespeichert */
(function () {
  var S = window.crypto.subtle;
  var enc = new TextEncoder(), dec = new TextDecoder();

  function b64(bytes) {
    var s = "", b = new Uint8Array(bytes);
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unb64(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function zufall(n) { var b = new Uint8Array(n); crypto.getRandomValues(b); return b; }
  function verbinden(teile) {
    var n = 0; teile.forEach(function (t) { n += t.length; });
    var out = new Uint8Array(n), o = 0;
    teile.forEach(function (t) { out.set(t, o); o += t.length; });
    return out;
  }

  async function packen(bytes) {
    if (typeof CompressionStream === "undefined") return verbinden([new Uint8Array([0]), bytes]);
    try {
      var s = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate"));
      var z = new Uint8Array(await new Response(s).arrayBuffer());
      return verbinden([new Uint8Array([1]), z]);
    } catch (e) { return verbinden([new Uint8Array([0]), bytes]); }
  }
  async function entpacken(bytes) {
    if (bytes[0] === 0) return bytes.slice(1);
    var s = new Blob([bytes.slice(1)]).stream().pipeThrough(new DecompressionStream("deflate"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }

  async function aesSchluessel(raw) { return S.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]); }

  /* Datei {iv, ct} mit symmetrischem Schlüssel (base64url) entschlüsseln -> Objekt */
  async function dateiOeffnen(obj, schluesselB64) {
    var k = await aesSchluessel(unb64(schluesselB64));
    var klar = await S.decrypt({ name: "AES-GCM", iv: unb64(obj.iv) }, k, unb64(obj.ct));
    return JSON.parse(dec.decode(klar));
  }

  /* --- Lehrkraft-Schlüsselpaar --- */
  async function schluesselpaar() {
    var paar = await S.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
    var pub = new Uint8Array(await S.exportKey("raw", paar.publicKey));
    var priv = await S.exportKey("jwk", paar.privateKey);
    return { pub: b64(pub), priv: priv };
  }
  async function gemeinsamerSchluessel(privKey, pubKey) {
    var bits = await S.deriveBits({ name: "ECDH", public: pubKey }, privKey, 256);
    var h = await S.digest("SHA-256", verbinden([new Uint8Array(bits), enc.encode("musik10-abgabe")]));
    return aesSchluessel(new Uint8Array(h));
  }

  /* Abgabe verschlüsseln (Schüler-iPad): nur mit dem öffentlichen Schlüssel der Lehrkraft */
  async function abgabeVerschluesseln(daten, lehrerPubB64) {
    var lehrerPub = await S.importKey("raw", unb64(lehrerPubB64), { name: "ECDH", namedCurve: "P-256" }, false, []);
    var eph = await S.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
    var ephPub = new Uint8Array(await S.exportKey("raw", eph.publicKey));
    var k = await gemeinsamerSchluessel(eph.privateKey, lehrerPub);
    var iv = zufall(12);
    var klar = await packen(enc.encode(JSON.stringify(daten)));
    var ct = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv: iv }, k, klar));
    return b64(verbinden([new Uint8Array([1]), ephPub, iv, ct]));
  }
  /* Abgabe entschlüsseln (Lehrkraft) */
  async function abgabeEntschluesseln(codeB64, privJwk) {
    var b = unb64(codeB64);
    if (b[0] !== 1) throw new Error("Unbekanntes Format");
    var ephPub = await S.importKey("raw", b.slice(1, 66), { name: "ECDH", namedCurve: "P-256" }, false, []);
    var priv = await S.importKey("jwk", privJwk, { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
    var k = await gemeinsamerSchluessel(priv, ephPub);
    var klar = await S.decrypt({ name: "AES-GCM", iv: b.slice(66, 78) }, k, b.slice(78));
    return JSON.parse(dec.decode(await entpacken(new Uint8Array(klar))));
  }

  /* Passwortschutz */
  async function passwortSchluessel(passwort, salt) {
    var basis = await S.importKey("raw", enc.encode(passwort), "PBKDF2", false, ["deriveKey"]);
    return S.deriveKey({ name: "PBKDF2", salt: salt, iterations: 310000, hash: "SHA-256" }, basis,
      { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function mitPasswortVerschluesseln(obj, passwort) {
    var salt = zufall(16), iv = zufall(12);
    var k = await passwortSchluessel(passwort, salt);
    var ct = await S.encrypt({ name: "AES-GCM", iv: iv }, k, enc.encode(JSON.stringify(obj)));
    return { salt: b64(salt), iv: b64(iv), ct: b64(ct) };
  }
  async function mitPasswortEntschluesseln(box, passwort) {
    var k = await passwortSchluessel(passwort, unb64(box.salt));
    var klar = await S.decrypt({ name: "AES-GCM", iv: unb64(box.iv) }, k, unb64(box.ct));
    return JSON.parse(dec.decode(klar));
  }
  async function pruefnummer(text) {
    var h = new Uint8Array(await S.digest("SHA-256", enc.encode(text)));
    var z = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 6; i++) s += z[h[i] % z.length];
    return s.slice(0, 3) + "-" + s.slice(3);
  }

  window.Krypto = {
    b64: b64, unb64: unb64, dateiOeffnen: dateiOeffnen, schluesselpaar: schluesselpaar,
    abgabeVerschluesseln: abgabeVerschluesseln, abgabeEntschluesseln: abgabeEntschluesseln,
    mitPasswortVerschluesseln: mitPasswortVerschluesseln, mitPasswortEntschluesseln: mitPasswortEntschluesseln,
    pruefnummer: pruefnummer
  };
})();

// Verschlüsselt eine Arbeit für die iPad-Seite (Aufgaben und Lösungen getrennt, AES-GCM).
// Aufruf: node arbeit_verschluesseln.js arbeit.json loesung.json werkzeug/ipad_daten
// Gibt den Zugangscode für die Lehrkraft aus. Die Klartext-Dateien gehören NICHT ins Repo.
const fs = require("fs"), path = require("path"), { webcrypto } = require("crypto");
const S = webcrypto.subtle;
const b64 = (b) => Buffer.from(b).toString("base64url");
async function verschluesseln(datei, ziel, vorhanden) {
  // Ist schon ein Schlüssel vorhanden (Umgebungsvariable ZUGANGSCODE), wird er wiederverwendet,
  // damit eine bereits eingerichtete Lehrerseite weiter funktioniert.
  const raw = vorhanden ? Buffer.from(vorhanden, "base64url") : webcrypto.getRandomValues(new Uint8Array(16));
  const k = await S.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const ct = await S.encrypt({ name: "AES-GCM", iv }, k, fs.readFileSync(datei));
  fs.writeFileSync(ziel, JSON.stringify({ v: 1, iv: b64(iv), ct: b64(new Uint8Array(ct)) }));
  return b64(raw);
}
(async () => {
  const [a, l, ziel] = process.argv.slice(2);
  const alt = (process.env.ZUGANGSCODE || "").split(".");
  const ka = await verschluesseln(a, path.join(ziel, "arbeit.enc.json"), alt[0]);
  const kl = await verschluesseln(l, path.join(ziel, "loesung.enc.json"), alt[1]);
  console.log("Zugangscode: " + ka + "." + kl);
})();

/* Checkliste zur Kursarbeit: Häkchen bleiben nur in diesem Browser gespeichert. */
(function () {
  "use strict";
  var KEY = "musik10-checkliste";
  function laden() { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } }
  function speichern(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ohne Speicher geht es auch */ } }
  function init() {
    var boxen = document.querySelectorAll(".checkliste input[type=checkbox]");
    if (!boxen.length) return;
    var d = laden(), stand = document.getElementById("ka-stand");
    function zaehlen() {
      var n = 0; boxen.forEach(function (b) { if (b.checked) n++; });
      if (stand) stand.textContent = n + " von " + boxen.length + " Punkten abgehakt";
    }
    boxen.forEach(function (b) {
      b.checked = !!d[b.id];
      b.addEventListener("change", function () { d[b.id] = b.checked; speichern(d); zaehlen(); });
    });
    var reset = document.getElementById("ka-reset");
    if (reset) reset.addEventListener("click", function () { d = {}; speichern(d); boxen.forEach(function (b) { b.checked = false; }); zaehlen(); });
    var druck = document.getElementById("ka-drucken");
    if (druck) druck.addEventListener("click", function () { window.print(); });
    zaehlen();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

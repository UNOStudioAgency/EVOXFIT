/* Aulas de grupo: lê a folha do Google Sheets (CSV: dia,hora,aula) se estiver definida em site.json ("aulas.csv"); senão mostra o horário de exemplo. */
(function () {
  "use strict";
  var C = window.EVOX || {}, A = C.aulas || {};
  var grid = document.querySelector("[data-tt-grid]"), tabs = document.querySelector("[data-tt-tabs]"), note = document.querySelector("[data-tt-note]");
  if (!grid) return;
  var DAYS = { pt: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] };
  var ABB = { pt: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
  var ORDER = [1, 2, 3, 4, 5, 6, 0];
  var rows = (A.itens || []).map(function (x) { return { d: x[0], t: x[1], n: x[2] }; });
  var example = !!A.exemplo, today = new Date().getDay(), sel = today, lang = function () { return window.EVOXLANG === "en" ? "en" : "pt"; };

  function parseCsv(text) {
    var out = [];
    text.split(/\r?\n/).forEach(function (line) {
      if (!line.trim()) return;
      var c = line.split(/[,;]/).map(function (s) { return s.replace(/^"|"$/g, "").trim(); });
      var d = c[0], t = c[1], n = c[2]; if (!d || !t || !n) return;
      var key = d.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").slice(0, 3);
      var map = { dom: 0, sun: 0, seg: 1, mon: 1, ter: 2, tue: 2, qua: 3, wed: 3, qui: 4, thu: 4, sex: 5, fri: 5, sab: 6, sat: 6 };
      var day = /^[0-6]$/.test(d) ? +d : map[key]; var hm = t.match(/^(\d{1,2})[:h.](\d{2})?/);
      if (day == null || !hm) return;
      out.push({ d: day, t: ("0" + hm[1]).slice(-2) + ":" + (hm[2] || "00"), n: n.slice(0, 40) });
    });
    return out;
  }
  function load() {
    if (!A.csv) return Promise.resolve();
    return fetch(A.csv, { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (txt) {
      var r = parseCsv(txt); if (r.length) { rows = r; example = false; }
    }).catch(function () {});
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function render() {
    var L = lang();
    if (note) note.hidden = !example;
    tabs.innerHTML = ORDER.map(function (d) { return '<button type="button" role="tab" aria-selected="' + (d === sel) + '" data-d="' + d + '">' + ABB[L][d] + (d === today ? ' <i aria-hidden="true"></i>' : "") + "</button>"; }).join("");
    var now = new Date(), hm = ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
    grid.innerHTML = ORDER.map(function (d) {
      var list = rows.filter(function (r) { return r.d === d; }).sort(function (a, b) { return a.t < b.t ? -1 : 1; });
      var next = d === today ? list.filter(function (r) { return r.t >= hm; })[0] : null;
      return '<div class="tt-day' + (d === today ? " is-today" : "") + (d === sel ? " is-sel" : "") + '" data-day="' + d + '"><h3>' + DAYS[L][d] + (d === today ? ' <span class="tt-today">' + (L === "en" ? "Today" : "Hoje") + "</span>" : "") + "</h3>" +
        (list.length ? list.map(function (r) { return '<div class="tt-cls glare' + (next === r ? " is-next" : "") + '"><time>' + esc(r.t) + "</time><b>" + esc(r.n) + "</b></div>"; }).join("") : '<p class="tt-none">' + (L === "en" ? "No classes" : "Sem aulas") + "</p>") + "</div>";
    }).join("");
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest("button[data-d]"); if (!b) return; sel = +b.dataset.d; render(); });
  document.addEventListener("evox:lang", render);
  load().then(render); render();
  setInterval(function () { load().then(render); }, 120000);
})();

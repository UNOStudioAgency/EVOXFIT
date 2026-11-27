/* EVOXFIT — horário das aulas de grupo, editável pela equipa.
   Demo sem servidor: fica guardado no browser (localStorage) e atualiza as outras páginas abertas (evento "storage").
   Os valores por defeito são de EXEMPLO e aparecem com essa etiqueta até a equipa publicar o horário real. */
(function () {
  "use strict";
  var KEY = function (c) { return "evox-aulas-v2-" + c; };
  var DEFAULT = [
    [1, "07:30", "Funcional"], [1, "18:30", "Pump"], [1, "19:30", "Core"],
    [2, "12:30", "HIIT 30'"], [2, "18:30", "Dance Fit"],
    [3, "07:30", "Alongamentos"], [3, "18:30", "Funcional"], [3, "19:30", "Pilates"],
    [4, "12:30", "Core"], [4, "18:30", "Pump"], [4, "19:30", "HIIT 30'"],
    [5, "18:00", "Dance Fit"], [5, "19:00", "Alongamentos"],
    [6, "10:30", "Funcional"], [6, "11:30", "Pump"],
    [0, "11:00", "Mobilidade"]
  ].map(function (r) { return { d: r[0], t: r[1], n: r[2] }; });
  var ORDER = [1, 2, 3, 4, 5, 6, 0];
  var NAMES = { pt: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] };
  var ABB = { pt: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"], en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
  function en() { return window.EVOXLANG === "en"; }
  function L() { return en() ? "en" : "pt"; }
  function copy(rows) { return rows.map(function (r) { return { d: r.d, t: r.t, n: r.n }; }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function load(club) {
    try {
      var raw = localStorage.getItem(KEY(club));
      if (raw) { var o = JSON.parse(raw); if (o && Array.isArray(o.rows)) return { rows: o.rows, custom: true, at: o.at || 0 }; }
    } catch (e) {}
    return { rows: copy(DEFAULT), custom: false, at: 0 };
  }
  function save(club, rows) {
    var clean = rows.filter(function (r) { return r && /^\d{2}:\d{2}$/.test(r.t) && String(r.n || "").trim(); })
      .map(function (r) { return { d: +r.d, t: r.t, n: String(r.n).trim().slice(0, 40) }; });
    try { localStorage.setItem(KEY(club), JSON.stringify({ rows: clean, at: Date.now() })); } catch (e) { return false; }
    document.dispatchEvent(new CustomEvent("evox:aulas", { detail: club }));
    return true;
  }
  function reset(club) { try { localStorage.removeItem(KEY(club)); } catch (e) {} document.dispatchEvent(new CustomEvent("evox:aulas", { detail: club })); }

  function stamp(at) {
    var d = new Date(at);
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function text(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }

  function render(el, data) {
    var club = el.getAttribute("data-aulas"), st = data || load(club);
    var sel = el._sel == null ? "all" : el._sel, today = new Date().getDay();
    el.innerHTML = "";
    var top = text("div", "tt-top");
    if (el.hasAttribute("data-filters")) {
      var chips = text("div", "tt-chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-label", en() ? "Day" : "Dia");
      var all = [["all", en() ? "Whole week" : "Semana toda"]].concat(ORDER.map(function (d) { return [String(d), ABB[L()][d]]; }));
      all.forEach(function (c) {
        var b = text("button", "tt-chip", c[1]); b.type = "button"; b.setAttribute("aria-pressed", String(sel) === c[0] ? "true" : "false");
        b.addEventListener("click", function () { el._sel = c[0]; render(el, st); });
        chips.appendChild(b);
      });
      top.appendChild(chips);
    }
    var tag = text("span", "chip chip--note", st.custom ? (en() ? "Updated by the team · " : "Atualizado pela equipa · ") + stamp(st.at) : (en() ? "Sample timetable" : "Horário de exemplo"));
    top.appendChild(tag);
    el.appendChild(top);
    var grid = text("div", "tt-grid");
    ORDER.forEach(function (d) {
      if (sel !== "all" && String(d) !== String(sel)) return;
      var rows = st.rows.filter(function (r) { return +r.d === d; }).sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : 0; });
      var col = text("section", "tt-day" + (d === today ? " is-today" : ""));
      var h = text("h3", null, ABB[L()][d]); if (d === today) { var t = text("small", null, en() ? "today" : "hoje"); h.appendChild(t); }
      col.appendChild(h);
      var ul = text("ul");
      if (!rows.length) ul.appendChild(text("li", "tt-none", en() ? "No classes" : "Sem aulas"));
      rows.forEach(function (r) { var li = text("li"); li.appendChild(text("time", null, r.t)); li.appendChild(text("span", null, r.n)); ul.appendChild(li); });
      col.appendChild(ul); grid.appendChild(col);
    });
    el.appendChild(grid);
  }

  function renderAll() { [].forEach.call(document.querySelectorAll("[data-aulas]"), function (el) { render(el); }); }
  window.EVOXAULAS = { DEFAULT: DEFAULT, load: load, save: save, reset: reset, render: render, ABB: ABB, ORDER: ORDER };
  renderAll();
  document.addEventListener("evox:lang", renderAll);
  document.addEventListener("evox:aulas", renderAll);
  window.addEventListener("storage", function (e) { if (e.key && e.key.indexOf("evox-aulas-v2-") === 0) renderAll(); });
})();

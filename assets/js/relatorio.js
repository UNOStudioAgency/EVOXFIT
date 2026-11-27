/* EVOXFIT — relatório mensal (ECRÃ DE EXEMPLO). Todos os números abaixo são inventados, só para mostrar o formato. */
(function () {
  "use strict";
  var DATA = {
    maia:   { visitas: 2840, wa: 312, pre: 96, marc: 41, d: { visitas: 8, wa: 5, pre: 13, marc: 17 }, src: [["ig", 38], ["qr", 27], ["google", 22], ["direto", 9]], trend: [52, 61, 70, 78, 85, 96] },
    aveiro: { visitas: 1720, wa: 174, pre: 58, marc: 23, d: { visitas: 12, wa: 9, pre: 16, marc: 10 }, src: [["ig", 25], ["qr", 14], ["google", 13], ["direto", 6]], trend: [29, 33, 41, 45, 50, 58] }
  };
  var SRC = { ig: ["Anúncio do Instagram", "Instagram ad"], qr: ["QR code no ginásio", "QR code in the gym"], google: ["Google (perfil e pesquisa)", "Google (profile and search)"], direto: ["Acesso direto", "Direct"] };
  var MON = { pt: ["jun", "jul", "ago", "set", "out", "nov"], en: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"] };
  var sel = "todos";
  function en() { return window.EVOXLANG === "en"; }
  function T(pt, e) { return en() ? e : pt; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, en() ? "," : " "); }
  function pick() { return sel === "todos" ? ["maia", "aveiro"] : [sel]; }
  function sum(f) { return pick().reduce(function (a, k) { return a + f(DATA[k]); }, 0); }
  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  var NS = "http://www.w3.org/2000/svg";
  function s(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }

  function kpis() {
    var box = document.querySelector("[data-kpis]"); box.textContent = "";
    var items = [["visitas", T("Visitas ao site", "Site visits")], ["wa", T("Cliques no WhatsApp", "WhatsApp clicks")], ["pre", T("Pré-inscrições", "Pre-enrolments")], ["marc", T("Visitas marcadas", "Visits booked")]];
    items.forEach(function (it) {
      var v = sum(function (d) { return d[it[0]]; });
      var prevV = sum(function (d) { return d[it[0]] / (1 + d.d[it[0]] / 100); }), dl = Math.round((v / prevV - 1) * 100);
      var c = el("article", "kpi"); c.appendChild(el("span", "kpi-k", it[1])); c.appendChild(el("b", "kpi-v", fmt(v)));
      c.appendChild(el("span", "kpi-d", "+" + dl + "% " + T("face ao mês anterior", "vs last month")));
      c.appendChild(el("i", "kpi-ex", T("exemplo", "example"))); box.appendChild(c);
    });
  }
  function bars(host, rows, total, fmtLabel) {
    host.textContent = "";
    var max = Math.max.apply(null, rows.map(function (r) { return r.v; }));
    var list = el("ul", "bars");
    rows.forEach(function (r, i) {
      var li = el("li"); li.appendChild(el("span", "bl", r.l));
      var tr = el("span", "bt"), f = el("i"); f.style.width = (r.v / max * 100).toFixed(1) + "%"; if (i === 0) f.className = "top"; tr.appendChild(f); li.appendChild(tr);
      li.appendChild(el("b", null, fmtLabel(r))); list.appendChild(li);
    });
    host.appendChild(list);
  }
  function sources() {
    var agg = {}; pick().forEach(function (k) { DATA[k].src.forEach(function (x) { agg[x[0]] = (agg[x[0]] || 0) + x[1]; }); });
    var tot = Object.keys(agg).reduce(function (a, k) { return a + agg[k]; }, 0);
    var rows = Object.keys(agg).map(function (k) { return { l: T(SRC[k][0], SRC[k][1]), v: agg[k] }; }).sort(function (a, b) { return b.v - a.v; });
    bars(document.querySelector("[data-src-chart]"), rows, tot, function (r) { return r.v + " · " + Math.round(r.v / tot * 100) + "%"; });
  }
  function funnel() {
    var rows = [[T("Visitas ao site", "Site visits"), sum(function (d) { return d.visitas; })], [T("Cliques no WhatsApp", "WhatsApp clicks"), sum(function (d) { return d.wa; })], [T("Pré-inscrições", "Pre-enrolments"), sum(function (d) { return d.pre; })], [T("Visitas marcadas", "Visits booked"), sum(function (d) { return d.marc; })]];
    var host = document.querySelector("[data-funnel-chart]"); host.textContent = "";
    var max = rows[0][1], list = el("ul", "bars funnel");
    rows.forEach(function (r, i) {
      var li = el("li"); li.appendChild(el("span", "bl", r[0])); var tr = el("span", "bt"), f = el("i"); f.style.width = Math.max(2, r[1] / max * 100).toFixed(1) + "%"; if (i === 2) f.className = "top"; tr.appendChild(f); li.appendChild(tr);
      li.appendChild(el("b", null, fmt(r[1]) + (i ? " · " + (r[1] / rows[0][1] * 100).toFixed(1).replace(".", en() ? "." : ",") + "%" : ""))); list.appendChild(li);
    });
    host.appendChild(list);
  }
  function trend() {
    var host = document.querySelector("[data-trend-chart]"); host.textContent = "";
    var pts = [0, 1, 2, 3, 4, 5].map(function (i) { return sum(function (d) { return d.trend[i]; }); });
    var W = 640, H = 200, pl = 36, pr = 16, pt = 18, pb = 30, max = Math.max.apply(null, pts) * 1.15;
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": T("Pré-inscrições por mês, de junho a novembro (exemplo)", "Pre-enrolments per month, June to November (example)") });
    function X(i) { return pl + i * (W - pl - pr) / 5; } function Y(v) { return pt + (1 - v / max) * (H - pt - pb); }
    [0, 0.5, 1].forEach(function (g) { var y = pt + g * (H - pt - pb); svg.appendChild(s("line", { x1: pl, x2: W - pr, y1: y, y2: y, class: "grid" })); var t = s("text", { x: pl - 8, y: y + 4, "text-anchor": "end", class: "ax" }); t.textContent = Math.round(max * (1 - g)); svg.appendChild(t); });
    svg.appendChild(s("polyline", { points: pts.map(function (v, i) { return X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(" "), class: "line" }));
    pts.forEach(function (v, i) {
      svg.appendChild(s("circle", { cx: X(i), cy: Y(v), r: i === 5 ? 6 : 4, class: i === 5 ? "dot last" : "dot" }));
      var m = s("text", { x: X(i), y: H - 8, "text-anchor": "middle", class: "ax" }); m.textContent = MON[en() ? "en" : "pt"][i]; svg.appendChild(m);
      var vv = s("text", { x: X(i), y: Y(v) - 11, "text-anchor": "middle", class: i === 5 ? "val last" : "val" }); vv.textContent = v; svg.appendChild(vv);
    });
    host.appendChild(svg);
  }
  function table() {
    var host = document.querySelector("[data-table]"); host.textContent = "";
    var tb = el("table"), th = el("thead"), tr = el("tr");
    [T("Clube", "Club"), T("Visitas", "Visits"), "WhatsApp", T("Pré-inscrições", "Pre-enrolments"), T("Visitas marcadas", "Visits booked")].forEach(function (h) { tr.appendChild(el("th", null, h)); });
    th.appendChild(tr); tb.appendChild(th); var body = el("tbody");
    ["maia", "aveiro"].forEach(function (k) {
      var r = el("tr"), d = DATA[k]; [k === "maia" ? "Maia" : "Aveiro", fmt(d.visitas), fmt(d.wa), fmt(d.pre), fmt(d.marc)].forEach(function (v) { r.appendChild(el("td", null, v)); }); body.appendChild(r);
    });
    tb.appendChild(body); var sc = el("div", "sheet-scroll"); sc.appendChild(tb); host.appendChild(sc);
  }
  function all() { kpis(); sources(); funnel(); trend(); table(); }
  document.addEventListener("change", function (e) { if (e.target.name === "rc") { sel = e.target.value; all(); } });
  document.addEventListener("evox:lang", all);
  all();
})();

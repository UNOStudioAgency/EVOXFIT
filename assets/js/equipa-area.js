/* EVOXFIT — área da equipa (DEMO): a equipa edita o horário das aulas e o site público muda logo.
   Guarda no browser (localStorage); a página pública, aberta ao lado ou noutro separador, atualiza-se sozinha. */
(function () {
  "use strict";
  var A = window.EVOXAULAS;
  var root = document.querySelector("[data-editor]");
  if (!A || !root) return;
  var rowsEl = root.querySelector("[data-rows]"), status = root.querySelector("[data-status]"), toast = document.querySelector("[data-toast]");
  var frame = document.querySelector(".pv-frame"), openLink = document.querySelector("[data-open]");
  var rows = [], club = "maia", dirty = false;
  function en() { return window.EVOXLANG === "en"; }
  function say(t) { if (!toast) return; toast.textContent = t; toast.classList.add("show"); clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove("show"); }, 3000); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function setStatus(pt, enT) { status.textContent = en() ? enT : pt; }

  var q = new URLSearchParams(location.search).get("clube");
  if (q === "aveiro" || q === "maia") { club = q; var r = root.querySelector('input[name="clube"][value="' + q + '"]'); if (r) r.checked = true; }

  function pageUrl() { return club + "/aulas.html"; }
  function syncFrame() {
    if (frame) { var u = pageUrl() + "?embed=1" + (window.EVOXLANG === "en" ? "" : ""); if (frame.getAttribute("src") !== u) frame.setAttribute("src", u); }
    if (openLink) openLink.setAttribute("href", pageUrl());
  }

  function mk(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  function draw() {
    rowsEl.textContent = "";
    var sorted = rows.map(function (r, i) { return { r: r, i: i }; });
    sorted.forEach(function (o) {
      var r = o.r, line = mk("div", "ed-row");
      var sel = mk("select", "input"); sel.setAttribute("aria-label", en() ? "Day" : "Dia");
      A.ORDER.forEach(function (d) { var op = mk("option", null, A.ABB[en() ? "en" : "pt"][d]); op.value = String(d); if (+r.d === d) op.selected = true; sel.appendChild(op); });
      sel.addEventListener("change", function () { r.d = +sel.value; mark(); });
      var t = mk("input", "input"); t.type = "time"; t.value = r.t; t.setAttribute("aria-label", en() ? "Time" : "Hora");
      t.addEventListener("input", function () { r.t = t.value; mark(); });
      var n = mk("input", "input"); n.type = "text"; n.value = r.n; n.maxLength = 40; n.setAttribute("aria-label", en() ? "Class" : "Aula");
      n.addEventListener("input", function () { r.n = n.value; mark(); });
      var del = mk("button", "ed-del"); del.type = "button"; del.setAttribute("aria-label", en() ? "Remove class" : "Remover aula"); del.innerHTML = "&times;";
      del.addEventListener("click", function () { rows.splice(o.i, 1); mark(); draw(); });
      line.appendChild(sel); line.appendChild(t); line.appendChild(n); line.appendChild(del); rowsEl.appendChild(line);
    });
  }
  function mark() { dirty = true; setStatus("Alterações por publicar.", "Changes not published yet."); }
  function loadClub() {
    var st = A.load(club); rows = st.rows.map(function (r) { return { d: r.d, t: r.t, n: r.n }; }).sort(function (a, b) { return (a.d || 7) - (b.d || 7) || (a.t < b.t ? -1 : 1); });
    dirty = false; draw(); syncFrame();
    setStatus(st.custom ? "Horário publicado pela equipa." : "A mostrar o horário de exemplo.", st.custom ? "Timetable published by the team." : "Showing the sample timetable.");
  }

  root.addEventListener("change", function (e) { if (e.target.name === "clube") { club = e.target.value; loadClub(); } });
  root.querySelector("[data-add]").addEventListener("click", function () { rows.push({ d: 1, t: "18:00", n: "" }); mark(); draw(); var last = rowsEl.querySelector(".ed-row:last-child input[type=text]"); if (last) last.focus(); });
  root.querySelector("[data-publish]").addEventListener("click", function () {
    var bad = rows.filter(function (r) { return !r.t || !String(r.n || "").trim(); });
    if (bad.length) { say(en() ? "Fill in the time and name of every class, or remove the empty rows." : "Preencha a hora e o nome de todas as aulas, ou remova as linhas vazias."); return; }
    if (A.save(club, rows)) { dirty = false; var d = new Date(); setStatus("Publicado às " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ". O site já mostra este horário.", "Published at " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ". The site already shows this timetable."); say(en() ? "Published. The site has changed." : "Publicado. O site mudou."); }
    else say(en() ? "This browser does not allow saving." : "Este browser não permite guardar.");
  });
  root.querySelector("[data-reset]").addEventListener("click", function () { A.reset(club); loadClub(); say(en() ? "Sample timetable restored." : "Horário de exemplo reposto."); });
  window.addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  document.addEventListener("evox:lang", function () { draw(); });
  loadClub();
})();

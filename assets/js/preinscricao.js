/* EVOXFIT — pré-inscrição sem pagamento (DEMO: o envio é simulado, nada sai do browser).
   Mostra o que a receção recebe: mensagem de WhatsApp, email e uma linha numa folha de cálculo. */
(function () {
  "use strict";
  var form = document.getElementById("pre-form");
  if (!form) return;
  var C = window.EVOX || {};
  var wrap = form.closest("section"), grid = form.closest(".invite-grid"), result = wrap.querySelector("[data-result]");
  var minor = form.querySelector("[data-minor]"), toast = document.querySelector("[data-toast]");
  var last = null;

  function en() { return window.EVOXLANG === "en"; }
  function val(n) { var e = form.elements[n]; return e ? String(e.value || "").trim() : ""; }
  function radio(n) { var i = form.querySelector('input[name="' + n + '"]:checked'); return i ? i.value : ""; }
  function labelOf(n) { var i = form.querySelector('input[name="' + n + '"]:checked'); return i && i.nextElementSibling ? i.nextElementSibling.textContent.trim() : ""; }
  function say(t) { if (!toast) return; toast.textContent = t; toast.classList.add("show"); clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove("show"); }, 3400); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* plano pré-escolhido pelo endereço (?plano=…) */
  var q = new URLSearchParams(location.search), pl = q.get("plano");
  if (pl && form.plano) { for (var i = 0; i < form.plano.options.length; i++) if (form.plano.options[i].value === pl) form.plano.selectedIndex = i; }
  var origem = q.get("utm_source") || q.get("origem") || "site";

  function setMinor() { var on = radio("menor") === "sim"; minor.hidden = !on; }
  form.addEventListener("change", setMinor); setMinor();

  function bad(id, on) { var f = form.querySelector("#" + id); if (f) f.classList.toggle("bad", on); }
  function flag(sel, on) { var f = form.querySelector(sel); if (f) f.classList.toggle("show", on); }
  function validate() {
    var errs = [];
    var nome = val("nome"), tel = val("tel").replace(/[\s.-]/g, "").replace(/^(\+|00)351/, ""), email = val("email");
    var okN = nome.length >= 2, okT = /^9\d{8}$/.test(tel), okE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    bad("f-nome", !okN); bad("f-tel", !okT); bad("f-email", !okE);
    if (!okN) errs.push("nome"); if (!okT) errs.push("tel"); if (!okE) errs.push("email");
    var isMinor = radio("menor") === "sim", okP = true, okA = true;
    if (isMinor) { okP = val("pai").length >= 2; okA = form.elements.auth.checked; }
    bad("f-pai", isMinor && !okP); flag("[data-err-auth]", isMinor && !okA);
    if (isMinor && !okP) errs.push("pai"); if (isMinor && !okA) errs.push("auth");
    var okR = form.elements.rgpd.checked; flag("[data-err-rgpd]", !okR); if (!okR) errs.push("rgpd");
    return errs;
  }
  form.addEventListener("input", function (e) { var f = e.target.closest(".field"); if (f) f.classList.remove("bad"); });
  form.addEventListener("change", function (e) { if (e.target.name === "auth") flag("[data-err-auth]", false); if (e.target.name === "rgpd") flag("[data-err-rgpd]", false); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var errs = validate();
    if (errs.length) {
      say(en() ? "Please check the highlighted fields." : "Verifique os campos assinalados.");
      var first = form.querySelector(".field.bad input, .field.bad select"); if (first) first.focus();
      return;
    }
    var cl = (C.clubes && C.clubes[radio("clube")]) || { cidade: radio("clube") };
    var plano = form.plano.value ? form.plano.options[form.plano.selectedIndex] : null, planoId = plano ? plano.value : "";
    var P = (C.planos || []).filter(function (p) { return p.id === planoId; })[0];
    last = {
      club: cl.cidade, nome: val("nome"), tel: val("tel"), email: val("email"), planoPt: P ? P.pt : "Ainda não sei", planoEn: P ? P.en : "Not sure yet",
      horaPt: (function () { var sp = form.querySelector('input[name="hora"]:checked').nextElementSibling; return sp.dataset.pt || sp.textContent.trim(); })(),
      horaEn: form.querySelector('input[name="hora"]:checked').nextElementSibling.getAttribute("data-en") || labelOf("hora"),
      menor: radio("menor") === "sim", pai: val("pai"), at: new Date(), origem: origem
    };
    paint();
    grid.hidden = true; result.hidden = false;
    result.scrollIntoView({ behavior: window.EVOXCALM ? "auto" : "smooth", block: "start" });
  });

  function el(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }
  function paint() {
    if (!last) return;
    var E = en(), d = last, when = pad(d.at.getDate()) + "/" + pad(d.at.getMonth() + 1) + "/" + d.at.getFullYear() + " " + pad(d.at.getHours()) + ":" + pad(d.at.getMinutes());
    var plano = E ? d.planoEn : d.planoPt, hora = E ? d.horaEn : d.horaPt;
    var menor = d.menor ? (E ? "Yes, authorised by " : "Sim, autorizado por ") + d.pai : (E ? "No" : "Não");
    var L = E ? { t: "New pre-enrolment (website)", c: "Club", n: "Name", p: "Mobile", e: "Email", pl: "Plan", h: "Best time", m: "Minor", o: "Source" }
              : { t: "Nova pré-inscrição (site)", c: "Clube", n: "Nome", p: "Telemóvel", e: "Email", pl: "Plano", h: "Melhor hora", m: "Menor", o: "Origem" };
    var wa = result.querySelector("[data-r-wa]"); wa.textContent = "";
    var lines = [L.t, "", L.c + ": " + d.club, L.n + ": " + d.nome, L.p + ": " + d.tel, L.e + ": " + d.email, L.pl + ": " + plano, L.h + ": " + hora, L.m + ": " + menor];
    wa.appendChild(el("pre", null, lines.join("\n"))); wa.appendChild(el("small", null, pad(d.at.getHours()) + ":" + pad(d.at.getMinutes())));
    var ml = result.querySelector("[data-r-mail]"); ml.textContent = "";
    [[E ? "To" : "Para", (E ? "EVOXFIT " : "Receção EVOXFIT ") + d.club + " (" + (E ? "email to be confirmed" : "email a confirmar") + ")"], [E ? "Subject" : "Assunto", (E ? "New pre-enrolment: " : "Nova pré-inscrição: ") + d.nome + " · " + plano]].forEach(function (r) {
      var row = el("p", "mrow"); row.appendChild(el("b", null, r[0])); row.appendChild(el("span", null, r[1])); ml.appendChild(row);
    });
    ml.appendChild(el("pre", null, lines.slice(2).join("\n")));
    var sh = result.querySelector("[data-r-sheet]"); sh.textContent = "";
    var tb = el("table"), th = el("thead"), tr = el("tr");
    [E ? "Date" : "Data", L.c, L.n, L.p, L.e, L.pl, L.h, L.m, L.o].forEach(function (h) { tr.appendChild(el("th", null, h)); });
    th.appendChild(tr); tb.appendChild(th);
    var body = el("tbody"), r1 = el("tr", "new");
    [when, d.club, d.nome, d.tel, d.email, plano, hora, d.menor ? (E ? "Yes" : "Sim") : (E ? "No" : "Não"), d.origem].forEach(function (v) { r1.appendChild(el("td", null, v)); });
    body.appendChild(r1); tb.appendChild(body);
    var scroller = el("div", "sheet-scroll"); scroller.appendChild(tb); sh.appendChild(scroller);
  }
  document.addEventListener("evox:lang", paint);

  var again = result.querySelector("[data-again]");
  if (again) again.addEventListener("click", function () { form.reset(); setMinor(); result.hidden = true; grid.hidden = false; last = null; window.scrollTo({ top: 0 }); });
})();

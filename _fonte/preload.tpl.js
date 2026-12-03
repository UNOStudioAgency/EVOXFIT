/* Gerado por _fonte/build.py (modelo em _fonte/preload.tpl.js). Enquanto a pessoa escolhe o ginásio,
   descarrega em segundo plano o resto do site (páginas, scripts, imagens e o vídeo), para a entrada ser instantânea. */
(function () {
  var M = /*MANIFEST*/null;
  if (!M) return;
  var box = document.querySelector("[data-load]");
  var bar = document.querySelector("[data-load-bar]");
  var txt = document.querySelector("[data-load-t]");
  var num = document.querySelector("[data-load-n]");
  var conn = navigator.connection || {};
  var saver = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "");
  var en = function () { return (document.documentElement.getAttribute("lang") || "").slice(0, 2) === "en"; };

  // marca a sessão ao escolher um ginásio (a página da Maia só redireciona para aqui na primeira entrada)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.gate-card");
    if (a) { try { sessionStorage.setItem("evox-gate", "1"); } catch (x) {} }
  });

  function pickVideo() {
    var V = M.video || {}, v = document.createElement("video");
    if (matchMedia("(max-width:760px)").matches && V.m) return V.m;
    if (V.w && v.canPlayType && v.canPlayType('video/webm; codecs="vp9"')) return V.w;
    return V.d || V.m || null;
  }

  var vid = saver ? null : pickVideo();
  var total = 0, done = 0;
  M.files.forEach(function (f) { total += f[1]; });
  if (vid) total += vid[1];
  if (!total) return;

  function paint() {
    var p = Math.min(1, done / total);
    if (bar) bar.style.transform = "scaleX(" + p.toFixed(3) + ")";
    if (num) num.textContent = Math.round(p * 100) + " %";
    if (p >= 1 && txt) { txt.textContent = en() ? "Everything is ready." : "Tudo pronto."; box && box.classList.add("is-done"); }
    else if (txt) txt.textContent = en() ? "Getting the site ready…" : "A preparar o site…";
  }

  function pull(url, size) {
    var counted = 0;
    return fetch(url, { credentials: "same-origin", priority: "low" }).then(function (r) {
      if (!r.ok) return;
      if (!r.body || !r.body.getReader) return r.blob().then(function (b) { done += size; counted = size; paint(); });
      var rd = r.body.getReader();
      return (function pump() {
        return rd.read().then(function (x) {
          if (x.done) { if (counted < size) { done += size - counted; paint(); } return; }
          counted += x.value.length; done += x.value.length; paint(); return pump();
        });
      })();
    }).catch(function () { done += Math.max(0, size - counted); paint(); });
  }

  function queue(jobs, limit) {
    var i = 0;
    return new Promise(function (res) {
      var active = 0;
      (function next() {
        if (i >= jobs.length && !active) return res();
        while (active < limit && i < jobs.length) {
          active++; jobs[i++]().then(function () { active--; next(); });
        }
      })();
    });
  }

  function start() {
    if (box) { box.hidden = false; paint(); }
    // páginas em prefetch (pequenas), depois scripts, estilos, imagens e tipos de letra
    M.pages.forEach(function (p) {
      var l = document.createElement("link"); l.rel = "prefetch"; l.href = p; l.as = "document"; document.head.appendChild(l);
    });
    var jobs = M.files.map(function (f) { return function () { return pull(f[0], f[1]); }; });
    queue(jobs, 4).then(function () {
      if (vid) return pull(vid[0], vid[1]);
    }).then(function () { done = total; paint(); });
  }

  function go() { (window.requestIdleCallback || function (f) { setTimeout(f, 250); })(start, { timeout: 1500 }); }
  if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
})();

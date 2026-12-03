/* EVOXFIT · efeitos do site estático (UNO Studio)
   GSAP + ScrollTrigger + Lenis, e os componentes React Bits TargetCursor e ClickSpark montados como "ilhas".
   Compilar: npm run build:fx  →  assets/js/fx.js (+ fx.css) */
import React from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import TargetCursor from "./bits/TargetCursor.jsx";
import ClickSpark from "./bits/ClickSpark.jsx";

gsap.registerPlugin(ScrollTrigger);

const reduce = /[?&]calmo\b/.test(location.search);
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Lenis (scroll suave) ligado ao ticker do GSAP ---------- */
function smooth() {
  if (reduce) return null;
  const lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), wheelMultiplier: 0.95, touchMultiplier: 1.2 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    const t = document.querySelector(a.getAttribute("href"));
    if (!t) return;
    e.preventDefault();
    lenis.scrollTo(t, { offset: -90, duration: 1.4 });
  });
  return lenis;
}

/* ---------- Cursor (React Bits · TargetCursor) e faíscas no clique (React Bits · ClickSpark) ---------- */
const TARGETS = 'a, button, .btn, summary, label, select, [role="button"], .book-day, .book-slot, .cursor-target';
function islands() {
  const host = document.createElement("div");
  host.setAttribute("data-fx", "");
  document.body.appendChild(host);
  createRoot(host).render(
    <>
      {fine && <TargetCursor targetSelector={TARGETS} cursorColor="#ffd21f" size={26} cornerSize={8} thickness={2} padding={4} dotSize={0} spinDuration={2.4} hideDefaultCursor={false} />}
      <ClickSpark sparkColor="#ffd21f" sparkSize={10} sparkRadius={22} sparkCount={8} duration={450} />
    </>
  );
}

/* ---------- Magnet: os botões grandes seguem ligeiramente o rato ---------- */
function magnet() {
  if (!fine || reduce) return;
  $$(".btn--big, .btn--y:not(.btn--sm), [data-magnet]").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const pad = 36, k = 0.28;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const inside = e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
      if (!inside) { x(0); y(0); return; }
      x((e.clientX - (r.left + r.width / 2)) * k); y((e.clientY - (r.top + r.height / 2)) * k);
    };
    window.addEventListener("pointermove", move, { passive: true });
  });
}

/* ---------- Faixa animada (estilo ScrollVelocity): anda sozinha e acelera com o deslize ---------- */
function marquees(lenis) {
  const rows = $$("[data-marq]").map((el) => {
    const dir = el.dataset.marq === "rev" ? 1 : -1;
    const inner = el.querySelector(".marq-in");
    const unit = inner.firstElementChild;
    const fill = () => { while (inner.scrollWidth < innerWidth * 2.4 + unit.offsetWidth * 2) inner.appendChild(unit.cloneNode(true)); };
    fill();
    return { el, inner, unit, dir, x: 0, speed: parseFloat(el.dataset.speed || "60") };
  });
  if (!rows.length) return;
  let vel = 0;
  gsap.ticker.add((_, dt) => {
    const v = lenis ? lenis.velocity : 0;
    vel += (v - vel) * 0.1;
    const boost = 1 + Math.min(5, Math.abs(vel) * 0.35);
    rows.forEach((r) => {
      const w = r.unit.offsetWidth || 1;
      r.x += r.dir * r.speed * (dt / 1000) * (reduce ? 0 : boost);
      if (r.dir < 0 && r.x <= -w) r.x += w;
      if (r.dir > 0 && r.x >= 0) r.x -= w;
      r.inner.style.transform = `translate3d(${r.x}px,0,0)`;
    });
  });
}

/* ---------- Fundo em vídeo (fixo, atrás de todo o site) + hero ---------- */
/* ---------- Desempenho: modo leve em aparelhos fracos ou quando a fluidez cai ---------- */
function perf() {
  const html = document.documentElement, c = navigator.connection || {};
  if ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || c.saveData) html.classList.add("lite");
  let n = 0, t0 = 0;
  const tick = (t) => {
    if (document.hidden) { n = 0; t0 = 0; return requestAnimationFrame(tick); }
    if (!t0) t0 = t;
    n++;
    if (t - t0 < 2400) return requestAnimationFrame(tick);
    if (n / ((t - t0) / 1000) < 42) html.classList.add("lite");
  };
  const run = () => setTimeout(() => requestAnimationFrame(tick), 1200);
  if (document.readyState === "complete") run(); else window.addEventListener("load", run, { once: true });
}

function background() {
  const bg = document.querySelector(".bgv");
  if (!bg) return;
  const video = bg.querySelector("video");
  const home = !!document.querySelector("[data-vhero]");
  if (video) {
    video.muted = true;
    const play = () => { const p = video.play(); if (p && p.catch) p.catch(() => {}); };
    if (reduce) video.removeAttribute("autoplay"); else { play(); document.addEventListener("visibilitychange", () => { if (document.hidden) video.pause(); else play(); }); }
  }
  if (reduce) return;
  // a imagem avança ligeiramente com o scroll e escurece depois do hero para o conteúdo ler bem
  gsap.fromTo(video, { scale: 1.02 }, { scale: 1.14, ease: "none", scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1 } });
  if (home) {
    const dim = { v: 0.12 };
    gsap.to(dim, { v: 0.4, ease: "none", onUpdate: () => bg.style.setProperty("--dim", dim.v.toFixed(3)), scrollTrigger: { trigger: ".vhero", start: "top top", end: "bottom 20%", scrub: true } });
  }
}

function hero() {
  const root = document.querySelector("[data-vhero]");
  if (!root || reduce) return;
  const text = root.querySelector(".vhero-in");
  const tag = root.querySelectorAll(".vhero-tag, .vhero-hint");
  gsap.to(text, { yPercent: -16, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom 35%", scrub: true } });
  gsap.to(tag, { autoAlpha: 0, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "40% top", scrub: true } });
  const tl = gsap.timeline({ delay: 0.25 });
  tl.from(root.querySelector(".eyebrow"), { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out" })
    .from(root.querySelectorAll(".vhero-in h1 .ln > span"), { yPercent: 115, duration: 1.05, ease: "expo.out", stagger: 0.1 }, "-=.5")
    .from(root.querySelectorAll(".vhero-actions > *"), { y: 30, autoAlpha: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" }, "-=.6")
    .from(tag, { autoAlpha: 0, duration: 0.8 }, "-=.3");
}

/* ---------- Vidro: o brilho segue o cursor nos botões, cartões e menu ---------- */
function glass() {
  if (!fine) return;
  const SEL = ".btn, .pt, .hdr-nav a";
  window.addEventListener("pointermove", (e) => {
    const el = e.target.closest && e.target.closest(SEL);
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
    el.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
  }, { passive: true });
}

/* ---------- O mundo EVOXFIT: as fotografias reagem ao scroll ---------- */
function photos() {
  const strip = document.querySelector(".photos [data-strip]");
  if (!strip || reduce) return;
  const cards = $$(".photos [data-strip] > button");
  // cada fotografia entra inclinada e desliza dentro da moldura enquanto passa no ecrã
  gsap.from(cards, { y: 36, rotate: (i) => (i % 2 ? 3 : -3), scale: 0.88, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.09, scrollTrigger: { trigger: strip, start: "top 88%", once: true } });
  cards.forEach((btn) => {
    const img = btn.querySelector("img");
    if (!img) return;
    gsap.set(img, { scale: 1.3 });
    gsap.fromTo(img, { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: strip, start: "top bottom", end: "bottom top", scrub: 0.6 } });
  });
  // slideshow automático: a fita anda sozinha e o scroll da página acelera-a (a descer avança, a subir recua)
  const max = () => Math.max(0, strip.scrollWidth - strip.clientWidth);
  let pos = strip.scrollLeft, dir = 1, visible = false, hold = 0, lastY = window.scrollY, last = performance.now();
  const BASE = 46; // píxeis por segundo em repouso
  const pause = (ms = 3800) => { hold = performance.now() + ms; strip.classList.remove("is-driven"); };
  ["pointerdown", "wheel", "touchstart", "keydown", "focusin"].forEach((ev) => strip.addEventListener(ev, () => pause(), { passive: true }));
  strip.addEventListener("pointerenter", () => { if (matchMedia("(hover:hover)").matches) pause(1500); }, { passive: true });
  document.querySelectorAll("[data-strip-prev],[data-strip-next]").forEach((b) => b.addEventListener("click", () => pause(), { passive: true }));
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.15 }).observe(strip);
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const dy = window.scrollY - lastY; lastY = window.scrollY;
    if (!visible) return;
    if (now < hold) { pos = strip.scrollLeft; return; }
    if (!strip.classList.contains("is-driven")) { pos = strip.scrollLeft; strip.classList.add("is-driven"); }
    // o scroll empurra a fita no seu sentido; sem scroll, segue a direção do slideshow
    const push = Math.max(-1400, Math.min(1400, (dy / Math.max(dt, 0.001)) * 0.9));
    pos += dir * BASE * dt + push * dt;
    const m = max();
    if (pos <= 0) { pos = 0; dir = 1; } else if (pos >= m) { pos = m; dir = -1; }
    strip.scrollLeft = pos;
  });
}

/* ---------- Rodapé: faixa WE GOT THIS desliza com o scroll ---------- */
function footer() {
  const g = document.querySelector(".foot-giant");
  if (!g || reduce) return;
  gsap.fromTo(g, { xPercent: 6 }, { xPercent: -14, ease: "none", scrollTrigger: { trigger: ".site-footer", start: "top bottom", end: "bottom bottom", scrub: true } });
}

/* ---------- Revelação de cartões (cresce ao entrar) ---------- */
function cards() {
  if (reduce) return;
  $$(".pts-grid .pt").forEach((el, i) => {
    gsap.from(el, { y: 60, autoAlpha: 0, duration: 0.9, ease: "power3.out", delay: (i % 3) * 0.06, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
}

function boot() {
  document.documentElement.classList.add("fx");
  perf();
  const lenis = smooth();
  islands();
  magnet();
  marquees(lenis);
  background();
  hero();
  glass();
  photos();
  footer();
  cards();
  window.addEventListener("load", () => ScrollTrigger.refresh());
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

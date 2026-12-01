import { useEffect, useState } from "react";
import { AULAS_EXEMPLO, DIAS_ABB } from "../data/site.js";

/* Horário de aulas de grupo.
   Ordem de prioridade:
   1) Folha do Google Sheets publicada como CSV (a equipa edita a folha, o site atualiza sozinho) — URL em VITE_AULAS_MAIA_CSV / VITE_AULAS_AVEIRO_CSV
   2) Horário guardado pela "Área da equipa" (demo, fica só no browser de quem editou)
   3) Horário de exemplo */
const KEY = (c) => `evox-aulas-v3-${c}`;
const SHEET = { maia: import.meta.env.VITE_AULAS_MAIA_CSV, aveiro: import.meta.env.VITE_AULAS_AVEIRO_CSV };

const DAYMAP = (() => {
  const m = {};
  ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"].forEach((n, i) => { m[n] = i; m[n.normalize("NFD").replace(/[̀-ͯ]/g, "")] = i; m[n.slice(0, 3)] = i; });
  ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].forEach((n, i) => { m[n] = i; m[n.slice(0, 3)] = i; });
  DIAS_ABB.pt.forEach((n, i) => { m[n.toLowerCase()] = i; });
  return m;
})();

/* CSV simples: dia,hora,aula  (dia pode ser "Seg", "segunda", "1"…) */
export function parseCsv(text) {
  const rows = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const cells = line.match(/("([^"]|"")*"|[^,;]*)([,;]|$)/g)?.map((c) => c.replace(/[,;]$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim()) || [];
    const [d, t, n] = cells;
    if (!d || !t || !n) return;
    let day = /^[0-6]$/.test(d) ? +d : DAYMAP[d.toLowerCase().normalize("NFC")] ?? DAYMAP[d.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")];
    const hm = t.match(/^(\d{1,2})[:h.](\d{2})?/);
    if (day == null || !hm) return;
    rows.push({ d: day, t: `${hm[1].padStart(2, "0")}:${hm[2] || "00"}`, n: n.slice(0, 40) });
  });
  return rows;
}

export function loadLocal(club) {
  try {
    const raw = localStorage.getItem(KEY(club));
    if (raw) { const o = JSON.parse(raw); if (o && Array.isArray(o.rows)) return { rows: o.rows, at: o.at || 0 }; }
  } catch (e) {}
  return null;
}
export function saveLocal(club, rows) {
  const clean = rows.filter((r) => r && /^\d{2}:\d{2}$/.test(r.t) && String(r.n || "").trim()).map((r) => ({ d: +r.d, t: r.t, n: String(r.n).trim().slice(0, 40) }));
  try { localStorage.setItem(KEY(club), JSON.stringify({ rows: clean, at: Date.now() })); } catch (e) { return false; }
  window.dispatchEvent(new CustomEvent("evox:aulas", { detail: club }));
  return true;
}
export function resetLocal(club) {
  try { localStorage.removeItem(KEY(club)); } catch (e) {}
  window.dispatchEvent(new CustomEvent("evox:aulas", { detail: club }));
}

export function useTimetable(club) {
  const [state, setState] = useState(() => {
    const l = loadLocal(club);
    return l ? { rows: l.rows, source: "team", at: l.at } : { rows: AULAS_EXEMPLO, source: "example", at: 0 };
  });

  useEffect(() => {
    let alive = true;
    const refresh = async () => {
      const url = SHEET[club];
      if (url) {
        try {
          const r = await fetch(url, { cache: "no-store" });
          if (r.ok) {
            const rows = parseCsv(await r.text());
            if (rows.length && alive) { setState({ rows, source: "sheet", at: Date.now() }); return; }
          }
        } catch (e) {}
      }
      const l = loadLocal(club);
      if (alive) setState(l ? { rows: l.rows, source: "team", at: l.at } : { rows: AULAS_EXEMPLO, source: "example", at: 0 });
    };
    refresh();
    const on = (e) => { if (!e.detail || e.detail === club) refresh(); };
    const st = (e) => { if (e.key && e.key.startsWith("evox-aulas-v3-")) refresh(); };
    window.addEventListener("evox:aulas", on);
    window.addEventListener("storage", st);
    const iv = SHEET[club] ? setInterval(refresh, 120000) : null;
    return () => { alive = false; window.removeEventListener("evox:aulas", on); window.removeEventListener("storage", st); if (iv) clearInterval(iv); };
  }, [club]);

  return state;
}

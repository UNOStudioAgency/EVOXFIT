import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const Ctx = createContext({ lang: "pt", setLang: () => {}, tr: (x) => x });

const initial = () => {
  try {
    const s = localStorage.getItem("evox-lang");
    if (s === "pt" || s === "en") return s;
  } catch (e) {}
  return (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en";
};

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initial);
  const setLang = useCallback((l) => {
    setLangState(l);
    try { localStorage.setItem("evox-lang", l); } catch (e) {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang === "pt" ? "pt-PT" : "en"; }, [lang]);
  // tr aceita texto simples ou { pt, en }
  const tr = useCallback((x) => (x && typeof x === "object" ? x[lang] ?? x.pt : x), [lang]);
  const value = useMemo(() => ({ lang, setLang, tr }), [lang, setLang, tr]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

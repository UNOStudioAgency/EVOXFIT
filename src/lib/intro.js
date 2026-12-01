/* Estado da abertura: "wait" enquanto o ecrã de entrada está a decorrer, "go" a partir do momento em que as persianas abrem.
   O resto do site (3D, título do hero, cabeçalho) espera por este sinal para entrar em cena. */
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const seen = () => { try { return sessionStorage.getItem("evox-pre") === "1"; } catch (e) { return false; } };

export const introState = { v: reduce() || seen() ? "go" : "wait" };
const subs = new Set();

export function startIntro() {
  if (introState.v === "go") return;
  introState.v = "go";
  [...subs].forEach((f) => f());
  subs.clear();
}

/* Chama já se a abertura tiver acontecido; caso contrário, quando acontecer. Devolve função para cancelar. */
export function onIntro(cb) {
  if (introState.v === "go") { cb(); return () => {}; }
  subs.add(cb);
  return () => subs.delete(cb);
}

/* Rede de segurança: se a abertura falhar por algum motivo, o site entra em cena na mesma. */
if (typeof window !== "undefined" && introState.v === "wait") setTimeout(startIntro, 9000);

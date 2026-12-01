/* EVOXFIT — dados do site (PT / EN).
   Tudo o que tem `exemplo: true` aparece no site com a etiqueta «exemplo» até haver o valor real. */

export const BRAND = {
  nome: "EVOXFIT Fitness Health Club",
  lema: { pt: "O nosso lema é transformar vidas.", en: "Our motto is to transform lives." },
  slogan: "WE GOT THIS",
  assinatura: "Excellence Without Borders",
  portfolio: "https://uno-creative.framer.website/",
};

export const CLUBS = {
  maia: {
    id: "maia",
    nome: "EVOXFIT Maia",
    cidade: "Maia",
    regiao: { pt: "Maia, Grande Porto", en: "Maia, Greater Porto" },
    tel: "+351961382108",
    telShow: "961 382 108",
    wa: "351961382108",
    ig: "https://www.instagram.com/evoxfit.maia/",
    igHandle: "@evoxfit.maia",
    morada: "R. Eng. Frederico Ulrich 1636",
    cp: "4470-605 Maia",
    lat: 41.2648302,
    lng: -8.633035,
    ficha: "https://www.google.com/maps/place/Evox+Fit+Maia/@41.2648302,-8.633035,17z",
    rota: "https://www.google.com/maps/dir/?api=1&destination=41.2648302,-8.633035",
    mapa: "https://maps.google.com/maps?q=41.2648302,-8.633035&z=17&output=embed",
    nota: 4.7,
    avaliacoes: 32,
    avData: { pt: "novembro de 2026", en: "November 2026" },
    dist: { 5: 29, 4: 1, 3: 0, 2: 0, 1: 2 },
    estacionamento: { pt: "Estacionamento exterior junto ao ginásio", en: "Outdoor parking next to the gym" },
    // 0 = domingo
    rececao: { 1: ["08:00", "21:00"], 2: ["08:00", "21:00"], 3: ["08:00", "21:00"], 4: ["08:00", "21:00"], 5: ["08:00", "21:00"], 6: ["10:00", "18:00"], 0: ["10:00", "18:00"] },
    rececaoExemplo: false,
    exemplo: false,
    img: { fachada: "/img/ev-fachada.webp", entrada: "/img/ev-entrada.webp", hero: "/img/ev-hero.webp", espaco: "/img/ev-espaco.webp", equip: "/img/ev-equipamento.webp", ambiente: "/img/ev-ambiente.webp", treino: "/img/ev-treino.webp", equipa: "/img/ev-equipa.webp", exterior: "/img/ev-exterior.webp" },
  },
  aveiro: {
    id: "aveiro",
    nome: "EVOXFIT Aveiro",
    cidade: "Aveiro",
    regiao: { pt: "Aveiro", en: "Aveiro" },
    tel: "+351961382108",
    telShow: "961 382 108",
    wa: "351961382108",
    ig: "",
    igHandle: "",
    morada: "",
    cp: "",
    lat: null,
    lng: null,
    ficha: "https://www.google.com/maps/search/?api=1&query=Evox+Fit+Aveiro",
    rota: "https://www.google.com/maps/dir/?api=1&destination=Evox+Fit+Aveiro",
    mapa: "",
    nota: null,
    avaliacoes: 0,
    avData: { pt: "", en: "" },
    dist: {},
    estacionamento: { pt: "A confirmar", en: "To be confirmed" },
    rececao: { 1: ["08:00", "21:00"], 2: ["08:00", "21:00"], 3: ["08:00", "21:00"], 4: ["08:00", "21:00"], 5: ["08:00", "21:00"], 6: ["10:00", "18:00"], 0: ["10:00", "18:00"] },
    rececaoExemplo: true,
    exemplo: true,
    img: { fachada: "/img/ev-fachada-aveiro.webp", entrada: "/img/ev-entrada-aveiro.webp", hero: "/img/ev-hero.webp", espaco: "/img/ev-espaco.webp", equip: "/img/ev-equipamento.webp", ambiente: "/img/ev-ambiente.webp", treino: "/img/ev-treino.webp", equipa: "/img/ev-equipa.webp", exterior: "/img/ev-exterior-aveiro.webp" },
  },
};

export const CLUB_IDS = ["maia", "aveiro"];

export const ZONAS = [
  { id: "entrada", n: "01", pt: "Entrada", en: "Entrance", d: { pt: "Acesso autónomo 24 horas: QR code na app, cartão ou pulseira.", en: "Self-service access 24 hours: app QR code, card or wristband." }, img: "entrada" },
  { id: "maquinas", n: "02", pt: "Máquinas", en: "Machines", d: { pt: "Guiadas, peso livre, cardio e funcional, numa só sala.", en: "Guided, free weights, cardio and functional, in a single room." }, img: "equip" },
  { id: "aulas", n: "03", pt: "Sala de aulas", en: "Class room", d: { pt: "Aulas de grupo com horário semanal, atualizado pela equipa.", en: "Group classes on a weekly timetable, kept up to date by the team." }, img: "treino" },
  { id: "sauna", n: "04", pt: "Sauna", en: "Sauna", d: { pt: "Para fechar o treino e recuperar.", en: "To finish your workout and recover." }, img: "ambiente" },
];

export const PLANOS = [
  { id: "entrada-diaria", pt: "Entrada diária", en: "Day pass", d: { pt: "Um dia de treino, sem compromisso.", en: "One day of training, no commitment." } },
  { id: "pack-semanal", pt: "Pack semanal", en: "Weekly pack", d: { pt: "Uma semana de treino.", en: "A week of training." } },
  { id: "mensal-sem-fidelizacao", pt: "Mensal sem fidelização", en: "Monthly, no commitment", d: { pt: "Treine mês a mês, sem período de permanência.", en: "Train month to month, with no minimum stay." }, destaque: true },
  { id: "mensal-com-fidelizacao", pt: "Mensal com fidelização", en: "Monthly with commitment", d: { pt: "Mensalidade com período de fidelização (condições a confirmar).", en: "Monthly plan with a commitment period (terms to be confirmed)." } },
  { id: "aulas-avulsas", pt: "Aulas avulsas", en: "Single classes", d: { pt: "Aulas de grupo à unidade.", en: "Group classes, one at a time." } },
  { id: "packs-pt", pt: "Packs de personal trainer", en: "Personal trainer packs", d: { pt: "Treino acompanhado por um personal trainer.", en: "Training guided by a personal trainer." } },
  { id: "familia-casal", pt: "Família ou casal", en: "Family or couple", d: { pt: "Para treinar em conjunto.", en: "To train together." } },
  { id: "empresas", pt: "Protocolos com empresas", en: "Company agreements", d: { pt: "Condições para equipas e empresas.", en: "Terms for teams and companies." } },
];

export const FAQ = [
  { q: { pt: "Qual é a idade mínima?", en: "What is the minimum age?" }, a: { pt: "A partir dos 14 anos, com autorização dos pais ou do encarregado de educação.", en: "From 14 years old, with the permission of a parent or guardian." } },
  { q: { pt: "O ginásio está mesmo aberto 24 horas?", en: "Is the gym really open 24 hours?" }, a: { pt: "Sim, todos os dias. A receção tem horário próprio; fora desse horário, o acesso é autónomo.", en: "Yes, every day. Reception has its own hours; outside them, access is self-service." } },
  { q: { pt: "Como entro fora do horário da receção?", en: "How do I get in outside reception hours?" }, a: { pt: "Com o QR code na app, com um cartão ou com uma pulseira.", en: "With the QR code in the app, a card or a wristband." } },
  { q: { pt: "Há fidelização? E se quiser cancelar ou congelar?", en: "Is there a commitment period? What if I want to cancel or freeze?" }, a: { pt: "Há planos com e sem fidelização. As regras de fidelização, cancelamento e congelamento ainda estão por confirmar.", en: "There are plans with and without commitment. The rules for commitment, cancelling and freezing are still to be confirmed." }, exemplo: true },
  { q: { pt: "Há estacionamento?", en: "Is there parking?" }, a: { pt: "Na Maia, sim: estacionamento exterior junto ao ginásio. Em Aveiro, a confirmar.", en: "In Maia, yes: outdoor parking next to the gym. In Aveiro, to be confirmed." } },
  { q: { pt: "As aulas de grupo estão incluídas?", en: "Are group classes included?" }, a: { pt: "Depende do plano, a confirmar. Também pode comprar aulas avulsas.", en: "It depends on the plan, to be confirmed. You can also buy single classes." }, exemplo: true },
  { q: { pt: "Os menores podem inscrever-se?", en: "Can minors sign up?" }, a: { pt: "Sim, dos 14 aos 17 anos, com autorização escrita dos pais. A pré-inscrição tem um campo para essa autorização.", en: "Yes, from 14 to 17, with written permission from a parent. The pre-enrolment has a field for it." } },
  { q: { pt: "Posso experimentar antes de me inscrever?", en: "Can I try before I sign up?" }, a: { pt: "Pode marcar uma visita ou o primeiro treino, dentro do horário da receção. As condições do primeiro treino são confirmadas pela receção.", en: "You can book a visit or a first workout within reception hours. First-workout terms are confirmed by reception." } },
  { q: { pt: "Como se paga?", en: "How do I pay?" }, a: { pt: "Nesta fase a pré-inscrição não tem pagamento: a receção entra em contacto e trata dos valores consigo. Em breve: inscrição e pagamento online.", en: "At this stage pre-enrolment has no payment: reception contacts you and handles the details. Coming soon: online enrolment and payment." } },
];

export const EQUIPA = [
  { role: { pt: "Receção", en: "Reception" } },
  { role: { pt: "Personal trainer", en: "Personal trainer" } },
  { role: { pt: "Personal trainer", en: "Personal trainer" } },
  { role: { pt: "Gestão", en: "Management" } },
];

export const VOZES = [
  { pt: "O conceito de estilo americano que faltava na Grande Porto.", en: "The American-style concept Greater Porto was missing." },
  { pt: "Visitou o espaço para o experimentar e destaca a dimensão, a limpeza e a organização.", en: "Visited to try it out and highlights the size, cleanliness and organisation." },
  { pt: "Destaque para o equipamento e para o estacionamento exterior.", en: "Highlights the equipment and the outdoor parking." },
];

export const TEMAS = [
  { pt: "Máquinas excelentes", en: "Excellent machines", n: 8 },
  { pt: "Equipa simpática", en: "Friendly staff", n: 8 },
  { pt: "Instalações modernas", en: "Modern facilities", n: 3 },
  { pt: "Motivador", en: "Motivating", n: 3 },
  { pt: "Limpeza", en: "Cleanliness", n: 2 },
];

export const FOTOS = [
  { src: "/img/evox-01.webp", alt: "Cartaz EVOXFIT: Stronger every workout" },
  { src: "/img/evox-02.webp", alt: "Sala de treino do EVOXFIT, vista de cima" },
  { src: "/img/evox-03.webp", alt: "Treino acompanhado por um personal trainer" },
  { src: "/img/evox-04.webp", alt: "Cartaz EVOXFIT: Tip of the day" },
  { src: "/img/evox-05.webp", alt: "Sócios do EVOXFIT a treinar em grupo" },
  { src: "/img/evox-06.webp", alt: "Cartaz EVOXFIT: Train hard" },
  { src: "/img/evox-07.webp", alt: "Personal trainer do EVOXFIT" },
];

/* Horário de aulas por defeito (EXEMPLO) — [dia (0 = domingo), hora, aula] */
export const AULAS_EXEMPLO = [
  [1, "07:30", "Funcional"], [1, "18:30", "Pump"], [1, "19:30", "Core"],
  [2, "12:30", "HIIT 30'"], [2, "18:30", "Dance Fit"],
  [3, "07:30", "Alongamentos"], [3, "18:30", "Funcional"], [3, "19:30", "Pilates"],
  [4, "12:30", "Core"], [4, "18:30", "Pump"], [4, "19:30", "HIIT 30'"],
  [5, "18:00", "Dance Fit"], [5, "19:00", "Alongamentos"],
  [6, "10:30", "Funcional"], [6, "11:30", "Pump"],
  [0, "11:00", "Mobilidade"],
].map(([d, t, n]) => ({ d, t, n }));

export const DIAS = {
  pt: ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};
export const DIAS_ABB = {
  pt: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};
export const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];

export const waLink = (club, texto) => `https://wa.me/${club.wa}?text=${encodeURIComponent(texto)}`;

/* "Seg–Sex 08:00–21:00 · Sáb–Dom 10:00–18:00" a partir dos dados */
export function resumoRececao(club, lang) {
  const ab = DIAS_ABB[lang];
  const r = club.rececao;
  const fmt = (a) => (a ? `${a[0]}–${a[1]}` : lang === "en" ? "closed" : "fechado");
  const semana = [1, 2, 3, 4, 5].every((d) => fmt(r[d]) === fmt(r[1]));
  const fim = fmt(r[6]) === fmt(r[0]);
  if (semana && fim) return `${ab[1]}–${ab[5]} ${fmt(r[1])} · ${ab[6]}–${ab[0]} ${fmt(r[6])}`;
  return ORDEM_DIAS.map((d) => `${ab[d]} ${fmt(r[d])}`).join(" · ");
}

const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
export const toMinutes = toMin;

/* A receção está aberta agora? */
export function rececaoAgora(club, now = new Date()) {
  const slot = club.rececao[now.getDay()];
  if (!slot) return { aberta: false };
  const m = now.getHours() * 60 + now.getMinutes();
  return { aberta: m >= toMin(slot[0]) && m < toMin(slot[1]), slot };
}

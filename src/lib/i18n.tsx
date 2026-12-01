import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const LANGS = [
  { id: "en", label: "English", dir: "ltr" },
  { id: "es", label: "Español", dir: "ltr" },
  { id: "fr", label: "Français", dir: "ltr" },
  { id: "ar", label: "العربية", dir: "rtl" },
] as const;

export type Lang = (typeof LANGS)[number]["id"];

type Dict = typeof en;

const en = {
  nav: { home: "Home", bench: "Bench", echo: "Echo", fridge: "Fridge", quiet: "Quiet", swap: "Swap", cast: "Cast", lattice: "Lattice" },
  home: {
    kicker: "Showroom",
    title: "Pick a room",
    blurb: "Seven tools, one desk. Switch language any time — the copy and the AI follow.",
    apps: [
      ["The Bench", "Type a claim. Three judges argue it."],
      ["EchoNote", "Type the mess. Keep the clean notes."],
      ["FridgeScan", "Show the table. Get one meal from what’s there."],
      ["QuietHours", "A battery for people, not phones."],
      ["SkillSwap", "Teach one thing. Learn another."],
      ["CommuteCast", "A briefing cut to the length of the ride."],
      ["Lattice", "A word, turned into a living field."],
    ],
  },
  bench: {
    kicker: "Hearing",
    title: "The Bench",
    blurb: "Type a motion. Judge 1, Judge 2, and Judge 3 answer each other.",
    motion: "Motion",
    open: "Open the hearing",
    hearing: "In session",
    samples: ["Phones should be banned during school hours.", "Homework does more harm than good.", "School should start after 9 a.m."],
  },
  echo: {
    kicker: "Notes",
    title: "EchoNote",
    blurb: "Type the messy version. Keep the clean one.",
    shape: "Shape it",
    shaping: "Shaping",
    placeholder: "Type what you would have said.",
    summary: "Summary",
    notes: "Notes",
    actions: "To do",
    short: "Give it a little more to work with.",
    bad: "That came back messy. Try again.",
  },
  fridge: {
    kicker: "Camera",
    title: "FridgeScan",
    blurb: "One still of the table. One meal that uses it.",
    open: "Open camera",
    on: "Camera live",
    scan: "Read the table",
    looking: "Reading",
    denied: "Camera permission was denied.",
  },
  quiet: {
    kicker: "Energy",
    title: "QuietHours",
    blurb: "Name what happened, rank it, then add or reduce.",
    low: "Running low",
    thin: "Thin",
    charged: "Charged",
    clear: "Clear the day",
    thing: "What happened",
    rank: "Rank",
    add: "Add",
    reduce: "Reduce",
  },
  swap: {
    kicker: "Trade",
    title: "SkillSwap",
    blurb: "A board for this device. Pin what you can teach.",
    name: "Your name",
    have: "I can teach",
    want: "I want to learn",
    pin: "Pin the card",
    teach: "Can teach",
    wants: "Wants",
    remove: "Remove",
    match: "Fits a card already up",
  },
  commute: {
    kicker: "Length",
    title: "CommuteCast",
    blurb: "Pick the minutes. Get a script that fits the ride.",
    write: "Write the briefing",
    writing: "Writing",
    topic: "Why the sky is blue",
    clock: "Start the clock",
    stop: "Stop",
  },
  langName: "English",
};

const es: Dict = {
  nav: { home: "Inicio", bench: "Banco", echo: "Eco", fridge: "Nevera", quiet: "Calma", swap: "Trueque", cast: "Trayecto", lattice: "Red" },
  home: {
    kicker: "Sala",
    title: "Elige una sala",
    blurb: "Siete herramientas, un escritorio. El idioma cambia el texto y la respuesta.",
    apps: [
      ["El Banco", "Escribe una tesis. Tres jueces discuten."],
      ["EcoNota", "Escribe el lío. Quédate con las notas."],
      ["Nevera", "Muestra la mesa. Una comida con lo que hay."],
      ["Horas quietas", "Una batería para personas, no para el teléfono."],
      ["Trueque", "Enseñas una cosa. Aprendes otra."],
      ["Trayecto", "Un briefing del largo del viaje."],
      ["Red", "Una palabra hecha campo vivo."],
    ],
  },
  bench: {
    kicker: "Audiencia",
    title: "El Banco",
    blurb: "Escribe una moción. El juez 1, el 2 y el 3 se responden.",
    motion: "Moción",
    open: "Abrir audiencia",
    hearing: "En sesión",
    samples: ["Los móviles deberían prohibirse en clase.", "Los deberes hacen más daño que bien.", "El instituto debería empezar después de las 9."],
  },
  echo: {
    kicker: "Notas",
    title: "EcoNota",
    blurb: "Escribe la versión desordenada. Quédate con la limpia.",
    shape: "Ordenar",
    shaping: "Ordenando",
    placeholder: "Escribe lo que habrías dicho.",
    summary: "Resumen",
    notes: "Notas",
    actions: "Para hacer",
    short: "Dame un poco más.",
    bad: "Salió ilegible. Otra vez.",
  },
  fridge: {
    kicker: "Cámara",
    title: "Nevera",
    blurb: "Una foto de la mesa. Una comida con eso.",
    open: "Abrir cámara",
    on: "Cámara activa",
    scan: "Leer la mesa",
    looking: "Leyendo",
    denied: "Permiso de cámara denegado.",
  },
  quiet: {
    kicker: "Energía",
    title: "Horas quietas",
    blurb: "Nombra lo que pasó, ponle rango, suma o resta.",
    low: "Baja",
    thin: "Justa",
    charged: "Cargada",
    clear: "Borrar el día",
    thing: "Qué pasó",
    rank: "Rango",
    add: "Sumar",
    reduce: "Restar",
  },
  swap: {
    kicker: "Cambio",
    title: "Trueque",
    blurb: "Un tablón en este aparato. Fija lo que sabes enseñar.",
    name: "Tu nombre",
    have: "Puedo enseñar",
    want: "Quiero aprender",
    pin: "Fijar tarjeta",
    teach: "Enseña",
    wants: "Quiere",
    remove: "Quitar",
    match: "Encaja con otra tarjeta",
  },
  commute: {
    kicker: "Duración",
    title: "Trayecto",
    blurb: "Elige los minutos. Un texto que cabe en el viaje.",
    write: "Escribir briefing",
    writing: "Escribiendo",
    topic: "Por qué el cielo es azul",
    clock: "Empezar el reloj",
    stop: "Parar",
  },
  langName: "Spanish",
};

const fr: Dict = {
  nav: { home: "Accueil", bench: "Banc", echo: "Écho", fridge: "Frigo", quiet: "Calme", swap: "Troc", cast: "Trajet", lattice: "Treillis" },
  home: {
    kicker: "Salle",
    title: "Choisis une salle",
    blurb: "Sept outils, un bureau. La langue change le texte et la réponse.",
    apps: [
      ["Le Banc", "Écris une thèse. Trois juges discutent."],
      ["ÉchoNote", "Écris le brouillon. Garde les notes."],
      ["Frigo", "Montre la table. Un repas avec ce qu’il y a."],
      ["Heures calmes", "Une batterie pour les gens, pas pour le téléphone."],
      ["Troc", "Tu enseignes une chose. Tu en apprends une autre."],
      ["Trajet", "Un brief à la longueur du voyage."],
      ["Treillis", "Un mot devenu champ vivant."],
    ],
  },
  bench: {
    kicker: "Audience",
    title: "Le Banc",
    blurb: "Écris une motion. Le juge 1, le 2 et le 3 se répondent.",
    motion: "Motion",
    open: "Ouvrir l’audience",
    hearing: "En séance",
    samples: ["Les téléphones devraient être interdits en cours.", "Les devoirs font plus de mal que de bien.", "Les cours devraient commencer après 9 h."],
  },
  echo: {
    kicker: "Notes",
    title: "ÉchoNote",
    blurb: "Écris la version brouillonne. Garde la nette.",
    shape: "Mettre en forme",
    shaping: "Mise en forme",
    placeholder: "Écris ce que tu aurais dit.",
    summary: "Résumé",
    notes: "Notes",
    actions: "À faire",
    short: "Donne un peu plus.",
    bad: "Réponse illisible. Réessaie.",
  },
  fridge: {
    kicker: "Caméra",
    title: "Frigo",
    blurb: "Une photo de la table. Un repas avec ça.",
    open: "Ouvrir la caméra",
    on: "Caméra active",
    scan: "Lire la table",
    looking: "Lecture",
    denied: "Caméra refusée.",
  },
  quiet: {
    kicker: "Énergie",
    title: "Heures calmes",
    blurb: "Nomme ce qui s’est passé, donne un rang, ajoute ou retire.",
    low: "Basse",
    thin: "Juste",
    charged: "Chargée",
    clear: "Effacer la journée",
    thing: "Ce qui s’est passé",
    rank: "Rang",
    add: "Ajouter",
    reduce: "Retirer",
  },
  swap: {
    kicker: "Échange",
    title: "Troc",
    blurb: "Un tableau sur cet appareil. Épingle ce que tu sais enseigner.",
    name: "Ton nom",
    have: "Je peux enseigner",
    want: "Je veux apprendre",
    pin: "Épingler",
    teach: "Enseigne",
    wants: "Veut",
    remove: "Retirer",
    match: "Correspond à une autre carte",
  },
  commute: {
    kicker: "Durée",
    title: "Trajet",
    blurb: "Choisis les minutes. Un texte qui tient dans le trajet.",
    write: "Écrire le brief",
    writing: "Écriture",
    topic: "Pourquoi le ciel est bleu",
    clock: "Lancer le chrono",
    stop: "Stop",
  },
  langName: "French",
};

const ar: Dict = {
  nav: { home: "البداية", bench: "المنصة", echo: "صدى", fridge: "الثلاجة", quiet: "هدوء", swap: "مبادلة", cast: "الطريق", lattice: "شبكة" },
  home: {
    kicker: "القاعة",
    title: "اختر غرفة",
    blurb: "سبع أدوات ومكتب واحد. اللغة تغيّر النص والجواب.",
    apps: [
      ["المنصة", "اكتب الدعوى. ثلاثة قضاة يناقشون."],
      ["صدى", "اكتب الفوضى. احتفظ بالملاحظات."],
      ["الثلاجة", "صوّر الطاولة. وجبة مما هو موجود."],
      ["ساعات هادئة", "بطارية للناس، لا للهاتف."],
      ["مبادلة", "تعلّم شيئًا وتتعلّم شيئًا آخر."],
      ["الطريق", "موجز بطول الرحلة."],
      ["شبكة", "كلمة تصبح حقلًا حيًا."],
    ],
  },
  bench: {
    kicker: "جلسة",
    title: "المنصة",
    blurb: "اكتب الطلب. القاضي 1 و2 و3 يردّون على بعضهم.",
    motion: "الطلب",
    open: "افتح الجلسة",
    hearing: "الجلسة جارية",
    samples: ["يجب منع الهواتف أثناء الحصص.", "الواجبات تضر أكثر مما تنفع.", "يجب أن تبدأ المدرسة بعد التاسعة."],
  },
  echo: {
    kicker: "ملاحظات",
    title: "صدى",
    blurb: "اكتب النسخة الفوضوية. احتفظ بالنظيفة.",
    shape: "رتّبها",
    shaping: "جارٍ الترتيب",
    placeholder: "اكتب ما كنت ستقوله.",
    summary: "الخلاصة",
    notes: "ملاحظات",
    actions: "للتنفيذ",
    short: "أعطِ المزيد قليلًا.",
    bad: "النتيجة غير مقروءة. أعد المحاولة.",
  },
  fridge: {
    kicker: "كاميرا",
    title: "الثلاجة",
    blurb: "لقطة للطاولة. وجبة واحدة مما فيها.",
    open: "افتح الكاميرا",
    on: "الكاميرا تعمل",
    scan: "اقرأ الطاولة",
    looking: "أقرأ",
    denied: "رُفض إذن الكاميرا.",
  },
  quiet: {
    kicker: "طاقة",
    title: "ساعات هادئة",
    blurb: "سمِّ ما حدث، رتّبه، ثم زد أو انقص.",
    low: "منخفضة",
    thin: "خفيفة",
    charged: "ممتلئة",
    clear: "امسح اليوم",
    thing: "ما حدث",
    rank: "الرتبة",
    add: "زِد",
    reduce: "انقص",
  },
  swap: {
    kicker: "تبادل",
    title: "مبادلة",
    blurb: "لوحة على هذا الجهاز. ثبّت ما تستطيع تعليمه.",
    name: "اسمك",
    have: "أستطيع أن أعلّم",
    want: "أريد أن أتعلّم",
    pin: "ثبّت البطاقة",
    teach: "يعلّم",
    wants: "يريد",
    remove: "احذف",
    match: "يطابق بطاقة أخرى",
  },
  commute: {
    kicker: "المدة",
    title: "الطريق",
    blurb: "اختر الدقائق. نص يناسب طول الرحلة.",
    write: "اكتب الموجز",
    writing: "أكتب",
    topic: "لماذا السماء زرقاء",
    clock: "ابدأ الساعة",
    stop: "قف",
  },
  langName: "Arabic",
};

const DICTS: Record<Lang, Dict> = { en, es, fr, ar };

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: Dict }>({
  lang: "en",
  setLang: () => {},
  t: en,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("showroom.lang");
    if (saved === "es" || saved === "fr" || saved === "ar" || saved === "en") setLangState(saved);
  }, []);
  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem("showroom.lang", next);
  };
  useEffect(() => {
    const meta = LANGS.find((l) => l.id === lang)!;
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir;
  }, [lang]);
  return <Ctx.Provider value={{ lang, setLang, t: DICTS[lang] }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}

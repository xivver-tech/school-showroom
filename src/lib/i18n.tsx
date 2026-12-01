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
      ["The Bench", "File a claim. Three voices argue it out loud."],
      ["EchoNote", "Talk. It hands back notes you can actually use."],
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
    blurb: "You file a motion. Avery, Marlow, the Clerk, and the Chair answer once.",
    motion: "Motion",
    open: "Open the hearing",
    hearing: "In session",
    samples: ["Phones should be banned during school hours.", "Homework does more harm than good.", "School should start after 9 a.m."],
  },
  echo: {
    kicker: "Voice",
    title: "EchoNote",
    blurb: "Say the messy version. Keep the clean one.",
    mic: "Listen",
    listening: "Hearing you",
    shape: "Shape it",
    shaping: "Shaping",
    placeholder: "Or type what you would have said.",
    summary: "Summary",
    notes: "Notes",
    actions: "To do",
    short: "Give it a little more to work with.",
    noMic: "No speech engine here. Type instead.",
    micFail: "The microphone was blocked.",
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
    blurb: "Tap what just happened. Nothing leaves this device.",
    low: "Running low",
    thin: "Thin",
    charged: "Charged",
    clear: "Clear the day",
    hits: ["Class", "Crowd", "Sport", "Scroll", "Alone", "Outside", "Sleep"],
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
  },
  commute: {
    kicker: "Length",
    title: "CommuteCast",
    blurb: "Pick the minutes. Get a script that fits the ride.",
    write: "Write the briefing",
    writing: "Writing",
    topic: "Why the sky is blue",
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
      ["El Banco", "Presenta una tesis. Tres voces la discuten."],
      ["EcoNota", "Habla. Vuelve en notas que sí sirves."],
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
    blurb: "Presentas una moción. Avery, Marlow, el Actuario y la Presidencia responden una vez.",
    motion: "Moción",
    open: "Abrir audiencia",
    hearing: "En sesión",
    samples: ["Los móviles deberían prohibirse en clase.", "Los deberes hacen más daño que bien.", "El instituto debería empezar después de las 9."],
  },
  echo: {
    kicker: "Voz",
    title: "EcoNota",
    blurb: "Di la versión desordenada. Quédate con la limpia.",
    mic: "Escuchar",
    listening: "Te escucho",
    shape: "Ordenar",
    shaping: "Ordenando",
    placeholder: "O escribe lo que habrías dicho.",
    summary: "Resumen",
    notes: "Notas",
    actions: "Para hacer",
    short: "Dame un poco más.",
    noMic: "Este navegador no transcribe. Escribe.",
    micFail: "El micrófono está bloqueado.",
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
    blurb: "Toca lo que acaba de pasar. No sale de este aparato.",
    low: "Baja",
    thin: "Justa",
    charged: "Cargada",
    clear: "Borrar el día",
    hits: ["Clase", "Gente", "Deporte", "Scroll", "Solo", "Aire", "Sueño"],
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
  },
  commute: {
    kicker: "Duración",
    title: "Trayecto",
    blurb: "Elige los minutos. Un texto que cabe en el viaje.",
    write: "Escribir briefing",
    writing: "Escribiendo",
    topic: "Por qué el cielo es azul",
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
      ["Le Banc", "Dépose une thèse. Trois voix la discutent."],
      ["ÉchoNote", "Parle. Repars avec des notes utiles."],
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
    blurb: "Tu déposes une motion. Avery, Marlow, le Greffe et la Présidence répondent une fois.",
    motion: "Motion",
    open: "Ouvrir l’audience",
    hearing: "En séance",
    samples: ["Les téléphones devraient être interdits en cours.", "Les devoirs font plus de mal que de bien.", "Les cours devraient commencer après 9 h."],
  },
  echo: {
    kicker: "Voix",
    title: "ÉchoNote",
    blurb: "Dis la version brouillonne. Garde la nette.",
    mic: "Écouter",
    listening: "Je t’écoute",
    shape: "Mettre en forme",
    shaping: "Mise en forme",
    placeholder: "Ou écris ce que tu aurais dit.",
    summary: "Résumé",
    notes: "Notes",
    actions: "À faire",
    short: "Donne un peu plus.",
    noMic: "Pas de reconnaissance vocale ici. Écris.",
    micFail: "Micro bloqué.",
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
    blurb: "Touche ce qui vient d’arriver. Rien ne quitte l’appareil.",
    low: "Basse",
    thin: "Juste",
    charged: "Chargée",
    clear: "Effacer la journée",
    hits: ["Cours", "Foule", "Sport", "Scroll", "Seul", "Dehors", "Sommeil"],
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
  },
  commute: {
    kicker: "Durée",
    title: "Trajet",
    blurb: "Choisis les minutes. Un texte qui tient dans le trajet.",
    write: "Écrire le brief",
    writing: "Écriture",
    topic: "Pourquoi le ciel est bleu",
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
      ["المنصة", "قدّم دعوى. ثلاثة أصوات تناقشها."],
      ["صدى", "تكلّم. ترجع الملاحظات جاهزة."],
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
    blurb: "تقدّم طلبًا. أيفري ومارلو والكاتب والرئاسة يجيبون مرة واحدة.",
    motion: "الطلب",
    open: "افتح الجلسة",
    hearing: "الجلسة جارية",
    samples: ["يجب منع الهواتف أثناء الحصص.", "الواجبات تضر أكثر مما تنفع.", "يجب أن تبدأ المدرسة بعد التاسعة."],
  },
  echo: {
    kicker: "صوت",
    title: "صدى",
    blurb: "قل النسخة الفوضوية. احتفظ بالنظيفة.",
    mic: "استمع",
    listening: "أسمعك",
    shape: "رتّبها",
    shaping: "جارٍ الترتيب",
    placeholder: "أو اكتب ما كنت ستقوله.",
    summary: "الخلاصة",
    notes: "ملاحظات",
    actions: "للتنفيذ",
    short: "أعطِ المزيد قليلًا.",
    noMic: "لا يوجد تعرّف على الكلام. اكتب.",
    micFail: "الميكروفون مرفوض.",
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
    blurb: "اضغط ما حدث للتو. لا يغادر الجهاز.",
    low: "منخفضة",
    thin: "خفيفة",
    charged: "ممتلئة",
    clear: "امسح اليوم",
    hits: ["حصة", "زحمة", "رياضة", "تمرير", "وحدي", "خارج", "نوم"],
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
  },
  commute: {
    kicker: "المدة",
    title: "الطريق",
    blurb: "اختر الدقائق. نص يناسب طول الرحلة.",
    write: "اكتب الموجز",
    writing: "أكتب",
    topic: "لماذا السماء زرقاء",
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

export type Line = { who: string; text: string };

const WHO = {
  en: ["Judge 1", "Judge 2", "Judge 3"],
  es: ["Juez 1", "Juez 2", "Juez 3"],
  fr: ["Juge 1", "Juge 2", "Juge 3"],
  ar: ["القاضي 1", "القاضي 2", "القاضي 3"],
} as const;

export function printedHearing(motion: string, lang: string): Line[] {
  const who = WHO[lang as keyof typeof WHO] ?? WHO.en;
  const words = motion.split(/\s+/).filter((w) => w.length > 2);
  const head = words[0] ?? motion;
  const tail = words[words.length - 1] ?? motion;
  const long = words.length > 10;
  const side = long ? who[1] : who[0];
  if (lang === "es") {
    return [
      { who: who[0], text: `Fallo a favor. «${motion}» se puede aplicar. La palabra que sostiene el caso es «${head}»: eso es lo que se puede vigilar en un pasillo.` },
      { who: who[1], text: `Disiento de ${who[0]}. Trata «${tail}» como si fuera un hecho. Es una preferencia. Un tribunal no prohíbe un hábito solo porque la frase suena firme.` },
      { who: who[2], text: `Divido el fallo. ${who[0]} gana si hay lugar y hora. ${who[1]} gana si solo hay un enfado. En esta redacción me quedo con ${side}, porque «${head}» ${long ? "es demasiado amplio para una norma" : "sí nombra una conducta"}.` },
    ];
  }
  if (lang === "fr") {
    return [
      { who: who[0], text: `Je tiens pour. « ${motion} » peut s’appliquer. Le mot qui porte l’affaire est « ${head} » : c’est ce qu’on peut surveiller dans un couloir.` },
      { who: who[1], text: `Je m’oppose à ${who[0]}. Il traite « ${tail} » comme un fait. C’est un goût. Un tribunal n’interdit pas une habitude parce que la phrase sonne ferme.` },
      { who: who[2], text: `Je partage. ${who[0]} gagne s’il y a un lieu et une heure. ${who[1]} gagne si ce n’est qu’une humeur. Sur ce texte, je suis ${side}, parce que « ${head} » ${long ? "est trop large pour une règle" : "nomme bien une conduite"}.` },
    ];
  }
  if (lang === "ar") {
    return [
      { who: who[0], text: `أحكم مع الطلب. «${motion}» يمكن تطبيقه. الكلمة التي تحمل القضية هي «${head}»: هذا ما يمكن مراقبته في الممر.` },
      { who: who[1], text: `أخالف ${who[0]}. يعامل «${tail}» كأنها حقيقة. هي ميل. المحكمة لا تمنع عادة لأن الجملة تبدو حازمة.` },
      { who: who[2], text: `أقسم الحكم. ${who[0]} يفوز إن وُجد مكان وساعة. ${who[1]} يفوز إن كان الكلام مجرد انزعاج. في هذه الصياغة أقف مع ${side}، لأن «${head}» ${long ? "أوسع من أن تكون قاعدة" : "تسمّي سلوكًا بعينه"}.` },
    ];
  }
  return [
    { who: who[0], text: `I hold for the motion. “${motion}” can be enforced. The word that carries the case is “${head}”: that is the behavior you can actually watch in a hallway.` },
    { who: who[1], text: `I dissent from ${who[0]}. They treat “${tail}” as if it were a fact. It is a preference. A bench does not ban a habit because the sentence sounds firm.` },
    { who: who[2], text: `I split it. ${who[0]} wins if the line names a place and an hour. ${who[1]} wins if it only names a mood. On this wording I side with ${side}, because “${head}” ${long ? "is too wide to be a rule" : "does name a conduct"}.` },
  ];
}

export function printedNotes(source: string): { summary: string; notes: string[]; actions: string[] } {
  const bits = source
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);
  const actions = bits.filter((s) => /\b(need|must|should|todo|remember|remind|have to|don't forget)\b/i.test(s)).slice(0, 3);
  const notes = bits.filter((s) => !actions.includes(s)).slice(0, 4);
  return {
    summary: bits[0] ? bits[0].slice(0, 180) : source.slice(0, 180),
    notes: notes.length ? notes : [source.slice(0, 180)],
    actions: actions.length ? actions : ["Read this back once and mark one thing to do."],
  };
}

export function printedBrief(topic: string, mins: number, lang: string): string {
  const angles: Record<string, string[]> = {
    en: [
      `Start with ${topic} as a person would explain it to a friend, not a textbook.`,
      `Name one thing everyone already gets wrong about ${topic}.`,
      `Give a scene from school: a hallway, a class, a bus. Put ${topic} in that scene.`,
      `Who gains if ${topic} stays the way it is? Who pays?`,
      `What would you count for a week if you wanted proof, not a vibe?`,
      `A classmate disagrees. Repeat their best sentence, then answer only that sentence.`,
      `Cut the jargon. If a younger sibling cannot follow, the line is not finished.`,
      `End by saying what you would still not bet on.`,
    ],
    es: [
      `Empieza ${topic} como se lo contarías a un amigo, no como un libro.`,
      `Di una cosa que casi todos entienden mal de ${topic}.`,
      `Una escena del instituto: pasillo, clase, autobús. Mete ${topic} ahí.`,
      `¿Quién gana si ${topic} sigue igual? ¿Quién paga?`,
      `¿Qué contarías una semana si quisieras una prueba, no una sensación?`,
      `Un compañero no está de acuerdo. Repite su mejor frase y contesta solo a esa.`,
      `Sin jerga. Si un hermano menor no lo sigue, la frase no está lista.`,
      `Cierra con lo que aún no apostarías.`,
    ],
    fr: [
      `Commence ${topic} comme à un ami, pas comme un manuel.`,
      `Une chose que presque tout le monde se trompe sur ${topic}.`,
      `Une scène d’école : couloir, cours, bus. Place ${topic} dedans.`,
      `Qui gagne si ${topic} ne change pas ? Qui paie ?`,
      `Que compterais-tu une semaine pour avoir une preuve, pas une impression ?`,
      `Un camarade n’est pas d’accord. Répète sa meilleure phrase, réponds seulement à elle.`,
      `Sans jargon. Si un plus jeune ne suit pas, la phrase n’est pas finie.`,
      `Finis par ce que tu ne parierais pas encore.`,
    ],
    ar: [
      `ابدأ ${topic} كما تشرحه لصديق، لا كما في كتاب.`,
      `شيء واحد يخطئ فيه الجميع عن ${topic}.`,
      `مشهد من المدرسة: ممر، حصة، حافلة. ضع ${topic} فيه.`,
      `من يربح إن بقي ${topic} كما هو؟ ومن يدفع؟`,
      `ماذا تعدّ لأسبوع إن أردت دليلًا لا إحساسًا؟`,
      `زميل يعارض. أعد جملته الأقوى ثم أجب عنها فقط.`,
      `بلا مصطلحات. إن لم يفهمها أخ أصغر، فالجملة ناقصة.`,
      `اختم بما لا تزال لا تراهن عليه.`,
    ],
  };
  const pack = angles[lang] ?? angles.en;
  const count = mins <= 8 ? 4 : mins <= 15 ? 6 : 8;
  const close: Record<string, string> = {
    en: `Stop. What would change your mind about ${topic}?`,
    es: `Para. ¿Qué te haría cambiar de idea sobre ${topic}?`,
    fr: `Stop. Qu’est-ce qui changerait ton avis sur ${topic} ?`,
    ar: `قف. ما الذي يغيّر رأيك في ${topic}؟`,
  };
  return [...pack.slice(0, count), close[lang] ?? close.en].join("\n\n");
}

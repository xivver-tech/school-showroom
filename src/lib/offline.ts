export type Line = { who: string; text: string };

const HEAR: Record<string, (m: string) => Line[]> = {
  en: (m) => [
    { who: "Avery", text: `The motion is plain enough to try: “${m}” A rule you can say out loud is a rule you can enforce.` },
    { who: "Marlow", text: "A rule this wide gets ignored in the first week. Name the hour, the place, and the exception, or it is a slogan." },
    { who: "Clerk", text: "Nothing in the motion is a number. There is no count of phones, grades, or late arrivals to check." },
    { who: "Chair", text: "Lean: run it for one term. Write down every exception. If the list is longer than the rule, drop the rule." },
  ],
  es: (m) => [
    { who: "Avery", text: `La moción se puede probar tal cual: «${m}» Una norma que se dice en voz alta se puede aplicar.` },
    { who: "Marlow", text: "Una norma tan ancha se ignora la primera semana. Di la hora, el lugar y la excepción, o es un lema." },
    { who: "Clerk", text: "La moción no trae un número. No hay recuento de móviles, notas ni retrasos que comprobar." },
    { who: "Chair", text: "Inclinación: un trimestre. Anota cada excepción. Si la lista es más larga que la norma, se retira." },
  ],
  fr: (m) => [
    { who: "Avery", text: `La motion peut s’essayer telle quelle : « ${m} » Une règle dite à voix haute peut s’appliquer.` },
    { who: "Marlow", text: "Une règle aussi large est ignorée dès la première semaine. Heure, lieu, exception — sinon c’est un slogan." },
    { who: "Clerk", text: "Aucun chiffre dans la motion. Rien à compter : ni téléphones, ni notes, ni retards." },
    { who: "Chair", text: "Pente : un trimestre. Noter chaque exception. Si la liste dépasse la règle, on retire la règle." },
  ],
  ar: (m) => [
    { who: "Avery", text: `يمكن تجربة الطلب كما هو: «${m}» القاعدة التي تُقال بصوت عالٍ يمكن تطبيقها.` },
    { who: "Marlow", text: "قاعدة بهذا الاتساع تُهمل في الأسبوع الأول. حدّد الساعة والمكان والاستثناء، وإلا فهي شعار." },
    { who: "Clerk", text: "لا رقم في الطلب. لا إحصاء للهواتف ولا للدرجات ولا للتأخر." },
    { who: "Chair", text: "الميل: فصل واحد. سجّل كل استثناء. إن طالت القائمة على القاعدة، تُسحب القاعدة." },
  ],
};

export function printedHearing(motion: string, lang: string): Line[] {
  const build = HEAR[lang] ?? HEAR.en;
  return build(motion);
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
  const beats = Math.max(3, Math.round(mins / 2));
  const lines: string[] = [];
  const open: Record<string, string> = {
    en: `This is a ${mins}-minute read on ${topic}. Slow down. One idea at a time.`,
    es: `Lectura de ${mins} minutos sobre ${topic}. Despacio. Una idea cada vez.`,
    fr: `Lecture de ${mins} minutes sur ${topic}. Lentement. Une idée à la fois.`,
    ar: `قراءة من ${mins} دقائق عن ${topic}. ببطء. فكرة واحدة في كل مرة.`,
  };
  lines.push(open[lang] ?? open.en);
  for (let i = 1; i <= beats; i++) {
    const line: Record<string, string> = {
      en: `Beat ${i}. Stay with ${topic}. Say what you know, then the part you are unsure about, then one example a classmate would recognize.`,
      es: `Tiempo ${i}. Quédate en ${topic}. Lo que sabes, lo que dudas, y un ejemplo que un compañero reconocería.`,
      fr: `Temps ${i}. Reste sur ${topic}. Ce que tu sais, ce dont tu doutes, et un exemple qu’un camarade reconnaît.`,
      ar: `المقطع ${i}. ابقَ عند ${topic}. ما تعرفه، وما تشك فيه، ومثال يعرفه زميلك.`,
    };
    lines.push(line[lang] ?? line.en);
  }
  const end: Record<string, string> = {
    en: `Stop there. What would change your mind about ${topic}?`,
    es: `Para aquí. ¿Qué te haría cambiar de idea sobre ${topic}?`,
    fr: `Arrête-toi. Qu’est-ce qui te ferait changer d’avis sur ${topic} ?`,
    ar: `قف هنا. ما الذي يغيّر رأيك في ${topic}؟`,
  };
  lines.push(end[lang] ?? end.en);
  return lines.join("\n\n");
}

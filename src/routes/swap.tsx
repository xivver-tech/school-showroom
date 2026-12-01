import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Frame, Panel, buttonClass, fieldClass } from "@/components/frame";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/swap")({ component: Swap });

const KEY = "skill.swap.v1";

type Card = { id: string; have: string; want: string; name: string };

const SEED: Card[] = [
  { id: "1", name: "Noor", have: "Guitar, 3 chords", want: "Basic Python" },
  { id: "2", name: "Jules", have: "Essay editing", want: "Basketball form" },
  { id: "3", name: "Sam", have: "Spreadsheets", want: "Public speaking" },
];

function Swap() {
  const { t } = useI18n();
  const [cards, setCards] = useState<Card[]>(SEED);
  const [name, setName] = useState("");
  const [have, setHave] = useState("");
  const [want, setWant] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setCards(JSON.parse(raw) as Card[]);
    } catch {
      /* ignore */
    }
  }, []);

  const post = () => {
    if (!name.trim() || !have.trim() || !want.trim()) return;
    const next = [{ id: crypto.randomUUID(), name: name.trim(), have: have.trim(), want: want.trim() }, ...cards];
    setCards(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    setHave("");
    setWant("");
  };

  return (
    <Frame kicker={t.swap.kicker} title={t.swap.title} blurb={t.swap.blurb}>
      <Panel>
        <div className="grid gap-2">
          <input className={fieldClass} placeholder={t.swap.name} value={name} onChange={(e) => setName(e.target.value.slice(0, 32))} />
          <input className={fieldClass} placeholder={t.swap.have} value={have} onChange={(e) => setHave(e.target.value.slice(0, 80))} />
          <input className={fieldClass} placeholder={t.swap.want} value={want} onChange={(e) => setWant(e.target.value.slice(0, 80))} />
          <button type="button" className={buttonClass} onClick={post}>
            {t.swap.pin}
          </button>
        </div>
      </Panel>
      <ul className="mt-4 space-y-3">
        {cards.map((card) => (
          <li key={card.id} className="rounded-xl border border-border bg-elevated p-4">
            <p className="font-display text-xl">{card.name}</p>
            <p className="mt-1 text-sm">{t.swap.teach}: {card.have}</p>
            <p className="text-sm text-muted">{t.swap.wants}: {card.want}</p>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

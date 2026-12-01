import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Frame, Panel, buttonClass, fieldClass } from "@/components/frame";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/swap")({ component: Swap });

const KEY = "skill.swap.v2";

type Card = { id: string; have: string; want: string; name: string };

const SEED: Card[] = [
  { id: "seed-noor", name: "Noor", have: "Guitar, 3 chords", want: "Basic Python" },
  { id: "seed-jules", name: "Jules", have: "Essay editing", want: "Basketball form" },
  { id: "seed-sam", name: "Sam", have: "Spreadsheets", want: "Public speaking" },
];

function words(value: string) {
  return value.toLowerCase().split(/[^a-z0-9\u0600-\u06ff]+/i).filter((w) => w.length > 2);
}

function fits(card: Card, all: Card[]) {
  const want = words(card.want);
  return all.some((other) => other.id !== card.id && words(other.have).some((w) => want.includes(w)));
}

function Swap() {
  const { t } = useI18n();
  const [cards, setCards] = useState<Card[]>(SEED);
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [have, setHave] = useState("");
  const [want, setWant] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Card[];
        if (Array.isArray(parsed) && parsed.every((c) => c && c.id && c.name && c.have && c.want)) setCards(parsed);
      }
    } catch {
      /* keep seed */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(cards));
  }, [cards, ready]);

  const post = () => {
    if (!ready || !name.trim() || !have.trim() || !want.trim()) return;
    setCards((prev) => [{ id: crypto.randomUUID(), name: name.trim(), have: have.trim(), want: want.trim() }, ...prev]);
    setName("");
    setHave("");
    setWant("");
  };

  return (
    <Frame kicker={t.swap.kicker} title={t.swap.title} blurb={t.swap.blurb}>
      <Panel>
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            post();
          }}
        >
          <input className={fieldClass} placeholder={t.swap.name} value={name} onChange={(e) => setName(e.target.value.slice(0, 32))} />
          <input className={fieldClass} placeholder={t.swap.have} value={have} onChange={(e) => setHave(e.target.value.slice(0, 80))} />
          <input className={fieldClass} placeholder={t.swap.want} value={want} onChange={(e) => setWant(e.target.value.slice(0, 80))} />
          <button type="submit" className={buttonClass} disabled={!name.trim() || !have.trim() || !want.trim()}>
            {t.swap.pin}
          </button>
        </form>
      </Panel>
      <ul className="mt-2">
        {cards.map((card) => (
          <li key={card.id} className="border-b border-fg/15 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-display text-2xl">{card.name}</p>
              <button type="button" className="text-[13px] text-muted" onClick={() => setCards((prev) => prev.filter((c) => c.id !== card.id))}>
                {t.swap.remove}
              </button>
            </div>
            <p className="mt-1 text-[15px]">{t.swap.teach}: {card.have}</p>
            <p className="text-sm text-muted">{t.swap.wants}: {card.want}</p>
            {fits(card, cards) && <p className="mt-2 text-[12px] tracking-[0.08em] text-accent uppercase">{t.swap.match}</p>}
          </li>
        ))}
      </ul>
    </Frame>
  );
}

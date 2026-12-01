import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Frame, Panel, buttonClass, fieldClass } from "@/components/frame";
import { askGrok } from "@/lib/grok";
import { printedBrief } from "@/lib/offline";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/commute")({ component: Commute });

const TIMES = [8, 15, 25] as const;

function Commute() {
  const { t, lang } = useI18n();
  const [mins, setMins] = useState<(typeof TIMES)[number]>(8);
  const [topic, setTopic] = useState(t.commute.topic);
  const [script, setScript] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  const build = async () => {
    const subject = topic.trim();
    if (subject.length < 3) return;
    setBusy(true);
    setLeft(0);
    const local = printedBrief(subject, mins, lang);
    const result = await askGrok({
      data: {
        maxTokens: 800,
        prompt: `Reply in ${t.langName}. Write a spoken briefing on "${subject}" for a ${mins}-minute ride. Short paragraphs, no markdown, no headings. End with one question. Under ${mins * 90} words.`,
      },
    });
    setBusy(false);
    if (!result.ok) setScript(local);
    else setScript(result.text.trim() || local);
  };

  const parts = script.split(/\n\n+/).filter(Boolean);
  const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  return (
    <Frame kicker={t.commute.kicker} title={t.commute.title} blurb={t.commute.blurb}>
      <Panel>
        <div className="flex gap-2">
          {TIMES.map((minsOption) => (
            <button
              key={minsOption}
              type="button"
              onClick={() => setMins(minsOption)}
              className={`h-11 flex-1 border text-sm ${mins === minsOption ? "border-fg bg-fg text-bg" : "border-fg/20 text-muted"}`}
            >
              {minsOption} min
            </button>
          ))}
        </div>
        <input value={topic} onChange={(e) => setTopic(e.target.value.slice(0, 80))} className={`${fieldClass} mt-3`} />
        <button type="button" className={`${buttonClass} mt-3`} disabled={busy || topic.trim().length < 3} onClick={() => void build()}>
          {busy ? t.commute.writing : t.commute.write}
        </button>
      </Panel>
      {script && (
        <article className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <p className="font-display text-3xl tabular-nums">{left > 0 ? clock : `${mins}:00`}</p>
            <button type="button" className="h-11 border border-fg px-4 text-sm" onClick={() => setLeft(left > 0 ? 0 : mins * 60)}>
              {left > 0 ? t.commute.stop : t.commute.clock}
            </button>
          </div>
          <div className="mt-3 h-1 bg-elevated">
            <div className="h-full bg-accent" style={{ width: `${left > 0 ? (left / (mins * 60)) * 100 : 100}%` }} />
          </div>
          <ol className="mt-6 space-y-4">
            {parts.map((part, i) => (
              <li key={`${i}-${part.slice(0, 12)}`} className="text-[16px] leading-7 text-pretty">
                {part}
              </li>
            ))}
          </ol>
        </article>
      )}
    </Frame>
  );
}

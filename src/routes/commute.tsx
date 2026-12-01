import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Frame, Panel, buttonClass } from "@/components/frame";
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
  const [error, setError] = useState("");

  const build = async () => {
    setBusy(true);
    setError("");
    const words = mins * 140;
    const result = await askGrok({
      data: {
        maxTokens: 800,
        prompt: `Reply in ${t.langName}. Write a spoken briefing on "${topic}" that takes about ${mins} minutes when read aloud (about ${words} words, stay under that). Short sentences. No headings, no markdown. End with one question.`,
      },
    });
    setBusy(false);
    if (!result.ok) {
      setScript(printedBrief(topic.trim(), mins, lang));
      setError(result.error);
    } else {
      setScript(result.text.trim());
      setError("");
    }
  };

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
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value.slice(0, 80))}
          className="mt-3 h-11 w-full rounded-md border border-border bg-elevated px-3 text-sm outline-none focus:border-accent"
        />
        <button type="button" className={`${buttonClass} mt-3`} disabled={busy || topic.trim().length < 3} onClick={() => void build()}>
          {busy ? t.commute.writing : t.commute.write}
        </button>
      </Panel>
      {error && <p className="mt-4 text-sm text-muted">{error}</p>}
      {script && (
        <article className="mt-4 rounded-xl border border-border bg-elevated p-4 text-sm leading-6 text-pretty whitespace-pre-wrap">
          {script}
        </article>
      )}
    </Frame>
  );
}

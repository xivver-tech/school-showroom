import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Frame, Panel } from "@/components/frame";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/quiet")({ component: Quiet });

const KEY = "quiet.hours.v1";
const HITS = [
  { id: "class", label: "Class", delta: -12 },
  { id: "crowd", label: "Crowd", delta: -22 },
  { id: "sport", label: "Sport", delta: -8 },
  { id: "scroll", label: "Scroll", delta: -10 },
  { id: "alone", label: "Alone", delta: 16 },
  { id: "outside", label: "Outside", delta: 14 },
  { id: "sleep", label: "Sleep", delta: 28 },
] as const;

type Log = { id: string; label: string; delta: number; at: number };

function Quiet() {
  const { t } = useI18n();
  const [logs, setLogs] = useState<Log[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLogs(JSON.parse(raw) as Log[]);
    } catch {
      /* ignore */
    }
  }, []);

  const charge = logs.reduce((n, l) => n + l.delta, 72);
  const level = Math.max(0, Math.min(100, charge));

  const add = (hit: (typeof HITS)[number]) => {
    const next = [{ id: crypto.randomUUID(), label: hit.label, delta: hit.delta, at: Date.now() }, ...logs].slice(0, 24);
    setLogs(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const clear = () => {
    setLogs([]);
    localStorage.removeItem(KEY);
  };

  return (
    <Frame kicker={t.quiet.kicker} title={t.quiet.title} blurb={t.quiet.blurb}>
      <Panel>
        <div className="flex items-end justify-between">
          <p className="font-display text-5xl tabular-nums">{level}</p>
          <p className="font-mono text-[11px] text-muted uppercase">{level < 30 ? t.quiet.low : level < 60 ? t.quiet.thin : t.quiet.charged}</p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-elevated">
          <div className="h-full bg-accent transition-[width] duration-300 ease-[var(--ease-out)]" style={{ width: `${level}%` }} />
        </div>
      </Panel>
      <div className="mt-4 flex flex-wrap gap-2">
        {HITS.map((hit, i) => (
          <button
            key={hit.id}
            type="button"
            className="h-10 rounded-full border border-border px-3 font-mono text-[12px] text-fg"
            onClick={() => add(hit)}
          >
            {t.quiet.hits[i]} {hit.delta > 0 ? `+${hit.delta}` : hit.delta}
          </button>
        ))}
      </div>
      <ul className="mt-6 space-y-2">
        {logs.map((log) => (
          <li key={log.id} className="flex justify-between rounded-md border border-border px-3 py-2 font-mono text-[12px]">
            <span>{t.quiet.hits[["Class", "Crowd", "Sport", "Scroll", "Alone", "Outside", "Sleep"].indexOf(log.label)] ?? log.label}</span>
            <span className="tabular-nums text-muted">{log.delta > 0 ? `+${log.delta}` : log.delta}</span>
          </li>
        ))}
      </ul>
      {logs.length > 0 && (
        <button type="button" className="mt-4 font-mono text-[11px] text-muted" onClick={clear}>
          {t.quiet.clear}
        </button>
      )}
    </Frame>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Frame, Panel, buttonClass, fieldClass } from "@/components/frame";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/quiet")({ component: Quiet });

const KEY = "quiet.hours.v2";

type Log = { id: string; label: string; delta: number; rank: number };

function Quiet() {
  const { t } = useI18n();
  const [logs, setLogs] = useState<Log[]>([]);
  const [ready, setReady] = useState(false);
  const [thing, setThing] = useState("");
  const [rank, setRank] = useState(5);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLogs(JSON.parse(raw) as Log[]);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(logs));
  }, [logs, ready]);

  const charge = logs.reduce((n, l) => n + l.delta, 60);
  const level = Math.max(0, Math.min(100, charge));

  const push = (sign: 1 | -1) => {
    const label = thing.trim();
    if (!label) return;
    setLogs((prev) => [{ id: crypto.randomUUID(), label, delta: sign * rank, rank }, ...prev].slice(0, 30));
    setThing("");
  };

  return (
    <Frame kicker={t.quiet.kicker} title={t.quiet.title} blurb={t.quiet.blurb}>
      <Panel>
        <div className="flex items-end justify-between">
          <p className="font-display text-5xl tabular-nums">{level}</p>
          <p className="text-[12px] tracking-[0.12em] text-muted uppercase">{level < 30 ? t.quiet.low : level < 60 ? t.quiet.thin : t.quiet.charged}</p>
        </div>
        <div className="mt-3 h-1 bg-elevated">
          <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${level}%` }} />
        </div>
      </Panel>
      <form
        className="mt-4 grid gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          push(1);
        }}
      >
        <input className={fieldClass} placeholder={t.quiet.thing} value={thing} onChange={(e) => setThing(e.target.value.slice(0, 48))} />
        <label className="flex items-center justify-between text-sm text-muted">
          {t.quiet.rank}
          <span className="tabular-nums text-fg">{rank}</span>
        </label>
        <input type="range" min={1} max={10} value={rank} onChange={(e) => setRank(Number(e.target.value))} className="accent-accent" />
        <div className="grid grid-cols-2 gap-2">
          <button type="submit" className={buttonClass}>
            {t.quiet.add} +{rank}
          </button>
          <button type="button" className="h-11 border border-fg text-sm font-bold" onClick={() => push(-1)}>
            {t.quiet.reduce} −{rank}
          </button>
        </div>
      </form>
      <ul className="mt-6">
        {logs.map((log) => (
          <li key={log.id} className="flex items-baseline justify-between gap-3 border-b border-fg/15 py-3">
            <span>
              <span className="text-[15px]">{log.label}</span>
              <span className="ms-2 text-[12px] text-faint">{t.quiet.rank} {log.rank}</span>
            </span>
            <span className="tabular-nums text-sm">{log.delta > 0 ? `+${log.delta}` : log.delta}</span>
          </li>
        ))}
      </ul>
      {logs.length > 0 && (
        <button type="button" className="mt-4 text-[13px] text-muted" onClick={() => setLogs([])}>
          {t.quiet.clear}
        </button>
      )}
    </Frame>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Frame, Panel, buttonClass, fieldClass } from "@/components/frame";
import { askGrok } from "@/lib/grok";
import { printedHearing } from "@/lib/offline";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/bench")({ component: Bench });

type Line = { who: string; text: string };

function Bench() {
  const { t, lang } = useI18n();
  const [motion, setMotion] = useState(t.bench.samples[0]);
  const [lines, setLines] = useState<Line[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const hear = async (claim: string) => {
    const text = claim.trim();
    if (text.length < 8) return;
    setBusy(true);
    setNotice("");
    setLines([]);
    const result = await askGrok({
      data: {
        maxTokens: 700,
        prompt: `Reply in ${t.langName}. You are a three-voice school hearing. Motion: "${text}". Reply ONLY as JSON: {"lines":[{"who":"Avery"|"Marlow"|"Clerk"|"Chair","text":"..."}]}. Avery argues for, Marlow against, Clerk states one checkable fact, Chair gives a lean in two sentences. 6 lines max. No markdown.`,
      },
    });
    setBusy(false);
    if (!result.ok) {
      setLines(printedHearing(text, lang));
      setNotice(result.error);
      return;
    }
    const start = result.text.indexOf("{");
    const end = result.text.lastIndexOf("}");
    try {
      const parsed = JSON.parse(result.text.slice(start, end + 1)) as { lines?: Line[] };
      const next = (parsed.lines ?? []).filter((l) => l && l.who && l.text).slice(0, 8);
      if (!next.length) throw new Error("empty");
      setLines(next);
      setNotice("");
    } catch {
      setLines(printedHearing(text, lang));
      setNotice("The model answered, but not as a hearing. Printed version instead.");
    }
  };

  return (
    <Frame kicker={t.bench.kicker} title={t.bench.title} blurb={t.bench.blurb}>
      <Panel>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void hear(motion);
          }}
        >
          <label className="text-[12px] tracking-[0.12em] text-muted uppercase" htmlFor="motion">
            {busy ? t.bench.hearing : t.bench.motion}
          </label>
          <textarea
            id="motion"
            value={motion}
            onChange={(e) => setMotion(e.target.value.slice(0, 240))}
            className={`${fieldClass} h-24 py-2`}
          />
          <button className={buttonClass} disabled={busy} type="submit">
            {busy ? t.bench.hearing : t.bench.open}
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {t.bench.samples.map((s) => (
            <button
              key={s}
              type="button"
              className="h-9 rounded-full border border-border px-3 font-mono text-[11px] text-muted"
              onClick={() => setMotion(s)}
            >
              {s.split(" ").slice(0, 3).join(" ")}
            </button>
          ))}
        </div>
      </Panel>
      {notice && <p className="mt-4 border-s-2 border-accent ps-3 text-sm text-muted">{notice}</p>}
      <ol>
        {lines.map((line, i) => (
          <li key={`${line.who}-${i}`} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-fg/15 py-4">
            <p className="text-[12px] tracking-[0.12em] text-accent uppercase">{line.who}</p>
            <p className="text-[15px] leading-6 text-pretty">{line.text}</p>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

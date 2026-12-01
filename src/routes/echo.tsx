import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Frame, Panel, buttonClass, fieldClass } from "@/components/frame";
import { askGrok } from "@/lib/grok";
import { printedNotes } from "@/lib/offline";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/echo")({ component: Echo });

type Note = { summary: string; notes: string[]; actions: string[] };

function Echo() {
  const { t } = useI18n();
  const [live, setLive] = useState("");
  const [note, setNote] = useState<Note | null>(null);
  const [busy, setBusy] = useState(false);

  const shape = async () => {
    const source = live.trim();
    if (source.length < 12) return;
    setBusy(true);
    const local = printedNotes(source);
    const result = await askGrok({
      data: {
        maxTokens: 500,
        prompt: `Reply in ${t.langName}. Turn this typed note into JSON only: {"summary":"one sentence","notes":["..."],"actions":["..."]}. Max 4 notes and 3 actions. Source:\n${source}`,
      },
    });
    setBusy(false);
    if (!result.ok) {
      setNote(local);
      return;
    }
    try {
      const start = result.text.indexOf("{");
      const parsed = JSON.parse(result.text.slice(start, result.text.lastIndexOf("}") + 1)) as Note;
      setNote({
        summary: parsed.summary || local.summary,
        notes: parsed.notes?.length ? parsed.notes : local.notes,
        actions: parsed.actions?.length ? parsed.actions : local.actions,
      });
    } catch {
      setNote(local);
    }
  };

  return (
    <Frame kicker={t.echo.kicker} title={t.echo.title} blurb={t.echo.blurb}>
      <Panel>
        <textarea
          value={live}
          onChange={(e) => setLive(e.target.value.slice(0, 2000))}
          placeholder={t.echo.placeholder}
          className={`${fieldClass} h-36 py-2`}
        />
        <button type="button" className={`${buttonClass} mt-3`} onClick={() => void shape()} disabled={busy || live.trim().length < 12}>
          {busy ? t.echo.shaping : t.echo.shape}
        </button>
      </Panel>
      {note && (
        <div className="mt-6 space-y-4">
          <section>
            <p className="text-[12px] tracking-[0.12em] text-accent uppercase">{t.echo.summary}</p>
            <p className="mt-1 text-[15px] leading-6">{note.summary}</p>
          </section>
          <section>
            <p className="text-[12px] tracking-[0.12em] text-accent uppercase">{t.echo.notes}</p>
            <ul className="mt-1 list-disc space-y-1 ps-4 text-[15px]">
              {note.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
          <section>
            <p className="text-[12px] tracking-[0.12em] text-accent uppercase">{t.echo.actions}</p>
            <ul className="mt-1 list-disc space-y-1 ps-4 text-[15px]">
              {note.actions.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </Frame>
  );
}

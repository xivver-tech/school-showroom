import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Frame, Panel, buttonClass } from "@/components/frame";
import { askGrok } from "@/lib/grok";
import { printedNotes } from "@/lib/offline";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/echo")({ component: Echo });

type Note = { summary: string; notes: string[]; actions: string[] };

function Echo() {
  const { t } = useI18n();
  const [live, setLive] = useState("");
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const listen = () => {
    const SR = (window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec })
      .SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: new () => SpeechRec }).webkitSpeechRecognition;
    if (!SR) {
      setError(t.echo.noMic);
      return;
    }
    const rec = new SR();
    rec.lang = t.langName === "Spanish" ? "es-ES" : t.langName === "French" ? "fr-FR" : t.langName === "Arabic" ? "ar-SA" : "en-US";
    rec.interimResults = true;
    rec.onresult = (ev) => {
      let text = "";
      for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
      setLive(text);
    };
    rec.onerror = () => setError(t.echo.micFail);
    rec.onend = () => setListening(false);
    setListening(true);
    setError("");
    rec.start();
  };

  const shape = async () => {
    const source = live.trim();
    if (source.length < 12) {
      setError(t.echo.short);
      return;
    }
    setBusy(true);
    setError("");
    const result = await askGrok({
      data: {
        maxTokens: 500,
        prompt: `Reply in ${t.langName}. Turn this spoken note into JSON only: {"summary":"one sentence","notes":["..."],"actions":["..."]}. Max 4 notes and 3 actions. Source:\n${source}`,
      },
    });
    setBusy(false);
    if (!result.ok) {
      setNote(printedNotes(source));
      setError(result.error);
      return;
    }
    try {
      const start = result.text.indexOf("{");
      const parsed = JSON.parse(result.text.slice(start, result.text.lastIndexOf("}") + 1)) as Note;
      setNote({
        summary: parsed.summary ?? "",
        notes: parsed.notes ?? [],
        actions: parsed.actions ?? [],
      });
      setError("");
    } catch {
      setNote(printedNotes(source));
      setError(t.echo.bad);
    }
  };

  return (
    <Frame kicker={t.echo.kicker} title={t.echo.title} blurb={t.echo.blurb}>
      <Panel>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={buttonClass} onClick={listen} disabled={listening}>
            {listening ? t.echo.listening : t.echo.mic}
          </button>
          <button type="button" className={buttonClass} onClick={() => void shape()} disabled={busy}>
            {busy ? t.echo.shaping : t.echo.shape}
          </button>
        </div>
        <textarea
          value={live}
          onChange={(e) => setLive(e.target.value.slice(0, 2000))}
          placeholder={t.echo.placeholder}
          className="mt-3 h-32 w-full rounded-md border border-border bg-elevated p-3 text-sm outline-none focus:border-accent"
        />
      </Panel>
      {error && <p className="mt-4 text-sm text-muted">{error}</p>}
      {note && (
        <div className="mt-4 space-y-3">
          <Panel>
            <p className="font-mono text-[11px] text-muted uppercase">{t.echo.summary}</p>
            <p className="mt-1 text-sm">{note.summary}</p>
          </Panel>
          <Panel>
            <p className="font-mono text-[11px] text-muted uppercase">{t.echo.notes}</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
              {note.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <p className="font-mono text-[11px] text-muted uppercase">{t.echo.actions}</p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
              {note.actions.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </Panel>
        </div>
      )}
    </Frame>
  );
}

type SpeechRec = {
  lang: string;
  interimResults: boolean;
  start: () => void;
  onresult: (ev: { results: { length: number; [i: number]: { 0: { transcript: string } } } }) => void;
  onerror: () => void;
  onend: () => void;
};

import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Frame, Panel, buttonClass } from "@/components/frame";
import { lookAtPhoto } from "@/lib/grok";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/fridge")({ component: Fridge });

function Fridge() {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [shot, setShot] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setOn(true);
    } catch {
      setError(t.fridge.denied);
    }
  };

  const snap = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    const scale = 480 / video.videoWidth;
    canvas.width = 480;
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL("image/jpeg", 0.6);
    setShot(image);
    setBusy(true);
    setError("");
    const result = await lookAtPhoto({ data: { image, lang: t.langName } });
    setBusy(false);
    if (!result.ok) setError(result.error);
    else setText(result.text);
  };

  return (
    <Frame kicker={t.fridge.kicker} title={t.fridge.title} blurb={t.fridge.blurb}>
      <Panel>
        <video ref={videoRef} playsInline muted className="aspect-video w-full rounded-md bg-elevated object-cover" />
        <div className="mt-3 flex gap-2">
          <button type="button" className={buttonClass} onClick={() => void start()}>
            {on ? t.fridge.on : t.fridge.open}
          </button>
          <button type="button" className={buttonClass} disabled={!on || busy} onClick={() => void snap()}>
            {busy ? t.fridge.looking : t.fridge.scan}
          </button>
        </div>
      </Panel>
      {error && <p className="mt-4 text-sm text-muted">{error}</p>}
      {shot && <img src={shot} alt="Captured frame" className="mt-4 w-full rounded-xl border border-border" />}
      {text && (
        <Panel>
          <p className="whitespace-pre-wrap text-sm text-pretty">{text}</p>
        </Panel>
      )}
    </Frame>
  );
}

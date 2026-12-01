import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { FieldCanvas } from "@/components/field-canvas";
import {
  LAYOUTS,
  POINTERS,
  PRESETS,
  SKINS,
  loadFavorites,
  saveFavorite,
  useLab,
} from "@/lib/lab-store";

export function LatticeApp() {
  const lab = useLab();
  const [draft, setDraft] = useState(lab.word);
  const [favs, setFavs] = useState<string[]>([]);
  const [panel, setPanel] = useState(true);
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({ particles: 0, links: 0, energy: 0, fps: 60 });
  const [log, setLog] = useState<string[]>([
    "boot     ·  lattice runtime",
    "field    ·  springs online",
  ]);

  useEffect(() => {
    setFavs(loadFavorites());
    const params = new URLSearchParams(window.location.search);
    const q = params.get("w");
    if (q) apply(q);
  }, []);

  useEffect(() => {
    if (!lab.autoplay) return;
    const list = [...PRESETS, ...favs];
    const id = window.setInterval(() => {
      const next = list[Math.floor(Math.random() * list.length)] ?? "LATTICE";
      apply(next);
    }, 5000);
    return () => window.clearInterval(id);
  }, [lab.autoplay, favs]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "h" || e.key === "H") useLab.getState().toggle("hud");
      if (e.key === " ") {
        e.preventDefault();
        useLab.getState().toggle("paused");
      }
      if (e.key === "e" || e.key === "E") useLab.getState().explode();
      if (e.key === "r" || e.key === "R") useLab.getState().scramble();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const apply = (next: string) => {
    const clean = next.replace(/[^\p{L}\p{N} ]/gu, "").slice(0, 18);
    const value = (clean.trim() || "LATTICE").toUpperCase();
    setDraft(value);
    useLab.getState().setWord(value);
    const url = new URL(window.location.href);
    url.searchParams.set("w", value);
    window.history.replaceState({}, "", url);
    setLog((prev) => [`glyph    ·  ${value}`, ...prev].slice(0, 6));
  };

  const capture = () => {
    const canvas = document.getElementById("field-canvas") as HTMLCanvasElement | null;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `lattice-${lab.word.toLowerCase()}.png`;
    a.click();
    setLog((prev) => ["export   ·  frame captured", ...prev].slice(0, 6));
  };

  const copyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("w", lab.word);
    await navigator.clipboard.writeText(url.toString());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const star = () => setFavs(saveFavorite(lab.word));

  const goFullscreen = () => {
    const root = document.documentElement;
    if (!document.fullscreenElement) void root.requestFullscreen();
    else void document.exitFullscreen();
  };

  const chip = (active: boolean) =>
    `h-9 rounded-full border px-3 font-mono text-[11px] tracking-wide transition-colors duration-150 ${
      active
        ? "border-accent bg-accent text-bg"
        : "border-border bg-bg/70 text-muted hover:text-fg"
    }`;

  const logLines = useMemo(() => log, [log]);

  return (
    <div className="dark-room relative h-dvh w-full overflow-hidden bg-bg text-fg">
      <FieldCanvas onStats={setStats} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-bg)_100%)]" />

      {lab.hud && (
        <>
          <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 sm:p-5">
            <div className="pointer-events-auto">
              <p className="font-mono text-[11px] tracking-[0.22em] text-muted uppercase">
                <Link to="/" className="pointer-events-auto hover:text-fg">
                  Desk
                </Link>
                {" · "}Field lab
              </p>
              <h1 className="font-display text-3xl leading-tight tracking-[-0.03em] sm:text-4xl">
                Lattice
              </h1>
              <p className="mt-1 max-w-[16rem] text-sm text-muted text-pretty">
                Looks like a solver. It is a spring field with a lot of switches.
              </p>
              <div className="mt-3 w-[11rem] rounded-lg border border-border bg-surface/85 px-3 py-2 font-mono text-[11px] text-muted">
                <Row k="nodes" v={String(stats.particles)} />
                <Row k="edges" v={String(stats.links)} />
                <Row k="energy" v={stats.energy.toFixed(1)} />
                <Row k="fps" v={String(stats.fps)} />
              </div>
            </div>
          </header>

          <aside className="pointer-events-none absolute bottom-36 left-4 hidden max-w-[240px] font-mono text-[10px] leading-5 text-faint sm:block">
            {logLines.map((line, i) => (
              <div key={`${i}-${line}`}>{line}</div>
            ))}
            <div className="mt-2 text-faint">keys · H hud · space freeze · E burst · R scramble</div>
          </aside>
        </>
      )}

      <button
        type="button"
        onClick={() => setPanel((v) => !v)}
        className="absolute top-4 right-4 z-20 hidden h-11 rounded-md border border-border bg-surface px-3 font-mono text-[11px] text-muted sm:block"
      >
        {panel ? "Hide console" : "Console"}
      </button>

      {panel && lab.hud && (
        <section className="absolute top-16 right-4 z-20 hidden w-[280px] overflow-y-auto rounded-xl border border-border bg-surface/95 p-3 sm:block max-h-[calc(100dvh-8rem)]">
          <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Layout</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {LAYOUTS.map((l) => (
              <button key={l.id} type="button" className={chip(lab.layout === l.id)} onClick={() => lab.setLayout(l.id)}>
                {l.label}
              </button>
            ))}
          </div>

          <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Pointer</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {POINTERS.map((p) => (
              <button key={p.id} type="button" className={chip(lab.pointer === p.id)} onClick={() => lab.setPointer(p.id)}>
                {p.label}
              </button>
            ))}
          </div>

          <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">Skin</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SKINS.map((p) => (
              <button key={p.id} type="button" className={chip(lab.skin === p.id)} onClick={() => lab.setSkin(p.id)}>
                {p.label}
              </button>
            ))}
          </div>

          <label className="mt-4 flex items-center justify-between font-mono text-[11px] text-muted">
            Density
            <span className="tabular-nums text-fg">{Math.round(280 + lab.density * 520)}</span>
          </label>
          <input
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={lab.density}
            onChange={(e) => lab.setDensity(Number(e.target.value))}
            className="mt-1 w-full accent-accent"
          />

          <label className="mt-3 flex items-center justify-between font-mono text-[11px] text-muted">
            Stiffness
            <span className="tabular-nums text-fg">{lab.stiffness.toFixed(2)}</span>
          </label>
          <input
            type="range"
            min={0.15}
            max={1}
            step={0.05}
            value={lab.stiffness}
            onChange={(e) => lab.setStiffness(Number(e.target.value))}
            className="mt-1 w-full accent-accent"
          />

          <div className="mt-4 grid grid-cols-2 gap-1.5">
            <Toggle label="Trails" on={lab.trails} onClick={() => lab.toggle("trails")} />
            <Toggle label="Links" on={lab.links} onClick={() => lab.toggle("links")} />
            <Toggle label="Grid" on={lab.grid} onClick={() => lab.toggle("grid")} />
            <Toggle label="Pulse" on={lab.pulse} onClick={() => lab.toggle("pulse")} />
            <Toggle label="Freeze" on={lab.paused} onClick={() => lab.toggle("paused")} />
            <Toggle label="Cycle" on={lab.autoplay} onClick={() => lab.toggle("autoplay")} />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            <button type="button" className={chip(false)} onClick={() => lab.explode()}>
              Burst
            </button>
            <button type="button" className={chip(false)} onClick={() => lab.scramble()}>
              Scramble
            </button>
            <button type="button" className={chip(false)} onClick={capture}>
              Capture
            </button>
            <button type="button" className={chip(false)} onClick={goFullscreen}>
              Fullscreen
            </button>
            <button type="button" className={chip(false)} onClick={star}>
              Save word
            </button>
            <button type="button" className={chip(false)} onClick={() => void copyLink()}>
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </section>
      )}

      <div className="absolute inset-x-0 bottom-0 z-20 p-3 sm:p-5">
        <form
          className="mx-auto flex max-w-xl flex-col gap-2 rounded-xl border border-border bg-surface/92 p-3 sm:flex-row sm:items-center"
          onSubmit={(e) => {
            e.preventDefault();
            apply(draft);
          }}
        >
          <label className="sr-only" htmlFor="glyph">
            Word to form
          </label>
          <input
            id="glyph"
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 18))}
            maxLength={18}
            placeholder="Type a word"
            autoComplete="off"
            className="h-11 min-w-0 flex-1 rounded-md border border-border bg-elevated px-3 text-base text-fg outline-none placeholder:text-faint focus:border-accent"
          />
          <button
            type="submit"
            className="h-11 shrink-0 rounded-md bg-accent px-5 text-sm font-medium text-bg transition-transform duration-150 ease-[var(--ease-out)] hover:opacity-90 active:scale-[0.98]"
          >
            Form field
          </button>
        </form>
        <div className="mx-auto mt-2 flex max-w-xl gap-2 overflow-x-auto pb-1">
          {PRESETS.concat(favs.filter((f) => !PRESETS.includes(f))).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => apply(p)}
              className="h-10 shrink-0 rounded-full border border-border bg-bg/70 px-3.5 font-mono text-[11px] tracking-wide text-muted hover:text-fg"
            >
              {p}
            </button>
          ))}
        </div>
        <div className="mx-auto mt-2 flex max-w-xl gap-2 overflow-x-auto sm:hidden">
          {LAYOUTS.map((l) => (
            <button key={l.id} type="button" className={chip(lab.layout === l.id)} onClick={() => lab.setLayout(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="mx-auto mt-2 flex max-w-xl gap-2 sm:hidden">
          <button type="button" className={chip(false)} onClick={() => lab.explode()}>
            Burst
          </button>
          <button type="button" className={chip(false)} onClick={() => lab.toggle("paused")}>
            {lab.paused ? "Run" : "Freeze"}
          </button>
          <button type="button" className={chip(false)} onClick={capture}>
            Capture
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-6">
      <span>{k}</span>
      <span className="tabular-nums text-fg">{v}</span>
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-9 rounded-md border font-mono text-[11px] ${
        on ? "border-accent bg-elevated text-fg" : "border-border text-muted"
      }`}
    >
      {label}
    </button>
  );
}

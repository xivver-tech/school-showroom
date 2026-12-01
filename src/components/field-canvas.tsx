import { useEffect, useRef } from "react";
import {
  explodeParticles,
  makeParticles,
  retarget,
  sampleLayout,
  scrambleParticles,
  stepField,
  type Particle,
} from "@/lib/field";
import { useLab, type SkinId } from "@/lib/lab-store";

const SKIN: Record<SkinId, { bg: string; fade: string; node: string; link: string; grid: string; well: string }> = {
  paper: {
    bg: "#07080b",
    fade: "rgba(7,8,11,0.18)",
    node: "#eceae4",
    link: "rgba(216,211,200,0.22)",
    grid: "rgba(236,234,228,0.045)",
    well: "rgba(216,211,200,0.35)",
  },
  signal: {
    bg: "#07090d",
    fade: "rgba(7,9,13,0.18)",
    node: "#c9d6de",
    link: "rgba(157,184,196,0.28)",
    grid: "rgba(157,184,196,0.05)",
    well: "rgba(157,184,196,0.4)",
  },
  ember: {
    bg: "#0b0908",
    fade: "rgba(11,9,8,0.18)",
    node: "#e6d3c2",
    link: "rgba(196,168,140,0.26)",
    grid: "rgba(230,211,194,0.045)",
    well: "rgba(196,168,140,0.4)",
  },
};

type Props = {
  onStats: (stats: { particles: number; links: number; energy: number; fps: number }) => void;
};

export function FieldCanvas({ onStats }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statsRef = useRef(onStats);
  statsRef.current = onStats;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: Particle[] = [];
    let raf = 0;
    let last = performance.now();
    let frames = 0;
    let fpsStamp = last;
    let fps = 60;
    const mouse = { x: 0, y: 0, active: false };
    let lastWord = "";
    let lastLayout = useLab.getState().layout;
    let lastDensity = useLab.getState().density;
    let lastExplode = 0;
    let lastScramble = 0;
    let linkCount = 0;

    const size = () => {
      const parent = canvas.parentElement;
      return {
        w: parent?.clientWidth ?? window.innerWidth,
        h: parent?.clientHeight ?? window.innerHeight,
      };
    };

    const rebuild = () => {
      const { w, h } = size();
      const s = useLab.getState();
      const targets = sampleLayout(s.layout, s.word, w, h, s.density);
      if (particles.length === 0) particles = makeParticles(targets, w, h);
      else retarget(particles, targets, w, h);
      lastWord = s.word;
      lastLayout = s.layout;
      lastDensity = s.density;
    };

    const resize = () => {
      const { w, h } = size();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuild();
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
    };

    const tick = (now: number) => {
      const { w, h } = size();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      frames++;
      if (now - fpsStamp > 500) {
        fps = Math.round((frames * 1000) / (now - fpsStamp));
        frames = 0;
        fpsStamp = now;
      }

      const s = useLab.getState();
      if (s.word !== lastWord || s.layout !== lastLayout || s.density !== lastDensity) rebuild();
      if (s.explodeAt !== lastExplode) {
        lastExplode = s.explodeAt;
        explodeParticles(particles, w / 2, h / 2);
      }
      if (s.scrambleAt !== lastScramble) {
        lastScramble = s.scrambleAt;
        scrambleParticles(particles, w, h);
      }

      if (!s.paused) {
        stepField(
          particles,
          dt,
          { x: mouse.x, y: mouse.y, active: mouse.active, mode: s.pointer },
          s.stiffness,
        );
      }

      const skin = SKIN[s.skin];
      if (s.trails) {
        ctx.fillStyle = skin.fade;
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.fillStyle = skin.bg;
        ctx.fillRect(0, 0, w, h);
      }

      if (s.grid) {
        ctx.strokeStyle = skin.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x < w; x += 48) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
        }
        for (let y = 0; y < h; y += 48) {
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
        }
        ctx.stroke();
      }

      if (s.links) {
        ctx.strokeStyle = skin.link;
        ctx.lineWidth = 0.7;
        linkCount = 0;
        const maxLinks = 1600;
        const thresh2 = 22 * 22;
        ctx.beginPath();
        for (let i = 0; i < particles.length && linkCount < maxLinks; i++) {
          const a = particles[i];
          for (let j = i + 1; j < particles.length && linkCount < maxLinks; j++) {
            const b = particles[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            if (dx * dx + dy * dy < thresh2) {
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              linkCount++;
            }
          }
        }
        ctx.stroke();
      } else {
        linkCount = 0;
      }

      const radius = s.pulse ? 1.2 + Math.sin(now / 220) * 0.55 : 1.35;
      ctx.fillStyle = skin.node;
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (mouse.active && s.pointer !== "off") {
        ctx.strokeStyle = skin.well;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 28, 0, Math.PI * 2);
        ctx.stroke();
      }

      let energy = 0;
      for (const p of particles) energy += Math.hypot(p.vx, p.vy);
      if (now % 200 < 20) {
        statsRef.current({
          particles: particles.length,
          links: linkCount,
          energy: energy / Math.max(particles.length, 1),
          fps,
        });
      }

      raf = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerup", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerup", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="field-canvas"
      className="absolute inset-0 h-full w-full touch-none"
      aria-hidden
    />
  );
}

import type { LayoutId } from "@/lib/lab-store";

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
};

export type Sample = { x: number; y: number };

export function sampleLayout(
  layout: LayoutId,
  text: string,
  width: number,
  height: number,
  density: number,
): Sample[] {
  const count = Math.round(280 + density * 520);
  if (layout === "glyph") return sampleGlyph(text, width, height, count);
  if (layout === "orbit") return sampleOrbit(width, height, count);
  if (layout === "helix") return sampleHelix(width, height, count);
  if (layout === "wave") return sampleWave(width, height, count);
  if (layout === "grid") return sampleGrid(width, height, count);
  return sampleBurst(width, height, count);
}

function sampleGlyph(text: string, width: number, height: number, max: number): Sample[] {
  const word = text.trim().slice(0, 18) || "LATTICE";
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(320, Math.floor(width));
  canvas.height = Math.max(180, Math.floor(height));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = Math.min(canvas.width / Math.max(word.length * 0.62, 3), canvas.height * 0.42);
  size = Math.max(48, Math.min(size, 220));
  ctx.font = `600 ${size}px "Fraunces", Georgia, serif`;
  ctx.fillText(word.toUpperCase(), canvas.width / 2, canvas.height / 2);

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pts: Sample[] = [];
  const step = word.length > 10 ? 5 : 4;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      if (data[(y * canvas.width + x) * 4] > 40) pts.push({ x, y });
    }
  }
  const trimmed = thin(pts, max);
  return scaleSamples(trimmed, canvas.width, canvas.height, width, height);
}

function sampleOrbit(w: number, h: number, n: number): Sample[] {
  const cx = w / 2;
  const cy = h / 2;
  const rings = 5;
  const out: Sample[] = [];
  for (let r = 0; r < rings; r++) {
    const radius = Math.min(w, h) * (0.12 + r * 0.07);
    const count = Math.floor(n / rings);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      out.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius * 0.72 });
    }
  }
  return out;
}

function sampleHelix(w: number, h: number, n: number): Sample[] {
  const out: Sample[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const a = t * Math.PI * 8;
    const y = h * 0.18 + t * h * 0.64;
    const amp = Math.min(w, h) * 0.22;
    out.push({ x: w / 2 + Math.cos(a) * amp, y: y + Math.sin(a * 0.5) * 8 });
    if (out.length >= n) break;
  }
  return out;
}

function sampleWave(w: number, h: number, n: number): Sample[] {
  const out: Sample[] = [];
  const rows = 6;
  const cols = Math.ceil(n / rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols && out.length < n; c++) {
      const x = w * 0.1 + (c / Math.max(cols - 1, 1)) * w * 0.8;
      const y = h * 0.32 + r * 18 + Math.sin(c * 0.35 + r) * 22;
      out.push({ x, y });
    }
  }
  return out;
}

function sampleGrid(w: number, h: number, n: number): Sample[] {
  const cols = Math.ceil(Math.sqrt(n * (w / h)));
  const rows = Math.ceil(n / cols);
  const out: Sample[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols && out.length < n; c++) {
      out.push({
        x: w * 0.18 + (c / Math.max(cols - 1, 1)) * w * 0.64,
        y: h * 0.22 + (r / Math.max(rows - 1, 1)) * h * 0.5,
      });
    }
  }
  return out;
}

function sampleBurst(w: number, h: number, n: number): Sample[] {
  const cx = w / 2;
  const cy = h / 2;
  const out: Sample[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 * 3;
    const radius = (0.08 + (i % 40) / 40) * Math.min(w, h) * 0.38;
    out.push({ x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius * 0.78 });
  }
  return out;
}

function thin(pts: Sample[], max: number): Sample[] {
  if (pts.length <= max) return pts;
  const stride = Math.ceil(pts.length / max);
  const trimmed: Sample[] = [];
  for (let i = 0; i < pts.length && trimmed.length < max; i += stride) trimmed.push(pts[i]);
  return trimmed;
}

function scaleSamples(pts: Sample[], srcW: number, srcH: number, dstW: number, dstH: number): Sample[] {
  const padX = dstW * 0.08;
  const padY = dstH * 0.16;
  const sx = (dstW - padX * 2) / srcW;
  const sy = (dstH - padY * 2) / srcH;
  return pts.map((p) => ({ x: p.x * sx + padX, y: p.y * sy + padY }));
}

export function makeParticles(targets: Sample[], width: number, height: number): Particle[] {
  return targets.map((t) => ({
    x: width * 0.5 + (Math.random() - 0.5) * width * 0.9,
    y: height * 0.5 + (Math.random() - 0.5) * height * 0.9,
    vx: 0,
    vy: 0,
    tx: t.x,
    ty: t.y,
  }));
}

export function retarget(particles: Particle[], targets: Sample[], width: number, height: number) {
  if (targets.length === 0) return;
  while (particles.length < targets.length) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
    });
  }
  if (particles.length > targets.length) particles.length = targets.length;
  for (let i = 0; i < particles.length; i++) {
    particles[i].tx = targets[i].x;
    particles[i].ty = targets[i].y;
  }
}

export function scrambleParticles(particles: Particle[], width: number, height: number) {
  for (const p of particles) {
    p.x = Math.random() * width;
    p.y = Math.random() * height;
    p.vx = (Math.random() - 0.5) * 80;
    p.vy = (Math.random() - 0.5) * 80;
  }
}

export function explodeParticles(particles: Particle[], cx: number, cy: number) {
  for (const p of particles) {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const d = Math.hypot(dx, dy) + 4;
    p.vx += (dx / d) * 420;
    p.vy += (dy / d) * 420;
  }
}

type Pointer = { x: number; y: number; active: boolean; mode: "repel" | "attract" | "swirl" | "off" };

export function stepField(particles: Particle[], dt: number, mouse: Pointer, stiffness: number) {
  const cap = Math.min(dt, 0.05);
  const attract = 8 + stiffness * 22;
  const damp = 0.84;
  for (const p of particles) {
    let ax = (p.tx - p.x) * attract;
    let ay = (p.ty - p.y) * attract;
    if (mouse.active && mouse.mode !== "off") {
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const d2 = dx * dx + dy * dy + 48;
      if (mouse.mode === "repel") {
        const force = 160000 / d2;
        ax += dx * force;
        ay += dy * force;
      } else if (mouse.mode === "attract") {
        const force = 110000 / d2;
        ax -= dx * force;
        ay -= dy * force;
      } else {
        const force = 90000 / d2;
        ax += -dy * force;
        ay += dx * force;
      }
    }
    p.vx = (p.vx + ax * cap) * damp;
    p.vy = (p.vy + ay * cap) * damp;
    p.x += p.vx * cap;
    p.y += p.vy * cap;
  }
}

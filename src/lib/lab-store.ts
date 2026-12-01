import { create } from "zustand";

export type LayoutId = "glyph" | "orbit" | "helix" | "wave" | "grid" | "burst";
export type PointerMode = "repel" | "attract" | "swirl" | "off";
export type SkinId = "paper" | "signal" | "ember";

export type LabState = {
  word: string;
  layout: LayoutId;
  pointer: PointerMode;
  skin: SkinId;
  density: number;
  stiffness: number;
  trails: boolean;
  links: boolean;
  grid: boolean;
  pulse: boolean;
  paused: boolean;
  hud: boolean;
  autoplay: boolean;
  explodeAt: number;
  scrambleAt: number;
  setWord: (word: string) => void;
  setLayout: (layout: LayoutId) => void;
  setPointer: (pointer: PointerMode) => void;
  setSkin: (skin: SkinId) => void;
  setDensity: (n: number) => void;
  setStiffness: (n: number) => void;
  toggle: (key: "trails" | "links" | "grid" | "pulse" | "paused" | "hud" | "autoplay") => void;
  explode: () => void;
  scramble: () => void;
};

const FAV_KEY = "lattice.favorites";

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string").slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function saveFavorite(word: string) {
  const next = [word, ...loadFavorites().filter((w) => w !== word)].slice(0, 12);
  localStorage.setItem(FAV_KEY, JSON.stringify(next));
  return next;
}

export const useLab = create<LabState>((set) => ({
  word: "LATTICE",
  layout: "glyph",
  pointer: "repel",
  skin: "paper",
  density: 0.7,
  stiffness: 0.55,
  trails: false,
  links: true,
  grid: true,
  pulse: false,
  paused: false,
  hud: true,
  autoplay: false,
  explodeAt: 0,
  scrambleAt: 0,
  setWord: (word) => set({ word }),
  setLayout: (layout) => set({ layout }),
  setPointer: (pointer) => set({ pointer }),
  setSkin: (skin) => set({ skin }),
  setDensity: (density) => set({ density }),
  setStiffness: (stiffness) => set({ stiffness }),
  toggle: (key) => set((s) => ({ [key]: !s[key] })),
  explode: () => set({ explodeAt: Date.now() }),
  scramble: () => set({ scrambleAt: Date.now() }),
}));

export const LAYOUTS: { id: LayoutId; label: string }[] = [
  { id: "glyph", label: "Word" },
  { id: "orbit", label: "Orbit" },
  { id: "helix", label: "Helix" },
  { id: "wave", label: "Wave" },
  { id: "grid", label: "Grid" },
  { id: "burst", label: "Burst" },
];

export const POINTERS: { id: PointerMode; label: string }[] = [
  { id: "repel", label: "Repel" },
  { id: "attract", label: "Pull" },
  { id: "swirl", label: "Swirl" },
  { id: "off", label: "Off" },
];

export const SKINS: { id: SkinId; label: string }[] = [
  { id: "paper", label: "Paper" },
  { id: "signal", label: "Signal" },
  { id: "ember", label: "Ember" },
];

export const PRESETS = ["LATTICE", "WOW", "2026", "SCIENCE", "HELLO", "QUANTUM", "NOVA"];

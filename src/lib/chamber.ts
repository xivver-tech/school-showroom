export type VoiceId = "for" | "against" | "clerk" | "chair";

export type HearingMessage = {
  id: string;
  voice: VoiceId;
  text: string;
  beat: "opening" | "rebuttal" | "ruling";
};

export type HearingResult = {
  motion: string;
  messages: HearingMessage[];
  ruling: {
    lean: "for" | "against" | "split";
    headline: string;
    summary: string;
  };
};

export const VOICES: Record<
  VoiceId,
  { name: string; role: string; initial: string }
> = {
  for: { name: "Avery Lang", role: "Counsel for", initial: "A" },
  against: { name: "Marlow Voss", role: "Counsel against", initial: "M" },
  clerk: { name: "The Clerk", role: "Record of facts", initial: "C" },
  chair: { name: "The Chair", role: "Ruling", initial: "R" },
};

export const PRESET_MOTIONS = [
  "Phones should be banned during school hours.",
  "Homework does more harm than good.",
  "School should start after 9 a.m.",
  "Grades are a fair way to measure learning.",
  "Students should be allowed to use AI on assignments.",
  "Social media is making teenagers lonelier.",
];

export function parseHearingJson(
  raw: string,
  motion: string,
): HearingResult | null {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let data: unknown;
  try {
    data = JSON.parse(trimmed.slice(start, end + 1));
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  const messages: HearingMessage[] = [];
  const push = (arr: unknown, beat: HearingMessage["beat"]) => {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      if (!item || typeof item !== "object") continue;
      const rec = item as Record<string, unknown>;
      const voice = rec.voice;
      const text = rec.text;
      if (
        (voice === "for" ||
          voice === "against" ||
          voice === "clerk" ||
          voice === "chair") &&
        typeof text === "string" &&
        text.trim()
      ) {
        messages.push({
          id: crypto.randomUUID(),
          voice,
          text: text.trim(),
          beat,
        });
      }
    }
  };
  push(obj.opening, "opening");
  push(obj.rebuttal, "rebuttal");
  const rulingRaw = obj.ruling;
  if (!rulingRaw || typeof rulingRaw !== "object") return null;
  const ruling = rulingRaw as Record<string, unknown>;
  const lean = ruling.lean;
  const headline = ruling.headline;
  const summary = ruling.summary;
  if (
    (lean !== "for" && lean !== "against" && lean !== "split") ||
    typeof headline !== "string" ||
    typeof summary !== "string"
  ) {
    return null;
  }
  if (typeof summary === "string") {
    messages.push({
      id: crypto.randomUUID(),
      voice: "chair",
      text: `${headline.trim()}\n\n${summary.trim()}`,
      beat: "ruling",
    });
  }
  if (messages.length < 3) return null;
  return {
    motion,
    messages,
    ruling: {
      lean,
      headline: headline.trim(),
      summary: summary.trim(),
    },
  };
}

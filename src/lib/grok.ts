import { createServerFn } from "@tanstack/react-start";

async function complete(prompt: string, maxTokens: number, image?: string) {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) return { ok: false as const, error: "AI is not available in this environment" };
  const user = image
    ? {
        role: "user" as const,
        content: [
          { type: "text" as const, text: prompt },
          { type: "image_url" as const, image_url: { url: image } },
        ],
      }
    : { role: "user" as const, content: prompt };
  const res = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "grok-4.5",
      max_tokens: maxTokens,
      messages: [user],
    }),
  });
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      return {
        ok: false as const,
        error: "Live model is out of credits. The printed version on this device is below.",
      };
    }
    return { ok: false as const, error: `The model did not answer (${res.status}).` };
  }
  const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return { ok: true as const, text: body.choices?.[0]?.message?.content ?? "" };
}

export const askGrok = createServerFn({ method: "POST" })
  .validator((input: { prompt: string; maxTokens?: number }) => {
    if (!input || typeof input.prompt !== "string" || input.prompt.trim().length < 2) {
      throw new Error("Prompt is too short");
    }
    return {
      prompt: input.prompt.slice(0, 4000),
      maxTokens: Math.min(Math.max(input.maxTokens ?? 700, 80), 900),
    };
  })
  .handler(async ({ data }) => complete(data.prompt, data.maxTokens));

export const lookAtPhoto = createServerFn({ method: "POST" })
  .validator((input: { image: string; lang?: string }) => {
    if (!input?.image?.startsWith("data:image/")) throw new Error("Need a photo");
    if (input.image.length > 900_000) throw new Error("Photo is too large. Move closer and try again.");
    return { image: input.image, lang: (input.lang ?? "English").slice(0, 20) };
  })
  .handler(async ({ data }) =>
    complete(
      `Reply in ${data.lang}. You are looking at a kitchen or desk photo for a school demo. Reply with a short meal idea and a bullet list of foods you can actually see. If the photo is unclear, say so. No preamble. Under 120 words.`,
      400,
      data.image,
    ),
  );

import { GoogleGenAI } from "@google/genai";
import { SCREENING_SYSTEM_INSTRUCTION } from "./prompt";
import {
  SCREENING_RESPONSE_JSON_SCHEMA,
  ScreeningResultSchema,
  type ScreeningInput,
  type ScreeningResult,
  type Reference,
} from "./schema";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.1-pro-preview";

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Copy .env.example to .env.local and add your key."
    );
  }
  return new GoogleGenAI({ apiKey });
}

/** Build the user-facing query string from the input name + secondary factors. */
function buildQuery(input: ScreeningInput): string {
  const lines: string[] = [`Screen the following name: ${input.name}`];
  const factors: Array<[string, string | undefined]> = [
    ["Father Name", input.fatherName],
    ["Nationality", input.nationality],
    ["Country of Residence", input.countryOfResidence],
    ["Date of Birth", input.dateOfBirth],
    ["ID Number", input.idNumber],
  ];
  const provided = factors.filter(([, v]) => v && v.trim().length > 0);
  if (provided.length > 0) {
    lines.push("", "Secondary factors:");
    for (const [label, value] of provided) lines.push(`- ${label}: ${value}`);
  } else {
    lines.push("", "No secondary factors were provided.");
  }
  return lines.join("\n");
}

/** Strip markdown code fences and parse the first JSON object found in text. */
function extractJson(text: string): unknown {
  let t = text.trim();
  // Remove ```json ... ``` or ``` ... ``` fences if present.
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  // Fall back to slicing from the first { to the last }.
  if (!t.startsWith("{")) {
    const start = t.indexOf("{");
    const end = t.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) t = t.slice(start, end + 1);
  }
  return JSON.parse(t);
}

/** Detect if an error is a quota/rate limit error and provide a user-friendly message. */
function isQuotaError(err: unknown): boolean {
  if (err instanceof Error) {
    return err.message.includes("429") ||
           err.message.includes("RESOURCE_EXHAUSTED") ||
           err.message.includes("quota");
  }
  return false;
}

/** Pull grounded source URLs from the response's grounding metadata. */
function extractGroundingSources(response: unknown): Reference[] {
  const out: Reference[] = [];
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const candidates = (response as any)?.candidates ?? [];
    for (const c of candidates) {
      const chunks = c?.groundingMetadata?.groundingChunks ?? [];
      for (const chunk of chunks) {
        const web = chunk?.web;
        if (web?.uri) {
          out.push({ title: web.title || web.uri, url: web.uri });
        }
      }
    }
  } catch {
    // Grounding metadata is best-effort; ignore shape mismatches.
  }
  return out;
}

/** Merge model-reported references with grounded sources, de-duplicating by URL. */
function mergeReferences(modelRefs: Reference[], grounded: Reference[]): Reference[] {
  const seen = new Set<string>();
  const merged: Reference[] = [];
  for (const ref of [...modelRefs, ...grounded]) {
    const key = (ref.url || "").trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(ref);
  }
  return merged;
}

/**
 * Run a name screening against Gemini with Google Search grounding.
 *
 * Primary path: structured output (responseJsonSchema) + grounding in one call.
 * Fallback path: if a model build rejects schema+tools together, keep grounding
 * on and parse strict JSON from the text response (the prompt also asks for it).
 */
export async function screenName(input: ScreeningInput): Promise<ScreeningResult> {
  const ai = getClient();
  const contents = buildQuery(input);

  const baseConfig = {
    systemInstruction: SCREENING_SYSTEM_INSTRUCTION,
    tools: [{ googleSearch: {} }],
    temperature: 0.2,
  };

  let response;
  try {
    // Primary: structured output + grounding.
    response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        ...baseConfig,
        responseMimeType: "application/json",
        responseJsonSchema: SCREENING_RESPONSE_JSON_SCHEMA,
      },
    });
  } catch (err) {
    // Check if it's a quota/rate limit error.
    if (isQuotaError(err)) {
      throw new Error("Quota limit reached.");
    }
    // Fallback: grounding only, JSON requested via the prompt contract.
    console.warn(
      "[gemini] structured+grounding call failed, retrying grounding-only:",
      err instanceof Error ? err.message : err
    );
    response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: baseConfig,
    });
  }

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  const parsedJson = extractJson(text);
  const result = ScreeningResultSchema.parse(parsedJson);

  // Enrich references with real grounded source URLs the model may have omitted.
  const grounded = extractGroundingSources(response);
  result.references = mergeReferences(result.references, grounded);

  return result;
}

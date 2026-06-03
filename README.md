# Revolut · Name Screening PoC

A proof-of-concept AML **Name Screening** engine for Revolut. It screens individuals and entities — in **Greek and English** — for:

- **PEP** status (Politically Exposed Person, Levels 1–4 per FATF)
- **RCA** (Relatives & Close Associates of a PEP)
- **Sanctions**
- **Adverse Media**

The screening logic is driven entirely by a detailed prompt (the client's AML policy), wrapped around **Google Gemini 3 Pro** with **Google Search grounding** so references come from the live web. Results are returned as a structured compliance report and rendered in a Revolut-themed UI.

## Stack

- **Next.js (App Router) + TypeScript** — single project; the Gemini API key stays server-side and is never exposed to the browser.
- **`@google/genai`** — the unified Google Gen AI SDK.
- **Zod** — validates the structured screening result.

## Setup

1. **Add your key.** Copy the example env file and paste your Gemini API key:

   ```bash
   cp .env.example .env.local
   ```

   Then edit `.env.local`:

   ```
   GEMINI_API_KEY=your-real-key
   GEMINI_MODEL=gemini-3.1-pro-preview
   ```

   > Note: `gemini-3-pro-preview` was discontinued on 2026-03-26. Use `gemini-3.1-pro-preview` (the current Gemini 3 Pro). The model id is env-driven so it can be swapped without code changes.

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Run the dev server:**

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>.

## How it works

```
Browser (form)  ──POST /api/screen──>  Next.js route (Node runtime)
                                            │
                                            ├─ buildQuery(name + secondary factors)
                                            └─ Gemini 3 Pro
                                                 ├─ systemInstruction = screening policy (lib/prompt.ts)
                                                 ├─ tools: googleSearch  (live grounding)
                                                 └─ responseJsonSchema   (structured output)
                                            │
                                       validated JSON  ──>  Revolut-themed report card
```

- **Input form** collects: Name (Greek/English, required), Father Name, Nationality, Country of Residence, Date of Birth, and optional ID Number.
- The **API route** combines these into a query and calls Gemini.
- **Structured output** (`lib/schema.ts`) forces the exact fields: Name, Aliases, Father Name, Country, Nationality, DOB, RCA Relationship, Compliance Analyst Reasoning, References — plus classification flags (PEP/level, RCA, Sanctioned, Adverse Media, overall risk).
- The client merges model-reported references with real **grounded source URLs**, de-duplicated.

### Primary vs fallback path

`lib/gemini.ts` first attempts structured output **and** grounding together (supported by Gemini 3). If a particular SDK/model build rejects that combination, it transparently retries with grounding only and parses the strict JSON the prompt also requests.

## Key files

| File | Purpose |
| --- | --- |
| `lib/prompt.ts` | The AML screening policy as the system instruction |
| `lib/schema.ts` | Zod + JSON schema for the structured result and form input |
| `lib/gemini.ts` | Gemini client, query building, grounding + structured output, fallback |
| `app/api/screen/route.ts` | `POST /api/screen` handler |
| `app/page.tsx` | Page state + fetch |
| `components/ScreeningForm.tsx` | Input form |
| `components/ResultCard.tsx` | Structured compliance report card |
| `app/globals.css` | Revolut theme tokens |

## Try it

- **English PEP:** `Yannis Papadopoulos`, Nationality `Greek`, Country `Greece`.
- **Greek input:** `Γιάννης Παπαδόπουλος`.
- **Clean name:** a common private individual → expect `Clear` with no flags.

## Disclaimer

This is a **demo aid, not a regulated screening system**. Results depend on the model and live search and must not be used for real compliance decisions without a verified, authoritative data source.

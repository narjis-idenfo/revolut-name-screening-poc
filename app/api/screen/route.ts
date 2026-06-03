import { NextResponse } from "next/server";
import { screenName } from "@/lib/gemini";
import { ScreeningInputSchema } from "@/lib/schema";

// The Gemini SDK needs the Node.js runtime (not edge). This also keeps the
// API key server-side — it is never sent to the browser.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ScreeningInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 }
    );
  }

  try {
    const result = await screenName(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Screening failed.";
    console.error("[/api/screen] error:", err);

    let status = 502;
    if (message.includes("GEMINI_API_KEY")) {
      status = 500;
    } else if (message.includes("quota") || message.includes("Quota")) {
      status = 429;
    }

    return NextResponse.json({ error: message }, { status });
  }
}

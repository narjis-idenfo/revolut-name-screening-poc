"use client";

import { useState } from "react";
import ScreeningForm from "@/components/ScreeningForm";
import ResultCard from "@/components/ResultCard";
import type { ScreeningInput, ScreeningResult } from "@/lib/schema";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScreeningResult | null>(null);

  async function handleScreen(input: ScreeningInput) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Screening failed.");
      }
      setResult(data as ScreeningResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Screening failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <div className="hero">
        <h1>Name Screening</h1>
        <p>
          AML screening for PEP, Relatives &amp; Close Associates, Sanctions and
          Adverse Media.
        </p>
      </div>

      <ScreeningForm loading={loading} onSubmit={handleScreen} />

      {loading && (
        <div className="loading">
          <span className="spinner" />
          Screening against live sources… this can take a few seconds.
        </div>
      )}

      {error && <div className="error-banner">{error}</div>}

      {result && <ResultCard result={result} />}

      <p className="footer-note">
        Powered by <strong style={{ color: "rgb(103, 43, 150)" }}>Idenfo</strong>.
      </p>
    </main>
  );
}

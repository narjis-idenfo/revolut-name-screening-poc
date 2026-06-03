"use client";

import type { ScreeningResult } from "@/lib/schema";

function FieldRow({
  label,
  value,
  full = false,
}: {
  label: string;
  value: string;
  full?: boolean;
}) {
  const isMuted = !value || value.trim() === "" || value === "Not Available";
  return (
    <div className={`field-row${full ? " full" : ""}`}>
      <div className="k">{label}</div>
      <div className={`v${isMuted ? " muted" : ""}`}>
        {isMuted ? "Not Available" : value}
      </div>
    </div>
  );
}

export default function ResultCard({ result }: { result: ScreeningResult }) {
  const aliases =
    result.aliases.length > 0 ? result.aliases.join(", ") : "Not Available";

  return (
    <section className="card result">
      <div className="result-header">
        <h2 className="name">{result.name}</h2>
        <span className={`risk-badge risk-${result.overallRiskLevel}`}>
          <span className="dot" />
          {result.overallRiskLevel === "Clear"
            ? "Clear"
            : `${result.overallRiskLevel} Risk`}
        </span>
      </div>

      <div className="chips">
        <span className={`chip${result.isPEP ? " on pep" : ""}`}>
          {result.isPEP ? `PEP · ${result.pepLevel}` : "Not a PEP"}
        </span>
        <span className={`chip${result.isRCA ? " on rca" : ""}`}>
          {result.isRCA ? "RCA" : "Not an RCA"}
        </span>
        <span className={`chip${result.isSanctioned ? " on sanction" : ""}`}>
          {result.isSanctioned ? "Sanctioned" : "No sanctions"}
        </span>
        <span className={`chip${result.hasAdverseMedia ? " on adverse" : ""}`}>
          {result.hasAdverseMedia ? "Adverse Media" : "No adverse media"}
        </span>
      </div>

      <div className="fields">
        <FieldRow label="Aliases" value={aliases} full />
        <FieldRow label="Father Name" value={result.fatherName} />
        <FieldRow
          label="Country of Residence / Domicile"
          value={result.countryOfResidence}
        />
        <FieldRow label="Nationality" value={result.nationality} />
        <FieldRow
          label="Date of Birth / Incorporation"
          value={result.dateOfBirthOrIncorporation}
        />
        <FieldRow
          label="RCA Relationship with PEP"
          value={result.rcaRelationshipWithPep}
          full
        />
      </div>

      <div className="section-title">Compliance Analyst Reasoning</div>
      <div className="reasoning">
        {result.complianceAnalystReasoning || "Not Available"}
      </div>

      <div className="section-title">
        References ({result.references.length})
      </div>
      {result.references.length === 0 ? (
        <div className="reasoning muted">Not Available</div>
      ) : (
        <ul className="refs">
          {result.references.map((ref, i) => (
            <li key={`${ref.url}-${i}`}>
              <div className="ref-title">
                <a href={ref.url} target="_blank" rel="noopener noreferrer">
                  {ref.title || ref.url}
                </a>
              </div>
              <div className="ref-url">{ref.url}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

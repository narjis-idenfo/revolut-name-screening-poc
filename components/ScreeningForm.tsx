"use client";

import { useState } from "react";
import type { ScreeningInput } from "@/lib/schema";

type Props = {
  loading: boolean;
  onSubmit: (input: ScreeningInput) => void;
};

const EMPTY: ScreeningInput = {
  name: "",
  fatherName: "",
  nationality: "",
  countryOfResidence: "",
  dateOfBirth: "",
  idNumber: "",
};

export default function ScreeningForm({ loading, onSubmit }: Props) {
  const [form, setForm] = useState<ScreeningInput>(EMPTY);

  const update = (key: keyof ScreeningInput) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || loading) return;
    onSubmit(form);
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field full">
          <label htmlFor="name">
            Name <span className="hint">(English or Greek — required)</span>
          </label>
          <input
            id="name"
            value={form.name}
            onChange={update("name")}
            placeholder="e.g. Yannis Papadopoulos / Γιάννης Παπαδόπουλος"
            autoComplete="off"
            lang="el"
          />
        </div>

        <div className="field">
          <label htmlFor="fatherName">Father Name</label>
          <input
            id="fatherName"
            value={form.fatherName}
            onChange={update("fatherName")}
            placeholder="Optional"
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label htmlFor="nationality">Nationality</label>
          <input
            id="nationality"
            value={form.nationality}
            onChange={update("nationality")}
            placeholder="e.g. Greek"
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label htmlFor="countryOfResidence">Country of Residence</label>
          <input
            id="countryOfResidence"
            value={form.countryOfResidence}
            onChange={update("countryOfResidence")}
            placeholder="e.g. Greece"
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label htmlFor="dateOfBirth">Date of Birth</label>
          <input
            id="dateOfBirth"
            value={form.dateOfBirth}
            onChange={update("dateOfBirth")}
            placeholder="e.g. 1965-04-12"
            autoComplete="off"
          />
        </div>

        <div className="field full">
          <label htmlFor="idNumber">
            ID Number <span className="hint">(optional)</span>
          </label>
          <input
            id="idNumber"
            value={form.idNumber}
            onChange={update("idNumber")}
            placeholder="National ID / Tax ID, if available"
            autoComplete="off"
          />
        </div>
      </div>

      <div className="actions">
        <button
          type="submit"
          className="btn-primary"
          disabled={loading || !form.name.trim()}
        >
          {loading ? "Screening…" : "Screen name"}
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => setForm(EMPTY)}
          disabled={loading}
        >
          Clear
        </button>
      </div>
    </form>
  );
}

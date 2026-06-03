import { z } from "zod";

/**
 * Structured output schema for a screening result.
 *
 * Mirrors the output format required by the screening prompt (lib/prompt.ts),
 * plus boolean/enum classification helpers used to render risk badges in the UI.
 */
export const ReferenceSchema = z.object({
  title: z.string(),
  url: z.string(),
});

export const ScreeningResultSchema = z.object({
  name: z.string(),
  aliases: z.array(z.string()),
  fatherName: z.string(),
  countryOfResidence: z.string(),
  nationality: z.string(),
  dateOfBirthOrIncorporation: z.string(),
  rcaRelationshipWithPep: z.string(),
  complianceAnalystReasoning: z.string(),
  references: z.array(ReferenceSchema),
  isPEP: z.boolean(),
  pepLevel: z.enum(["Level 1", "Level 2", "Level 3", "Level 4", "None"]),
  isRCA: z.boolean(),
  isSanctioned: z.boolean(),
  hasAdverseMedia: z.boolean(),
  overallRiskLevel: z.enum(["High", "Medium", "Low", "Clear"]),
});

export type ScreeningResult = z.infer<typeof ScreeningResultSchema>;
export type Reference = z.infer<typeof ReferenceSchema>;

/**
 * Input the UI form submits. Only `name` is required.
 */
export const ScreeningInputSchema = z.object({
  name: z.string().min(1, "Name is required"),
  fatherName: z.string().optional(),
  nationality: z.string().optional(),
  countryOfResidence: z.string().optional(),
  dateOfBirth: z.string().optional(),
  idNumber: z.string().optional(),
});

export type ScreeningInput = z.infer<typeof ScreeningInputSchema>;

/**
 * Hand-written JSON Schema for Gemini's responseJsonSchema.
 *
 * We keep this explicit (rather than generating from Zod) so the shape sent to
 * Gemini stays minimal and free of $ref/$schema metadata that some model
 * builds reject. Keep it in sync with ScreeningResultSchema above.
 */
export const SCREENING_RESPONSE_JSON_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    aliases: { type: "array", items: { type: "string" } },
    fatherName: { type: "string" },
    countryOfResidence: { type: "string" },
    nationality: { type: "string" },
    dateOfBirthOrIncorporation: { type: "string" },
    rcaRelationshipWithPep: { type: "string" },
    complianceAnalystReasoning: { type: "string" },
    references: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          url: { type: "string" },
        },
        required: ["title", "url"],
      },
    },
    isPEP: { type: "boolean" },
    pepLevel: {
      type: "string",
      enum: ["Level 1", "Level 2", "Level 3", "Level 4", "None"],
    },
    isRCA: { type: "boolean" },
    isSanctioned: { type: "boolean" },
    hasAdverseMedia: { type: "boolean" },
    overallRiskLevel: {
      type: "string",
      enum: ["High", "Medium", "Low", "Clear"],
    },
  },
  required: [
    "name",
    "aliases",
    "fatherName",
    "countryOfResidence",
    "nationality",
    "dateOfBirthOrIncorporation",
    "rcaRelationshipWithPep",
    "complianceAnalystReasoning",
    "references",
    "isPEP",
    "pepLevel",
    "isRCA",
    "isSanctioned",
    "hasAdverseMedia",
    "overallRiskLevel",
  ],
} as const;

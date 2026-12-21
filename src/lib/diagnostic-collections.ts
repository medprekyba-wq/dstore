// Reuse existing GeneralDiagnosticsSetting rows with stable IDs.
// ID 1 is the original General Diagnostics configuration.
export const diagnosticCollections = {
  "general-diagnostics": {
    id: 1,
    title: "General Diagnostics",
    description:
      "Explore general diagnostic devices and medical equipment for routine examinations and patient assessment.",
    seoTitle: "General Diagnostics – Medical Diagnostic Devices",
  },
  "specialized-diagnostics": {
    id: 2,
    title: "Specialized Diagnostics",
    description:
      "Explore specialized medical diagnostic devices and equipment for professional clinical examinations and assessments.",
    seoTitle: "Specialized Diagnostics – Medical Diagnostic Equipment",
  },
  "diagnostic-testing": {
    id: 3,
    title: "Diagnostic Testing",
    description:
      "Browse diagnostic tests, blood analyzers and testing supplies for home or professional use, including veterinary testing products.",
    seoTitle: "Diagnostic Testing – Tests & Analyzers",
  },
} as const;

export type DiagnosticCollectionSlug = keyof typeof diagnosticCollections;

export const diagnosticCollectionSlugs = Object.keys(
  diagnosticCollections
) as DiagnosticCollectionSlug[];

export function isDiagnosticCollectionSlug(value: unknown): value is DiagnosticCollectionSlug {
  return typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(diagnosticCollections, value);
}

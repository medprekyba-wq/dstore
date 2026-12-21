-- Apply once to each existing PostgreSQL database before deploying this change.
-- This creates a separate table; no existing product or category data is modified.
CREATE TABLE IF NOT EXISTS "GeneralDiagnosticsSetting" (
  "id" INTEGER NOT NULL DEFAULT 1,
  "categoryIds" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[],
  CONSTRAINT "GeneralDiagnosticsSetting_pkey" PRIMARY KEY ("id")
);

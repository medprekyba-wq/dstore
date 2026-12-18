-- Apply once to each existing PostgreSQL database before deploying this change.
-- Existing products receive weight 0; no product data is removed.
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "weight" INTEGER NOT NULL DEFAULT 0;

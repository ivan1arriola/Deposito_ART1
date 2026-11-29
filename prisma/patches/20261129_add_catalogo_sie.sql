-- Parche idempotente: tabla singleton para el catálogo vigente del SIE (PDF / Excel / Word, máx. 4 MB).
CREATE TABLE IF NOT EXISTS "catalogo_sie" (
  "catalogo_id" SMALLINT PRIMARY KEY DEFAULT 1,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "nombre_archivo" TEXT NOT NULL,
  "extension" VARCHAR(8) NOT NULL,
  "mime_type" TEXT NOT NULL,
  "tamano_bytes" INTEGER NOT NULL,
  "sha256" VARCHAR(64) NOT NULL,
  "contenido" BYTEA NOT NULL,
  "subido_por_id" TEXT REFERENCES "usuario"("usuario_id") ON DELETE SET NULL,
  "subido_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT now(),
  CONSTRAINT "catalogo_sie_singleton_chk" CHECK ("catalogo_id" = 1),
  CONSTRAINT "catalogo_sie_revision_chk" CHECK ("revision" >= 1),
  CONSTRAINT "catalogo_sie_nombre_chk" CHECK (btrim("nombre_archivo") <> ''),
  CONSTRAINT "catalogo_sie_extension_chk" CHECK ("extension" IN ('pdf', 'xls', 'xlsx', 'docx')),
  CONSTRAINT "catalogo_sie_tamano_chk" CHECK ("tamano_bytes" > 0 AND "tamano_bytes" <= 4194304)
);

CREATE INDEX IF NOT EXISTS "catalogo_sie_subido_por_idx"
  ON "catalogo_sie"("subido_por_id");

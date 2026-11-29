import type { CatalogoSieMetadata } from "@/types/catalogo-sie";

export type CatalogoSieBinaryResult =
  | { status: "not_found" }
  | { status: "conflict"; currentRevision: number }
  | { status: "ok"; metadata: CatalogoSieMetadata; bytes: Buffer };

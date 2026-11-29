import type { CatalogoSieMetadata } from "@/types/catalogo-sie";

export type PublishCatalogoSieResult =
  { ok: true; metadata: CatalogoSieMetadata } | { ok: false; status: 400 | 409; error: string };

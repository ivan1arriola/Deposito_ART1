import type { CatalogoSieMetadata } from "@/types/catalogo-sie";

export type PublishCatalogoSieResult =
  | { ok: true; metadata: CatalogoSieMetadata }
  | { ok: false; status: 400 | 409 | 500 | 503 | 504; error: string };

import type { CatalogoSieVistaPayload } from "@/types/catalogo-sie";

export type SieWorkerResponse =
  | { ok: true; preview: CatalogoSieVistaPayload | null }
  | { ok: false; error: string };

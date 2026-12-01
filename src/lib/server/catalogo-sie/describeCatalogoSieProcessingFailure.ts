import { CatalogoSieProcessingError } from "./CatalogoSieProcessingError";
import type { CatalogoSieProcessingFailure } from "./CatalogoSieProcessingError";

const failures = {
  invalid: { status: 400, error: "Archivo inválido o dañado." },
  capacity: { status: 503, error: "El procesamiento documental está ocupado. Intenta nuevamente." },
  timeout: { status: 504, error: "Se excedió el tiempo de procesamiento documental." },
  internal: { status: 500, error: "No se pudo completar el procesamiento documental." },
} as const satisfies Record<CatalogoSieProcessingFailure, { status: number; error: string }>;

export function describeCatalogoSieProcessingFailure(error: unknown) {
  return failures[error instanceof CatalogoSieProcessingError ? error.kind : "internal"];
}

export type CatalogoSieProcessingFailure = "invalid" | "capacity" | "timeout" | "internal";

export class CatalogoSieProcessingError extends Error {
  constructor(public readonly kind: CatalogoSieProcessingFailure) {
    super("Error de procesamiento documental: " + kind);
    this.name = "CatalogoSieProcessingError";
  }
}

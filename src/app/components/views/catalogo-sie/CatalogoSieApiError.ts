export class CatalogoSieApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "CatalogoSieApiError";
  }
}

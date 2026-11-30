import type { CatalogoSieVistaPayload } from "@/types/catalogo-sie";
import { CatalogoSieApiError } from "./CatalogoSieApiError";
import { catalogoSieResponse } from "./catalogoSieResponse";

export async function fetchCatalogoSieVista(
  revision: number,
  signal?: AbortSignal
): Promise<CatalogoSieVistaPayload> {
  const response = await fetch(`/api/catalogo-sie/vista?revision=${revision}`, {
    cache: "no-store",
    signal,
  });
  const payload = await catalogoSieResponse.readJson(response);

  if (!response.ok) throw catalogoSieResponse.responseError(payload, response.status);
  if (
    !catalogoSieResponse.isCatalogoSieVistaPayload(payload) ||
    payload.metadata.revision !== revision
  ) {
    throw new CatalogoSieApiError("La vista del catálogo tiene un formato inválido.", 200);
  }

  return payload;
}

import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import { CatalogoSieApiError } from "./CatalogoSieApiError";
import { catalogoSieResponse } from "./catalogoSieResponse";

export async function fetchCatalogoSieMetadata(
  signal?: AbortSignal
): Promise<CatalogoSieMetadata | null> {
  const response = await fetch("/api/catalogo-sie", {
    cache: "no-store",
    signal,
  });
  const payload = await catalogoSieResponse.readJson(response);

  if (!response.ok) throw catalogoSieResponse.responseError(payload, response.status);
  if (!catalogoSieResponse.isRecord(payload) || !("catalogo" in payload)) {
    throw new CatalogoSieApiError("La respuesta del catálogo tiene un formato inválido.", 200);
  }

  if (payload.catalogo === null) return null;
  if (!catalogoSieResponse.isCatalogoSieMetadata(payload.catalogo)) {
    throw new CatalogoSieApiError("Los datos del catálogo tienen un formato inválido.", 200);
  }

  return payload.catalogo;
}

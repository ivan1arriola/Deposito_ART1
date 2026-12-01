import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import { CatalogoSieApiError } from "./CatalogoSieApiError";
import { catalogoSieResponse } from "./catalogoSieResponse";

export async function publishCatalogoSie(
  file: File,
  expectedRevision: number
): Promise<CatalogoSieMetadata> {
  const formData = new FormData();
  formData.set("file", file);
  formData.set("expectedRevision", String(expectedRevision));

  const response = await fetch("/api/catalogo-sie", {
    method: "POST",
    body: formData,
  });
  const payload = await catalogoSieResponse.readJson(response);

  if (!response.ok) throw catalogoSieResponse.responseError(payload, response.status);
  if (
    !catalogoSieResponse.isRecord(payload) ||
    !catalogoSieResponse.isCatalogoSieMetadata(payload.catalogo)
  ) {
    throw new CatalogoSieApiError("La publicación devolvió datos inválidos.", 200);
  }

  return payload.catalogo;
}

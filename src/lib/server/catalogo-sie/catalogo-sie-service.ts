import "server-only";
import { CatalogoSieProcessingError } from "./CatalogoSieProcessingError";
import { createPublishCatalogoSie } from "./createPublishCatalogoSie";
import { probeCatalogoSieParsable } from "./catalogo-sie-parser";
import { prismaCatalogoSieRepository } from "./prismaCatalogoSieRepository";

export const getCatalogoSieMetadata = prismaCatalogoSieRepository.getMetadata;
export const getCatalogoSieBinary = prismaCatalogoSieRepository.getBinary;
export const publishCatalogoSie = createPublishCatalogoSie(
  prismaCatalogoSieRepository,
  async (extension, bytes) => {
    try {
      await probeCatalogoSieParsable(extension, bytes);
    } catch {
      // Los parsers actuales no distinguen errores de formato y de infraestructura.
      throw new CatalogoSieProcessingError("invalid");
    }
  }
);

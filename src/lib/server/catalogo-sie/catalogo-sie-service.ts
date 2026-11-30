import "server-only";
import { resolve } from "node:path";
import { createSieWorkerProcessor } from "../../../../scripts/createSieWorkerProcessor";
import { CatalogoSieProcessingError } from "./CatalogoSieProcessingError";
import { createPublishCatalogoSie } from "./createPublishCatalogoSie";
import { probeCatalogoSieParsable, renderCatalogoSieVista } from "./catalogo-sie-parser";
import { prismaCatalogoSieRepository } from "./prismaCatalogoSieRepository";

const isolatedProcessor = createSieWorkerProcessor(
  resolve(process.cwd(), "build/sie-document-worker.cjs")
);

export async function renderPublishedCatalogoSie(
  input: Parameters<typeof renderCatalogoSieVista>[0]
) {
  if (process.env.CATALOGO_SIE_ISOLATED_PROCESSING === "1") {
    return isolatedProcessor.preview(input);
  }
  return renderCatalogoSieVista(input);
}

export const getCatalogoSieMetadata = prismaCatalogoSieRepository.getMetadata;
export const getCatalogoSieBinary = prismaCatalogoSieRepository.getBinary;
export const publishCatalogoSie = createPublishCatalogoSie(
  prismaCatalogoSieRepository,
  async (extension, bytes) => {
    if (process.env.CATALOGO_SIE_ISOLATED_PROCESSING === "1") {
      return isolatedProcessor.probe(extension, bytes);
    }
    try {
      await probeCatalogoSieParsable(extension, bytes);
    } catch {
      // Los parsers actuales no distinguen errores de formato y de infraestructura.
      throw new CatalogoSieProcessingError("invalid");
    }
  }
);

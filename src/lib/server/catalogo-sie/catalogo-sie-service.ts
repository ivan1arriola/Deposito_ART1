import "server-only";
import { createPublishCatalogoSie } from "./createPublishCatalogoSie";
import { probeCatalogoSieParsable } from "./catalogo-sie-parser";
import { prismaCatalogoSieRepository } from "./prismaCatalogoSieRepository";

export const getCatalogoSieMetadata = prismaCatalogoSieRepository.getMetadata;
export const getCatalogoSieBinary = prismaCatalogoSieRepository.getBinary;
export const publishCatalogoSie = createPublishCatalogoSie(
  prismaCatalogoSieRepository,
  probeCatalogoSieParsable
);

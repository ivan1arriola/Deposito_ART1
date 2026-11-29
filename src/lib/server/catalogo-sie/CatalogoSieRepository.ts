import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import type { CatalogoSieBinaryResult } from "./CatalogoSieBinaryResult";
import type { PublishCatalogoSieInput } from "./PublishCatalogoSieInput";
import type { PublishCatalogoSieResult } from "./PublishCatalogoSieResult";
import type { ValidatedCatalogoSieFile } from "./catalogo-sie-validation";

export interface CatalogoSieRepository {
  getMetadata(): Promise<CatalogoSieMetadata | null>;
  getBinary(expectedRevision?: number | null): Promise<CatalogoSieBinaryResult>;
  publish(
    input: PublishCatalogoSieInput,
    document: ValidatedCatalogoSieFile
  ): Promise<PublishCatalogoSieResult>;
}

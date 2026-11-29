import type { CatalogoSieExtension } from "./CatalogoSieExtension";

export type CatalogoSieMetadata = {
  revision: number;
  nombreArchivo: string;
  extension: CatalogoSieExtension;
  mimeType: string;
  tamanoBytes: number;
  sha256: string;
  subidoAt: string;
  subidoPor: string | null;
};

import type { CatalogoSieExtension, CatalogoSieMetadata } from "@/types/catalogo-sie";

export type SieWorkerRequest =
  | { mode: "probe"; extension: CatalogoSieExtension; bytes: Uint8Array }
  | {
      mode: "preview";
      extension: CatalogoSieExtension;
      bytes: Uint8Array;
      metadata: CatalogoSieMetadata;
    };

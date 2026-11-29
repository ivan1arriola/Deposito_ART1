import type { CatalogoSieExcelSheet } from "./CatalogoSieExcelSheet";
import type { CatalogoSieMetadata } from "./CatalogoSieMetadata";

export type CatalogoSieVistaPayload =
  | {
      kind: "pdf";
      metadata: CatalogoSieMetadata;
    }
  | {
      kind: "excel";
      metadata: CatalogoSieMetadata;
      sheets: CatalogoSieExcelSheet[];
      printTruncated: boolean;
      printLimitReason: string | null;
    }
  | {
      kind: "word";
      metadata: CatalogoSieMetadata;
      html: string;
      printTruncated: boolean;
      printLimitReason: string | null;
    };

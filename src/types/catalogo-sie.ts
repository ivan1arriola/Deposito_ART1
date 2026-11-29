export type CatalogoSieExtension = "pdf" | "xls" | "xlsx" | "docx";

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

export type CatalogoSieExcelSheet = {
  name: string;
  rows: string[][];
  totalRowsOriginal: number;
  totalColsOriginal: number;
  truncated: boolean;
};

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

import type {
  CatalogoSieExtension,
  CatalogoSieMetadata,
  CatalogoSieVistaPayload,
} from "@/types/catalogo-sie";
import { parseExcelWorkbook } from "./parseExcelWorkbook";
import { parseDocxDocument } from "./parseDocxDocument";
import { validateCatalogoPdf } from "./validateCatalogoPdf";
import { validateOfficeArchive } from "./validateOfficeArchive";

export { parseExcelWorkbook } from "./parseExcelWorkbook";

export async function renderCatalogoSieVista(input: {
  extension: CatalogoSieExtension;
  bytes: Buffer;
  metadata: CatalogoSieMetadata;
}): Promise<CatalogoSieVistaPayload> {
  if (input.extension === "xlsx" || input.extension === "docx") {
    await validateOfficeArchive(input.bytes, input.extension);
  }
  if (input.extension === "pdf") {
    return {
      kind: "pdf",
      metadata: input.metadata,
    };
  }

  if (input.extension === "xls" || input.extension === "xlsx") {
    const excel = parseExcelWorkbook(input.bytes);
    return {
      kind: "excel",
      metadata: input.metadata,
      // Con inventario no se envían las filas crudas: incluyen al usuario emisor.
      sheets: excel.inventarioFisico ? [] : excel.sheets,
      inventarioFisico: excel.inventarioFisico,
      printTruncated: excel.printTruncated,
      printLimitReason: excel.printLimitReason,
    };
  }

  const word = await parseDocxDocument(input.bytes);
  return {
    kind: "word",
    metadata: input.metadata,
    html: word.html,
    printTruncated: word.printTruncated,
    printLimitReason: word.printLimitReason,
  };
}

export async function probeCatalogoSieParsable(
  extension: CatalogoSieExtension,
  bytes: Buffer
): Promise<void> {
  if (extension === "xlsx" || extension === "docx") {
    await validateOfficeArchive(bytes, extension);
  }
  if (extension === "pdf") {
    await validateCatalogoPdf(bytes);
    return;
  }
  if (extension === "xls" || extension === "xlsx") {
    parseExcelWorkbook(bytes);
    return;
  }
  await parseDocxDocument(bytes);
}

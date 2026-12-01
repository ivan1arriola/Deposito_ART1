import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import { printDocument } from "./printDocument";
import { sanitizeWordMarkup } from "./sanitizeWordMarkup";

export function createWordPrintDocument(html: string, metadata: CatalogoSieMetadata): string {
  return printDocument(sanitizeWordMarkup(html), metadata, "portrait");
}

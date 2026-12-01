import mammoth from "mammoth";
import { sanitizeCatalogoHtml } from "./sanitizeCatalogoHtml";
import { truncateCatalogoHtml } from "./truncateCatalogoHtml";

const WORD_MAX_HTML_CHARS = 350_000;

export async function parseDocxDocument(bytes: Buffer): Promise<{
  html: string;
  printTruncated: boolean;
  printLimitReason: string | null;
}> {
  const result = await mammoth.convertToHtml({ buffer: bytes });
  const sanitized = sanitizeCatalogoHtml(result.value ?? "");

  if (sanitized.length <= WORD_MAX_HTML_CHARS) {
    return {
      html: sanitized,
      printTruncated: false,
      printLimitReason: null,
    };
  }

  const safeSlice = truncateCatalogoHtml(sanitized, WORD_MAX_HTML_CHARS);

  return {
    html: safeSlice,
    printTruncated: true,
    printLimitReason:
      'El documento supera el límite de impresión del visor. Usa "Descargar original" para imprimirlo completo desde Word.',
  };
}

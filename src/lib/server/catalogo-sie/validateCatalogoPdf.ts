import { PDFDocument } from "pdf-lib";

export async function validateCatalogoPdf(bytes: Buffer): Promise<void> {
  const tail = bytes.subarray(Math.max(0, bytes.length - 1024)).toString("latin1");
  if (!tail.includes("%%EOF")) {
    throw new Error("El PDF está incompleto.");
  }
  const pdf = await PDFDocument.load(bytes);
  if (pdf.getPageCount() === 0) {
    throw new Error("El PDF no contiene páginas.");
  }
}

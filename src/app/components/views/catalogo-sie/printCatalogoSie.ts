import type { CatalogoSieVistaPayload } from "@/types/catalogo-sie";
import { catalogoSieFileUrl } from "./catalogoSieFileUrl";
import { createExcelPrintDocument } from "./print";
import { createInventarioFisicoPrintDocument } from "./printInventarioFisico";
import { createWordPrintDocument } from "./createWordPrintDocument";

function openPrintDocument(html: string): boolean {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return false;

  printWindow.opener = null;
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  return true;
}

function printPdf(revision: number): boolean {
  const printWindow = window.open(catalogoSieFileUrl(revision, true), "_blank");
  if (!printWindow) return false;

  printWindow.opener = null;
  printWindow.addEventListener(
    "load",
    () => {
      printWindow.focus();
      printWindow.print();
    },
    { once: true }
  );
  return true;
}

export function printCatalogoSie(vista: CatalogoSieVistaPayload): boolean {
  if (vista.kind === "pdf") return printPdf(vista.metadata.revision);
  if (vista.printTruncated) return false;
  const html =
    vista.kind === "excel"
      ? vista.inventarioFisico
        ? createInventarioFisicoPrintDocument(vista.inventarioFisico, vista.metadata)
        : createExcelPrintDocument(vista.sheets, vista.metadata)
      : createWordPrintDocument(vista.html, vista.metadata);
  return openPrintDocument(html);
}

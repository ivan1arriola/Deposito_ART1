import { expect, test } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { createExcelPrintDocument } from "../../src/app/components/views/catalogo-sie/print";
import type { CatalogoSieMetadata } from "../../src/types/catalogo-sie";

const metadata: CatalogoSieMetadata = {
  revision: 5,
  nombreArchivo: "referencias.xlsx",
  extension: "xlsx",
  mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  tamanoBytes: 1200,
  sha256: "hash-sintetico",
  subidoAt: "2026-11-29T12:00:00.000Z",
  subidoPor: null,
};

test("Catálogo Excel: imprime todas las hojas y filas en PDF A4 horizontal", async ({
  page,
}, testInfo) => {
  const rows = Array.from({ length: 125 }, (_, index) => [
    `Referencia ${index + 1}`,
    "Descripción extensa del artículo de referencia",
  ]);
  const html = createExcelPrintDocument(
    [
      {
        name: "Referencias",
        rows,
        totalRowsOriginal: rows.length,
        totalColsOriginal: 2,
        truncated: false,
      },
      {
        name: "Anexo",
        rows: [["Última referencia"]],
        totalRowsOriginal: 1,
        totalColsOriginal: 1,
        truncated: false,
      },
    ],
    metadata
  );
  await page.setViewportSize({ width: 1123, height: 794 });
  await page.setContent(html);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("tbody tr")).toHaveCount(126);
  await expect(page.getByText("Referencia 125", { exact: true })).toBeVisible();
  await expect(page.getByText("Última referencia")).toBeVisible();
  await expect(page.getByRole("button")).toHaveCount(0);
  const pdf = await PDFDocument.load(
    await page.pdf({
      path: testInfo.outputPath("catalogo-sie-excel-a4.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
    })
  );
  expect(pdf.getPageCount()).toBeGreaterThanOrEqual(3);
  for (const printed of pdf.getPages()) {
    const size = printed.getSize();
    expect(Math.abs(size.width - 841.89)).toBeLessThan(3);
    expect(Math.abs(size.height - 595.28)).toBeLessThan(3);
  }
});

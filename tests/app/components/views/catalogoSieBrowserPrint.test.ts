// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { printCatalogoSie } from "@/app/components/views/catalogo-sie/printCatalogoSie";
import type { CatalogoSieMetadata, CatalogoSieVistaPayload } from "@/types/catalogo-sie";

const metadata: CatalogoSieMetadata = {
  revision: 7,
  nombreArchivo: "catalogo.xlsx",
  extension: "xlsx",
  mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  tamanoBytes: 100,
  sha256: "hash",
  subidoAt: "2026-11-29T12:00:00Z",
  subidoPor: null,
};

const excel: CatalogoSieVistaPayload = {
  kind: "excel",
  metadata,
  sheets: [
    {
      name: "Referencias",
      rows: [["Dato"]],
      totalRowsOriginal: 1,
      totalColsOriginal: 1,
      truncated: false,
    },
  ],
  printTruncated: false,
  printLimitReason: null,
};

function popup() {
  const frame = document.createElement("iframe");
  document.body.append(frame);
  const child = frame.contentWindow;
  if (!child) throw new Error("No se pudo crear la ventana de prueba");
  const open = vi.spyOn(window, "open").mockReturnValue(child);
  const focus = vi.spyOn(child, "focus").mockImplementation(() => {});
  const print = vi.spyOn(child, "print").mockImplementation(() => {});
  const write = vi.spyOn(child.document, "write").mockImplementation(() => {});
  return { child, open, focus, print, write };
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe("Impresión desde el navegador SIE", () => {
  it("envía el Excel completo a la ventana de impresión A4 horizontal", () => {
    const { child, open, focus, print, write } = popup();
    expect(printCatalogoSie(excel)).toBe(true);
    expect(open).toHaveBeenCalledWith("", "_blank");
    expect(child.opener).toBeNull();
    expect(write).toHaveBeenCalledWith(expect.stringContaining("A4 landscape"));
    expect(write).toHaveBeenCalledWith(expect.stringContaining("<td>Dato</td>"));
    expect(focus).toHaveBeenCalledOnce();
    expect(print).toHaveBeenCalledOnce();
  });

  it("imprime Word en vertical sin contenido activo", () => {
    const { print, write } = popup();
    const word: CatalogoSieVistaPayload = {
      kind: "word",
      metadata: { ...metadata, extension: "docx", nombreArchivo: "catalogo.docx" },
      html: '<p onclick="evil()">Contenido</p><script>evil()</script>',
      printTruncated: false,
      printLimitReason: null,
    };
    expect(printCatalogoSie(word)).toBe(true);
    expect(write).toHaveBeenCalledWith(expect.stringContaining("A4 portrait"));
    expect(write).toHaveBeenCalledWith(expect.stringContaining("<p>Contenido</p>"));
    expect(write).not.toHaveBeenCalledWith(expect.stringContaining("evil()"));
    expect(print).toHaveBeenCalledOnce();
  });

  it("imprime el PDF original al cargar la revisión solicitada", () => {
    const { child, open, focus, print } = popup();
    const pdf: CatalogoSieVistaPayload = {
      kind: "pdf",
      metadata: { ...metadata, extension: "pdf", nombreArchivo: "catalogo.pdf" },
    };
    expect(printCatalogoSie(pdf)).toBe(true);
    expect(open).toHaveBeenCalledWith(
      "/api/catalogo-sie/archivo?revision=7&disposition=inline",
      "_blank"
    );
    expect(child.opener).toBeNull();
    expect(print).not.toHaveBeenCalled();
    child.dispatchEvent(new Event("load"));
    child.dispatchEvent(new Event("load"));
    expect(focus).toHaveBeenCalledOnce();
    expect(print).toHaveBeenCalledOnce();
  });

  it("no abre ventanas para documentos incompletos", () => {
    const open = vi.spyOn(window, "open");
    expect(printCatalogoSie({ ...excel, printTruncated: true })).toBe(false);
    expect(open).not.toHaveBeenCalled();
  });

  it("informa el bloqueo de ventanas para documentos Office", () => {
    vi.spyOn(window, "open").mockReturnValue(null);
    expect(printCatalogoSie(excel)).toBe(false);
  });
});

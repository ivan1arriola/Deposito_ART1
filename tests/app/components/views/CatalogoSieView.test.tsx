// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CatalogoSieView } from "@/app/components/views/CatalogoSieView";
import type { CatalogoSieMetadata, CatalogoSieVistaPayload } from "@/types/catalogo-sie";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const metadata: CatalogoSieMetadata = {
  revision: 3,
  nombreArchivo: "catalogo.xlsx",
  extension: "xlsx",
  mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  tamanoBytes: 1200,
  sha256: "hash",
  subidoAt: "2026-11-29T12:00:00.000Z",
  subidoPor: "admin",
};

function excelVista(record: CatalogoSieMetadata, rows: string[][]): CatalogoSieVistaPayload {
  return {
    kind: "excel",
    metadata: record,
    sheets: [
      {
        name: "Uniformes",
        rows,
        totalRowsOriginal: rows.length,
        totalColsOriginal: 1,
        truncated: false,
      },
    ],
    printTruncated: false,
    printLimitReason: null,
  };
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("CatalogoSieView", () => {
  it("permite recorrer páginas de una hoja Excel con una tabla accesible", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValueOnce(jsonResponse({ catalogo: metadata })).mockResolvedValueOnce(
      jsonResponse(
        excelVista(
          metadata,
          Array.from({ length: 30 }, (_, index) => [`Fila ${index + 1}`])
        )
      )
    );

    render(<CatalogoSieView isAdmin={false} />);

    expect(await screen.findByText("Fila 1")).toBeTruthy();
    expect(screen.queryByText("Fila 26")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Página 2" }));

    expect(await screen.findByText("Fila 26")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Vista de la hoja Uniformes" })).toBeTruthy();
    expect(screen.queryByLabelText("Archivo del catálogo")).toBeNull();
  });

  it("publica como administrador con la revisión actual y actualiza la vista", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const nextMetadata = { ...metadata, revision: 4, nombreArchivo: "nuevo.xlsx" };
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ catalogo: metadata }))
      .mockResolvedValueOnce(jsonResponse(excelVista(metadata, [["Valor vigente"]])))
      .mockResolvedValueOnce(jsonResponse({ catalogo: nextMetadata }))
      .mockResolvedValueOnce(jsonResponse(excelVista(nextMetadata, [["Nuevo valor"]])));

    render(<CatalogoSieView isAdmin />);
    expect(await screen.findByText("Valor vigente")).toBeTruthy();

    const file = new File(["contenido"], "nuevo.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    fireEvent.change(screen.getByLabelText("Archivo del catálogo"), {
      target: { files: [file] },
    });
    fireEvent.submit(
      screen.getByLabelText("Archivo del catálogo").closest("form") as HTMLFormElement
    );

    expect(await screen.findByText("Nuevo valor")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Catálogo publicado");
    const publishRequest = fetchMock.mock.calls[2]?.[1] as RequestInit;
    expect(publishRequest.method).toBe("POST");
    expect(publishRequest.body).toBeInstanceOf(FormData);
    expect((publishRequest.body as FormData).get("expectedRevision")).toBe("3");
    expect((publishRequest.body as FormData).get("file")).toBe(file);
  });

  it("conserva en pantalla el catálogo vigente si falla una publicación", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ catalogo: metadata }))
      .mockResolvedValueOnce(jsonResponse(excelVista(metadata, [["Valor vigente"]])))
      .mockResolvedValueOnce(jsonResponse({ error: "Archivo inválido o dañado." }, 400));

    render(<CatalogoSieView isAdmin />);
    expect(await screen.findByText("Valor vigente")).toBeTruthy();

    const file = new File(["inválido"], "nuevo.xlsx");
    fireEvent.change(screen.getByLabelText("Archivo del catálogo"), {
      target: { files: [file] },
    });
    fireEvent.submit(
      screen.getByLabelText("Archivo del catálogo").closest("form") as HTMLFormElement
    );

    expect((await screen.findByRole("alert")).textContent).toContain("Archivo inválido o dañado.");
    expect(screen.getByText("Valor vigente")).toBeTruthy();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
  });

  it("muestra un estado vacío si el libro no tiene hojas visibles", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ catalogo: metadata }))
      .mockResolvedValueOnce(jsonResponse({ ...excelVista(metadata, []), sheets: [] }));

    render(<CatalogoSieView isAdmin={false} />);
    expect(await screen.findByText("No hay hojas visibles para mostrar.")).toBeTruthy();
  });

  it("permite descargar el original cuando no se puede cargar la vista", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ catalogo: metadata }))
      .mockResolvedValueOnce(jsonResponse({ error: "Procesador ocupado" }, 503));

    render(<CatalogoSieView isAdmin={false} />);
    expect((await screen.findByRole("alert")).textContent).toContain("Procesador ocupado");
    const download = screen.getByRole("link", { name: "Descargar original" });
    expect(download.getAttribute("href")).toBe("/api/catalogo-sie/archivo?revision=3");
    const print = screen.getByRole<HTMLButtonElement>("button", { name: "Imprimir catálogo" });
    expect(print.disabled).toBe(true);
  });
});

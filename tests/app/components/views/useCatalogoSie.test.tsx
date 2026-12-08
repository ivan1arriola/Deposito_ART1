// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCatalogoSie } from "@/app/components/views/catalogo-sie/useCatalogoSie";

function pendiente<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

function respuesta(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

function metadatos(revision: number) {
  return {
    revision,
    nombreArchivo: "fixture.xls",
    extension: "xls",
    mimeType: "application/vnd.ms-excel",
    tamanoBytes: 1,
    sha256: "fixture",
    subidoAt: "2026-06-09T00:00:00.000Z",
    subidoPor: null,
  };
}

function vista(revision: number) {
  return respuesta({
    kind: "excel",
    metadata: metadatos(revision),
    sheets: [],
    printTruncated: false,
    printLimitReason: null,
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("useCatalogoSie: lectura", () => {
  it("descarta la primera carga abortada por Strict Mode y pide la vista de la revisión vigente", async () => {
    const primera = pendiente<Response>();
    const vigente = pendiente<Response>();
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockReturnValueOnce(primera.promise)
      .mockReturnValueOnce(vigente.promise)
      .mockResolvedValueOnce(vista(2));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(useCatalogoSie, { reactStrictMode: true });
    expect(result.current.loading).toBe(true);
    expect(result.current.hasLoaded).toBe(false);
    const primerSignal = fetchMock.mock.calls[0]?.[1]?.signal;
    const signal = fetchMock.mock.calls[1]?.[1]?.signal;
    expect(primerSignal?.aborted).toBe(true);
    expect(signal?.aborted).toBe(false);

    await act(async () => vigente.resolve(respuesta({ catalogo: metadatos(2) })));
    expect(result.current.metadata?.revision).toBe(2);
    expect(result.current.vista?.metadata.revision).toBe(2);
    expect(result.current.loading).toBe(false);
    expect(result.current.hasLoaded).toBe(true);
    await act(async () => primera.resolve(respuesta({ catalogo: metadatos(1) })));

    expect(result.current.metadata?.revision).toBe(2);
    expect(result.current.vista?.metadata.revision).toBe(2);
    expect(result.current.error).toBeNull();
    expect(fetchMock.mock.calls).toEqual([
      ["/api/catalogo-sie", { cache: "no-store", signal: primerSignal }],
      ["/api/catalogo-sie", { cache: "no-store", signal }],
      ["/api/catalogo-sie/vista?revision=2", { cache: "no-store", signal }],
    ]);
  });

  it("conserva la vista ante un error de recarga y limpia el error al reintentar", async () => {
    const nuevaVista = pendiente<Response>();
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(respuesta({ catalogo: metadatos(1) }))
      .mockResolvedValueOnce(vista(1))
      .mockResolvedValueOnce(respuesta({ error: "Temporalmente no disponible." }, 503))
      .mockResolvedValueOnce(respuesta({ catalogo: metadatos(2) }))
      .mockReturnValueOnce(nuevaVista.promise);
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(useCatalogoSie);
    const refresh = result.current.refresh;
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.vista?.metadata.revision).toBe(1);

    await act(() => refresh());
    expect(result.current.error).toBe("Temporalmente no disponible.");
    expect(result.current.vista?.metadata.revision).toBe(1);
    expect(result.current.loading).toBe(false);

    let recarga: Promise<void> | undefined;
    await act(async () => {
      recarga = refresh();
    });
    expect(result.current.refresh).toBe(refresh);
    expect(result.current.error).toBeNull();
    expect(result.current.metadata?.revision).toBe(2);
    expect(result.current.vista).toBeNull();
    expect(result.current.loading).toBe(true);
    expect(fetchMock.mock.calls.at(-1)).toEqual([
      "/api/catalogo-sie/vista?revision=2",
      { cache: "no-store", signal: undefined },
    ]);
    await act(async () => {
      nuevaVista.resolve(vista(2));
      await recarga;
    });
    expect(result.current.loading).toBe(false);
    expect(result.current.vista?.metadata.revision).toBe(2);
    expect(fetchMock.mock.calls.every(([, options]) => !options?.method)).toBe(true);
  });
});

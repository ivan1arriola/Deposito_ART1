import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCatalogoSieMetadata } from "@/app/components/views/catalogo-sie/fetchCatalogoSieMetadata";
import { fetchCatalogoSieVista } from "@/app/components/views/catalogo-sie/fetchCatalogoSieVista";
import { publishCatalogoSie } from "@/app/components/views/catalogo-sie/publishCatalogoSie";

afterEach(() => vi.unstubAllGlobals());

function respond(body: unknown, status = 200) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
}

describe("Contrato del cliente SIE", () => {
  it.each([null, {}, { catalogo: {} }, { catalogo: { revision: 1 } }])(
    "rechaza metadatos inválidos %j",
    async (body) => {
      respond(body);
      await expect(fetchCatalogoSieMetadata()).rejects.toMatchObject({ status: 200 });
    }
  );

  it("rechaza JSON inválido", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("texto")));
    await expect(fetchCatalogoSieMetadata()).rejects.toMatchObject({ status: 200 });
  });

  it("preserva el estado HTTP incluso sin detalle del servidor", async () => {
    respond({}, 503);
    await expect(fetchCatalogoSieVista(1)).rejects.toMatchObject({ status: 503 });
  });

  it("rechaza vistas sin contrato válido", async () => {
    respond({ kind: "word", metadata: {} });
    await expect(fetchCatalogoSieVista(1)).rejects.toMatchObject({ status: 200 });
  });

  it("rechaza una publicación sin metadatos válidos", async () => {
    respond({ catalogo: null });
    await expect(publishCatalogoSie(new File(["x"], "test.pdf"), 0)).rejects.toMatchObject({
      status: 200,
    });
  });

  describe("vista Excel con Inventario Físico", () => {
    const metadata = {
      revision: 1,
      nombreArchivo: "c.xls",
      extension: "xls",
      mimeType: "application/vnd.ms-excel",
      tamanoBytes: 1,
      sha256: "x",
      subidoAt: "2026-06-09T00:00:00.000Z",
      subidoPor: null,
    };
    const inventario = {
      format: "inventarioFisico",
      organismo: "O",
      titulo: "Inventario Físico",
      fechaEmision: "f",
      deposito: "d",
      filtros: [{ etiqueta: "Rubro", valor: "v" }],
      secciones: [
        {
          titulo: "S",
          subtotal: 1,
          items: [{ codigo: "00000001", presentacion: "U", detalle: "D", cantidad: 1 }],
        },
      ],
      subtotalGeneral: 1,
      total: 1,
    };
    const vista = (inventarioFisico: unknown) => ({
      kind: "excel",
      metadata,
      sheets: [],
      printTruncated: false,
      printLimitReason: null,
      inventarioFisico,
    });

    it("acepta la forma opcional válida, nula o ausente", async () => {
      for (const valor of [inventario, null, undefined]) {
        respond(vista(valor));
        await expect(fetchCatalogoSieVista(1)).resolves.toMatchObject({ kind: "excel" });
      }
    });

    it("rechaza cantidades no numéricas", async () => {
      const secciones = [{ ...inventario.secciones[0], items: [{ codigo: "1", cantidad: "5" }] }];
      respond(vista({ ...inventario, secciones }));
      await expect(fetchCatalogoSieVista(1)).rejects.toMatchObject({ status: 200 });
    });
  });
});

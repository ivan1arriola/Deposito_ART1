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
});

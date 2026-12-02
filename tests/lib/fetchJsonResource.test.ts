import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchJsonResource } from "@/lib/fetchJsonResource";

afterEach(() => vi.unstubAllGlobals());

describe("fetchJsonResource", () => {
  it("obtiene JSON sin reutilizar la caché", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 1 }) });
    vi.stubGlobal("fetch", fetcher);
    await expect(fetchJsonResource<{ id: number }>("/api/test")).resolves.toEqual({ id: 1 });
    expect(fetcher).toHaveBeenCalledWith("/api/test", { cache: "no-store" });
  });

  it.each([
    [{ error: "Mensaje del servidor" }, "Mensaje del servidor"],
    [null, "Respaldo"],
    [{ error: "" }, "Respaldo"],
    [{}, "Respaldo"],
  ])("propaga errores de la respuesta: %j", async (body, message) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => body }));
    await expect(fetchJsonResource("/api/test", "Respaldo")).rejects.toThrow(message);
  });
});

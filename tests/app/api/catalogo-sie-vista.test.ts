import { beforeEach, describe, expect, it, vi } from "vitest";
import { CatalogoSieProcessingError } from "@/lib/server/catalogo-sie/CatalogoSieProcessingError";
import { GET } from "@/app/api/catalogo-sie/vista/route";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  binary: vi.fn(),
  preview: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ authorizeRequest: mocks.authorize }));
vi.mock("@/lib/server/catalogo-sie/catalogo-sie-service", () => ({
  getCatalogoSieBinary: mocks.binary,
  renderPublishedCatalogoSie: mocks.preview,
}));

const metadata = { extension: "pdf", revision: 2 };
const bytes = Buffer.from("documento");

function request(query = "?revision=2") {
  return new Request("http://localhost/api/catalogo-sie/vista" + query);
}

describe("Ruta de vista previa SIE", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.authorize.mockResolvedValue({ ok: true });
    mocks.binary.mockResolvedValue({ status: "ok", metadata, bytes });
    mocks.preview.mockResolvedValue({ kind: "pdf", metadata });
  });

  it("rechaza el acceso sin autorización antes de consultar el documento", async () => {
    mocks.authorize.mockResolvedValue({ ok: false, response: new Response(null, { status: 403 }) });
    expect((await GET(request())).status).toBe(403);
    expect(mocks.binary).not.toHaveBeenCalled();
    expect(mocks.preview).not.toHaveBeenCalled();
  });

  it("rechaza una revisión inválida sin consultar el documento", async () => {
    expect((await GET(request("?revision=abc"))).status).toBe(400);
    expect(mocks.binary).not.toHaveBeenCalled();
  });

  it.each([
    [{ status: "not_found" }, 404],
    [{ status: "conflict", currentRevision: 3 }, 409],
  ])("conserva el estado del documento %j", async (binary, status) => {
    mocks.binary.mockResolvedValue(binary);
    expect((await GET(request())).status).toBe(status);
    expect(mocks.preview).not.toHaveBeenCalled();
  });

  it("devuelve la vista de la revisión solicitada sin caché", async () => {
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toEqual({ kind: "pdf", metadata });
    expect(mocks.binary).toHaveBeenCalledWith(2);
    expect(mocks.preview).toHaveBeenCalledWith({ extension: "pdf", metadata, bytes });
  });

  it.each([
    [new CatalogoSieProcessingError("capacity"), 503],
    [new CatalogoSieProcessingError("timeout"), 504],
    [new Error("detalle privado"), 500],
  ] as const)("traduce errores de procesamiento sin exponer detalles", async (error, status) => {
    mocks.preview.mockRejectedValue(error);
    const response = await GET(request());
    expect(response.status).toBe(status);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.text()).not.toContain("detalle privado");
  });
});

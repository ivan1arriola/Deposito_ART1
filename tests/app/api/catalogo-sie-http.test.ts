import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/catalogo-sie/route";
import { GET as download } from "@/app/api/catalogo-sie/archivo/route";
import { CATALOGO_SIE_MAX_BYTES } from "@/lib/server/catalogo-sie/catalogo-sie-validation";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  metadata: vi.fn(),
  publish: vi.fn(),
  binary: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ authorizeRequest: mocks.authorize }));
vi.mock("@/lib/server/catalogo-sie/catalogo-sie-service", () => ({
  getCatalogoSieMetadata: mocks.metadata,
  publishCatalogoSie: mocks.publish,
  getCatalogoSieBinary: mocks.binary,
}));

const url = "http://localhost/api/catalogo-sie";
const original = new Uint8Array([0, 37, 80, 68, 70, 255, 13, 10]);
const metadata = {
  revision: 2,
  nombreArchivo: "Catálogo.pdf",
  extension: "pdf",
  mimeType: "application/pdf",
  tamanoBytes: original.length,
  sha256: createHash("sha256").update(original).digest("hex"),
  subidoAt: "2026-11-29T00:00:00Z",
  subidoPor: null,
};

function upload(
  revision = "1",
  file: File | string = new File([original], metadata.nombreArchivo)
) {
  const form = new FormData();
  form.set("file", file);
  form.set("expectedRevision", revision);
  return new Request(url, { method: "POST", body: form });
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.authorize.mockResolvedValue({
    ok: true,
    user: { rol: "ADMIN", usuarioId: "synthetic-admin" },
  });
  mocks.metadata.mockResolvedValue(metadata);
  mocks.binary.mockResolvedValue({ status: "ok", metadata, bytes: Buffer.from(original) });
  mocks.publish.mockResolvedValue({ ok: true, metadata });
});

describe("Contrato HTTP de publicación y consulta SIE", () => {
  it("rechaza las tres operaciones sin autorización", async () => {
    mocks.authorize.mockResolvedValue({ ok: false, response: new Response(null, { status: 401 }) });
    expect((await GET(new Request(url))).status).toBe(401);
    expect((await POST(upload())).status).toBe(401);
    expect((await download(new Request(url + "/archivo"))).status).toBe(401);
    expect(mocks.metadata).not.toHaveBeenCalled();
    expect(mocks.publish).not.toHaveBeenCalled();
    expect(mocks.binary).not.toHaveBeenCalled();
  });

  it.each(["EDITOR", "READ_ONLY"])("permite consultar pero no publicar al rol %s", async (rol) => {
    mocks.authorize.mockResolvedValue({ ok: true, user: { rol, usuarioId: "synthetic-reader" } });
    expect((await GET(new Request(url))).status).toBe(200);
    expect((await download(new Request(url + "/archivo"))).status).toBe(200);
    expect((await POST(upload())).status).toBe(403);
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it("permite publicar al rol DESARROLLADOR", async () => {
    mocks.authorize.mockResolvedValue({
      ok: true,
      user: { rol: "DESARROLLADOR", usuarioId: "synthetic-dev" },
    });
    expect((await POST(upload())).status).toBe(200);
    expect(mocks.publish).toHaveBeenCalledTimes(1);
  });

  it("publica con los bytes originales, actor autenticado y revisión esperada", async () => {
    const response = await POST(upload());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ catalogo: metadata });
    expect(mocks.publish).toHaveBeenCalledWith({
      fileName: metadata.nombreArchivo,
      bytes: Buffer.from(original),
      actorUserId: "synthetic-admin",
      expectedRevision: 1,
    });
  });

  it("rechaza un archivo superior a 4 MiB sin llamar a persistencia", async () => {
    const file = new File([new Uint8Array(CATALOGO_SIE_MAX_BYTES + 1)], "catalogo.pdf");
    expect((await POST(upload("1", file))).status).toBe(413);
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it("rechaza una solicitud sin archivo válido", async () => {
    expect((await POST(upload("1", "texto"))).status).toBe(400);
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it.each(["abc", "-1", "1.5"])("rechaza la revisión de publicación %s", async (revision) => {
    expect((await POST(upload(revision))).status).toBe(400);
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it.each([400, 409, 500, 503, 504])("conserva el estado de rechazo %i", async (status) => {
    mocks.publish.mockResolvedValue({ ok: false, status, error: "No publicado" });
    const response = await POST(upload());
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error: "No publicado" });
  });
});

describe("Contrato HTTP de descarga del original SIE", () => {
  it.each(["attachment", "inline"])("conserva todos los bytes en modo %s", async (disposition) => {
    const request = new Request(url + "/archivo?revision=2&disposition=" + disposition);
    const response = await download(request);
    const bytes = Buffer.from(await response.arrayBuffer());
    expect(response.status).toBe(200);
    expect(bytes).toEqual(Buffer.from(original));
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(metadata.sha256);
    expect(response.headers.get("Content-Length")).toBe(String(original.length));
    expect(response.headers.get("Content-Type")).toBe(metadata.mimeType);
    expect(response.headers.get("Content-Disposition")).toContain(disposition + ";");
    expect(response.headers.get("Content-Disposition")).toContain("Cat%C3%A1logo.pdf");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(mocks.binary).toHaveBeenCalledWith(2);
  });

  it("rechaza una revisión inválida antes de leer el original", async () => {
    expect((await download(new Request(url + "/archivo?revision=0"))).status).toBe(400);
    expect(mocks.binary).not.toHaveBeenCalled();
  });

  it("rechaza una revisión obsoleta sin entregar los bytes", async () => {
    mocks.binary.mockResolvedValue({ status: "conflict", currentRevision: 3 });
    const response = await download(new Request(url + "/archivo?revision=2"));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ currentRevision: 3 });
  });

  it("devuelve 404 si no existe un catálogo", async () => {
    mocks.binary.mockResolvedValue({ status: "not_found" });
    expect((await download(new Request(url + "/archivo"))).status).toBe(404);
  });
});

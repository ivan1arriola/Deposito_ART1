import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextResponse } from "next/server";
import { DELETE, PUT } from "@/app/api/baterias/[bateriaId]/route";
import { authorizeRequest } from "@/lib/auth";

vi.mock("@/lib/auth", () => ({ authorizeRequest: vi.fn() }));
vi.mock("@/lib/audit", () => ({ logAudit: vi.fn() }));

const mockTx = {
  bateria: {
    findMany: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};
vi.mock("@/lib/prisma", () => ({
  prisma: { $transaction: vi.fn(async (callback) => callback(mockTx)) },
}));

const context = { params: Promise.resolve({ bateriaId: "1" }) };
const putReq = () =>
  new Request("http://x/api/baterias/1", {
    method: "PUT",
    body: JSON.stringify({ nombre: "Bateria A" }),
  });
const deleteReq = () => new Request("http://x/api/baterias/1", { method: "DELETE" });

function login(rol: string) {
  vi.mocked(authorizeRequest).mockResolvedValue({
    ok: true,
    user: { usuarioId: 1, rol },
  } as never);
}

describe("PUT/DELETE /api/baterias/[bateriaId] solo administradores", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTx.bateria.findMany.mockResolvedValue([{ bateriaId: 1, nombre: "Bateria A", orden: 1 }]);
    mockTx.bateria.update.mockResolvedValue({ bateriaId: 1, nombre: "Bateria A", orden: 1 });
    mockTx.bateria.delete.mockResolvedValue({ bateriaId: 1, nombre: "Bateria A", orden: 1 });
  });

  it.each(["ADMIN", "DESARROLLADOR"])("permite a %s", async (rol) => {
    login(rol);
    expect((await PUT(putReq(), context)).status).toBe(200);
    expect((await DELETE(deleteReq(), context)).status).toBe(200);
  });

  it.each(["EDITOR", "READ_ONLY"])("responde 403 a %s", async (rol) => {
    login(rol);
    const put = await PUT(putReq(), context);
    const del = await DELETE(deleteReq(), context);
    expect(put.status).toBe(403);
    expect(del.status).toBe(403);
    expect((await put.json()).error).toBe("Solo los administradores pueden editar baterías.");
    expect((await del.json()).error).toBe("Solo los administradores pueden eliminar baterías.");
    expect(mockTx.bateria.update).not.toHaveBeenCalled();
    expect(mockTx.bateria.delete).not.toHaveBeenCalled();
  });

  it("responde 401 sin sesión", async () => {
    vi.mocked(authorizeRequest).mockResolvedValue({
      ok: false,
      response: NextResponse.json({ error: "No autenticado" }, { status: 401 }),
    } as never);
    expect((await PUT(putReq(), context)).status).toBe(401);
    expect((await DELETE(deleteReq(), context)).status).toBe(401);
  });
});

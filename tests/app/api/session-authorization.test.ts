import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthUser } from "@/lib/auth";

const mocks = vi.hoisted(() => ({
  getUserFromRequest: vi.fn(),
  invalidateAuthUserCache: vi.fn(),
  logAudit: vi.fn(),
  findUnique: vi.fn(),
  upsert: vi.fn(),
  getContact: vi.fn(),
  updateContact: vi.fn(),
  notify: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getUserFromRequest: mocks.getUserFromRequest,
  invalidateAuthUserCache: mocks.invalidateAuthUserCache,
}));
vi.mock("@/lib/audit", () => ({ logAudit: mocks.logAudit }));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    usuarioRecordatorioConfig: { findUnique: mocks.findUnique, upsert: mocks.upsert },
  },
}));
vi.mock("@/lib/personal-auth", () => ({
  getPersonalSelfContact: mocks.getContact,
  updatePersonalSelfContact: mocks.updateContact,
}));
vi.mock("@/lib/personal-email-notifications", () => ({
  sendPersonalMovementEmailNotification: mocks.notify,
}));

import { GET as getTaskConfig, PUT as putTaskConfig } from "@/app/api/tareas/config/route";
import { GET as getContact, PUT as putContact } from "@/app/api/personal/self/contact/route";
import { GET as getSession } from "@/app/api/auth/me/route";

const systemUser: AuthUser = {
  usuarioId: "synthetic-system",
  rangoId: null,
  grado: "Sin grado",
  nombre: "Prueba",
  apellido: "Sintético",
  username: "synthetic",
  mailReferencia: null,
  rol: "ADMIN",
  activo: true,
  accountType: "SISTEMA",
  personalCi: null,
};

const personalUser: AuthUser = {
  ...systemUser,
  usuarioId: "synthetic-personal",
  accountType: "PERSONAL",
  personalCi: "1234567",
};

function request(body: unknown) {
  return new Request("http://localhost/api/test", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Autorización de rutas con sesión directa", () => {
  it("rechaza todas las operaciones sin sesión antes de consultar o escribir datos", async () => {
    mocks.getUserFromRequest.mockResolvedValue(null);
    const responses = await Promise.all([
      getSession(),
      getTaskConfig(),
      putTaskConfig(request({ mostrarMuneco: false })),
      getContact(),
      putContact(request({ mailReferencia: null })),
    ]);
    expect(responses.map((response) => response.status)).toEqual([401, 401, 401, 401, 401]);
    for (const operation of [
      mocks.findUnique,
      mocks.upsert,
      mocks.getContact,
      mocks.updateContact,
      mocks.logAudit,
      mocks.notify,
    ]) {
      expect(operation).not.toHaveBeenCalled();
    }
  });

  it("impide a cuentas personales acceder a la configuración de recordatorios", async () => {
    mocks.getUserFromRequest.mockResolvedValue(personalUser);
    expect((await getTaskConfig()).status).toBe(403);
    expect((await putTaskConfig(request({ mostrarMuneco: false }))).status).toBe(403);
    expect(mocks.findUnique).not.toHaveBeenCalled();
    expect(mocks.upsert).not.toHaveBeenCalled();
    expect(mocks.logAudit).not.toHaveBeenCalled();
  });

  it("impide a cuentas de sistema y cuentas sin titular acceder a contacto personal", async () => {
    for (const user of [systemUser, { ...personalUser, personalCi: null }]) {
      mocks.getUserFromRequest.mockResolvedValue(user);
      expect((await getContact()).status).toBe(403);
      expect((await putContact(request({ mailReferencia: null }))).status).toBe(403);
    }
    expect(mocks.getContact).not.toHaveBeenCalled();
    expect(mocks.updateContact).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it("limita la consulta de configuración al usuario autenticado", async () => {
    mocks.getUserFromRequest.mockResolvedValue(systemUser);
    mocks.findUnique.mockResolvedValue({ mostrarMuneco: false });
    const response = await getTaskConfig();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ mostrarMuneco: false });
    expect(mocks.findUnique).toHaveBeenCalledWith({
      where: { usuarioId: systemUser.usuarioId },
      select: { mostrarMuneco: true },
    });
  });

  it("obtiene el contacto del titular de la sesión", async () => {
    mocks.getUserFromRequest.mockResolvedValue(personalUser);
    mocks.getContact.mockResolvedValue({ mailReferencia: null, telefonoContacto: null });
    expect((await getContact()).status).toBe(200);
    expect(mocks.getContact).toHaveBeenCalledWith(personalUser.personalCi);
  });
});

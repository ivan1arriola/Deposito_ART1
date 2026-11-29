import { beforeEach, describe, expect, it, vi } from "vitest";
import { notifyAdminOnMovement } from "@/lib/notify-admins";
import { sendPersonalMovementEmailNotification } from "@/lib/personal-email-notifications";
import { notificarMovimiento } from "@/lib/notificaciones/notificarMovimiento";
import type { MovimientoNotificationEvent } from "@/lib/notificaciones/MovimientoNotificationEvent";

vi.mock("@/lib/notify-admins", () => ({ notifyAdminOnMovement: vi.fn() }));
vi.mock("@/lib/personal-email-notifications", () => ({
  sendPersonalMovementEmailNotification: vi.fn(),
}));

function event(): MovimientoNotificationEvent {
  return {
    push: [
      { usuarioId: "u", username: "u", nombre: "Ana", apellido: "Pérez", rol: "ADMIN" },
      "Movimiento",
      "/",
    ],
    email: {
      request: new Request("http://localhost"),
      ci: "12345672",
      subject: "Aviso",
      headline: "Movimiento registrado",
    },
  };
}

describe("notificaciones de movimientos", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(notifyAdminOnMovement).mockResolvedValue(undefined);
    vi.mocked(sendPersonalMovementEmailNotification).mockResolvedValue({
      sent: true,
      email: "prueba@example.test",
    });
  });

  it("notifica ambos canales en el orden existente", async () => {
    const input = event();
    await notificarMovimiento(input);
    expect(notifyAdminOnMovement).toHaveBeenCalledWith(...input.push);
    expect(sendPersonalMovementEmailNotification).toHaveBeenCalledWith(input.email);
    expect(vi.mocked(notifyAdminOnMovement).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(sendPersonalMovementEmailNotification).mock.invocationCallOrder[0]
    );
  });

  it("continúa con el correo si falla push", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      vi.mocked(notifyAdminOnMovement).mockRejectedValueOnce(new Error("Push"));
      await notificarMovimiento(event());
      expect(sendPersonalMovementEmailNotification).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith("[notificaciones] Falló el canal push.");
    } finally {
      warn.mockRestore();
    }
  });

  it("no propaga el fallo del correo", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      vi.mocked(sendPersonalMovementEmailNotification).mockRejectedValueOnce(new Error("Correo"));
      await expect(notificarMovimiento(event())).resolves.toBeUndefined();
      expect(warn).toHaveBeenCalledWith("[notificaciones] Falló el canal email.");
    } finally {
      warn.mockRestore();
    }
  });

  it("omite correo cuando no existe destinatario", async () => {
    await notificarMovimiento({ ...event(), email: null });
    expect(notifyAdminOnMovement).toHaveBeenCalledTimes(1);
    expect(sendPersonalMovementEmailNotification).not.toHaveBeenCalled();
  });
});

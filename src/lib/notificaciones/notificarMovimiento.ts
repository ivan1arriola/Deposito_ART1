import { notifyAdminOnMovement } from "@/lib/notify-admins";
import { sendPersonalMovementEmailNotification } from "@/lib/personal-email-notifications";
import type { MovimientoNotificationEvent } from "./MovimientoNotificationEvent";
import type { MovimientoNotificationObserver } from "./MovimientoNotificationObserver";

// El fallo de un canal no debe impedir la notificación del otro ni invalidar el movimiento.
function isolateFailure(
  channel: "push" | "email",
  observer: MovimientoNotificationObserver
): MovimientoNotificationObserver {
  return async (event) => {
    try {
      await observer(event);
    } catch {
      // No registrar datos del evento ni el mensaje de la excepción.
      console.warn(`[notificaciones] Falló el canal ${channel}.`);
    }
  };
}

const observers: readonly MovimientoNotificationObserver[] = [
  isolateFailure("push", async (event) => {
    await notifyAdminOnMovement(...event.push);
  }),
  isolateFailure("email", async (event) => {
    if (event.email) await sendPersonalMovementEmailNotification(event.email);
  }),
];

export async function notificarMovimiento(event: MovimientoNotificationEvent): Promise<void> {
  for (const observer of observers) {
    await observer(event);
  }
}

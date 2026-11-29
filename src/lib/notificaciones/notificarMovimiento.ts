import { notifyAdminOnMovement } from "@/lib/notify-admins";
import { sendPersonalMovementEmailNotification } from "@/lib/personal-email-notifications";
import type { MovimientoNotificationEvent } from "./MovimientoNotificationEvent";
import type { MovimientoNotificationObserver } from "./MovimientoNotificationObserver";

// El fallo de un canal no debe impedir la notificación del otro ni invalidar el movimiento.
function isolateFailure(observer: MovimientoNotificationObserver): MovimientoNotificationObserver {
  return async (event) => {
    try {
      await observer(event);
    } catch {
      // Las notificaciones son informativas y no forman parte de la transacción.
    }
  };
}

const observers: readonly MovimientoNotificationObserver[] = [
  isolateFailure(async (event) => {
    await notifyAdminOnMovement(...event.push);
  }),
  isolateFailure(async (event) => {
    if (event.email) await sendPersonalMovementEmailNotification(event.email);
  }),
];

export async function notificarMovimiento(event: MovimientoNotificationEvent): Promise<void> {
  for (const observer of observers) {
    await observer(event);
  }
}

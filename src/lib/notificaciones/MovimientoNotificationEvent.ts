import type { notifyAdminOnMovement } from "@/lib/notify-admins";
import type { sendPersonalMovementEmailNotification } from "@/lib/personal-email-notifications";

export interface MovimientoNotificationEvent {
  push: Parameters<typeof notifyAdminOnMovement>;
  email: Parameters<typeof sendPersonalMovementEmailNotification>[0] | null;
}

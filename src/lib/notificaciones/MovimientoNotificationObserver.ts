import type { MovimientoNotificationEvent } from "./MovimientoNotificationEvent";

export type MovimientoNotificationObserver = (event: MovimientoNotificationEvent) => Promise<void>;

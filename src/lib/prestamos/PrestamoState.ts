export type PrestamoState<T> =
  | { kind: "ACTIVO"; estado: "PENDIENTE"; activo: T }
  | { kind: "DEVUELTO"; estado: "DEVUELTO"; errorDevolucion: string }
  | { kind: "SIN_ACTIVO"; estado: "PENDIENTE"; errorDevolucion: string };

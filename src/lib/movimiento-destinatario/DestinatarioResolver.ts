import type { DestinatarioMovimientoResumen } from "./DestinatarioMovimientoResumen";
import type { DestinatarioSource } from "./DestinatarioSource";

export type DestinatarioResolver = (
  source: DestinatarioSource
) => DestinatarioMovimientoResumen | null;

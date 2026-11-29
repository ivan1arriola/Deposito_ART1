export interface AsignacionPrintMovimiento {
  movimientoId: bigint;
  fecha: Date;
  destinatarioRecinto: { clase: string; nombre: string } | null;
  destinatarioExterno: {
    personaExterna: { unidadDestino: string; apellido: string; nombre: string } | null;
  } | null;
  equipos: Array<{ equipo: { nombre: string }; cantidad: number }>;
  articulos: Array<{ articulo: { nombre: string; tipo: string }; cantidad: number }>;
  observaciones: string | null;
}

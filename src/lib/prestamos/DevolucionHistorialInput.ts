export interface DevolucionHistorialInput {
  movimientoId: bigint;
  reciboNumero: string;
  fechaDevolucion: Date;
  fechaEstimadaDevolucionTexto: string | null;
  usuarioRecibeDevolucionId: string;
}

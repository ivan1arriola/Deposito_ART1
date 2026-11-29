export interface RegistroReceiptItems {
  equipos: Array<{
    cantidad: number;
    comentarioEntrega?: string | null;
    equipo: { nombre: string };
  }>;
  articulos?: Array<{
    cantidad: number;
    articulo: { nombre: string; tipo: string };
  }>;
}

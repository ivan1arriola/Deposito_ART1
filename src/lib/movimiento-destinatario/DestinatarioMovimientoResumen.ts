export type DestinatarioMovimientoResumen = {
  clase: "INTERNO" | "EXTERNO";
  tipo: "PERSONAL" | "OFICIAL" | "SUBOFICIAL" | "EXTERNO" | "RECINTO";
  ci: string;
  perfilCi: string | null;
  nombre: string;
  etiqueta: string;
  grado: string;
  gradoAbreviacion: string | null;
  gradoOrden: number | null;
  unidadDestino: string | null;
  bateria: string | null;
};

import type { RegistroReceiptItems } from "./RegistroReceiptItems";

export function buildRegistroReceiptRows(registro: RegistroReceiptItems, soloEquipos: boolean) {
  return [
    ...registro.equipos.map((equipo) => {
      const observaciones = equipo.comentarioEntrega?.trim() || "";

      return {
        cantidad: String(equipo.cantidad),
        efecto: equipo.equipo.nombre,
        observaciones: observaciones || "-",
      };
    }),
    ...(soloEquipos ? [] : (registro.articulos ?? [])).map((articulo) => ({
      cantidad: String(articulo.cantidad),
      efecto: `${articulo.articulo.nombre} (Art. ${articulo.articulo.tipo})`,
      observaciones: "-",
    })),
  ];
}

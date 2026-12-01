import * as XLSX from "xlsx";

export const USUARIO_EMISOR =
  "(USUARIO_PRUEBA)NOMBRE SECRETO - martes, 09 de junio de 2026 9:46:06";

const ENCABEZADO: unknown[][] = [
  ["Servicio de Intendencia del Ejercito"],
  ["Fecha de Emisión : 09/06/2026  9:46:06"],
  ["<center>Inventario Físico<center>"],
  ["Rubro desde : Inventariables  hasta  : Inventariables"],
  ["Familia desde : Aceites  hasta  : Banderas"],
  ["Deposito desde : 108 - GRP.A.1  hasta : 108 - GRP.A.1"],
  ["Articulo desde : A  hasta : Z"],
  [USUARIO_EMISOR],
  ["Articulo", "Presentacion", "Detalle", "Cantidad"],
  ["108 - GRP.A.1"],
];

export function inventarioFisicoRows(overrides: { codigo?: string } = {}): unknown[][] {
  return [
    ...ENCABEZADO,
    [undefined, "Aceites"],
    [overrides.codigo ?? "00000006", "Litros", "ACEITE <script>alert(1)</script>", 5],
    ["00000009", "Litros", "ACEITE NEGATIVO", -2.5],
    [undefined, "Subtotal ", undefined, 2.5],
    [],
    [undefined, "Banderas"],
    ["00007826", "Unidades", "ASTA", 3],
    [undefined, "Subtotal ", undefined, 3.01],
    ["Subtotal ", undefined, undefined, 5.51],
    [],
    [undefined, undefined, undefined, 5.51],
  ];
}

export function inventarioFisicoWorkbook(rows: unknown[][] = inventarioFisicoRows()): Buffer {
  const book = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  XLSX.utils.book_append_sheet(book, sheet, "Sheet1");
  return XLSX.write(book, { type: "buffer", bookType: "xlsx" });
}

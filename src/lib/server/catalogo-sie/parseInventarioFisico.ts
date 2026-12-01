import * as XLSX from "xlsx";
import { stripDiacritics } from "@/lib/spanish-text";
import type {
  CatalogoSieExcelSheet,
  CatalogoSieInventarioFisico,
  CatalogoSieInventarioSeccion,
} from "@/types/catalogo-sie";

const HEADERS = ["articulo", "presentacion", "detalle", "cantidad"];
// Filas 4 a 8 (índices 3..7): solo entran las que empiezan con una etiqueta conocida,
// así la fila del usuario emisor nunca puede pasar como filtro.
const FILTER_ROWS = [3, 4, 5, 6, 7];
const FILTER_LABELS = new Set(["rubro", "familia", "deposito", "articulo"]);
const HEADER_ROW = 8;
const DEPOSITO_ROW = 9;

type Fila = { a: string; b: string; c: string; d: number | null; hayD: boolean };
type Cuerpo = {
  secciones: CatalogoSieInventarioSeccion[];
  actual: CatalogoSieInventarioSeccion | null;
  subtotalGeneral: number | null;
  total: number | null;
};

function parseFiltro(text: string) {
  const [etiqueta = "", ...rest] = text.split(/\s+/);
  return {
    etiqueta,
    valor: rest
      .join(" ")
      .replace(/\s*:\s*/g, " ")
      .trim(),
  };
}

function aplicarTotal(cuerpo: Cuerpo, { d }: Fila): boolean {
  if (d === null || cuerpo.subtotalGeneral === null) return false;
  cuerpo.total = d;
  return true;
}

function aplicarSubtotalGeneral(cuerpo: Cuerpo, { d }: Fila): boolean {
  if (d === null || cuerpo.subtotalGeneral !== null) return false;
  cuerpo.subtotalGeneral = d;
  return true;
}

function aplicarSubtotal(cuerpo: Cuerpo, { d }: Fila): boolean {
  if (!cuerpo.actual || d === null) return false;
  cuerpo.actual.subtotal = d;
  cuerpo.actual = null;
  return true;
}

function aplicarSeccion(cuerpo: Cuerpo, { b }: Fila): boolean {
  cuerpo.actual = { titulo: b, items: [], subtotal: null };
  cuerpo.secciones.push(cuerpo.actual);
  return true;
}

function aplicarItem(cuerpo: Cuerpo, { a, b, c, d }: Fila): boolean {
  if (!/^\d{8}$/.test(a) || !cuerpo.actual || d === null || cuerpo.subtotalGeneral !== null) {
    return false;
  }
  cuerpo.actual.items.push({ codigo: a, presentacion: b, detalle: c, cantidad: d });
  return true;
}

/** Aplica una fila del cuerpo; false si no encaja en el formato. */
function aplicarFila(cuerpo: Cuerpo, fila: Fila): boolean {
  const { a, b, c, hayD } = fila;
  if (cuerpo.total !== null) return false;
  if (!a && !b && !c) return aplicarTotal(cuerpo, fila);
  if (a === "Subtotal" && !b && !c) return aplicarSubtotalGeneral(cuerpo, fila);
  if (!a && b === "Subtotal" && !c) return aplicarSubtotal(cuerpo, fila);
  if (!a && b && !c && !hayD) return aplicarSeccion(cuerpo, fila);
  return aplicarItem(cuerpo, fila);
}

/**
 * Reconoce el reporte "Inventario Físico" del SIE. Todo o nada: ante cualquier
 * desvío devuelve null y la vista cae en la grilla genérica.
 */
export function parseInventarioFisico(
  worksheet: XLSX.WorkSheet,
  sheet: CatalogoSieExcelSheet
): CatalogoSieInventarioFisico | null {
  if (sheet.truncated || sheet.totalColsOriginal !== 4 || !worksheet["!ref"]) return null;
  const { rows } = sheet;
  const range = XLSX.utils.decode_range(worksheet["!ref"]);
  const text = (r: number, c: number) => (rows[r]?.[c] ?? "").trim();
  const numero = (r: number): number | null => {
    const cell = worksheet[XLSX.utils.encode_cell({ r: range.s.r + r, c: range.s.c + 3 })] as
      XLSX.CellObject | undefined;
    return cell?.t === "n" && Number.isFinite(cell.v) ? (cell.v as number) : null;
  };

  const titulo = text(2, 0)
    .replace(/<[^>]*>/g, "")
    .trim();
  const encabezadoOk = HEADERS.every(
    (header, c) => stripDiacritics(text(HEADER_ROW, c)).trim().toLowerCase() === header
  );
  const deposito = text(DEPOSITO_ROW, 0);
  if (!/inventario\s+f[ií]sico/i.test(titulo) || !encabezadoOk || !deposito) return null;

  const cuerpo: Cuerpo = { secciones: [], actual: null, subtotalGeneral: null, total: null };
  for (let r = DEPOSITO_ROW + 1; r < rows.length; r += 1) {
    const fila: Fila = {
      a: text(r, 0),
      b: text(r, 1),
      c: text(r, 2),
      d: numero(r),
      hayD: text(r, 3) !== "",
    };
    if (!fila.a && !fila.b && !fila.c && !fila.hayD) continue;
    if (!aplicarFila(cuerpo, fila)) return null;
  }

  if (cuerpo.secciones.length === 0) return null;
  return {
    format: "inventarioFisico",
    organismo: text(0, 0),
    titulo,
    fechaEmision: text(1, 0).replace(/^Fecha de Emisi[oó]n\s*:\s*/i, ""),
    deposito,
    filtros: FILTER_ROWS.map((r) => parseFiltro(text(r, 0))).filter((f) =>
      FILTER_LABELS.has(stripDiacritics(f.etiqueta).toLowerCase())
    ),
    secciones: cuerpo.secciones,
    subtotalGeneral: cuerpo.subtotalGeneral,
    total: cuerpo.total,
  };
}

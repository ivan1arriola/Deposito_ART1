import type { CatalogoSieInventarioFisico, CatalogoSieMetadata } from "@/types/catalogo-sie";
import { escapeHtml } from "./escapeHtml";
import { formatCantidad } from "./formatCantidad";
import { printDocument } from "./printDocument";

const numero = (value: number | null) => (value === null ? "sin dato" : formatCantidad(value));

export function createInventarioFisicoPrintDocument(
  inventario: CatalogoSieInventarioFisico,
  metadata: CatalogoSieMetadata
): string {
  const filtros = inventario.filtros
    .map((f) => `<li><strong>${escapeHtml(f.etiqueta)}:</strong> ${escapeHtml(f.valor)}</li>`)
    .join("");
  const secciones = inventario.secciones
    .map((s) => {
      const filas = s.items
        .map(
          (i) =>
            `<tr><th scope="row">${escapeHtml(i.codigo)}</th><td>${escapeHtml(i.presentacion)}</td><td>${escapeHtml(i.detalle)}</td><td style="text-align:right">${i.cantidad < 0 ? "Negativo en SIE · " : ""}${escapeHtml(formatCantidad(i.cantidad))}</td></tr>`
        )
        .join("");
      return `<section>
    <h2>${escapeHtml(s.titulo)}</h2>
    <table>
      <thead><tr><th scope="col">Artículo</th><th scope="col">Presentación</th><th scope="col">Detalle</th><th scope="col" style="text-align:right">Cantidad</th></tr></thead>
      <tbody>${filas}</tbody>
      <tfoot style="display:table-row-group"><tr><th scope="row" colspan="3">Subtotal</th><td style="text-align:right">${escapeHtml(numero(s.subtotal))}</td></tr></tfoot>
    </table>
  </section>`;
    })
    .join("");
  const content = `<header>
    <p>${escapeHtml(inventario.organismo)}</p>
    <h2>${escapeHtml(inventario.titulo)} — Existencias del Servicio de Intendencia del Ejército (SIE) — referencia</h2>
    <p>${escapeHtml(inventario.fechaEmision)} · Depósito ${escapeHtml(inventario.deposito)}</p>
    <ul>${filtros}</ul>
  </header>
  ${secciones}
  <p style="text-align:right"><strong>Subtotal general ${escapeHtml(numero(inventario.subtotalGeneral))} · Total general ${escapeHtml(numero(inventario.total))}</strong></p>`;
  return printDocument(content, metadata, "landscape");
}

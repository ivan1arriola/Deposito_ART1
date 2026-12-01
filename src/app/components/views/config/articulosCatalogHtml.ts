import type { Articulo, TipoArticulo } from "@/types/entities";
import { escapeHtml } from "../catalogo-sie/escapeHtml";
import { groupArticulosByTipo } from "./groupArticulosByTipo";

// Etiquetas propias del documento impreso; difieren de las de pantalla a propósito.
const TIPO_LABELS_IMPRESION: Record<TipoArticulo, string> = {
  OFICINA: "Oficina y Papelería",
  LIMPIEZA: "Limpieza e Higiene",
};

const CATALOG_PRINT_STYLES = `<style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              color: #1c1917;
              margin: 40px;
              line-height: 1.5;
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
              border-bottom: 2px solid #e7e5e4;
              padding-bottom: 15px;
            }
            .header h1 {
              font-size: 20px;
              margin: 0;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .header p {
              font-size: 12px;
              color: #78716c;
              margin: 4px 0 0 0;
            }
            .meta {
              display: flex;
              justify-content: space-between;
              font-size: 11px;
              color: #78716c;
              margin-bottom: 20px;
            }
            .category-section {
              margin-bottom: 25px;
              page-break-inside: avoid;
            }
            .category-title {
              font-size: 12px;
              font-weight: 700;
              text-transform: uppercase;
              color: #44403c;
              background-color: #f5f5f4;
              padding: 6px 10px;
              border-radius: 4px;
              margin-bottom: 8px;
              border-left: 3px solid #78716c;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              padding: 6px 10px;
              text-align: left;
              font-size: 12px;
              border-bottom: 1px solid #e7e5e4;
            }
            th {
              font-weight: 700;
              color: #44403c;
              background-color: #fafaf9;
            }
            .text-right {
              text-align: right;
            }
            .stock-positive {
              color: #15803d;
              font-weight: 600;
            }
            .stock-zero {
              color: #b91c1c;
              font-weight: bold;
            }
          </style>`;

export function buildArticulosCatalogHtml(articulos: Articulo[], fecha = new Date()) {
  return `
        <!DOCTYPE html>
        <html lang="es">
        <head>
          <meta charset="UTF-8">
          <title>Catálogo de Artículos - Depósito General</title>
          ${CATALOG_PRINT_STYLES}
        </head>
        <body>
          <div class="header">
            <h1>Catálogo de Artículos</h1>
            <p>Sistema de Depósito General — Artillería 1</p>
          </div>
          <div class="meta">
            <span>Fecha de Impresión: ${fecha.toLocaleDateString("es-UY")} ${fecha.toLocaleTimeString("es-UY", { hour: "2-digit", minute: "2-digit" })}</span>
            <span>Total de Artículos: ${articulos.length}</span>
          </div>

          ${groupArticulosByTipo(articulos)
            .map(({ tipo, articulos: list }) => {
              return `
              <div class="category-section">
                <div class="category-title">${TIPO_LABELS_IMPRESION[tipo]}</div>
                <table>
                  <thead>
                    <tr>
                      <th style="width: 75%;">Nombre del Artículo</th>
                      <th style="width: 25%;" class="text-right">Cantidad en Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${list
                      .map(
                        (art) => `
                      <tr>
                        <td>${escapeHtml(art.nombre)}</td>
                        <td class="text-right ${art.stockActual > 0 ? "stock-positive" : "stock-zero"}">
                          ${art.stockActual}
                        </td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            `;
            })
            .join("")}

          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
        </html>
      `;
}

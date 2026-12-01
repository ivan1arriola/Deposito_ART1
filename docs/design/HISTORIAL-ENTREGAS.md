# Historial de Entregas a Personal

Rediseño de `ArticuloEntregasHistorialView` conforme al Design System v1.1 y a Modern Web Guidance. No cambia API, permisos ni el procedimiento de eliminación del servidor (borra la entrega y reintegra el stock).

## Estructura

| Pieza                                                                      | Responsabilidad                                                                                |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `EntregaHistoryHeader`                                                     | `ScreenHeader` y `Button` secundarios (pares de contraste aprobados)                           |
| `EntregaHistorySummary`                                                    | Panel "Resumen de resultados": Entregas, Unidades entregadas, Personas y "N de M entregas"     |
| `EntregaHistoryFilters`                                                    | Buscador siempre visible y fechas Desde/Hasta en `details`                                     |
| `EntregaHistoryList`                                                       | Estados de carga, error y vacío; tarjetas bajo 1024 px y tabla desde 1024 px                   |
| `EntregaMobileCard`, `EntregaDesktopTable`                                 | Misma información; la tabla añade ordenante, artículos distintos y observaciones desde 1280 px |
| `EntregaActions`                                                           | Ver detalle, Imprimir y menú con Eliminar solo para administradores                            |
| `EntregaDetailDialog`                                                      | Constancia Recibe / Autoriza / Registra, artículos y total                                     |
| `useArticuloEntregasHistory`, `useArticuloEntregaDelete`                   | Carga y filtros; eliminación y errores                                                         |
| `filterArticuloEntregasHistorial`, `summarizeArticuloEntregas` (`src/lib`) | Funciones puras compartidas con el listado imprimible                                          |

## Reglas

- El filtro ignora tildes, mayúsculas y espacios repetidos; busca en destinatario, ordenante, cédulas (con o sin formato), artículos y comentarios.
- Las métricas se calculan sobre el mismo conjunto filtrado que el listado; la impresión (`/listado-entregas-articulos`) usa las mismas funciones, por lo que pantalla e impresión coinciden.
- Eliminar exige `isAdmin` (ADMIN o DESARROLLADOR); el hook ignora la solicitud si no lo es. La confirmación informa "Unidades que se reintegrarán: N" y que la acción está reservada a administradores. Cancelar no llama a la API.
- Los datos de una tarjeta se separan en elementos distintos, sin punto medio como separador.
- Objetivos táctiles de 44 px, foco visible y nombres accesibles por entrega (`Ver detalle de entrega #N`).

## Verificación pendiente

Desplazamiento real de la tabla, contraste compuesto y comportamiento a 320, 768, 1024 y 1440 px deben confirmarse en navegador. La CLI Modern Web Guidance no está disponible en el entorno de trabajo; `details`/`summary` y `dl` son HTML estándar sin fallback adicional.

## Patrón propuesto para otros historiales

Ingresos, movimientos y préstamos pueden adoptar esta composición sin implementarla aquí: encabezado con `ScreenHeader`, panel de resumen sobre el conjunto filtrado con contador "N de M", buscador visible más filtros secundarios plegables, lista adaptable (tarjeta/`OperationalTable`), diálogo de detalle con `OperationalDialog`, y filtrado y métricas como funciones puras en `src/lib` compartidas con la impresión. Cada historial migraría de forma incremental y conservaría su API y permisos.

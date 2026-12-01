# Configuración del catálogo de artículos

ArticulosConfigView extrae la pestaña de ConfigViews y recibe solo artículos, estado de edición controlado, callbacks y permisos. ArticuloEditingProps declara el contrato de edición, acciones y permisos. groupArticulosByTipo es común a pantalla e impresión. articulosCatalogHtml genera el documento como función pura (con `escapeHtml`) y articulosPrintCatalog abre la ventana; la impresión no cambia.

## Búsqueda y filtros

`useArticuloCatalogFilters` mantiene el texto de búsqueda y el tipo (Todos / Oficina / Limpieza). La búsqueda es local, ignora mayúsculas y tildes (reutiliza `normalizeSearchText` de `src/lib/spanish-text.ts`) y conserva la agrupación Oficina/Limpieza. El filtro por tipo usa botones con `aria-pressed` dentro de un grupo con nombre. Un `role="status"` informa "N de M artículos". Sin coincidencias se muestra un estado vacío con "Limpiar filtros". No hay paginación ni alertas de stock mínimo.

## Jerarquía de acciones

- Encabezado: "Nuevo artículo" (primaria, solo `isAdmin`), "Ingreso de stock" (secundaria, `canWrite`) e "Imprimir catálogo" (secundaria; en móvil solo icono con nombre accesible).
- Por artículo: `ArticuloStockActions` (`canWrite`): Entregar primaria y Sumar secundaria. `ArticuloAdminActions` (`isAdmin`): menú "Más acciones para {nombre}" con Editar y Eliminar; el rojo destructivo solo aparece dentro del menú. La confirmación de borrado sigue en `page.tsx`.
- La edición sigue siendo en línea (`ArticuloEditor`); el diálogo de edición queda fuera de alcance.

## Presentaciones

Ambas usan la misma fuente de datos, los mismos callbacks y los mismos componentes de acciones; solo cambia el contenedor por CSS (`md:` = 768 px; con 3 columnas la tabla cabe desde ahí y por debajo la tarjeta evita desbordes).

- Menos de 768 px: `ArticuloConfigRow`, tarjeta con nombre (`break-words`), etiqueta "Stock disponible", cifra `tabular-nums` y fila Entregar / Sumar / menú.
- Desde 768 px: `ArticulosTable` sobre `OperationalTable` con columnas Artículo | Stock (alineada a la derecha) | Operaciones.
- Stock 0 se señala con el texto "Sin stock" además del color (`ArticuloStockValue`).

Se renderizan ambas y una se oculta con `display: none`, por lo que el árbol de accesibilidad solo contiene la visible.

## Accesibilidad y compatibilidad

Controles de 44 px, foco visible, menú operable por teclado (Radix), tokens semánticos del Design System v1.1. Solo HTML y CSS estándar (utilidades de Tailwind), sin APIs nuevas del navegador ni fallback adicional; no se consultaron guías upstream de Modern Web Guidance. Revisión visual real a 320/768/1024/1440 px pendiente salvo que se adjunten capturas.

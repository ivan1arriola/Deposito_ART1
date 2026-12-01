# Configuración del catálogo de artículos

ArticulosConfigView extrae la pestaña de ConfigViews y recibe solo artículos, estado de edición controlado, callbacks y permisos. ArticuloConfigRow presenta cada artículo sobre CatalogConfigRow. ArticuloEditingProps declara el contrato de edición, acciones y permisos que comparten vista y fila. groupArticulosByTipo es común a pantalla e impresión. articulosCatalogHtml genera el documento como función pura y articulosPrintCatalog abre la ventana.

Se conservan textos, permisos (canWrite para movimientos de stock; isAdmin para alta, edición y borrado), navegación de respaldo, agrupado, orden alfabético y documento impreso, incluidas sus etiquetas propias ("Oficina y Papelería", "Limpieza e Higiene"). No cambia API, persistencia ni autorización.

La presentación adopta tokens semánticos, las primitivas Button, Input, Select, Badge y StateMessage e iconos Lucide; cambian colores, tamaños, altura de controles (44 px) y disposición de filas. El encabezado se mantiene propio porque ScreenHeader alteraría la jerarquía visual y no admite icono. Los campos de edición suman nombres accesibles. Se usan elementos HTML nativos, sin APIs nuevas del navegador ni fallback adicional; no se consultaron guías upstream de Modern Web Guidance. Revisión visual, responsive e impresión real pendientes.

Deuda conocida: el documento impreso interpola el nombre del artículo sin escapar HTML (comportamiento heredado); corregirlo requiere un cambio aparte.

# Configuración de tipos de equipo

TiposEquipoConfigView extrae la vista de ConfigViews y recibe solamente su estado controlado, equipos, catálogo y callbacks. El recuento por tipo mantiene la misma agrupación y se calcula dentro de esta vista. CatalogConfigRow incorpora una opción para ocultar acciones de edición en una sesión sin permiso de escritura. La categoría General conserva su carácter no editable ni eliminable.

Se conservan el orden de entrada, identificadores, opciones, edición, creación, navegación, avisos y condiciones de permisos existentes. Se unifica el encabezado redundante y se reutilizan Input, Button, Badge y CatalogConfigRow. No se modifica API, persistencia, impresión ni autorización. Las pruebas verifican permisos, creación, navegación, edición, cancelación y eliminación; revisión visual pendiente.

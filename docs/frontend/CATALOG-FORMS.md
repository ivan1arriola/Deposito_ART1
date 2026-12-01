# Formularios de catálogo reutilizables

Batería, grado, artículo y equipo comparten CatalogCreateLayout, Button, Input, FormField y, cuando corresponde, Select. Los componentes de UI no importan entidades ni servicios HTTP. Los formularios conservan sus callbacks y condiciones de deshabilitado. El alta de equipo mantiene el formulario nativo y su envío; las otras tres vistas conservan las acciones explícitas.

La estructura común utiliza superficies y acciones verdes, bordes y radios semánticos, sin gradientes decorativos. Los campos mantienen etiquetas asociadas y controles nativos. La revisión visual y de contraste efectivo continúa siendo necesaria, especialmente por los estilos base heredados.

No se centralizan las reglas de negocio ni se cambian permisos, navegación, esquemas o llamadas API. Los formularios más complejos se migrarán después de validar esta primera extracción. Las pruebas de UI caracterizan acciones, valores y envío.

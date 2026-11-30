# Catálogos de grados y baterías

GradosConfigView y BateriasConfigView reciben contratos acotados y dejan el estado controlado en ConfigViews. CatalogConfigRow reutiliza las acciones canónicas de edición, borrado, confirmación y cancelación. Se preservan identificadores, orden, valores, callbacks y las condiciones de visualización existentes. Se añaden etiquetas a los campos de edición y superficies institucionales.

La creación de baterías conserva las clases de visibilidad originales y la restricción administrativa. Existe una discrepancia previa: el aviso de solo lectura de baterías dice que solo el administrador puede editar y eliminar, aunque las acciones no estaban condicionadas a isAdmin y las rutas PUT/DELETE autorizan por write_data/delete_data respectivamente. No se cambia esa política ni se concede acceso nuevo en este PR; requiere una revisión de permisos separada.

Las pruebas caracterizan edición, cancelación, borrado, orden y restricción de grados. Queda pendiente validar en navegador y resolver la discrepancia de baterías. No se modifica almacenamiento, API, Prisma ni impresión.

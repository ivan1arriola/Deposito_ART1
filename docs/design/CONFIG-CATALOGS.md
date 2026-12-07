# Catálogos de grados y baterías

GradosConfigView y BateriasConfigView reciben contratos acotados y dejan el estado controlado en ConfigViews. CatalogConfigRow reutiliza las acciones canónicas de edición, borrado, confirmación y cancelación. Se preservan identificadores, orden, valores, callbacks y las condiciones de visualización existentes. Se añaden etiquetas a los campos de edición y superficies institucionales.

La creación de baterías conserva las clases de visibilidad originales y la restricción administrativa. Política (issue #149): crear, editar y eliminar baterías está reservado a administradores (ADMIN y DESARROLLADOR). La UI oculta Editar y Borrar a los demás roles, `page.tsx` exige `isAdmin` y las rutas POST, PUT y DELETE responden 403 si `isAdminRole` falla, además del permiso `write_data`/`delete_data`.

Las pruebas caracterizan edición, cancelación, borrado, orden y restricción de grados. Queda pendiente validar en navegador. Solo se endurecen las rutas PUT y DELETE de baterías; no se modifica almacenamiento, Prisma ni impresión.

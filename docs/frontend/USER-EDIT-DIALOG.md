# Diálogo compartido de edición de usuarios

UserEditDialog compone DialogContent en su variante operational con el encabezado accesible y las acciones de cancelar y guardar. UserPasswordModal, UsernameModal y UserRoleModal son sus consumidores. Cada consumidor conserva sus reglas de habilitación de guardado y sus callbacks.

El componente impide el cierre por Escape o interacción exterior durante el guardado. La selección del rol expone aria-pressed y mantiene las opciones del dominio. La edición de perfil conserva el grado opcional, los campos y sus eventos. No se modifican permisos, persistencia ni API.

Las pruebas verifican cambios de campos, selección de rol y las condiciones de habilitación. Las pruebas de contraseña siguen cubriendo el foco y el cierre de la infraestructura compartida. ConfirmDialog conserva su implementación hasta caracterizar su retorno de foco desde menús y su prioridad sobre otros diálogos.

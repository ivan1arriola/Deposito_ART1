# Diálogos de observaciones y reasignación

PersonalObservacionModal y MergeEquipoModal reutilizan OperationalDialog. Observaciones mantiene el tamaño grande, el cierre exclusivamente explícito y el bloqueo durante guardado. La reasignación conserva el orden alfabético de opciones, requisitos de envío y advertencia irreversible; usa el botón destructivo compartido.

Se unifica el bloqueo de cierre durante la reasignación. Escape queda habilitado solo cuando no se está guardando. La edición de observaciones, sus fechas, la lista, las operaciones y los callbacks se conservan. No se modifican permisos, persistencia ni reglas de movimientos.

Las pruebas caracterizan la selección, orden, condiciones de envío, bloqueo durante procesamiento y el cierre explícito de observaciones. El cambio depende del PR de diálogos de movimientos.

# Lectura y borrador de observaciones en Home

Incremento del plan de descomposición de Home. Un controlador reúne la lectura, carga inicial, guardas del borrador y preparación de edición. Home conserva la propiedad del estado y la coordinación con el resto de la vista. Home entrega el transporte de lectura al controlador, que no importa handlers. El guardado, borrado, confirmación y permisos permanecen en sus puntos actuales. El controlador no agrega efectos ni cambia las peticiones, el diseño o la base de datos.

Se agrupan dos declaraciones preexistentes de constantes y tipos del mismo módulo de formularios. No se crea un índice de exportaciones y no se cambian las reglas de dependencias. La extracción agrega una dependencia directa real a Home.

Las pruebas sintéticas del controlador cubren solo lectura, carga, edición, reinicio, cierre con lectura pendiente y mensajes de error. El recorrido de navegador del PR #226 comprueba por separado la composición y las solicitudes simuladas, incluyendo guardado y eliminación. No requiere datos productivos. No se introducen APIs ni cambios de compatibilidad de navegador. Para revertir el corte, revertir su commit.

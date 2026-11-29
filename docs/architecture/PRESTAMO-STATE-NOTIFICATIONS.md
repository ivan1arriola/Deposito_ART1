# Estado, mapeo y notificaciones de préstamos

## State

La resolución de estado distingue activo, devuelto y ausencia de registro activo. El historial conserva su prioridad. La presentación de un préstamo sin activo ni historial sigue siendo pendiente, pero la devolución es rechazada con el error existente.

## Mapper

El mapper de equipos convierte el identificador BigInt a cadena decimal y conserva las condiciones y comentarios. Se utiliza en la serialización de préstamos.

## Observer, Adapter, Facade y Decorator

La fachada notificarMovimiento recibe un evento tipado y lo distribuye a observadores registrados de forma explícita. Los adaptadores delegan en las funciones existentes de push y correo. El decorador de aislamiento evita que un canal impida la ejecución del siguiente o invalide un movimiento ya persistido.

Los fallos se registran indicando únicamente el canal, sin datos personales, contenido del evento ni mensajes de excepción.

Se conserva el orden push y correo y la condición de destinatario personal para este último. No se añade un bus global, cola, reintentos ni entrega asíncrona. Las notificaciones se ejecutan después de la transacción y de la auditoría, tal como en el flujo existente.

Las pruebas unitarias verifican el estado, el mapper, el orden de notificación, los fallos aislados y la ausencia de destinatario. No se modifica el esquema ni las garantías transaccionales.

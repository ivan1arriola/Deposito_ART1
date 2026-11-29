# Estrategias de validación de movimientos

El patrón Strategy encapsula las reglas de validación dependientes del tipo de registro. Las rutas de alta y rectificación consultan una misma estrategia.

| Tipo       | Destinatario                 | Artículos | Contenido efectivo mínimo |
| ---------- | ---------------------------- | --------- | ------------------------- |
| Entrega    | Personal                     | No        | Un equipo                 |
| Devolución | Personal                     | No        | Un equipo                 |
| Asignación | Personal, externo o recinto | Sí        | Un equipo o artículo      |

Entrega y devolución comparten estrategia porque sus reglas actuales son iguales. La rectificación de asignaciones acepta inicialmente un arreglo vacío de equipos para permitir conservar artículos existentes; la validación efectiva posterior sigue siendo obligatoria.

Los préstamos tienen rutas y transacciones propias. No se añaden al registro general ni se altera su comportamiento. Los tipos desconocidos se rechazan. El contrato `MovimientoStrategy.ts` no contiene implementación.

Esta extracción no cambia autorización, mensajes HTTP, consultas SQL, transacciones, auditoría ni notificaciones. La selección de estrategias no reemplaza la validación de los destinatarios y de las cantidades.

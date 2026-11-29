# Resolución de destinatarios de movimientos

## Patrón Chain of Responsibility

La función pública `resolveDestinatarioMovimiento` coordina una cadena ordenada de responsables. Cada responsable recibe el mismo contrato de entrada y devuelve un resumen o `null` si no reconoce el destinatario.

El primer resultado no nulo finaliza la resolución. El orden conserva el comportamiento previo:

1. Personal de la unidad.
2. Persona externa.
3. Recinto.
4. Sin destinatario: `null`.

La prioridad no implica que deban existir múltiples destinatarios simultáneamente; es una regla de compatibilidad para datos existentes.

## Contratos

Cada contrato estructural tiene su propio archivo en `src/lib/movimiento-destinatario/`. Los alias de tipo no contienen implementaciones. El módulo conserva la función pública y la exportación de tipo existente.

## Invariantes y pruebas

- El personal conserva su perfil y su clasificación interna.
- La persona externa no obtiene un perfil interno.
- El recinto conserva su clasificación y no recibe una cédula ficticia.
- La resolución no modifica datos ni realiza consultas.
- Las pruebas verifican prioridad, clasificación y ausencia de destinatario.

No se introducen cambios en permisos, persistencia ni reglas de stock. La cadena no corrige por sí sola relaciones incorrectas almacenadas en la base de datos.

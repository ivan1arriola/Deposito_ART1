# Concurrencia en la primera publicación del SIE

La inserción del registro único utiliza `createMany` con `skipDuplicates` en PostgreSQL. Si otra transacción crea previamente el registro, la inserción devuelve cero filas y el caso de uso retorna HTTP 409, sin sobrescribir el original ni registrar una auditoría de éxito. La escritura y la auditoría siguen dentro de una única transacción.

Los reemplazos mantienen el control de revisión optimista existente. Las pruebas simuladas cubren éxito, conflicto y propagación de fallos de persistencia. La verificación de concurrencia y rollback contra PostgreSQL real queda pendiente de una base aislada. No requiere cambios de esquema.

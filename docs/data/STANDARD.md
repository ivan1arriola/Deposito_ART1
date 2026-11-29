# Persistencia, SQL e integridad

PostgreSQL es fuente de persistencia. Prisma es el adaptador principal. SQL parametrizado es adecuado para agregaciones y consultas complejas cuando aporte claridad o rendimiento medido. No interpolar valores de usuario en SQL ni construir identificadores dinámicos sin lista permitida.

## Escritura

Las operaciones relacionadas deben compartir una transacción. El caso de uso define su frontera y pasa el cliente transaccional a los repositorios. No ejecutar correo o PDF lento dentro de la transacción. Proteger verificaciones de saldo y escrituras concurrentes mediante bloqueo o aislamiento apropiado y pruebas reales. Ordenar bloqueos para reducir interbloqueos; fallar de forma segura si no pueden adquirirse. No introducir reintentos ilimitados.

Auditoría de operaciones críticas debe ser atómica o contar con mecanismo durable y explícito; no cambiar la semántica vigente sin pruebas y aprobación. Notificaciones externas pueden procesarse después de confirmar con idempotencia y seguimiento.

## Lectura y rendimiento

Una consulta canónica para cada cálculo de dominio. Los resúmenes que necesitan coherencia deben usar una sentencia o instantánea apropiada. Evitar N+1, sobrelectura y consultas sin límites en listados; agrupar por claves, seleccionar campos y medir. No agregar caché de stock sin estrategia de invalidación y frescura.

Comparar consultas mediante EXPLAIN (ANALYZE, BUFFERS) en entorno autorizado y datos sintéticos representativos. Medir cardinalidades, buffers, latencia, consultas por endpoint y contención. Registrar equivalencia de resultados, incluidas anulaciones, recintos, préstamos y saldos negativos. Índices solo si el plan y el coste de escritura los justifican. El PR #42 es una propuesta separada de benchmark, no una mejora medida.

## Esquema

El proyecto actual mantiene schema.prisma, schema-base.sql, parches SQL y migraciones. Respetar el procedimiento vigente de parches idempotentes y generación del cliente. El objetivo futuro es un historial reproducible con verificación de convergencia en base desechable; la transición requiere ADR y aprobación.

No ejecutar db:rebuild, DROP, TRUNCATE ni migraciones en producción sin autorización explícita. Separar permisos de aplicación y migración cuando se adopte. Evitar DDL durante solicitudes nuevas. Cambios compatibles primero, backfill verificable y retirada posterior; plan de recuperación probado. Nunca editar src/generated/prisma manualmente.

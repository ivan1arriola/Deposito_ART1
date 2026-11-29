# Patrones de persistencia del stock de artículos

## Repository y Adapter

El contrato ArticuloStockRepository abstrae el bloqueo y la consulta del saldo. El adaptador Prisma delega en las funciones existentes de stock-calc, que conservan las consultas y la fuente de verdad.

## Factory e inyección de dependencias

createArticuloStockRepository construye el repositorio ligado al cliente que recibe. No crea conexiones ni transacciones adicionales.

## Unit of Work

withArticuloStockUnitOfWork entrega al caso de uso el cliente transaccional y su repositorio asociado. Se utiliza en ingresos y entregas. En asignaciones, que ya tienen una transacción externa, se crea el repositorio a partir de ese mismo cliente.

## Specification

La regla stockInsuficiente centraliza la comparación de disponibilidad en entregas y asignaciones. No cambia los criterios de cantidades ni de saldos negativos.

Las pruebas existentes de las rutas comprueban los contratos HTTP, las llamadas de persistencia y el stock. Las pruebas nuevas cubren la regla de disponibilidad. No se modifica el esquema, el orden de bloqueos ni la política de concurrencia.

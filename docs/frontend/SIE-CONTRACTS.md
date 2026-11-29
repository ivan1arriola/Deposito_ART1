# Contratos del catálogo SIE

Los cuatro contratos compartidos tienen archivos individuales en `src/types/catalogo-sie/`. El archivo `src/types/catalogo-sie.ts` conserva las reexportaciones públicas existentes para no romper los consumidores. No contiene reglas de negocio ni dependencias del servidor.

La referencia funcional sigue siendo `docs/PLAN SIE.md`. Los tipos del documento no se mezclan con los de inventario, movimientos o préstamos. La evolución hacia `src/modules/catalogo-sie` y `src/features/catalogo-sie` sigue la arquitectura objetivo de `docs/architecture/ARCHITECTURE.md`.

Este incremento no modifica formatos de respuesta, almacenamiento, navegación ni comportamiento. TypeScript y Knip verifican los contratos y sus consumidores.

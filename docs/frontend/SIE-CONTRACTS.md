# Contratos del catálogo SIE

Los cuatro contratos compartidos tienen archivos individuales en `src/types/catalogo-sie/`. El archivo `src/types/catalogo-sie.ts` conserva las reexportaciones públicas existentes para no romper los consumidores. No contiene reglas de negocio ni dependencias del servidor.

La referencia funcional sigue siendo `docs/PLAN SIE.md`. Los tipos del documento no se mezclan con los de inventario, movimientos o préstamos. La evolución hacia `src/modules/catalogo-sie` y `src/features/catalogo-sie` sigue la arquitectura objetivo de `docs/architecture/ARCHITECTURE.md`.

Este incremento no modifica formatos de respuesta, almacenamiento, navegación ni comportamiento. TypeScript y Knip verifican los contratos y sus consumidores.

## Formato Inventario Físico (Excel)

`CatalogoSieVistaPayload` con `kind: "excel"` incorpora `inventarioFisico?: CatalogoSieInventarioFisico | null`. No existe un `kind` nuevo: los consumidores de `kind` (worker, validador del cliente) no cambian.

- Tipos en `src/types/catalogo-sie/`: `CatalogoSieInventarioFisico` (`format`, `organismo`, `titulo`, `fechaEmision`, `deposito`, `filtros`, `secciones`, `subtotalGeneral`, `total`), `CatalogoSieInventarioSeccion`, `CatalogoSieInventarioItem` y `CatalogoSieInventarioFiltro`.
- `parseInventarioFisico` detecta el formato de forma todo-o-nada (hoja visible única, 4 columnas, título "Inventario Físico", encabezados Articulo/Presentacion/Detalle/Cantidad, códigos de 8 dígitos, cantidades numéricas, hoja sin truncar). Si algo no calza devuelve `null` y se usa la grilla genérica.
- Los subtotales y el total son los del archivo; no se recalculan.
- La fila del usuario emisor (fila 8) nunca se incluye en el contrato, la vista ni la impresión.
- El validador del cliente acepta la forma opcional y rechaza cantidades no numéricas.

# Optimización SQL

## Primer incremento

Ejecutar scripts/sql/benchmark-stock.sql exclusivamente contra una base desechable con datos sintéticos representativos o copia anonimizada autorizada. El script usa una transacción de solo lectura, límites de tiempo y EXPLAIN (ANALYZE, BUFFERS). No contiene migraciones ni escrituras.

Comparar las cuatro agregaciones actuales de stock.ts con la consulta consolidada. Ejecutar varias veces alternando el orden para reducir sesgos de caché. Registrar cardinalidades, tiempos, buffers, filas estimadas y reales, operaciones de ordenamiento y planes. Medir latencia del endpoint por separado; no confundir número de consultas con mejora de latencia.

Antes de sustituir la consulta, implementar pruebas de equivalencia de resultados por equipo y categoría, incluyendo ausencia de movimientos, anulaciones, devoluciones, recintos, préstamos, saldos negativos y categorías con suma cero. Preservar semántica de mapas ausentes, alias de API y SIE. El SQL candidato no modifica el criterio de afecta_stock ni préstamo activo.

## Índices candidatos

- auditoria (entidad, entidad_id, created_at DESC): búsquedas de auditoría asociadas a movimientos.
- movimiento (tipo, fecha DESC, created_at DESC): historial filtrado.
- stock_operacion (fecha DESC, created_at DESC): historial ordenado.
- articulo_stock_movimiento (articulo_id, tipo): agregaciones por artículo.
- equipos (orden_pdf, nombre): orden del catálogo.
- Evaluar índice parcial de movimientos no anulados con predicado compatible con la consulta.

No crear índices sin medir selectividad, tamaño, duplicación con índices existentes, coste de escritura y beneficio en planes reales. Migraciones requieren aprobación independiente.

## Siguientes incrementos

1. Comparar equivalencia y rendimiento del resumen consolidado.
2. Reducir consultas de artículos mediante agregación agrupada, incluida la carga de múltiples artículos.
3. Medir solicitudes iniciales y consultas por endpoint, detectar N+1 y sobrelectura.
4. Revisar paginación, índices y filtros de auditoría e historiales.
5. Incorporar presupuestos de consultas en pruebas de integración y observabilidad sin registrar parámetros sensibles.

No se han ejecutado EXPLAIN ni benchmarks todavía. No hay mejoras de latencia verificadas.

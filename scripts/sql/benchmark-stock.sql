-- Ejecutar solamente en una base de pruebas o copia autorizada y anonimizada.
-- Una instantánea estable permite comparar resultados sin cambios concurrentes.
BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '60s';
SET LOCAL lock_timeout = '2s';

-- Línea base: cuatro agregaciones independientes, tal como en stock.ts.
EXPLAIN (ANALYZE, BUFFERS)
SELECT soi.equipo_id, SUM(CASE WHEN so.tipo = 'INGRESO' THEN soi.cantidad ELSE -soi.cantidad END)::bigint
FROM stock_operacion_equipo soi
JOIN stock_operacion so USING (stock_operacion_id)
GROUP BY soi.equipo_id;

EXPLAIN (ANALYZE, BUFFERS)
SELECT mi.equipo_id, SUM(CASE WHEN m.tipo = 'ENTREGA' THEN mi.cantidad WHEN m.tipo = 'DEVOLUCION' THEN -mi.cantidad ELSE 0 END)::bigint
FROM movimiento_equipo mi
JOIN movimiento m USING (movimiento_id)
JOIN movimiento_destinatario_personal mdp USING (movimiento_id)
WHERE m.tipo IN ('ENTREGA', 'DEVOLUCION') AND COALESCE(m.anulado, FALSE) = FALSE
GROUP BY mi.equipo_id;

EXPLAIN (ANALYZE, BUFFERS)
SELECT mi.equipo_id, SUM(mi.cantidad)::bigint
FROM movimiento_equipo mi
JOIN movimiento m USING (movimiento_id)
WHERE m.tipo = 'ASIGNACION' AND COALESCE(m.anulado, FALSE) = FALSE
GROUP BY mi.equipo_id;

EXPLAIN (ANALYZE, BUFFERS)
SELECT mi.equipo_id, SUM(mi.cantidad)::bigint
FROM prestamo_activo pa
JOIN movimiento_equipo mi USING (movimiento_id)
GROUP BY mi.equipo_id;

-- Candidato: cada categoría conserva sus condiciones actuales.
-- No se modifica afecta_stock ni el criterio de préstamo activo.
-- FILTER conserva NULL cuando una categoría no tiene filas.
EXPLAIN (ANALYZE, BUFFERS)
WITH unidad AS (
    SELECT soi.equipo_id,
           SUM(CASE WHEN so.tipo = 'INGRESO' THEN soi.cantidad ELSE -soi.cantidad END)::bigint AS total
    FROM stock_operacion_equipo soi
    JOIN stock_operacion so USING (stock_operacion_id)
    GROUP BY soi.equipo_id
), movimientos AS (
    SELECT mi.equipo_id,
           SUM(CASE WHEN m.tipo = 'ENTREGA' THEN mi.cantidad ELSE -mi.cantidad END)
               FILTER (WHERE m.tipo IN ('ENTREGA', 'DEVOLUCION') AND mdp.movimiento_id IS NOT NULL)::bigint AS personal,
           SUM(mi.cantidad) FILTER (WHERE m.tipo = 'ASIGNACION')::bigint AS asignacion
    FROM movimiento_equipo mi
    JOIN movimiento m USING (movimiento_id)
    LEFT JOIN movimiento_destinatario_personal mdp USING (movimiento_id)
    WHERE COALESCE(m.anulado, FALSE) = FALSE
      AND m.tipo IN ('ENTREGA', 'DEVOLUCION', 'ASIGNACION')
    GROUP BY mi.equipo_id
), prestamos AS (
    SELECT mi.equipo_id, SUM(mi.cantidad)::bigint AS total
    FROM prestamo_activo pa
    JOIN movimiento_equipo mi USING (movimiento_id)
    GROUP BY mi.equipo_id
)
SELECT e.equipo_id, u.total AS unidad, m.personal, m.asignacion, p.total AS prestamo
FROM equipos e
LEFT JOIN unidad u USING (equipo_id)
LEFT JOIN movimientos m USING (equipo_id)
LEFT JOIN prestamos p USING (equipo_id);

ROLLBACK;

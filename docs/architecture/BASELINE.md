# Fase 1 — Línea base arquitectónica

Referencia: árbol de main 8a3f069908ea6863fda45d5f1394e2eb03798697, inspección estática del 28/11/2026.

## Métricas observadas

| Área                                           | Valor         |
| ---------------------------------------------- | ------------- |
| Archivos versionados                           | 572           |
| src/app                                        | 223           |
| src/lib                                        | 80            |
| src/types                                      | 78            |
| page.tsx                                       | 7326 líneas   |
| useState / useEffect / useCallback en page.tsx | 120 / 33 / 99 |
| StockView.tsx                                  | 2026 líneas   |
| AsignacionRecintoEditorView.tsx                | 1559 líneas   |
| API registros                                  | 1112 líneas   |

Los recuentos son estáticos, no perfiles de ejecución. No se ha medido cobertura real ni complejidad ciclomática en esta revisión.

## Dependencias y riesgos

- UI principal: page.tsx concentra estados, hooks, API y coordinación de vistas.
- API stock y modelo imprimible: comparten agregaciones de stock.ts pero duplican la fórmula del depósito.
- API registros: autorización, validación, persistencia, auditoría y notificaciones conviven en un handler.
- PostgreSQL: schema.prisma, schema-base.sql, parches y migraciones; verificar convergencia en base desechable.
- Vitest: el umbral del 90 % solo cubre src/lib/*.ts con exclusiones; no extrapolar al sistema completo.
- Dependency Cruiser ya prohíbe determinadas dependencias circulares e importaciones servidor/cliente; conservar sus reglas.

## Matriz de caracterización

| Contrato                                        | Evidencia / pruebas                                                                                                  |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Inventario y concordancia con modelo imprimible | tests/app/api/stock/characterization.test.ts                                                                         |
| Recintos y totales impresos                     | tests/lib/listado-equipos-unidad-data.test.ts y tests/app/listado-equipos-unidad/page.test.tsx                       |
| Artículos y bloqueo                             | tests/lib/stock-calc.test.ts; tests/app/api/articulos                                                                |
| Edición de asignaciones                         | tests/app/api/registros/[registroId]/route.test.ts y tests/app/components/views/AsignacionRecintoEditorView.test.tsx |
| Préstamos                                       | tests/app/api/prestamos/route.test.ts                                                                                |
| Auditoría                                       | tests/lib/audit-and-stock.test.ts y tests/app/api/auditoria                                                          |
| Autorización                                    | tests/lib/auth-flows.test.ts y tests/lib/auth-and-prisma-utils.test.ts                                               |
| UI, accesibilidad, impresión                    | tests/e2e                                                                                                            |

La presencia de un archivo no acredita que todos los escenarios críticos estén cubiertos. Los nuevos tests de stock usan dobles de Prisma; no demuestran aislamiento, bloqueo o rollback reales.

## Verificación pendiente antes de cerrar la fase

1. Ejecutar qa:strict y E2E sobre el mismo commit; guardar resultados.
2. Generar métricas con refactor:scan:json y dep:check; registrar cobertura por capa sin reducir gates actuales.
3. Preparar PostgreSQL desechable con esquema reproducible; probar concurrencia, rollback, conservación de stock, devoluciones y anulaciones con datos sintéticos.
4. Caracterizar flujos completos de asignación, préstamo, entrega y auditoría, incluyendo errores y permisos.
5. Verificar compatibilidad de contratos HTTP y documentos; comparar resultados de pantalla e impresión.
6. Revisar los hallazgos con un revisor independiente antes de iniciar la extracción modular.

No modificar producción, permisos, reglas de negocio, esquema ni apariencia durante este incremento. No cerrar la fase hasta contar con evidencia de ejecución.

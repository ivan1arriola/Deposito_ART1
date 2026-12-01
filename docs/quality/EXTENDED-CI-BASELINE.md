# Línea base preliminar del CI extendido

Fecha: 2026-11-29. Fuente: [ejecución 46295608978](https://github.com/ivan1arriola/Deposito_ART1/actions/runs/46295608978), PR #97, head 75a984b. No equivale a una certificación de calidad ni a la aceptación definitiva de los umbrales.

## Resultados observados

- jscpd: 656 archivos, 77.768 líneas, 353 clones, 7.450 líneas duplicadas (9,58 %). TypeScript: 8,62 %; TSX: 11,71 %.
- SonarJS: 94 hallazgos por complejidad cognitiva.
- Contratos frontend: 511 candidatos existentes, ninguna regresión.
- Stryker, src/lib/ci.ts: 50 mutantes, 39 eliminados y 11 supervivientes. Mutation score del 78 %.
- API: 126 handlers examinados y 13 sin candidatos directos de autorización. Requiere verificar delegación y controles efectivos.
- Bundles: 17 chunks estáticos, 1.771.146 bytes sin comprimir y 457.226 bytes gzip. Sin diferencias frente a la base.
- Capturas de login: 0 píxeles diferentes en los anchos 320, 768 y 1440.
- Lighthouse: tres ejecuciones completadas. Los valores de sus métricas requieren inspeccionar los informes.
- Cobertura diferencial: no hubo líneas instrumentadas modificadas en esa comparación. El resultado no representa una cobertura del 100 %.

## Siguientes acciones

Revisar los clones y los candidatos de autorización antes de elegir cambios. Incrementar la eficacia de las pruebas de cédula a partir de mutantes supervivientes, distinguiendo mutantes equivalentes de defectos de prueba. No fijar un umbral de mutación sin repetir la medición tras las pruebas nuevas. Mantener intacto el código productivo y el control del 90 % de cobertura vigente.

La línea base corresponde a una ejecución histórica concreta. Los informes de las ramas posteriores pueden diferir por cambios concurrentes. No se incluyen datos de producción.

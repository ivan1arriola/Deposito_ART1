# Controles extendidos de CI

Complementa Strict Quality Gates y los PR #95 (integridad de pruebas y tipos) y #96 (diseño y contraste). Los controles existentes no se alteran.

| Control               | Política inicial                                                                                                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| jscpd                 | Inventario de duplicados en src, 6 líneas y 50 tokens. Establecer línea base antes de bloquear por porcentaje.                                                                                          |
| Primitivas UI         | Ratchet AST por archivo: no incrementar botones, campos o selectores nativos que ya tengan primitiva; excepciones explícitas para controles especiales, primitivas e impresión.                         |
| Contratos públicos    | Ratchet AST de declaraciones exportadas por archivo de componente, excluyendo barrels e impresión. No detecta todos los exports indirectos.                                                             |
| SonarJS               | Diagnóstico de funciones con complejidad cognitiva superior a 15.                                                                                                                                       |
| Cobertura diferencial | 90 % de líneas nuevas/modificadas con inicio de sentencia instrumentado. Los archivos sin mapa se informan como no medidos. La configuración expandida separada no sustituye el gate original del 90 %. |
| Stryker               | Piloto del validador de cédula mediante runner command y pruebas existentes. Registrar mutantes supervivientes antes de fijar umbral.                                                                   |
| npm audit             | Bloquea advisories altos/críticos nuevos de producción comparando los dos lockfiles. Reporta deuda previa.                                                                                              |
| Capturas Playwright   | Comparación real de login base/head local, 320/768/1440 px, sin credenciales ni datos reales. Diferencias informativas hasta aprobar una política visual.                                               |
| JavaScript            | Bloquea crecimiento gzip agregado de chunks estáticos superior al mayor de 5 % o 50 KiB. No equivale a JavaScript inicial de una ruta.                                                                  |
| Lighthouse CI         | Tres mediciones del login en build local. Reporte diagnóstico antes de fijar presupuestos por métrica.                                                                                                  |
| actionlint            | Bloquea errores de workflows.                                                                                                                                                                           |
| Gitleaks              | Escanea commits nuevos, redacción completa y falla al detectar secretos.                                                                                                                                |
| CodeQL                | Análisis JavaScript/TypeScript con security-extended y resultados de GitHub; revisar alertas antes de integrar.                                                                                         |
| Autorización API      | Inventario heurístico de llamadas en handlers; no demuestra autorización efectiva ni reemplaza pruebas de permisos.                                                                                     |
| SQL y Prisma          | Validación estática del esquema e inventario de archivos con SQL raw. No conecta a producción, no aplica migraciones ni ejecuta consultas.                                                              |

Los diagnósticos producen artefactos; errores de ejecución no se consideran una medición válida. Los umbrales propuestos son decisiones de arranque revisables, no una certificación de calidad. Los jobs se ejecutan independientemente y no modifican el lockfile de la aplicación: las herramientas adicionales se instalan en runners efímeros con versiones explícitas; las dependencias transitivas de esas herramientas no tienen lockfile propio todavía.

La consistencia entre PostgreSQL real, SQL histórico y Prisma y los planes EXPLAIN ANALYZE quedan pendientes de una base desechable representativa, consultas parametrizadas y aprobación. No ejecutar migraciones ni EXPLAIN ANALYZE en producción. Los indicadores de Lighthouse no son Core Web Vitals de usuarios reales.

Stryker utiliza su runner command incorporado en core, no un paquete @stryker-mutator/command-runner. Su configuración explícita está en tools/quality/mutation.json; el workflow instala TypeScript 5.9.3 junto a Stryker y SonarJS en sus entornos aislados. Se registra una excepción de Knip exclusivamente para el nombre de paquete que su plugin infiere del runner interno; no se deshabilita el análisis de dependencias.

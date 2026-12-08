# ADR 0002: separar los formatos del reporte auxiliar

- **Estado:** propuesto en este incremento.
- **Alcance:** `scripts/refactor-report.mjs` y sus formatos; no se modifica el control de CI.

## Decisión

Extraer la serialización de tabla, JSON y Markdown a `scripts/refactor-report-format.mjs`.
El módulo recibe datos ya calculados y devuelve texto, sin acceso a archivos ni a procesos.
La CLI conserva argumentos, búsqueda de archivos, cálculo de métricas, agrupación por carpeta,
escritura y códigos de salida. Así, las reglas de riesgo no dependen de la presentación.
No se usa un módulo compartido con `scripts/refactor-metrics.mjs`: son herramientas distintas y
acoplarlas haría que un cambio de presentación pudiera afectar al control obligatorio.

## Compatibilidad y evidencia

La invocación sigue siendo `node scripts/refactor-report.mjs`. `--top` limita la tabla,
no el JSON ni las prioridades por carpeta. Se conservan los mensajes de salida y los códigos
0 (éxito), 1 (error) y 2 (riesgo alto o crítico con `--fail-on-high-risk`). Las pruebas de
la CLI fijan las salidas originales para entradas sintéticas; ignoran únicamente la fecha
variable. Un escaneo del propio repositorio sí cambia sus métricas porque ahora contiene
dos archivos de producción para este reporte.

Comparación con `main` 05d4acc3, medida con `scripts/refactor-metrics.mjs`:

| Archivo                      | Líneas no vacías (antes → después) | Complejidad estimada (antes → después) | Imports internos (antes → después) | Riesgo (antes → después) |
| ---------------------------- | ---------------------------------: | -------------------------------------: | ---------------------------------: | -----------------------: |
| `refactor-report.mjs`        |                        1526 → 1385 |                              259 → 245 |                              0 → 1 |                  76 → 76 |
| `refactor-report-format.mjs` |                            — → 142 |                                 — → 15 |                              — → 0 |                   — → 10 |

El total de ambos archivos queda en 1527 líneas no vacías. La profundidad máxima del
punto de entrada sigue en 13 y el control absoluto sigue detectando los mismos 23
archivos de riesgo alto o crítico. Este paso reduce el tamaño de la CLI, no levanta el
bloqueo de integración. Revertir el PR restaura el archivo único sin migraciones ni datos
que recuperar.

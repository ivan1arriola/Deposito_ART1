# Ratchets de duplicación y complejidad

Los dos diagnósticos del CI extendido pasan a bloquear aumentos respecto al SHA base del PR. Se conservan los informes originales y se publican informes comparativos. Las pruebas de los analizadores se ejecutan antes de comparar.

## Duplicación

jscpd 4.0.5 mantiene seis líneas y 50 tokens como mínimos. Escanea src en ambos estados con los mismos parámetros. Se comparan números absolutos de clones, líneas duplicadas y tokens duplicados por formato y en total. Una reducción del porcentaje por crecimiento del repositorio no permite aumentar esas magnitudes. No se fija todavía un máximo absoluto del 5 %.

El informe es agregado: eliminar clones existentes puede compensar nuevos clones del mismo formato. Revisar las parejas concretas durante el PR. La referencia se recalcula con la misma versión de la herramienta; no se congela una cifra histórica.

## Complejidad

SonarJS mantiene 15 como límite por función. Se comparan por archivo las puntuaciones superiores al límite, ordenadas de mayor a menor; no se permite aumentar una posición ni agregar otra función sobre el límite. Los errores de análisis bloquean el control. Este enfoque no acredita identidad de cada función y puede compensar cambios dentro del mismo archivo; la revisión arquitectónica sigue siendo necesaria. Ambos estados se analizan con el mismo parser y configuración del PR.

## Evidencia inicial

El PR #104 obtuvo 352 clones y 7.435 líneas duplicadas (9,55 %) frente a los 353 clones y 7.450 líneas de la línea base histórica anterior. La comparación no demuestra causalidad exclusiva del PR, pues hubo cambios concurrentes.

El PR #103 obtuvo 88 % en el piloto de mutación de cédula (44 de 50 mutantes eliminados), frente al 78 % previo. El umbral de mutación se mantiene provisional hasta integrar y volver a medir esas pruebas.

No se modifica código productivo ni se incorporan exclusiones nuevas.

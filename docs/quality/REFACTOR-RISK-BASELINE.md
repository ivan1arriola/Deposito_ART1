# Línea base del riesgo de refactorización

Medición del 8 de diciembre de 2026. Base: `main` v7.4.6, commit `05d4acc3aafaa8fff8d03819d29ef4f4ef3089d7`.

## Resultado observado

El escaneo de riesgo abarcó 740 archivos y contó 85.938 líneas no vacías. Registró **12 archivos de riesgo alto y 11 de riesgo crítico**. En total: 12 rutas de API, 7 archivos de componentes, Home, 2 archivos de biblioteca y 1 script. Son resultados del escáner heurístico, no una lista de defectos confirmados.

| Archivo                                  | Riesgo | LOC del escáner | Complejidad estimada por archivo |
| ---------------------------------------- | -----: | --------------: | -------------------------------: |
| `src/app/components/views/StockView.tsx` |     78 |           1.643 |                              109 |
| `scripts/refactor-report.mjs`            |     76 |           1.526 |                              259 |
| `src/app/page.tsx`                       |     74 |           5.338 |                              523 |

La complejidad de la tabla es una estimación por archivo. La [auditoría de Home](../frontend/HOME-SELECTORS-REFACTOR.md) registra por separado la complejidad de funciones, el acoplamiento y la cobertura; sus cifras no son intercambiables con las de este escáner.

## Distinguir la deuda de una regresión

El modo absoluto, ejecutado por `npm run qa:strict` a través de `refactor:gate`, salió con código 2 en esta base. El modo comparativo de CI verifica si el candidato agrega o empeora un hallazgo alto o crítico respecto a su base. Un resultado comparativo verde no convierte el resultado absoluto en aprobado. Registrar ambos por separado.

En un árbol limpio de la base, generar el informe completo:

```bash
node scripts/refactor-metrics.mjs --format json --fail-on-high-risk > /tmp/art1-riesgo-base.json
```

En un árbol limpio del candidato y con el SHA base disponible localmente:

```bash
node scripts/refactor-metrics.mjs --format json --fail-on-high-risk > /tmp/art1-riesgo-candidato.json
npm run refactor:gate -- --base 05d4acc3aafaa8fff8d03819d29ef4f4ef3089d7
```

El SHA del ejemplo corresponde a esta auditoría. Para verificar otro PR, usar su base real. Comparar rutas y puntajes en `regressions`, no solo la cantidad. Mantener también el control AST independiente.

## Comparación de los PR revisados

| PR                                                             | Commit medido |      Hallazgos absolutos | Regresiones respecto a la base |
| -------------------------------------------------------------- | ------------- | -----------------------: | -----------------------------: |
| [#190](https://github.com/ivan1arriola/Deposito_ART1/pull/190) | `5a22ce3`     |          23, sin cambios |                              0 |
| [#191](https://github.com/ivan1arriola/Deposito_ART1/pull/191) | `95085b9`     |          23, sin cambios |                              0 |
| [#192](https://github.com/ivan1arriola/Deposito_ART1/pull/192) | `704a39c`     | 23, Home baja de 74 a 73 |                              0 |
| [#193](https://github.com/ivan1arriola/Deposito_ART1/pull/193) | `3736623`     |          23, sin cambios |                              0 |
| [#194](https://github.com/ivan1arriola/Deposito_ART1/pull/194) | `bbb0fc3`     |          23, sin cambios |                              0 |

En los cinco candidatos, el modo absoluto salió con código 2 y el comparativo con código 0. Son mediciones de esos commits, no del estado actual de los PR.

## Seguimiento

La reducción de Home continúa por los cortes del plan aprobado, con pruebas de comportamiento antes de mover responsabilidades. Medir tanto el archivo original como el perímetro combinado con los módulos extraídos. Una reducción de LOC no certifica por sí sola que baje el puntaje de riesgo.

El inventario de las demás áreas sirve para priorizar revisiones. No autoriza cambios de arquitectura fuera del plan, reglas de negocio, permisos o datos. Esta auditoría no cambia controles, umbrales, exclusiones ni requisitos de integración.

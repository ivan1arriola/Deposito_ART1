# Calidad lingüística y preservación de texto

Estado: piloto diagnóstico; no sustituye todavía los controles bloqueantes.

| Control                | Alcance                                                    | Estado                           |
| ---------------------- | ---------------------------------------------------------- | -------------------------------- |
| `check:encoding`       | UTF-8, BOM y secuencias sospechosas                        | Activo                           |
| `check:spanish`        | Regla heredada, sin modo de escritura                      | Activo durante la transición     |
| `check:text-integrity` | AST, normalización y eliminación de marcas, inventario JSX | Piloto                           |
| `check:terminology`    | Capitalización aprobada en textos JSX                      | Piloto                           |
| CSpell (manual)        | Documentación con CSpell y diccionario español             | Preparado, instalación pendiente |

## Ejecución

```bash
npm run check:text-integrity:test
npm run check:text-integrity
npm run check:terminology
node scripts/check-text-quality.mjs --out reports/text-quality.json
```

El inventario usa TypeScript ya instalado, no expresiones regulares para simular el parser. Registra ubicación de cada hallazgo y texto JSX directo, atributos visibles seleccionados, condicionales y fragmentos de plantillas. No afirma cubrir texto dinámico, respuestas de API, variables, PDF, HTML externo o traducciones indirectas. El informe JSON se publica como artefacto de CI. No modifica archivos fuente.

La normalización para búsqueda es legítima en `src/lib/spanish-text.ts`. La salida debe preservar los caracteres originales y no sustituir nombres por equivalentes ASCII. Las pruebas de la función de salida cubren NFC, espacios no separables, entradas nulas y nombres con signos.

## Ortografía

La configuración de CSpell usa español e inglés por tratarse de código y documentación técnica, con vocabulario institucional explícito. Referencias: [CSpell](https://cspell.org/docs/Configuration) y [diccionario español](https://www.npmjs.com/package/@cspell/dict-es-es). El diccionario general español no garantiza cobertura regional uruguaya.

No se agrega una dependencia sin lockfile generado y verificado. En un entorno con acceso al registro, instalar versiones revisadas con `npm install --save-dev --save-exact cspell @cspell/dict-es-es`, revisar licencia, seguridad y cambios en el lockfile, y ejecutar:

```bash
npx --no-install cspell --config cspell.json 'docs/**/*.md' 'public/docs/**/*.md'
node scripts/check-text-quality.mjs --corpus | npx --no-install cspell --config cspell.json stdin
```

El corpus solo contiene texto visible extraído; el JSON permite relacionarlo con su ubicación. Los identificadores, rutas y atributos técnicos no se incluyen en el corpus por defecto. Los resultados no son correcciones automáticas ni pruebas gramaticales.

## Criterios para sustituir el control heredado

1. Ejecutar el piloto, revisar hallazgos y registrar la línea base de falsos positivos.
2. Ampliar cobertura de errores de salida y textos indirectos con casos de prueba.
3. Validar instalación reproducible del diccionario y comparar resultados.
4. Aplicar un ratchet por archivo y regla que bloquee regresiones nuevas, no deuda histórica.
5. Retirar el control antiguo únicamente tras aprobación de la cobertura equivalente.

No se reduce la cobertura, no se alteran identificadores, rutas, datos ni contratos de API. La política existente de escapes Unicode requiere una revisión específica; se conserva mientras se mide su impacto.

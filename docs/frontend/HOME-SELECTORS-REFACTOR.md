# Descomposición de Home por funcionalidades

Base: `9c2dffc30951137c133da698a8658a54e2901c3f`.

## Incremento actual

Medición física de `src/app/page.tsx` (líneas con o sin contenido, sin contar un separador final): 6889 antes, 5658 después de las extracciones. Reducción de 1231 líneas (17,87 %). No equivale a eliminar todas esas líneas del repositorio: los módulos, contratos y pruebas tienen su propio coste.

- Selectores de equipos y personal; proyecciones de fichas compartidas con la API, conservando diferencias de identificación y responsabilidad.
- Funcionalidad de hojas de entrega: controlador React de PDF, estado y cálculo de progreso, transporte de descarga, controlador React de correo, solicitud HTTP, notificaciones, inicio, seguimiento y cancelación.
- Proyección de auditoría: filtros de entidades y usuarios, paginación segura y pruebas de caracterización. Se preservan los estados de filtro y los efectos de paginación en Home.
- Catálogos de referencia: estado y operaciones de grados y baterías, con pruebas de permisos, confirmación y errores de escritura.
- Los controladores de PDF y correo tienen responsabilidades y contratos independientes; no se sustituye Home por un único hook de miles de líneas.
- Pruebas sintéticas de contratos, errores HTTP, temporizadores, progreso, descarga y composición sin sesión. No se usan datos productivos.

## Dirección objetivo

Home debe quedar por debajo de 500 LOC, con navegación y composición. Migrar verticalmente catálogo, personal, registros, stock, préstamos, auditoría y sesión a módulos de funcionalidad; desacoplar progresivamente overlays y router. Cada incremento conserva las rutas hash existentes y su historial hasta que una migración de rutas reales esté caracterizada. No trasladar el monolito a un componente, proveedor de contexto o hook.

Los límites actuales de arquitectura y complejidad, duplicación, cobertura diferencial y accesibilidad siguen vigentes. El tamaño físico no es por sí solo un criterio de aceptación. El CI y una revisión independiente son obligatorios antes de integrar.

## Línea base de mantenimiento en v7.4.1

Referencia: `main` en `5fda6493a1f8dac45320821cceb72984ca31c81b`. Archivo medido: `src/app/page.tsx`, objeto Git `486138647e3cd81d7411df0fcd08d297a47b3d8c`. Las métricas corresponden a esta instantánea, no a un objetivo.

- Tamaño: 5658 líneas físicas y 5338 no vacías. La función más larga abarca 5424 líneas, incluidas las funciones anidadas.
- Complejidad: 99 es el máximo aproximado por función del analizador AST de `scripts/check-antipatterns.mjs` sobre TypeScript 5.9.3. Ese indicador cuenta ramas y operadores de cortocircuito; no equivale a una medición independiente de complejidad ciclomática. El anidamiento máximo medido es 4.
- Acoplamiento: 54 declaraciones de importación y 53 especificadores distintos. Los límites de composición pasan 139 props explícitas a `ConfigViews`, 214 a `HomeViewRouter` y 80 a `HomeOverlaysLayer` (433 en total, sin expandir propagaciones de objetos). Son indicadores locales, no un recuento de aristas transitivas.
- Estado: 87 llamadas a `useState` y 31 a `useEffect` en el archivo completo.
- Cobertura focalizada de `src/app/page.tsx` en la prueba de composición sin sesión: 22,50 % de líneas, 10,65 % de ramas, 15,26 % de funciones y 22,88 % de sentencias. La prueba pasó; la ejecución salió con estado 1 al comparar ese perímetro con el umbral del 90 %. No es la cobertura de toda la suite. La configuración habitual limita `coverage.include` a `src/lib/*.ts`; su umbral no acredita cobertura de Home. Existen pruebas separadas de navegación, login, portal y confirmaciones.

Para repetir el diagnóstico sin cambiar la configuración:

```bash
npx vitest run tests/app/home-composition.test.tsx --coverage.enabled --coverage.include=src/app/page.tsx --coverage.reporter=text
```

Para comparar incrementos, fijar el SHA y medir el mismo perímetro: Home más los módulos extraídos. Obtener LOC del contenido versionado, repetir `inspect` del analizador AST con la versión del lockfile y contar dependencias externas al perímetro. Pasar el análisis habitual de dependencias con `npm run dep:check`. Medir cobertura focalizada sobre el perímetro con datos sintéticos y reportar líneas, ramas, funciones y sentencias, sin reducir el alcance ni los umbrales del control existente.

### Secuencia y riesgos

1. Registrar esta línea base. A continuación, caracterizar cierre y cambio de sesión, navegación inicial por hash, historial y resets antes de extraer la composición. Verificar que esos flujos no agregan escrituras.
2. Extraer por funcionalidad manteniendo los contratos y el comportamiento. Volver a medir Home y los módulos extraídos en el mismo incremento.
3. Recuperar y verificar `refactor:gate` en un PR de CI separado. En esta base, `scripts/refactor-metrics.mjs` es un archivo vacío (objeto Git `e69de29bb2d1d6434b8b29ae775ad8c2e48c5391`, desde `ef445d1d22ba4b3178fea4281e2de597db98f145`). Por ello, su ejecución exitosa no prueba riesgo bajo. El analizador AST `check-antipatterns.mjs` es un control distinto y compara regresiones contra la base. Este incremento documental no modifica ninguno.

### Contrato de la navegación en la sesión de sistema

Antes de extraer la composición, se caracteriza el límite entre el menú lateral, la barra móvil y el contenido principal. El lateral de escritorio y el único `main` son hermanos; la barra móvil va dentro de `main`. La barra abre el menú móvil, que se renderiza fuera de `main` y conserva su cierre. La próxima extracción no debe interponer contenedores, mover la búsqueda global dentro de `main` ni cambiar la navegación por hash, las referencias o los permisos.

`npx vitest run tests/app/home-navigation-shell.test.tsx` usa una cuenta sintética y no consulta servicios reales. Mover localmente la barra móvil fuera de `main` hace fallar la prueba; al restaurar el marcado vuelve a aprobar. Esta prueba no sustituye la verificación visual por tamaño de pantalla ni cambia la cobertura exigida por CI.

### Extracción de la estructura de navegación

`HomeNavigationShell` compone lateral, barra móvil, contenido principal y buscador; Home sigue siendo dueño del estado, las referencias y las acciones. La barra móvil reutiliza las acciones de navegación y búsqueda del lateral. No cambian las clases, la jerarquía del DOM, el orden de foco del buscador, los destinos ni los permisos.

Medición sobre `main` v7.4.7: Home pasa de 5.658 a 5.648 líneas físicas, de 5.338 a 5.330 no vacías y de 54 a 52 declaraciones de importación. El componente agregado tiene 38 líneas físicas; ambos archivos suman 5.686. El perímetro mantiene 53 destinos directos únicos externos. La complejidad heurística de Home permanece en 523 y su puntaje de riesgo baja de 74 a 73; el control absoluto continúa fallando por los 23 hallazgos heredados.

La prueba de composición también verifica apertura, foco y cierre del buscador sin cambiar el hash; la suite focalizada cubre el 100 % de las líneas del componente nuevo, no de todo Home. Se consultó la [guía de composición de Next.js](https://nextjs.org/docs/app/getting-started/server-and-client-components); la CLI de Modern Web Guidance no está instalada en el entorno de verificación. Este corte no añade APIs ni dependencias del navegador y conserva el marcado y la degradación existentes. Sigue pendiente confirmar la experiencia visual en navegador.

## Plataforma web

Referencias para verificación: [Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance/) y documentación MDN de [URL.createObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static) y [URL.revokeObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static). Se conservan Fetch, temporizadores y Blob URL existentes, sin nuevas dependencias ni APIs experimentales. No se introducen estilos ni cambios de navegación. La descarga sigue liberando la URL temporal tras iniciar la descarga. Se conserva el manejo de errores previo. La CLI MWG y la verificación de la matriz completa de navegadores no están disponibles en este entorno; pendientes de ejecución en CI y revisión visual.

## Reversión

Revertir los commits de la rama en orden inverso restituye la composición previa. No hay migración de base de datos ni cambios de permisos.

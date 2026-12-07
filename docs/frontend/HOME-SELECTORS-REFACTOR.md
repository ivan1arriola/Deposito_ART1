# Descomposición de Home por funcionalidades

Base: `9c2dffc30951137c133da698a8658a54e2901c3f`.

## Incremento actual

Medición física de `src/app/page.tsx` (líneas con o sin contenido, sin contar un separador final): 6889 antes, 5849 después de las extracciones iniciales. Reducción de 1040 líneas (15,10 %). No equivale a eliminar todas esas líneas del repositorio: los módulos, contratos y pruebas tienen su propio coste.

- Selectores de equipos y personal; proyecciones de fichas compartidas con la API, conservando diferencias de identificación y responsabilidad.
- Funcionalidad de hojas de entrega: controlador React de PDF, estado y cálculo de progreso, transporte de descarga, controlador React de correo, solicitud HTTP, notificaciones, inicio, seguimiento y cancelación.
- Los controladores de PDF y correo tienen responsabilidades y contratos independientes; no se sustituye Home por un único hook de miles de líneas.
- Pruebas sintéticas de contratos, errores HTTP, temporizadores, progreso, descarga y composición sin sesión. No se usan datos productivos.

## Dirección objetivo

Home debe quedar por debajo de 500 LOC, con navegación y composición. Migrar verticalmente catálogo, personal, registros, stock, préstamos, auditoría y sesión a módulos de funcionalidad; desacoplar progresivamente overlays y router. Cada incremento conserva las rutas hash existentes y su historial hasta que una migración de rutas reales esté caracterizada. No trasladar el monolito a un componente, proveedor de contexto o hook.

Los límites actuales de arquitectura y complejidad, duplicación, cobertura diferencial y accesibilidad siguen vigentes. El tamaño físico no es por sí solo un criterio de aceptación. El CI y una revisión independiente son obligatorios antes de integrar.

## Plataforma web

Consultada la guía [JavaScript de Modern Web Guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/js/js) y las referencias MDN de [URL.createObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static) y [URL.revokeObjectURL](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static). Se conservan Fetch, temporizadores y Blob URL existentes, sin nuevas dependencias ni APIs experimentales. No se introducen estilos ni cambios de navegación. La descarga sigue liberando la URL temporal tras iniciar la descarga. Se conserva el manejo de errores previo. La CLI MWG y la verificación de la matriz completa de navegadores no están disponibles en este entorno; pendientes de ejecución en CI y revisión visual.

## Reversión

Revertir los commits de la rama en orden inverso restituye la composición previa. No hay migración de base de datos ni cambios de permisos.

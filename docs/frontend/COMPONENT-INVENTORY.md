# Inventario de componentes

## Ejecución reproducible

Desde la raíz del repositorio:

```bash
npm run components:scan:test
npm run components:scan -- --out reports/components.json
```

El informe examina los archivos TS y TSX rastreados por Git, salvo código generado. Incluye todos los TSX y los archivos con nombre de hook use seguido de una mayúscula, incluso los ubicados fuera de hooks. Las rutas, configuraciones TSX y renderizadores pueden aparecer como archivos de UI, aunque no todos sean componentes React.

El JSON contiene ruta, líneas no vacías, importaciones y reexportaciones directas resueltas mediante TypeScript, consumidores directos, declaraciones de contratos Props, estados, efectos, llamadas directas a fetch o api, elementos JSX y alertas. No incluye contenido de formularios en ejecución ni datos de la base. La huella del commit identifica HEAD; si el árbol local tiene cambios, el informe refleja también el contenido de trabajo.

Las alertas son orientativas: 250 líneas útiles por TSX, 200 por hook, 8 estados, 4 efectos y 15 miembros declarados por contrato Props. No son equivalentes al control de antipatrones existente. La medición de propiedades no expande intersecciones, herencia, tipos importados ni parámetros en línea. Las referencias son por archivo y no equivalen a instancias, renderizados o consumidores transitivos. Las llamadas indirectas y los imports dinámicos no se cuentan.

La comparación de JSX identifica fragmentos largos con texto igual tras normalizar espacios. La comparación de estilos identifica cadenas literales de seis o más clases iguales. Solo se reportan grupos presentes en varios archivos, con rutas y números de línea; no se publican los fragmentos. Son candidatos a revisión humana, no evidencia de equivalencia semántica. No detectan toda duplicación estructural, estilos dinámicos ni copias con nombres diferentes.

CI publica un resumen y el JSON descargable como artifact component-inventory. La deuda existente no produce fallo; errores de ejecución o pruebas del escáner sí. El informe no sustituye accesibilidad, pruebas visuales ni perfilado de React.

## Diagnóstico inicial

Base revisada: c1512af. La búsqueda previa identificó al menos 139 archivos, sin enumeración recursiva certificada. Los puntos críticos son page.tsx, ConfigViews, StockView, FormulariosPrestamosView, AsignacionRecintoEditorView y useHomeData. El escáner permitirá sustituir esa estimación por un inventario generado desde el árbol de trabajo.

El 90 % de cobertura vigente solo incluye src/lib/*.ts y no certifica cobertura de componentes, hooks ni rutas API. La ampliación por capas es una tarea independiente.

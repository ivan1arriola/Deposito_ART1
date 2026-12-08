# Calidad y estrategia de pruebas

## Gates vigentes

TypeScript estricto, ESLint sin advertencias, Prettier, Dependency Cruiser, Knip, integridad UTF-8 y español, refactor:gate, higiene de seguridad, Vitest y cobertura según configuración. CI estricto también ejecuta el gate AST de antipatrones. Browser CI ejecuta Playwright con accesibilidad y PDF. La presencia de un workflow no acredita que esté verde ni que sea requerido por protección de rama.

La cobertura del 90 % vigente aplica a src/lib/*.ts con exclusiones, no a toda la aplicación. No reducir ese umbral. Ampliar por capas con mediciones y ratchet, sin confundir porcentaje con eficacia.

## Calidad lingüística

La integridad UTF-8 y el control heredado de español siguen siendo bloqueantes mientras se valida el piloto AST. Se retira la corrección automática por riesgo de modificar contratos técnicos. El inventario de texto visible, integridad y terminología es diagnóstico; consultar [la política lingüística](TEXT-QUALITY.md) para alcance, pruebas y transición. CSpell requiere una instalación reproducible antes de activarse en CI.

## Pirámide

Dominio: pruebas puras de reglas e invariantes. Aplicación: casos de uso, fallos y contratos de puertos. API: validación, permisos, errores y DTO. Persistencia: PostgreSQL desechable, constraints, transacciones, rollback y concurrencia. UI: comportamiento accesible y estados. E2E: flujos críticos, navegación, impresión y regresiones. Los mocks no acreditan integridad de una base real.

## Antipatrones

El gate existente mide por archivo líneas no vacías (500), imports (30), useState (12), useEffect (8), función más larga (100), complejidad aproximada (20), anidamiento (4), catch vacío (0) y as never (0). Compara con la rama base. Son indicadores, no pruebas de diseño correcto. No eludirlos dividiendo archivos artificialmente o desplazando estados.

Objetivos futuros: complejidad cognitiva, duplicación, dependencias entre capas, consultas N+1, promesas sin gestionar, cobertura por capa y mutation testing crítico. Introducir cada gate con pruebas del analizador, excepciones justificadas y diagnóstico reproducible. No afirmar que herramientas propuestas ya están instaladas.

## Evidencia

Cada PR registra comandos reales, resultados, riesgos y pruebas no ejecutadas. Para UI incluir evidencia responsive 320/768/1024/1440 y teclado según Design System. Para SQL incluir equivalencia y plan. Para migraciones, convergencia y recuperación. No fusionar cambios con fallos sin resolución y aprobación explícita de excepciones.

## Control de riesgo de refactorización

`npm run refactor:scan` genera un inventario con la puntuación histórica de riesgo; no reemplaza el control AST de antipatrones ni el análisis de dependencias. `npm run refactor:gate` sin base conserva el modo absoluto y falla si encuentra riesgo alto o crítico.

CI ejecuta `npm run refactor:gate -- --base <SHA>` contra la base real del PR o del push. Informa toda la deuda existente y bloquea archivos nuevos de riesgo alto o crítico, o archivos cuyo riesgo aumenta hasta esos niveles. Los puntajes históricos y el alcance del escaneo se conservan. No hay excepciones por archivo ni lista de exclusiones nuevas. Una base inválida o un escaneo vacío son errores, no éxitos. Las pruebas del control se ejecutan en un paso independiente y verifican tanto aceptación como rechazo.

El script anterior quedó vacío en `ef445d1d22ba4b3178fea4281e2de597db98f145`. La comparación recupera un control efectivo sin ocultar los hallazgos existentes ni modificar la política del control AST separado.

La [línea base del riesgo de refactorización](REFACTOR-RISK-BASELINE.md) registra la medición inicial sobre v7.4.6 y cómo distinguir un hallazgo heredado de una regresión del candidato.

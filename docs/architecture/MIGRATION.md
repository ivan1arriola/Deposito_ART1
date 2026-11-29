# Transición a la arquitectura objetivo

No realizar un big bang. Cada incremento parte del main vigente, revisa cambios concurrentes y actualiza su evidencia. BASELINE.md conserva la auditoría histórica.

## Secuencia

1. Protección: caracterización de contratos, mediciones reales de cobertura y dependencias, PostgreSQL desechable.
2. Normas y gates: manual, ADR, pruebas del analizador y reglas de fronteras verificables.
3. Inventario: cálculo canónico, equivalencia API/impresión, concurrencia y SQL medido.
4. Backend: extraer comandos y consultas de registros, préstamos, asignaciones, artículos y equipos; mantener API.
5. Frontend: extraer funciones puras, confirmaciones, filtros, catálogos, usuarios y documentos antes de módulos críticos. Mover propiedad del estado a cada feature; no crear God Hooks.
6. Rutas: migrar vistas gradualmente, manteniendo menú y contratos de navegación.
7. Diseño: aplicar tokens y componentes normativos por pantalla con pruebas visuales.
8. Operación: observabilidad, trabajos, migraciones reproducibles y recuperación.

## Reglas de salida

Cada extracción conserva comportamiento observable y pasa pruebas existentes y nuevas. Medir líneas y acoplamiento antes/después; una disminución de líneas no basta. No incorporar nuevas bibliotecas sin ADR o justificación revisada. Separar cambios de comportamiento de refactors y aprobar cambios de seguridad o datos.

## Seguimiento

El PR #39 formalizó diseño, #40 caracterización inicial y #41 gate de antipatrones; están integrados en la referencia de partida. #42 propone benchmark SQL y se mantiene separado. Verificar estado actual antes de continuar. Registrar avances mediante PR y evidencia, no por porcentajes ficticios.

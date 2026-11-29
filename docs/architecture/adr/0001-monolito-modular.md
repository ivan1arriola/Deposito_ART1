# ADR 0001 — Monolito modular orientado al dominio

Estado: propuesto para aprobación junto con el manual de ingeniería.

## Contexto

La aplicación usa Next.js, React, Prisma y PostgreSQL. El repositorio posee una interfaz central extensa y rutas con responsabilidades acumuladas. Se requiere evolución sin alterar contratos existentes ni incrementar infraestructura innecesariamente.

## Decisión

Mantener un monolito modular. Separar features de UI, dominio, casos de uso, adaptadores y composición. Aplicar inversión de dependencias en límites que aporten valor. Usar contratos públicos y migración incremental con pruebas de caracterización.

## Alternativas

- Reescritura completa: alto riesgo de regresión y pérdida de comportamiento.
- Microservicios: añade redes, consistencia distribuida y despliegues sin beneficio demostrado.
- Organización solo por tipo de archivo: facilita búsquedas locales, pero dispersa responsabilidades de dominio.

## Consecuencias

Se mantienen compatibilidad y transacciones locales. La migración exige disciplina de límites, pruebas y coordinación de módulos. No introducir capas vacías. Revisar la decisión si aparecen necesidades de aislamiento o escalado medidas.

## Verificación

Contratos preservados, dependencias acíclicas, reducción de hotspots, pruebas de dominio y de integración, CI verificado. No confundir aceptación del ADR con implementación completa.

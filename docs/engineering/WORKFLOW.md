# Convenciones y flujo de ingeniería

Leer AGENTS.md, agent.md y la norma aplicable antes de modificar código. El flujo de roles existente permanece vigente.

## Desarrollo

Ramas y PR acotados por responsabilidad. Evitar mezclar corrección funcional, cambio visual, refactor y migración salvo dependencia documentada. TypeScript estricto, nombres coherentes con el dominio en español, funciones explícitas y tipos seguros. Mantener las convenciones de archivos existentes mientras se migra. No introducir dependencias sin justificar beneficio, licencia, mantenimiento y coste.

Documentar contratos de módulos y endpoints nuevos o modificados. Actualizar documentación en el mismo PR. Registrar ADR para cambios de arquitectura, dependencias transversales, esquema, política de permisos y contratos incompatibles.

## Revisión

El implementador no debe ser el único verificador. Revisar diff, callers, pruebas, autorización, errores, efectos secundarios, datos y compatibilidad. Ejecutar gates y registrar evidencia real. Los agentes no deben cambiar production, secretos ni datos sin autorización expresa.

## Definición de terminado

- Criterios funcionales y no funcionales comprobados.
- Contratos y documentación actualizados.
- Pruebas nuevas o ajustadas; resultados de CI verificados.
- Sin regresión de seguridad, integridad, accesibilidad ni deuda fuera de excepciones aprobadas.
- Plan de despliegue y rollback cuando corresponda.

Las excepciones deben tener alcance, motivo, aprobación y criterio de retirada. No modificar un gate para conseguir artificialmente un resultado verde.

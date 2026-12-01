# Operaciones y despliegue

## Entornos

Desarrollo local, CI con datos sintéticos, entorno de validación cuando esté disponible y producción separados. Instalar desde lockfile con npm ci, generar Prisma y ejecutar qa:strict y E2E según alcance. CI actual usa Node 24; alinear entorno de desarrollo con esa versión. No utilizar credenciales ni datos productivos para tests.

## Despliegue

Verificar commit, artefacto, variables necesarias sin mostrar sus valores, compatibilidad del esquema, gates y autorización de despliegue. Aplicar cambios de esquema por procedimiento aprobado antes o después de la app según compatibilidad. No asumir que un PR verde equivale a despliegue sano. Comprobar sesión, permisos, lectura de inventario, generación documental y estado de dependencias con operaciones no destructivas.

## Observabilidad

Objetivo: logs estructurados con requestId, ruta, resultado, duración y categoría de error; no cuerpos ni parámetros sensibles. Medir latencia, errores, saturación de conexiones, consultas y trabajos pendientes. Alertas accionables con responsable y criterio de cierre. No asumir que estas métricas existen ya.

## Incidentes y recuperación

Identificar alcance y última versión sana, preservar evidencia, evitar escrituras de diagnóstico. Si procede, rollback de aplicación compatible con esquema; nunca restaurar datos sobre producción sin aprobación. Las copias deben tener retención y acceso definidos por la institución y pruebas de restauración en entorno aislado. RPO/RTO y responsables se acuerdan con el cliente; no inventar valores.

Registrar incidente, impacto, causa, solución, pruebas y acciones preventivas. Verificar resultado en producción con autorización y sin revelar información operativa.

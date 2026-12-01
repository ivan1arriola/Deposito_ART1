# Plan integral de normalización UI/UX

## Objetivos y restricciones

Aplicar el Design System v1.1 de forma uniforme, reutilizar componentes canónicos y mejorar tareas operativas. No introducir una nueva identidad, cambiar permisos, reglas de negocio, cálculos, contenido documental ni esquema de datos. El issue #64 queda separado y exige auditoría de PostgreSQL real antes de implementar cambios. Mantener el menú aprobado y #33 pospuesto.

## Fases y criterios de salida

| Fase | Entrega               | Criterio verificable                                                                      | Backlog relacionado |
| ---- | --------------------- | ----------------------------------------------------------------------------------------- | ------------------- |
| 01   | Inventario y baseline | Catálogo de rutas, estados y desviaciones; reporte reproducible                           | #32, #35            |
| 02   | Tokens                | Alias heredados inventariados y migrados por consumidores; contraste efectivo comprobado  | #32                 |
| 03   | Primitivas            | Botones, campos, estados y variantes compartidas                                          | #29, #32            |
| 04   | Plantillas            | Encabezados y layouts de listado, detalle, formulario, reporte, dashboard y configuración | #32                 |
| 05   | Formularios           | Etiquetas, errores, borradores, confirmación y guardado explícito                         | #25, #34            |
| 06   | Diálogos              | Base Radix compartida; foco, Escape y cierre accidental probados                          | #32, #35            |
| 07   | Tablas y filtros      | Encabezados semánticos, orden, filtros, paginación y estados                              | #24                 |
| 08   | Personal              | Listados, perfiles y altas coherentes; preservar navegación y permisos                    | #32                 |
| 09   | Inventario            | Categorías completas, diferencias explícitas, SIE con guardado deliberado                 | #19, #23, #24, #27  |
| 10   | Movimientos           | Préstamos, devoluciones y asignaciones con selectores compartidos                         | #14–#18, #34, #45   |
| 11   | Complementarios       | Etiquetado, tallas, configuración, dashboard, recordatorios y acceso                      | #31, #32            |
| 12   | Responsive            | 320/768/1024/1440 px, teclado, texto al 200 % y sin pérdida de función                    | #13, #21, #26, #30  |
| 13   | Impresión             | Paridad de datos, categorías, filtros y documentos A4                                     | #19, #28, #45       |
| 14   | Gobernanza            | Baseline revisada, regresión visual y gates verificados                                   | #35                 |

Los criterios funcionales de incidencias existentes se validan antes de cerrar cada issue; no se consideran resueltos por cambiar estilos. Priorizar en paralelo cualquier defecto que comprometa inventario o documentos, sin esperar a completar todas las fases visuales.

## Entrega por PR

Cada PR identifica pantalla y tarea, componentes reutilizados, estados, permisos, resoluciones, prueba de teclado y evidencia visual. Para pantallas imprimibles, agregar verificación A4 y paridad de datos. No sustituir error por cero. Registrar excepciones con motivo, alcance, responsable y criterio de retirada. CI verde antes de integrar. No desactivar controles por deuda previa; introducir reglas nuevas mediante baseline y revisión explícita.

## Indicadores

Medir proporción de pantallas verificadas sobre inventario completo, controles comunes que usan componentes canónicos, desviaciones nuevas, flujos críticos cubiertos, incidencias críticas de accesibilidad y discrepancias documentales. Metas: 100 % de pantallas y flujos críticos verificados, cero nuevas desviaciones no autorizadas y cero discrepancias conocidas. No declarar los objetivos alcanzados sin evidencia.

Este plan complementa [el plan de migración frontend](../frontend/MIGRATION-PLAN.md), sin duplicar su trabajo.

## Propuestas pendientes de autorización

El [rediseño del asistente del depósito](REMINDER-ASSISTANT-PROPOSAL.md) documenta la eliminación propuesta de la superposición del soldado en escritorio. Está relacionado con las fases 06, 11, 12 y 14. No autoriza implementación ni modifica el estado de las fases.

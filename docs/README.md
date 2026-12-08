# Manual de ingeniería de Depósito ART1

Versión normativa propuesta 1.0. Referencia de partida: main a3e156eda4fad41e2cdbed851bfe6c44b90162cf. Los documentos describen la arquitectura objetivo, no certifican su implementación. El código existente se migra por incrementos.

## Índice normativo

- [Manual de usuario](../public/docs/manual-usuario-final.md): guía de acceso y operación cotidiana. El PDF publicado se genera con `npm run docs:manual`.
- [Documentación técnica](technical/DOCUMENTACION-TECNICA.md): arquitectura implementada, módulos, permisos, modelo de datos y diagramas.
- [Arquitectura](architecture/ARCHITECTURE.md): contexto, estructura y límites.
- [Capas](architecture/LAYERS.md): responsabilidades y dependencias.
- [Dominio](architecture/DOMAIN.md): vocabulario, propietarios e invariantes.
- [API](api/STANDARD.md): contratos HTTP, validación y compatibilidad.
- [Catálogo API](api/CATALOG.md): inventario de familias de rutas.
- [Frontend](frontend/STANDARD.md): rutas, estado y composición.
- [Diseño](design/DESIGN-SYSTEM.md): identidad visual obligatoria, ya existente.
- [Datos](data/STANDARD.md): persistencia, SQL, integridad y migraciones.
- [Seguridad](security/STANDARD.md): identidad, privacidad y permisos.
- [Documentos](documents/STANDARD.md): impresión y exportaciones.
- [Calidad](quality/STANDARD.md): pruebas, antipatrones y gates.
- [Operaciones](operations/RUNBOOK.md): despliegue, observabilidad y recuperación.
- [Contribución](engineering/WORKFLOW.md): convenciones y proceso de cambios.
- [Decisiones](architecture/adr/0001-monolito-modular.md): registro de decisión de arquitectura (ADR) inicial.
- [Formatos del reporte auxiliar](architecture/adr/0002-formatos-reporte-auxiliar.md): límite entre la CLI y la presentación, sin modificar CI.
- [Migración](architecture/MIGRATION.md): transición verificable.
- [Línea base histórica](architecture/BASELINE.md): evidencia de auditoría anterior.

## Interpretación

DEBE y NO DEBE indican requisitos para código nuevo o modificado; DEBERÍA admite excepción motivada y revisada. Las normas no autorizan cambios de permisos, comportamiento funcional, esquema ni datos productivos. Si una norma contradice un contrato existente, preservar el contrato y registrar una decisión antes de modificarlo. Las propuestas de herramientas no son dependencias aprobadas.

Cada cambio debe enlazar la norma aplicable y actualizar los documentos afectados. Las decisiones transversales se registran como ADR; las excepciones incluyen alcance, razón, responsable y criterio de retirada. No editar métricas históricas para ocultar deuda. AGENTS.md establece las instrucciones para agentes y agent.md conserva la metodología operativa.

## Informes técnicos

- [Estado y normalización de la base de datos (PDF)](data/Informe-auditoria-PostgreSQL-Deposito-ART1.pdf) (29 de noviembre de 2026). Auditoría de PostgreSQL y propuesta de normalización del issue #64.

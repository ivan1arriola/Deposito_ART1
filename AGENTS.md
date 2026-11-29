# Instrucciones para Agentes (Gemini 4 & Codex)

Lee y sigue estrictamente la especificación de arquitectura, roles, tiers, reglas del proyecto y gates de verificación definida en [\`agent.md\`](./agent.md).

## Reglas operativas del repositorio

App Next.js 16 / React 19 / TypeScript / Prisma 7. Tratar personal, inventario, préstamos y reportes de impresión como lógica de negocio sensible.

### Antes de editar

- Leer la ruta afectada, sus callers, el esquema Prisma y los tests relacionados.
- Preservar autorización, trazabilidad de auditoría, registros históricos y borrado lógico.
- Nunca modificar datos de base de datos productiva ni ejecutar migraciones sin autorización explícita.
- En reportes de personal activo, excluir registros con \`baja: true\`, manteniendo accesibles las transacciones históricas.
- En todo cambio frontend, leer [Modern Web Guidance](./docs/frontend/MODERN-WEB-GUIDANCE.md), consultar las guías upstream pertinentes y documentar compatibilidad, fallback y evidencia. Esta norma complementa —no sustituye— el estándar frontend y el Design System.

### Verificación y dependencias

- Instalar exactamente desde lockfile en CI: \`npm ci\`.
- Generar cliente Prisma: \`npm run prisma:generate\`.
- Ejecutar la batería estricta: \`npm run qa:strict\` (\`typecheck\`, \`lint\`, \`format:check\`, \`dep:check\`, \`knip\`, \`check:encoding\`, \`check:spanish\`, \`refactor:gate\`, \`check:security\` y \`npx vitest run --coverage\`).
- Mantener sincronizados \`package.json\` y \`package-lock.json\` y no commitear credenciales ni código generado de Prisma.

## Norma de identidad visual y UX

Antes de editar cualquier interfaz, estilo, componente o reporte imprimible, leer y respetar [Depósito ART1 Design System v1.0](./docs/design/DESIGN-SYSTEM.md). Es obligatorio preservar el fondo verde militar, la jerarquía cromática, los tokens semánticos, la escala tipográfica, los estados accesibles y los ítems actuales de navegación. No introducir excepciones ni cambiar la identidad sin aprobación explícita. Incluir evidencia y verificaciones UI/UX en el PR según la norma. Migrar legado progresivamente sin alterar lógica de negocio ni permisos.

## Manual de ingeniería

Leer [docs/README.md](./docs/README.md) y las normas aplicables antes de iniciar cualquier cambio. La arquitectura objetivo, capas, contratos API, frontend, datos, seguridad, documentos, calidad y operación son requisitos para código nuevo o modificado una vez integrado el manual. Preservar contratos existentes y migrar de forma incremental; las excepciones requieren justificación y aprobación. No confundir la arquitectura objetivo con el estado actual ni declarar controles activos sin evidencia. Actualizar documentación y ADR junto con el código afectado.

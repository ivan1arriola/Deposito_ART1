# Controles automáticos de diseño

Los controles de calidad existentes permanecen intactos. Se agregan dos pasos independientes a Strict Quality Gates.

- **Regresiones visuales:** el diagnóstico existente compara ocurrencias por archivo, regla y token con el SHA base del PR. Un aumento falla; la deuda existente puede disminuir sin bloquear archivos que no la incrementen. Alcance inicial: componentes interactivos bajo src/components y src/app/components; se excluyen las plantillas de impresión porque tienen otra especificación. No es una auditoría de CSS calculado, y los literales se analizan como candidatos. Un movimiento entre archivos puede requerir migrar estilos en vez de trasladar deuda.
- **Contrato de tokens:** verifica los valores de la paleta, colores semánticos, alias, radios y escala tipográfica aprobados en globals.css, y calcula 18 pares de contraste reales de tokens opacos. Rechaza declaraciones duplicadas, ciclos y cambios de contrato. No certifica contrastes con transparencias, fondos variables, ni estados del navegador.

Ejecutar localmente `npm run design:scan:test`, `node scripts/design-conformance.mjs --gate <SHA-base>` y `npm run design:contract`. El inventario continúa disponible como artefacto, aunque falle un control posterior.

Los cambios de identidad requieren aprobación explícita y actualización coordinada de la especificación y el contrato. No se modifica la cobertura, las pruebas existentes ni la configuración de Prisma.

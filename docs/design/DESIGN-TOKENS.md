# Tokens semánticos de interfaz

## Migración controlada

Se adopta la identidad visual v1.3.0 aprobada en [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md). La escala tipográfica legada de Tailwind no coincide con la escala institucional: modificarla globalmente afectaría pantallas y documentos todavía no auditados. Por ello se introducen utilidades semánticas opt-in para los componentes migrados, definidas en globals.css.

| Utilidad     | Tamaño         | Interlineado |
| ------------ | -------------- | ------------ |
| text-ui-aux  | 0.8 rem        | 1.5          |
| text-ui-base | 1 rem          | 1.5          |
| text-ui-h4   | 1.25 rem       | 1.3          |
| text-ui-h3   | 1.5625 rem     | 1.2          |
| text-ui-h2   | 1.953125 rem   | 1.15         |
| text-ui-h1   | 2.44140625 rem | 1.1          |

Los tokens military-control-border, military-focus y military-on-action representan respectivamente borde interactivo, foco sobre fondo claro y texto blanco sobre acción. No usar el borde decorativo como límite único de un campo. Los componentes Button, Input, Select, FormField y CatalogCreateLayout adoptan estas utilidades. Button conserva sus variantes y semántica nativa.

El foco sobre superficies oscuras conserva el dorado en navegación. Se neutralizan los fondos y bordes base de controles legados; se preservan la paleta del escudo, los formatos imprimibles y la navegación. Los alias heredados se migrarán por consumidor y solo se retirarán después de verificar sus referencias, contraste y comportamiento.

## Estado de carga de Button

La propiedad `busy` comunica la operación mediante `aria-busy` y deshabilita el botón nativo mientras la operación está en curso. El consumidor conserva la etiqueta de progreso y su validación mediante `disabled`. No modifica el tipo de botón ni la semántica de envío; no sustituye la protección de concurrencia del servidor.

## Validación de campos

Input y Select comparten los tokens de error cuando `aria-invalid` es verdadero. FormField puede presentar un mensaje fuera de la etiqueta para preservar el nombre accesible del control. El consumidor asigna el mismo identificador del mensaje a `aria-describedby` y establece `aria-invalid` según su validación. Se preserva la responsabilidad de negocio en cada vista.

La cédula conserva el validador uruguayo existente y la comprobación de duplicados. El campo distingue la ayuda de formato, el error de validez y el mensaje de duplicado sin recalcular la validación en la capa visual.

## Texto multilínea

Textarea reutiliza los estilos de Input y Select, permite redimensionar verticalmente y conserva las propiedades nativas, incluyendo rows, disabled y aria-invalid. La migración inicial abarca observaciones de personal y comentarios de ingreso de artículos, sin cambiar valores, eventos ni persistencia.

## Casillas de selección

Checkbox conserva el input nativo, el evento de cambio y las propiedades checked y disabled. Usa el acento militar y foco visible. Las etiquetas de los primeros consumidores ofrecen un área de activación de al menos 44 px de altura. No se reemplazan interruptores ni se introduce Radio sin un consumidor real.

## Estados de operación

StateMessage presenta mensajes vacíos informativos y errores con los tokens institucionales. Solo los errores usan role alert; las vistas conservan las decisiones de carga, reintento y recuperación. LoadingInline mantiene su región de estado y el indicador existente respeta la preferencia de movimiento reducido. La migración piloto no altera los estados de impresión ni el bloqueo de los diálogos.

## Actualización de resúmenes

SummaryRefreshButton combina Button y LoadingInline para las vistas de equipos y talles. Conserva la etiqueta inicial y la acción de actualización, bloquea nuevas activaciones mientras el consumidor indica carga y utiliza los tokens de acción existentes. El estado remoto sigue siendo responsabilidad de la vista; no se introduce una nueva API del navegador.

## Encabezados de pantalla

ScreenHeader comparte el encabezado de nivel 2, descripción y acciones opcionales de las altas de catálogo y los resúmenes de equipos y talles. El encabezado se adapta de columna a fila y mantiene el orden del DOM. El contenedor de pantalla conserva la responsabilidad de definir bordes y espacios; las reglas de negocio y los datos permanecen en cada vista.

## Errores en operaciones

StateMessage se reutiliza para errores de carga y guardado de asignaciones y para la edición de préstamos. Se conserva la región de alerta existente y se aplican tokens semánticos. Los estados de anulación, el reintento del dashboard y las notificaciones toast mantienen sus contratos hasta una revisión específica.

## Diálogos

ModalFrame utiliza el componente Dialog basado en Radix para aportar semántica modal, aislamiento del foco, restauración del foco al cerrar y una capa visual coherente con la superficie militar. Cada instancia debe incluir ModalFrame.Title visible y accesible. Se conserva el bloqueo de Escape por defecto de las instancias heredadas; puede habilitarse explícitamente con closeOnEscape. closeOnBackdrop conserva su comportamiento previo. Los diálogos operativos nuevos deben preferir OperationalDialog cuando necesiten estado busy, descripción y control explícito de cierre.

## Verificación

La conformidad de clases y valores no acredita tamaños efectivos ni contraste de estados compuestos. Validar en navegador con teclado y resoluciones de 320, 768, 1024 y 1440 px antes de ampliar la migración.

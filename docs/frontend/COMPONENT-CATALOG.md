# Catálogo de componentes

## Gobernanza

Reutilizar una implementación canónica por responsabilidad. Antes de crear un componente, buscar uno equivalente en el catálogo y en el inventario. Preferir composición, slots tipados y variantes semánticas a decenas de indicadores booleanos. No trasladar toda la lógica de una página a un único hook. Mantener un contrato público principal por archivo cuando el contrato sea compartido o complejo.

Las primitivas no dependen de features, clientes HTTP ni persistencia. Los compuestos reutilizan primitivas; las features poseen reglas, consultas y estado de negocio. Una feature puede consumir la API pública de otra cuando exista una necesidad explícita. No importar implementaciones internas entre features.

Los componentes existentes deben migrarse de forma incremental. No modificar permisos, URLs, comportamiento documental ni estructura del menú lateral por una extracción visual. Respetar el sistema de diseño en docs/design/DESIGN-SYSTEM.md.

## Primitivas

- Dialog, Tooltip, Popover, DropdownMenu y Pagination: conservar las bases existentes en src/components/ui y verificar su conformidad visual.
- Card y Badge: primitivas canónicas en src/components/ui, reexportadas por el índice compartido.
- LoadingSpinner y LoadingInline: conservar las implementaciones compartidas actuales y consolidarlas en la capa UI.
- Button, IconButton, Input, Select, Checkbox y Textarea: candidatos a implementación canónica; no se consideran disponibles hasta su integración.
- SmallActionButton: adaptador de compatibilidad hacia Button; mantiene tonos, iconos y callbacks existentes.
- ModalFrame: migrar progresivamente hacia Dialog, preservando foco, cierre, tamaño y teclado.

## Compuestos

- FormLayout, FormHeader, FormSection, FormField y FormActions: candidatos para las altas de personal, oficiales, equipos, artículos, baterías y rangos.
- DataTable, FilterBar, EmptyState, ErrorState y LoadingState: candidatos para tablas y consultas operativas.
- DateTextInput y DestinatarioSearchSelect: reutilizar y evaluar accesibilidad; no crear una copia por pantalla.
- ConfirmDialog y ActionMenu: mantener un único comportamiento de acciones y confirmación.
- InstitutionalPrintHeader y HojaEntregaCanonicalSheet: referencias existentes de impresión; no mezclar presentación de pantalla con restricciones A4.

## Componentes de dominio

- PersonalActions ya es compartido por la tabla de escritorio y las tarjetas móviles. Mantener ambos diseños y compartir el modelo de presentación.
- PersonalIdentityFields y TallasEditor: candidatos para altas y edición.
- PrestamoList ya existe en formularios-prestamos. Evaluar como lista común con StockView.
- PrestamoReturnDialog y usePrestamoReturn: candidatos para eliminar la devolución duplicada en StockView y FormulariosPrestamosView.
- EquipoSelector, ArticuloSelector y MovimientoItemsEditor: candidatos para movimientos, préstamos y asignaciones. Conservar las reglas de cada operación.

## Criterios de aceptación

Cada componente compartido debe tener consumidores reales, contrato documentado, estados de carga y error cuando correspondan, semántica accesible y pruebas de sus comportamientos. Los estilos deben usar los tokens institucionales. Antes de eliminar una implementación anterior, verificar paridad de permisos, eventos, valores iniciales y respuestas.

# Migración de diálogos operativos

Fase 4 del plan de migración. El primer consumidor de la variante operational de DialogContent es UserPasswordModal. Se conservan la edición controlada y las condiciones de envío. Radix proporciona nombre accesible, captura de foco, Escape y restauración de foco.

La variante usa superficies militares opacas y mantiene el diálogo inferior en móvil y centrado en escritorio. Durante el guardado se bloquea Escape, la interacción exterior y la cancelación para evitar perder el contexto de una operación en curso.

Las pruebas cubren foco inicial y restauración, Escape, cambios de campos, envío y bloqueo durante guardado. No se migran todavía los restantes consumidores de ModalFrame, en particular las confirmaciones destructivas y los diálogos anidados. Su política de cierre y retorno de foco debe caracterizarse antes de cada migración. La confirmación de cambios no guardados es un incremento posterior.

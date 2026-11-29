# Confirmaciones operativas

ConfirmDialogModal usa DialogContent en su variante confirmation. Comparte la geometría y superficie de operational, pero la capa de confirmación (1350 y fondo 1340) se sitúa sobre los diálogos operativos y los menús.

Se conserva el rol alertdialog, el texto y el callback de confirmación, la advertencia destructiva, el foco inicial en cancelar y el retorno al disparador del menú cuando existe. Escape, interacción exterior y botones quedan bloqueados mientras se procesa la acción. Radix gestiona el foco y el cierre por teclado sin un listener global independiente.

Las pruebas caracterizan la confirmación anidada, la acción destructiva, la protección durante el procesamiento y el retorno de foco desde menús (SharedControls). No se alteran las operaciones de negocio ni se eliminan todavía los demás consumidores de ModalFrame. La política de cierre ante cambios no guardados se aborda separadamente.

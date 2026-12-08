# Confirmaciones operativas

ConfirmDialogModal usa DialogContent en su variante confirmation. Comparte la geometría y superficie de operational, pero la capa de confirmación (1350 y fondo 1340) se sitúa sobre los diálogos operativos y los menús.

Se conserva el rol alertdialog, el texto y el callback de confirmación, la advertencia destructiva, el foco inicial en cancelar y el retorno al disparador del menú cuando existe. Escape, interacción exterior y botones quedan bloqueados mientras se procesa la acción. Radix gestiona el foco y el cierre por teclado sin un listener global independiente.

Las pruebas caracterizan la confirmación anidada, la acción destructiva, la protección durante el procesamiento y el retorno de foco desde menús (SharedControls). No se alteran las operaciones de negocio ni se eliminan todavía los demás consumidores de ModalFrame. La política de cierre ante cambios no guardados se aborda separadamente.

## Estado de confirmaciones en Home

`useHomeFeedback` es el contrato de Home para los avisos transitorios y las confirmaciones. Se invoca donde se proyectaban los avisos de estado y conserva el uso de `useStatusToast` con las mismas opciones. El estado de la confirmación y sus funciones quedan dentro del módulo; Home conserva el cierre de sesión, el orden del manejador de Escape y los permisos y acciones de cada pantalla. No se modifica el diálogo visual ni se añade una API del navegador.

La apertura conserva su identidad entre renderizados y toma la acción de cada llamada. La confirmación mantiene las reglas previas: durante una acción se bloquea el cierre normal; si falla, se desbloquea sin descartar el diálogo; el reinicio de sesión limpia el estado sin cancelar la promesa en curso. Se conserva el comportamiento anterior, sin redefinir qué ocurre si llega una nueva apertura mientras otra acción está pendiente.

Home conserva su cantidad de dependencias directas: sustituye la importación de avisos por el contrato de avisos y confirmaciones. `useStatusToast` queda como dependencia transitiva, no desaparece del grafo.

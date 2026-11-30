# Menús de acciones compartidos

DropdownMenu conserva Radix, los eventos de selección, el estado deshabilitado y la gestión del foco entre menús y diálogos. La superficie y el texto usan tokens militares; cada opción tiene altura mínima de 44 px, tipografía base de 1 rem y peso 400. El elemento destacado por teclado o puntero tiene fondo semántico y contorno visible.

ActionMenu hereda la tipografía del menú sin duplicarla en la etiqueta. Los tonos de iconos y las variantes destructivas existentes se mantienen; los disparadores y el menú lateral quedan fuera del alcance.

Las pruebas unitarias verifican clases, roles, selección y opciones deshabilitadas. La validación en navegador debe confirmar tamaño efectivo, contraste compuesto, foco, Escape y comportamiento a 320 px.

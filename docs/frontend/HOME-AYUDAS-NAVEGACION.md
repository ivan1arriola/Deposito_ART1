# Ayudas de la navegación de Inicio

El buscador y los ítems de primer nivel tenían un Tooltip no controlado al contraer el menú y controlado al expandirlo. Radix advierte sobre ese cambio incluso con su versión 1.4.4. Las ayudas permanecen controladas y se cierran al expandir el menú. El disparador conserva su identidad, su nombre accesible y sus acciones; no cambian las rutas, los permisos, los estilos ni los grupos.

La prueba de componentes comprueba foco, cierre, reentrada y continuidad del mismo disparador. La prueba en Chromium mantiene las verificaciones del panel, Escape, restauración del foco y umbral móvil y exige que no reaparezca el aviso. Se conservan los controles de teclado y puntero de [Radix Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip), sin dependencias nuevas ni APIs web experimentales.

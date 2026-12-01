# Buscador global de personal

La variante search de Dialog adopta una superficie militar opaca, radio de diálogo, sombra discreta y texto institucional. Su altura queda limitada al viewport con respaldo de vh y mejora mediante dvh cuando existe soporte. El contenido excedente se desplaza dentro del diálogo con overscroll-behavior: contain.

El buscador conserva su campo nativo y su referencia de foco, búsqueda por cédula o nombre, límite de resultados, selección, limpieza y cierre. Los controles usan los tokens existentes, objetivo táctil de 44 px y escala de 1 rem o 0,8 rem según su función. Se permite que las etiquetas, nombres y mensajes se ajusten al ancho, sin cambiar los resultados ni su orden.

## Modern Web Guidance

Consultada la documentación oficial de [diálogos](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/dialog), [contención del desplazamiento](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/prevent-page-scroll-under-modal-dialog) y [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog). La CLI no se ejecutó en el entorno de edición por conector. Se conserva Radix y su gestión de foco y cierre; no se adopta closedby ni se añaden listeners o dependencias. El fallback vh mantiene un límite de altura si dvh no está disponible.

La prueba unitaria amplía los contratos existentes de foco, Escape, búsqueda, selección y estado vacío. Las clases no acreditan contraste efectivo ni dimensiones reales; verificar además el diálogo abierto a 320, 768, 1024 y 1440 px, texto al 200 % y teclado. La matriz real de navegadores y la evidencia visual específica quedan pendientes.

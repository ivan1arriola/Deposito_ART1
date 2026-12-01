# Panel de recordatorios

El panel de tareas de escritorio y el diálogo inferior móvil utilizan superficies opacas y tokens militares. Los filtros mantienen sus callbacks y exponen el estado seleccionado mediante aria-pressed. Se normalizan tamaños de controles, tipografía, estados de prioridad y campos de carga rápida. La lista permite desplazamiento interno; el panel inferior conserva su límite de altura con respaldo vh y mejora dvh.

Se preservan la selección, orden y cantidades de tareas, fechas, creación, reapertura, cierre y acceso a Configuración. El avatar, el arrastre, las animaciones y las acciones rápidas exteriores quedan fuera de esta intervención para una extracción posterior.

## Modern Web Guidance

Consultadas las guías [Dialog](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-components/dialog) y [contención del desplazamiento](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/prevent-page-scroll-under-modal-dialog). Se mantiene Radix; se aplica contención al panel desplazable sin añadir listeners, dependencias ni controles manuales de desplazamiento de la página. La CLI no se ejecutó en el entorno por conector. Se conserva el comportamiento base con vh.

Las pruebas existentes de creación, filtros y cierre con Escape se amplían con el estado accesible y tokens. Queda pendiente la evidencia visual y de contraste efectivo, teclado y reflow a los anchos normativos; no se acredita conformidad WCAG únicamente con las pruebas de clases.

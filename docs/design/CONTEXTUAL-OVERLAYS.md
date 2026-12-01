# Ayudas contextuales y paneles flotantes

Tooltip conserva Radix y sus contratos de apertura, cierre y descripción accesible. Usa la superficie verde profunda opaca, texto blanco de 0,8 rem, peso 400 y ancho limitado al espacio disponible. No se utiliza para sustituir nombres accesibles de los controles.

Popover conserva sus variantes, portal, posicionamiento y callbacks. La variante navigation mantiene el verde de navegación y la variante default adopta la superficie verde profunda. El panel utiliza la escala base, radio de panel y límites de ancho y alto derivados de Radix. El contenido vertical excedente se desplaza dentro del panel. No cambian destinos, permisos ni estructura de navegación.

## Modern Web Guidance

Se consultaron las guías oficiales [Show a tooltip when hovering](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/interest-triggered-tooltips) y [Viewport-Aware Dropdowns](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/viewport-aware-dropdowns), además de la documentación de [Radix Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip) y [Radix Popover](https://www.radix-ui.com/primitives/docs/components/popover). Se conserva Radix en lugar de incorporar interestfor, CSS Anchor Positioning o polyfills; las dimensiones disponibles se obtienen de variables CSS documentadas, con valores de viewport de respaldo. No se introduce una nueva dependencia ni una API experimental.

Los pares blanco sobre verde profundo y blanco sobre verde de navegación están aprobados por el Design System. La prueba E2E de navegación existente se amplía para verificar superficie, tipografía, desplazamiento interno y límites del panel; mantiene las verificaciones de Escape y restauración del foco. Queda pendiente evidencia visual a los anchos definidos en la norma y validación en la matriz real de navegadores.

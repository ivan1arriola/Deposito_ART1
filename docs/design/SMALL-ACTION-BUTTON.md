# Acciones compactas

SmallActionButton conserva el contrato utilizado en Configuración y observaciones de Personal. La implementación delega la semántica, tamaño, foco, tipografía y estados a Button. Los tonos edit y neutral usan la variante secundaria, delete la destructiva y ok la primaria. Se mantienen los iconos predeterminados, la opción de sustituirlos, className y onClick. No se modifica el orden, visibilidad ni permiso de las acciones.

## Modern Web Guidance

Se consultaron los [lineamientos de accesibilidad](https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/accessibility/) y la [guía HTML](https://developer.chrome.com/docs/modern-web-guidance/guides/html/html). Se mantiene el botón nativo type button, foco visible, nombres derivados del texto y objetivo de al menos 44 px de altura. No se introducen API experimentales, listeners de teclado ni dependencias. La CLI no se ejecutó en el entorno de edición por conector.

Las pruebas verifican los cuatro tonos, sustitución de icono, nombre accesible y callbacks. Queda pendiente comprobar dimensiones efectivas, ajuste de filas y contraste en Configuración y observaciones de Personal a los anchos establecidos por el Design System. El cambio no acredita por sí mismo la conformidad de esas pantallas.

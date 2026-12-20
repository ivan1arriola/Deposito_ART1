# Presentación de tablas del resumen de talles

Separar las tablas por prenda y por grupo en componentes presentacionales del resumen de talles. La vista mantiene el estado de acordeones, las alertas, la agregación, los enlaces de impresión y los mismos datos de entrada. Los componentes solo reciben resúmenes ya calculados y conservan el orden, los rótulos, los totales, las celdas de cero casos, los datos faltantes y la presentación móvil y de escritorio.

Se mantiene el HTML de tabla existente de acuerdo con la [referencia de MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/table) y se pasan entradas por [props de React](https://react.dev/learn/passing-props-to-a-component). La guía Modern Web Guidance del repositorio sigue vigente; no se introducen APIs web, dependencias ni nuevos requisitos de compatibilidad. En los dos componentes extraídos, la tipografía usa los tokens aprobados `text-ui-base`, `text-ui-aux` y el peso seminegrita. No cambia el comportamiento de los acordeones, la disposición adaptable ni la impresión.

Las pruebas usan datos sintéticos e incluyen grupos vacíos, ausencia total de personas y la diferencia entre cero casos y un dato faltante. El control absoluto sigue siendo obligatorio; esta separación resuelve un hallazgo, no los restantes.

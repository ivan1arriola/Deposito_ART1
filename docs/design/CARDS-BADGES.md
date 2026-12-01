# Tarjetas e indicadores de estado

Card y Badge pasan a primitivas independientes en src/components/ui. El índice compartido conserva las reexportaciones para los consumidores actuales; se retira el archivo Cards sin referencias directas. Así se evita una capa de reexportación sin instrumentación.

Card mantiene variantes, padding, hover y className. La superficie es opaca, el radio corresponde a paneles y la elevación usa una sombra discreta. Se elimina el gradiente del contenedor y se normaliza el contraste del pie de Hoja Matriz sin modificar su información, filtros, impresión o exportación.

Badge mantiene variantes y tamaños. Los estados utilizan los pares de contraste aprobados del Design System y texto explícito; no representan controles interactivos. Se usa la escala auxiliar y peso 600. Las etiquetas pueden envolver texto y crecer verticalmente sin truncarlo.

## Modern Web Guidance

Consultadas [Tipografía](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/typography) y [Color](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/color), además de [Diseño responsivo](https://developer.chrome.com/docs/modern-web-guidance/guides/css/responsive-design). La CLI no se ejecutó en el entorno de edición por conector. No se introducen nuevas API, dependencias ni polyfills; se usa el flujo CSS existente y el ajuste natural de texto.

Las pruebas verifican variantes, tamaños y tokens sin sustituir mediciones de contraste, reflow, texto ampliado y revisión visual a los anchos establecidos en el Design System. Quedan pendientes las mediciones específicas y la validación en la matriz de navegadores.

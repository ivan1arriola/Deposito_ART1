# ADR — Identidad visual v1.3.0

Fecha: 2026-12-06. Estado: aprobado por el solicitante.

## Decisión

Adoptar la alternativa A, militar institucional contemporánea, como actualización menor. Centralizar colores en los tokens existentes, mantener sus nombres públicos y distinguir la paleta del escudo de los estados semánticos. El fondo operativo es neutro; el encabezado del panel es claro. No se modifican navegación, permisos, datos, cálculos ni formatos impresos.

## Compatibilidad y verificación

Se utilizan propiedades CSS existentes y colores sRGB opacos, sin nuevas APIs, dependencias ni polyfills. Se consultó la documentación oficial de [arquitectura CSS](https://developer.chrome.com/docs/modern-web-guidance/guides/css/css) y [Color](https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/color). La matriz de navegadores y la evidencia visual y de teclado en 320/768/1024/1440 px quedan pendientes de comprobar en navegador. La matriz de contraste claro se comprueba en el contrato de diseño; no equivale a certificación WCAG. Se conserva el tema oscuro futuro sin activarlo.

## Reversión

Revertir el commit de esta actualización recupera los tokens, norma y contrato anterior de forma coordinada.

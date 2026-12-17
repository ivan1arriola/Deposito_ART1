# Proyección de búsqueda de personal

El módulo de selectores normaliza los filtros y proyecta la página sobre los resultados ya filtrados, sin modificar su orden ni el padrón original. Home conserva el estado, el reinicio de página al cambiar filtros y la corrección de páginas que quedan fuera de rango. Se mantienen separados el texto ingresado y el criterio normalizado: la interfaz puede tener un filtro activo aunque el texto no produzca dígitos.

Las pruebas cubren nombres y apellidos con tildes, cédula con separador, selección por batería, resultados vacíos y páginas que exceden el último resultado. No cambian consultas, datos, permisos, DOM ni estilos. Se preservan las API web existentes y su compatibilidad. Referencias: [estado derivado en React](https://react.dev/learn/you-might-not-need-an-effect) y [Modern Web Guidance](./MODERN-WEB-GUIDANCE.md).

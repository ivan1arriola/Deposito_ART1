# Carga inicial de Hoja Matriz

Al entrar en `#hoja_matrix`, Home solicita los datos. En el ciclo adicional de efectos de React en modo estricto durante el desarrollo, una limpieza puede cancelar la primera solicitud y el siguiente montaje iniciar otra antes de que se pulse «Reintentar». El problema se reprodujo en el control de navegador del PR #212 (Next.js 16.5.1).

La carga inicial se programa con un temporizador de cero milisegundos que su propia limpieza cancela, igual que la carga inicial de datos de Home. La solicitud que ya empezó sigue protegida por los abortos de `useHomeData` al salir de la vista o desmontar Home. No se difieren ni se limitan los reintentos manuales. No se modifican navegación, permisos, diseño ni contratos de la API.

La prueba de montaje en modo estricto cubre una sola solicitud inicial y la cancelación al desmontar. Las pruebas de navegador conservan las aserciones de error visible, reintento manual y carga de catálogos. No se cambian controles.

Sobre `main` en `d6500b69`, el cambio en Home mantiene 5658 líneas físicas y 54 importaciones directas. El escáner estima que la complejidad baja de 523 a 522 y conserva el riesgo 74. El control diferencial no registra una regresión de riesgo; el control absoluto sigue bloqueado por hallazgos heredados.

Referencia: [ciclo adicional de efectos en el modo estricto de React](https://react.dev/reference/react/StrictMode#fixing-bugs-found-by-re-running-effects-in-development).

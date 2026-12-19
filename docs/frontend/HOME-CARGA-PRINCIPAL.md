# Ciclo de mensajes de carga principal

`usePrimaryLoading` administra la señal de carga y conserva los cuatro mensajes actuales y su orden.
El indicador comienza por el primero y rota cada 1550 ms. Al terminar una
carga se cancela su intervalo; al reanudar se empieza por el primer mensaje.
Desmontar Home también cancela el intervalo.

El controlador de carga devuelve la etiqueta junto al estado que la origina.
El hook no hace solicitudes; el controlador las conserva. Home conserva la
prioridad entre operaciones, el indicador de acceso y la decisión de
mostrar la capa de carga. No cambia solicitudes, permisos, persistencia,
estilos ni textos.

La transición de carga reinicia el índice antes de renderizar y el efecto
se limita al temporizador del navegador. El código no introduce una API
nueva ni requiere fallback. Referencias: [efectos de React](https://react.dev/reference/react/useEffect),
[ajuste de estado sin efectos](https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes)
y [estándar de frontend](./STANDARD.md).

`home-primary-loading.test.tsx` observa el indicador desde Home con
temporizadores simulados. Verifica la cadencia, el ciclo completo, el
reinicio y la cancelación de cada intervalo, sin datos productivos.

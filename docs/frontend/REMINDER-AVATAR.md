# Presentación del avatar de recordatorios

SoldierAvatarIndicators encapsula el dibujo y sus indicadores de pendientes, urgencia y arrastre. SoldierAvatarAnimationStyles contiene los keyframes y las reglas de movimiento reducido previamente embebidas en el componente padre. Se conservan los umbrales de tamaño, textos y representación, sin cambiar los eventos del botón del avatar.

La extracción mantiene las animaciones existentes sin introducir otras. Su duración indefinida sigue siendo deuda frente al Design System y debe revisarse separadamente, junto con el tamaño de indicadores, contraste y accesibilidad del arrastre. No se modifica la lógica de tareas ni el posicionamiento.

Las pruebas caracterizan tamaños, indicadores, límite de urgencia y existencia de la regla de movimiento reducido. Queda pendiente la validación visual de todos los avatares y la comprobación efectiva en navegador.

Los indicadores usan el peso semibold del sistema de diseño para no trasladar incumplimientos tipográficos a los archivos extraídos.

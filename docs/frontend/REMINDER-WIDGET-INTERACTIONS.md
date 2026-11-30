# Arrastre y mensajes del widget de recordatorios

useWidgetDrag encapsula captura de puntero, umbral, previsualización limitada, selección de esquina y cancelación. Recibe callbacks para toque, inicio y caída; no administra tareas ni almacenamiento. useWidgetPosition conserva la esquina y sus límites. El padre conserva la activación por teclado y la apertura de paneles.

useSoldierDialogue encapsula el saludo inicial, el resumen de tareas, el temporizador y el descarte. No cambia textos, tiempos, orden de tareas ni persistencia.

Las pruebas caracterizan eventos de punteros distintos, límites, umbral, captura, cancelación, márgenes móviles, saludo y descarte. No se añaden dependencias ni API web nuevas. Queda pendiente la comprobación de arrastre real con puntero y teclado en navegador.

SoldierQuickActions y SoldierDialogueBubble separan las superficies exteriores. Se sustituyen los gradientes, sombras intensas y pesos heredados por tokens opacos y Button. Se conservan textos, estados, apertura y orientación. Las pruebas de presentación caracterizan los tres estados del acceso a tareas y la orientación de la burbuja. La revisión visual en navegador sigue pendiente.

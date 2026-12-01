# Propuesta de rediseño del widget del soldado

Estado: **PROPUESTA DOCUMENTADA — NO IMPLEMENTADA.** Fecha: 2026-12-01. Su registro no autoriza cambios de comportamiento, eliminación de componentes ni modificaciones de producción. La implementación requiere una instrucción posterior expresa.

## Contexto y evidencia

El widget de recordatorios conserva una mascota institucional con variantes de uniforme y permite consultar, crear y completar tareas. La captura aportada el 1 de diciembre de 2026 muestra al soldado superpuesto a la columna Acciones del listado de Personal en escritorio. No se incorpora la captura al repositorio para evitar distribuir información del sistema innecesariamente.

Baseline revisada: `3b51bb422ec701cd588bca31cb68a993bd1a40af`.

- `SoldadoRecordatorioWidget.tsx` monta el personaje con `position: fixed` y `zIndex: 360`, y controla arrastre, esquinas, acciones rápidas y panel.
- `SoldadoRecordatorioWidgetStrategyImpl.tsx` oculta el widget flotante por debajo de 900 px, cuando `mostrarMuneco` es falso y en la vista Recordatorios.
- `HomeMobileHeader.tsx` ya proporciona acceso directo al módulo con contador de pendientes e información de urgencia.
- `AppShellSidebar.tsx` dispone de navegación desplazable, variantes expandida y colapsada y un pie de sesión.
- `useSoldierDialogue.ts` descarta el mensaje automáticamente a los seis segundos, pero eso no elimina la superposición del avatar.
- `ReminderTaskPanel.tsx` y `ReminderTaskComposer.tsx` contienen las operaciones de consulta y creación rápida que deben preservarse.

La auditoría es heurística, basada en código y captura, no una prueba con operadores ni una certificación WCAG. La superposición es un defecto observado; las posibles mejoras de eficiencia y accesibilidad son hipótesis pendientes de validación.

## Objetivos

- Impedir que el acceso a recordatorios o sus mensajes obstruyan controles operativos.
- Conservar el soldado como elemento de identidad y las variantes de uniforme existentes.
- Mantener el acceso a pendientes, urgentes, realizadas, creación rápida y módulo completo.
- Reducir pasos para consultar tareas y evitar que el usuario tenga que desplazar el personaje para trabajar.
- Aplicar el Design System militar v1.1 y reutilizar los componentes canónicos.
- No cambiar permisos, reglas de urgencia, API, persistencia, contratos ni esquema de datos.

## Decisión propuesta y alternativas

Alternativa recomendada: integrar un acceso denominado Recordatorios en el menú lateral de escritorio, inmediatamente antes del pie de sesión, y conservar el acceso del encabezado móvil. El personaje deja de ser un elemento flotante.

Alternativas descartadas en esta propuesta: reducir el tamaño del widget flotante o cambiarlo de esquina, porque no garantizan ausencia de superposición; añadir una barra derecha permanente, porque consume ancho útil de las tablas. No se reorganizan los ítems existentes del menú lateral ni se desplaza la acción destacada de Alta de personal.

## Especificación de presentación

### Escritorio expandido (desde 900 px)

- Acceso en el flujo normal del sidebar, en una región no superpuesta al contenido ni a la navegación.
- Avatar existente de 48–56 px, etiqueta visible Recordatorios y resumen de pendientes; indicar urgencias con texto además de color.
- Activación en un paso para abrir un diálogo accesible de recordatorios, sin menú intermedio.
- Mantener navegación desplazable; comprobar alturas bajas y que el pie de sesión y Alta de personal siguen accesibles. Si no cabe el acceso expandido, utilizar la presentación compacta, sin ocultar operaciones.
- No usar una barra adicional que reduzca el ancho del área de trabajo.

### Escritorio colapsado

- Objetivo de interacción mínimo de 44 × 44 px, avatar o icono alternativo según configuración.
- Indicador de pendientes y urgencia, nombre accesible completo y ayuda contextual mediante tooltip sin depender de hover.
- Contador acotado visualmente si supera 99; el nombre accesible debe comunicar la cifra real.

### Móvil (menos de 900 px)

- Mantener el acceso existente desde el encabezado y su navegación directa al módulo Recordatorios. No reinstalar el soldado flotante.
- Compartir el significado de los contadores y estados con escritorio; cualquier ampliación futura del diálogo móvil deberá preservar el acceso actual.
- Verificar espacio a 320 px, zoom y nombres largos sin ocultar búsqueda ni menú.

### Estilo y estados

Usar tokens semánticos: fondo del acceso `military-deep`, navegación `military-nav`, texto de contraste aprobado, acento dorado con moderación, estados de éxito/error existentes. Tipografía base 1 rem, auxiliar 0,8 rem, pesos 400/600, separación interna de 8–12 px, radio de panel de 8 px. No añadir colores arbitrarios, gradientes, sombras decorativas ni movimiento persistente.

Distinguir explícitamente estado sin pendientes (solo tras carga exitosa), pendientes, urgentes, carga, error y personaje desactivado. En error, no presentar cero ni Todo al día como si fueran datos confirmados. Si existe información anterior, identificarla como no actualizada. La preferencia `mostrarMuneco` controla la presencia del personaje, no el acceso a tareas: cuando sea falsa se usa un icono funcional. Conservar la variante de uniforme seleccionada cuando el personaje está activo.

## Interacción del panel

El acceso de escritorio abre directamente un diálogo Radix mediante el componente canónico `Dialog` o su envoltorio operativo. Se conserva la información y los callbacks de la lista, los filtros Pendientes/Urgentes/Hechas, la creación rápida (título, nota, fecha y prioridad), completar/reabrir y el acceso a la vista completa. No se duplican fuentes de datos ni reglas de negocio.

El diálogo debe tener título, descripción, cierre visible, Escape, foco contenido y restaurado al disparador conectado. Al navegar al módulo completo, cerrar el diálogo sin devolver el foco a un elemento desmontado y gestionar el foco en el nuevo destino. Respetar el contrato actual de borradores y guardado; no perder entradas por un cierre accidental ni permitir envíos duplicados. Mostrar errores de guardado y mantener el borrador si falla. El saludo personalizado, si se mantiene, se presenta únicamente dentro del panel y nunca como burbuja superpuesta o notificación persistente.

La propuesta retira el arrastre, el movimiento por flechas, la persistencia de esquina, los saludos flotantes, las animaciones continuas y el menú de acciones rápidas intermedio. Es un cambio deliberado de interacción pendiente de autorización; no equivale a eliminar el personaje ni la funcionalidad de recordatorios.

## Arquitectura propuesta

Integrar un disparador reutilizable en `AppShellSidebar` y compartir las derivaciones de estado con `HomeMobileHeader`. Adaptar `SoldierAvatarIndicators` o `RenderSoldadoAvatar` para presentación estática sin adornos de arrastre. Reutilizar `ReminderTaskPanel`, `ReminderTaskComposer`, `ReminderTaskList`, `Button` y el diálogo canónico. Mantener el estado de tareas en el origen existente y el estado de apertura/borrador en un límite de presentación bien definido. Evitar aumentar las responsabilidades de `page.tsx`.

Antes de retirar el montaje desde `HomeOverlaysLayer` o los hooks `useWidgetPosition`, `useWidgetDrag`, `useWidgetKeyboardMove`, `useAvatarSize` y las presentaciones `SoldierDialogueBubble`, `SoldierQuickActions` y `SoldierAvatarAnimationStyles`, inventariar consumidores, pruebas y preferencias. Eliminar únicamente lo que resulte obsoleto en una implementación aprobada; no borrar datos ni ejecutar migraciones. Mantener las pruebas del comportamiento actual hasta que el nuevo contrato esté implementado y cubierto por pruebas equivalentes.

## Plan de trabajo futuro

1. Extraer el acceso institucional y sus estados compartidos.
2. Integrar en sidebar expandido/colapsado sin alterar su estructura funcional.
3. Normalizar el diálogo de consulta y creación rápida.
4. Verificar indicadores, preferencia y acceso móvil existente.
5. Retirar el montaje flotante solo después de disponer del reemplazo funcional.
6. Revisar consumidores y eliminar código obsoleto con pruebas de regresión.
7. Verificar manualmente responsive, teclado y tecnologías de asistencia.
8. Ejecutar los cinco workflows obligatorios e integrar únicamente con CI completo.

## Criterios de aceptación futuros

- Cerrado el panel, el acceso no ocupa ni intersecta el área operativa y no impide hacer clic en Ver ficha, Entrega, menús de fila o paginación. Validar geometría y acciones reales en navegador, no solamente clases CSS.
- En 320, 768, 900, 1024 y 1440 px, con sidebar expandido/colapsado, alturas reducidas y zoom al 200 %, el acceso sigue siendo utilizable y no genera desbordamiento de página ni impide alcanzar el pie de sesión.
- En móvil se mantiene el acceso desde el encabezado y no se monta una mascota flotante; comprobar transición de ancho con panel abierto.
- Un solo clic o Enter/Espacio abre el panel de escritorio; Escape y cierre explícito devuelven el foco correctamente.
- Pendientes, urgentes, hechas, creación, completar/reabrir, errores, carga y preferencias mantienen la semántica de los datos actuales; los controles no dependen exclusivamente del color.
- Verificar contraste de pares efectivos, objetivos de 44 px según el Design System, navegación por teclado, nombres accesibles y ausencia de foco oculto. Revisar WCAG 2.2: 1.4.3, 1.4.10, 1.4.11, 2.1.1, 2.4.11, 2.5.7, 2.5.8 y 4.1.3. No declarar conformidad sin evidencias.
- Sin modificaciones de API, Prisma, SQL, permisos ni reglas de tareas. Sin regresiones en otras vistas.
- Pruebas unitarias y E2E del nuevo contrato; no desactivar gates ni eliminar cobertura para conseguir CI verde. Revisar Modern Web Guidance pertinente durante la futura implementación.

## Referencias internas

- [Design System v1.1](DESIGN-SYSTEM.md).
- [Plan de normalización](NORMALIZATION-PLAN.md), fases 06, 11, 12 y 14.
- [Acceso compacto existente](MOBILE-REMINDER-ACCESS.md).
- [Modern Web Guidance](../frontend/MODERN-WEB-GUIDANCE.md).

Esta documentación no modifica el comportamiento actual ni declara completada ninguna fase. No iniciar implementación a partir de este documento sin autorización expresa.

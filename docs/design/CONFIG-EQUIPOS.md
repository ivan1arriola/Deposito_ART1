# Configuración del catálogo de equipos

EquiposConfigView extrae la pestaña Equipos de ConfigViews (cabecera, aviso de solo lectura y selector de modo, que ahora vive en la vista y arranca en "por estado"). EquiposAlfabeticoList, EquiposActivosPorEstado y EquiposOcultosPorEstado pintan cada modo; EquiposOrderDraftActions comparte los botones Deshacer/Guardar. buildEquiposTipoSections es la función pura de agrupado por tipo (orden alfabético con compareEquiposByTipoAndName; posiciones de orden por tipo). EquiposConfigViewProps declara el contrato.

Se conservan textos, condición de solo lectura (canWrite), orden y agrupado, estados vacíos, y los botones de borrador (solo con equipos en pantalla y cambios pendientes). Las tarjetas siguen viniendo de renderEquipoCard. No cambia API, persistencia ni permisos. Único cambio de comportamiento: el modo de visualización se reinicia a "por estado" al salir y volver a la pestaña.

Cambios visuales: se retira el banner stone-800 con patrón de imagen, gradientes de sombra, `transition-all`, pesos 700-900, `animate-in`, sticky con blur y colores stone/emerald/rose crudos. Se adoptan ScreenHeader, Button (selector con aria-pressed), Badge, StateMessage, iconos Lucide y tokens military/status. Revisión visual y responsive pendientes; sin APIs nuevas del navegador, sin consulta a guías upstream de Modern Web Guidance.

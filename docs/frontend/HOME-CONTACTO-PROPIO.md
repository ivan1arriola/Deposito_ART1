# Guardado de contacto propio

Incremento del [plan de Home](HOME-SELECTORS-REFACTOR.md). Home sigue siendo dueño de la ficha y de la generación de sesión. El módulo de guardado coordina el PUT existente y aplica únicamente los dos campos de contacto antes de recargar la ficha, solo si sigue vigente la generación que inició el guardado. No cambia la autorización del servidor, las validaciones, los estados del diálogo ni los avisos.

Se preservan el [callback de React](https://react.dev/reference/react/useCallback), su ejecución desde la interacción existente y el transporte HTTP actual. No hay cambios de marcado, estilos, foco, dependencias ni API de navegador. Las pruebas de sesión usan cuentas sintéticas: una respuesta vigente se aplica antes de terminar la recarga; una respuesta tardía no inicia otra lectura después de cambiar de cuenta. Los permisos de servidor no se deducen de esta guarda de interfaz.

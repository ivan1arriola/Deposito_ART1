# Retiro del estado legado de Configuración

Base: `d6500b690d14fa652ed4884fe717dff596a451f4`. Incremento del [plan de Home](HOME-SELECTORS-REFACTOR.md).

Home inicializaba el estado legado del menú en falso. La única llamada desde navegación también escribía falso; ninguna rama podía abrirlo. La referencia se propagaba sin montarse en el DOM y el identificador buscado por el efecto no tenía un elemento correspondiente. Se retiran ese estado, los escuchadores inalcanzables y cuatro props sin función en la barra lateral.

El grupo visible permanece en el árbol de navegación existente: conserva opciones por rol, selección, rutas, cierre con Escape y retorno del foco. Las pruebas con roles sintéticos verifican esos contratos en escritorio colapsado. No se modifica la API, datos, estilos, permisos ni comportamiento móvil. No se introduce ninguna API del navegador ni se cambia su alternativa actual. Se consultó la [guía oficial de React sobre efectos](https://react.dev/learn/you-might-not-need-an-effect) como referencia para retirar solo un efecto inalcanzable; no se usó la CLI de Modern Web Guidance ni se certifican navegadores fuera de la configuración existente.

Para revertir, revertir el commit de este incremento. No hay migraciones.

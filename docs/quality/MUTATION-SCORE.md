# Umbral de mutation testing de cédula

El piloto Stryker de src/lib/ci.ts pasa a exigir un mutation score mínimo del 88 %. La referencia es el PR #103: [ejecución 46302763273](https://github.com/ivan1arriola/Deposito_ART1/actions/runs/46302763273), 44 de 50 mutantes eliminados, 6 supervivientes, sin timeout ni errores de ejecución.

El umbral se aplica al piloto, no a toda la aplicación. No se excluyen mutantes ni se cambian los tests para obtener artificialmente la puntuación. Los supervivientes permanecen visibles en los informes. Una caída por debajo del 88 % falla el job; una mejora no incrementa automáticamente el umbral sin revisión. La ampliación a otros módulos requerirá medir una línea base propia.

Este cambio depende de la integración del PR #103.

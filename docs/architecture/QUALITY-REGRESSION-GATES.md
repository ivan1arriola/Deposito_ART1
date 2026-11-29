# Controles de regresión de integridad y seguridad de tipos

Los controles se ejecutan independientemente en Strict Quality Gates y no modifican los límites anteriores. No necesitan dependencias adicionales.

- Integridad de pruebas: prohíbe pruebas enfocadas mediante only, fit y fdescribe; impide aumentar por archivo los usos de skip, todo, fixme, skipIf, runIf, xit y xdescribe. Detecta llamadas encadenadas y alias de importaciones comunes de Vitest y Playwright. Las condiciones legítimas existentes se conservan como deuda de referencia.
- Seguridad de tipos: impide aumentar por archivo las conversiones dobles mediante unknown o any y las afirmaciones no nulas. Los usos existentes no se eliminan automáticamente.

La comparación utiliza el SHA base del PR y reporta archivo, línea y regla. Es un control sintáctico, no una prueba de ejecución ni un análisis completo de símbolos. No detecta todas las formas dinámicas de invocación. Las pruebas propias cubren casos positivos, negativos y regresiones.

La cobertura del 90 % vigente solo incluye src/lib/*.ts. Ampliar gradualmente el alcance es una tarea separada; no se debe interpretar el resultado actual como cobertura del 90 % de toda la aplicación.

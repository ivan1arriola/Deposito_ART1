# Integridad de instrumentación de cobertura

El gate diferencial conserva el umbral de 90 % de las líneas de inicio de sentencia modificadas. Además, un archivo TypeScript o TSX nuevo o modificado con contenido ejecutable no puede quedar sin instrumentación.

El analizador inspecciona el AST para distinguir declaraciones de tipos, declaraciones ambientales e imports/exports explícitamente de tipos de los módulos con contenido de ejecución. Los módulos exclusivamente de tipos se registran en typeOnly; los archivos ejecutables sin mapas de sentencias, funciones o ramas se registran en unmeasured y bloquean el job.

Se mantiene el alcance src, la exclusión de código generado y los archivos de declaración .d.ts ya existentes. No se crean exclusiones por nombres de archivos productivos. Los módulos de reexportación de valores y los imports con efectos laterales se tratan de forma conservadora como contenido de ejecución. Un archivo existente modificado sin instrumentación también bloquea si contiene código ejecutable; puede requerir incorporar un test antes de editarlo.

El control no garantiza cobertura de cada expresión de una línea ni de todas las ramas. Un archivo instrumentado sigue sujeto a la medición diferencial de líneas existente; el umbral original de cobertura de Vitest permanece intacto. Los auto-tests verifican la clasificación y la detección de mapas vacíos.

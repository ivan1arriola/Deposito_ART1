# Refactor incremental de Home — selectores

Base: `9c2dffc30951137c133da698a8658a54e2901c3f`.

Medición de `src/app/page.tsx`: 6889 líneas físicas, 6449 no vacías antes; 6582 físicas, 6173 no vacías después de la extracción inicial. Se excluye la última línea vacía debida al salto final. Reducción del archivo objetivo: 307 líneas físicas (4,46 %), 276 no vacías (4,28 %). El total del repositorio puede aumentar por imports, contratos y pruebas.

Se extraen tres módulos puros: selectores de equipos, de personal y de fichas. Home conserva los `useMemo`, dependencias, estados y flujos de escritura. No se mueven estilos ni se introduce un hook monolítico. Los casos de prueba usan fixtures sintéticos; no datos productivos. Pendiente de ejecución de CI y revisión independiente.

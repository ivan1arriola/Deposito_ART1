# Selector de personal del editor de movimientos

RegistroPersonalSelector compone un selector controlado de destinatarios. useRegistroPersonalOptions encapsula la construcción y filtrado del índice de búsqueda sin introducir estado adicional. Se conserva el orden alfabético, las etiquetas de subalternos y mandos, la búsqueda por CI, nombres y batería, la selección múltiple y los callbacks de seleccionar todos y limpiar.

El editor sigue siendo propietario del texto de búsqueda, incluso cuando el selector no se muestra. La selección efectiva y las operaciones de negocio permanecen en sus propietarios. La interfaz emplea primitivas militares, etiquetas accesibles y bloqueo durante el guardado.

Las pruebas caracterizan la búsqueda, la selección y los estados deshabilitados. Cada contrato público reside en su propio archivo.

# Contrato de errores del procesamiento SIE

El caso de uso de publicación distingue documentos inválidos (400), capacidad agotada (503), tiempo excedido (504) y fallos internos (500). La validación y el procesamiento preceden a la escritura: ningún fallo de estas etapas debe iniciar la publicación ni su auditoría. Los mensajes públicos son constantes y no incluyen detalles internos de excepciones.

El adaptador de parsers en proceso conserva la clasificación histórica de documentos inválidos porque las bibliotecas actuales no ofrecen un contrato uniforme de errores. El futuro adaptador de workers deberá traducir sus errores de capacidad, timeout y ejecución al contrato tipado. No se activan workers ni se modifican las rutas de vista previa en este PR. Los conflictos de revisión (409) y otros resultados de persistencia conservan su comportamiento.

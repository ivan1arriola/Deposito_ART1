# Campos compartidos de identidad

Fase 3 del plan de migración. PersonalIdentityFields compone Input y FormField para las altas de subalternos y la edición o alta de oficiales/suboficiales. Su contrato público es independiente.

Mantiene los valores controlados, el saneamiento de cédula al escribir y pegar, el bloqueo de puntos y guiones y la opción de deshabilitar la cédula. Las vistas siguen siendo responsables de validar, detectar duplicados, decidir si se puede registrar y persistir los datos.

Los mensajes de ayuda y error se vinculan con aria-describedby y aria-invalid. Se usan tokens militares. Se unifica la ortografía de las etiquetas y del mensaje de celular. Las demás secciones del formulario quedan intactas.

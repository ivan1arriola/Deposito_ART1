# Equipos de edición administrativa

PrestamoEditDraft y PrestamoEditEquipmentDraft definen los contratos del borrador existente. PrestamoEditEquipmentFields y PrestamoEditEquipmentRow separan la presentación de los equipos ya registrados de las operaciones de edición.

Se mantiene la identidad de cada equipo y no se permite agregar, quitar ni sustituir equipos desde esta edición. Se conservan cantidad, estado y comentarios de entrega, así como los campos de devolución exclusivamente en préstamos devueltos. El propietario actualiza el borrador de forma funcional y conserva las validaciones, el payload y la persistencia.

Se incorporan etiquetas accesibles, primitivas militares y tres pruebas de caracterización de campos, callbacks y bloqueo. No se cambia la lógica de negocio ni la API.

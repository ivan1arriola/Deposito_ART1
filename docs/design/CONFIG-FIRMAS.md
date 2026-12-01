# Configuración de firmas institucionales

FirmaConfigView separa la presentación de firmas del orquestador ConfigViews. El orquestador conserva la condición isAdmin y entrega únicamente los datos, estados y callbacks de firmas. La vista reutiliza ScreenHeader, Input, Button, StateMessage y LoadingInline. Los fieldset con legend distinguen los dos grupos de campos.

Se conservan los cuatro campos controlados, textos institucionales, evento submit, estados de carga y guardado, errores y fecha de actualización. No se modifican los documentos imprimibles, almacenamiento, rutas ni autorización. La prueba caracteriza los estados y callbacks de la vista. La revisión visual específica queda pendiente.

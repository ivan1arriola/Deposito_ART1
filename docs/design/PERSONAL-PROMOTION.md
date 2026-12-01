# Panel de ascenso de Personal

AscensoSargentoPanel concentra el estado local de contraseña y de impresión previa. PersonalSection conserva las comprobaciones de administrador, elegibilidad y selección de persona. Se reutilizan Input y Button, con etiqueta visible de contraseña y advertencia institucional. Las acciones permiten envolver líneas en pantallas angostas.

Se conserva la impresión opcional, la indicación de reimpresión solo cuando se abre correctamente la hoja, el reinicio y el envío de la contraseña normalizada al callback existente. Se añade una defensa en el submit para impedir envíos mientras busy está activo. El servidor, autenticación, permisos, promoción, impresión y persistencia no cambian.

Las pruebas caracterizan impresión correcta y fallida, autorización, contraseña vacía, reinicio y bloqueo durante procesamiento. Queda pendiente comprobar el modal y el reflow en navegador.

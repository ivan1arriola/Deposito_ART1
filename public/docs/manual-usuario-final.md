# Manual de usuario de Depósito ART1

**Sistema:** Sistema de gestión del Depósito General del Grupo de Artillería 105 mm N.º 1

**Versión de referencia:** 7.2.8

**Fecha de actualización:** 01/12/2026

**Dirigido a:** personal operativo, administrativo y usuarios de consulta.

## Índice

1. Para qué sirve este manual
2. Tipos de acceso y permisos
3. Iniciar y cerrar sesión
4. Orientarse en la aplicación
5. Gestionar personal
6. Consultar y operar equipos
7. Registrar préstamos y devoluciones
8. Gestionar artículos
9. Etiquetar equipos y cajas
10. Consultar informes y documentos
11. Recordatorios y tareas
12. Configuración y control administrativo
13. Portal de Personal
14. Resolver problemas y proteger la información

## 1. Para qué sirve este manual

Depósito ART1 organiza información de personal, equipos, existencias, movimientos, préstamos, artículos de consumo, etiquetas, tallas y documentos del Depósito General.

Este manual describe el uso habitual de la aplicación. Las opciones disponibles dependen del tipo de cuenta y de los permisos asignados. Si una opción no aparece o una acción está deshabilitada, consulta al administrador del sistema en lugar de intentar eludir la restricción.

El manual ya no figura en el menú principal. Para abrir su PDF, inicia sesión y visita la ruta `/docs/manual-usuario-final.pdf` a continuación de la dirección de Depósito ART1.

## 2. Tipos de acceso y permisos

Hay dos formas de ingresar: como usuario del sistema o como integrante del personal. Las cuentas del sistema tienen uno de estos roles:

- **Administrador:** gestiona usuarios, firmas, auditoría y configuración; también puede operar los módulos.
- **Desarrollador:** cuenta técnica con permisos administrativos y operativos.
- **Editor:** realiza tareas operativas autorizadas; no administra usuarios ni accede a las funciones administrativas restringidas.
- **Solo Lectura:** consulta información y genera documentos, sin modificar registros.
- **Personal:** consulta su propia ficha desde el acceso por cédula; puede actualizar datos de contacto y contraseña.

Los permisos efectivos se aplican en el servidor. La visibilidad del menú ayuda a orientarse, pero no concede permisos adicionales. Algunas acciones, como borrar o corregir un movimiento, pueden tener restricciones específicas.

## 3. Iniciar y cerrar sesión

1. Abre la dirección de Depósito ART1 indicada por la unidad.
2. En **Iniciar sesión**, selecciona una modalidad:
   - **Personal:** ingresa la cédula sin puntos ni guiones.
   - **Usuario del sistema:** ingresa el nombre de usuario asignado.
3. Escribe la contraseña y selecciona **Ingresar**.
4. Para finalizar, selecciona **Cerrar sesión**. Hazlo siempre en equipos compartidos.

La pantalla de acceso informa que la contraseña inicial de una cuenta de Personal es su cédula. Si puedes ingresar, cámbiala desde el portal. Si no puedes, pide asistencia al administrador.

La recuperación por correo está disponible para usuarios del sistema. Las cuentas de Personal no usan ese flujo; su titular debe solicitar ayuda al administrador. No compartas contraseñas ni uses la cuenta de otra persona.

## 4. Orientarse en la aplicación

Después de ingresar como usuario del sistema, utiliza el menú principal. En pantallas angostas el menú puede presentarse como navegación móvil. Selecciona un grupo para abrir sus opciones.

- **Página Principal:** resumen y accesos frecuentes.
- **CATÁLOGO DEL SIE:** consulta del catálogo de referencia de la unidad.
- **Personal:** personal subalterno, hoja matriz, resúmenes de equipo, movimientos fuera de hoja, bajas y devoluciones.
- **Oficiales:** consulta, registro y resumen de oficiales y suboficiales.
- **Stock:** catálogo de equipos, tipos, stock total y de depósito, altas, bajas, historial y movimientos por equipo.
- **Etiquetado:** códigos SIE, cajas y opciones de impresión.
- **Resumen de tallas:** panel general y resúmenes por grupo.
- **Préstamos:** registrar, consultar vigentes, revisar historial y administrar asignaciones a recintos.
- **Artículos:** catálogo, ingresos, entregas a personal e historial.
- **Configuración:** grados, baterías, firmas, usuarios, auditoría y papelera, según permisos.

El acceso destacado **Alta de personal** agrupa las altas de subalternos, oficiales y suboficiales para cuentas con permiso de escritura. El menú puede variar según el rol.

### Consultar el catálogo del SIE

Abre **CATÁLOGO DEL SIE**, inmediatamente encima de **Personal**, tanto en el menú de escritorio como en el móvil. La pantalla muestra un único catálogo vigente, su nombre, fecha de carga y tamaño. El catálogo es una referencia documental independiente: no modifica las existencias, los saldos ni los movimientos de inventario.

- **PDF:** usa los controles del visor para recorrer las páginas y ajustar el zoom. Imprime el documento completo en su formato original.
- **Excel (.xls o .xlsx):** selecciona una hoja visible y recorre la tabla paginada. **Imprimir catálogo** prepara todas las hojas visibles y sus filas en A4 horizontal, no solo la página que estás consultando.
- **Excel "Inventario Físico":** si el archivo es ese reporte del SIE, se muestra en la vista **Existencias del Servicio de Intendencia del Ejército (SIE) — referencia**, por secciones con su subtotal y el total general. Busca por código o detalle, filtra por sección y expande o pliega cada sección. Las cantidades son existencias de referencia del Servicio de Intendencia del Ejército (SIE), no mínimos; las negativas se marcan como **Negativo en SIE**. La impresión sale en A4 horizontal con las secciones expandidas.
- **Word (.docx):** consulta títulos, párrafos, listas y tablas. La impresión se prepara en A4 vertical y puede diferir del diseño original de Word.
- **Descargar original:** conserva el archivo tal como se publicó. Si el visor limita la impresión o no puede cargar la vista previa, descarga el original y ábrelo con la aplicación correspondiente.

Los roles **ADMIN** y **DESARROLLADOR** disponen del desplegable **Subir o reemplazar catálogo**. Selecciona un PDF, XLS, XLSX o DOCX de hasta 4 MB y pulsa **Publicar catálogo**. Comprueba el nuevo nombre, la fecha y la vista previa. Una carga rechazada conserva el catálogo anterior. Si otra persona publicó una revisión simultáneamente, pulsa **Actualizar** antes de intentar reemplazarla.

Los demás usuarios del sistema con permiso de lectura pueden consultar, imprimir y descargar, pero no publicar. Permite ventanas emergentes si el navegador bloquea el diálogo de impresión.

## 5. Gestionar personal

### Buscar y consultar

1. Abre **Personal > Personal subalterno** u **Oficiales**.
2. Busca por cédula o nombre y, cuando corresponda, filtra por batería.
3. Verifica la identidad por cédula antes de registrar una entrega o modificar una ficha.
4. Abre la ficha o el historial para revisar datos y movimientos relacionados.

Usa **Limpiar filtros** si el registro no aparece. Las personas dadas de baja se consultan desde **Bajas y devoluciones**; que una persona no esté activa no implica que deban desaparecer sus movimientos históricos.

### Registrar o actualizar datos

1. Selecciona **Alta de personal** y el tipo de alta correspondiente, o abre la ficha existente para editarla.
2. Completa los campos obligatorios con la información verificada.
3. Revisa cédula, nombres, grado, batería, fecha de ingreso y tallas antes de guardar.
4. Guarda y confirma que la ficha aparezca correctamente.

No inventes tallas ni datos personales faltantes. Si una persona no aparece en los catálogos de grado o batería, pide a un administrador que revise la configuración.

### Registrar entregas y devoluciones de equipos

Desde la ficha o el listado de personal:

1. Elige la acción de entrega o devolución.
2. Confirma la persona y la fecha.
3. Añade los equipos y cantidades correspondientes; revisa el estado y los comentarios si se solicitan.
4. Guarda una sola vez y comprueba el movimiento en el historial o en la ficha.

Para registrar una entrega masiva, utiliza la acción masiva disponible en el listado, selecciona las personas y revisa cantidades antes de confirmar. No uses movimientos iniciales para sustituir una operación del día: resérvalos para una carga inicial autorizada.

### Observaciones, bajas y documentos

Las observaciones, cambios de situación y acciones de devolución o baja pueden afectar antecedentes operativos. Comprueba el registro y la confirmación presentada por el sistema antes de continuar. Para una hoja de entrega o un listado, revisa la persona y el contenido antes de imprimir o compartir el archivo.

## 6. Consultar y operar equipos

### Consultar catálogo y stock

En **Stock**, usa las secciones disponibles para comparar:

- **Stock de Equipos:** resumen de equipos de la unidad.
- **Stock de Equipos en Depósito:** existencia atribuida al depósito.
- **Historial de Stock:** operaciones registradas.
- **Movimientos por equipo:** entregas, devoluciones y préstamos relacionados con un equipo.

La existencia SIE es un dato de referencia independiente de los cálculos operativos. Si las cantidades no coinciden con el conteo físico, investiga el historial y comunica la diferencia; no cambies cantidades para hacerlas coincidir sin una operación autorizada.

### Registrar una operación de stock

1. Abre **Stock > Alta de stock** o **Baja de stock**.
2. Indica la fecha de la operación.
3. Añade el equipo y la cantidad entera correspondiente.
4. Agrega un comentario que permita entender el motivo, cuando sea necesario.
5. Revisa el resumen y selecciona **Guardar movimiento**.
6. Confirma el resultado en el historial.

El catálogo de equipos y los tipos de equipo se administran por separado. Antes de crear un equipo, busca posibles duplicados y confirma su nombre y tipo. La unificación de equipos cambia referencias relacionadas; úsala solo con autorización y después de revisar los datos.

## 7. Registrar préstamos y devoluciones

### Crear un préstamo

1. Abre **Préstamos > Registrar préstamo**.
2. Selecciona la clase de préstamo y completa el destinatario. Para un préstamo interno, elige la persona correspondiente; para uno externo, completa sus datos.
3. Completa **Por orden de** con la persona autorizante indicada por el proceso de la unidad.
4. Revisa la fecha del préstamo y la fecha estimada de devolución. La fecha estimada se admite como texto descriptivo.
5. Añade cada equipo, cantidad, estado de entrega y comentario que corresponda.
6. Revisa el resumen antes de guardar.
7. Selecciona **Solo guardar** o **Guardar e imprimir** y comprueba el recibo generado.

La aplicación valida destinatario, fechas, equipos y datos de la persona que figura en **Por orden de**. Si muestra un error, corrige el dato indicado antes de volver a enviar.

### Registrar una devolución

1. Abre **Préstamos > Préstamos vigentes** y selecciona el préstamo.
2. Compara los equipos del recibo con los que se reciben físicamente.
3. Indica el estado de devolución de cada equipo y agrega observaciones si corresponde.
4. Confirma la fecha de devolución. No puede ser futura ni anterior a la fecha del préstamo.
5. Selecciona **Confirmar devolución**.
6. Verifica que el préstamo figure en el historial y conserva el recibo según el procedimiento de la unidad.

No elimines ni registres de nuevo un préstamo para corregir una devolución. Si la operación quedó incorrecta, informa al administrador para que revise el historial y la acción disponible.

## 8. Gestionar artículos

El módulo **Artículos** mantiene un stock separado del inventario de equipos.

- **Catálogo de Artículos:** consulta los artículos registrados.
- **Ingreso de stock:** registra cantidades que entran al stock.
- **Entrega a personal:** registra destinatario, persona ordenante, fecha, comentario y cantidades de artículos.
- **Historial de entregas:** consulta entregas ya registradas.

Para ingresar stock, selecciona el artículo, indica una cantidad entera positiva y agrega un comentario si ayuda a identificar el origen. Para una entrega, verifica destinatario y ordenante, agrega los artículos y cantidades, y revisa el total antes de confirmar. El sistema comprueba la disponibilidad; si informa stock insuficiente, no intentes compensarlo con una entrega diferente.

La creación de artículos está limitada a los roles autorizados. Si el catálogo no contiene el artículo requerido, solicita que lo revise un administrador.

## 9. Etiquetar equipos y cajas

El módulo **Etiquetado** permite consultar o mantener códigos SIE y cajas, de acuerdo con los permisos disponibles.

1. Revisa o registra la estantería y su piso.
2. Consulta los códigos SIE y vincúlalos al equipo correcto.
3. Al crear una caja, confirma el código de depósito, la ubicación, los equipos, cantidades y códigos relacionados.
4. Revisa la caja en el listado.
5. Usa la impresión individual, del listado o **Imprimir todas** según la tarea.
6. Antes de imprimir, confirma orientación y contenido en la vista previa del navegador.

Las opciones de etiquetado representan la ubicación y clasificación física. No las uses como sustituto del registro de movimientos de stock.

## 10. Consultar informes y documentos

Los informes se encuentran en los módulos relacionados:

- **Resumen de tallas:** panel general, subalternos por unidad o batería, y oficiales/suboficiales.
- **Hoja matriz:** consulta la unidad completa o una batería, con la columna **Apellido y nombre**; revisa la vista previa antes de generar la planilla o el PDF.
- **Resumen de equipo en baterías:** compara cantidades por batería y total.
- **Movimientos fuera de hoja:** consulta movimientos que no forman parte de una hoja de entrega.
- **Movimientos por equipo:** revisa la trazabilidad por equipo y genera el PDF disponible.
- **Hojas de entrega:** abre la hoja de la persona y confirma sus datos antes de imprimir.
- **Recibos:** se generan desde el préstamo o movimiento correspondiente.

Al imprimir o descargar, selecciona el destino y el formato ofrecidos por el navegador. Si un PDF no se abre, revisa si el navegador bloqueó ventanas emergentes o descargas. Los documentos contienen datos operativos: compártelos solo con personas autorizadas.

## 11. Recordatorios y tareas

El panel **Recordatorios** permite consultar tareas y fechas. Revisa prioridad, vencimiento y estado antes de cerrar una tarea. Los recordatorios ayudan a organizar el trabajo, pero no sustituyen el registro formal de una entrega, devolución o ajuste de stock.

## 12. Configuración y control administrativo

**Grados registrados** y **Baterías registradas** se pueden consultar sin permiso administrativo. Las firmas, los usuarios, la auditoría y la papelera se muestran solo a los roles **ADMIN** y **DESARROLLADOR**, los únicos que además pueden editar o borrar baterías.

- **Grados registrados** y **Baterías registradas:** mantienen catálogos usados por las fichas y los informes.
- **Firmas institucionales:** actualiza los datos usados en documentos.
- **Usuarios registrados** y **Alta de usuario:** administra cuentas, roles y datos de acceso.
- **Auditoría detallada:** revisa operaciones registradas y sus responsables.
- **Papelera de reciclaje:** consulta registros retirados y opciones de restauración disponibles.

Confirma los cambios antes de guardarlos. No restaures, borres ni cambies un usuario o catálogo para resolver una diferencia de datos sin revisar el impacto en los registros históricos.

## 13. Portal de Personal

Al entrar con la modalidad **Personal**, se abre un portal de consulta individual. Desde allí puedes:

- Revisar tu ficha y la información asociada.
- Recargar la ficha para consultar datos recientes.
- Actualizar los datos de contacto disponibles.
- Cambiar tu contraseña.
- Consultar tu hoja PDF cuando la ficha corresponde a un subalterno.
- Cerrar sesión.

Este portal no permite operar el stock ni consultar fichas de otras personas. Si un dato de servicio o un movimiento necesita corrección, comunícalo al personal autorizado del depósito.

## 14. Resolver problemas y proteger la información

**No veo una opción del menú.** Comprueba que ingresaste con la cuenta correcta. Si la función es necesaria para tu tarea, solicita al administrador que revise tu rol.

**El sistema rechaza la cédula o el destinatario.** Verifica los dígitos, evita puntos y guiones, y confirma que seleccionaste el tipo de persona correcto.

**El botón de guardar está deshabilitado.** Completa los campos requeridos, revisa cantidades y espera a que termine cualquier operación en curso.

**No aparece un artículo o equipo.** Busca primero en el catálogo, limpia filtros y confirma que la cuenta tenga permiso para la operación.

**El stock no coincide con lo físico.** Revisa el historial de operaciones y préstamos. Reporta la diferencia; no ocultes ni compenses movimientos sin autorización.

**No abre el PDF o no se imprime.** Revisa ventanas emergentes, descargas, conexión y configuración de impresión. Vuelve a generar el documento solo después de comprobar que la operación quedó registrada.

**No puedes ingresar.** Confirma la modalidad de acceso, el usuario o cédula y la contraseña. Para una cuenta de Personal, pide ayuda al administrador; para una cuenta del sistema, usa la recuperación disponible o solicita soporte.

Para cualquier incidencia, informa al administrador el módulo, la operación, la fecha aproximada y el mensaje mostrado. No envíes contraseñas, datos personales innecesarios ni capturas con información sensible por canales no autorizados.

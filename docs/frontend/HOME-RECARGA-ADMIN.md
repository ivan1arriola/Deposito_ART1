# Identidad de la recarga administrativa de Home

La recarga administrativa toma el tipo de cuenta y el rol de la sesión como dependencias explícitas. Mantiene su identidad si solo cambian datos descriptivos del perfil. Cambiar de rol o tipo de cuenta actualiza la función y conserva las mismas condiciones de acceso, cancelación y limpieza; las rutas y datos solicitados no cambian.

La prueba usa respuestas simuladas para comprobar las tres consultas de una cuenta de sistema administradora y la ausencia de consultas sin sesión, con un rol no administrador o con una cuenta personal. Referencia: [memorizar una función con dependencias explícitas en React](https://react.dev/reference/react/useCallback).

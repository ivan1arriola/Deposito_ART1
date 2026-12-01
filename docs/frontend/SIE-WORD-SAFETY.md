# Seguridad de la vista Word del catálogo SIE

El HTML obtenido de Mammoth se procesa con sanitize-html 2.18.2 y una lista explícita de elementos y atributos permitidos. Se eliminan atributos de eventos, imágenes, contenido activo y enlaces que no sean HTTP o HTTPS. Los enlaces externos se abren con noopener y noreferrer.

El truncamiento vuelve a pasar por el analizador HTML para cerrar los elementos abiertos y verifica la longitud máxima de salida. Se conserva el aviso de descarga del original. Se restaura únicamente la biblioteca de sanitización y su cierre de dependencias, que ya figuraban en el lockfile inicial del SIE.

La declaración local describe únicamente las opciones utilizadas por este módulo. Las pruebas cubren la política de enlaces, etiquetas y atributos, además del truncamiento. El control de descompresión de OOXML sigue pendiente: el sanitizador no limita los recursos consumidos por Mammoth al leer el archivo.

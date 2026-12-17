# Vista previa de Word del catálogo del SIE

La vista previa nace como un marco vacío y aislado. La función de referencia de React sincroniza su propiedad `srcdoc` al conectar el marco y cuando cambian el documento o sus metadatos; no almacena una copia del documento en el estado de React. Si la representación no cambia, se evita volver a cargar el marco.

Se conserva el título accesible, el atributo `sandbox` sin permisos adicionales, la misma canalización de limpieza del documento y la política de seguridad del HTML resultante. La generación se mantiene fuera del renderizado en servidor porque requiere el DOM del navegador. La vista de impresión y la descarga original no cambian.

La prueba del componente caracteriza el marco inicial, la sincronización al conectar, la actualización por contenido y metadatos y el aislamiento. Referencias: [referencias de React](https://react.dev/reference/react-dom/components/common#ref-callback-function) y [propiedad srcdoc del marco](https://developer.mozilla.org/en-US/docs/Web/API/HTMLIFrameElement/srcdoc).

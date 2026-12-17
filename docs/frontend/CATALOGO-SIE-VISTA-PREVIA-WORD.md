# Vista previa de Word del catálogo del SIE

La vista previa nace como un marco vacío y aislado. El efecto del navegador sincroniza su propiedad `srcdoc` cuando cambia el documento o sus metadatos; no almacena una copia del documento en el estado de React. Si la representación no cambia, se evita volver a cargar el marco.

Se conserva el título accesible, el atributo `sandbox` sin permisos adicionales, la misma canalización de limpieza del documento y la política de seguridad del HTML resultante. La generación se mantiene fuera del renderizado en servidor porque requiere el DOM del navegador. La vista de impresión y la descarga original no cambian.

La prueba del componente caracteriza el marco inicial, la actualización por contenido y metadatos y el aislamiento. Referencias: [efectos de React](https://react.dev/reference/react/useEffect) y [propiedad srcdoc del marco](https://developer.mozilla.org/en-US/docs/Web/API/HTMLIFrameElement/srcdoc).

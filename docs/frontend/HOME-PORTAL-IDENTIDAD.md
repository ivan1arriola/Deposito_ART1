# Proyección de identidad del Portal de Personal

La vista mantiene los diálogos, sus eventos y la composición. El selector
`projectPersonalPortalIdentity` calcula el nombre, la etiqueta de cédula y
la ficha de presentación a partir de la sesión y la ficha ya cargada, sin
efectos, red ni mutaciones. No modifica permisos, formularios ni persistencia.

La cédula de sesión tiene prioridad sobre los dígitos del nombre de usuario;
si no hay ninguno, se muestra «Sin CI». Antes de cargar la ficha se conserva
el correo de sesión como valor provisional. Una vez cargada, la ficha y sus
datos de contacto prevalecen para la consulta y la apertura del formulario.
Abrir el formulario sigue sin enviar cambios.

El componente pasa de 205 a 177 líneas físicas; el selector ocupa 42.
Es una separación de responsabilidades, no una reducción de líneas totales.
No introduce dependencias, APIs del navegador ni cambios en el diseño.
La extracción sigue la guía de [componentes puros de React](https://react.dev/learn/keeping-components-pure)
y [el estándar de frontend](./STANDARD.md).

La prueba `PersonalPortalView.test.tsx` caracteriza las prioridades de
identidad, la ficha provisional, el estado sin cédula y la precedencia de
los datos cargados. Usa identidades sintéticas y no escribe en la base.

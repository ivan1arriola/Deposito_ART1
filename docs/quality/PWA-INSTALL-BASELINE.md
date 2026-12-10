# Línea base de la tarjeta de instalación

La tarjeta `AppInstallCard` combina el primer render en servidor, la detección
del navegador y del modo instalado, la preferencia de ocultar y los eventos del
navegador. Primero se registró el comportamiento con pruebas, sin modificar
el código productivo. La corrección posterior se describe al final.

## Contrato que debe preservar una corrección

- En servidor se muestra la ayuda neutra. La hidratación mantiene los controles
  y adapta el texto a móvil o escritorio.
- Ocultar la tarjeta persiste hasta el siguiente montaje. La tarjeta tampoco se
  muestra en modo instalado, incluida la detección heredada de iOS.
- El aviso nativo puede llegar antes o después de la ayuda manual. El temporizador
  de 1800 ms no debe volver a mostrar esa ayuda si ya hay un aviso disponible.
- Aceptar la instalación o recibir `appinstalled` oculta la tarjeta. Rechazar el
  aviso nativo devuelve al usuario a la ayuda manual.
- React Strict Mode vuelve a montar los efectos: el primer montaje y el desmontaje
  final deben limpiar sus propios listeners y cancelar su temporizador.

La prueba no inicia una instalación real. Usa eventos sintéticos y temporizadores
controlados, sin depender de si el navegador del entorno puede instalar una PWA.
Referencias: [Strict Mode](https://react.dev/reference/react/StrictMode) e
[hidratación](https://react.dev/reference/react-dom/client/hydrateRoot).

## Verificación reproducible

```bash
npx vitest run tests/app/components/pwa/AppInstallCard.test.tsx
```

Las pruebas de la línea base no verifican por sí solas el diagnóstico
`react-hooks/set-state-in-effect` del PR #183. Se verifica por separado con
la misma versión de ESLint y su plugin de React Hooks.

## Corrección de la lectura inicial

El diagnóstico `react-hooks/set-state-in-effect` de Dependabot #183 se reproduce al actualizar estado local de forma síncrona desde el efecto inicial. La tarjeta ahora toma una instantánea del entorno del navegador al suscribirse con [la API de React para fuentes externas e hidratación](https://react.dev/reference/react/useSyncExternalStore). La instantánea por montaje conserva su identidad mientras no cambian los datos; el servidor y la hidratación inicial conservan el mensaje neutro y no consultan APIs del navegador durante el renderizado.

No se agregan dependencias ni se cambia el marcado. Se mantienen los eventos nativos, la detección de modo autónomo e iOS, el almacenamiento de «Ocultar» y la ayuda manual de 1.800 ms cuando el navegador no ofrece el aviso. Las pruebas simulan los eventos; no certifican instalación real en todos los navegadores.

En la tarjeta: 166 → 207 líneas no vacías, complejidad estimada 21 → 19, cero imports internos y riesgo 4 sin cambios. El control absoluto sigue reportando los mismos 23 archivos de alto riesgo o críticos. El control comparativo conserva cero regresiones.

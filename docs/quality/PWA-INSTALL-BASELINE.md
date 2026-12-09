# Línea base de la tarjeta de instalación

La tarjeta `AppInstallCard` combina el primer render en servidor, la detección
del navegador y del modo instalado, la preferencia de ocultar y los eventos del
navegador. Este incremento solo fija el comportamiento actual con pruebas, sin
modificar la tarjeta, el código productivo ni los controles de CI.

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

Esta línea base no resuelve el diagnóstico `react-hooks/set-state-in-effect` del
PR #183. La corrección debe probarse por separado con el mismo ESLint del PR de
Dependabot, además de conservar los casos anteriores.

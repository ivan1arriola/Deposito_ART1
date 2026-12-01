# Versionado

La versión de `package.json` y `package-lock.json` se sube una sola vez por integración en `main`, no en cada commit.

- Workflow: `.github/workflows/version-bump.yml` (push a `main`). Parte siempre del último `main`, ejecuta `node scripts/bump-version-precommit.mjs --release` (patch con acarreo a 10) y publica `chore(release): vX.Y.Z` con `github-actions[bot]`. Si el push es rechazado (otro merge intermedio) reinicia sobre el `main` actualizado y recalcula la versión, hasta 3 intentos. `concurrency` serializa los runs sin cancelarlos.
- Anti-bucle solo por actor (`github.actor != 'github-actions[bot]'`); además `GITHUB_TOKEN` no dispara workflows. El commit del bot no lleva `[skip ci]` para que Vercel despliegue la versión correcta.
- El nombre del script se conserva porque los hooks locales ya instalados (`.git/hooks/pre-commit`) lo invocan; sin `--release` no hace nada.
- Los PR no deben modificar la versión; así desaparecen los conflictos en ambos archivos.
- La versión visible (`NEXT_PUBLIC_APP_VERSION`) se lee de `package.json` en `next.config.ts`.
- `node scripts/bump-version-precommit.mjs --dry-run` muestra la próxima versión sin escribir.
- Si la protección de `main` rechaza el push del bot, alternativa: permitir al bot en la regla de bypass, o sustituir el commit por la creación de un tag/release `vX.Y.Z` (la versión visible seguiría el último commit).

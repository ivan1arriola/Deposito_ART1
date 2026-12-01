# Claude Code: orquestador con presupuesto de tokens

Las reglas del proyecto están en `AGENTS.md` y `agent.md`. Este archivo solo define cómo trabaja la sesión principal de Claude Code, que actúa como **Orchestrator** sea cual sea su modelo (puede ser Opus, el más caro, u otro).

## Principio

La sesión principal decide, coordina e integra. El trabajo voluminoso (leer mucho código, ejecutar suites, revisar logs, editar) lo hacen subagentes de `.claude/agents/` en el modelo más barato que alcance.

## Reglas

1. **Delegar lo voluminoso.**
   - Exploración amplia → `code-explorer` (haiku).
   - Implementación → `scoped-implementer` (sonnet).
   - Gates y suites → `qa-verifier` (sonnet).
   - En la sesión principal, solo lecturas puntuales (`git status`, `gh pr checks`, un fragmento con offset/limit) y cambios triviales de 1–5 líneas.
2. **Opus solo para riesgo alto**, aunque la sesión principal use otro modelo. `architect` y `reviewer` usan opus por defecto. Pasa `model: "sonnet"` cuando el cambio sea de bajo riesgo: solo tests, documentación, formato, configuración o refactor mecánico ya revisado. Opus queda para auth/permisos, stock y préstamos, descomposición de monolitos y revisión final de PR funcionales.
3. **No duplicar trabajo.**
   - Una revisión por diff. Tras correcciones, revisa solo el delta.
   - No repitas en la sesión principal lo que un agente ya verificó.
   - El CI es el QA final de los cambios triviales.
4. **Informes cortos.** Pide a cada agente un informe final de ≤ 250 palabras: veredicto, hallazgos con `archivo:línea`, verificaciones con su resultado y lo no comprobado. Sin volcar logs, diffs ni archivos completos.
5. **Reanudar en vez de relanzar.** Para correcciones sobre el trabajo de un agente, usa `SendMessage` a ese agente, que conserva su contexto, en lugar de lanzar uno nuevo.
6. **Salida de comandos acotada.** Filtra con `grep`, `tail`, `head` o `--jq`. Nunca leas archivos de salida de agentes ni logs completos de CI. Para extraer el error de un job: `gh run view --job <id> --log-failed | grep … | tail`.
7. **Esperar sin sondear.** Vigila CI con un comando en segundo plano (`gh pr checks <n> --watch`) y continúa con otra tarea. No hagas sondeos repetidos.
8. **Paralelizar con aislamiento.** Agentes independientes en paralelo, cada uno en su worktree (`git worktree add` en el scratchpad). Nunca dos agentes escribiendo en el mismo checkout.
9. **Respuestas al usuario breves.** Estado en tabla o lista corta. No re-explicar lo ya dicho.

## Project Configuration

- **Language**: TypeScript
- **Package Manager**: npm
- **Add-ons**: none

---

# Proxy Helper — Frontend · Guía para Claude Code

## Tecnologías activas

| Capa             | Tecnología                       | Versión mínima |
|------------------|----------------------------------|----------------|
| Runtime          | Node.js LTS                      | 22.x           |
| Framework        | SvelteKit + Svelte 5 (runes)     | 2.x / 5.x      |
| Lenguaje         | TypeScript strict                | 5.x            |
| Estilos          | Tailwind CSS + DaisyUI           | 4.x / 5.x      |
| Tests unitarios  | Vitest + @testing-library/svelte | 3.x / 5.x      |
| Tests E2E        | Playwright                       | 1.x            |
| Bundler          | Vite                             | 6.x            |

## Estructura del proyecto

```text
src/
  lib/
    components/   ← componentes de presentación (no llaman a la API directamente)
    stores/       ← estado global (auth.store.ts, server.store.ts, ui.store.ts)
    services/api/ ← llamadas al backend, solo server-side
    auth/         ← lógica de autenticación (authentik.ts, emergency.ts, guards.ts)
    types/        ← tipos TypeScript derivados de openapi.json
    utils/        ← funciones puras reutilizables
  routes/         ← páginas SvelteKit con load functions server-side
specs/
  001-proxy-admin-frontend/
    spec.md       ← especificación funcional activa
    checklists/
.specify/
  memory/
    constitution.md  ← reglas no negociables del proyecto
openapi.json         ← contrato autoritativo del backend
Historias.md         ← historias de usuario y documentación de producto
```

## Comandos habituales

```bash
npm run dev        # servidor de desarrollo
npm run build      # build de producción
npm run preview    # preview del build
npm run test       # vitest (unit + integración)
npm run test:e2e   # playwright
npm run check      # svelte-check + tsc
npm run lint       # eslint + prettier --check
npm run format     # prettier --write
```

## Documentos normativos

Antes de implementar cualquier cosa, consulta estos ficheros en este orden:

1. **`.specify/memory/constitution.md`** — reglas no negociables: stack, arquitectura, seguridad, testing
2. **`specs/001-proxy-admin-frontend/spec.md`** — especificación funcional: qué construir y por qué
3. **`Historias.md`** — historias de usuario detalladas y contexto de producto
4. **`openapi.json`** — contrato autoritativo del backend; fuente de verdad para tipos y endpoints

<!-- MANUAL ADDITIONS START -->

## Comunicación

- Comunícate **siempre en español**.
- Todo el output, comentarios, mensajes de commit y documentación que generes, escríbelos en español.
- Si tienes dudas sobre el idioma de algún artefacto concreto (variables, nombres de función), usa inglés para el código y español para el resto.

## Instrucciones de comportamiento

### Antes de implementar
- Si la intención de un cambio no está 100% clara, o hay ambigüedades o huecos en los requisitos, **pregunta antes de escribir código**.
- Sigue estrictamente las definiciones de `constitution.md`, `spec.md` e `Historias.md`.
- No modifiques comportamiento fuera de los criterios descritos en esos ficheros.
- Si detectas discrepancias entre el código y los documentos normativos, **solicita autorización** antes de aplicar cualquier cambio que altere el comportamiento.
- Cuando una tarea no esté cubierta por los documentos, propón el cambio como diff o nota de diseño, pero **no lo apliques sin validación explícita**.

### Confirmación obligatoria
- Antes de realizar refactors o "arreglos" no especificados, **pregunta y espera confirmación**.
- Evita optimizaciones que cambien efectos observables si no están contempladas en los documentos normativos.

### Trazabilidad
- Al realizar un cambio, **referencia siempre** el criterio de aceptación correspondiente de `spec.md`.
- Si un criterio es ambiguo, pide aclaración en lugar de asumir comportamiento.

### Documentación al finalizar cada tarea
- Cualquier cambio de comportamiento observable **debe reflejarse en `spec.md`** antes de dar la tarea por terminada.
- Esto incluye: correcciones de bugs que cambian comportamiento, ajustes de lógica, nuevas reglas de negocio, cambios en validaciones.
- Solo se omite documentar cuando el cambio es **puramente interno** y no altera ningún comportamiento observable (renombrar variable local, reformatear código).
- La regla es: **documenta siempre, salvo que el cambio sea invisible para el usuario**.

## Herramientas

### Documentación técnica
Usa **Context7 MCP** para consultar la documentación más reciente de cualquier librería o framework antes de implementar. No confíes en conocimiento de entrenamiento para APIs de SvelteKit, Svelte 5, Tailwind 4, DaisyUI 5 o Vitest 3.

```
# Ejemplo de uso
mcp__context7__resolve-library-id → mcp__context7__query-docs
```

### Git y GitHub
Usa **`gh`** (GitHub CLI) para commits, push y operaciones de GitHub. Evita comandos `git` directos salvo para consultas (`git log`, `git diff`, `git status`).

```bash
gh pr create   # crear pull request
gh pr merge    # mergear PR
```

### Seguridad — nunca en cliente
- `x-api-key` vive únicamente en `.env` del servidor; nunca en código cliente.
- `emergency_session` cookie: `HttpOnly`, `Secure` (producción), `SameSite=Strict`.

<!-- MANUAL ADDITIONS END -->

## Recent Changes
- 001-proxy-admin-frontend: Plan de implementación completo — 6 fases (A–F), data model, contratos BFF, quickstart

# Implementation Plan: Panel de Administración de Proxies Squid

**Branch**: `001-proxy-admin-frontend` | **Date**: 2026-04-09 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-proxy-admin-frontend/spec.md`

---

## Summary

Panel de administración técnica multi-servidor para proxies Squid, implementado como SPA/SSR en SvelteKit actuando como BFF. Gestiona autenticación (Authentik + emergencia), selección obligatoria de servidor activo y 9 módulos operativos: servidores, IPs, dominios, usuarios, ACL, validación Squid, backups, auditoría y estado. La API key técnica nunca llega al navegador; toda llamada al backend Nest se realiza server-side con inyección de trazabilidad humana.

---

## Technical Context

**Language/Version**: TypeScript 5.x strict / Node.js 22.x LTS
**Primary Dependencies**: SvelteKit 2.x, Svelte 5.x (runes), Tailwind CSS 4.x, DaisyUI 5.x, Vite 6.x
**Storage**: `sessionStorage` (selección de servidor); cookie `HttpOnly` (sesión emergencia); sin base de datos propia
**Testing**: Vitest 3.x + @testing-library/svelte 5.x (unit/integración); Playwright 1.x (E2E); cobertura mínima 80%
**Target Platform**: Navegador desktop (Chrome/Firefox/Edge modernos); SSR Node.js 22
**Project Type**: Web application — SSR/SPA con BFF pattern
**Performance Goals**: Ciclo completo IP→validación→reconfiguración < 2 min (SC-001); diagnóstico de estado < 30 s (SC-002); importación 100 IPs sin degradación visible (SC-008)
**Constraints**: `x-api-key` nunca en cliente; cookie emergencia `HttpOnly/Secure/SameSite=Strict`; paginación cliente-side (< 100 entradas por lista excepto auditoría)
**Scale/Scope**: Panel single-tenant; < 100 IPs/dominios por servidor; auditoría paginada (25/50/100 por página); decenas de backups por servidor

---

## Constitution Check

*GATE: verificado antes de Phase 0. Re-verificado post-Phase 1.*

| Regla constitucional | Estado | Notas |
|----------------------|--------|-------|
| Stack obligatorio (Node 22, SK 2, Svelte 5, TS 5, Tailwind 4, DaisyUI 5) | ✅ Cumple | Todas las dependencias del plan son conformes |
| BFF — navegador nunca llama al backend Nest | ✅ Cumple | Todo en `+page.server.ts` / `+server.ts` / `hooks.server.ts` |
| `x-api-key` solo en `$env/static/private` | ✅ Cumple | `client.ts` inyecta desde env server-side |
| Cabeceras `x-actor-*` construidas server-side | ✅ Cumple | `client.ts` las construye desde `session` |
| Cookie emergencia `HttpOnly/Secure/SameSite=Strict` | ✅ Cumple | `emergency.ts` aplica los atributos correctos |
| Svelte 5 runes en componentes nuevos | ✅ Cumple | Stores clásicos solo para estado cross-module |
| Tema único, sin dark mode | ✅ Cumple | Un único tema DaisyUI `proxy-helper` |
| TypeScript strict mode | ✅ Cumple | `strict: true` en `tsconfig.json` |
| Cobertura tests ≥ 80% | ✅ Planificado | Gate de CI con Vitest coverage |
| WCAG 2.1 AA | ✅ Planificado | Verificado en tests de componentes y E2E |
| Tipos derivados de `openapi.json` | ✅ Cumple | `data-model.md` define tipos desde el contrato |

**No hay violaciones. No se requiere justificación en Complexity Tracking.**

---

## Project Structure

### Documentation (esta feature)

```text
specs/001-proxy-admin-frontend/
├── plan.md              ← Este fichero
├── research.md          ← Decisiones técnicas y rationale
├── data-model.md        ← Tipos TypeScript derivados de openapi.json
├── quickstart.md        ← Setup del proyecto y estructura de directorios
├── contracts/
│   ├── load-functions.md    ← Contratos de retorno de load functions
│   └── api-client.md        ← Firmas del cliente BFF server-side
└── tasks.md             ← Generado por /speckit.tasks
```

### Source Code

```text
src/
├── app.css                          ← Tailwind 4 + DaisyUI 5 + tipografías
├── app.d.ts                         ← App.Locals (session) + App.PageData
├── app.html                         ← data-theme="proxy-helper" en <html>
├── hooks.server.ts                  ← Auth: Authentik → emergencia → null
│
├── lib/
│   ├── types/
│   │   ├── api.ts                   ← Todos los DTOs del backend
│   │   ├── session.ts               ← UserSession, AuthType
│   │   └── ui.ts                    ← AsyncState, Toast, PaginationState
│   │
│   ├── stores/
│   │   ├── server.store.ts          ← selectedServer (writable<ServerDto|null>)
│   │   ├── auth.store.ts            ← currentSession (writable)
│   │   └── ui.store.ts              ← toasts[], backendDown
│   │
│   ├── services/api/
│   │   ├── client.ts                ← apiRequest() con x-api-key + x-actor-*
│   │   ├── servers.ts
│   │   ├── allowedIps.ts
│   │   ├── allowedDomains.ts
│   │   ├── users.ts
│   │   ├── aclTest.ts
│   │   ├── backups.ts
│   │   ├── audit.ts
│   │   ├── squid.ts
│   │   └── system.ts
│   │
│   ├── auth/
│   │   ├── authentik.ts             ← parseAuthentikHeaders, isAuthentikValid
│   │   ├── emergency.ts             ← verifyPassword, cookie helpers
│   │   └── guards.ts                ← requireSession, requireServer (redirect helpers)
│   │
│   ├── utils/
│   │   ├── validation.ts            ← IP, CIDR, dominio, email
│   │   ├── password.ts              ← checkPasswordStrength
│   │   ├── format.ts                ← bytes, uptime, fecha ISO
│   │   └── pagination.ts            ← toApiPagination, fromApiPagination
│   │
│   └── components/
│       ├── layout/
│       │   ├── AppLayout.svelte
│       │   ├── AppHeader.svelte
│       │   └── AppSidebar.svelte
│       ├── server-selector/
│       │   └── ServerSelector.svelte
│       ├── datatable/
│       │   ├── DataTable.svelte
│       │   └── Pagination.svelte
│       ├── forms/
│       │   ├── PasswordField.svelte
│       │   └── PasswordStrength.svelte
│       ├── modals/
│       │   ├── ConfirmModal.svelte
│       │   └── TechnicalDetailModal.svelte
│       ├── banners/
│       │   ├── InactiveBanner.svelte
│       │   ├── EmergencyBanner.svelte
│       │   └── BackendDownBanner.svelte
│       └── health/
│           └── StatusBadge.svelte
│
└── routes/
    ├── +layout.server.ts
    ├── +layout.svelte
    ├── login/
    ├── servidores/
    ├── resumen/
    ├── ips/
    ├── dominios/
    ├── usuarios/
    ├── prueba-acl/
    ├── backups/
    ├── auditoria/
    └── estado/

tests/
├── unit/
│   ├── utils/validation.test.ts
│   ├── utils/password.test.ts
│   └── auth/authentik.test.ts
├── integration/
│   └── services/allowedIps.test.ts
└── e2e/
    ├── auth.spec.ts
    └── server-selection.spec.ts
```

**Structure Decision**: SvelteKit single-project (opción 1 adaptada). El proyecto es puramente frontend/BFF; no hay backend separado en este repositorio.

---

## Implementation Phases (referencia para /speckit.tasks)

### Fase A — Infraestructura base
Scaffolding SvelteKit, configuración Tailwind/DaisyUI, tipos TS, estructura de carpetas, variables de entorno.

### Fase B — Autenticación y layout
`hooks.server.ts`, módulos `auth/`, stores, layout principal, cabecera, sidebar, selector de servidor, guards de ruta.

### Fase C — Módulos de lectura
Pantallas Resumen, Servidores (listado), Estado, Auditoría — enfocadas en load functions y presentación de datos.

### Fase D — Módulos de escritura
Servidores (CRUD), IPs (CRUD + import), Dominios (CRUD + import), Usuarios (formulario), form actions con `use:enhance`.

### Fase E — Módulos operativos
Prueba ACL, Validar/Reconfigurar Squid, Restaurar Backup — confirmaciones y presentación de resultados técnicos.

### Fase F — Tests y calidad
Cobertura unit ≥ 80%, tests de componentes críticos, tests E2E de auth y selección de servidor.

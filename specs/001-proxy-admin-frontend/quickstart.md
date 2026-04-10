# Quickstart — Proxy Helper Frontend

**Feature**: 001-proxy-admin-frontend | **Date**: 2026-04-09

---

## Prerrequisitos

| Herramienta | Versión requerida |
|-------------|-------------------|
| Node.js     | 22.x LTS          |
| npm         | 10.x (incluido con Node 22) |
| git         | cualquier versión reciente |
| gh CLI      | recomendado para commits/PRs |

---

## Scaffolding inicial del proyecto

```bash
# Desde el directorio raíz Frontend/
npm create svelte@latest .
# Seleccionar: SvelteKit / Skeleton project / TypeScript / ESLint + Prettier

npm install
```

## Instalar dependencias

```bash
# Tailwind CSS 4.x + DaisyUI 5.x
npm install -D tailwindcss@next @tailwindcss/vite daisyui@next

# Adaptador Node.js
npm install -D @sveltejs/adapter-node

# Testing
npm install -D vitest @testing-library/svelte @testing-library/jest-dom jsdom
npm install -D @playwright/test
```

## Variables de entorno

Crear `.env` en la raíz del proyecto (nunca commitear):

```bash
# .env
BACKEND_URL=http://localhost:3000
API_KEY=tu-api-key-tecnica
EMERGENCY_PASSWORD=contraseña-de-emergencia
```

> **Seguridad**: `API_KEY` y `EMERGENCY_PASSWORD` son variables privadas del servidor. Usar `$env/static/private` de SvelteKit para acceder a ellas. Nunca exponer en código cliente.

## Configuración base

### `svelte.config.js`
```javascript
import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

export default {
  preprocess: vitePreprocess(),
  kit: {
    adapter: adapter(),
    alias: { $lib: 'src/lib' }
  }
};
```

### `vite.config.ts`
```typescript
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tailwindcss(), sveltekit()]
});
```

### `src/app.css`
```css
@import "tailwindcss";
@plugin "daisyui";

@plugin "daisyui/theme" {
  name: "proxy-helper";
  default: true;
  /* Ver data-model.md sección 4 para los valores de color exactos */
}

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400&display=swap');

:root {
  font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
}

.font-mono, code, .technical {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}
```

---

## Comandos de desarrollo

```bash
npm run dev          # servidor de desarrollo en http://localhost:5173
npm run build        # build de producción en ./build/
npm run preview      # preview del build de producción
npm run check        # svelte-check + tsc (sin errores TypeScript)
npm run lint         # eslint + prettier --check
npm run format       # prettier --write
npm run test         # vitest (unit + integración)
npm run test:e2e     # playwright (requiere servidor en ejecución)
npm run test:ui      # vitest con interfaz gráfica
npm run coverage     # vitest con reporte de cobertura (umbral: 80%)
```

---

## Estructura de directorios objetivo

```text
src/
├── app.css                          ← Tailwind + DaisyUI + tipografías
├── app.d.ts                         ← Declaración de App.Locals y App.PageData
├── app.html                         ← HTML shell con data-theme="proxy-helper"
├── hooks.server.ts                  ← Autenticación: Authentik + emergencia
│
├── lib/
│   ├── types/
│   │   ├── api.ts                   ← DTOs derivados de openapi.json
│   │   ├── session.ts               ← UserSession, AuthType
│   │   └── ui.ts                    ← AsyncState, Toast, PaginationState, etc.
│   │
│   ├── stores/
│   │   ├── server.store.ts          ← selectedServer (writable)
│   │   ├── auth.store.ts            ← currentSession (writable)
│   │   └── ui.store.ts              ← toasts, backendDown (writables)
│   │
│   ├── services/api/
│   │   ├── client.ts                ← apiRequest() — base HTTP con x-api-key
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
│   │   ├── authentik.ts             ← parseAuthentikHeaders(), isAuthentikValid()
│   │   ├── emergency.ts             ← verifyEmergencyPassword(), createSession()
│   │   └── guards.ts                ← requireSession(), requireServer()
│   │
│   ├── utils/
│   │   ├── validation.ts            ← validateIp(), validateDomain(), validateEmail()
│   │   ├── password.ts              ← checkPasswordStrength()
│   │   ├── format.ts                ← formatBytes(), formatUptime(), formatDate()
│   │   └── pagination.ts            ← toApiPagination(), fromApiPagination()
│   │
│   └── components/
│       ├── layout/
│       │   ├── AppLayout.svelte     ← sidebar + header + content slot
│       │   ├── AppHeader.svelte     ← logo + ServerSelector + usuario + logout
│       │   └── AppSidebar.svelte    ← navegación principal
│       ├── server-selector/
│       │   └── ServerSelector.svelte
│       ├── datatable/
│       │   ├── DataTable.svelte     ← tabla densa reutilizable
│       │   └── Pagination.svelte    ← paginación prev/next + selector tamaño
│       ├── forms/
│       │   ├── PasswordField.svelte ← input password + toggle visibilidad
│       │   └── PasswordStrength.svelte
│       ├── modals/
│       │   ├── ConfirmModal.svelte  ← confirmación destructiva
│       │   └── TechnicalDetailModal.svelte ← detalle expandible de errores/audit
│       ├── banners/
│       │   ├── InactiveBanner.svelte     ← servidor desactivado
│       │   ├── EmergencyBanner.svelte    ← sesión de emergencia
│       │   └── BackendDownBanner.svelte  ← backend inaccesible
│       └── health/
│           └── StatusBadge.svelte   ← badge semáforo (online/offline/unknown)
│
└── routes/
    ├── +layout.server.ts            ← session + backendDown para todas las rutas
    ├── +layout.svelte               ← AppLayout + toasts + banners globales
    ├── login/
    │   ├── +page.server.ts
    │   └── +page.svelte
    ├── servidores/
    │   ├── +page.server.ts
    │   └── +page.svelte
    ├── resumen/
    │   ├── +page.server.ts
    │   └── +page.svelte
    ├── ips/
    │   ├── +page.server.ts
    │   └── +page.svelte
    ├── dominios/
    │   ├── +page.server.ts
    │   └── +page.svelte
    ├── usuarios/
    │   ├── +page.server.ts
    │   └── +page.svelte
    ├── prueba-acl/
    │   ├── +page.server.ts
    │   └── +page.svelte
    ├── backups/
    │   ├── +page.server.ts
    │   └── +page.svelte
    ├── auditoria/
    │   ├── +page.server.ts
    │   └── +page.svelte
    └── estado/
        ├── +page.server.ts
        └── +page.svelte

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

---

## Variables de entorno de referencia

| Variable | Dónde se usa | Privada |
|----------|--------------|---------|
| `BACKEND_URL` | `client.ts` | Sí (`$env/static/private`) |
| `API_KEY` | `client.ts` | Sí (`$env/static/private`) |
| `EMERGENCY_PASSWORD` | `emergency.ts` | Sí (`$env/static/private`) |
| `NODE_ENV` | `emergency.ts` (Secure cookie) | No |

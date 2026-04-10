# Research: Panel de Administración de Proxies Squid

**Feature**: 001-proxy-admin-frontend | **Date**: 2026-04-09

---

## 1. Gestión de estado — Svelte 5 runes vs. stores clásicos

**Decision**: Runes (`$state`, `$derived`) para estado local de componentes y páginas; stores de Svelte (`writable`) solo para estado global que necesita ser accedido fuera del árbol de componentes (guards, hooks, contexto de servidor).

**Rationale**: Las runes son el modelo reactivo nativo de Svelte 5 y eliminan el boilerplate de `.subscribe()`. Sin embargo, los stores siguen siendo necesarios para estado que cruza módulos server-side (auth, servidor seleccionado) ya que las runes son solo para componentes.

**Alternatives considered**:
- Solo runes: no funciona fuera de componentes (`hooks.server.ts`, `api/client.ts`).
- Solo stores clásicos: ignoraría la nueva API de Svelte 5, contradice la constitución.

**Implementation pattern**:
```typescript
// store global (accesible fuera de componentes)
// src/lib/stores/server.store.ts
export const selectedServer = writable<ServerDto | null>(null);

// estado local de componente (rune)
let isSubmitting = $state(false);
let items = $state<AllowedIpDto[]>([]);
```

---

## 2. Mutaciones — Form actions vs. fetch cliente

**Decision**: Form actions de SvelteKit (`+page.server.ts` `actions`) con `use:enhance` para todas las mutaciones (crear, editar, eliminar, importar). Fetch cliente solo como último recurso (no hay casos identificados que lo requieran).

**Rationale**: Las form actions ejecutan en servidor, lo que garantiza que `x-api-key` y las cabeceras `x-actor-*` nunca llegan al cliente. Con `use:enhance` la UX es idéntica a una SPA (sin recarga de página). Cumple la regla BFF de la constitución de forma natural.

**Alternatives considered**:
- `fetch` desde `+page.ts` (client-side): expone la API key al cliente. Prohibido por constitución.
- API routes (`+server.ts`): añade una capa extra innecesaria. Las form actions son más directas para operaciones de formulario.

---

## 3. Autenticación — hooks.server.ts + event.locals

**Decision**: Toda la lógica de autenticación y autorización vive en `src/hooks.server.ts`. El resultado se propaga en `event.locals.session`. Cada `+page.server.ts` que requiere auth lee `locals.session` sin repetir la lógica.

**Rationale**: Centraliza la seguridad en un único punto. `event.locals` es el mecanismo oficial de SvelteKit para datos request-scoped. Facilita testing: se puede mockear `locals` en tests de load functions.

**Session shape**:
```typescript
// src/app.d.ts
declare global {
  namespace App {
    interface Locals {
      session: {
        uid: string;
        username: string;
        authType: 'authentik' | 'emergency';
      } | null;
    }
  }
}
```

**Flujo de autenticación en hooks**:
1. Leer cabeceras Authentik → si válidas y grupo correcto → session Authentik
2. Si no → leer cookie `emergency_session` → si válida → session emergencia
3. Si no → `locals.session = null` → guard redirige a `/login`
4. Si cabeceras Authentik parciales → `locals.session = null` (sesión inválida)

---

## 4. DaisyUI 5.x — Tema personalizado

**Decision**: Un único tema DaisyUI personalizado definido en `src/app.css` con las variables CSS de la paleta `baltic_blue / tropical_teal / emerald / light_green / tea_green`. Se aplica con el atributo `data-theme="proxy-helper"` en `<html>`.

**Rationale**: DaisyUI 5.x usa custom properties CSS (`--color-primary`, `--color-secondary`, etc.) que mapean directamente sobre la paleta del producto. Un único tema elimina la complejidad de dark mode (prohibido por constitución).

**Palette mapping**:
```css
[data-theme="proxy-helper"] {
  --color-primary: oklch(/* baltic_blue */);
  --color-secondary: oklch(/* tropical_teal */);
  --color-success: oklch(/* emerald */);
  --color-info: oklch(/* light_green */);
  --color-base-100: oklch(/* tea_green suave */);
  --color-error: oklch(/* red-600 Tailwind */);
  --color-warning: oklch(/* amber-500 Tailwind */);
}
```

---

## 5. Tailwind 4.x — Configuración

**Decision**: Configuración en `tailwind.config.ts` con plugin DaisyUI. Los tokens de color personalizados (`baltic-blue`, `tropical-teal`, etc.) se definen en `theme.extend.colors` para poder usar clases utilitarias directas (`text-baltic-blue-600`, `bg-tea-green-100`) además del sistema de temas DaisyUI.

**Rationale**: Tailwind 4.x mantiene compatibilidad con la configuración TypeScript. La extensión de colors permite granularidad en componentes donde las clases semánticas de DaisyUI son insuficientes.

---

## 6. Tipos TypeScript — Manual vs. codegen

**Decision**: Tipos derivados manualmente de `openapi.json` en `src/lib/types/`. No se usa codegen (`openapi-typescript`, `swagger-codegen`) en esta fase.

**Rationale**: El openapi.json es estable y los tipos son pocos (~15 DTOs). Añadir una herramienta de codegen introduce complejidad de build innecesaria para este tamaño. Los tipos se mantienen en `src/lib/types/api.ts` y se revisan cuando cambia `openapi.json`.

**Alternatives considered**:
- `openapi-typescript`: añade paso de build, dependencia extra. Beneficio marginal para 15 DTOs.

---

## 7. Paginación de auditoría — cliente-side con parámetros server

**Decision**: La tabla de auditoría envía `limit` y `offset` al backend calculados desde el estado de paginación UI (página actual × tamaño de página). El componente gestiona el estado de paginación localmente con runes.

**Rationale**: Aunque el volumen general es < 100 entradas por lista, la auditoría crece sin límite temporal. Enviar `limit`/`offset` al backend desde el primer día es correcto. El UI abstrae estos parámetros en "página X de Y" con selector de tamaño.

---

## 8. Gestión de errores global — banner + errores locales

**Decision**: El layout raíz (`+layout.server.ts`) intenta un health check del backend al cargar. Si falla, propaga `backendDown: true` al layout. El componente `Layout.svelte` muestra un `BackendDownBanner` global. Cada sección gestiona sus propios errores de forma independiente.

**Rationale**: Acordado en sesión de clarificación (Q3). No se bloquea la navegación ni se muestra pantalla de error completa.

**Implementation**:
```typescript
// src/routes/+layout.server.ts
export const load: LayoutServerLoad = async ({ locals, fetch }) => {
  let backendDown = false;
  try {
    await systemApi.getStatus(fetch);
  } catch {
    backendDown = true;
  }
  return { session: locals.session, backendDown };
};
```

---

## 9. Validación IP/CIDR — cliente

**Decision**: Usar regex para IPv4, IPv6 y CIDR en `src/lib/utils/validation.ts`. No se añade dependencia externa (p.ej. `ip-address`) dado el alcance limitado.

**IPv4+CIDR regex** (suficiente para este dominio):
```typescript
const IPV4_CIDR = /^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/;
const IPV6 = /^[\da-fA-F:]+$/; // simplificado; validación completa si se requiere
```

---

## 10. Indicador de fortaleza de contraseña

**Decision**: Implementación propia sin librería. Lógica en `src/lib/utils/password.ts`: puntúa cada criterio (mayúscula, minúscula, número, carácter especial, longitud) y devuelve un nivel `weak | fair | strong`. El componente `PasswordStrength.svelte` visualiza el resultado.

**Rationale**: Los criterios son exactamente los definidos en spec FR-024. Una librería genérica no añade valor y los requisitos son fijos.

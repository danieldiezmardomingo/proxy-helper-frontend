# Proxy Helper — Frontend Constitution

## I. Stack Tecnológico Obligatorio (NON-NEGOTIABLE)

El proyecto usará **exclusivamente** las siguientes tecnologías y versiones. Ninguna fase ni implementación puede sustituirlas, omitirlas o mezclarlas con alternativas no listadas aquí.

### Runtime y framework principal
| Tecnología       | Versión mínima | Notas                                      |
|------------------|----------------|--------------------------------------------|
| Node.js          | 22.x LTS       | "Iron" LTS; no usar versiones impares      |
| SvelteKit        | 2.x            | Con adaptador `@sveltejs/adapter-node`     |
| Svelte           | 5.x            | Usar runes (`$state`, `$derived`, etc.)    |
| TypeScript       | 5.x            | Estricto — `strict: true` en tsconfig      |
| Vite             | 6.x            | Bundler subyacente de SvelteKit            |

### Estilo y componentes UI
| Tecnología  | Versión mínima | Notas                                                   |
|-------------|----------------|---------------------------------------------------------|
| Tailwind CSS | 4.x           | Configuración en `tailwind.config.ts`                   |
| DaisyUI      | 5.x           | Plugin de Tailwind; un único tema personalizado         |

### Testing
| Tecnología         | Versión mínima | Notas                                        |
|--------------------|----------------|----------------------------------------------|
| Vitest             | 3.x            | Unit e integración                           |
| @testing-library/svelte | 5.x      | Test de componentes                          |
| Playwright         | 1.x            | E2E sobre rutas críticas                     |

### Tipografías
| Tipografía      | Uso                                                          |
|-----------------|--------------------------------------------------------------|
| Inter           | Tipografía principal de toda la interfaz                     |
| JetBrains Mono  | **Solo** para: IDs, hashes, requestIds, rutas, datos técnicos|

Ambas se cargarán desde Google Fonts o se auto-hospedarán; nunca se usará `system-ui` como única fuente en contextos de datos técnicos.

---

## II. Arquitectura BFF — Separación Navegador / SvelteKit / Backend (NON-NEGOTIABLE)

### Regla absoluta de comunicación
```
Navegador  →  SvelteKit (server-side)  →  Backend Nest
```

- El navegador **nunca** llama directamente al backend Nest.
- Toda llamada al backend se realiza desde código server-side de SvelteKit (`+page.server.ts`, `+server.ts`, `hooks.server.ts`).
- No se expondrán endpoints del backend Nest desde el cliente bajo ninguna circunstancia.

### API Key técnica
- La cabecera `x-api-key` se inyecta **únicamente** en el server-side de SvelteKit.
- Su valor se lee desde variable de entorno del servidor (`process.env` / `$env/static/private`).
- Nunca aparecerá en: `$env/static/public`, `$env/dynamic/public`, localStorage, cookies accesibles desde JS, ni en ninguna respuesta enviada al navegador.

### Trazabilidad humana
SvelteKit añadirá en cada petición al backend:
- `x-actor-username` — nombre del usuario humano autenticado
- `x-actor-uid` — UID del usuario
- `x-actor-auth-type` — `authentik` | `emergency`

Estas cabeceras se construyen server-side a partir de la sesión; nunca se aceptan desde el navegador.

---

## III. Autenticación y Autorización (NON-NEGOTIABLE)

### Modo principal — Authentik
- SvelteKit lee las cabeceras `x-authentik-uid`, `x-authentik-username`, `x-authentik-groups` **en el servidor**.
- Acceso concedido si: existen `uid` + `username` **y** `groups` contiene `Proxy-Users` (comparación case-insensitive).
- Cabeceras parciales → sesión inválida → denegar acceso.
- Cabeceras válidas pero sin grupo → autenticado pero no autorizado → pantalla de acceso denegado.

### Modo de emergencia — Login local
- Disponible en `/login` **solo cuando no existen cabeceras Authentik válidas**.
- Tras login correcto se establece cookie `emergency_session`:
  - `HttpOnly: true`
  - `Secure: true` (producción)
  - `SameSite: Strict`
- El usuario visible será `admin`; `authType` será `emergency`.
- **Prioridad**: si llegan cabeceras Authentik válidas, siempre tienen prioridad sobre la cookie de emergencia.

### Logout
- Sesión Authentik: no se implementa logout federado en esta fase.
- Sesión de emergencia: borrar cookie → redirigir a `/login`.

### Guards de ruta
Toda ruta privada se protegerá en `hooks.server.ts` verificando:
1. sesión válida (Authentik o emergencia)
2. pertenencia al grupo `Proxy-Users`
3. servidor seleccionado (para rutas operativas)

---

## IV. Modelo Multi-Servidor (NON-NEGOTIABLE)

- Siempre debe existir un **servidor seleccionado** para operar.
- Sin servidor seleccionado, las rutas operativas están bloqueadas.
- La selección se persiste en un store global de Svelte (`server.store.ts`) y opcionalmente en `sessionStorage`.
- Al recargar, se intenta restaurar la última selección válida; si el servidor ya no existe o está eliminado, se fuerza nueva selección.
- El selector de servidor estará siempre visible en la cabecera superior.

### Estado lógico de servidor (`isActive`)
Si `isActive === false`, **todas** las operaciones operativas están bloqueadas en cliente y servidor:
- Alta/edición/borrado/importación de IPs y dominios
- Creación de usuarios
- Prueba ACL, validación, reconfiguración
- Restauración de backups

La única acción permitida es **activar el servidor**. La interfaz mostrará un banner de advertencia claro.

---

## V. Principios de UI/UX (NON-NEGOTIABLE)

### Tema visual
- Un **único** tema DaisyUI personalizado basado en la paleta de producto.
- **Sin** variantes claro/oscuro. El tema es idéntico en cualquier configuración del sistema operativo.
- `prefers-color-scheme` se ignora expresamente.

### Paleta de color
| Token          | Uso principal                                  |
|----------------|------------------------------------------------|
| `baltic_blue`  | Color principal de interfaz, sidebar, cabecera |
| `tropical_teal`| Color secundario, acciones secundarias         |
| `emerald`      | Éxito, confirmación                            |
| `light_green`  | Resaltados suaves, estados positivos           |
| `tea_green`    | Superficies suaves, fondos destacados          |
| Rojo Tailwind  | Error (escala `red-*` de Tailwind)             |
| Ámbar Tailwind | Warning (escala `amber-*` de Tailwind)         |

### Idioma
- **Toda** la interfaz está en **español**: labels, mensajes, tooltips, validaciones, estados vacíos.
- El código (variables, funciones, tipos) puede estar en inglés.

### Animaciones
- Solo animaciones estándar de Tailwind (`transition`, `duration-*`, `ease-*`) o comportamiento nativo de DaisyUI.
- Sin animaciones complejas personalizadas (no se usarán librerías de animación adicionales como Motion, GSAP, etc.).

### Densidad y layout
- UI **densa y operativa**; se prioriza la cantidad de información visible sobre el espacio en blanco.
- Layout: sidebar izquierdo fijo + cabecera superior + área principal.
- Prioridad de diseño: escritorio → tablet (responsive funcional) → móvil (soporte mínimo, no es prioridad).

---

## VI. Separación de Responsabilidades (NON-NEGOTIABLE)

### Estructura de capas del código
```
src/
  lib/
    services/api/     ← Lógica de llamadas al backend (BFF, server-side)
    stores/           ← Estado global de la aplicación (Svelte stores)
    auth/             ← Lógica de autenticación/autorización
    components/       ← Componentes de presentación puros (no llaman a la API directamente)
    utils/            ← Funciones puras reutilizables
    types/            ← Tipos TypeScript compartidos (derivados de OpenAPI)
  routes/             ← Páginas SvelteKit con load functions server-side
```

### Reglas de separación
- Los componentes de presentación (`lib/components/`) **no** importan directamente de `services/api/`.
- Los datos llegan a los componentes vía props desde las `load` functions de SvelteKit.
- La lógica de negocio (validaciones, transformaciones) vive en `utils/` o `stores/`, no embebida en componentes.
- Los tipos del dominio se derivan del `openapi.json` del repositorio; es la fuente autoritativa de contratos.

---

## VII. Calidad y Testing

### Cobertura mínima
- **Cobertura de líneas: ≥ 80%** (aplicada con Vitest + `v8` coverage)
- La cobertura se comprueba como parte del pipeline de CI; un PR no se fusiona si baja del umbral.

### Qué se debe testear
| Área                          | Tipo de test          | Obligatorio |
|-------------------------------|-----------------------|-------------|
| Funciones de `utils/`         | Unit (Vitest)         | Sí          |
| Funciones de `auth/`          | Unit (Vitest)         | Sí          |
| Servicios de `services/api/`  | Integration (Vitest + mock fetch) | Sí |
| Componentes críticos          | Component (Testing Library) | Sí    |
| Flujo de login / guard rutas  | E2E (Playwright)      | Sí          |
| Flujo servidor desactivado    | E2E (Playwright)      | Sí          |

### Prohibiciones de testing
- No se mockea la capa de `stores/` en tests de componentes si puede evitarse; usar estado real cuando sea posible.
- Los tests de `services/api/` mockean `fetch` o usan un servidor MSW; nunca llaman a un backend real en CI.

---

## VIII. Seguridad

- `x-api-key` **jamás** aparece en código cliente, localStorage, cookies JS-accesibles, o logs de servidor visibles.
- `emergency_session` es `HttpOnly`, `Secure` (producción), `SameSite=Strict`.
- No se loguean credenciales, contraseñas ni tokens en ninguna capa.
- Las cabeceras de trazabilidad (`x-actor-*`) solo se construyen server-side; se ignoran si provienen del navegador.
- Las rutas privadas se guardan en `hooks.server.ts`; la protección nunca depende únicamente de lógica cliente.
- Toda entrada de usuario se valida tanto en cliente (UX) como en servidor (seguridad).

---

## IX. Mensajes de Error y Observabilidad

- Los mensajes de error deben ser **técnicos, claros y útiles** en español.
- Si el backend devuelve detalle técnico, debe mostrarse en un bloque **expandible** (no se oculta ni se reemplaza por un mensaje genérico).
- Los estados que toda pantalla debe contemplar: `loading`, `empty`, `success`, `error`, `submitting`, `disabled`.
- Los toasts son para confirmaciones rápidas y errores simples.
- Los banners inline son para estados estructurales (servidor desactivado, sesión emergencia, acceso denegado).
- Los modales técnicos son para detalles expandibles de auditoría, errores de backend y resultados de validate/reconfigure.

---

## X. Accesibilidad

- Seguir las pautas **WCAG 2.1 nivel AA** como mínimo.
- Todo elemento interactivo debe ser accesible por teclado.
- Los formularios deben tener labels asociados correctamente (`for`/`id` o `aria-label`).
- Los mensajes de error de formulario deben estar vinculados al campo con `aria-describedby`.
- Las tablas de datos deben usar `<th scope>` correcto.
- Los modales deben gestionar el foco correctamente (focus trap mientras están abiertos).
- Las notificaciones toast deben usar `role="status"` o `role="alert"` según la urgencia.
- Los colores no son el único indicador de estado (usar también iconos o texto).

---

## XI. Fuente de Verdad del Contrato API

- El fichero `openapi.json` ubicado en la raíz del repositorio es la **fuente autoritativa** del contrato con el backend Nest.
- Los tipos TypeScript de dominio se generan o derivan de ese fichero; no se inventan a mano.
- Cualquier discrepancia entre el código y `openapi.json` debe resolverse actualizando el código, nunca ignorando el contrato.

---

## XII. Convenciones de Código

### Svelte 5 — uso de runes (NON-NEGOTIABLE)
- Usar **runes** (`$state`, `$derived`, `$effect`, `$props`) en lugar de la API de Svelte 4 (`writable`, `readable`, `derived` de `svelte/store`) en componentes nuevos.
- Los stores de Svelte (`lib/stores/`) sí pueden usar la API de stores clásica cuando necesiten ser accedidos fuera del árbol de componentes (server-side, utils).
- **Prohibido** mezclar runes con `export let` para props en el mismo componente; usar siempre `$props()`.

```svelte
<!-- ✅ Correcto -->
<script lang="ts">
  let { label, value }: { label: string; value: string } = $props();
  let count = $state(0);
  let double = $derived(count * 2);
</script>

<!-- ❌ Incorrecto — Svelte 4 en componente nuevo -->
<script lang="ts">
  export let label: string;
  import { writable } from 'svelte/store';
</script>
```

### SvelteKit — separación server/client
- Las `load` functions de páginas operativas van en `+page.server.ts`, nunca en `+page.ts`, para garantizar que el código server-side no se exponga al cliente.
- Los `+server.ts` (API routes) se usan solo para endpoints que necesita el cliente directamente (si aplica); preferir `+page.server.ts` + `form actions`.
- Las `form actions` de SvelteKit son preferibles a llamadas `fetch` desde el cliente para mutaciones.

```typescript
// ✅ src/routes/ips/+page.server.ts
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  // locals.session viene de hooks.server.ts
  const data = await getAllowedIps(locals.session.serverId);
  return { ips: data };
};
```

### TypeScript — modo estricto
- `strict: true` en `tsconfig.json` es obligatorio y no se desactiva.
- No usar `any`; usar `unknown` cuando el tipo no se conoce y hacer narrowing explícito.
- Los tipos del dominio se derivan de `openapi.json`; no se inventan tipos manualmente para entidades del backend.
- Usar tipos de utilidad de TypeScript (`Partial`, `Pick`, `Omit`, `Readonly`) en lugar de redefinir interfaces.

### Componentes — estructura y responsabilidades
- Un componente de presentación recibe datos por props y emite eventos; **no** importa de `services/api/`.
- La lógica de validación de formularios reutilizable va en `lib/utils/validation.ts`, no embebida en el componente.
- Los componentes de más de ~200 líneas son candidatos a dividirse; evaluar antes de añadir más lógica.
- Nombrar componentes en PascalCase (`DataTable.svelte`, `ServerSelector.svelte`).

### Gestión de errores
- Los errores del backend se tipan con la estructura del `openapi.json`; no se capturan como `catch (e: any)`.
- En server-side, los errores de red se transforman en respuestas estructuradas antes de llegar al componente.
- Nunca se silencian errores con `catch (() => {})` vacío.

### Testing
- Los ficheros de test se colocan junto al fichero que testean: `utils/validation.test.ts`, `components/DataTable.test.ts`.
- Los tests de componentes usan `@testing-library/svelte` con queries semánticas (`getByRole`, `getByLabelText`), no queries por clase CSS.
- Los mocks de `fetch` usan `vi.fn()` de Vitest; no se usa MSW salvo que la complejidad lo justifique.
- Cada test describe exactamente un comportamiento; evitar tests de "todo funciona" sin aserciones específicas.

### Estilo y clases CSS
- Usar clases de Tailwind directamente en el markup; **no** crear clases CSS personalizadas salvo para animaciones que Tailwind no cubre (y la constitución permite solo las estándar).
- Usar las clases semánticas de DaisyUI (`btn`, `card`, `badge`, `alert`, etc.) antes de construir equivalentes con Tailwind puro.
- No usar estilos inline (`style="..."`) salvo para valores dinámicos que no se pueden expresar con clases.

---

## Governance

- Esta constitución **tiene prioridad** sobre cualquier otra guía, convención de equipo o preferencia personal.
- Ninguna fase de implementación, historia de usuario ni PR puede contradecir los principios marcados como **NON-NEGOTIABLE**.
- Las enmiendas requieren:
  1. Documentación del motivo del cambio
  2. Aprobación explícita del equipo
  3. Plan de migración si hay código existente afectado
- Todo PR debe verificar el cumplimiento de esta constitución antes de fusionarse.
- La complejidad añadida debe justificarse; se aplican los principios YAGNI y KISS.

**Version**: 1.1.0 | **Ratified**: 2026-04-09 | **Last Amended**: 2026-04-09

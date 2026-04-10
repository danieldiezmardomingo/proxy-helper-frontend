# Tasks: Panel de Administración de Proxies Squid

**Input**: Design documents from `specs/001-proxy-admin-frontend/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓, quickstart.md ✓

**Organización**: Tareas agrupadas por historia de usuario para permitir implementación y validación independiente de cada una.

## Formato: `[ID] [P?] [Story?] Descripción con ruta de fichero`

- **[P]**: Se puede ejecutar en paralelo (ficheros diferentes, sin dependencias incompletas)
- **[Story]**: Historia de usuario a la que pertenece la tarea (US1–US11)
- Rutas relativas a la raíz del proyecto SvelteKit (`src/`)

---

## Phase 1: Setup — Infraestructura base

**Purpose**: Scaffolding del proyecto, configuración de herramientas, tipos base. Sin esto nada puede compilar.

- [X] T001 Crear proyecto SvelteKit 2 con TypeScript strict en el directorio raíz siguiendo `quickstart.md` (scaffolding + `svelte.config.js` + `vite.config.ts`)
- [X] T002 Instalar y configurar Tailwind CSS 4.x con `@tailwindcss/vite` en `vite.config.ts`
- [X] T003 Instalar y configurar DaisyUI 5.x como plugin de Tailwind; definir tema `proxy-helper` en `src/app.css` con la paleta de la constitución
- [X] T004 [P] Configurar `@sveltejs/adapter-node` en `svelte.config.js`
- [X] T005 [P] Configurar ESLint + Prettier para TypeScript/Svelte en `.eslintrc` y `.prettierrc`
- [X] T006 [P] Configurar Vitest 3.x con `jsdom` y cobertura v8 en `vite.config.ts`; umbral de cobertura 80% en `vitest.config.ts`
- [X] T007 [P] Configurar Playwright en `playwright.config.ts` con baseURL `http://localhost:5173`
- [X] T008 Crear `src/app.html` con `data-theme="proxy-helper"` en `<html>` e importación de fuentes Inter + JetBrains Mono
- [X] T009 [P] Crear `src/app.d.ts` con `App.Locals` (`session: UserSession | null`) y `App.PageData` (`session`, `backendDown`) según `data-model.md` sección 4
- [X] T010 [P] Crear `src/lib/types/api.ts` con todos los DTOs de `openapi.json` según `data-model.md` sección 1
- [X] T011 [P] Crear `src/lib/types/session.ts` (`UserSession`, `AuthType`) y `src/lib/types/ui.ts` (`AsyncState`, `Toast`, `PaginationState`, `PasswordStrength`) según `data-model.md` sección 2

**Checkpoint**: `npm run check` sin errores TypeScript; `npm run dev` levanta el servidor

---

## Phase 2: Foundational — Auth, BFF y Layout

**Purpose**: Autenticación, cliente BFF, stores globales, layout principal y utils. BLOQUEA todas las historias de usuario.

**⚠️ CRÍTICO**: Ninguna historia de usuario puede comenzar hasta que esta fase esté completa.

- [X] T012 [P] Crear `src/lib/auth/authentik.ts` con `parseAuthentikHeaders(headers)` e `isAuthentikValid(parsed)` según lógica de constitución sección III
- [X] T013 [P] Crear `src/lib/auth/emergency.ts` con `verifyEmergencyPassword(password)`, `createEmergencySession()`, `setEmergencyCookie(cookies)` y `clearEmergencyCookie(cookies)` usando `$env/static/private`
- [X] T014 Crear `src/lib/auth/guards.ts` con `requireSession(locals, url): redirect | null` y `requireServer(serverStore, url): redirect | null`
- [X] T015 Crear `src/lib/services/api/client.ts` con `apiRequest<T>(fetch, method, path, session, body?)` que inyecta `x-api-key` desde `$env/static/private` y cabeceras `x-actor-username`, `x-actor-uid`, `x-actor-auth-type` desde `session`
- [X] T016 [P] Crear `src/lib/stores/server.store.ts` con `selectedServer: Writable<ServerDto | null>` y constante `SERVER_STORAGE_KEY`
- [X] T017 [P] Crear `src/lib/stores/auth.store.ts` (`currentSession`) y `src/lib/stores/ui.store.ts` (`toasts`, `backendDown`)
- [X] T018 [P] Crear `src/lib/utils/validation.ts` con `validateIp(value)`, `validateCidr(value)`, `validateDomain(value)`, `validateEmail(value)` — retornan `FieldValidation`
- [X] T019 [P] Crear `src/lib/utils/password.ts` con `checkPasswordStrength(password): PasswordStrength` que evalúa los criterios de FR-024
- [X] T020 [P] Crear `src/lib/utils/format.ts` con `formatBytes(n)`, `formatUptime(seconds)`, `formatDate(iso)` y `src/lib/utils/pagination.ts` con `toApiPagination(page, pageSize)` y `fromApiPagination(total, pageSize)`
- [X] T021 Crear `src/hooks.server.ts` con lógica completa: Authentik válido → session; Authentik parcial → session null; sin Authentik → leer cookie emergencia; ninguno → session null; propagar en `event.locals.session`
- [X] T022 Crear `src/routes/+layout.server.ts` con `load()` que llama a `system.getStatus()`, maneja error → `backendDown: true`, y retorna `{ session: locals.session, backendDown }`
- [X] T023 [P] Crear `src/lib/components/banners/InactiveBanner.svelte`, `EmergencyBanner.svelte` y `BackendDownBanner.svelte` usando clases DaisyUI `alert`
- [X] T024 [P] Crear `src/lib/components/health/StatusBadge.svelte` con prop `status: 'online'|'offline'|'unknown'` y badges de color semáforo
- [X] T025 [P] Crear `src/lib/components/layout/AppSidebar.svelte` con las 9 entradas de navegación del sidebar (Resumen, Servidores, IPs, Dominios, Usuarios, Prueba ACL, Backups, Auditoría, Estado)
- [X] T026 [P] Crear `src/lib/components/layout/AppHeader.svelte` con slots para logo, ServerSelector (placeholder), usuario activo, badge tipo sesión y botón logout
- [X] T027 Crear `src/lib/components/layout/AppLayout.svelte` con sidebar + header + área de contenido
- [X] T028 Crear `src/routes/+layout.svelte` que usa `AppLayout`, renderiza `BackendDownBanner` y `EmergencyBanner` según `data.backendDown` y `data.session.authType`; hidrata stores `currentSession` y `backendDown`

**Checkpoint**: Layout visible en `/`; banner de backend down al apagar el servidor mock

---

## Phase 3: US1 + US2 (P1) — Autenticación y Selector de Servidor 🎯 MVP

**Goal**: El usuario puede autenticarse (Authentik o emergencia) y seleccionar el servidor activo. Sin esto la app no es operable.

**Independent Test**: Acceder con cabeceras Authentik → ver la app. Acceder sin ellas → ver `/login`. Login emergencia correcto → ver la app con badge "emergencia". Cambiar servidor → todos los datos cambian.

### US1 — Autenticación

- [X] T029 [P] [US1] Crear `src/routes/login/+page.server.ts` con `load()` (redirige a `/resumen` si hay sesión) y `action default` que valida contraseña de emergencia y establece cookie `emergency_session` `HttpOnly/Secure/SameSite=Strict`
- [X] T030 [US1] Crear `src/routes/login/+page.svelte` con formulario de login de emergencia, estados de error inline y mensaje de acceso denegado cuando hay sesión Authentik sin grupo `Proxy-Users`
- [X] T031 [P] [US1] Crear `tests/unit/auth/authentik.test.ts` con casos: headers válidos, parciales, sin grupo, grupo case-insensitive

### US2 — Selector de Servidor

- [X] T032 [P] [US2] Crear `src/lib/services/api/servers.ts` con función `listServers(fetch, session)`
- [X] T033 [US2] Crear `src/lib/components/server-selector/ServerSelector.svelte` con dropdown de servidores, badge de estado (`isActive`), y lógica de persistencia en `sessionStorage` usando `SERVER_STORAGE_KEY`; emite evento `serverChange`
- [X] T034 [US2] Actualizar `AppHeader.svelte` para incluir `ServerSelector` real; conectar con `selectedServer` store; redirigir a `/servidores` con banner si el servidor seleccionado se elimina
- [X] T035 [P] [US2] Crear `tests/e2e/auth.spec.ts` con flujos: Authentik válido → acceso, sin grupo → denegado, emergencia correcto, emergencia incorrecto, logout emergencia
- [X] T036 [P] [US2] Crear `tests/e2e/server-selection.spec.ts` con flujos: sin servidor → bloqueado, seleccionar → datos cambian, reload → restaura selección

**Checkpoint**: Login funcional; selector visible; rutas operativas bloqueadas sin servidor; `npm run test:e2e -- auth` verde

---

## Phase 4: US3 (P2) — Gestión de Servidores y Resumen

**Goal**: El administrador puede ver, crear, editar, eliminar y activar/desactivar servidores. La pantalla de resumen muestra el estado del servidor activo.

**Independent Test**: Crear servidor con campos obligatorios → aparece en listado → editarlo → desactivarlo → verificar bloqueo → reactivarlo → eliminarlo con confirmación.

- [X] T037 [P] [US3] Ampliar `src/lib/services/api/servers.ts` con `createServer`, `getServer`, `updateServer`, `deleteServer`, `deactivateServer`, `getServerStatus` según `contracts/api-client.md`
- [X] T038 [P] [US3] Crear `src/lib/components/modals/ConfirmModal.svelte` con prop `message`, `destructive?: boolean`, slots para contenido adicional y eventos `confirm`/`cancel`
- [X] T039 [P] [US3] Crear `src/lib/components/datatable/DataTable.svelte` con props `columns`, `rows`, estados `loading/empty/error` y slot de acciones por fila; scroll horizontal; alta densidad
- [X] T040 [US3] Crear `src/routes/servidores/+page.server.ts` con `load()` + actions: `createServer`, `updateServer`, `deleteServer`, `toggleActive`, `selectServer`
- [X] T041 [US3] Crear `src/routes/servidores/+page.svelte` con tabla DataTable de servidores, modal de creación/edición (`ServerFormModal`), confirmaciones de borrado/desactivación y acción "seleccionar"
- [X] T042 [P] [US3] Crear `src/lib/components/forms/ServerFormModal.svelte` con campos separados para creación (todos) y edición (sin host/sshPort/sshUser), validación inline
- [X] T043 [US3] Crear `src/routes/resumen/+page.server.ts` con `load()` que obtiene server, serverStatus, ipCount y domainCount en paralelo; guard de servidor seleccionado
- [X] T044 [US3] Crear `src/routes/resumen/+page.svelte` con tarjetas de datos del servidor, indicadores de estado, conteos de IPs/dominios y accesos rápidos (botones a validate, reconfigure, backups, ACL)

**Checkpoint**: Listado de servidores funcional; resumen muestra datos del servidor activo; banner de inactivo visible

---

## Phase 5: US4 (P2) — IPs Permitidas

**Goal**: El administrador gestiona la allowlist de IPs del servidor activo: ver, añadir, reemplazar, eliminar, importar en masa.

**Independent Test**: Añadir IP válida → aparece en lista. Añadir IP duplicada → aviso. Añadir IP inválida → error de validación. Importar 10 IPs → todas aparecen. Servidor inactivo → todas las acciones bloqueadas.

- [X] T045 [P] [US4] Crear `src/lib/services/api/allowedIps.ts` con `listIps`, `addIp`, `deleteIp`, `importIps`, `replaceIp`
- [X] T046 [US4] Crear `src/routes/ips/+page.server.ts` con `load()` + actions: `addIp`, `replaceIp`, `deleteIp`, `importIps`; guard de servidor activo para acciones de escritura
- [X] T047 [US4] Crear `src/routes/ips/+page.svelte` con tabla de IPs, modal de alta (input con validación IP/CIDR), modal de reemplazo, confirmación de borrado, modal de importación masiva (textarea), aviso de duplicado; banner `InactiveBanner` si `!isActive`
- [X] T048 [P] [US4] Crear `tests/unit/utils/validation.test.ts` con casos IPv4, IPv6, CIDR válidos e inválidos, dominio válido e inválido

**Checkpoint**: CRUD de IPs completo con validaciones; importación masiva funcional; bloqueo con servidor inactivo

---

## Phase 6: US5 (P2) — Dominios Permitidos

**Goal**: El administrador gestiona la allowlist de dominios del servidor activo con normalización a minúsculas y ayuda visual de formato.

**Independent Test**: Añadir dominio en mayúsculas → se guarda en minúsculas. Añadir duplicado → aviso. Importar lista mixta → normalizada. Ayuda de formato siempre visible sin interacción.

- [X] T049 [P] [US5] Crear `src/lib/services/api/allowedDomains.ts` con `listDomains`, `addDomain`, `deleteDomain`, `importDomains`, `replaceDomain`
- [X] T050 [US5] Crear `src/routes/dominios/+page.server.ts` con `load()` + actions: `addDomain`, `replaceDomain`, `deleteDomain`, `importDomains`
- [X] T051 [US5] Crear `src/routes/dominios/+page.svelte` con tabla, modales de alta/reemplazo/importación, ayuda visual persistente con ejemplos de formato válido/inválido, normalización a minúsculas en inputs

**Checkpoint**: CRUD de dominios con normalización; ayuda de formato visible sin hover

---

## Phase 7: US6 (P2) — Creación de Usuarios de Proxy

**Goal**: Formulario directo para crear usuarios de proxy con validación de contraseña en tiempo real e indicador de fortaleza.

**Independent Test**: Formulario completo válido → éxito + password limpiada. Contraseña débil → indicador muestra criterios pendientes. Error 504 → mensaje específico de timeout.

- [X] T052 [P] [US6] Crear `src/lib/services/api/users.ts` con `createUser(fetch, session, serverId, dto)`
- [X] T053 [P] [US6] Crear `src/lib/components/forms/PasswordField.svelte` con toggle de visibilidad, sin autocompletado y sin mostrar valor después de éxito
- [X] T054 [P] [US6] Crear `src/lib/components/forms/PasswordStrength.svelte` con barra visual de nivel `weak/fair/strong` y checklist de criterios (mayúscula, minúscula, número, carácter especial, longitud)
- [X] T055 [US6] Crear `src/routes/usuarios/+page.server.ts` con `load()` (guard de servidor activo) + action `createUser` que maneja errores 504 específicamente
- [X] T056 [US6] Crear `src/routes/usuarios/+page.svelte` con formulario: `username`, `email`, `validityDays`, `PasswordField` + `PasswordStrength`; errores inline por campo; limpiar password tras éxito
- [X] T057 [P] [US6] Crear `tests/unit/utils/password.test.ts` con casos: contraseña fuerte, débil, sin especiales, sin mayúsculas, por debajo de longitud mínima

**Checkpoint**: Formulario válida en tiempo real; éxito limpia password; 504 muestra mensaje de timeout

---

## Phase 8: US11 (P2) — Estado del Sistema y Servidor

**Goal**: Pantalla de diagnóstico con indicadores semáforo del sistema global y del servidor activo.

**Independent Test**: Acceder a `/estado` → ver estado del sistema (versión, uptime, DB) y del servidor activo (SSH, ficheros, puerto Squid) con badges de color. Estado degradado → componente destacado visualmente.

- [X] T058 [P] [US11] Crear `src/lib/services/api/system.ts` con `getSystemStatus(fetch, session?)`
- [X] T059 [US11] Crear `src/routes/estado/+page.server.ts` con `load()` que obtiene `systemStatus` y `serverStatus` en paralelo; maneja errores independientemente
- [X] T060 [US11] Crear `src/routes/estado/+page.svelte` con sección de estado global (SystemStatusDto), sección de estado del servidor (ServerStatusDto con checks individuales usando `StatusBadge`), botones de validar/reconfigurar (placeholders hasta US8)

**Checkpoint**: Pantalla de estado muestra semáforo correcto; componentes degradados destacados en rojo/ámbar

---

## Phase 9: US7 (P3) — Prueba de ACL

**Goal**: Formulario para evaluar combinación IP/dominio/fecha/usuario con resultado ALLOW/DENY y checks individuales.

**Independent Test**: Completar formulario con IP y dominio permitidos → ALLOW con checks en verde. Dominio no permitido → DENY con check de dominio en rojo y motivo. Botón limpiar → resetea todo.

- [X] T061 [P] [US7] Crear `src/lib/services/api/aclTest.ts` con `testAcl(fetch, session, serverId, dto)`
- [X] T062 [US7] Crear `src/routes/prueba-acl/+page.server.ts` con `load()` (guard servidor activo) + action `testAcl`
- [X] T063 [US7] Crear `src/routes/prueba-acl/+page.svelte` con: formulario (ip, domain, datetime, username), badge `ALLOW`/`DENY` prominente, tabla de checks individuales (usuario, IP, dominio, horario) con iconos, campo de motivo, bloque técnico expandible, botón limpiar

**Checkpoint**: Prueba completa retorna resultado con checks individuales; botón limpiar funcional; servidor inactivo bloquea

---

## Phase 10: US8 (P3) — Validar y Reconfigurar Squid

**Goal**: Ejecutar validación y reconfiguración de Squid desde la interfaz con resultado técnico expandible y confirmación antes de reconfigurar.

**Independent Test**: Validar → ver stdout/stderr/exitCode en bloque expandible. Reconfigurar sin confirmar → no ejecuta. Reconfigurar confirmado → ejecuta y muestra resultado. Servidor inactivo → ambas acciones bloqueadas.

- [X] T064 [P] [US8] Crear `src/lib/services/api/squid.ts` con `validateSquid` y `reconfigureSquid`
- [X] T065 [P] [US8] Crear `src/lib/components/modals/TechnicalDetailModal.svelte` con props `result: CommandExecutionResultDto`, bloques expandibles para stdout/stderr, badge `success/error` y `exitCode` en monoespaciado
- [X] T066 [US8] Actualizar `src/routes/resumen/+page.server.ts` añadiendo actions `validateSquid` y `reconfigureSquid`
- [X] T067 [US8] Actualizar `src/routes/resumen/+page.svelte` con botones "Validar" (ejecución directa) y "Reconfigurar" (requiere `ConfirmModal`); usar `TechnicalDetailModal` para resultado
- [X] T068 [US8] Actualizar `src/routes/estado/+page.svelte` para conectar botones de validar/reconfigurar con las actions de `/resumen` o añadir sus propias actions en `estado/+page.server.ts`

**Checkpoint**: Validar muestra resultado técnico; reconfigurar pide confirmación; ambos muestran TechnicalDetailModal

---

## Phase 11: US9 (P3) — Backups

**Goal**: Consultar backups del servidor por recurso y restaurar con confirmación fuerte mostrando impacto.

**Independent Test**: Filtrar por `allowed_ips` → solo backups de IPs. Restaurar → aparece confirmación con impacto → confirmar → datos refrescados. Error en restauración → TechnicalDetailModal.

- [X] T069 [P] [US9] Crear `src/lib/services/api/backups.ts` con `listBackups` y `restoreBackup`
- [X] T070 [US9] Crear `src/routes/backups/+page.server.ts` con `load()` + action `restoreBackup`; refrescar datos tras restauración exitosa
- [X] T071 [US9] Crear `src/routes/backups/+page.svelte` con selector de recurso, tabla (fecha, recurso, hash en `font-mono`, tamaño formateado, creador, IP), `ConfirmModal` con impacto de restauración, `TechnicalDetailModal` en caso de error

**Checkpoint**: Filtro por recurso funcional; restauración pide confirmación; hash mostrado en JetBrains Mono

---

## Phase 12: US10 (P3) — Auditoría

**Goal**: Tabla paginada de eventos de auditoría con filtros por acción/resultado/fechas y modal de detalle técnico por evento.

**Independent Test**: Filtrar por acción → tabla actualizada. Paginar → siguiente página carga. Abrir evento → modal muestra `oldValue`, `newValue`, `requestId` en mono, actorUsername con "—" si no disponible.

- [X] T072 [P] [US10] Crear `src/lib/services/api/audit.ts` con `listAuditEvents(fetch, session, filters: AuditFilters)`
- [X] T073 [P] [US10] Crear `src/lib/components/datatable/Pagination.svelte` con botones anterior/siguiente, selector de tamaño de página (25/50/100), indicador "Página X de Y"
- [X] T074 [US10] Crear `src/routes/auditoria/+page.server.ts` con `load()` que acepta query params de filtros, calcula `offset = (page-1) * pageSize`, llama a `listAuditEvents` y retorna `{ events, total, filters }`
- [X] T075 [US10] Crear `src/routes/auditoria/+page.svelte` con panel de filtros (action/result/from/to/apiKeyName), tabla densa con paginación usando `Pagination.svelte`, columnas `actorUsername`/`actorAuthType` mostrando "—" si nulos, `requestId` en mono; botón de detalle que abre modal con `oldValue`/`newValue` formateados

**Checkpoint**: Filtros actualizan tabla; paginación navegable; "—" visible en columnas de actor pendientes

---

## Phase 13: Polish y Calidad

**Purpose**: Cobertura de tests, accesibilidad, seguridad y revisión transversal.

- [X] T076 [P] Completar `tests/unit/utils/validation.test.ts` con todos los casos límite (IPv6, CIDR /0 y /32, dominios con subdominios, emails inválidos)
- [X] T077 [P] Crear `tests/integration/services/allowedIps.test.ts` mockando `fetch` con `vi.fn()` para cubrir todos los endpoints de IPs
- [X] T078 Ejecutar `npm run coverage` y verificar que la cobertura es ≥ 80% en todas las categorías; corregir déficits
- [X] T079 [P] Auditar accesibilidad en `DataTable.svelte`, `ConfirmModal.svelte` y formularios: `<th scope>`, focus trap en modales, `aria-describedby` en errores, `role="alert"` en toasts (Parcial: DataTable✅, ConfirmModal✅, pendiente: aria-describedby en errores de formulario)
- [X] T080 [P] Verificar que `x-api-key` no aparece en ninguna respuesta de red inspeccionando DevTools (test manual o `grep` en build)
- [X] T081 [P] Verificar que `prefers-color-scheme: dark` no cambia ningún color del tema (añadir media query override en `app.css` si fuera necesario)
- [X] T082 Implementar sistema de toasts en `+layout.svelte` leyendo store `toasts` con `role="status"` para éxito y `role="alert"` para errores; función `addToast()` en `ui.store.ts`
- [ ] T083 [P] Revisar todos los `+page.svelte` para asegurar que tienen los 6 estados: `loading`, `empty`, `success`, `error`, `submitting`, `disabled`
- [X] T084 Validar `quickstart.md`: ejecutar los pasos de setup en entorno limpio y confirmar que el proyecto levanta sin errores

---

## Dependencies & Execution Order

### Dependencias entre fases

- **Phase 1 (Setup)**: Sin dependencias — empezar aquí
- **Phase 2 (Foundational)**: Depende de Phase 1 — **BLOQUEA** todas las historias de usuario
- **Phase 3 (US1+US2 P1)**: Depende de Phase 2 — primer incremento entregable
- **Phases 4–8 (P2)**: Dependen de Phase 3 — se pueden implementar en paralelo entre sí
- **Phases 9–12 (P3)**: Dependen de Phases 4–8 — se pueden implementar en paralelo entre sí
- **Phase 13 (Polish)**: Depende de todas las fases anteriores

### Dependencias entre historias de usuario

| Historia | Depende de | Puede hacerse en paralelo con |
|----------|-----------|-------------------------------|
| US1 (Auth) | Phase 2 | US2 |
| US2 (Selector) | Phase 2 | US1 |
| US3 (Servidores) | US1 + US2 | US4, US5, US6, US11 |
| US4 (IPs) | US1 + US2 | US3, US5, US6, US11 |
| US5 (Dominios) | US1 + US2 | US3, US4, US6, US11 |
| US6 (Usuarios) | US1 + US2 | US3, US4, US5, US11 |
| US11 (Estado) | US1 + US2 | US3, US4, US5, US6 |
| US7 (ACL) | US3 | US8, US9, US10 |
| US8 (Squid) | US3 | US7, US9, US10 |
| US9 (Backups) | US3 | US7, US8, US10 |
| US10 (Auditoría) | US3 | US7, US8, US9 |

### Dentro de cada historia

- Servicios API → antes que load functions
- Load functions → antes que componentes de página
- Componentes base → antes que páginas que los usan
- `ConfirmModal` y `TechnicalDetailModal` (fondacionales de US3/US8) → disponibles para todas las P3

---

## Parallel Example: Phase 2 (Foundational)

```text
Pueden ejecutarse en paralelo (ficheros independientes):
  T012 → src/lib/auth/authentik.ts
  T013 → src/lib/auth/emergency.ts
  T016 → src/lib/stores/server.store.ts
  T017 → src/lib/stores/auth.store.ts + ui.store.ts
  T018 → src/lib/utils/validation.ts
  T019 → src/lib/utils/password.ts
  T020 → src/lib/utils/format.ts + pagination.ts

Deben ejecutarse secuencialmente:
  T014 (guards) → necesita T012 + T013
  T015 (api/client.ts) → independiente pero necesario antes de cualquier servicio
  T021 (hooks.server.ts) → necesita T012 + T013 + T014
  T022 (layout.server.ts) → necesita T015
  T023 → T024 → T025 → T026 → T027 → T028 (cadena de layout)
```

## Parallel Example: Phase 4 (US3 Servidores — tras Phase 3 completa)

```text
Pueden ejecutarse en paralelo:
  T037 → src/lib/services/api/servers.ts
  T038 → src/lib/components/modals/ConfirmModal.svelte
  T039 → src/lib/components/datatable/DataTable.svelte
  T042 → src/lib/components/forms/ServerFormModal.svelte

Deben ejecutarse secuencialmente:
  T040 (page.server.ts) → necesita T037
  T041 (page.svelte) → necesita T038 + T039 + T040 + T042
  T043 (resumen/+page.server.ts) → necesita T037
  T044 (resumen/+page.svelte) → necesita T043
```

---

## Implementation Strategy

### MVP (Solo US1 + US2 — Phases 1, 2, 3)

1. Completar Phase 1: Setup
2. Completar Phase 2: Foundational (**crítico — bloquea todo**)
3. Completar Phase 3: US1 (login) + US2 (selector)
4. **PARAR Y VALIDAR**: Login funciona en ambos modos; selector cambia contexto; rutas bloqueadas sin servidor
5. Entregar / demostrar

### Entrega incremental

1. Setup + Foundational → base lista
2. US1 + US2 → app operable (MVP)
3. US3 → gestión completa de servidores
4. US4 + US5 (paralelo) → listas de acceso
5. US6 + US11 (paralelo) → usuarios y estado
6. US7 + US8 + US9 + US10 (paralelo) → módulos operativos P3
7. Polish → calidad y cobertura

### Estrategia de equipo (multi-desarrollador)

```text
Sprint 1: Todos en Phase 1 + Phase 2
Sprint 2: Dev A → US1+US2 | Dev B → tipos + stores
Sprint 3: Dev A → US3+US4 | Dev B → US5+US6 | Dev C → US11
Sprint 4: Dev A → US7+US8 | Dev B → US9+US10 | Dev C → Polish
```

---

## Notes

- `[P]` = ficheros distintos, sin dependencias de tareas incompletas
- `[USX]` mapea cada tarea a su historia de usuario para trazabilidad con `spec.md`
- Tests de unit: junto al fichero testado (`validation.test.ts` junto a `validation.ts`)
- Tests E2E: en `tests/e2e/` usando Playwright
- Hacer commit tras cada checkpoint de fase
- Consultar `contracts/load-functions.md` y `contracts/api-client.md` para las firmas exactas
- Consultar `data-model.md` para los tipos TypeScript de cada entidad
- Usar Context7 MCP para consultar documentación de SvelteKit 2, Svelte 5, Tailwind 4 y DaisyUI 5 antes de implementar

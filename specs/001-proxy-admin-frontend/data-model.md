# Data Model: Panel de Administración de Proxies Squid

**Feature**: 001-proxy-admin-frontend | **Date**: 2026-04-09  
**Source**: `openapi.json` (autoritativo) + tipos frontend propios

---

## 1. Tipos API — derivados de openapi.json

Fichero de destino: `src/lib/types/api.ts`

```typescript
// ─────────────────────────────────────────────
// SERVIDORES
// ─────────────────────────────────────────────

export type ServerStatus = 'online' | 'offline' | 'unknown';

export interface ServerDto {
  id: string;
  name: string;
  description?: string;
  host: string;
  sshPort: number;
  sshUser: string;
  squidPort: number;
  allowedIpsPath: string;
  domainsPath: string;
  passwdPath: string;
  squidBinPath: string;
  fingerprint?: string;
  status: ServerStatus;
  isActive: boolean;
  createdAt: string;   // ISO 8601
  updatedAt: string;   // ISO 8601
}

export interface CreateServerDto {
  name: string;
  description?: string;
  host: string;
  sshPort: number;
  sshUser: string;
  sshPassword: string;
  squidPort: number;
  allowedIpsPath?: string;
  domainsPath?: string;
  passwdPath?: string;
  squidBinPath?: string;
}

export interface UpdateServerDto {
  name?: string;
  description?: string;
  squidPort?: number;
  allowedIpsPath?: string;
  domainsPath?: string;
  passwdPath?: string;
  squidBinPath?: string;
  sshPassword?: string;
  isActive?: boolean;
}

export interface ServerStatusDto {
  ssh: boolean;
  allowedIpsFile: boolean;
  domainsFile: boolean;
  passwdFile: boolean;
  squidPort: boolean;
  status: string;
  messages: string[];
}

// ─────────────────────────────────────────────
// IPs PERMITIDAS
// ─────────────────────────────────────────────

export interface AddIpDto    { value: string; }
export interface DeleteIpDto { value: string; }
export interface ImportIpsDto { values: string[]; }
export interface ReplaceIpDto { oldValue: string; newValue: string; }

// El backend devuelve la lista como string[] (valor plano)
export type AllowedIpList = string[];

// ─────────────────────────────────────────────
// DOMINIOS PERMITIDOS
// ─────────────────────────────────────────────

export interface AddDomainDto     { value: string; }
export interface DeleteDomainDto  { value: string; }
export interface ImportDomainsDto { values: string[]; }
export interface ReplaceDomainDto { oldValue: string; newValue: string; }

export type AllowedDomainList = string[];

// ─────────────────────────────────────────────
// USUARIOS DE PROXY
// ─────────────────────────────────────────────

export interface CreateUserDto {
  username: string;
  password: string;
  email: string;
  validityDays: number;
}

// ─────────────────────────────────────────────
// PRUEBA ACL
// ─────────────────────────────────────────────

export interface AclTestDto {
  ip: string;
  domain: string;
  datetime: string;   // ISO 8601
  username: string;
}

export type AclResult = 'ALLOW' | 'DENY';

export interface AclTestResultDto {
  result: AclResult;
  checks: {
    user:     boolean;
    ip:       boolean;
    domain:   boolean;
    schedule: boolean;
  };
  reason: string;
}

// ─────────────────────────────────────────────
// BACKUPS
// ─────────────────────────────────────────────

export type BackupResourceType = 'allowed_ips' | 'domains' | 'passwd';

export interface BackupDto {
  id: string;
  serverId: string;
  resourceType: BackupResourceType;
  originalRemotePath: string;
  createdAt: string;          // ISO 8601
  createdByApiKey: string;
  clientIp: string;
  fileHash: string;           // SHA-256 — mostrar con JetBrains Mono
  fileSizeBytes: number;
}

export interface RestoreBackupDto { backupId: string; }

// ─────────────────────────────────────────────
// AUDITORÍA
// ─────────────────────────────────────────────

export type AuditResult = 'success' | 'failure' | 'error';

export interface AuditEventDto {
  id: string;
  serverId?: string;
  action: string;
  entityType: string;
  apiKeyName: string;
  clientIp: string;
  oldValue?: unknown;
  newValue?: unknown;
  result: AuditResult;
  message: string;
  timestamp: string;          // ISO 8601
  requestId: string;          // mostrar con JetBrains Mono
  // Campos pendientes de integración backend (pueden ser null/undefined)
  actorUsername?: string;
  actorUid?: string;
  actorAuthType?: 'authentik' | 'emergency';
}

export interface AuditFilters {
  serverId?: string;
  action?: string;
  result?: AuditResult;
  from?: string;
  to?: string;
  apiKeyName?: string;
  limit: number;
  offset: number;
}

// ─────────────────────────────────────────────
// SQUID — VALIDAR / RECONFIGURAR
// ─────────────────────────────────────────────

export interface CommandExecutionResultDto {
  success: boolean;
  stdout?: string;
  stderr?: string;
  exitCode?: number;
  error?: string;
}

// ─────────────────────────────────────────────
// SISTEMA
// ─────────────────────────────────────────────

export type SystemStatus = 'healthy' | 'degraded' | 'down';

export interface SystemStatusDto {
  status: SystemStatus;
  version: string;
  uptime: number;             // segundos
  database: string;
  timestamp: string;          // ISO 8601
}

// ─────────────────────────────────────────────
// RESPUESTAS GENÉRICAS
// ─────────────────────────────────────────────

export interface SuccessMessageResponse {
  success: true;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    statusCode: number;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = T | ApiErrorResponse;
```

---

## 2. Tipos frontend propios

Fichero de destino: `src/lib/types/session.ts`

```typescript
export type AuthType = 'authentik' | 'emergency';

export interface UserSession {
  uid: string;
  username: string;
  authType: AuthType;
}
```

Fichero de destino: `src/lib/types/ui.ts`

```typescript
/** Estado genérico de cualquier operación asíncrona */
export type AsyncState = 'idle' | 'loading' | 'submitting' | 'success' | 'error';

/** Resultado de validación de un campo de formulario */
export interface FieldValidation {
  valid: boolean;
  message?: string;
}

/** Nivel de fortaleza de contraseña */
export type PasswordStrength = 'weak' | 'fair' | 'strong';

/** Notificación toast */
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;   // ms; undefined = persistente hasta dismiss
}

/** Parámetros de paginación UI (auditoria) */
export interface PaginationState {
  page: number;
  pageSize: 25 | 50 | 100;
  total: number;
}
```

---

## 3. Interfaces de stores globales

Fichero de destino: `src/lib/stores/server.store.ts`

```typescript
import type { ServerDto } from '$lib/types/api';
import { writable } from 'svelte/store';

// Servidor activo seleccionado por el usuario
export const selectedServer = writable<ServerDto | null>(null);

// Clave sessionStorage para persistencia
export const SERVER_STORAGE_KEY = 'proxy-helper:selected-server-id';
```

Fichero de destino: `src/lib/stores/ui.store.ts`

```typescript
import type { Toast } from '$lib/types/ui';
import { writable } from 'svelte/store';

export const toasts = writable<Toast[]>([]);
export const backendDown = writable<boolean>(false);
```

Fichero de destino: `src/lib/stores/auth.store.ts`

```typescript
import type { UserSession } from '$lib/types/session';
import { writable } from 'svelte/store';

// Solo lectura desde cliente; se hidrata desde PageData del layout
export const currentSession = writable<UserSession | null>(null);
```

---

## 4. Declaración de locals (app.d.ts)

```typescript
// src/app.d.ts
import type { UserSession } from '$lib/types/session';

declare global {
  namespace App {
    interface Locals {
      session: UserSession | null;
    }
    interface PageData {
      session: UserSession | null;
      backendDown: boolean;
    }
  }
}

export {};
```

---

## 5. Relaciones entre entidades

```
UserSession ──── (selecciona) ──────► ServerDto
ServerDto   ──── (tiene muchas) ───► AllowedIpList      (< 100 entradas)
ServerDto   ──── (tiene muchas) ───► AllowedDomainList  (< 100 entradas)
ServerDto   ──── (tiene estado) ───► ServerStatusDto
ServerDto   ──── (genera) ─────────► BackupDto[]        (por recurso)
ServerDto   ──── (registra) ───────► AuditEventDto[]    (paginado)
AclTestDto  ──── (evalúa en) ──────► ServerDto → AclTestResultDto
```

---

## 6. Reglas de dominio relevantes para el frontend

| Entidad | Regla |
|---------|-------|
| `ServerDto.isActive = false` | Bloquea todas las mutaciones excepto activar |
| `AllowedIpList` | Valores únicos (sin duplicados); formato IPv4/IPv6/CIDR |
| `AllowedDomainList` | Valores únicos; normalizados a minúsculas |
| `CreateUserDto.password` | Mín 8, máx 128; mayúscula + minúscula + número + `# ? ¿ &` |
| `CreateUserDto.validityDays` | Entero 1–3650 |
| `AuditEventDto.actorUsername` | Puede ser `undefined` hasta integración backend; mostrar "—" |
| `BackupDto.fileHash` | SHA-256; renderizar con `font-mono` (JetBrains Mono) |
| `AuditEventDto.requestId` | UUID; renderizar con `font-mono` |

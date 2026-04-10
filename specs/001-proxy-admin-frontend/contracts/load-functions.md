# Contratos — Load Functions de SvelteKit

**Feature**: 001-proxy-admin-frontend | **Date**: 2026-04-09

Estos son los contratos de retorno de cada `+page.server.ts` y `+layout.server.ts`. Los componentes reciben estos datos como `data` prop.

---

## Layout raíz — `src/routes/+layout.server.ts`

```typescript
export interface RootLayoutData {
  session: UserSession | null;
  backendDown: boolean;
}
```

## `/login` — `src/routes/login/+page.server.ts`

```typescript
// Load: redirige a /resumen si ya hay sesión válida
// Actions:
export interface LoginActionData {
  error?: 'invalid_credentials' | 'server_error';
}
```

## `/servidores` — `src/routes/servidores/+page.server.ts`

```typescript
export interface ServidoresPageData {
  servers: ServerDto[];
  error?: string;
}
```

## `/resumen` — `src/routes/resumen/+page.server.ts`

```typescript
export interface ResumenPageData {
  server: ServerDto;
  serverStatus: ServerStatusDto | null;
  ipCount: number;
  domainCount: number;
  error?: string;
}
```

## `/ips` — `src/routes/ips/+page.server.ts`

```typescript
export interface IpsPageData {
  serverId: string;
  serverName: string;
  isActive: boolean;
  ips: string[];
  error?: string;
}
```

## `/dominios` — `src/routes/dominios/+page.server.ts`

```typescript
export interface DominiosPageData {
  serverId: string;
  serverName: string;
  isActive: boolean;
  domains: string[];
  error?: string;
}
```

## `/usuarios` — `src/routes/usuarios/+page.server.ts`

```typescript
// Solo formulario; no hay listado
export interface UsuariosPageData {
  serverId: string;
  serverName: string;
  isActive: boolean;
}
// Action result:
export interface CreateUserActionData {
  success?: true;
  error?: string;
  fieldErrors?: Partial<Record<keyof CreateUserDto, string>>;
}
```

## `/prueba-acl` — `src/routes/prueba-acl/+page.server.ts`

```typescript
export interface PruebaAclPageData {
  serverId: string;
  serverName: string;
  isActive: boolean;
}
// Action result:
export interface AclTestActionData {
  result?: AclTestResultDto;
  error?: string;
}
```

## `/backups` — `src/routes/backups/+page.server.ts`

```typescript
export interface BackupsPageData {
  serverId: string;
  serverName: string;
  isActive: boolean;
  backups: BackupDto[];
  error?: string;
}
// Restore action result:
export interface RestoreActionData {
  success?: true;
  error?: string;
  details?: CommandExecutionResultDto;
}
```

## `/auditoria` — `src/routes/auditoria/+page.server.ts`

```typescript
export interface AuditoriaPageData {
  serverId: string;
  events: AuditEventDto[];
  total: number;
  filters: AuditFilters;
  error?: string;
}
```

## `/estado` — `src/routes/estado/+page.server.ts`

```typescript
export interface EstadoPageData {
  systemStatus: SystemStatusDto | null;
  serverStatus: ServerStatusDto | null;
  selectedServer: ServerDto | null;
  error?: string;
}
```

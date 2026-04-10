# Contratos — API Client (BFF Server-Side)

**Feature**: 001-proxy-admin-frontend | **Date**: 2026-04-09

Interfaz del cliente HTTP que SvelteKit usa para hablar con el backend Nest. Todas las funciones son `async` y solo se invocan desde código server-side.

---

## Cliente base — `src/lib/services/api/client.ts`

```typescript
/**
 * Ejecuta una petición al backend Nest inyectando x-api-key y cabeceras de trazabilidad.
 * Solo para uso server-side.
 */
export async function apiRequest<T>(
  fetch: typeof globalThis.fetch,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: string,
  session: UserSession,
  body?: unknown
): Promise<T>
```

---

## Servidores — `src/lib/services/api/servers.ts`

```typescript
listServers(fetch, session): Promise<ServerDto[]>
createServer(fetch, session, dto: CreateServerDto): Promise<ServerDto>
getServer(fetch, session, serverId: string): Promise<ServerDto>
updateServer(fetch, session, serverId: string, dto: UpdateServerDto): Promise<ServerDto>
deleteServer(fetch, session, serverId: string): Promise<SuccessMessageResponse>
deactivateServer(fetch, session, serverId: string): Promise<SuccessMessageResponse>
getServerStatus(fetch, session, serverId: string): Promise<ServerStatusDto>
```

## IPs permitidas — `src/lib/services/api/allowedIps.ts`

```typescript
listIps(fetch, session, serverId: string): Promise<string[]>
addIp(fetch, session, serverId: string, dto: AddIpDto): Promise<SuccessMessageResponse>
deleteIp(fetch, session, serverId: string, dto: DeleteIpDto): Promise<SuccessMessageResponse>
importIps(fetch, session, serverId: string, dto: ImportIpsDto): Promise<SuccessMessageResponse>
replaceIp(fetch, session, serverId: string, dto: ReplaceIpDto): Promise<SuccessMessageResponse>
```

## Dominios permitidos — `src/lib/services/api/allowedDomains.ts`

```typescript
listDomains(fetch, session, serverId: string): Promise<string[]>
addDomain(fetch, session, serverId: string, dto: AddDomainDto): Promise<SuccessMessageResponse>
deleteDomain(fetch, session, serverId: string, dto: DeleteDomainDto): Promise<SuccessMessageResponse>
importDomains(fetch, session, serverId: string, dto: ImportDomainsDto): Promise<SuccessMessageResponse>
replaceDomain(fetch, session, serverId: string, dto: ReplaceDomainDto): Promise<SuccessMessageResponse>
```

## Usuarios — `src/lib/services/api/users.ts`

```typescript
createUser(fetch, session, serverId: string, dto: CreateUserDto): Promise<SuccessMessageResponse>
```

## ACL Test — `src/lib/services/api/aclTest.ts`

```typescript
testAcl(fetch, session, serverId: string, dto: AclTestDto): Promise<AclTestResultDto>
```

## Backups — `src/lib/services/api/backups.ts`

```typescript
listBackups(fetch, session, serverId: string): Promise<BackupDto[]>
restoreBackup(fetch, session, serverId: string, dto: RestoreBackupDto): Promise<CommandExecutionResultDto>
```

## Auditoría — `src/lib/services/api/audit.ts`

```typescript
listAuditEvents(fetch, session, filters: AuditFilters): Promise<{ events: AuditEventDto[]; total: number }>
```

## Squid — `src/lib/services/api/squid.ts`

```typescript
validateSquid(fetch, session, serverId: string): Promise<CommandExecutionResultDto>
reconfigureSquid(fetch, session, serverId: string): Promise<CommandExecutionResultDto>
```

## Sistema — `src/lib/services/api/system.ts`

```typescript
getSystemStatus(fetch, session?: UserSession): Promise<SystemStatusDto>
```

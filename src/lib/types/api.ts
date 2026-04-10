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
	createdAt: string; // ISO 8601
	updatedAt: string; // ISO 8601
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
// IPS PERMITIDAS
// ─────────────────────────────────────────────

export interface AddIpDto {
	value: string;
}
export interface DeleteIpDto {
	value: string;
}
export interface ImportIpsDto {
	values: string[];
}
export interface ReplaceIpDto {
	oldValue: string;
	newValue: string;
}

// El backend devuelve la lista como string[] (valor plano)
export type AllowedIpList = string[];

// ─────────────────────────────────────────────
// DOMINIOS PERMITIDOS
// ─────────────────────────────────────────────

export interface AddDomainDto {
	value: string;
}
export interface DeleteDomainDto {
	value: string;
}
export interface ImportDomainsDto {
	values: string[];
}
export interface ReplaceDomainDto {
	oldValue: string;
	newValue: string;
}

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
	datetime: string; // ISO 8601
	username: string;
}

export type AclResult = 'ALLOW' | 'DENY';

export interface AclTestResultDto {
	result: AclResult;
	checks: {
		user: boolean;
		ip: boolean;
		domain: boolean;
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
	createdAt: string; // ISO 8601
	createdByApiKey: string;
	clientIp: string;
	fileHash: string; // SHA-256 — mostrar con JetBrains Mono
	fileSizeBytes: number;
}

export interface RestoreBackupDto {
	backupId: string;
}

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
	timestamp: string; // ISO 8601
	requestId: string; // mostrar con JetBrains Mono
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
	uptime: number; // segundos
	database: string;
	timestamp: string; // ISO 8601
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

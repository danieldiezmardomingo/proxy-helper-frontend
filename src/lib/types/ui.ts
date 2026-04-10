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
	duration?: number; // ms; undefined = persistente hasta dismiss
}

/** Parámetros de paginación UI (auditoria) */
export interface PaginationState {
	page: number;
	pageSize: 25 | 50 | 100;
	total: number;
}

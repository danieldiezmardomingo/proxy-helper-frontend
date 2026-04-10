import type { FieldValidation } from '$lib/types/ui';

/**
 * Valida una dirección IPv4 básica (sin validar octetos > 255 por simplicidad)
 */
export function validateIp(value: string): FieldValidation {
	if (!value || value.trim() === '') {
		return { valid: false, message: 'La IP es obligatoria' };
	}

	// IPv4 básica (4 grupos de 1-3 dígitos separados por puntos)
	const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
	if (ipv4Pattern.test(value)) {
		const octets = value.split('.');
		const validOctets = octets.every((octet) => {
			const num = parseInt(octet, 10);
			return num >= 0 && num <= 255;
		});
		if (validOctets) {
			return { valid: true };
		}
	}

	// IPv6 simplificada (grupos hexadecimales separados por :)
	const ipv6Pattern = /^[\da-fA-F:]+$/;
	if (ipv6Pattern.test(value) && value.includes(':')) {
		return { valid: true };
	}

	return {
		valid: false,
		message: 'Formato de IP inválido. Usa IPv4 (ej: 192.168.1.1) o IPv6'
	};
}

/**
 * Valida una notación CIDR (IP + máscara)
 */
export function validateCidr(value: string): FieldValidation {
	if (!value || value.trim() === '') {
		return { valid: false, message: 'El valor CIDR es obligatorio' };
	}

	const parts = value.split('/');
	if (parts.length !== 2) {
		return { valid: false, message: 'Formato CIDR inválido. Usa IP/MÁSCARA (ej: 192.168.1.0/24)' };
	}

	const [ip, mask] = parts;
	const ipValidation = validateIp(ip);
	if (!ipValidation.valid) {
		return ipValidation;
	}

	const maskNum = parseInt(mask, 10);
	if (isNaN(maskNum) || maskNum < 0 || maskNum > 32) {
		return { valid: false, message: 'La máscara debe estar entre 0 y 32' };
	}

	return { valid: true };
}

/**
 * Valida un nombre de dominio
 */
export function validateDomain(value: string): FieldValidation {
	if (!value || value.trim() === '') {
		return { valid: false, message: 'El dominio es obligatorio' };
	}

	// Dominio básico: al menos un punto, caracteres alfanuméricos y guiones
	const domainPattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

	if (!domainPattern.test(value)) {
		return {
			valid: false,
			message: 'Formato de dominio inválido. Usa el formato ejemplo.com o sub.ejemplo.com'
		};
	}

	return { valid: true };
}

/**
 * Valida un email
 */
export function validateEmail(value: string): FieldValidation {
	if (!value || value.trim() === '') {
		return { valid: false, message: 'El email es obligatorio' };
	}

	const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	if (!emailPattern.test(value)) {
		return { valid: false, message: 'Formato de email inválido' };
	}

	return { valid: true };
}

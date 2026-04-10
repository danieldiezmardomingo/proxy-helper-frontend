import type { PasswordStrength } from '$lib/types/ui';

export interface PasswordCheckResult {
	strength: PasswordStrength;
	score: number;
	criteria: {
		hasMinLength: boolean;
		hasUpperCase: boolean;
		hasLowerCase: boolean;
		hasNumber: boolean;
		hasSpecialChar: boolean;
	};
}

/**
 * Evalúa la fortaleza de una contraseña según los criterios de FR-024
 */
export function checkPasswordStrength(password: string): PasswordCheckResult {
	const criteria = {
		hasMinLength: password.length >= 8,
		hasUpperCase: /[A-Z]/.test(password),
		hasLowerCase: /[a-z]/.test(password),
		hasNumber: /[0-9]/.test(password),
		hasSpecialChar: /[#?¿&]/.test(password)
	};

	const score = Object.values(criteria).filter(Boolean).length;

	let strength: PasswordStrength;
	if (score <= 2) {
		strength = 'weak';
	} else if (score <= 4) {
		strength = 'fair';
	} else {
		strength = 'strong';
	}

	return { strength, score, criteria };
}

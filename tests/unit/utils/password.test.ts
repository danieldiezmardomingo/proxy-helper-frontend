import { describe, it, expect } from 'vitest';
import { checkPasswordStrength } from '$lib/utils/password';

describe('checkPasswordStrength', () => {
	describe('Contraseñas fuertes (5/5 criterios)', () => {
		it('debe evaluar como "strong" contraseña con todos los criterios', () => {
			const result = checkPasswordStrength('Abc123#¿');

			expect(result.strength).toBe('strong');
			expect(result.score).toBe(5);
			expect(result.criteria).toEqual({
				hasMinLength: true,
				hasUpperCase: true,
				hasLowerCase: true,
				hasNumber: true,
				hasSpecialChar: true
			});
		});

		it('debe evaluar como "strong" contraseña más larga', () => {
			const result = checkPasswordStrength('MySecurePass123?&');

			expect(result.strength).toBe('strong');
			expect(result.score).toBe(5);
		});
	});

	describe('Contraseñas regulares (3-4 criterios)', () => {
		it('debe evaluar como "fair" contraseña sin mayúsculas', () => {
			const result = checkPasswordStrength('abc123#¿');

			expect(result.strength).toBe('fair');
			expect(result.score).toBe(4);
			expect(result.criteria.hasUpperCase).toBe(false);
			expect(result.criteria.hasMinLength).toBe(true);
			expect(result.criteria.hasLowerCase).toBe(true);
			expect(result.criteria.hasNumber).toBe(true);
			expect(result.criteria.hasSpecialChar).toBe(true);
		});

		it('debe evaluar como "fair" contraseña sin minúsculas', () => {
			const result = checkPasswordStrength('ABC123#¿');

			expect(result.strength).toBe('fair');
			expect(result.score).toBe(4);
			expect(result.criteria.hasLowerCase).toBe(false);
		});

		it('debe evaluar como "fair" contraseña sin números', () => {
			const result = checkPasswordStrength('Abcdefg#¿');

			expect(result.strength).toBe('fair');
			expect(result.score).toBe(4);
			expect(result.criteria.hasNumber).toBe(false);
		});

		it('debe evaluar como "fair" contraseña sin caracteres especiales', () => {
			const result = checkPasswordStrength('Abc12345');

			expect(result.strength).toBe('fair');
			expect(result.score).toBe(4);
			expect(result.criteria.hasSpecialChar).toBe(false);
		});

		it('debe evaluar como "fair" contraseña con 4 criterios (sin especial)', () => {
			const result = checkPasswordStrength('Abcdefg1');

			expect(result.strength).toBe('fair');
			expect(result.score).toBe(4);
			expect(result.criteria.hasSpecialChar).toBe(false);
		});
	});

	describe('Contraseñas débiles (0-2 criterios)', () => {
		it('debe evaluar como "weak" contraseña solo minúsculas corta', () => {
			const result = checkPasswordStrength('abc');

			expect(result.strength).toBe('weak');
			expect(result.score).toBe(1);
			expect(result.criteria.hasMinLength).toBe(false);
			expect(result.criteria.hasUpperCase).toBe(false);
			expect(result.criteria.hasLowerCase).toBe(true);
			expect(result.criteria.hasNumber).toBe(false);
			expect(result.criteria.hasSpecialChar).toBe(false);
		});

		it('debe evaluar como "weak" contraseña sin mayúsculas, sin especiales, corta', () => {
			const result = checkPasswordStrength('abc123');

			expect(result.strength).toBe('weak');
			expect(result.score).toBe(2);
			expect(result.criteria.hasMinLength).toBe(false);
		});

		it('debe evaluar como "weak" contraseña solo números', () => {
			const result = checkPasswordStrength('12345');

			expect(result.strength).toBe('weak');
			expect(result.score).toBe(1);
		});

		it('debe evaluar como "weak" contraseña vacía', () => {
			const result = checkPasswordStrength('');

			expect(result.strength).toBe('weak');
			expect(result.score).toBe(0);
			expect(result.criteria).toEqual({
				hasMinLength: false,
				hasUpperCase: false,
				hasLowerCase: false,
				hasNumber: false,
				hasSpecialChar: false
			});
		});
	});

	describe('Casos límite de longitud mínima', () => {
		it('debe fallar longitud mínima con 7 caracteres', () => {
			const result = checkPasswordStrength('Abc123?');

			expect(result.strength).toBe('fair');
			expect(result.criteria.hasMinLength).toBe(false);
			expect(result.score).toBe(4);
		});

		it('debe pasar longitud mínima con 8 caracteres exactos', () => {
			const result = checkPasswordStrength('Abc123?¿');

			expect(result.strength).toBe('strong');
			expect(result.criteria.hasMinLength).toBe(true);
			expect(result.score).toBe(5);
		});
	});

	describe('Caracteres especiales válidos', () => {
		it('debe reconocer # como especial válido', () => {
			const result = checkPasswordStrength('Abcdefg1#');
			expect(result.criteria.hasSpecialChar).toBe(true);
		});

		it('debe reconocer ? como especial válido', () => {
			const result = checkPasswordStrength('Abcdefg1?');
			expect(result.criteria.hasSpecialChar).toBe(true);
		});

		it('debe reconocer ¿ como especial válido', () => {
			const result = checkPasswordStrength('Abcdefg1¿');
			expect(result.criteria.hasSpecialChar).toBe(true);
		});

		it('debe reconocer & como especial válido', () => {
			const result = checkPasswordStrength('Abcdefg1&');
			expect(result.criteria.hasSpecialChar).toBe(true);
		});

		it('no debe reconocer @ como especial válido (no está en la lista)', () => {
			const result = checkPasswordStrength('Abcdefg1@');
			expect(result.criteria.hasSpecialChar).toBe(false);
			expect(result.strength).toBe('fair'); // 4/5 criterios
		});
	});

	describe('Contraseñas sin mayúsculas', () => {
		it('debe evaluar contraseña sin mayúsculas como fair si tiene otros criterios', () => {
			const result = checkPasswordStrength('abc123#¿');

			expect(result.strength).toBe('fair');
			expect(result.criteria.hasUpperCase).toBe(false);
			expect(result.criteria.hasLowerCase).toBe(true);
			expect(result.criteria.hasNumber).toBe(true);
			expect(result.criteria.hasSpecialChar).toBe(true);
			expect(result.criteria.hasMinLength).toBe(true);
		});

		it('debe evaluar como weak si solo tiene minúsculas y longitud suficiente', () => {
			const result = checkPasswordStrength('abcdefgh');

			expect(result.strength).toBe('weak');
			expect(result.score).toBe(2);
		});
	});

	describe('Contraseñas sin minúsculas', () => {
		it('debe evaluar contraseña sin minúsculas como fair si tiene otros criterios', () => {
			const result = checkPasswordStrength('ABC123#¿');

			expect(result.strength).toBe('fair');
			expect(result.criteria.hasLowerCase).toBe(false);
			expect(result.criteria.hasUpperCase).toBe(true);
			expect(result.criteria.hasNumber).toBe(true);
			expect(result.criteria.hasSpecialChar).toBe(true);
			expect(result.criteria.hasMinLength).toBe(true);
		});
	});

	describe('Por debajo de longitud mínima', () => {
		it('debe ser weak con 7 caracteres aunque cumpla otros criterios', () => {
			const result = checkPasswordStrength('Abc12#¿');

			expect(result.strength).toBe('fair');
			expect(result.criteria.hasMinLength).toBe(false);
			expect(result.score).toBe(4);
		});

		it('debe ser weak con 1 carácter', () => {
			const result = checkPasswordStrength('A');

			expect(result.strength).toBe('weak');
			expect(result.score).toBe(1);
		});

		it('debe ser weak con longitud exactamente 7 pero sin otros criterios', () => {
			const result = checkPasswordStrength('abcdefg');

			expect(result.strength).toBe('weak');
			expect(result.score).toBe(1);
		});
	});
});

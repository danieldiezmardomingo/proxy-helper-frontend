<script lang="ts">
	import type { PasswordCheckResult } from '$lib/utils/password';
	import { checkPasswordStrength } from '$lib/utils/password';

	interface Props {
		password: string;
	}

	let { password }: Props = $props();

	const result = $derived(checkPasswordStrength(password));

	const strengthColor = $derived(() => {
		switch (result.strength) {
			case 'weak':
				return 'bg-error';
			case 'fair':
				return 'bg-warning';
			case 'strong':
				return 'bg-success';
		}
	});

	const strengthLabel = $derived(() => {
		switch (result.strength) {
			case 'weak':
				return 'Débil';
			case 'fair':
				return 'Aceptable';
			case 'strong':
				return 'Fuerte';
		}
	});

	const width = $derived(() => {
		switch (result.strength) {
			case 'weak':
				return '33%';
			case 'fair':
				return '66%';
			case 'strong':
				return '100%';
		}
	});
</script>

{#if password}
	<div class="space-y-2">
		<!-- Barra de fortaleza -->
		<div class="flex items-center gap-2">
			<span class="text-xs font-medium">{strengthLabel()}</span>
			<div class="flex-1 h-2 bg-base-300 rounded-full overflow-hidden">
				<div class="h-full {strengthColor()} transition-all duration-300" style="width: {width()}"></div>
			</div>
		</div>

		<!-- Checklist de criterios -->
		<div class="text-xs space-y-1 opacity-70">
			<div class="flex items-center gap-2">
				{#if result.criteria.hasMinLength}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-success" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-base-content/40" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{/if}
				<span>Mínimo 8 caracteres</span>
			</div>
			<div class="flex items-center gap-2">
				{#if result.criteria.hasUpperCase}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-success" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-base-content/40" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{/if}
				<span>Al menos una mayúscula (A-Z)</span>
			</div>
			<div class="flex items-center gap-2">
				{#if result.criteria.hasLowerCase}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-success" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-base-content/40" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{/if}
				<span>Al menos una minúscula (a-z)</span>
			</div>
			<div class="flex items-center gap-2">
				{#if result.criteria.hasNumber}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-success" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-base-content/40" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{/if}
				<span>Al menos un número (0-9)</span>
			</div>
			<div class="flex items-center gap-2">
				{#if result.criteria.hasSpecialChar}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-success" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{:else}
					<svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-base-content/40" fill="none" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
					</svg>
				{/if}
				<span>Carácter especial: # ? ¿ &</span>
			</div>
		</div>
	</div>
{/if}

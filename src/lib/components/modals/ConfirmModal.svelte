<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tick, onMount } from 'svelte';

	interface Props {
		open: boolean;
		title: string;
		message: string;
		confirmText?: string;
		cancelText?: string;
		destructive?: boolean;
		onConfirm: () => void;
		onCancel: () => void;
		children?: Snippet;
	}

	let {
		open,
		title,
		message,
		confirmText = 'Confirmar',
		cancelText = 'Cancelar',
		destructive = false,
		onConfirm,
		onCancel,
		children
	}: Props = $props();

	const buttonClass = $derived(
		destructive ? 'btn-error' : 'btn-primary'
	);

	let modalElement: HTMLDivElement;
	let previousActiveElement: HTMLElement | null = null;
	let firstFocusableElement: HTMLElement | null = null;
	let lastFocusableElement: HTMLElement | null = null;

	// Guardar el elemento activo antes de abrir el modal
	async function handleOpen() {
		previousActiveElement = document.activeElement as HTMLElement;
		await tick();

		// Encontrar elementos enfocables dentro del modal
		const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
		const focusableElements = Array.from(
			modalElement?.querySelectorAll<HTMLElement>(focusableSelectors) || []
		);

		firstFocusableElement = focusableElements[0] || null;
		lastFocusableElement = focusableElements[focusableElements.length - 1] || null;

		// Enfocar el primer elemento
		firstFocusableElement?.focus();
	}

	// Restaurar el focus al cerrar
	function handleClose() {
		previousActiveElement?.focus();
	}

	// Atrapar el focus dentro del modal
	function handleKeydown(event: KeyboardEvent) {
		if (event.key !== 'Tab') return;

		if (!firstFocusableElement || !lastFocusableElement) return;

		if (event.shiftKey) {
			// Tab + Shift: si estamos en el primer elemento, ir al último
			if (document.activeElement === firstFocusableElement) {
				event.preventDefault();
				lastFocusableElement.focus();
			}
		} else {
			// Tab: si estamos en el último elemento, ir al primero
			if (document.activeElement === lastFocusableElement) {
				event.preventDefault();
				firstFocusableElement.focus();
			}
		}
	}

	// Efecto para abrir/cerrar el modal
	$effect(() => {
		if (open) {
			handleOpen();
		} else {
			handleClose();
		}
	});
</script>

{#if open}
	<div
		class="modal modal-open"
		role="dialog"
		aria-modal="true"
		aria-labelledby="modal-title"
		bind:this={modalElement}
		onkeydown={handleKeydown}
	>
		<div class="modal-box">
			<h3 class="font-bold text-lg" id="modal-title">{title}</h3>

			<p class="py-4">{message}</p>

			{#if children}
				<div class="py-4">
					{@render children()}
				</div>
			{/if}

			<div class="modal-action">
				<button class="btn btn-ghost" onclick={onCancel}>{cancelText}</button>
				<button class="btn {buttonClass}" onclick={onConfirm}>{confirmText}</button>
			</div>
		</div>
		<div class="modal-backdrop" onclick={onCancel}></div>
	</div>
{/if}

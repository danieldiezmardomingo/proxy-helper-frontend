// Estado simple para manejo de modales
type ModalState = {
	component: any;
	props: any;
	container: HTMLElement | null;
};

let currentModal: ModalState = {
	component: null,
	props: null,
	container: null
};

export function createModal() {
	return {
		open: <T,>(component: any, props: T) => {
			// Cerrar modal existente si lo hay
			close();

			// Crear contenedor
			const container = document.createElement('div');
			document.body.appendChild(container);

			// Guardar referencia
			currentModal = {
				component,
				props,
				container
			};

			// Renderizar usando mount (Svelte 5)
			// El componente se renderizará en su propio archivo
			// Solo guardamos la referencia para que el componente pueda acceder
			return currentModal;
		},
		close: () => {
			close();
		}
	};
}

export function close() {
	if (currentModal.container) {
		currentModal.container.remove();
		currentModal = {
			component: null,
			props: null,
			container: null
		};
	}
}

export function isOpen(): boolean {
	return currentModal.container !== null;
}

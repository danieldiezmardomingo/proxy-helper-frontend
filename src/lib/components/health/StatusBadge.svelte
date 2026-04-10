<script lang="ts">
	interface Props {
		status: 'online' | 'offline' | 'unknown';
		size?: 'xs' | 'sm' | 'md' | 'lg';
	}

	let { status, size = 'sm' }: Props = $props();

	const badgeClass = $derived(() => {
		const baseClasses = {
			xs: 'badge-xs',
			sm: 'badge-sm',
			md: 'badge-md',
			lg: 'badge-lg'
		}[size];

		const statusClasses = {
			online: 'badge-success',
			offline: 'badge-error',
			unknown: 'badge-ghost'
		}[status];

		return `badge ${baseClasses} ${statusClasses}`;
	});

	const label = $derived(() => {
		const labels = {
			online: 'En línea',
			offline: 'Fuera de línea',
			unknown: 'Desconocido'
		};
		return labels[status];
	});
</script>

<span class={badgeClass}>{label()}</span>

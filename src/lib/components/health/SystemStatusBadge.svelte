<script lang="ts">
	interface Props {
		status: 'ok' | 'warning' | 'error';
		size?: 'xs' | 'sm' | 'md' | 'lg';
		label?: string;
	}

	let { status, size = 'sm', label }: Props = $props();

	const badgeClass = $derived(() => {
		const baseClasses = {
			xs: 'badge-xs',
			sm: 'badge-sm',
			md: 'badge-md',
			lg: 'badge-lg'
		}[size];

		const statusClasses = {
			ok: 'badge-success',
			warning: 'badge-warning',
			error: 'badge-error'
		}[status];

		return `badge ${baseClasses} ${statusClasses}`;
	});

	const defaultLabel = $derived(() => {
		const labels = {
			ok: 'OK',
			warning: 'Advertencia',
			error: 'Error'
		};
		return labels[status];
	});
</script>

<span class={badgeClass}>{label || defaultLabel()}</span>

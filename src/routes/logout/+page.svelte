<script lang="ts">
	import { onMount } from 'svelte';

	onMount(() => {
		// Submit form automatically on mount
		const form = document.querySelector('form');
		if (form) {
			form.submit();
		}
	});
</script>

<form method="POST"></form>

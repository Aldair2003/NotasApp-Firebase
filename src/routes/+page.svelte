<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { user } from '$lib/stores/auth';

	onMount(() => {
		// Redirigir a login si no está autenticado, o a dashboard si lo está
		const unsubscribe = user.subscribe((currentUser) => {
			if (currentUser) {
				goto('/dashboard');
			} else {
				goto('/login');
			}
		});

		return () => unsubscribe();
	});
</script>

<div>Cargando...</div>

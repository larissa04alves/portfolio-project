<script lang="ts">
	import { onMount } from 'svelte';
	import { _ } from 'svelte-i18n';

	let { key = '' }: { key: string } = $props();

	// O SSR sempre renderiza no locale padrão (o idioma escolhido vive no
	// localStorage, que não existe no servidor). Na hidratação o Svelte corrige
	// as expressões de texto, mas confia no markup já presente dentro de
	// {@html} — o que deixaria este trecho no idioma errado. Recriar o bloco
	// depois da montagem força a renderização no locale real do visitante.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

{#key hydrated}{@html $_(key)}{/key}

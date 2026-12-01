<script lang="ts">
	import type { StackItem } from './stack-data';

	let { item }: { item: StackItem } = $props();
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/75 px-2.5 py-1.5 font-mono text-xs whitespace-nowrap text-foreground backdrop-blur-sm"
>
	{#if item.icon.kind === 'brand'}
		<svg viewBox="0 0 24 24" class="h-3.5 w-3.5 shrink-0" fill={item.icon.color} aria-hidden="true">
			<path d={item.icon.path} />
		</svg>
	{:else}
		<item.icon.component class="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
	{/if}
	{item.name}
</span>

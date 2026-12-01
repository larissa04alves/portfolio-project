<script lang="ts">
	import { cn } from '$lib/utils';
	import StackChip from './StackChip.svelte';
	import type { StackCategory } from './stack-data';

	let { category, class: className = '' }: { category: StackCategory; class?: string } = $props();
</script>

<div
	class={cn(
		'relative flex min-h-[210px] flex-col overflow-hidden rounded-2xl border border-border bg-card bg-cover bg-no-repeat p-4 transition-colors duration-300 hover:border-primary/60 md:p-5',
		className
	)}
	style:background-image={`url(${category.image})`}
	style:background-position={category.imagePosition}
>
	<!-- degradê mantém os chips legíveis sobre a ilustração do fundo -->
	<div
		class="pointer-events-none absolute inset-0"
		style="background: linear-gradient(100deg, color-mix(in oklab, var(--color-card) 97%, transparent) 38%, color-mix(in oklab, var(--color-card) 55%, transparent) 70%, color-mix(in oklab, var(--color-card) 15%, transparent));"
	></div>

	<div class="relative flex items-center justify-between">
		<h3 class="font-mono text-xs font-normal text-primary">
			<span aria-hidden="true">//</span>
			{category.label}
		</h3>
		{#if category.terminalDots}
			<div class="flex items-center gap-1.5">
				<div class="h-2.5 w-2.5 rounded-full bg-red-500"></div>
				<div class="h-2.5 w-2.5 rounded-full bg-yellow-500"></div>
				<div class="h-2.5 w-2.5 rounded-full bg-green-500"></div>
			</div>
		{/if}
	</div>

	<div class="relative mt-3 flex flex-col gap-3">
		{#each category.groups as group (group.label ?? category.id)}
			<div class="flex flex-col gap-1.5">
				{#if group.label}
					<span class="font-mono text-[11px] text-muted-foreground">
						<span class="text-primary">{group.label}</span> <span aria-hidden="true">›</span>
					</span>
				{/if}
				<!-- role="list" porque o reset do Tailwind (list-style: none) tira a semântica de lista no Safari -->
				<ul
					role="list"
					aria-label={group.label ?? category.label}
					class={cn('flex flex-wrap gap-1.5', category.id === 'fullstack' && 'lg:max-w-[88%]')}
				>
					{#each group.items as item (item.name)}
						<li><StackChip {item} /></li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>
</div>

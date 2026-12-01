<script lang="ts">
	import { onMount } from 'svelte';
	import { _ } from 'svelte-i18n';
	import StackTile from './stack/StackTile.svelte';
	import { stackCategories } from './stack/stack-data';

	let visible = $state(false);
	let skillsRef = $state<HTMLElement | null>(null);

	onMount(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) {
					visible = true;
					observer.disconnect();
				}
			},
			{ threshold: 0.2 }
		);

		if (skillsRef) {
			observer.observe(skillsRef);
		}

		return () => observer.disconnect();
	});
</script>

<section
	id="skills"
	class="relative flex w-full flex-col items-center justify-center gap-8 px-4 py-16 md:gap-14 md:py-20"
	bind:this={skillsRef}
>
	<!-- Title -->
	<div
		class="flex flex-col gap-4 text-center transition-all duration-700"
		style="opacity: {visible ? 1 : 0}; transform: translateY({visible ? '0' : '20px'})"
	>
		<p class="font-mono text-xs tracking-wider text-primary md:text-sm">{$_('skills.tag')}</p>
		<h2 class="text-3xl font-bold text-foreground md:text-5xl">
			{$_('skills.headline')} <span class="text-primary">{$_('skills.headline_highlight')}</span>
		</h2>
	</div>

	<!-- Stack tiles -->
	<div
		class="grid w-full max-w-6xl grid-cols-1 gap-3 transition-all duration-700 md:grid-cols-2 lg:grid-cols-[1.9fr_1.35fr_1fr]"
		style="opacity: {visible ? 1 : 0}; transform: translateY({visible
			? '0'
			: '20px'}); transition-delay: 0.1s"
	>
		{#each stackCategories as category, categoryIndex (category.id)}
			<div
				class={[
					'transition-all duration-500',
					category.id === 'fullstack' && 'md:col-span-2 lg:col-span-1'
				]}
				style="
					opacity: {visible ? 1 : 0};
					transform: translateY({visible ? '0' : '20px'});
					transition-delay: {visible ? `${0.15 + categoryIndex * 0.1}s` : '0s'};
				"
			>
				<StackTile {category} class="h-full" />
			</div>
		{/each}
	</div>
</section>

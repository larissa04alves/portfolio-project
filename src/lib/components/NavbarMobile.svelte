<script lang="ts">
	import { _ } from 'svelte-i18n';
	import LocaleToggle from './LocaleToggle.svelte';

	let isOpen = $state(false);

	const navItems = $derived([
		{ label: $_('nav.about'), href: '#about', icon: '01' },
		{ label: $_('nav.skills'), href: '#skills', icon: '02' },
		{ label: $_('nav.projects'), href: '#projects', icon: '03' },
		{ label: $_('nav.contact'), href: '#contact', icon: '04' }
	]);

	function toggleMenu() {
		isOpen = !isOpen;
		document.body.style.overflow = isOpen ? 'hidden' : '';
	}

	function closeMenu() {
		isOpen = false;
		document.body.style.overflow = '';
	}
</script>

<!-- Header -->
<!-- fechada: cápsula flutuante como a navbar de desktop; aberta: a barra inteira do menu -->
<header
	class="fixed top-0 right-0 left-0 z-50 transition-all duration-300 md:hidden {isOpen
		? ''
		: 'px-4 pt-3'}"
>
	<div
		class="flex items-center justify-between border-border transition-all duration-300 {isOpen
			? 'border-b bg-background/95 px-6 py-4 backdrop-blur-sm'
			: 'rounded-full border bg-[oklch(0.14_0.02_285/0.7)] py-1.5 pr-2 pl-5 shadow-[0_10px_34px_oklch(0_0_0/0.35)] backdrop-blur-lg'}"
	>
		<a href="/" class="font-mono text-xl font-bold {isOpen ? 'text-primary' : 'text-accent'}">
			<span class={isOpen ? 'text-foreground' : ''}>&gt;</span><span
				class={isOpen ? '' : 'cursor-blink'}>_</span
			>
		</a>

		<button
			onclick={toggleMenu}
			class="relative flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-primary/10"
			aria-label="Toggle menu"
		>
			<div class="relative flex h-5 w-6 flex-col justify-between">
				<span
					class="h-0.5 w-full origin-center rounded-full bg-foreground transition-all duration-300 {isOpen
						? 'translate-y-2 rotate-45'
						: ''}"
				></span>
				<span
					class="h-0.5 w-full rounded-full bg-foreground transition-all duration-300 {isOpen
						? 'scale-x-0 opacity-0'
						: ''}"
				></span>
				<span
					class="h-0.5 w-full origin-center rounded-full bg-foreground transition-all duration-300 {isOpen
						? '-translate-y-2 -rotate-45'
						: ''}"
				></span>
			</div>
		</button>
	</div>
</header>

<!-- Mobile Menu -->
{#if isOpen}
	<div class="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true">
		<div class="absolute inset-0 animate-fade-in bg-background/98 backdrop-blur-lg"></div>

		<!-- Decorative grid background -->
		<div class="absolute inset-0 opacity-5">
			<div
				class="absolute inset-0"
				style="
					background-image: linear-gradient(var(--color-primary) 1px, transparent 1px),
					linear-gradient(90deg, var(--color-primary) 1px, transparent 1px);
					background-size: 50px 50px;
				"
			></div>
		</div>

		<!-- Menu Content -->
		<div class="relative flex h-full flex-col justify-center px-8">
			<!-- Menu Links -->
			<nav class="flex flex-col gap-2">
				{#each navItems as item, i}
					<a
						href={item.href}
						onclick={closeMenu}
						class="group flex items-center gap-4 rounded-xl border border-transparent p-4
							transition-all duration-300 hover:border-primary/30 hover:bg-primary/5"
						style="animation: slide-in 0.3s ease-out {i * 0.1}s both;"
					>
						<span class="font-mono text-2xl font-bold text-primary transition-all duration-300">
							{item.icon}
						</span>

						<div class="h-px w-8 bg-primary"></div>

						<span
							class="text-3xl font-semibold text-foreground/80 transition-colors group-hover:text-foreground"
						>
							{item.label}
						</span>
					</a>
				{/each}
			</nav>

			<!-- Language Switcher -->
			<div class="mt-6 flex justify-center" style="animation: slide-in 0.3s ease-out 0.55s both;">
				<LocaleToggle />
			</div>

			<!-- Social Links -->
			<div
				class="mt-8 flex justify-center gap-4"
				style="animation: slide-in 0.3s ease-out 0.6s both;"
			>
				<a
					href="https://github.com/larissa04alves"
					target="_blank"
					rel="noopener noreferrer"
					class="rounded-xl border border-border p-4 transition-all hover:scale-110
						hover:border-primary/50 hover:bg-primary/10"
					aria-label="GitHub"
				>
					<svg
						class="size-6 text-muted-foreground transition-colors hover:text-primary"
						fill="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
						/>
					</svg>
				</a>
				<a
					href="https://linkedin.com/in/larissa-alvess"
					target="_blank"
					rel="noopener noreferrer"
					class="rounded-xl border border-border p-4 transition-all hover:scale-110
						hover:border-primary/50 hover:bg-primary/10"
					aria-label="LinkedIn"
				>
					<svg
						class="size-6 text-muted-foreground transition-colors hover:text-primary"
						fill="currentColor"
						viewBox="0 0 24 24"
					>
						<path
							d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"
						/>
					</svg>
				</a>
			</div>
		</div>
	</div>
{/if}

<style>
	.cursor-blink {
		display: inline-block;
		animation: cursor-blink 1s steps(2, start) infinite;
	}
	@keyframes cursor-blink {
		0%,
		50% {
			opacity: 1;
		}
		50.01%,
		100% {
			opacity: 0;
		}
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes slide-in {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.animate-fade-in {
		animation: fade-in 0.3s ease-out;
	}
</style>

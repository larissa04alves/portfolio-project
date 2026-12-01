<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { _, locale } from 'svelte-i18n';
	import LocaleToggle from './LocaleToggle.svelte';
	import { Github, Instagram, Linkedin } from 'lucide-svelte';

	const sections = ['about', 'skills', 'projects', 'contact'];
	const socials = [
		{ label: 'GitHub', href: 'https://github.com/larissa04alves', icon: Github },
		{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/larissa-alvess/', icon: Linkedin },
		{ label: 'Instagram', href: 'https://www.instagram.com/_alvesslari/', icon: Instagram }
	];

	let scrolled = $state(false);
	let activeSection = $state('');
	let progress = $state(0);
	let linkEls: Record<string, HTMLAnchorElement> = $state({});
	let indicator = $state({ x: 0, width: 0, visible: false });

	function placeIndicator() {
		const el = linkEls[activeSection];
		indicator = el
			? { x: el.offsetLeft, width: el.offsetWidth, visible: true }
			: { ...indicator, visible: false };
	}

	// a largura dos links muda com o idioma e com a escala da tela
	$effect(() => {
		void activeSection;
		void $locale;
		tick().then(placeIndicator);
	});

	onMount(() => {
		const handleScroll = () => {
			scrolled = window.scrollY > 50;

			const scrollable = document.documentElement.scrollHeight - window.innerHeight;
			progress = scrollable > 0 ? Math.round((window.scrollY / scrollable) * 100) : 0;

			const scrollPosition = window.scrollY + 150;
			let currentSection = '';
			for (const section of sections) {
				const element = document.getElementById(section);
				if (element && scrollPosition >= element.offsetTop) currentSection = section;
			}
			// em telas altas a página acaba antes de a última seção cruzar o limiar
			if (scrollable > 0 && window.scrollY >= scrollable - 2)
				currentSection = sections[sections.length - 1];
			activeSection = currentSection;
		};

		window.addEventListener('scroll', handleScroll, { passive: true });
		window.addEventListener('resize', placeIndicator);
		document.fonts?.ready.then(placeIndicator);
		handleScroll();

		return () => {
			window.removeEventListener('scroll', handleScroll);
			window.removeEventListener('resize', placeIndicator);
		};
	});
</script>

<nav class="bar hidden md:flex" class:scrolled>
	<a href="/" class="logo">&gt;<span class="cursor-blink">_</span></a>

	<ul class="island">
		<li
			class="indicator"
			class:visible={indicator.visible}
			style="width: {indicator.width}px; transform: translateX({indicator.x}px)"
			aria-hidden="true"
		></li>
		{#each sections as section (section)}
			<li>
				<a
					href="#{section}"
					bind:this={linkEls[section]}
					class:active={activeSection === section}
					aria-current={activeSection === section ? 'true' : undefined}
				>
					{$_(`nav.${section}`)}
				</a>
			</li>
		{/each}
		<li class="progress" aria-hidden="true">{progress}%</li>
	</ul>

	<div class="side">
		<div class="socials hidden lg:flex">
			{#each socials as social (social.label)}
				<a href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label}>
					<social.icon class="size-[calc(var(--u)*1.2)]" aria-hidden="true" />
				</a>
			{/each}
		</div>

		<!-- o toggle tem medidas fixas: acompanha a escala do resto em degraus -->
		<div class="min-[1800px]:[zoom:1.2] min-[2300px]:[zoom:1.5]">
			<LocaleToggle />
		</div>
	</div>
</nav>

<style>
	.bar {
		position: fixed;
		top: 0;
		right: 0;
		left: 0;
		z-index: 50;
		align-items: center;
		justify-content: space-between;
		/* mesma largura útil do Hero */
		padding: calc(var(--u) * 0.75) max(1.5rem, calc((100vw - var(--u) * 72) / 2));
	}

	.logo,
	.side {
		border: 1px solid transparent;
		border-radius: 999px;
		transition:
			font-size 0.4s,
			padding 0.4s,
			background 0.4s,
			border-color 0.4s;
	}
	.logo {
		color: var(--color-accent);
		font-family: var(--font-mono);
		font-size: calc(var(--u) * 2.75);
		font-weight: 700;
		line-height: 1;
		white-space: nowrap;
	}
	.side {
		display: flex;
		align-items: center;
		gap: calc(var(--u) * 1.1);
	}
	/* dentro da cápsula o seletor de idioma perde a própria borda, para não virar pílula dentro de pílula */
	.side :global(.toggle-pill) {
		transition:
			border-color 0.4s,
			background 0.4s;
	}
	.scrolled .side :global(.toggle-pill) {
		border-color: transparent;
		background: transparent;
		box-shadow: none;
	}
	/* rolando, logo e lateral ganham a mesma cápsula de vidro da ilha para não se perderem no conteúdo */
	.scrolled .logo,
	.scrolled .side {
		border-color: var(--color-border);
		background: oklch(0.14 0.02 285 / 0.7);
		backdrop-filter: blur(16px);
	}
	.scrolled .logo {
		padding: calc(var(--u) * 0.45) calc(var(--u) * 0.9);
		font-size: calc(var(--u) * 1.6);
	}
	.scrolled .side {
		padding: calc(var(--u) * 0.3) calc(var(--u) * 0.35) calc(var(--u) * 0.3) calc(var(--u) * 1);
	}

	.socials {
		align-items: center;
		gap: calc(var(--u) * 0.9);
	}
	.socials a {
		color: var(--color-muted-foreground);
		transition: color 0.2s;
	}
	.socials a:hover {
		color: var(--color-primary);
	}

	.island {
		position: absolute;
		top: 50%;
		left: 50%;
		display: flex;
		align-items: center;
		gap: 2px;
		padding: calc(var(--u) * 0.3);
		border: 1px solid var(--color-border);
		border-radius: 999px;
		background: oklch(0.14 0.02 285 / 0.7);
		box-shadow: 0 10px 34px oklch(0 0 0 / 0.35);
		backdrop-filter: blur(16px);
		transform: translate(-50%, -50%);
	}
	.island a {
		position: relative;
		z-index: 1;
		display: block;
		padding: 0.5em 1.1em;
		border-radius: 999px;
		font-size: calc(var(--u) * 0.9);
		transition: color 0.25s;
		white-space: nowrap;
	}
	.island a:hover,
	.island a.active {
		color: var(--color-foreground);
	}
	.island a:not(.active) {
		color: color-mix(in oklch, var(--color-foreground) 80%, var(--color-muted-foreground));
	}
	.indicator {
		position: absolute;
		top: calc(var(--u) * 0.3);
		bottom: calc(var(--u) * 0.3);
		left: 0;
		border-radius: 999px;
		background: oklch(0.7 0.2 290 / 0.85);
		box-shadow: 0 0 18px oklch(0.7 0.2 290 / 0.5);
		opacity: 0;
		transition:
			transform 0.45s cubic-bezier(0.3, 1.3, 0.4, 1),
			width 0.45s,
			opacity 0.3s;
	}
	.indicator.visible {
		opacity: 1;
	}
	.progress {
		z-index: 1;
		max-width: 0;
		overflow: hidden;
		color: var(--color-muted-foreground);
		font-family: var(--font-mono);
		font-size: calc(var(--u) * 0.7);
		font-weight: 500;
		opacity: 0;
		transition:
			max-width 0.4s,
			padding 0.4s,
			opacity 0.4s;
		white-space: nowrap;
	}
	.scrolled .progress {
		max-width: 5em;
		padding: 0 0.9em 0 0.6em;
		opacity: 1;
	}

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

	@media (prefers-reduced-motion: reduce) {
		.indicator,
		.logo,
		.side,
		.progress {
			transition: none;
		}
	}
</style>

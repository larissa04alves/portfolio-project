<script lang="ts">
	import { onMount } from 'svelte';
	import { _ } from 'svelte-i18n';
	import { Button } from './ui/button';
	import LocaleToggle from './LocaleToggle.svelte';
	import { Github, Instagram, Linkedin } from 'lucide-svelte';

	const socials = [
		{ label: 'GitHub', href: 'https://github.com/larissa04alves', icon: Github },
		{ label: 'LinkedIn', href: 'https://www.linkedin.com/in/larissa-alvess/', icon: Linkedin },
		{ label: 'Instagram', href: 'https://www.instagram.com/_alvesslari/', icon: Instagram }
	];

	let scrolled = $state(false);
	let activeSection = $state('');

	onMount(() => {
		const handleScroll = () => {
			scrolled = window.scrollY > 50;

			const sections = ['about', 'skills', 'projects', 'contact'];
			const scrollPosition = window.scrollY + 150;

			let currentSection = '';

			for (const section of sections) {
				const element = document.getElementById(section);
				if (element) {
					const offsetTop = element.offsetTop;
					if (scrollPosition >= offsetTop) {
						currentSection = section;
					}
				}
			}

			activeSection = currentSection;
		};

		window.addEventListener('scroll', handleScroll);
		handleScroll();

		return () => window.removeEventListener('scroll', handleScroll);
	});
</script>

<nav
	class="fixed top-0 right-0 left-0 z-50 hidden w-full justify-around py-3 md:flex {scrolled
		? 'bg-background/80 backdrop-blur-lg'
		: 'bg-transparent'}"
>
	<a href="/" class="font-mono text-[calc(var(--u)*3)] leading-none font-bold text-accent">
		&gt;<span class="cursor-blink">_</span>
	</a>

	<div class="flex items-center gap-[calc(var(--u)*2)]">
		<ul class="flex items-center gap-[calc(var(--u)*2)] text-[length:var(--u)]">
			<li>
				<a
					href="#about"
					class="transition-colors duration-300 {activeSection === 'about'
						? 'text-primary'
						: 'hover:text-primary'}"
				>
					{$_('nav.about')}
				</a>
			</li>
			<li>
				<a
					href="#skills"
					class="transition-colors duration-300 {activeSection === 'skills'
						? 'text-primary'
						: 'hover:text-primary'}"
				>
					{$_('nav.skills')}
				</a>
			</li>
			<li>
				<a
					href="#projects"
					class="transition-colors duration-300 {activeSection === 'projects'
						? 'text-primary'
						: 'hover:text-primary'}"
				>
					{$_('nav.projects')}
				</a>
			</li>
			<li>
				<a
					href="#contact"
					class="transition-colors duration-300 {activeSection === 'contact'
						? 'text-primary'
						: 'hover:text-primary'}"
				>
					{$_('nav.contact')}
				</a>
			</li>
		</ul>

		<div
			class="hidden items-center gap-[calc(var(--u)*0.9)] border-r border-border pr-[calc(var(--u)*1.25)] lg:flex"
		>
			{#each socials as social (social.label)}
				<a
					href={social.href}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={social.label}
					class="text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:text-primary"
				>
					<social.icon class="size-[calc(var(--u)*1.2)]" aria-hidden="true" />
				</a>
			{/each}
		</div>

		<!-- toggle e botão têm medidas fixas: acompanham a escala do resto em degraus -->
		<div
			class="flex items-center gap-[calc(var(--u)*1.25)] min-[1800px]:[zoom:1.2] min-[2300px]:[zoom:1.5]"
		>
			<LocaleToggle />

			<Button
				variant="ghost"
				class="rounded-md border border-primary font-medium text-foreground
	           transition-all duration-300 hover:border-accent hover:bg-transparent hover:text-accent"
			>
				<a href="/curriculo-larissa-alves.pdf" target="_blank">{$_('nav.download_cv')}</a>
			</Button>
		</div>
	</div>
</nav>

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
</style>

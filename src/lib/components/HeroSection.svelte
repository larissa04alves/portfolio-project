<script lang="ts">
	import { _ } from 'svelte-i18n';
	import BackgroundElements from '$lib/components/background/BackgroundElements.svelte';
	import NeuralNetwork from '$lib/components/hero/NeuralNetwork.svelte';

	type Token = [cls: string, text: string];

	const str = (text: string): Token => ['str', `"${text}"`];
	const list = (...items: string[]): Token[] => [
		['', '['],
		...items.flatMap((item, i): Token[] => (i ? [['', ', '], str(item)] : [str(item)])),
		['', '],']
	];

	// fica em inglês nos dois idiomas, como código de verdade
	const codeLines: Token[][] = [
		[
			['kw', 'const'],
			['', ' developer = {']
		],
		[['prop', '  role'], ['', ': '], str('Fullstack Developer'), ['', ',']],
		[['prop', '  stack'], ['', ': '], ...list('Svelte', 'React', 'TypeScript')],
		[['prop', '  ml'], ['', ': '], ...list('Python', 'PyTorch')],
		[['prop', '  focus'], ['', ': '], ...list('performance', 'usability')],
		[['', '};']]
	];
</script>

<section class="flex flex-col">
	<BackgroundElements>
		<div class="hero">
			<div class="intro">
				<h1>Larissa <span>Alves</span></h1>

				<div class="code">
					{#each codeLines as line, i (i)}
						<div class="line" style="animation-delay: {0.1 + i * 0.12}s">
							{#each line as [cls, text], j (j)}
								<span class={cls}>{text}</span>
							{/each}
						</div>
					{/each}
				</div>

				<div class="actions">
					<a href="#projects" class="action primary">{$_('nav.projects')}</a>
					<a href="#contact" class="action">{$_('nav.contact')}</a>
				</div>
			</div>

			<NeuralNetwork />
		</div>
	</BackgroundElements>
</section>

<style>
	.hero {
		display: flex;
		width: min(calc(var(--u) * 72), calc(100vw - 3rem));
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--u) * 2);
	}
	.intro {
		display: flex;
		width: 42%;
		flex: none;
		flex-direction: column;
		gap: calc(var(--u) * 1.5);
		animation: var(--animate-slide-up);
	}
	h1 {
		font-size: calc(var(--u) * 4.1);
		font-weight: 700;
		letter-spacing: -0.01em;
		line-height: 1;
	}
	h1 span {
		display: block;
		color: var(--color-primary);
	}

	.code {
		max-width: 100%;
		align-self: flex-start;
		overflow: hidden;
		padding: calc(var(--u) * 0.9) var(--u);
		border: 1px solid var(--color-border);
		border-radius: calc(var(--u) * 0.75);
		background: oklch(0.15 0.02 285 / 0.8);
		counter-reset: line;
		font-family: var(--font-mono);
		font-size: calc(var(--u) * 0.86);
		line-height: 1.75;
	}
	/* flex descarta os espaços que o template deixa entre os spans; a indentação vem do próprio texto */
	.line {
		display: flex;
		opacity: 0;
		animation: line-in 0.4s ease-out forwards;
		white-space: pre;
	}
	.line::before {
		width: 1.1em;
		flex: none;
		margin-right: 1em;
		color: var(--color-muted-foreground);
		content: counter(line);
		counter-increment: line;
		opacity: 0.5;
		text-align: right;
	}
	@keyframes line-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.kw {
		color: var(--color-primary);
	}
	.str {
		color: oklch(0.82 0.13 160);
	}
	.prop {
		color: oklch(0.8 0.1 230);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--u);
	}
	.action {
		padding: 0.6em 1.1em;
		border: 1px solid var(--color-border);
		border-radius: 0.5em;
		color: var(--color-muted-foreground);
		font-family: var(--font-mono);
		font-size: calc(var(--u) * 0.88);
		font-weight: 500;
		text-transform: lowercase;
		transition:
			color 0.25s,
			border-color 0.25s;
	}
	.action:hover {
		color: var(--color-foreground);
	}
	.action.primary {
		border-color: transparent;
		background: var(--color-secondary);
		color: var(--color-primary);
	}
	.action.primary:hover {
		border-color: var(--color-border);
		color: var(--color-primary);
	}

	@media (max-width: 1023px) {
		.hero {
			flex-direction: column;
			align-items: flex-start;
			gap: 2rem;
			padding-block: 1.5rem 3rem;
		}
		.intro {
			width: 100%;
		}
	}
	@media (max-width: 520px) {
		h1 {
			font-size: calc(var(--u) * 4.4);
		}
		.code {
			font-size: calc(var(--u) * 0.8);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.intro,
		.line {
			opacity: 1;
			animation: none;
		}
	}
</style>

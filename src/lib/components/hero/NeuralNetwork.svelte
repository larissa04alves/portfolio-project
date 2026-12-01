<script lang="ts">
	import { onMount } from 'svelte';
	import { _ } from 'svelte-i18n';
	import {
		siNodedotjs,
		siPostgresql,
		siPython,
		siPytorch,
		siReact,
		siScikitlearn,
		siSvelte,
		siTailwindcss,
		siTypescript,
		type SimpleIcon
	} from 'simple-icons';
	import perfilImage from '$lib/assets/images/perfil-image.webp';

	type Point = { x: number; y: number };
	type Layout = { w: number; h: number; xs: number[]; ys: number[][] };
	type Route = { input: number; first: number[]; second: number[]; output: string };

	const INPUTS = ['problem', 'data', 'design', 'coffee'];
	const HIDDEN: SimpleIcon[][] = [
		[siSvelte, siReact, siTypescript, siNodedotjs, siPython],
		[siTailwindcss, siPostgresql, siPytorch, siScikitlearn]
	];
	const LABELS: Record<string, string> = { [siTailwindcss.slug]: 'Tailwind' };

	// a rede é desenhada num sistema de coordenadas fixo e escalada inteira com zoom;
	// transform: scale() rasterizava a foto no tamanho base e a ampliava borrada
	const LAYOUTS: Record<'wide' | 'compact', Layout> = {
		wide: {
			w: 610,
			h: 490,
			xs: [55, 232, 378, 522],
			ys: [[98, 196, 294, 392], [65, 155, 245, 335, 425], [110, 200, 290, 380], [245]]
		},
		compact: {
			w: 430,
			h: 470,
			xs: [48, 165, 270, 368],
			ys: [[90, 185, 280, 375], [60, 147, 235, 322, 410], [103, 191, 279, 367], [235]]
		}
	};
	// cada passada segue um caminho que faz sentido: entrada → tecnologia → tecnologia → resultado
	const ROUTES: Route[] = [
		{ input: 2, first: [0, 1, 2], second: [0], output: 'front' },
		{ input: 0, first: [3, 2], second: [1], output: 'back' },
		{ input: 1, first: [4], second: [2, 3], output: 'ml' },
		{ input: 3, first: [0, 1, 2, 3, 4], second: [0, 1, 2, 3], output: 'any' }
	];
	const CAPTION_HEIGHT = 56;
	const PASS_MS = 3900;
	const LAYER_MS = 680;
	// o canvas não lê tokens CSS: espelham --color-primary, --color-accent e um ciano de apoio
	const PRIMARY = 'oklch(0.7 0.2 290)';
	const PULSE_COLORS = [PRIMARY, 'oklch(0.65 0.22 310)', 'oklch(0.75 0.15 200)'];

	let compact = $state(false);
	let scale = $state(1);
	let trail = $state<{ id: number; path: number[]; output: string } | null>(null);
	let shown = $state(0);
	let hit = $state(false);
	let waves = $state(0);

	const layout = $derived(compact ? LAYOUTS.compact : LAYOUTS.wide);

	let cell: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let nodeEls: HTMLElement[][] = $state([[], [], []]);
	let hover: [number, number] | null = null;

	const label = (icon: SimpleIcon) => LABELS[icon.slug] ?? icon.title;
	const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

	function bezier(a: Point, b: Point, t: number): Point {
		const mid = (a.x + b.x) / 2;
		const u = 1 - t;
		return {
			x: u * u * u * a.x + 3 * u * t * mid + t * t * t * b.x,
			y: (u * u * u + 3 * u * u * t) * a.y + (3 * u * t * t + t * t * t) * b.y
		};
	}

	function strokeCurve(ctx: CanvasRenderingContext2D, a: Point, b: Point, from = 0, to = 1) {
		ctx.beginPath();
		for (let i = 0; i <= 16; i++) {
			const p = bezier(a, b, from + ((to - from) * i) / 16);
			if (i) ctx.lineTo(p.x, p.y);
			else ctx.moveTo(p.x, p.y);
		}
		ctx.stroke();
	}

	function drawPulse(
		ctx: CanvasRenderingContext2D,
		a: Point,
		b: Point,
		t: number,
		color: string,
		alpha: number,
		width: number
	) {
		const from = Math.max(0, t - 0.3);
		const tail = bezier(a, b, from);
		const head = bezier(a, b, t);
		const gradient = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
		gradient.addColorStop(0, 'transparent');
		gradient.addColorStop(1, color);
		ctx.globalAlpha = alpha;
		ctx.strokeStyle = gradient;
		ctx.lineWidth = width;
		strokeCurve(ctx, a, b, from, t);
		ctx.fillStyle = color;
		ctx.shadowColor = color;
		ctx.shadowBlur = 12;
		ctx.beginPath();
		ctx.arc(head.x, head.y, width + 0.8, 0, Math.PI * 2);
		ctx.fill();
		ctx.shadowBlur = 0;
		ctx.globalAlpha = 1;
	}

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

		let current = LAYOUTS.wide;
		let frame = 0;
		let visible = true;
		let startedAt = 0;
		let passes = 0;
		let activations: number[][] | null = null;
		let path: number[] = [];
		let step = 0;
		let hitTimer: ReturnType<typeof setTimeout>;
		const lastGlow: number[][] = [[], [], []];

		function fit() {
			const stacked = innerWidth < 1024;
			compact = innerWidth < 640;
			current = compact ? LAYOUTS.compact : LAYOUTS.wide;
			const availableWidth = Math.min(cell.clientWidth, stacked ? 600 : Infinity);
			const availableHeight = stacked ? Infinity : innerHeight - 190;
			scale = Math.max(
				0.45,
				Math.min(availableWidth / current.w, availableHeight / (current.h + CAPTION_HEIGHT), 1.7)
			);
			const ratio = (devicePixelRatio || 1) * scale;
			canvas.width = Math.round(current.w * ratio);
			canvas.height = Math.round(current.h * ratio);
			ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
			if (reducedMotion) draw(performance.now());
		}

		function setGlow(layer: number, index: number, value: number) {
			const el = nodeEls[layer]?.[index];
			if (!el) return;
			const rounded = Math.round(value * 50) / 50;
			if (lastGlow[layer][index] === rounded) return;
			lastGlow[layer][index] = rounded;
			el.style.setProperty('--a', String(rounded));
		}

		function startPass(now: number) {
			const route = ROUTES[passes % ROUTES.length];
			startedAt = now;
			passes++;
			step = 0;
			path = [route.input, pick(route.first), pick(route.second), 0];
			activations = current.ys.map((layer, li) =>
				layer.map((_, i) => {
					if (i === path[li]) return 1;
					if (li === 0) return 0.08;
					return Math.random() < 0.4 ? 0.4 + Math.random() * 0.35 : 0.06;
				})
			);
			shown = 0;
			trail = { id: passes, path, output: route.output };
		}

		function draw(now: number) {
			if (!activations || now - startedAt > PASS_MS) startPass(now);
			// com movimento reduzido a rede fica parada no fim de uma passada
			const elapsed = reducedMotion ? 3.4 : (now - startedAt) / LAYER_MS;
			const points = current.ys.map((layer, li) => layer.map((y) => ({ x: current.xs[li], y })));
			ctx!.clearRect(0, 0, current.w, current.h);

			for (let li = 0; li < 3; li++) {
				points[li].forEach((a, i) =>
					points[li + 1].forEach((b, j) => {
						const hovered =
							(hover?.[0] === li && hover[1] === i) || (hover?.[0] === li + 1 && hover[1] === j);
						const main = i === path[li] && j === path[li + 1];
						const strength = activations![li][i] * activations![li + 1][j];
						const progress = elapsed - li;

						ctx!.lineWidth = hovered ? 1.6 : 1;
						ctx!.strokeStyle = PRIMARY;
						ctx!.globalAlpha = hovered ? 0.7 : 0.1;
						strokeCurve(ctx!, a, b);
						ctx!.globalAlpha = 1;
						if (strength < 0.25) return;

						const color = main ? PRIMARY : PULSE_COLORS[(i + j) % PULSE_COLORS.length];
						if (progress > 0 && progress < 1) {
							drawPulse(ctx!, a, b, progress, color, main ? 1 : strength * 0.8, main ? 3 : 1.8);
						} else if (progress >= 1) {
							const fade = Math.max(0, 1 - (progress - 1) / (main ? 3.4 : 2));
							ctx!.strokeStyle = color;
							ctx!.lineWidth = main ? 2.2 : 1.4;
							ctx!.globalAlpha = (main ? 0.9 : strength * 0.5) * fade;
							strokeCurve(ctx!, a, b);
							ctx!.globalAlpha = 1;
						}
					})
				);
			}

			for (let li = 0; li < 3; li++) {
				activations![li].forEach((value, i) => {
					const fade = Math.min(1, Math.max(0, 1 - (elapsed - li - 2) / 2.2));
					setGlow(li, i, elapsed >= li ? value * fade : 0);
				});
			}

			while (step < 4 && elapsed >= step) {
				step++;
				shown = step;
				if (step === 4 && !reducedMotion) {
					hit = true;
					waves++;
					clearTimeout(hitTimer);
					hitTimer = setTimeout(() => (hit = false), 1300);
				}
			}
		}

		function loop(now: number) {
			draw(now);
			frame = requestAnimationFrame(loop);
		}

		function play() {
			cancelAnimationFrame(frame);
			if (visible && !reducedMotion) frame = requestAnimationFrame(loop);
		}

		const resizeObserver = new ResizeObserver(fit);
		resizeObserver.observe(cell);
		addEventListener('resize', fit);
		// fora da tela a animação para de consumir CPU
		const visibility = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			play();
		});
		visibility.observe(cell);
		fit();
		play();

		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(hitTimer);
			resizeObserver.disconnect();
			visibility.disconnect();
			removeEventListener('resize', fit);
		};
	});
</script>

{#snippet brand(icon: SimpleIcon)}
	<svg viewBox="0 0 24 24" fill="#{icon.hex}" aria-hidden="true"><path d={icon.path} /></svg>
{/snippet}

<div class="cell" bind:this={cell}>
	<div
		class="box"
		style="width: {layout.w * scale}px; height: {(layout.h + CAPTION_HEIGHT) * scale}px"
	>
		<div class="net" class:compact style="width: {layout.w}px; height: {layout.h}px; zoom: {scale}">
			<canvas
				bind:this={canvas}
				style="width: {layout.w}px; height: {layout.h}px"
				aria-hidden="true"
			></canvas>

			{#each INPUTS as key, i (key)}
				<div
					class="node input"
					bind:this={nodeEls[0][i]}
					style="left: {layout.xs[0]}px; top: {layout.ys[0][i]}px"
					onmouseenter={() => (hover = [0, i])}
					onmouseleave={() => (hover = null)}
					role="presentation"
				>
					{$_(`hero.net.inputs.${key}`)}
				</div>
			{/each}

			{#each HIDDEN as layer, li (li)}
				{#each layer as icon, i (icon.slug)}
					<div
						class="node tech"
						data-label={label(icon)}
						bind:this={nodeEls[li + 1][i]}
						style="left: {layout.xs[li + 1]}px; top: {layout.ys[li + 1][i]}px"
						onmouseenter={() => (hover = [li + 1, i])}
						onmouseleave={() => (hover = null)}
						role="presentation"
					>
						{@render brand(icon)}
					</div>
				{/each}
			{/each}

			<div class="node photo" class:hit style="left: {layout.xs[3]}px; top: {layout.ys[3][0]}px">
				<span class="halo"></span>
				{#key waves}
					<span class="wave" class:run={waves > 0}></span>
				{/key}
				<span class="frame"><img src={perfilImage} alt="Larissa Alves" /></span>
			</div>

			<div class="caption" aria-hidden="true">
				{#if trail}
					{#key trail.id}
						{@const first = HIDDEN[0][trail.path[1]]}
						{@const second = HIDDEN[1][trail.path[2]]}
						<span class="step muted" class:on={shown > 0}>
							{$_(`hero.net.inputs.${INPUTS[trail.path[0]]}`)}
						</span>
						<span class="step" class:on={shown > 1}>
							<i>→</i>{@render brand(first)}{label(first)}
						</span>
						<span class="step" class:on={shown > 2}>
							<i>→</i>{@render brand(second)}{label(second)}
						</span>
						<span class="step done" class:on={shown > 3}>
							<i>→</i>{$_(`hero.net.outputs.${trail.output}`)} ✓
						</span>
					{/key}
				{/if}
			</div>
		</div>
	</div>
</div>

<style>
	.cell {
		display: flex;
		min-width: 0;
		flex: 1;
		justify-content: flex-end;
	}
	.box {
		position: relative;
		flex: none;
	}
	.net {
		position: absolute;
		top: 0;
		left: 0;
	}
	canvas {
		position: absolute;
		top: 0;
		left: 0;
	}

	.node {
		--a: 0;
		position: absolute;
		display: grid;
		width: 50px;
		height: 50px;
		margin: -25px;
		place-items: center;
		border: 1px solid
			color-mix(in oklch, var(--color-primary) calc(var(--a) * 100%), var(--color-border));
		border-radius: 50%;
		background: var(--color-card);
		box-shadow: 0 0 calc(var(--a) * 30px) oklch(0.7 0.2 290 / calc(var(--a) * 0.8));
		scale: calc(1 + var(--a) * 0.12);
	}
	.node svg {
		width: 23px;
		height: 23px;
		pointer-events: none;
	}
	.node.input {
		width: auto;
		height: auto;
		margin: 0;
		padding: 7px 14px;
		border-radius: 999px;
		color: color-mix(
			in oklch,
			var(--color-foreground) calc(var(--a) * 100%),
			var(--color-muted-foreground)
		);
		font-family: var(--font-mono);
		font-size: 13px;
		white-space: nowrap;
		translate: -50% -50%;
	}
	.node.tech::after {
		position: absolute;
		top: calc(100% + 6px);
		z-index: 5;
		padding: 2px 8px;
		border-radius: 6px;
		background: var(--color-secondary);
		content: attr(data-label);
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 500;
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.2s;
		white-space: nowrap;
	}
	.node.tech:hover::after {
		opacity: 1;
	}

	.node.photo {
		width: 140px;
		height: 140px;
		margin: -70px;
		border: 0;
		background: none;
		box-shadow: none;
		scale: none;
	}
	.frame {
		position: absolute;
		inset: 0;
		overflow: hidden;
		border: 2px solid oklch(0.7 0.2 290 / 0.55);
		border-radius: 50%;
	}
	/* aproxima a foto por layout (imagem maior que a moldura), sem transform, para não perder nitidez */
	.frame img {
		position: absolute;
		top: -13%;
		left: -4%;
		width: 140%;
		max-width: none;
		height: 140%;
		object-fit: cover;
		filter: saturate(1.12);
	}
	.halo {
		position: absolute;
		inset: -27%;
		border-radius: 50%;
		background: radial-gradient(circle, oklch(0.7 0.2 290 / 0.6), transparent 68%);
		filter: blur(8px);
		opacity: 0.28;
		transition: opacity 2s ease;
	}
	.hit .halo {
		opacity: 0.9;
		transition: opacity 1s ease;
	}
	.wave {
		position: absolute;
		inset: 0;
		border: 1px solid oklch(0.7 0.2 290 / 0.6);
		border-radius: 50%;
		opacity: 0;
	}
	.wave.run {
		animation: wave 2.6s cubic-bezier(0.2, 0.6, 0.3, 1);
	}
	@keyframes wave {
		from {
			opacity: 0.45;
			transform: scale(1);
		}
		to {
			opacity: 0;
			transform: scale(1.34);
		}
	}

	.caption {
		position: absolute;
		top: calc(100% + 8px);
		left: 50%;
		display: flex;
		min-height: 38px;
		align-items: center;
		gap: 9px;
		padding: 9px 16px;
		border: 1px solid var(--color-border);
		border-radius: 999px;
		background: oklch(0.15 0.02 285 / 0.7);
		backdrop-filter: blur(8px);
		font-family: var(--font-mono);
		font-size: 12.5px;
		white-space: nowrap;
		translate: -50% 0;
	}
	.step {
		display: flex;
		align-items: center;
		gap: 6px;
		opacity: 0;
		transform: translateY(5px);
		transition:
			opacity 0.45s,
			transform 0.45s;
	}
	.step.on {
		opacity: 1;
		transform: none;
	}
	.step i {
		color: var(--color-primary);
		font-style: normal;
	}
	.step.muted {
		color: var(--color-muted-foreground);
	}
	.step.done {
		color: oklch(0.82 0.13 160);
	}
	.step svg {
		width: 13px;
		height: 13px;
	}

	.compact .node {
		width: 42px;
		height: 42px;
		margin: -21px;
	}
	.compact .node svg {
		width: 19px;
		height: 19px;
	}
	.compact .node.input {
		width: auto;
		height: auto;
		margin: 0;
		padding: 5px 10px;
		font-size: 11.5px;
	}
	.compact .node.photo {
		width: 104px;
		height: 104px;
		margin: -52px;
	}
	.compact .caption {
		gap: 5px;
		padding: 7px 11px;
		font-size: 10.5px;
	}
	.compact .step svg {
		width: 11px;
		height: 11px;
	}

	@media (max-width: 1023px) {
		.cell {
			width: 100%;
			flex: none;
			justify-content: center;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.step,
		.halo {
			transition: none;
		}
	}
</style>

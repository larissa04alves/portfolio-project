<script lang="ts">
	let { code = '', language = 'typescript' } = $props();

	type Token = { text: string; cls: string };

	// realce de sintaxe mínimo para o snippet do Hero; a ordem das alternativas decide a prioridade
	const TOKEN_RE =
		/(?<str>"[^"]*"|'[^']*'|`[^`]*`)|(?<kw>\b(?:const|let|var|return|function|new|this|import|export|from)\b)|(?<prop>\b[A-Za-z_$][\w$]*(?=\s*:))|(?<fn>\b[A-Za-z_$][\w$]*(?=\s*\())|(?<num>\b\d+(?:\.\d+)?\b)|(?<punct>[{}()[\];,.:=>]+)/g;

	const CLASS_BY_GROUP: Record<string, string> = {
		str: 'text-emerald-300',
		kw: 'text-primary',
		prop: 'text-sky-300',
		fn: 'text-amber-200',
		num: 'text-orange-300',
		punct: 'text-muted-foreground'
	};

	function tokenize(source: string): Token[] {
		const tokens: Token[] = [];
		let last = 0;
		for (const match of source.matchAll(TOKEN_RE)) {
			const index = match.index ?? 0;
			if (index > last) tokens.push({ text: source.slice(last, index), cls: 'text-foreground' });
			const group = Object.entries(match.groups ?? {}).find(
				([, value]) => value !== undefined
			)?.[0];
			tokens.push({ text: match[0], cls: CLASS_BY_GROUP[group ?? ''] ?? 'text-foreground' });
			last = index + match[0].length;
		}
		if (last < source.length) tokens.push({ text: source.slice(last), cls: 'text-foreground' });
		return tokens;
	}

	const tokens = $derived(tokenize(code));

	let currentIndex = $state(0);

	// efeito de digitação: revela os tokens já coloridos até o caractere atual
	const visibleTokens = $derived.by(() => {
		const visible: Token[] = [];
		let remaining = currentIndex;
		for (const token of tokens) {
			if (remaining <= 0) break;
			visible.push({ text: token.text.slice(0, remaining), cls: token.cls });
			remaining -= token.text.length;
		}
		return visible;
	});

	$effect(() => {
		if (currentIndex < code.length) {
			const timer = setTimeout(() => {
				currentIndex++;
			}, 30);
			return () => clearTimeout(timer);
		}
	});
</script>

<div class=" overflow-hidden rounded-xl border border-border bg-card p-4 font-mono text-sm">
	<div class="mb-3 flex items-center gap-2 border-b border-border pb-3">
		<div class="h-3 w-3 rounded-full bg-red-500/80"></div>
		<div class="h-3 w-3 rounded-full bg-yellow-500/80"></div>
		<div class="h-3 w-3 rounded-full bg-green-500/80"></div>
		<span class="ml-2 text-xs text-muted-foreground">{language}</span>
	</div>
	<pre class="whitespace-pre-wrap text-muted-foreground"><code
			><!-- recriar os spans a cada caractere: atualizá-los no lugar deixava o Chrome sem redesenhar
			alguns glifos (o "{" no fim da linha sumia) -->{#key currentIndex}{#each visibleTokens as token, i (i)}<span
						class={token.cls}>{token.text}</span
					>{/each}{/key}<span class="animate-pulse text-primary">|</span></code
		></pre>
</div>

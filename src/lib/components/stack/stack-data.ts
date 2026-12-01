import {
	siDocker,
	siGit,
	siJavascript,
	siJupyter,
	siLinux,
	siMongodb,
	siNextdotjs,
	siNodedotjs,
	siNumpy,
	siOpenjdk,
	siPandas,
	siPhp,
	siPostgresql,
	siPython,
	siPytorch,
	siReact,
	siScikitlearn,
	siSpring,
	siSvelte,
	siTailwindcss,
	siTypescript,
	siVitest,
	type SimpleIcon
} from 'simple-icons';
import { ChartColumn, Cloud, Layers, ScanText } from 'lucide-svelte';
import stackFullstack from '$lib/assets/images/stack-fullstack.webp';
import stackMl from '$lib/assets/images/stack-ml.webp';
import stackTools from '$lib/assets/images/stack-tools.webp';

export type StackIcon =
	{ kind: 'brand'; path: string; color: string } | { kind: 'lucide'; component: typeof Cloud };

export type StackItem = { name: string; icon: StackIcon };

export type StackGroup = { label?: string; items: StackItem[] };

export type StackCategory = {
	id: 'fullstack' | 'ml' | 'tools';
	label: string;
	groups: StackGroup[];
	image: string;
	imagePosition: string;
	terminalDots?: boolean;
};

// marcas com cor escura demais para o fundo escuro do site herdam a cor do texto
const brand = (si: SimpleIcon, name: string, color = `#${si.hex}`): StackItem => ({
	name,
	icon: { kind: 'brand', path: si.path, color }
});

const lucide = (component: typeof Cloud, name: string): StackItem => ({
	name,
	icon: { kind: 'lucide', component }
});

export const stackCategories: StackCategory[] = [
	{
		id: 'fullstack',
		label: 'full stack',
		image: stackFullstack,
		imagePosition: 'right 68%',
		terminalDots: true,
		groups: [
			{
				label: 'front',
				items: [
					brand(siReact, 'React'),
					brand(siSvelte, 'Svelte'),
					brand(siNextdotjs, 'Next.js', 'currentColor'),
					brand(siTypescript, 'TypeScript'),
					brand(siJavascript, 'JavaScript'),
					brand(siTailwindcss, 'Tailwind CSS')
				]
			},
			{
				label: 'back',
				items: [
					brand(siNodedotjs, 'Node.js'),
					brand(siOpenjdk, 'Java', 'currentColor'),
					brand(siSpring, 'Spring'),
					brand(siPostgresql, 'PostgreSQL'),
					brand(siMongodb, 'MongoDB'),
					brand(siPhp, 'PHP')
				]
			}
		]
	},
	{
		id: 'ml',
		label: 'data science & ml',
		image: stackMl,
		imagePosition: 'right center',
		groups: [
			{
				items: [
					brand(siPython, 'Python'),
					brand(siPandas, 'pandas', 'currentColor'),
					brand(siNumpy, 'NumPy', 'currentColor'),
					brand(siScikitlearn, 'scikit-learn'),
					brand(siJupyter, 'Jupyter'),
					brand(siPytorch, 'PyTorch'),
					lucide(Layers, 'LoRA / QLoRA'),
					lucide(ScanText, 'OCR (VLMs)')
				]
			}
		]
	},
	{
		id: 'tools',
		label: 'tools',
		image: stackTools,
		imagePosition: 'right center',
		groups: [
			{
				items: [
					brand(siGit, 'Git'),
					brand(siDocker, 'Docker'),
					brand(siLinux, 'Linux'),
					brand(siVitest, 'Vitest'),
					lucide(Cloud, 'AWS'),
					lucide(ChartColumn, 'Power BI')
				]
			}
		]
	}
];

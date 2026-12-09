import type { SeedProduct, SeedStore } from '../types.js'

type PizzaFlavor = {
	name: string
	description: string
	/** Preço da grande; média e broto saem dele. */
	largePriceCents: number
	tags?: string[]
}

type PizzaSize = {
	name: string
	category: string
	slices: number
	priceFactor: number
}

const PIZZA_SIZES: PizzaSize[] = [
	{ name: 'Grande', category: 'Pizzas grandes', slices: 8, priceFactor: 1 },
	{ name: 'Média', category: 'Pizzas médias', slices: 6, priceFactor: 0.8 },
	{ name: 'Broto', category: 'Pizzas broto', slices: 4, priceFactor: 0.55 },
]

const SAVORY_FLAVORS: PizzaFlavor[] = [
	{
		name: 'Margherita',
		description: 'Molho de tomate, muçarela, tomate fresco, manjericão e azeite.',
		largePriceCents: 5490,
		tags: ['Vegetariana', 'Mais pedida'],
	},
	{
		name: 'Calabresa',
		description: 'Molho de tomate, calabresa fatiada, cebola roxa e azeitonas pretas.',
		largePriceCents: 5290,
		tags: ['Mais pedida'],
	},
	{
		name: 'Quatro queijos',
		description: 'Muçarela, provolone, parmesão e gorgonzola, finalizada com orégano.',
		largePriceCents: 6290,
		tags: ['Vegetariana'],
	},
	{
		name: 'Frango com catupiry',
		description: 'Frango desfiado temperado, catupiry original e milho.',
		largePriceCents: 5890,
		tags: ['Mais pedida'],
	},
	{
		name: 'Portuguesa',
		description: 'Presunto, ovos, cebola, ervilha, palmito, muçarela e azeitonas.',
		largePriceCents: 5990,
	},
	{
		name: 'Pepperoni',
		description: 'Muçarela coberta de pepperoni levemente apimentado.',
		largePriceCents: 6490,
		tags: ['Apimentada'],
	},
	{
		name: 'Diavola',
		description: 'Linguiça calabresa artesanal, pimenta calabresa, cebola e muçarela.',
		largePriceCents: 6190,
		tags: ['Apimentada'],
	},
	{
		name: 'Vegetariana',
		description: 'Abobrinha, berinjela, pimentão, cebola, tomate e muçarela de búfala.',
		largePriceCents: 5990,
		tags: ['Vegetariana'],
	},
	{
		name: 'Atum',
		description: 'Atum sólido, cebola, muçarela e azeitonas verdes.',
		largePriceCents: 5790,
	},
	{
		name: 'Lombo canadense',
		description: 'Lombo defumado, catupiry e cebola caramelizada.',
		largePriceCents: 6390,
	},
]

const SWEET_FLAVORS: PizzaFlavor[] = [
	{
		name: 'Chocolate com morango',
		description: 'Chocolate ao leite derretido com morangos frescos.',
		largePriceCents: 5690,
		tags: ['Vegetariana'],
	},
	{
		name: 'Romeu e Julieta',
		description: 'Goiabada cremosa com muçarela.',
		largePriceCents: 4990,
		tags: ['Vegetariana'],
	},
	{
		name: 'Banana com canela',
		description: 'Banana, açúcar, canela e leite condensado.',
		largePriceCents: 4790,
		tags: ['Vegetariana'],
	},
	{
		name: 'Prestígio',
		description: 'Chocolate ao leite com coco ralado.',
		largePriceCents: 5490,
		tags: ['Vegetariana'],
	},
]

/** Arredonda para terminar em 90 centavos, como nos cardápios de verdade. */
const roundPrice = (cents: number): number => {
	return Math.max(90, Math.round(cents / 100) * 100 - 10)
}

const buildPizzas = (flavors: PizzaFlavor[], sizes: PizzaSize[], sweet: boolean): SeedProduct[] => {
	return flavors.flatMap((flavor) =>
		sizes.map((size) => ({
			name: `Pizza ${flavor.name} ${size.name.toLowerCase()}`,
			description: `${flavor.description} ${size.slices} fatias.`,
			priceCents: roundPrice(flavor.largePriceCents * size.priceFactor),
			categories: [sweet ? 'Pizzas doces' : size.category],
			tags: flavor.tags,
		})),
	)
}

type Drink = {
	flavor: string
	tags?: string[]
}

const SODAS: Drink[] = [
	{ flavor: 'Coca-Cola' },
	{ flavor: 'Coca-Cola sem açúcar', tags: ['Zero açúcar'] },
	{ flavor: 'Guaraná Antarctica' },
	{ flavor: 'Guaraná Antarctica zero', tags: ['Zero açúcar'] },
	{ flavor: 'Fanta laranja' },
	{ flavor: 'Fanta uva' },
	{ flavor: 'Sprite' },
	{ flavor: 'Schweppes citrus' },
	{ flavor: 'Soda limonada' },
]

const buildSodas = (): SeedProduct[] => {
	const cans = SODAS.map((soda) => ({
		name: `${soda.flavor} lata 350 ml`,
		description: 'Lata gelada.',
		priceCents: 690,
		categories: ['Refrigerantes em lata'],
		tags: soda.tags,
	}))
	const bottles = SODAS.slice(0, 7).map((soda) => ({
		name: `${soda.flavor} 2 litros`,
		description: 'Garrafa PET de 2 litros, gelada.',
		priceCents: 1490,
		categories: ['Refrigerantes 2 litros'],
		tags: soda.tags,
	}))
	const smallBottles = SODAS.slice(0, 4).map((soda) => ({
		name: `${soda.flavor} 600 ml`,
		description: 'Garrafa PET de 600 ml.',
		priceCents: 890,
		categories: ['Refrigerantes 600 ml'],
		tags: soda.tags,
	}))

	return [...cans, ...smallBottles, ...bottles]
}

const OTHER_DRINKS: SeedProduct[] = [
	{
		name: 'Água mineral sem gás 500 ml',
		description: 'Garrafa de 500 ml.',
		priceCents: 450,
		categories: ['Outras bebidas'],
	},
	{
		name: 'Água mineral com gás 500 ml',
		description: 'Garrafa de 500 ml.',
		priceCents: 490,
		categories: ['Outras bebidas'],
	},
	{
		name: 'Suco de laranja 500 ml',
		description: 'Laranja espremida na hora, sem açúcar.',
		priceCents: 1190,
		categories: ['Outras bebidas'],
		tags: ['Zero açúcar'],
	},
	{
		name: 'Suco de uva integral 1 litro',
		description: 'Suco integral, garrafa de vidro.',
		priceCents: 1890,
		categories: ['Outras bebidas'],
	},
	{
		name: 'Chá gelado de pêssego 450 ml',
		description: 'Garrafa de 450 ml.',
		priceCents: 790,
		categories: ['Outras bebidas'],
	},
]

const DESSERTS: SeedProduct[] = [
	{
		name: 'Petit gâteau com sorvete',
		description: 'Bolinho de chocolate com recheio cremoso e uma bola de sorvete de creme.',
		priceCents: 2490,
		categories: ['Sobremesas'],
		tags: ['Mais pedida'],
	},
	{
		name: 'Pudim de leite',
		description: 'Fatia generosa com calda de caramelo.',
		priceCents: 1290,
		categories: ['Sobremesas'],
	},
	{
		name: 'Brownie com nozes',
		description: 'Brownie úmido de chocolate meio amargo com nozes.',
		priceCents: 1390,
		categories: ['Sobremesas'],
	},
	{
		name: 'Tiramisù',
		description: 'Camadas de biscoito com café, creme de mascarpone e cacau.',
		priceCents: 1890,
		categories: ['Sobremesas'],
	},
	{
		name: 'Sorvete de pistache 500 ml',
		description: 'Pote para levar.',
		priceCents: 3290,
		categories: ['Sobremesas'],
	},
	{
		name: 'Cannoli siciliano',
		description: 'Dois cannoli recheados com ricota doce e gotas de chocolate.',
		priceCents: 1590,
		categories: ['Sobremesas'],
		inactive: true,
	},
]

const COMBOS: SeedProduct[] = [
	{
		name: 'Combo casal',
		description: 'Uma pizza grande salgada (exceto pepperoni e lombo) e um refrigerante de 2 litros.',
		priceCents: 6490,
		categories: ['Combos'],
		tags: ['Mais pedida'],
	},
	{
		name: 'Combo família',
		description: 'Duas pizzas grandes salgadas, uma broto doce e dois refrigerantes de 2 litros.',
		priceCents: 14990,
		categories: ['Combos'],
	},
	{
		name: 'Combo individual',
		description: 'Uma pizza broto salgada e um refrigerante em lata.',
		priceCents: 3590,
		categories: ['Combos'],
	},
	{
		name: 'Combo doce',
		description: 'Uma pizza média doce e dois sorvetes de casquinha.',
		priceCents: 5290,
		categories: ['Combos'],
	},
	{
		name: 'Combo galera',
		description: 'Três pizzas grandes salgadas, três refrigerantes de 2 litros e um petit gâteau.',
		priceCents: 21990,
		categories: ['Combos'],
	},
]

const products: SeedProduct[] = [
	...COMBOS,
	...buildPizzas(SAVORY_FLAVORS, PIZZA_SIZES, false),
	...buildPizzas(SWEET_FLAVORS, PIZZA_SIZES.slice(1), true),
	...buildSodas(),
	...OTHER_DRINKS,
	...DESSERTS,
]

const evening = [{ start: '18:00', end: '23:30' }]
// sexta e sábado viram a madrugada: o intervalo termina no dia seguinte
const lateEvening = [{ start: '18:00', end: '00:30' }]

export const PIZZARIA: SeedStore = {
	email: 'system.near+rendinha1@gmail.com',
	name: 'Pizzaria Forno de Pedra',
	phone: '11900000001',
	address: {
		postalCode: '05422001',
		street: 'Rua dos Pinheiros',
		number: '870',
		complement: 'Loja 2',
		district: 'Pinheiros',
		city: 'São Paulo',
		state: 'SP',
	},
	latitude: -23.5636,
	longitude: -46.6822,
	menuPageTitle: 'Pizzaria Forno de Pedra',
	menuPageDescription:
		'Pizzas de massa fina assadas no forno a lenha, em três tamanhos. Entregamos em Pinheiros e arredores.',
	openingSchedule: {
		0: evening,
		1: [],
		2: evening,
		3: evening,
		4: evening,
		5: lateEvening,
		6: lateEvening,
	},
	dineInEnabled: true,
	pickupEnabled: true,
	deliveryEnabled: true,
	deliveryBaseFeeCents: 500,
	deliveryPerKmCents: 150,
	deliveryMaxDistanceKm: 8,
	categories: [
		'Combos',
		'Pizzas grandes',
		'Pizzas médias',
		'Pizzas broto',
		'Pizzas doces',
		'Refrigerantes em lata',
		'Refrigerantes 600 ml',
		'Refrigerantes 2 litros',
		'Outras bebidas',
		'Sobremesas',
	],
	tags: ['Mais pedida', 'Vegetariana', 'Apimentada', 'Zero açúcar'],
	products,
	menus: [
		{
			name: 'Cardápio completo',
			description: 'Tudo o que a pizzaria faz, todos os dias.',
			active: true,
		},
		{
			name: 'Só pizzas grandes e bebidas',
			description: 'Para dias de movimento: menos opções, saída mais rápida.',
			active: false,
			productNames: products
				.filter((product) =>
					product.categories.some((category) =>
						['Pizzas grandes', 'Refrigerantes 2 litros', 'Refrigerantes em lata'].includes(category),
					),
				)
				.map((product) => product.name),
		},
	],
}

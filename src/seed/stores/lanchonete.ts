import type { SeedProduct, SeedStore } from '../types.js'

const BURGERS: SeedProduct[] = [
	{
		name: 'X-Burger',
		description: 'Pão de brioche, hambúrguer de 150 g, queijo prato e maionese da casa.',
		priceCents: 2290,
		categories: ['Hambúrgueres'],
	},
	{
		name: 'X-Salada',
		description: 'Hambúrguer de 150 g, queijo prato, alface, tomate, cebola roxa e maionese da casa.',
		priceCents: 2490,
		categories: ['Hambúrgueres'],
		tags: ['Mais pedido'],
	},
	{
		name: 'X-Bacon',
		description: 'Hambúrguer de 150 g, queijo cheddar, bacon crocante e molho barbecue.',
		priceCents: 2790,
		categories: ['Hambúrgueres'],
		tags: ['Mais pedido'],
	},
	{
		name: 'X-Egg',
		description: 'Hambúrguer de 150 g, queijo prato, ovo, alface e tomate.',
		priceCents: 2590,
		categories: ['Hambúrgueres'],
	},
	{
		name: 'X-Tudo',
		description:
			'Dois hambúrgueres de 150 g, queijo prato, bacon, ovo, presunto, calabresa, alface, tomate, milho e batata palha.',
		priceCents: 3690,
		categories: ['Hambúrgueres'],
		tags: ['Mais pedido'],
	},
	{
		name: 'Smash duplo',
		description: 'Dois smash de 90 g, cheddar derretido, cebola na chapa e picles.',
		priceCents: 2990,
		categories: ['Hambúrgueres'],
	},
	{
		name: 'Burger picante',
		description: 'Hambúrguer de 150 g, pepper jack, jalapeño, cebola crispy e maionese de chipotle.',
		priceCents: 3090,
		categories: ['Hambúrgueres'],
		tags: ['Apimentado'],
	},
	{
		name: 'Burger de grão-de-bico',
		description: 'Hambúrguer de grão-de-bico, queijo, rúcula, tomate e maionese verde.',
		priceCents: 2690,
		categories: ['Hambúrgueres'],
		tags: ['Vegetariano'],
	},
]

const HOT_DOGS: SeedProduct[] = [
	{
		name: 'Cachorro-quente simples',
		description: 'Pão, uma salsicha, molho de tomate, milho, ervilha e batata palha.',
		priceCents: 1290,
		categories: ['Cachorros-quentes'],
	},
	{
		name: 'Cachorro-quente duplo',
		description: 'Duas salsichas, purê de batata, vinagrete, milho, ervilha e batata palha.',
		priceCents: 1690,
		categories: ['Cachorros-quentes'],
		tags: ['Mais pedido'],
	},
	{
		name: 'Cachorro-quente prensado',
		description: 'Prensado na chapa com duas salsichas, catupiry, cheddar e bacon.',
		priceCents: 1990,
		categories: ['Cachorros-quentes'],
	},
	{
		name: 'Cachorro-quente de linguiça',
		description: 'Linguiça toscana grelhada, vinagrete e maionese de alho.',
		priceCents: 1890,
		categories: ['Cachorros-quentes'],
	},
]

const SNACKS: SeedProduct[] = [
	{
		name: 'Coxinha de frango',
		description: 'Massa de batata recheada com frango desfiado. Unidade.',
		priceCents: 790,
		categories: ['Salgados'],
		tags: ['Mais pedido'],
	},
	{
		name: 'Coxinha de frango com catupiry',
		description: 'Frango desfiado com catupiry. Unidade.',
		priceCents: 890,
		categories: ['Salgados'],
	},
	{
		name: 'Coxinha de costela',
		description: 'Costela desfiada com cebola caramelizada. Unidade.',
		priceCents: 990,
		categories: ['Salgados'],
	},
	{
		name: 'Risole de presunto e queijo',
		description: 'Risole empanado e frito na hora. Unidade.',
		priceCents: 750,
		categories: ['Salgados'],
	},
	{
		name: 'Risole de carne',
		description: 'Carne moída temperada. Unidade.',
		priceCents: 750,
		categories: ['Salgados'],
	},
	{
		name: 'Risole de palmito',
		description: 'Palmito com molho branco. Unidade.',
		priceCents: 790,
		categories: ['Salgados'],
		tags: ['Vegetariano'],
	},
	{
		name: 'Kibe',
		description: 'Kibe frito recheado com coalhada. Unidade.',
		priceCents: 790,
		categories: ['Salgados'],
	},
	{
		name: 'Porção de mini coxinhas',
		description: 'Doze mini coxinhas de frango com molho de pimenta à parte.',
		priceCents: 2990,
		categories: ['Salgados', 'Porções'],
	},
	{
		name: 'Batata frita',
		description: 'Porção de 400 g com sal e alecrim.',
		priceCents: 2290,
		categories: ['Porções'],
		tags: ['Vegetariano'],
	},
	{
		name: 'Batata com cheddar e bacon',
		description: 'Porção de 400 g coberta com cheddar cremoso e bacon.',
		priceCents: 2990,
		categories: ['Porções'],
	},
]

const PASTRIES: SeedProduct[] = [
	{
		name: 'Pastel de carne',
		description: 'Carne moída temperada com azeitona. Pastel grande.',
		priceCents: 1190,
		categories: ['Pastéis'],
		tags: ['Mais pedido'],
	},
	{
		name: 'Pastel de queijo',
		description: 'Muçarela derretida.',
		priceCents: 1090,
		categories: ['Pastéis'],
		tags: ['Vegetariano'],
	},
	{
		name: 'Pastel de pizza',
		description: 'Muçarela, presunto, tomate e orégano.',
		priceCents: 1190,
		categories: ['Pastéis'],
	},
	{
		name: 'Pastel de frango com catupiry',
		description: 'Frango desfiado com catupiry.',
		priceCents: 1290,
		categories: ['Pastéis'],
	},
	{
		name: 'Pastel de palmito',
		description: 'Palmito com molho branco.',
		priceCents: 1290,
		categories: ['Pastéis'],
		tags: ['Vegetariano'],
	},
	{
		name: 'Pastel de calabresa',
		description: 'Calabresa com cebola e muçarela.',
		priceCents: 1190,
		categories: ['Pastéis'],
		tags: ['Apimentado'],
	},
	{
		name: 'Pastel de banana com canela',
		description: 'Banana, açúcar e canela.',
		priceCents: 1090,
		categories: ['Pastéis', 'Sobremesas'],
		tags: ['Vegetariano'],
	},
]

type Soda = {
	flavor: string
	tags?: string[]
}

const SODAS: Soda[] = [
	{ flavor: 'Coca-Cola' },
	{ flavor: 'Coca-Cola sem açúcar', tags: ['Zero açúcar'] },
	{ flavor: 'Guaraná Antarctica' },
	{ flavor: 'Fanta laranja' },
	{ flavor: 'Fanta uva' },
	{ flavor: 'Sprite' },
	{ flavor: 'Pepsi' },
	{ flavor: 'Tubaína' },
]

const DRINKS: SeedProduct[] = [
	...SODAS.map((soda) => ({
		name: `${soda.flavor} lata 350 ml`,
		description: 'Lata gelada.',
		priceCents: 650,
		categories: ['Refrigerantes'],
		tags: soda.tags,
	})),
	...SODAS.slice(0, 5).map((soda) => ({
		name: `${soda.flavor} 600 ml`,
		description: 'Garrafa PET de 600 ml.',
		priceCents: 850,
		categories: ['Refrigerantes'],
		tags: soda.tags,
	})),
	...SODAS.slice(0, 3).map((soda) => ({
		name: `${soda.flavor} 2 litros`,
		description: 'Garrafa PET de 2 litros.',
		priceCents: 1390,
		categories: ['Refrigerantes'],
		tags: soda.tags,
	})),
	{
		name: 'Suco natural de laranja 400 ml',
		description: 'Espremido na hora.',
		priceCents: 990,
		categories: ['Sucos e outras bebidas'],
	},
	{
		name: 'Suco de maracujá 400 ml',
		description: 'Feito com a fruta.',
		priceCents: 990,
		categories: ['Sucos e outras bebidas'],
	},
	{
		name: 'Caldo de cana 500 ml',
		description: 'Com limão.',
		priceCents: 890,
		categories: ['Sucos e outras bebidas'],
		tags: ['Mais pedido'],
	},
	{
		name: 'Água mineral 500 ml',
		description: 'Sem gás.',
		priceCents: 400,
		categories: ['Sucos e outras bebidas'],
	},
]

const DESSERTS: SeedProduct[] = [
	{
		name: 'Milk-shake de chocolate 400 ml',
		description: 'Sorvete de creme batido com calda de chocolate.',
		priceCents: 1890,
		categories: ['Sobremesas'],
		tags: ['Mais pedido'],
	},
	{
		name: 'Milk-shake de morango 400 ml',
		description: 'Sorvete de creme batido com morango.',
		priceCents: 1890,
		categories: ['Sobremesas'],
	},
	{
		name: 'Churros de doce de leite',
		description: 'Três mini churros com doce de leite e açúcar com canela.',
		priceCents: 1290,
		categories: ['Sobremesas'],
	},
	{
		name: 'Brigadeiro de colher',
		description: 'Pote de 150 g.',
		priceCents: 990,
		categories: ['Sobremesas'],
	},
	{
		name: 'Bolo de cenoura com chocolate',
		description: 'Fatia com cobertura de chocolate.',
		priceCents: 890,
		categories: ['Sobremesas'],
	},
	{
		name: 'Sundae de caramelo',
		description: 'Sorvete de creme com calda de caramelo e amendoim.',
		priceCents: 1190,
		categories: ['Sobremesas'],
		inactive: true,
	},
]

const products: SeedProduct[] = [...BURGERS, ...HOT_DOGS, ...SNACKS, ...PASTRIES, ...DRINKS, ...DESSERTS]

const allDay = [{ start: '10:00', end: '22:00' }]

export const LANCHONETE: SeedStore = {
	email: 'system.near+rendinha2@gmail.com',
	name: 'Lanchonete Esquina do Sabor',
	phone: '11900000002',
	address: {
		postalCode: '02011100',
		street: 'Rua Voluntários da Pátria',
		number: '1200',
		complement: '',
		district: 'Santana',
		city: 'São Paulo',
		state: 'SP',
	},
	latitude: -23.5065,
	longitude: -46.625,
	menuPageTitle: 'Lanchonete Esquina do Sabor',
	menuPageDescription:
		'Lanches na chapa, salgados fritos na hora, pastéis e milk-shakes. Peça para buscar ou receba em casa.',
	openingSchedule: {
		0: [{ start: '16:00', end: '22:00' }],
		1: allDay,
		2: allDay,
		3: allDay,
		4: allDay,
		5: [{ start: '10:00', end: '23:30' }],
		6: [{ start: '10:00', end: '23:30' }],
	},
	dineInEnabled: true,
	pickupEnabled: true,
	deliveryEnabled: true,
	deliveryBaseFeeCents: 400,
	deliveryPerKmCents: 120,
	deliveryMaxDistanceKm: 6,
	categories: [
		'Hambúrgueres',
		'Cachorros-quentes',
		'Salgados',
		'Pastéis',
		'Porções',
		'Refrigerantes',
		'Sucos e outras bebidas',
		'Sobremesas',
	],
	tags: ['Mais pedido', 'Vegetariano', 'Apimentado', 'Zero açúcar'],
	products,
	menus: [
		{
			name: 'Cardápio completo',
			description: 'Tudo o que a lanchonete serve.',
			active: true,
		},
		{
			name: 'Café da tarde',
			description: 'Salgados, pastéis, sucos e doces.',
			active: false,
			productNames: [...SNACKS, ...PASTRIES, ...DESSERTS]
				.filter((product) => !product.categories.includes('Porções'))
				.map((product) => product.name),
		},
	],
}

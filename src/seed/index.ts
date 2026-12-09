import { randomBytes, randomUUID } from 'node:crypto'
import { stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { Store } from '../domain/store/store.domain.js'
import { createEmptySchedule } from '../domain/schedule/schedule.domain.js'
import { env } from '../env.js'
import { PrismaClient, type Prisma } from '../generated/prisma/client.js'
import { SnAuthSeedClient } from './sn-auth.js'
import { LANCHONETE } from './stores/lanchonete.js'
import { PIZZARIA } from './stores/pizzaria.js'
import type { SeedStore, SeedStoreData } from './types.js'

const STORES: SeedStore[] = [PIZZARIA, LANCHONETE]

/** Tempo da transação de uma loja: são algumas centenas de linhas. */
const TRANSACTION_TIMEOUT_MS = 60_000

/** Endereço e horários vão para colunas JSON. */
const toJson = (value: unknown): Prisma.InputJsonValue => {
	return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue
}

/** Nome repetido quebraria o vínculo por nome (categorias, tags, cardápios): melhor parar antes. */
const validateStore = (store: SeedStore): void => {
	const productNames = store.products.map((product) => product.name)
	const duplicated = productNames.find((name, index) => productNames.indexOf(name) !== index)
	if (duplicated) throw new Error(`${store.name}: produto repetido "${duplicated}"`)

	for (const product of store.products) {
		const category = product.categories.find((name) => !store.categories.includes(name))
		if (category) throw new Error(`${store.name}: categoria "${category}" não cadastrada (${product.name})`)

		const tag = (product.tags ?? []).find((name) => !store.tags.includes(name))
		if (tag) throw new Error(`${store.name}: tag "${tag}" não cadastrada (${product.name})`)
	}

	for (const menu of store.menus) {
		const missing = (menu.productNames ?? []).find((name) => !productNames.includes(name))
		if (missing) throw new Error(`${store.name}: cardápio "${menu.name}" cita "${missing}", que não existe`)
	}
}

const buildStoreData = (store: SeedStore): SeedStoreData => {
	return {
		slug: Store.slugify(store.name).slice(0, Store.SLUG_MAX_LENGTH),
		name: store.name,
		phone: store.phone,
		address: toJson(store.address),
		timezone: Store.DEFAULT_TIMEZONE,
		latitude: store.latitude,
		longitude: store.longitude,
		menuPageTitle: store.menuPageTitle,
		menuPageDescription: store.menuPageDescription,
		openingMode: 'SCHEDULE' as const,
		openingSchedule: toJson(store.openingSchedule),
		dineInEnabled: store.dineInEnabled,
		pickupEnabled: store.pickupEnabled,
		deliveryEnabled: store.deliveryEnabled,
		deliveryBaseFeeCents: store.deliveryBaseFeeCents,
		deliveryPerKmCents: store.deliveryPerKmCents,
		deliveryMaxDistanceKm: store.deliveryMaxDistanceKm,
	}
}

/**
 * Grava a loja da conta e troca o catálogo inteiro pelo do seed.
 * Pedidos e agendamentos ficam: guardam cópia dos produtos, não dependem deles.
 */
const writeStore = async (prisma: PrismaClient, authUserID: string, store: SeedStore): Promise<string> => {
	return prisma.$transaction(
		async (tx) => {
			const data = buildStoreData(store)
			const existing = await tx.store.findUnique({ where: { authUserID } })
			const saved = existing
				? await tx.store.update({ where: { id: existing.id }, data: { ...data, updatedAt: new Date() } })
				: await tx.store.create({
						data: {
							...data,
							authUserID,
							code: randomBytes(Store.CODE_LENGTH / 2).toString('hex'),
							servicesPageTitle: 'Serviços',
							servicesPageDescription: '',
							serviceSchedule: toJson(createEmptySchedule()),
						},
					})
			const storeID = saved.id

			await tx.menu.deleteMany({ where: { storeID } })
			await tx.product.deleteMany({ where: { storeID } })
			await tx.category.deleteMany({ where: { storeID } })
			await tx.tag.deleteMany({ where: { storeID } })

			const categoryIds = new Map(store.categories.map((name) => [name, randomUUID()]))
			const tagIds = new Map(store.tags.map((name) => [name, randomUUID()]))
			const productIds = new Map(store.products.map((product) => [product.name, randomUUID()]))
			const getId = (ids: Map<string, string>, name: string): string => {
				const id = ids.get(name)
				if (!id) throw new Error(`${store.name}: "${name}" sem id`)
				return id
			}

			await tx.category.createMany({
				data: store.categories.map((name) => ({ id: getId(categoryIds, name), name, storeID })),
			})
			await tx.tag.createMany({
				data: store.tags.map((name) => ({ id: getId(tagIds, name), name, storeID })),
			})
			await tx.product.createMany({
				data: store.products.map((product) => ({
					id: getId(productIds, product.name),
					name: product.name,
					description: product.description,
					priceCents: product.priceCents,
					active: !product.inactive,
					storeID,
				})),
			})
			await tx.productCategory.createMany({
				data: store.products.flatMap((product) =>
					product.categories.map((category) => ({
						productID: getId(productIds, product.name),
						categoryID: getId(categoryIds, category),
					})),
				),
			})
			await tx.productTag.createMany({
				data: store.products.flatMap((product) =>
					(product.tags ?? []).map((tag) => ({
						productID: getId(productIds, product.name),
						tagID: getId(tagIds, tag),
					})),
				),
			})

			for (const menu of store.menus) {
				const menuID = randomUUID()
				const names = menu.productNames ?? store.products.map((product) => product.name)
				await tx.menu.create({
					data: { id: menuID, name: menu.name, description: menu.description, active: menu.active, storeID },
				})
				await tx.menuProduct.createMany({
					data: names.map((name) => ({ menuID, productID: getId(productIds, name) })),
				})
			}

			return `${saved.slug}-${saved.code}`
		},
		{ timeout: TRANSACTION_TIMEOUT_MS },
	)
}

const main = async (): Promise<void> => {
	const password = process.env.SEED_STORE_PASSWORD
	if (!password) throw new Error('Defina SEED_STORE_PASSWORD com a senha das contas das lojas.')

	STORES.forEach(validateStore)

	const terminal = createInterface({ input: stdin, output: stdout })
	const prisma = new PrismaClient({ adapter: new PrismaMariaDb(env.DATABASE_URL) })
	const auth = new SnAuthSeedClient(
		{
			baseUrl: env.SN_AUTH_URL,
			apiKey: env.SN_AUTH_STORE_API_KEY,
			twoFactor: process.env.SEED_TWO_FACTOR !== 'false',
		},
		terminal,
	)

	try {
		for (const store of STORES) {
			console.log(`\n${store.name} (${store.email})`)
			const authUserID = await auth.findOrCreateAccount({ email: store.email, name: store.name, password })
			const publicSlug = await writeStore(prisma, authUserID, store)
			console.log(`  ${store.products.length} produtos gravados. Cardápio: /loja/cardapio/${publicSlug}`)
		}
	} finally {
		terminal.close()
		await prisma.$disconnect()
	}
}

await main()

import type { Prisma } from '../generated/prisma/client.js'
import type { DeliveryAddress } from '../domain/delivery-address/delivery-address.domain.js'
import type { WeeklySchedule } from '../domain/schedule/schedule.domain.js'

export type SeedProduct = {
	name: string
	description: string
	priceCents: number
	/** Nomes das categorias da loja onde o produto aparece. */
	categories: string[]
	/** Nomes das tags da loja. */
	tags?: string[]
	/** Produto desativado: fica no cadastro, mas some do cardápio. */
	inactive?: boolean
}

export type SeedMenu = {
	name: string
	description: string
	active: boolean
	/** Sem lista: o cardápio leva todos os produtos da loja. */
	productNames?: string[]
}

export type SeedStore = {
	/** Conta de loja na SN Auth. */
	email: string
	name: string
	/** WhatsApp, só dígitos com DDD. */
	phone: string
	address: DeliveryAddress
	latitude: number
	longitude: number
	menuPageTitle: string
	menuPageDescription: string
	openingSchedule: WeeklySchedule
	dineInEnabled: boolean
	pickupEnabled: boolean
	deliveryEnabled: boolean
	deliveryBaseFeeCents: number
	deliveryPerKmCents: number
	deliveryMaxDistanceKm: number
	categories: string[]
	tags: string[]
	products: SeedProduct[]
	menus: SeedMenu[]
}

export type SnAuthConfig = {
	baseUrl: string
	apiKey: string
	/** Projeto com código por e-mail no cadastro e no login. */
	twoFactor: boolean
}

export type SnAuthCredentials = {
	email: string
	name: string
	password: string
}

export type SnAuthTokenPair = {
	accessToken: string
	refreshToken: string
	expiresIn: number
}

export type SnAuthAccount = {
	id: string
	name: string
	email: string
}

/** Colunas da loja que o seed preenche; código, conta e serviços ficam de fora. */
export type SeedStoreData = Omit<
	Prisma.StoreUncheckedCreateInput,
	'authUserID' | 'code' | 'servicesPageTitle' | 'servicesPageDescription' | 'serviceSchedule'
>

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { buildApp } from './app.js'
import { CustomerProfile } from './domain/customer-profile/customer-profile.domain.js'
import { Fulfillment } from './domain/order/order.domain.js'
import {
	addDays,
	getZonedMoment,
	OpeningMode,
	WEEKDAYS,
	type WeeklySchedule,
} from './domain/schedule/schedule.domain.js'
import { Store } from './domain/store/store.domain.js'
import { FakeAuth, FakeDatabase, FakeGeocoding } from './test/fakes.js'

const STORE_SLUG = 'doceria-da-ana'
const PRODUCT_ID = '11111111-1111-4111-8111-111111111111'
const SERVICE_ID = '22222222-2222-4222-8222-222222222222'
const CUSTOMER_TOKEN = 'token-bia'

/** Amanhã no fuso da loja: sempre dentro da janela de agendamento. */
const tomorrow = (): string => addDays(getZonedMoment('America/Sao_Paulo').date, 1)

/** Todos os dias das 09:00 às 11:00. */
const morningSchedule = (): WeeklySchedule => {
	const schedule = {} as WeeklySchedule
	for (const weekday of WEEKDAYS) schedule[weekday] = [{ start: '09:00', end: '11:00' }]
	return schedule
}

/** Loja aberta, com entrega e hora marcada ligadas, e 3 pedidos já feitos. */
const createStore = (): Store => {
	const store = Store.createDefault('auth-store', 'Doceria da Ana')
	store.updateProfile({
		slug: STORE_SLUG,
		name: 'Doceria da Ana',
		phone: '11999998888',
		address: {
			postalCode: '01001000',
			street: 'Praça da Sé',
			number: '1',
			complement: '',
			district: 'Sé',
			city: 'São Paulo',
			state: 'SP',
		},
		timezone: 'America/Sao_Paulo',
		location: { latitude: -23.5503, longitude: -46.6339 },
	})
	store.updateOpeningHours(OpeningMode.OPEN, morningSchedule())
	store.updateFulfillmentSettings({
		dineIn: false,
		pickup: true,
		delivery: true,
		deliveryPricing: { baseFeeCents: 500, perKmCents: 200, maxDistanceKm: 5 },
	})
	store.updateServiceSettings({ enabled: true, schedule: morningSchedule(), capacity: 1, slotMinutes: 30 })
	return Store.restore({ ...store.toJSON(), orderSequence: 3 })
}

const productRow = {
	id: PRODUCT_ID,
	name: 'Brigadeiro',
	description: 'Tradicional',
	priceCents: 350,
	active: 1,
	createdAt: new Date(),
	updatedAt: null,
	storeID: '',
}

const serviceRow = {
	id: SERVICE_ID,
	name: 'Aula de confeitaria',
	description: '',
	priceCents: 9000,
	durationMinutes: 60,
	active: 1,
	storeID: '',
}

const address = {
	postalCode: '01001000',
	street: 'Praça da Sé',
	number: '100',
	complement: '',
	district: 'Sé',
	city: 'São Paulo',
	state: 'SP',
}

describe('app', () => {
	let database: FakeDatabase
	let geocoding: FakeGeocoding
	let store: Store
	let app: ReturnType<typeof buildApp>

	beforeEach(() => {
		store = createStore()
		database = new FakeDatabase()
			.answer('FROM `Store` WHERE code', [store.toJSON()])
			.answer('FROM `CustomerProfile`', [CustomerProfile.create('auth-bia', 'Bia').toJSON()])
			.answer('JOIN `MenuProduct`', [{ ...productRow, storeID: store.id }])
			.answer('FROM `Service` WHERE id', [{ ...serviceRow, storeID: store.id }])

		const auth = new FakeAuth()
		auth.accounts.set(CUSTOMER_TOKEN, { id: 'auth-bia', name: 'Bia', email: 'bia@exemplo.com' })
		geocoding = new FakeGeocoding({ latitude: -23.5614, longitude: -46.6559 })
		app = buildApp({ database, storeAuth: auth, customerAuth: auth, geocoding })
	})

	afterEach(() => app.close())

	const asCustomer = { authorization: `Bearer ${CUSTOMER_TOKEN}` }
	const checkout = (payload: object) =>
		app.inject({ method: 'POST', url: '/me/orders', headers: asCustomer, payload })

	const book = (startTime: string) =>
		app.inject({
			method: 'POST',
			url: '/me/appointments',
			headers: asCustomer,
			payload: {
				storeSlug: STORE_SLUG,
				serviceId: SERVICE_ID,
				date: tomorrow(),
				startTime,
				customerPhone: '11988887777',
			},
		})

	it('GET /health', async () => {
		const response = await app.inject({ method: 'GET', url: '/health' })

		expect(response.statusCode).toBe(200)
		expect(response.json()).toEqual({ status: 'ok' })
	})

	it('área do cliente sem token responde 401 com mensagem para o usuário', async () => {
		const response = await app.inject({ method: 'GET', url: '/me/orders' })

		expect(response.statusCode).toBe(401)
		expect(response.json()).toEqual({ error: 'Sua sessão expirou. Entre novamente.' })
	})

	it('loja inexistente responde 404', async () => {
		database.answers.length = 0
		const response = await app.inject({ method: 'GET', url: '/stores/nao-existe' })

		expect(response.statusCode).toBe(404)
	})

	it('GET /stores/:slug monta a página pública com os produtos à venda', async () => {
		const response = await app.inject({ method: 'GET', url: `/stores/${STORE_SLUG}` })

		expect(response.statusCode).toBe(200)
		expect(response.json()).toMatchObject({
			isOpen: true,
			fulfillments: [Fulfillment.PICKUP, Fulfillment.DELIVERY],
			uncategorized: [{ id: PRODUCT_ID, priceCents: 350, categoryIds: [] }],
			servicesEnabled: true,
		})
	})

	it('checkout com carrinho vazio responde 400', async () => {
		const response = await checkout({
			storeSlug: STORE_SLUG,
			fulfillment: Fulfillment.PICKUP,
			items: [],
			customerPhone: '11988887777',
		})

		expect(response.statusCode).toBe(400)
		expect(response.json()).toEqual({ error: 'Seu carrinho está vazio.' })
	})

	it('checkout usa o preço do cadastro, numera pela sequência da loja e grava numa transação', async () => {
		const response = await checkout({
			storeSlug: STORE_SLUG,
			fulfillment: Fulfillment.PICKUP,
			items: [
				{ productId: PRODUCT_ID, quantity: 2, priceCents: 1 },
				{ productId: PRODUCT_ID, quantity: 1 },
			],
			customerPhone: '(11) 98888-7777',
		})

		expect(response.statusCode).toBe(201)
		expect(response.json()).toMatchObject({
			number: 4,
			storeSlug: expect.stringMatching(/^doceria-da-ana-[0-9a-f]{8}$/),
			customer: { id: 'auth-bia', name: 'Bia', phone: '11988887777' },
			items: [{ productId: PRODUCT_ID, unitPriceCents: 350, quantity: 3, subtotalCents: 1050 }],
			totalCents: 1050,
			status: 'AWAITING_APPROVAL',
		})
		expect(database.transactions).toBe(1)
		expect(database.queried.some((sql) => sql.includes('FOR UPDATE'))).toBe(true)
		expect(database.commands('UPDATE `Store` SET orderSequence')[0]!.params).toMatchObject({ orderSequence: 4 })
		expect(database.commands('INSERT INTO `Order`')).toHaveLength(1)
		expect(database.commands('INSERT INTO `OrderItem`')).toHaveLength(1)
	})

	it('checkout com entrega recalcula a taxa no servidor', async () => {
		const response = await checkout({
			storeSlug: STORE_SLUG,
			fulfillment: Fulfillment.DELIVERY,
			items: [{ productId: PRODUCT_ID, quantity: 1 }],
			customerPhone: '11988887777',
			deliveryAddress: address,
		})

		expect(response.statusCode).toBe(201)
		const order = response.json()
		expect(order.deliveryFeeCents).toBeGreaterThan(500)
		expect(order.totalCents).toBe(350 + order.deliveryFeeCents)
		expect(geocoding.located).toEqual([address])
	})

	it('checkout com endereço que o mapa não acha responde 422', async () => {
		geocoding.point = null
		const response = await checkout({
			storeSlug: STORE_SLUG,
			fulfillment: Fulfillment.DELIVERY,
			items: [{ productId: PRODUCT_ID, quantity: 1 }],
			customerPhone: '11988887777',
			deliveryAddress: address,
		})

		expect(response.statusCode).toBe(422)
		expect(database.commands('INSERT INTO `Order`')).toHaveLength(0)
	})

	it('checkout de produto fora do cardápio responde 422 sem gravar', async () => {
		const response = await checkout({
			storeSlug: STORE_SLUG,
			fulfillment: Fulfillment.PICKUP,
			items: [{ productId: SERVICE_ID, quantity: 1 }],
			customerPhone: '11988887777',
		})

		expect(response.statusCode).toBe(422)
		expect(response.json()).toEqual({ error: 'Um dos produtos saiu do cardápio. Revise o carrinho.' })
		expect(database.transactions).toBe(0)
	})

	describe('agendamento', () => {
		it('reserva horário livre e devolve início e fim', async () => {
			const response = await book('09:00')

			expect(response.statusCode).toBe(201)
			expect(response.json()).toMatchObject({ number: 1, startTime: '09:00', endTime: '10:00' })
			expect(database.commands('INSERT INTO `Appointment`')).toHaveLength(1)
		})

		it('confere a vaga de novo dentro da transação', async () => {
			database.answer('FROM `Appointment`', [{ date: tomorrow(), startMinute: 9 * 60, endMinute: 11 * 60 }])
			const response = await book('09:30')

			expect(response.statusCode).toBe(422)
			expect(response.json()).toEqual({ error: 'Este horário acabou de ser reservado. Escolha outro.' })
			expect(database.commands('INSERT INTO `Appointment`')).toHaveLength(0)
		})
	})

	it('erro inesperado responde 500 sem detalhes internos', async () => {
		database.query = () => Promise.reject(new Error('Access denied for user root'))
		const response = await app.inject({ method: 'GET', url: `/stores/${STORE_SLUG}` })

		expect(response.statusCode).toBe(500)
		expect(response.body).not.toContain('Access denied')
	})
})

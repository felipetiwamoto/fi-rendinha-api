import { describe, expect, it } from 'vitest'
import { DomainError } from '../domain.error.js'
import { OpeningMode, createEmptySchedule } from '../schedule/schedule.domain.js'
import { Store } from './store.domain.js'

/** Loja com entrega ligada, na Praça da Sé. */
const createDeliveringStore = (): Store => {
	const store = Store.createDefault('auth-1', 'Doceria da Ana')
	store.updateProfile({
		slug: 'doceria-da-ana',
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
	store.updateFulfillmentSettings({
		dineIn: false,
		pickup: true,
		delivery: true,
		deliveryPricing: { baseFeeCents: 500, perKmCents: 200, maxDistanceKm: 5 },
	})
	return store
}

describe('Store', () => {
	it('createDefault gera o link com o nome e um código fixo no fim', () => {
		const store = Store.createDefault('auth-1', 'Doceria da Ána')

		expect(store.slug).toBe('doceria-da-ana')
		expect(store.code).toMatch(/^[0-9a-f]{8}$/)
		expect(store.publicSlug).toBe(`doceria-da-ana-${store.code}`)
	})

	it('codeFromPublicSlug acha a loja pelo código mesmo com o nome do link desatualizado', () => {
		expect(Store.codeFromPublicSlug('doceria-da-ana-1a2b3c4d')).toBe('1a2b3c4d')
		expect(Store.codeFromPublicSlug('nome-antigo-1a2b3c4d')).toBe('1a2b3c4d')
	})

	it('restore converte 0/1 do MySQL e lê as agendas em JSON', () => {
		const props = Store.createDefault('auth-1', 'Loja').toJSON()
		const store = Store.restore({
			...props,
			pickupEnabled: 1 as never,
			openingSchedule: JSON.stringify(createEmptySchedule()) as never,
		})

		expect(store.fulfillmentSettings.pickup).toBe(true)
		expect(store.openingSchedule[1]).toEqual([])
	})

	it('isOpen respeita o modo forçado', () => {
		const store = Store.createDefault('auth-1', 'Loja')
		store.updateOpeningHours(OpeningMode.CLOSED, createEmptySchedule())
		expect(store.isOpen()).toBe(false)

		store.updateOpeningHours(OpeningMode.OPEN, createEmptySchedule())
		expect(store.isOpen()).toBe(true)
	})

	it('não deixa desligar todas as modalidades', () => {
		const store = createDeliveringStore()
		const settings = { ...store.fulfillmentSettings, dineIn: false, pickup: false, delivery: false }

		expect(() => store.updateFulfillmentSettings(settings)).toThrow(DomainError)
	})

	it('quoteDelivery calcula a taxa pela distância estimada nas ruas', () => {
		const quote = createDeliveringStore().quoteDelivery({ latitude: -23.5614, longitude: -46.6559 })

		// ~2,5 km em linha reta × 1,3; R$ 5 + R$ 2/km, arredondado para cima em R$ 0,50
		expect(quote.distanceKm).toBeGreaterThan(3)
		expect(quote.feeCents % 50).toBe(0)
		expect(quote.feeCents).toBeGreaterThan(500)
	})

	it('quoteDelivery explica quando o endereço passa do raio de entrega', () => {
		const farAway = { latitude: -22.9068, longitude: -43.1729 }

		expect(() => createDeliveringStore().quoteDelivery(farAway)).toThrow(/A loja entrega até 5 km\.$/)
	})

	it('números de pedido seguem a sequência da loja', () => {
		const store = createDeliveringStore()

		expect([store.takeOrderNumber(), store.takeOrderNumber()]).toEqual([1, 2])
	})
})

import { describe, expect, it } from 'vitest'
import { DomainError } from '../domain.error.js'
import { Actor } from '../status-machine/status-machine.domain.js'
import { Fulfillment, Order, OrderAction, OrderStatus, type OrderPlacement } from './order.domain.js'

const placement: OrderPlacement = {
	number: 7,
	store: { id: 'store-1', name: 'Doceria da Ana', slug: 'doceria-da-ana', phone: '11999998888' },
	customer: { authUserID: 'auth-9', name: 'Bia', phone: '11988887777' },
	fulfillment: Fulfillment.DELIVERY,
	deliveryAddress: {
		postalCode: '01001000',
		street: 'Praça da Sé',
		number: '100',
		complement: '',
		district: 'Sé',
		city: 'São Paulo',
		state: 'SP',
	},
	deliveryQuote: { distanceKm: 3.2, feeCents: 1150 },
	lines: [
		{ productID: 'p-1', name: 'Brigadeiro', description: '', unitPriceCents: 350, quantity: 4 },
		{ productID: 'p-2', name: 'Bolo de pote', description: '', unitPriceCents: 1200, quantity: 1 },
	],
}

describe('Order', () => {
	it('place soma itens e entrega e abre o histórico aguardando a loja', () => {
		const order = Order.place(placement).toJSON()

		expect(order.subtotalCents).toBe(2600)
		expect(order.totalCents).toBe(3750)
		expect(order.items.map((item) => item.position)).toEqual([0, 1])
		expect(order.events).toMatchObject([{ status: OrderStatus.AWAITING_APPROVAL, actor: Actor.CUSTOMER }])
	})

	it('fora da entrega não guarda endereço', () => {
		const order = Order.place({ ...placement, fulfillment: Fulfillment.PICKUP, deliveryQuote: null }).toJSON()

		expect(order.deliveryAddress).toBeNull()
		expect(order.deliveryFeeCents).toBe(0)
	})

	it('act segue a tabela de transições e registra o evento', () => {
		const order = Order.place(placement)
		const event = order.act(OrderAction.ACCEPT, Actor.STORE, 'Doceria da Ana')

		expect(order.status).toBe(OrderStatus.IN_PROGRESS)
		expect(event).toMatchObject({ status: OrderStatus.IN_PROGRESS, actorName: 'Doceria da Ana' })
		expect(order.events).toHaveLength(2)
	})

	it('cliente não aceita pedido nem cancela depois que a loja aceitou', () => {
		const order = Order.place(placement)
		expect(() => order.act(OrderAction.ACCEPT, Actor.CUSTOMER, 'Bia')).toThrow(DomainError)

		order.act(OrderAction.ACCEPT, Actor.STORE, 'Doceria da Ana')
		expect(() => order.act(OrderAction.CANCEL_BY_CUSTOMER, Actor.CUSTOMER, 'Bia')).toThrow(DomainError)
	})

	it('restore lê o endereço salvo como texto JSON', () => {
		const props = Order.place(placement).toJSON()
		const order = Order.restore({ ...props, deliveryAddress: JSON.stringify(props.deliveryAddress) as never })

		expect(order.toJSON().deliveryAddress).toEqual(placement.deliveryAddress)
	})
})

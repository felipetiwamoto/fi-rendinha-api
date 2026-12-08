import { randomUUID } from 'node:crypto'
import type { DeliveryAddress } from '../delivery-address/delivery-address.domain.js'
import type { DeliveryQuote } from '../delivery-fee/delivery-fee.domain.js'
import {
	Actor,
	applyTransition,
	type StatusEvent,
	type StatusTransitions,
} from '../status-machine/status-machine.domain.js'

export enum Fulfillment {
	DINE_IN = 'DINE_IN',
	PICKUP = 'PICKUP',
	DELIVERY = 'DELIVERY',
}

export enum OrderStatus {
	AWAITING_APPROVAL = 'AWAITING_APPROVAL',
	IN_PROGRESS = 'IN_PROGRESS',
	REFUSED = 'REFUSED',
	CANCELED_BY_CUSTOMER = 'CANCELED_BY_CUSTOMER',
	CANCELED_BY_STORE = 'CANCELED_BY_STORE',
	PREPARED = 'PREPARED',
	DELIVERED = 'DELIVERED',
	FINISHED = 'FINISHED',
}

export enum OrderAction {
	ACCEPT = 'ACCEPT',
	REFUSE = 'REFUSE',
	MARK_PREPARED = 'MARK_PREPARED',
	CANCEL_BY_STORE = 'CANCEL_BY_STORE',
	MARK_DELIVERED = 'MARK_DELIVERED',
	FINISH = 'FINISH',
	CANCEL_BY_CUSTOMER = 'CANCEL_BY_CUSTOMER',
}

/** Único lugar que define o fluxo do pedido; é a mesma tabela do front. */
export const ORDER_TRANSITIONS: StatusTransitions<OrderAction, OrderStatus> = {
	[OrderAction.ACCEPT]: { from: [OrderStatus.AWAITING_APPROVAL], to: OrderStatus.IN_PROGRESS, actor: Actor.STORE },
	[OrderAction.REFUSE]: { from: [OrderStatus.AWAITING_APPROVAL], to: OrderStatus.REFUSED, actor: Actor.STORE },
	[OrderAction.MARK_PREPARED]: { from: [OrderStatus.IN_PROGRESS], to: OrderStatus.PREPARED, actor: Actor.STORE },
	[OrderAction.CANCEL_BY_STORE]: {
		from: [OrderStatus.IN_PROGRESS],
		to: OrderStatus.CANCELED_BY_STORE,
		actor: Actor.STORE,
	},
	[OrderAction.MARK_DELIVERED]: { from: [OrderStatus.PREPARED], to: OrderStatus.DELIVERED, actor: Actor.STORE },
	[OrderAction.FINISH]: { from: [OrderStatus.DELIVERED], to: OrderStatus.FINISHED, actor: Actor.STORE },
	[OrderAction.CANCEL_BY_CUSTOMER]: {
		from: [OrderStatus.AWAITING_APPROVAL],
		to: OrderStatus.CANCELED_BY_CUSTOMER,
		actor: Actor.CUSTOMER,
	},
}

/** Cópia do produto no momento da compra: mudanças no cadastro não alteram o pedido. */
export type OrderItem = {
	id: string
	productID: string
	name: string
	description: string
	unitPriceCents: number
	quantity: number
	subtotalCents: number
	/** Ordem em que o cliente montou o carrinho. */
	position: number
}

export type OrderStatusEvent = StatusEvent<OrderStatus>

export type OrderProps = {
	id: string
	/** Sequencial por loja: é o número que cliente e loja falam no WhatsApp. */
	number: number
	customerAuthUserID: string
	storeName: string
	storeSlug: string
	storePhone: string
	customerName: string
	customerPhone: string
	fulfillment: Fulfillment
	deliveryAddress: DeliveryAddress | null
	deliveryDistanceKm: number | null
	subtotalCents: number
	deliveryFeeCents: number
	totalCents: number
	status: OrderStatus
	createdAt: Date
	storeID: string
	items: OrderItem[]
	events: OrderStatusEvent[]
}

export type OrderStoreSnapshot = {
	id: string
	name: string
	slug: string
	phone: string
}

export type OrderCustomerSnapshot = {
	authUserID: string
	name: string
	phone: string
}

export type OrderLine = {
	productID: string
	name: string
	description: string
	unitPriceCents: number
	quantity: number
}

export type OrderPlacement = {
	number: number
	store: OrderStoreSnapshot
	customer: OrderCustomerSnapshot
	fulfillment: Fulfillment
	deliveryAddress: DeliveryAddress | null
	deliveryQuote: DeliveryQuote | null
	lines: OrderLine[]
}

export class Order {
	private constructor(private readonly props: OrderProps) {}

	/** Monta o pedido com valores já conferidos pelo servidor e o primeiro evento do histórico. */
	static place(placement: OrderPlacement, now: Date = new Date()): Order {
		const items: OrderItem[] = placement.lines.map((line, position) => ({
			id: randomUUID(),
			...line,
			subtotalCents: line.unitPriceCents * line.quantity,
			position,
		}))
		const subtotalCents = items.reduce((sum, item) => sum + item.subtotalCents, 0)
		const deliveryFeeCents = placement.deliveryQuote?.feeCents ?? 0

		return new Order({
			id: randomUUID(),
			number: placement.number,
			customerAuthUserID: placement.customer.authUserID,
			storeName: placement.store.name,
			storeSlug: placement.store.slug,
			storePhone: placement.store.phone,
			customerName: placement.customer.name,
			customerPhone: placement.customer.phone,
			fulfillment: placement.fulfillment,
			deliveryAddress: placement.fulfillment === Fulfillment.DELIVERY ? placement.deliveryAddress : null,
			deliveryDistanceKm: placement.deliveryQuote?.distanceKm ?? null,
			subtotalCents,
			deliveryFeeCents,
			totalCents: subtotalCents + deliveryFeeCents,
			status: OrderStatus.AWAITING_APPROVAL,
			createdAt: now,
			storeID: placement.store.id,
			items,
			events: [
				{
					id: randomUUID(),
					status: OrderStatus.AWAITING_APPROVAL,
					actor: Actor.CUSTOMER,
					actorName: placement.customer.name,
					createdAt: now,
				},
			],
		})
	}

	static restore(props: OrderProps): Order {
		// o MySQL pode devolver a coluna JSON como texto
		const deliveryAddress =
			typeof props.deliveryAddress === 'string' ? JSON.parse(props.deliveryAddress) : props.deliveryAddress
		return new Order({ ...props, deliveryAddress, items: [...props.items], events: [...props.events] })
	}

	get id(): OrderProps['id'] {
		return this.props.id
	}
	get number(): OrderProps['number'] {
		return this.props.number
	}
	get customerAuthUserID(): OrderProps['customerAuthUserID'] {
		return this.props.customerAuthUserID
	}
	get storeID(): OrderProps['storeID'] {
		return this.props.storeID
	}
	get status(): OrderProps['status'] {
		return this.props.status
	}
	get items(): OrderProps['items'] {
		return this.props.items
	}
	get events(): OrderProps['events'] {
		return this.props.events
	}

	/** Muda o status pela tabela de transições e devolve o evento novo, para o histórico. */
	act(action: OrderAction, actor: Actor, actorName: string, now: Date = new Date()): OrderStatusEvent {
		const status = applyTransition(ORDER_TRANSITIONS, this.props.status, action, actor)
		const event: OrderStatusEvent = { id: randomUUID(), status, actor, actorName, createdAt: now }

		this.props.status = status
		this.props.events.push(event)
		return event
	}

	toJSON(): OrderProps {
		return { ...this.props, items: [...this.props.items], events: [...this.props.events] }
	}
}

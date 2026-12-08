import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'
import type { Fulfillment, Order, OrderStatus } from '../../../../domain/order/order.domain.js'
import type { Actor } from '../../../../domain/status-machine/status-machine.domain.js'

type OrderItemOutput = {
	productId: string
	name: string
	description: string
	unitPriceCents: number
	quantity: number
	subtotalCents: number
}

type OrderCustomerOutput = {
	id: string
	name: string
	phone: string
}

type StatusEventOutput<TStatus extends string> = {
	status: TStatus
	actor: Actor
	actorName: string
	createdAt: string
}

/** Mesmo formato de Order no front. */
class OrderStoreListItem {
	readonly id: string
	readonly number: number
	readonly storeId: string
	readonly storeName: string
	readonly storeSlug: string
	readonly storePhone: string
	readonly customer: OrderCustomerOutput
	readonly fulfillment: Fulfillment
	readonly deliveryAddress: DeliveryAddress | null
	readonly items: OrderItemOutput[]
	readonly subtotalCents: number
	readonly deliveryFeeCents: number
	readonly deliveryDistanceKm: number | null
	readonly totalCents: number
	readonly status: OrderStatus
	readonly createdAt: string
	readonly history: StatusEventOutput<OrderStatus>[]

	constructor(order: Order) {
		const props = order.toJSON()
		this.id = props.id
		this.number = props.number
		this.storeId = props.storeID
		this.storeName = props.storeName
		this.storeSlug = props.storeSlug
		this.storePhone = props.storePhone
		this.customer = { id: props.customerAuthUserID, name: props.customerName, phone: props.customerPhone }
		this.fulfillment = props.fulfillment
		this.deliveryAddress = props.deliveryAddress
		this.items = props.items.map((item) => ({
			productId: item.productID,
			name: item.name,
			description: item.description,
			unitPriceCents: item.unitPriceCents,
			quantity: item.quantity,
			subtotalCents: item.subtotalCents,
		}))
		this.subtotalCents = props.subtotalCents
		this.deliveryFeeCents = props.deliveryFeeCents
		this.deliveryDistanceKm = props.deliveryDistanceKm
		this.totalCents = props.totalCents
		this.status = props.status
		this.createdAt = props.createdAt.toISOString()
		this.history = props.events.map((event) => ({
			status: event.status,
			actor: event.actor,
			actorName: event.actorName,
			createdAt: event.createdAt.toISOString(),
		}))
	}
}

/** Mesmo formato de Page no front. */
export class OrderStoreListOutput {
	readonly items: OrderStoreListItem[]
	readonly page: number
	readonly pageSize: number
	readonly total: number
	readonly totalPages: number

	constructor(orders: Order[], page: number, pageSize: number, total: number) {
		this.items = orders.map((order) => new OrderStoreListItem(order))
		this.page = page
		this.pageSize = pageSize
		this.total = total
		this.totalPages = Math.max(1, Math.ceil(total / pageSize))
	}
}

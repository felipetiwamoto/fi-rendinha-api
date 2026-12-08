import { Order, type OrderItem, type OrderProps, type OrderStatusEvent } from '../../../../domain/order/order.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

type OrderRow = Omit<OrderProps, 'items' | 'events'>

type OrderItemRow = OrderItem & {
	orderID: string
}

type OrderEventRow = OrderStatusEvent & {
	orderID: string
}

const ORDER_COLUMNS = `id, number, customerAuthUserID, storeName, storeSlug, storePhone, customerName, customerPhone,
	fulfillment, deliveryAddress, deliveryDistanceKm, subtotalCents, deliveryFeeCents, totalCents, status, createdAt,
	storeID`

export class OrderCustomerListRepository {
	constructor(private readonly database: DatabasePort) {}

	async findAllByCustomer(customerAuthUserID: string): Promise<Order[]> {
		const rows = await this.database.query<OrderRow>(
			`SELECT ${ORDER_COLUMNS} FROM \`Order\` WHERE customerAuthUserID = :customerAuthUserID
				ORDER BY createdAt DESC`,
			{ customerAuthUserID },
		)
		return this.withDetails(rows)
	}

	private async withDetails(rows: OrderRow[]): Promise<Order[]> {
		const list = toInList(
			'orderID',
			rows.map((row) => row.id),
		)
		const [items, events] = await Promise.all([
			this.database.query<OrderItemRow>(
				`SELECT id, productID, name, description, unitPriceCents, quantity, subtotalCents, position, orderID
					FROM \`OrderItem\` WHERE orderID IN (${list.sql}) ORDER BY position`,
				list.params,
			),
			this.database.query<OrderEventRow>(
				`SELECT id, status, actor, actorName, createdAt, orderID
					FROM \`OrderStatusEvent\` WHERE orderID IN (${list.sql}) ORDER BY createdAt`,
				list.params,
			),
		])

		return rows.map((row) =>
			Order.restore({
				...row,
				items: items.filter((item) => item.orderID === row.id),
				events: events.filter((event) => event.orderID === row.id),
			}),
		)
	}
}

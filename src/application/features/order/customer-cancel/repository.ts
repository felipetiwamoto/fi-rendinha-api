import {
	Order,
	type OrderItem,
	type OrderProps,
	type OrderStatus,
	type OrderStatusEvent,
} from '../../../../domain/order/order.domain.js'
import { ConflictError } from '../../../errors.js'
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

export class OrderCustomerCancelRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByID(id: string): Promise<Order | null> {
		const rows = await this.database.query<OrderRow>(`SELECT ${ORDER_COLUMNS} FROM \`Order\` WHERE id = :id`, {
			id,
		})
		const [order] = await this.withDetails(rows)
		return order ?? null
	}

	/**
	 * Grava o status novo só se ninguém mudou o pedido no meio do caminho
	 * (loja e cliente agindo ao mesmo tempo): quem chega depois recebe conflito.
	 */
	saveTransition(order: Order, previousStatus: OrderStatus, event: OrderStatusEvent): Promise<void> {
		return this.database.transaction(async (database) => {
			const changed = await database.execute(
				'UPDATE `Order` SET status = :status WHERE id = :id AND status = :previousStatus',
				{ id: order.id, status: order.status, previousStatus },
			)
			if (changed === 0) throw new ConflictError('Este pedido acabou de mudar. Recarregue a página.')

			await database.execute(
				`INSERT INTO \`OrderStatusEvent\` (id, status, actor, actorName, createdAt, orderID)
					VALUES (:id, :status, :actor, :actorName, :createdAt, :orderID)`,
				{ ...event, orderID: order.id },
			)
		})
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

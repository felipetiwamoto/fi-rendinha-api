import { OrderAction } from '../../../../domain/order/order.domain.js'
import { parseID, parseOption } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
	action?: unknown
}

export class OrderStoreActInput {
	readonly id: string
	readonly action: OrderAction

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Pedido não encontrado.')
		this.action = parseOption(data?.action, Object.values(OrderAction), 'Ação inválida para o pedido.')
	}
}

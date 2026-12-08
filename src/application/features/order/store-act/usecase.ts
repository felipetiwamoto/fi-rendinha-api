import type { Store } from '../../../../domain/store/store.domain.js'
import { Actor } from '../../../../domain/status-machine/status-machine.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { OrderStoreActInput } from './input.js'
import { OrderStoreActOutput } from './output.js'
import type { OrderStoreActRepository } from './repository.js'

export class OrderStoreActUseCase {
	constructor(private readonly repository: OrderStoreActRepository) {}

	async execute(store: Store, input: OrderStoreActInput): Promise<OrderStoreActOutput> {
		const order = await this.repository.findByID(input.id)
		if (order?.storeID !== store.id) throw new NotFoundError('Pedido não encontrado.')

		const previousStatus = order.status
		const event = order.act(input.action, Actor.STORE, store.name)
		await this.repository.saveTransition(order, previousStatus, event)
		return new OrderStoreActOutput(order)
	}
}

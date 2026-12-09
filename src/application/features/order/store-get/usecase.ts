import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { OrderStoreGetInput } from './input.js'
import { OrderStoreGetOutput } from './output.js'
import type { OrderStoreGetRepository } from './repository.js'

export class OrderStoreGetUseCase {
	constructor(private readonly repository: OrderStoreGetRepository) {}

	async execute(store: Store, input: OrderStoreGetInput): Promise<OrderStoreGetOutput> {
		const order = await this.repository.findByID(input.id)
		// pedido de outra loja responde igual a inexistente
		if (order?.storeID !== store.id) throw new NotFoundError('Pedido não encontrado.')
		return new OrderStoreGetOutput(order)
	}
}

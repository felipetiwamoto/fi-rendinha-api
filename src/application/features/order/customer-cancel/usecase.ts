import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { OrderAction } from '../../../../domain/order/order.domain.js'
import { Actor } from '../../../../domain/status-machine/status-machine.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { OrderCustomerCancelInput } from './input.js'
import { OrderCustomerCancelOutput } from './output.js'
import type { OrderCustomerCancelRepository } from './repository.js'

export class OrderCustomerCancelUseCase {
	constructor(private readonly repository: OrderCustomerCancelRepository) {}

	async execute(profile: CustomerProfile, input: OrderCustomerCancelInput): Promise<OrderCustomerCancelOutput> {
		const order = await this.repository.findByID(input.id)
		// de outra pessoa responde igual a inexistente
		if (order?.customerAuthUserID !== profile.authUserID) throw new NotFoundError('Pedido não encontrado.')

		const previousStatus = order.status
		const event = order.act(OrderAction.CANCEL_BY_CUSTOMER, Actor.CUSTOMER, profile.name)
		await this.repository.saveTransition(order, previousStatus, event)
		return new OrderCustomerCancelOutput(order)
	}
}

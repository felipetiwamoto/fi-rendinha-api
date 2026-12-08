import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { OrderCustomerGetInput } from './input.js'
import { OrderCustomerGetOutput } from './output.js'
import type { OrderCustomerGetRepository } from './repository.js'

export class OrderCustomerGetUseCase {
	constructor(private readonly repository: OrderCustomerGetRepository) {}

	async execute(profile: CustomerProfile, input: OrderCustomerGetInput): Promise<OrderCustomerGetOutput> {
		const order = await this.repository.findByID(input.id)
		// de outra pessoa responde igual a inexistente
		if (order?.customerAuthUserID !== profile.authUserID) throw new NotFoundError('Pedido não encontrado.')
		return new OrderCustomerGetOutput(order)
	}
}

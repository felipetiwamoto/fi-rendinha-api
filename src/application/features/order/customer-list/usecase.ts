import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { OrderCustomerListOutput } from './output.js'
import type { OrderCustomerListRepository } from './repository.js'

export class OrderCustomerListUseCase {
	constructor(private readonly repository: OrderCustomerListRepository) {}

	async execute(profile: CustomerProfile): Promise<OrderCustomerListOutput[]> {
		const orders = await this.repository.findAllByCustomer(profile.authUserID)
		return orders.map((order) => new OrderCustomerListOutput(order))
	}
}

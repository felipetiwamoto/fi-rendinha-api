import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { CustomerProfileUpdateOutput } from './output.js'
import type { CustomerProfileUpdateInput } from './input.js'
import type { CustomerProfileUpdateRepository } from './repository.js'

export class CustomerProfileUpdateUseCase {
	constructor(private readonly repository: CustomerProfileUpdateRepository) {}

	async execute(profile: CustomerProfile, input: CustomerProfileUpdateInput): Promise<CustomerProfileUpdateOutput> {
		profile.update(input)
		await this.repository.update(profile)
		return new CustomerProfileUpdateOutput(profile)
	}
}

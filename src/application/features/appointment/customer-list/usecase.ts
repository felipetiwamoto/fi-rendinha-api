import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { AppointmentCustomerListOutput } from './output.js'
import type { AppointmentCustomerListRepository } from './repository.js'

export class AppointmentCustomerListUseCase {
	constructor(private readonly repository: AppointmentCustomerListRepository) {}

	async execute(profile: CustomerProfile): Promise<AppointmentCustomerListOutput[]> {
		const appointments = await this.repository.findAllByCustomer(profile.authUserID)
		return appointments.map((appointment) => new AppointmentCustomerListOutput(appointment))
	}
}

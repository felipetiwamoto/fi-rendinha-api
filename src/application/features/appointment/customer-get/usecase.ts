import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { AppointmentCustomerGetInput } from './input.js'
import { AppointmentCustomerGetOutput } from './output.js'
import type { AppointmentCustomerGetRepository } from './repository.js'

export class AppointmentCustomerGetUseCase {
	constructor(private readonly repository: AppointmentCustomerGetRepository) {}

	async execute(profile: CustomerProfile, input: AppointmentCustomerGetInput): Promise<AppointmentCustomerGetOutput> {
		const appointment = await this.repository.findByID(input.id)
		// de outra pessoa responde igual a inexistente
		if (appointment?.customerAuthUserID !== profile.authUserID)
			throw new NotFoundError('Agendamento não encontrado.')
		return new AppointmentCustomerGetOutput(appointment)
	}
}

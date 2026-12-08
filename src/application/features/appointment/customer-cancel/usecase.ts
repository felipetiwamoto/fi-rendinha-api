import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { AppointmentAction } from '../../../../domain/appointment/appointment.domain.js'
import { Actor } from '../../../../domain/status-machine/status-machine.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { AppointmentCustomerCancelInput } from './input.js'
import { AppointmentCustomerCancelOutput } from './output.js'
import type { AppointmentCustomerCancelRepository } from './repository.js'

export class AppointmentCustomerCancelUseCase {
	constructor(private readonly repository: AppointmentCustomerCancelRepository) {}

	async execute(
		profile: CustomerProfile,
		input: AppointmentCustomerCancelInput,
	): Promise<AppointmentCustomerCancelOutput> {
		const appointment = await this.repository.findByID(input.id)
		// de outra pessoa responde igual a inexistente
		if (appointment?.customerAuthUserID !== profile.authUserID)
			throw new NotFoundError('Agendamento não encontrado.')

		const previousStatus = appointment.status
		const event = appointment.act(AppointmentAction.CANCEL_BY_CUSTOMER, Actor.CUSTOMER, profile.name)
		await this.repository.saveTransition(appointment, previousStatus, event)
		return new AppointmentCustomerCancelOutput(appointment)
	}
}

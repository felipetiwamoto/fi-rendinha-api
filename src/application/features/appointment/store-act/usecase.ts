import type { Store } from '../../../../domain/store/store.domain.js'
import { Actor } from '../../../../domain/status-machine/status-machine.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { AppointmentStoreActInput } from './input.js'
import { AppointmentStoreActOutput } from './output.js'
import type { AppointmentStoreActRepository } from './repository.js'

export class AppointmentStoreActUseCase {
	constructor(private readonly repository: AppointmentStoreActRepository) {}

	async execute(store: Store, input: AppointmentStoreActInput): Promise<AppointmentStoreActOutput> {
		const appointment = await this.repository.findByID(input.id)
		if (appointment?.storeID !== store.id) throw new NotFoundError('Agendamento não encontrado.')

		const previousStatus = appointment.status
		const event = appointment.act(input.action, Actor.STORE, store.name)
		await this.repository.saveTransition(appointment, previousStatus, event)
		return new AppointmentStoreActOutput(appointment)
	}
}

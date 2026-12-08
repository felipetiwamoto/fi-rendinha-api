import { NotFoundError } from '../../../errors.js'
import type { PublicStoreAvailableDaysInput } from './input.js'
import { PublicStoreAvailableDaysOutput } from './output.js'
import type { PublicStoreAvailableDaysRepository } from './repository.js'

export class PublicStoreAvailableDaysUseCase {
	constructor(private readonly repository: PublicStoreAvailableDaysRepository) {}

	/** Só os dias que têm pelo menos um horário livre. */
	async execute(
		input: PublicStoreAvailableDaysInput,
		now: Date = new Date(),
	): Promise<PublicStoreAvailableDaysOutput[]> {
		const store = await this.repository.findStoreBySlug(input.slug)
		if (!store) throw new NotFoundError('Não encontramos esta loja. Confira o endereço.')

		const service = await this.repository.findServiceByID(store.id, input.serviceID)
		if (!store.serviceSettings.enabled || !service?.active) throw new NotFoundError('Serviço não encontrado.')

		const dates = store.getBookingDates(now)
		const busy = await this.repository.findBusy(store.id, dates[0]!, dates[dates.length - 1]!)
		return dates
			.map(
				(date) =>
					new PublicStoreAvailableDaysOutput(
						date,
						store.getServiceSlots(service.durationMinutes, date, busy, now),
					),
			)
			.filter((day) => day.slots.length > 0)
	}
}

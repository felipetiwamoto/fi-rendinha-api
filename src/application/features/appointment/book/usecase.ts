import { Appointment } from '../../../../domain/appointment/appointment.domain.js'
import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { DomainError } from '../../../../domain/domain.error.js'
import { timeToMinutes } from '../../../../domain/schedule/schedule.domain.js'
import type { Service } from '../../../../domain/service/service.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'
import { NotFoundError } from '../../../errors.js'
import type { AppointmentBookInput } from './input.js'
import { AppointmentBookOutput } from './output.js'
import type { AppointmentBookRepository } from './repository.js'

export class AppointmentBookUseCase {
	constructor(private readonly repository: AppointmentBookRepository) {}

	async execute(
		profile: CustomerProfile,
		input: AppointmentBookInput,
		now: Date = new Date(),
	): Promise<AppointmentBookOutput> {
		const store = await this.repository.findStoreBySlug(input.storeSlug)
		if (!store) throw new NotFoundError('Não encontramos esta loja.')

		const service = await this.repository.findServiceByID(store.id, input.serviceID)
		if (!store.serviceSettings.enabled || !service?.active) throw new NotFoundError('Serviço não encontrado.')
		if (!store.isWithinBookingWindow(input.date, now))
			throw new DomainError('Esta data está fora da agenda. Escolha um dos dias mostrados.')

		const booked = await this.repository.inTransaction(async (repository) => {
			const lockedStore = await repository.lockStoreBySlug(input.storeSlug)
			if (!lockedStore) throw new NotFoundError('Não encontramos esta loja.')
			// confere de novo com a loja travada: a vaga vista na tela pode ter sido pega
			await this.assertSlotFree(repository, lockedStore, service, input, now)

			const appointment = Appointment.book(
				{
					number: lockedStore.takeAppointmentNumber(),
					store: {
						id: lockedStore.id,
						name: lockedStore.name,
						slug: lockedStore.publicSlug,
						phone: lockedStore.phone,
					},
					customer: { authUserID: profile.authUserID, name: profile.name, phone: input.customerPhone },
					service: {
						id: service.id,
						name: service.name,
						description: service.description,
						priceCents: service.priceCents,
						durationMinutes: service.durationMinutes,
					},
					date: input.date,
					startMinute: timeToMinutes(input.startTime),
				},
				now,
			)

			profile.rememberCheckout(input.customerPhone, null, now)
			await repository.saveAppointmentSequence(lockedStore)
			await repository.insertAppointment(appointment)
			await repository.saveCustomerPhone(profile)
			return appointment
		})

		return new AppointmentBookOutput(booked)
	}

	private async assertSlotFree(
		repository: AppointmentBookRepository,
		store: Store,
		service: Service,
		input: AppointmentBookInput,
		now: Date,
	): Promise<void> {
		const busy = await repository.findBusy(store.id, input.date)
		const slots = store.getServiceSlots(service.durationMinutes, input.date, busy, now)
		if (!slots.includes(input.startTime))
			throw new DomainError('Este horário acabou de ser reservado. Escolha outro.')
	}
}

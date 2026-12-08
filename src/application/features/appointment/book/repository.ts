import type { Appointment } from '../../../../domain/appointment/appointment.domain.js'
import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { HOLDING_STATUSES } from '../../../../domain/appointment/appointment.domain.js'
import type { DatedBusyRange } from '../../../../domain/schedule/schedule.domain.js'
import { Service, type ServiceProps } from '../../../../domain/service/service.domain.js'
import { Store, type StoreProps } from '../../../../domain/store/store.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

export class AppointmentBookRepository {
	constructor(private readonly database: DatabasePort) {}

	/** Tudo que `work` gravar entra numa transação só. */
	inTransaction<T>(work: (repository: AppointmentBookRepository) => Promise<T>): Promise<T> {
		return this.database.transaction((database: DatabasePort) => work(new AppointmentBookRepository(database)))
	}

	async findStoreBySlug(slug: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>('SELECT * FROM `Store` WHERE code = :code LIMIT 1', {
			code: Store.codeFromPublicSlug(slug),
		})
		return row ? Store.restore(row) : null
	}

	/** Trava a linha da loja até o fim da transação: duas reservas ao mesmo tempo esperam a vez e a segunda vê a vaga já ocupada. */
	async lockStoreBySlug(slug: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>(
			'SELECT * FROM `Store` WHERE code = :code LIMIT 1 FOR UPDATE',
			{ code: Store.codeFromPublicSlug(slug) },
		)
		return row ? Store.restore(row) : null
	}

	async findServiceByID(storeID: string, id: string): Promise<Service | null> {
		const [row] = await this.database.query<ServiceProps>(
			`SELECT id, name, description, priceCents, durationMinutes, active, storeID
				FROM \`Service\` WHERE id = :id AND storeID = :storeID`,
			{ id, storeID },
		)
		return row ? Service.restore(row) : null
	}

	/** Agendamentos do dia que ainda seguram vaga. */
	findBusy(storeID: string, date: string): Promise<DatedBusyRange[]> {
		const statuses = toInList('status', HOLDING_STATUSES)
		return this.database.query<DatedBusyRange>(
			`SELECT date, startMinute, endMinute FROM \`Appointment\`
				WHERE storeID = :storeID AND date = :date AND status IN (${statuses.sql})`,
			{ storeID, date, ...statuses.params },
		)
	}

	async saveAppointmentSequence(store: Store): Promise<void> {
		const { id, appointmentSequence } = store.toJSON()
		await this.database.execute('UPDATE `Store` SET appointmentSequence = :appointmentSequence WHERE id = :id', {
			id,
			appointmentSequence,
		})
	}

	async insertAppointment(appointment: Appointment): Promise<void> {
		const props = appointment.toJSON()
		await this.database.execute(
			`INSERT INTO \`Appointment\`
					(id, number, customerAuthUserID, storeName, storeSlug, storePhone, customerName, customerPhone,
					serviceID, serviceName, serviceDescription, servicePriceCents, serviceDurationMinutes, date,
					startMinute, endMinute, status, createdAt, storeID)
				VALUES
					(:id, :number, :customerAuthUserID, :storeName, :storeSlug, :storePhone, :customerName, :customerPhone,
					:serviceID, :serviceName, :serviceDescription, :servicePriceCents, :serviceDurationMinutes, :date,
					:startMinute, :endMinute, :status, :createdAt, :storeID)`,
			props,
		)

		for (const event of props.events)
			await this.database.execute(
				`INSERT INTO \`AppointmentStatusEvent\` (id, status, actor, actorName, createdAt, appointmentID)
					VALUES (:id, :status, :actor, :actorName, :createdAt, :appointmentID)`,
				{ ...event, appointmentID: props.id },
			)
	}

	async saveCustomerPhone(profile: CustomerProfile): Promise<void> {
		await this.database.execute(
			'UPDATE `CustomerProfile` SET phone = :phone, updatedAt = :updatedAt WHERE authUserID = :authUserID',
			profile.toJSON(),
		)
	}
}

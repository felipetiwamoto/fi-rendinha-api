import { HOLDING_STATUSES } from '../../../../domain/appointment/appointment.domain.js'
import type { DatedBusyRange } from '../../../../domain/schedule/schedule.domain.js'
import { Service, type ServiceProps } from '../../../../domain/service/service.domain.js'
import { Store, type StoreProps } from '../../../../domain/store/store.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

export class PublicStoreAvailableDaysRepository {
	constructor(private readonly database: DatabasePort) {}

	async findStoreBySlug(slug: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>('SELECT * FROM `Store` WHERE code = :code LIMIT 1', {
			code: Store.codeFromPublicSlug(slug),
		})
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

	/** Agendamentos que ainda seguram vaga entre duas datas (inclusive). */
	findBusy(storeID: string, fromDate: string, toDate: string): Promise<DatedBusyRange[]> {
		const statuses = toInList('status', HOLDING_STATUSES)
		return this.database.query<DatedBusyRange>(
			`SELECT date, startMinute, endMinute FROM \`Appointment\`
				WHERE storeID = :storeID AND date BETWEEN :fromDate AND :toDate AND status IN (${statuses.sql})`,
			{ storeID, fromDate, toDate, ...statuses.params },
		)
	}
}

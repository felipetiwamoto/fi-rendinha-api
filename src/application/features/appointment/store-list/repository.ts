import {
	Appointment,
	type AppointmentProps,
	type AppointmentStatusEvent,
} from '../../../../domain/appointment/appointment.domain.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

type AppointmentRow = Omit<AppointmentProps, 'events'>

type AppointmentEventRow = AppointmentStatusEvent & {
	appointmentID: string
}

type CountRow = {
	total: number | bigint
}

const APPOINTMENT_COLUMNS = `id, number, customerAuthUserID, storeName, storeSlug, storePhone, customerName,
	customerPhone, serviceID, serviceName, serviceDescription, servicePriceCents, serviceDurationMinutes, date,
	startMinute, endMinute, status, createdAt, storeID`

export class AppointmentStoreListRepository {
	constructor(private readonly database: DatabasePort) {}

	/** Mais recentes na agenda primeiro, como no front. */
	async findPageByStore(storeID: string, page: number, pageSize: number): Promise<Appointment[]> {
		const rows = await this.database.query<AppointmentRow>(
			`SELECT ${APPOINTMENT_COLUMNS} FROM \`Appointment\` WHERE storeID = :storeID
				ORDER BY date DESC, startMinute DESC LIMIT :limit OFFSET :offset`,
			{ storeID, limit: pageSize, offset: (page - 1) * pageSize },
		)
		return this.withEvents(rows)
	}

	async countByStore(storeID: string): Promise<number> {
		const [row] = await this.database.query<CountRow>(
			'SELECT COUNT(*) AS total FROM `Appointment` WHERE storeID = :storeID',
			{ storeID },
		)
		return Number(row?.total ?? 0)
	}

	private async withEvents(rows: AppointmentRow[]): Promise<Appointment[]> {
		const list = toInList(
			'appointmentID',
			rows.map((row) => row.id),
		)
		const events = await this.database.query<AppointmentEventRow>(
			`SELECT id, status, actor, actorName, createdAt, appointmentID
				FROM \`AppointmentStatusEvent\` WHERE appointmentID IN (${list.sql}) ORDER BY createdAt`,
			list.params,
		)

		return rows.map((row) =>
			Appointment.restore({
				...row,
				events: events.filter((event) => event.appointmentID === row.id),
			}),
		)
	}
}

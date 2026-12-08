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

const APPOINTMENT_COLUMNS = `id, number, customerAuthUserID, storeName, storeSlug, storePhone, customerName,
	customerPhone, serviceID, serviceName, serviceDescription, servicePriceCents, serviceDurationMinutes, date,
	startMinute, endMinute, status, createdAt, storeID`

export class AppointmentCustomerListRepository {
	constructor(private readonly database: DatabasePort) {}

	async findAllByCustomer(customerAuthUserID: string): Promise<Appointment[]> {
		const rows = await this.database.query<AppointmentRow>(
			`SELECT ${APPOINTMENT_COLUMNS} FROM \`Appointment\` WHERE customerAuthUserID = :customerAuthUserID
				ORDER BY date DESC, startMinute DESC`,
			{ customerAuthUserID },
		)
		return this.withEvents(rows)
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

import {
	Appointment,
	type AppointmentProps,
	type AppointmentStatus,
	type AppointmentStatusEvent,
} from '../../../../domain/appointment/appointment.domain.js'
import { ConflictError } from '../../../errors.js'
import { toInList, type DatabasePort } from '../../../ports/database.port.js'

type AppointmentRow = Omit<AppointmentProps, 'events'>

type AppointmentEventRow = AppointmentStatusEvent & {
	appointmentID: string
}

const APPOINTMENT_COLUMNS = `id, number, customerAuthUserID, storeName, storeSlug, storePhone, customerName,
	customerPhone, serviceID, serviceName, serviceDescription, servicePriceCents, serviceDurationMinutes, date,
	startMinute, endMinute, status, createdAt, storeID`

export class AppointmentCustomerCancelRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByID(id: string): Promise<Appointment | null> {
		const rows = await this.database.query<AppointmentRow>(
			`SELECT ${APPOINTMENT_COLUMNS} FROM \`Appointment\` WHERE id = :id`,
			{ id },
		)
		const [appointment] = await this.withEvents(rows)
		return appointment ?? null
	}

	/** Só grava se ninguém mudou o agendamento no meio do caminho; quem chega depois recebe conflito. */
	saveTransition(
		appointment: Appointment,
		previousStatus: AppointmentStatus,
		event: AppointmentStatusEvent,
	): Promise<void> {
		return this.database.transaction(async (database) => {
			const changed = await database.execute(
				'UPDATE `Appointment` SET status = :status WHERE id = :id AND status = :previousStatus',
				{ id: appointment.id, status: appointment.status, previousStatus },
			)
			if (changed === 0) throw new ConflictError('Este agendamento acabou de mudar. Recarregue a página.')

			await database.execute(
				`INSERT INTO \`AppointmentStatusEvent\` (id, status, actor, actorName, createdAt, appointmentID)
					VALUES (:id, :status, :actor, :actorName, :createdAt, :appointmentID)`,
				{ ...event, appointmentID: appointment.id },
			)
		})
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

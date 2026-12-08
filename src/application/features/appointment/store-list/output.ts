import type { Appointment, AppointmentStatus } from '../../../../domain/appointment/appointment.domain.js'
import { minutesToTime } from '../../../../domain/schedule/schedule.domain.js'
import type { Actor } from '../../../../domain/status-machine/status-machine.domain.js'

type AppointmentServiceOutput = {
	id: string
	name: string
	description: string
	priceCents: number
	durationMinutes: number
}

type CustomerOutput = {
	id: string
	name: string
	phone: string
}

type StatusEventOutput<TStatus extends string> = {
	status: TStatus
	actor: Actor
	actorName: string
	createdAt: string
}

/** Mesmo formato de Appointment no front. */
class AppointmentStoreListItem {
	readonly id: string
	readonly number: number
	readonly storeId: string
	readonly storeName: string
	readonly storeSlug: string
	readonly storePhone: string
	readonly customer: CustomerOutput
	readonly service: AppointmentServiceOutput
	readonly date: string
	readonly startTime: string
	readonly endTime: string
	readonly status: AppointmentStatus
	readonly createdAt: string
	readonly history: StatusEventOutput<AppointmentStatus>[]

	constructor(appointment: Appointment) {
		const props = appointment.toJSON()
		this.id = props.id
		this.number = props.number
		this.storeId = props.storeID
		this.storeName = props.storeName
		this.storeSlug = props.storeSlug
		this.storePhone = props.storePhone
		this.customer = { id: props.customerAuthUserID, name: props.customerName, phone: props.customerPhone }
		this.service = {
			id: props.serviceID,
			name: props.serviceName,
			description: props.serviceDescription,
			priceCents: props.servicePriceCents,
			durationMinutes: props.serviceDurationMinutes,
		}
		this.date = props.date
		this.startTime = minutesToTime(props.startMinute)
		this.endTime = minutesToTime(props.endMinute)
		this.status = props.status
		this.createdAt = props.createdAt.toISOString()
		this.history = props.events.map((event) => ({
			status: event.status,
			actor: event.actor,
			actorName: event.actorName,
			createdAt: event.createdAt.toISOString(),
		}))
	}
}

/** Mesmo formato de Page no front. */
export class AppointmentStoreListOutput {
	readonly items: AppointmentStoreListItem[]
	readonly page: number
	readonly pageSize: number
	readonly total: number
	readonly totalPages: number

	constructor(appointments: Appointment[], page: number, pageSize: number, total: number) {
		this.items = appointments.map((appointment) => new AppointmentStoreListItem(appointment))
		this.page = page
		this.pageSize = pageSize
		this.total = total
		this.totalPages = Math.max(1, Math.ceil(total / pageSize))
	}
}

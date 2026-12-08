import { randomUUID } from 'node:crypto'
import type { OrderCustomerSnapshot, OrderStoreSnapshot } from '../order/order.domain.js'
import {
	Actor,
	applyTransition,
	type StatusEvent,
	type StatusTransitions,
} from '../status-machine/status-machine.domain.js'

/** Fluxo próprio, independente dos pedidos de produtos. */
export enum AppointmentStatus {
	AWAITING_APPROVAL = 'AWAITING_APPROVAL',
	CONFIRMED = 'CONFIRMED',
	REFUSED = 'REFUSED',
	CANCELED_BY_CUSTOMER = 'CANCELED_BY_CUSTOMER',
	CANCELED_BY_STORE = 'CANCELED_BY_STORE',
	COMPLETED = 'COMPLETED',
	NO_SHOW = 'NO_SHOW',
}

export enum AppointmentAction {
	ACCEPT = 'ACCEPT',
	REFUSE = 'REFUSE',
	COMPLETE = 'COMPLETE',
	MARK_NO_SHOW = 'MARK_NO_SHOW',
	CANCEL_BY_STORE = 'CANCEL_BY_STORE',
	CANCEL_BY_CUSTOMER = 'CANCEL_BY_CUSTOMER',
}

/** Mesma tabela do front. */
export const APPOINTMENT_TRANSITIONS: StatusTransitions<AppointmentAction, AppointmentStatus> = {
	[AppointmentAction.ACCEPT]: {
		from: [AppointmentStatus.AWAITING_APPROVAL],
		to: AppointmentStatus.CONFIRMED,
		actor: Actor.STORE,
	},
	[AppointmentAction.REFUSE]: {
		from: [AppointmentStatus.AWAITING_APPROVAL],
		to: AppointmentStatus.REFUSED,
		actor: Actor.STORE,
	},
	[AppointmentAction.COMPLETE]: {
		from: [AppointmentStatus.CONFIRMED],
		to: AppointmentStatus.COMPLETED,
		actor: Actor.STORE,
	},
	[AppointmentAction.MARK_NO_SHOW]: {
		from: [AppointmentStatus.CONFIRMED],
		to: AppointmentStatus.NO_SHOW,
		actor: Actor.STORE,
	},
	[AppointmentAction.CANCEL_BY_STORE]: {
		from: [AppointmentStatus.CONFIRMED],
		to: AppointmentStatus.CANCELED_BY_STORE,
		actor: Actor.STORE,
	},
	[AppointmentAction.CANCEL_BY_CUSTOMER]: {
		from: [AppointmentStatus.AWAITING_APPROVAL],
		to: AppointmentStatus.CANCELED_BY_CUSTOMER,
		actor: Actor.CUSTOMER,
	},
}

/** Pendentes (reserva temporária) e confirmados ocupam a agenda. */
export const HOLDING_STATUSES: AppointmentStatus[] = [AppointmentStatus.AWAITING_APPROVAL, AppointmentStatus.CONFIRMED]

export type AppointmentStatusEvent = StatusEvent<AppointmentStatus>

/** Cópia do serviço no momento do pedido de horário. */
export type AppointmentServiceSnapshot = {
	id: string
	name: string
	description: string
	priceCents: number
	durationMinutes: number
}

export type AppointmentProps = {
	id: string
	number: number
	customerAuthUserID: string
	storeName: string
	storeSlug: string
	storePhone: string
	customerName: string
	customerPhone: string
	serviceID: string
	serviceName: string
	serviceDescription: string
	servicePriceCents: number
	serviceDurationMinutes: number
	/** "YYYY-MM-DD" no fuso da loja. */
	date: string
	/** Minutos desde a meia-noite, no fuso da loja. */
	startMinute: number
	endMinute: number
	status: AppointmentStatus
	createdAt: Date
	storeID: string
	events: AppointmentStatusEvent[]
}

export type AppointmentBooking = {
	number: number
	store: OrderStoreSnapshot
	customer: OrderCustomerSnapshot
	service: AppointmentServiceSnapshot
	date: string
	startMinute: number
}

export class Appointment {
	private constructor(private readonly props: AppointmentProps) {}

	/** O horário já foi conferido dentro da transação; aqui só monta a reserva e o primeiro evento. */
	static book(booking: AppointmentBooking, now: Date = new Date()): Appointment {
		return new Appointment({
			id: randomUUID(),
			number: booking.number,
			customerAuthUserID: booking.customer.authUserID,
			storeName: booking.store.name,
			storeSlug: booking.store.slug,
			storePhone: booking.store.phone,
			customerName: booking.customer.name,
			customerPhone: booking.customer.phone,
			serviceID: booking.service.id,
			serviceName: booking.service.name,
			serviceDescription: booking.service.description,
			servicePriceCents: booking.service.priceCents,
			serviceDurationMinutes: booking.service.durationMinutes,
			date: booking.date,
			startMinute: booking.startMinute,
			endMinute: booking.startMinute + booking.service.durationMinutes,
			status: AppointmentStatus.AWAITING_APPROVAL,
			createdAt: now,
			storeID: booking.store.id,
			events: [
				{
					id: randomUUID(),
					status: AppointmentStatus.AWAITING_APPROVAL,
					actor: Actor.CUSTOMER,
					actorName: booking.customer.name,
					createdAt: now,
				},
			],
		})
	}

	static restore(props: AppointmentProps): Appointment {
		return new Appointment({ ...props, events: [...props.events] })
	}

	get id(): AppointmentProps['id'] {
		return this.props.id
	}
	get customerAuthUserID(): AppointmentProps['customerAuthUserID'] {
		return this.props.customerAuthUserID
	}
	get storeID(): AppointmentProps['storeID'] {
		return this.props.storeID
	}
	get status(): AppointmentProps['status'] {
		return this.props.status
	}
	get events(): AppointmentProps['events'] {
		return this.props.events
	}

	/** Muda o status pela tabela de transições e devolve o evento novo, para o histórico. */
	act(action: AppointmentAction, actor: Actor, actorName: string, now: Date = new Date()): AppointmentStatusEvent {
		const status = applyTransition(APPOINTMENT_TRANSITIONS, this.props.status, action, actor)
		const event: AppointmentStatusEvent = { id: randomUUID(), status, actor, actorName, createdAt: now }

		this.props.status = status
		this.props.events.push(event)
		return event
	}

	toJSON(): AppointmentProps {
		return { ...this.props, events: [...this.props.events] }
	}
}

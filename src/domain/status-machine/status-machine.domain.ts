import { DomainError } from '../domain.error.js'

/** Quem age sobre um pedido ou agendamento. */
export enum Actor {
	STORE = 'STORE',
	CUSTOMER = 'CUSTOMER',
}

export type StatusTransition<TStatus extends string> = {
	from: TStatus[]
	to: TStatus
	actor: Actor
}

export type StatusTransitions<TAction extends string, TStatus extends string> = Record<
	TAction,
	StatusTransition<TStatus>
>

/** Uma mudança de status, guardada no histórico. */
export type StatusEvent<TStatus extends string> = {
	id: string
	status: TStatus
	actor: Actor
	actorName: string
	createdAt: Date
}

/** Status de destino, ou erro quando a ação não vale para o status atual ou para esse ator. */
export const applyTransition = <TAction extends string, TStatus extends string>(
	transitions: StatusTransitions<TAction, TStatus>,
	status: TStatus,
	action: TAction,
	actor: Actor,
): TStatus => {
	const transition = transitions[action]
	if (transition.actor !== actor) throw new DomainError('Ação não permitida para quem está executando.')
	if (!transition.from.includes(status)) throw new DomainError('Ação não permitida para o status atual.')
	return transition.to
}

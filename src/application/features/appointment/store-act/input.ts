import { AppointmentAction } from '../../../../domain/appointment/appointment.domain.js'
import { parseID, parseOption } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
	action?: unknown
}

export class AppointmentStoreActInput {
	readonly id: string
	readonly action: AppointmentAction

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Agendamento não encontrado.')
		this.action = parseOption(data?.action, Object.values(AppointmentAction), 'Ação inválida para o agendamento.')
	}
}

import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class AppointmentCustomerCancelInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Agendamento não encontrado.')
	}
}

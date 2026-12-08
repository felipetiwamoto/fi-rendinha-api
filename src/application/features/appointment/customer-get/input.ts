import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class AppointmentCustomerGetInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Agendamento não encontrado.')
	}
}

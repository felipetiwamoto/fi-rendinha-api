import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class ServiceRemoveInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Serviço não encontrado.')
	}
}

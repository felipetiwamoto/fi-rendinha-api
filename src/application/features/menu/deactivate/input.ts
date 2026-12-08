import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class MenuDeactivateInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Cardápio não encontrado.')
	}
}

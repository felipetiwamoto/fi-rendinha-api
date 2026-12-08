import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class MenuActivateInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Cardápio não encontrado.')
	}
}

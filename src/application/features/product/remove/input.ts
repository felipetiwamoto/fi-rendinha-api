import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class ProductRemoveInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Produto não encontrado.')
	}
}

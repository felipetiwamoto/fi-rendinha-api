import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class CategoryRemoveInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Categoria não encontrada.')
	}
}

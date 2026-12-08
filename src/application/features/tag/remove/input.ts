import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class TagRemoveInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Tag não encontrada.')
	}
}

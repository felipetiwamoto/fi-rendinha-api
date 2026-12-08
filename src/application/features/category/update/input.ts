import { parseID, parseText } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
	name?: unknown
}

export class CategoryUpdateInput {
	readonly id: string
	readonly name: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Categoria não encontrada.')
		this.name = parseText(data?.name, {
			min: 2,
			max: 40,
			message: 'O nome da categoria precisa ter de 2 a 40 letras.',
		})
	}
}

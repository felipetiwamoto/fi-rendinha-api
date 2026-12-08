import { parseText } from '../../../validation/common.validation.js'

type Data = {
	name?: unknown
}

export class CategoryCreateInput {
	readonly name: string

	constructor(data: Data) {
		this.name = parseText(data?.name, {
			min: 2,
			max: 40,
			message: 'O nome da categoria precisa ter de 2 a 40 letras.',
		})
	}
}

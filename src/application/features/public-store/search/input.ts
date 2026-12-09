import { parseText } from '../../../validation/common.validation.js'

type Data = {
	q?: unknown
}

export class PublicStoreSearchInput {
	readonly query: string

	constructor(data: Data) {
		this.query = parseText(data?.q, {
			min: 2,
			max: 60,
			message: 'Digite pelo menos 2 letras do nome da loja.',
		})
	}
}

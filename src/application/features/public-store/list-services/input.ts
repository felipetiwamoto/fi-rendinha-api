import { parseText } from '../../../validation/common.validation.js'

type Data = {
	slug?: unknown
}

export class PublicStoreListServicesInput {
	readonly slug: string

	constructor(data: Data) {
		this.slug = parseText(data?.slug, {
			min: 1,
			max: 60,
			message: 'Não encontramos esta loja. Confira o endereço.',
		})
	}
}

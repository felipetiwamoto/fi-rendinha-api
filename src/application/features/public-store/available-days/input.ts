import { parseID, parseText } from '../../../validation/common.validation.js'

type Data = {
	slug?: unknown
	serviceId?: unknown
}

export class PublicStoreAvailableDaysInput {
	readonly slug: string
	readonly serviceID: string

	constructor(data: Data) {
		this.slug = parseText(data?.slug, {
			min: 1,
			max: 60,
			message: 'Não encontramos esta loja. Confira o endereço.',
		})
		this.serviceID = parseID(data?.serviceId, 'Serviço não encontrado.')
	}
}

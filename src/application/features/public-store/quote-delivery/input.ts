import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'
import { parseText } from '../../../validation/common.validation.js'
import { parseDeliveryAddress } from '../../../validation/contact.validation.js'

type Data = {
	slug?: unknown
	address?: unknown
}

export class PublicStoreQuoteDeliveryInput {
	readonly slug: string
	readonly address: DeliveryAddress

	constructor(data: Data) {
		this.slug = parseText(data?.slug, {
			min: 1,
			max: 60,
			message: 'Não encontramos esta loja. Confira o endereço.',
		})
		this.address = parseDeliveryAddress(data?.address)
	}
}

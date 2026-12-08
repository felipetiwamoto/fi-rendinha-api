import type { CustomerProfileChanges } from '../../../../domain/customer-profile/customer-profile.domain.js'
import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'
import { parseText } from '../../../validation/common.validation.js'
import { parseDeliveryAddress, parsePhone } from '../../../validation/contact.validation.js'

type Data = {
	name?: unknown
	phone?: unknown
	address?: unknown
}

export class CustomerProfileUpdateInput implements CustomerProfileChanges {
	readonly name: string
	readonly phone: string
	readonly address: DeliveryAddress | null

	constructor(data: Data) {
		this.name = parseText(data?.name, { min: 2, max: 50, message: 'Seu nome precisa ter de 2 a 50 letras.' })
		this.phone = parsePhone(data?.phone)
		this.address = data?.address ? parseDeliveryAddress(data.address) : null
	}
}

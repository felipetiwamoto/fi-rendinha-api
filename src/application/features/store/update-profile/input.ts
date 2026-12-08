import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'
import type { GeoPoint } from '../../../../domain/delivery-fee/delivery-fee.domain.js'
import { Store } from '../../../../domain/store/store.domain.js'
import { ValidationError } from '../../../errors.js'
import { parseText } from '../../../validation/common.validation.js'
import { parseDeliveryAddress, parseOptionalGeoPoint, parsePhone } from '../../../validation/contact.validation.js'
import { parseTimezone } from '../../../validation/schedule.validation.js'

type Data = {
	slug?: unknown
	name?: unknown
	phone?: unknown
	address?: unknown
	timezone?: unknown
	location?: unknown
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export class StoreUpdateProfileInput {
	readonly storeID: string
	/** Só a parte do nome: o código no fim do link é fixo e não vem do navegador. */
	readonly slug: string
	readonly name: string
	readonly phone: string
	readonly address: DeliveryAddress | null
	readonly timezone: string
	/** Ponto ajustado à mão; quando o endereço muda, vale o ponto achado pelo endereço. */
	readonly location: GeoPoint | null

	constructor(storeID: string, data: Data) {
		const slug = typeof data?.slug === 'string' ? data.slug.trim() : ''
		if (slug.length < 3 || slug.length > Store.SLUG_MAX_LENGTH)
			throw new ValidationError(`Use de 3 a ${Store.SLUG_MAX_LENGTH} caracteres no endereço.`)
		if (!SLUG_PATTERN.test(slug)) throw new ValidationError('No endereço, só letras minúsculas, números e hífen.')

		this.storeID = storeID
		this.slug = slug
		this.name = parseText(data?.name, { min: 2, max: 60, message: 'Informe o nome da loja (até 60 caracteres).' })
		this.phone = parsePhone(data?.phone)
		this.address = data?.address == null ? null : parseDeliveryAddress(data.address)
		this.timezone = parseTimezone(data?.timezone)
		this.location = parseOptionalGeoPoint(data?.location)
	}
}

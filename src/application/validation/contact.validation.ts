import type { DeliveryAddress } from '../../domain/delivery-address/delivery-address.domain.js'
import type { GeoPoint } from '../../domain/delivery-fee/delivery-fee.domain.js'
import { ValidationError } from '../errors.js'
import { parseText } from './common.validation.js'

const POSTAL_CODE_PATTERN = /^\d{8}$/
const STATE_PATTERN = /^[A-Z]{2}$/

type AddressData = {
	postalCode?: unknown
	street?: unknown
	number?: unknown
	complement?: unknown
	district?: unknown
	city?: unknown
	state?: unknown
}

type GeoPointData = {
	latitude?: unknown
	longitude?: unknown
}

/** Telefone com DDD; aceita com ou sem máscara e guarda só os dígitos. */
export const parsePhone = (value: unknown): string => {
	const digits = typeof value === 'string' ? value.replace(/\D/g, '') : ''
	if (digits.length !== 10 && digits.length !== 11) throw new ValidationError('Informe o telefone com DDD.')
	return digits
}

/** Endereço de entrega completo; CEP e UF normalizados. */
export const parseDeliveryAddress = (value: unknown): DeliveryAddress => {
	if (typeof value !== 'object' || value === null) throw new ValidationError('Informe o endereço de entrega.')

	const data = value as AddressData
	const postalCode = typeof data.postalCode === 'string' ? data.postalCode.replace(/\D/g, '') : ''
	const state = typeof data.state === 'string' ? data.state.trim().toUpperCase() : ''

	if (!POSTAL_CODE_PATTERN.test(postalCode)) throw new ValidationError('Informe o CEP com 8 números.')
	if (!STATE_PATTERN.test(state)) throw new ValidationError('Informe o estado com a sigla, ex.: SP.')

	return {
		postalCode,
		street: parseText(data.street, { min: 2, max: 120, message: 'Informe a rua.' }),
		number: parseText(data.number, { min: 1, max: 10, message: 'Informe o número ou "s/n".' }),
		complement: parseText(data.complement ?? '', { min: 0, max: 60, message: 'Use até 60 caracteres.' }),
		district: parseText(data.district, { min: 2, max: 60, message: 'Informe o bairro.' }),
		city: parseText(data.city, { min: 2, max: 60, message: 'Informe a cidade.' }),
		state,
	}
}

/** Ponto no mapa, ou null quando a loja ainda não marcou. */
export const parseOptionalGeoPoint = (value: unknown): GeoPoint | null => {
	if (value === null || value === undefined) return null
	if (typeof value !== 'object') throw new ValidationError('Localização inválida.')

	const { latitude, longitude } = value as GeoPointData
	if (typeof latitude !== 'number' || latitude < -90 || latitude > 90) throw new ValidationError('Latitude inválida.')
	if (typeof longitude !== 'number' || longitude < -180 || longitude > 180)
		throw new ValidationError('Longitude inválida.')

	return { latitude, longitude }
}

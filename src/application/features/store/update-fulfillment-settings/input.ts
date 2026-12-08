import type { DeliveryPricing } from '../../../../domain/delivery-fee/delivery-fee.domain.js'
import { ValidationError } from '../../../errors.js'
import { parseBoolean, parseCents } from '../../../validation/common.validation.js'

type PricingData = {
	baseFeeCents?: unknown
	perKmCents?: unknown
	maxDistanceKm?: unknown
}

type Data = {
	dineIn?: unknown
	pickup?: unknown
	delivery?: unknown
	deliveryPricing?: PricingData
}

const MAX_DELIVERY_DISTANCE_KM = 100

export class StoreUpdateFulfillmentSettingsInput {
	readonly dineIn: boolean
	readonly pickup: boolean
	readonly delivery: boolean
	readonly deliveryPricing: DeliveryPricing

	constructor(data: Data) {
		const pricing = data?.deliveryPricing ?? {}
		const maxDistanceKm = pricing.maxDistanceKm
		if (typeof maxDistanceKm !== 'number' || maxDistanceKm <= 0 || maxDistanceKm > MAX_DELIVERY_DISTANCE_KM)
			throw new ValidationError(`A distância máxima de entrega vai de 0,1 a ${MAX_DELIVERY_DISTANCE_KM} km.`)

		this.dineIn = parseBoolean(data?.dineIn, 'Informe se a loja atende no local.')
		this.pickup = parseBoolean(data?.pickup, 'Informe se a loja faz retirada.')
		this.delivery = parseBoolean(data?.delivery, 'Informe se a loja faz entrega.')
		this.deliveryPricing = {
			baseFeeCents: parseCents(pricing.baseFeeCents, 'Valor fixo da entrega inválido.'),
			perKmCents: parseCents(pricing.perKmCents, 'Valor por km inválido.'),
			// uma casa decimal, como a distância calculada
			maxDistanceKm: Math.round(maxDistanceKm * 10) / 10,
		}
	}
}

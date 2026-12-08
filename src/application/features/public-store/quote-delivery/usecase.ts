import { DomainError } from '../../../../domain/domain.error.js'
import { NotFoundError } from '../../../errors.js'
import type { GeocodingPort } from '../../../ports/geocoding.port.js'
import type { PublicStoreQuoteDeliveryInput } from './input.js'
import { PublicStoreQuoteDeliveryOutput } from './output.js'
import type { PublicStoreQuoteDeliveryRepository } from './repository.js'

/** Prévia da taxa no checkout: ao criar o pedido o servidor calcula de novo, e vale a nova. */
export class PublicStoreQuoteDeliveryUseCase {
	constructor(
		private readonly repository: PublicStoreQuoteDeliveryRepository,
		private readonly geocoding: GeocodingPort,
	) {}

	async execute(input: PublicStoreQuoteDeliveryInput): Promise<PublicStoreQuoteDeliveryOutput> {
		const store = await this.repository.findStoreBySlug(input.slug)
		if (!store) throw new NotFoundError('Não encontramos esta loja. Confira o endereço.')
		if (!store.fulfillmentSettings.delivery) throw new DomainError('Esta loja não está fazendo entregas.')

		const destination = await this.geocoding.locate(input.address)
		if (!destination) throw new DomainError('Não achamos esse endereço no mapa. Confira a rua, o número e o CEP.')

		return new PublicStoreQuoteDeliveryOutput(store.quoteDelivery(destination))
	}
}

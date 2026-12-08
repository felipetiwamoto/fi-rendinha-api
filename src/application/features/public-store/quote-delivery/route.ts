import type { DatabasePort } from '../../../ports/database.port.js'
import type { GeocodingPort } from '../../../ports/geocoding.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { PublicStoreQuoteDeliveryInput } from './input.js'
import { PublicStoreQuoteDeliveryRepository } from './repository.js'
import { PublicStoreQuoteDeliveryUseCase } from './usecase.js'

/** Cotação de entrega para o checkout: sem login, a taxa é recalculada ao criar o pedido. */
export class PublicStoreQuoteDeliveryRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/stores/:slug/delivery-quote'
	private readonly useCase: PublicStoreQuoteDeliveryUseCase

	constructor(database: DatabasePort, geocoding: GeocodingPort) {
		this.useCase = new PublicStoreQuoteDeliveryUseCase(new PublicStoreQuoteDeliveryRepository(database), geocoding)
	}

	async handle({ params, body }: HttpRequest): Promise<HttpResponse> {
		const input = new PublicStoreQuoteDeliveryInput({ address: body, slug: params.slug })
		return { status: 200, body: await this.useCase.execute(input) }
	}
}

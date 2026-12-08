import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { PublicStoreListServicesInput } from './input.js'
import { PublicStoreListServicesRepository } from './repository.js'
import { PublicStoreListServicesUseCase } from './usecase.js'

export class PublicStoreListServicesRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/stores/:slug/services'
	private readonly useCase: PublicStoreListServicesUseCase

	constructor(database: DatabasePort) {
		this.useCase = new PublicStoreListServicesUseCase(new PublicStoreListServicesRepository(database))
	}

	async handle({ params }: HttpRequest): Promise<HttpResponse> {
		return { status: 200, body: await this.useCase.execute(new PublicStoreListServicesInput(params)) }
	}
}

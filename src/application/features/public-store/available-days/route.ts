import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { PublicStoreAvailableDaysInput } from './input.js'
import { PublicStoreAvailableDaysRepository } from './repository.js'
import { PublicStoreAvailableDaysUseCase } from './usecase.js'

export class PublicStoreAvailableDaysRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/stores/:slug/services/:serviceId/available-days'
	private readonly useCase: PublicStoreAvailableDaysUseCase

	constructor(database: DatabasePort) {
		this.useCase = new PublicStoreAvailableDaysUseCase(new PublicStoreAvailableDaysRepository(database))
	}

	async handle({ params }: HttpRequest): Promise<HttpResponse> {
		return { status: 200, body: await this.useCase.execute(new PublicStoreAvailableDaysInput(params)) }
	}
}

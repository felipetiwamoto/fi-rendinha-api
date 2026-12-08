import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { PublicStoreGetInput } from './input.js'
import { PublicStoreGetRepository } from './repository.js'
import { PublicStoreGetUseCase } from './usecase.js'

/** Página pública: sem login. */
export class PublicStoreGetRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/stores/:slug'
	private readonly useCase: PublicStoreGetUseCase

	constructor(database: DatabasePort) {
		this.useCase = new PublicStoreGetUseCase(new PublicStoreGetRepository(database))
	}

	async handle({ params }: HttpRequest): Promise<HttpResponse> {
		return { status: 200, body: await this.useCase.execute(new PublicStoreGetInput(params)) }
	}
}

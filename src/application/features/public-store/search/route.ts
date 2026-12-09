import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { PublicStoreSearchInput } from './input.js'
import { PublicStoreSearchRepository } from './repository.js'
import { PublicStoreSearchUseCase } from './usecase.js'

/** Busca de lojas pelo nome, para o autocompletar da área do cliente. Sem login, como a página pública. */
export class PublicStoreSearchRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/stores/search'
	private readonly useCase: PublicStoreSearchUseCase

	constructor(database: DatabasePort) {
		this.useCase = new PublicStoreSearchUseCase(new PublicStoreSearchRepository(database))
	}

	async handle({ query }: HttpRequest): Promise<HttpResponse> {
		return { status: 200, body: await this.useCase.execute(new PublicStoreSearchInput(query)) }
	}
}

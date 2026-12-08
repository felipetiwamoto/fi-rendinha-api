import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { TagListRepository } from './repository.js'
import { TagListUseCase } from './usecase.js'

export class TagListRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/my-store/tags'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: TagListUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new TagListUseCase(new TagListRepository(database))
	}

	async handle({ headers }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		return { status: 200, body: await this.useCase.execute(store) }
	}
}

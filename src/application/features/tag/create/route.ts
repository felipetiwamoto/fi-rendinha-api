import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { TagCreateInput } from './input.js'
import { TagCreateRepository } from './repository.js'
import { TagCreateUseCase } from './usecase.js'

export class TagCreateRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/tags'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: TagCreateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new TagCreateUseCase(new TagCreateRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new TagCreateInput(body as never)
		return { status: 201, body: await this.useCase.execute(store, input) }
	}
}

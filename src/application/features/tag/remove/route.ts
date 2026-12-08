import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { TagRemoveInput } from './input.js'
import { TagRemoveRepository } from './repository.js'
import { TagRemoveUseCase } from './usecase.js'

export class TagRemoveRoute implements HttpRoute {
	readonly method = 'DELETE'
	readonly path = '/my-store/tags/:id'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: TagRemoveUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new TagRemoveUseCase(new TagRemoveRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		await this.useCase.execute(store, new TagRemoveInput(params))
		return { status: 204, body: null }
	}
}

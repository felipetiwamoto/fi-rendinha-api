import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { CategoryRemoveInput } from './input.js'
import { CategoryRemoveRepository } from './repository.js'
import { CategoryRemoveUseCase } from './usecase.js'

export class CategoryRemoveRoute implements HttpRoute {
	readonly method = 'DELETE'
	readonly path = '/my-store/categories/:id'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: CategoryRemoveUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new CategoryRemoveUseCase(new CategoryRemoveRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		await this.useCase.execute(store, new CategoryRemoveInput(params))
		return { status: 204, body: null }
	}
}

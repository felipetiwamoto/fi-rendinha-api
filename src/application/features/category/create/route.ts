import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { CategoryCreateInput } from './input.js'
import { CategoryCreateRepository } from './repository.js'
import { CategoryCreateUseCase } from './usecase.js'

export class CategoryCreateRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/categories'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: CategoryCreateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new CategoryCreateUseCase(new CategoryCreateRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new CategoryCreateInput(body as never)
		return { status: 201, body: await this.useCase.execute(store, input) }
	}
}

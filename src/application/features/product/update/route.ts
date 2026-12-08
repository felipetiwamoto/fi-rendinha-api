import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { ProductUpdateInput } from './input.js'
import { ProductUpdateRepository } from './repository.js'
import { ProductUpdateUseCase } from './usecase.js'

export class ProductUpdateRoute implements HttpRoute {
	readonly method = 'PUT'
	readonly path = '/my-store/products/:id'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: ProductUpdateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new ProductUpdateUseCase(new ProductUpdateRepository(database))
	}

	async handle({ headers, params, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new ProductUpdateInput({ ...(body as object), id: params.id })
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}

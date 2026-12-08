import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { ProductCreateInput } from './input.js'
import { ProductCreateRepository } from './repository.js'
import { ProductCreateUseCase } from './usecase.js'

export class ProductCreateRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/products'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: ProductCreateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new ProductCreateUseCase(new ProductCreateRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new ProductCreateInput(body as never)
		return { status: 201, body: await this.useCase.execute(store, input) }
	}
}

import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { ProductRemoveInput } from './input.js'
import { ProductRemoveRepository } from './repository.js'
import { ProductRemoveUseCase } from './usecase.js'

export class ProductRemoveRoute implements HttpRoute {
	readonly method = 'DELETE'
	readonly path = '/my-store/products/:id'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: ProductRemoveUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new ProductRemoveUseCase(new ProductRemoveRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		await this.useCase.execute(store, new ProductRemoveInput(params))
		return { status: 204, body: null }
	}
}

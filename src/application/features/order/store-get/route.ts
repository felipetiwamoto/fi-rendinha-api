import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { OrderStoreGetInput } from './input.js'
import { OrderStoreGetRepository } from './repository.js'
import { OrderStoreGetUseCase } from './usecase.js'

export class OrderStoreGetRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/my-store/orders/:id'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: OrderStoreGetUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new OrderStoreGetUseCase(new OrderStoreGetRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new OrderStoreGetInput(params)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}

import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { OrderStoreListInput } from './input.js'
import { OrderStoreListRepository } from './repository.js'
import { OrderStoreListUseCase } from './usecase.js'

export class OrderStoreListRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/my-store/orders'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: OrderStoreListUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new OrderStoreListUseCase(new OrderStoreListRepository(database))
	}

	async handle({ headers, query }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new OrderStoreListInput(query)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}

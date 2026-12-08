import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../../customer-profile/authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../../customer-profile/authenticate/usecase.js'
import { OrderCustomerListRepository } from './repository.js'
import { OrderCustomerListUseCase } from './usecase.js'

export class OrderCustomerListRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/me/orders'
	private readonly authenticate: CustomerProfileAuthenticateUseCase
	private readonly useCase: OrderCustomerListUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
		this.useCase = new OrderCustomerListUseCase(new OrderCustomerListRepository(database))
	}

	async handle({ headers }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		return { status: 200, body: await this.useCase.execute(profile) }
	}
}

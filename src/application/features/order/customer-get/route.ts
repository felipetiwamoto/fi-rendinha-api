import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../../customer-profile/authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../../customer-profile/authenticate/usecase.js'
import { OrderCustomerGetInput } from './input.js'
import { OrderCustomerGetRepository } from './repository.js'
import { OrderCustomerGetUseCase } from './usecase.js'

export class OrderCustomerGetRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/me/orders/:id'
	private readonly authenticate: CustomerProfileAuthenticateUseCase
	private readonly useCase: OrderCustomerGetUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
		this.useCase = new OrderCustomerGetUseCase(new OrderCustomerGetRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		const input = new OrderCustomerGetInput(params)
		return { status: 200, body: await this.useCase.execute(profile, input) }
	}
}

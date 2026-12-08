import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../../customer-profile/authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../../customer-profile/authenticate/usecase.js'
import { OrderCustomerCancelInput } from './input.js'
import { OrderCustomerCancelRepository } from './repository.js'
import { OrderCustomerCancelUseCase } from './usecase.js'

export class OrderCustomerCancelRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/me/orders/:id/cancel'
	private readonly authenticate: CustomerProfileAuthenticateUseCase
	private readonly useCase: OrderCustomerCancelUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
		this.useCase = new OrderCustomerCancelUseCase(new OrderCustomerCancelRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		const input = new OrderCustomerCancelInput(params)
		return { status: 200, body: await this.useCase.execute(profile, input) }
	}
}
